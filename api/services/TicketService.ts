import db from '../db/index.js';
import type { Ticket, TicketStatus } from '../../shared/types.js';
import { SessionService } from './SessionService.js';

export class TicketService {
  static verify(ticketNo: string): any {
    const stmt = db.prepare(`
      SELECT t.*, s.row_label, s.column_num, s.seat_code,
             sess.start_time, sess.end_time,
             m.title as movie_title,
             h.name as hall_name
      FROM tickets t
      JOIN seats s ON t.seat_id = s.id
      JOIN sessions sess ON t.session_id = sess.id
      JOIN movies m ON sess.movie_id = m.id
      JOIN halls h ON sess.hall_id = h.id
      WHERE t.ticket_no = ? OR t.qr_code = ?
    `);
    const ticket = stmt.get(ticketNo, ticketNo);
    return ticket || null;
  }

  static checkIn(ticketId: number): any {
    const stmt = db.prepare(`
      SELECT t.*, sess.start_time, sess.end_time, sess.status as session_status
      FROM tickets t
      JOIN sessions sess ON t.session_id = sess.id
      WHERE t.id = ?
    `);
    const ticket = stmt.get(ticketId) as any;
    
    if (!ticket) {
      throw new Error('票不存在');
    }
    
    if (ticket.status === 'used') {
      throw new Error('该票已检票');
    }
    
    if (ticket.status === 'refunded') {
      throw new Error('该票已退票');
    }
    
    if (ticket.session_status === 'ended') {
      throw new Error('该场次已结束');
    }
    
    const now = new Date();
    const startTime = new Date(ticket.start_time);
    const diffMinutes = (startTime.getTime() - now.getTime()) / (1000 * 60);
    
    if (diffMinutes > 30) {
      throw new Error('检票时间未到，请提前30分钟检票');
    }
    
    db.prepare(`
      UPDATE tickets SET status = 'used', checked_in_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(ticketId);
    
    return this.verify(ticket.ticket_no);
  }

  static getCheckInLog(date?: string): any[] {
    let query = `
      SELECT t.*, s.row_label, s.column_num, s.seat_code,
             m.title as movie_title,
             h.name as hall_name,
             u.name as user_name
      FROM tickets t
      JOIN seats s ON t.seat_id = s.id
      JOIN sessions sess ON t.session_id = sess.id
      JOIN movies m ON sess.movie_id = m.id
      JOIN halls h ON sess.hall_id = h.id
      JOIN orders o ON t.order_id = o.id
      JOIN users u ON o.user_id = u.id
      WHERE t.status = 'used'
    `;
    const params: any[] = [];
    
    if (date) {
      query += ' AND DATE(t.checked_in_at) = ?';
      params.push(date);
    }
    query += ' ORDER BY t.checked_in_at DESC';
    
    const stmt = db.prepare(query);
    return stmt.all(...params);
  }
}
