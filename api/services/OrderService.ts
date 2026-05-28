import db from '../db/index.js';
import type { Order, OrderStatus, Ticket, TicketStatus, PayMethod } from '../../shared/types.js';
import { SessionService } from './SessionService.js';
import { HallService } from './HallService.js';
import { MemberService } from './MemberService.js';

function generateOrderNo(): string {
  const date = new Date();
  const prefix = 'ORD' + date.getFullYear().toString().slice(2) + 
    (date.getMonth() + 1).toString().padStart(2, '0') + 
    date.getDate().toString().padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return prefix + random;
}

function generateTicketNo(): string {
  const date = new Date();
  const prefix = 'TKT' + date.getFullYear().toString().slice(2) + 
    (date.getMonth() + 1).toString().padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 10).toUpperCase();
  return prefix + random;
}

export class OrderService {
  static getAll(options?: {
    userId?: number;
    sessionId?: number;
    status?: OrderStatus;
  }): (Order & { user?: any; session?: any; tickets?: any[] })[] {
    let query = 'SELECT * FROM orders WHERE 1=1';
    const params: any[] = [];
    
    if (options?.userId) {
      query += ' AND user_id = ?';
      params.push(options.userId);
    }
    if (options?.sessionId) {
      query += ' AND session_id = ?';
      params.push(options.sessionId);
    }
    if (options?.status) {
      query += ' AND status = ?';
      params.push(options.status);
    }
    query += ' ORDER BY created_at DESC';
    
    const stmt = db.prepare(query);
    const orders = stmt.all(...params) as Order[];
    
    return orders.map(o => {
      const session = SessionService.getById(o.session_id);
      const tickets = this.getOrderTickets(o.id);
      return { ...o, session, tickets };
    });
  }

  static getById(id: number): (Order & { user?: any; session?: any; tickets?: any[] }) | null {
    const stmt = db.prepare('SELECT * FROM orders WHERE id = ?');
    const order = stmt.get(id) as Order | undefined;
    if (!order) return null;
    
    const session = SessionService.getById(order.session_id);
    const tickets = this.getOrderTickets(order.id);
    return { ...order, session, tickets };
  }

  static getOrderTickets(orderId: number): any[] {
    const stmt = db.prepare(`
      SELECT t.*, s.row_label, s.column_num, s.seat_code 
      FROM tickets t
      JOIN seats s ON t.seat_id = s.id
      WHERE t.order_id = ?
    `);
    return stmt.all(orderId);
  }

  static create(data: {
    userId: number;
    sessionId: number;
    seatIds: number[];
    couponId?: number;
  }): Order {
    const session = SessionService.getById(data.sessionId);
    if (!session) throw new Error('场次不存在');
    
    const seatData = HallService.getSeats(session.hall_id);
    const selectedSeats = seatData.filter(s => data.seatIds.includes(s.id));
    
    if (selectedSeats.length !== data.seatIds.length) {
      throw new Error('部分座位不存在');
    }
    
    const createOrderTx = db.transaction(() => {
      const ticketStmt = db.prepare(`
        SELECT seat_id, status FROM tickets 
        WHERE session_id = ? AND seat_id IN (${data.seatIds.map(() => '?').join(',')})
        AND status != 'refunded'
      `);
      const soldTickets = ticketStmt.all(data.sessionId, ...data.seatIds) as { seat_id: number; status: string }[];
      
      if (soldTickets.length > 0) {
        throw new Error('部分座位已售出');
      }
      
      let totalAmount = 0;
      const ticketDetails = selectedSeats.map(seat => {
        let price = session.normal_price;
        if (seat.zone === 'VIP') price = session.vip_price;
        if (seat.zone === 'couple') price = session.couple_price;
        totalAmount += price;
        return { seat, price, zone: seat.zone };
      });
      
      const discountAmount = 0;
      const payAmount = totalAmount - discountAmount;
      const orderNo = generateOrderNo();
      
      const orderStmt = db.prepare(`
        INSERT INTO orders (order_no, user_id, session_id, total_amount, discount_amount, pay_amount, status)
        VALUES (?, ?, ?, ?, ?, ?, 'pending')
      `);
      const orderResult = orderStmt.run(orderNo, data.userId, data.sessionId, totalAmount, discountAmount, payAmount);
      const orderId = orderResult.lastInsertRowid as number;
      
      const insertTicketStmt = db.prepare(`
        INSERT INTO tickets (ticket_no, order_id, session_id, seat_id, price, zone, qr_code, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'valid')
      `);
      
      for (const ticket of ticketDetails) {
        insertTicketStmt.run(
          generateTicketNo(),
          orderId,
          data.sessionId,
          ticket.seat.id,
          ticket.price,
          ticket.zone,
          generateTicketNo()
        );
      }
      
      return {
        id: orderId,
        order_no: orderNo,
        user_id: data.userId,
        session_id: data.sessionId,
        total_amount: totalAmount,
        discount_amount: discountAmount,
        pay_amount: payAmount,
        status: 'pending' as OrderStatus,
        created_at: new Date().toISOString()
      };
    });
    
    try {
      return createOrderTx();
    } catch (error: any) {
      throw new Error(error.message || '创建订单失败');
    }
  }

  static pay(id: number, payMethod: PayMethod): Order | null {
    const order = this.getById(id);
    if (!order || order.status !== 'pending') {
      throw new Error('订单状态错误');
    }
    
    const payTx = db.transaction(() => {
      const stmt = db.prepare('UPDATE orders SET status = ?, pay_method = ? WHERE id = ?');
      stmt.run('paid', payMethod, id);
      
      const member = MemberService.getByUserId(order.user_id);
      if (member) {
        const points = MemberService.calculatePointsFromOrder(order.pay_amount, 1);
        if (points > 0) {
          const updateMemberStmt = db.prepare('UPDATE members SET points = points + ?, total_spent = total_spent + ? WHERE id = ?');
          updateMemberStmt.run(points, order.pay_amount, member.id);
          
          const recordStmt = db.prepare(`
            INSERT INTO point_records (member_id, change, reason, order_id)
            VALUES (?, ?, ?, ?)
          `);
          recordStmt.run(member.id, points, '购票消费', id);
        } else {
          const updateMemberStmt = db.prepare('UPDATE members SET total_spent = total_spent + ? WHERE id = ?');
          updateMemberStmt.run(order.pay_amount, member.id);
        }
      }
      
      return true;
    });
    
    try {
      payTx();
    } catch (error) {
      console.error('支付事务失败:', error);
    }
    
    return this.getById(id);
  }

  static refund(id: number): boolean {
    const order = this.getById(id);
    if (!order || order.status !== 'paid') {
      throw new Error('订单状态错误');
    }
    
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run('refunded', id);
    db.prepare('UPDATE tickets SET status = ? WHERE order_id = ?').run('refunded', id);
    
    return true;
  }
}
