import db from '../db/index.js';
import type { Member, MemberLevel, MemberLevelRule, Coupon, UserCoupon, UserCouponStatus, PointProduct, PointRule } from '../../shared/types.js';

export class MemberService {
  static getAll(level?: MemberLevel): any[] {
    let query = `
      SELECT m.*, u.name, u.phone, u.username
      FROM members m
      JOIN users u ON m.user_id = u.id
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (level) {
      query += ' AND m.level = ?';
      params.push(level);
    }
    query += ' ORDER BY m.created_at DESC';
    
    const stmt = db.prepare(query);
    const members = stmt.all(...params) as any[];
    
    return members.map(m => ({
      id: m.id,
      user_id: m.user_id,
      level: m.level,
      points: m.points,
      total_spent: m.total_spent,
      expire_date: m.expire_date,
      created_at: m.created_at,
      user: {
        id: m.user_id,
        name: m.name,
        phone: m.phone,
        username: m.username
      }
    }));
  }

  static getById(id: number): any | null {
    const stmt = db.prepare(`
      SELECT m.*, u.name, u.phone, u.username
      FROM members m
      JOIN users u ON m.user_id = u.id
      WHERE m.id = ?
    `);
    const m = stmt.get(id) as any;
    if (!m) return null;
    
    return {
      id: m.id,
      user_id: m.user_id,
      level: m.level,
      points: m.points,
      total_spent: m.total_spent,
      expire_date: m.expire_date,
      created_at: m.created_at,
      user: {
        id: m.user_id,
        name: m.name,
        phone: m.phone,
        username: m.username
      }
    };
  }

  static getByUserId(userId: number): any | null {
    const stmt = db.prepare(`
      SELECT m.*, u.name, u.phone, u.username
      FROM members m
      JOIN users u ON m.user_id = u.id
      WHERE m.user_id = ?
    `);
    const m = stmt.get(userId) as any;
    if (!m) return null;
    
    return {
      id: m.id,
      user_id: m.user_id,
      level: m.level,
      points: m.points,
      total_spent: m.total_spent,
      expire_date: m.expire_date,
      created_at: m.created_at,
      user: {
        id: m.user_id,
        name: m.name,
        phone: m.phone,
        username: m.username
      }
    };
  }

  static getPointRules(): PointRule[] {
    const stmt = db.prepare('SELECT * FROM point_rules ORDER BY id');
    return stmt.all() as PointRule[];
  }

  static updatePointRule(id: number, data: Partial<PointRule>): boolean {
    const fields = Object.keys(data).filter(k => k !== 'id').map(k => `${k} = ?`).join(', ');
    const values = Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id');
    
    const stmt = db.prepare(`UPDATE point_rules SET ${fields} WHERE id = ?`);
    const result = stmt.run(...values, id);
    return result.changes > 0;
  }

  static getPointProducts(status?: string): PointProduct[] {
    let query = 'SELECT * FROM point_products';
    const params: any[] = [];
    
    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    query += ' ORDER BY points_required';
    
    const stmt = db.prepare(query);
    return stmt.all(...params) as PointProduct[];
  }

  static createPointProduct(data: {
    name: string;
    type: 'ticket' | 'merchandise';
    description: string;
    points_required: number;
    image_url?: string;
    stock: number;
  }): any {
    const stmt = db.prepare(`
      INSERT INTO point_products (name, type, description, points_required, image_url, stock, status)
      VALUES (?, ?, ?, ?, ?, ?, 'active')
    `);
    
    const result = stmt.run(
      data.name,
      data.type,
      data.description,
      data.points_required,
      data.image_url || null,
      data.stock
    );
    
    return {
      id: result.lastInsertRowid as number,
      ...data,
      image_url: data.image_url || '',
      status: 'active'
    };
  }

  static updatePointProduct(id: number, data: Partial<PointProduct>): boolean {
    const fields = Object.keys(data).filter(k => k !== 'id').map(k => `${k} = ?`).join(', ');
    const values = Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id');
    
    const stmt = db.prepare(`UPDATE point_products SET ${fields} WHERE id = ?`);
    const result = stmt.run(...values, id);
    return result.changes > 0;
  }

  static deletePointProduct(id: number): boolean {
    const stmt = db.prepare('DELETE FROM point_products WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  static addPoints(memberId: number, points: number, reason: string, orderId?: number): boolean {
    const addPointsTx = db.transaction(() => {
      const updateStmt = db.prepare('UPDATE members SET points = points + ? WHERE id = ?');
      updateStmt.run(points, memberId);
      
      const recordStmt = db.prepare(`
        INSERT INTO point_records (member_id, change, reason, order_id)
        VALUES (?, ?, ?, ?)
      `);
      recordStmt.run(memberId, points, reason, orderId || null);
      
      return true;
    });
    
    try {
      return addPointsTx();
    } catch (error) {
      return false;
    }
  }

  static redeemProduct(memberId: number, productId: number): any {
    const productStmt = db.prepare('SELECT * FROM point_products WHERE id = ? AND status = "active"');
    const product = productStmt.get(productId) as PointProduct;
    
    if (!product) {
      return { success: false, error: '商品不存在或已下架' };
    }
    
    const memberStmt = db.prepare('SELECT * FROM members WHERE id = ?');
    const member = memberStmt.get(memberId) as Member;
    
    if (!member) {
      return { success: false, error: '会员不存在' };
    }
    
    if (member.points < product.points_required) {
      return { success: false, error: '积分不足' };
    }
    
    if (product.stock !== -1 && product.stock <= 0) {
      return { success: false, error: '库存不足' };
    }
    
    const redeemTx = db.transaction(() => {
      const updateMemberStmt = db.prepare('UPDATE members SET points = points - ? WHERE id = ?');
      updateMemberStmt.run(product.points_required, memberId);
      
      const updateProductStmt = db.prepare('UPDATE point_products SET stock = stock - 1 WHERE id = ? AND stock != -1');
      updateProductStmt.run(productId);
      
      const recordStmt = db.prepare(`
        INSERT INTO point_exchange_records (member_id, product_id, points_cost, status)
        VALUES (?, ?, ?, 'completed')
      `);
      recordStmt.run(memberId, productId, product.points_required);
      
      const pointRecordStmt = db.prepare(`
        INSERT INTO point_records (member_id, change, reason)
        VALUES (?, ?, ?)
      `);
      pointRecordStmt.run(memberId, -product.points_required, `兑换:${product.name}`);
      
      return { success: true, product };
    });
    
    try {
      return redeemTx();
    } catch (error) {
      return { success: false, error: '兑换失败' };
    }
  }

  static getPointRecords(memberId?: number, limit: number = 50): any[] {
    let query = `
      SELECT 
        pr.*,
        u.name as user_name
      FROM point_records pr
      JOIN members m ON pr.member_id = m.id
      JOIN users u ON m.user_id = u.id
    `;
    const params: any[] = [];
    
    if (memberId) {
      query += ' WHERE pr.member_id = ?';
      params.push(memberId);
    }
    
    query += ' ORDER BY pr.created_at DESC LIMIT ?';
    params.push(limit);
    
    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  static getExchangeRecords(memberId?: number, limit: number = 50): any[] {
    let query = `
      SELECT 
        per.*,
        pp.name as product_name,
        pp.type as product_type,
        u.name as user_name
      FROM point_exchange_records per
      JOIN point_products pp ON per.product_id = pp.id
      JOIN members m ON per.member_id = m.id
      JOIN users u ON m.user_id = u.id
    `;
    const params: any[] = [];
    
    if (memberId) {
      query += ' WHERE per.member_id = ?';
      params.push(memberId);
    }
    
    query += ' ORDER BY per.created_at DESC LIMIT ?';
    params.push(limit);
    
    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  static calculatePointsFromOrder(amount: number, sessionCount: number = 1): number {
    const rules = this.getPointRules();
    let totalPoints = 0;
    
    for (const rule of rules) {
      if (rule.status !== 'active') continue;
      
      if (rule.type === 'earn_per_yuan') {
        totalPoints += Math.floor(amount * rule.value);
      } else if (rule.type === 'earn_session') {
        totalPoints += sessionCount * rule.value;
      }
    }
    
    return totalPoints;
  }

  static create(userId: number): Member {
    const existing = this.getByUserId(userId);
    if (existing) {
      throw new Error('该用户已是会员');
    }
    
    const expireDate = new Date();
    expireDate.setFullYear(expireDate.getFullYear() + 1);
    
    const stmt = db.prepare(`
      INSERT INTO members (user_id, level, points, total_spent, expire_date)
      VALUES (?, 'silver', 0, 0, ?)
    `);
    const result = stmt.run(userId, expireDate.toISOString().split('T')[0]);
    
    return {
      id: result.lastInsertRowid as number,
      user_id: userId,
      level: 'silver',
      points: 0,
      total_spent: 0,
      expire_date: expireDate.toISOString().split('T')[0],
      created_at: new Date().toISOString()
    };
  }

  static update(id: number, data: Partial<Member>): Member | null {
    const fields = Object.keys(data).filter(k => k !== 'id').map(k => `${k} = @${k}`).join(', ');
    if (!fields) return this.getById(id);
    
    const stmt = db.prepare(`UPDATE members SET ${fields} WHERE id = @id`);
    stmt.run({ ...data, id });
    return this.getById(id);
  }

  static checkMemberLevel(userId: number): void {
    const member = this.getByUserId(userId);
    if (!member) return;
    const totalSpent = member.total_spent;
    const levels = db.prepare('SELECT * FROM member_levels ORDER BY min_points DESC').all() as any[];
    for (const level of levels) {
      if (totalSpent >= level.min_points) {
        if (member.level !== level.name.toLowerCase()) {
          db.prepare('UPDATE members SET level = ? WHERE user_id = ?').run(level.name.toLowerCase(), userId);
        }
        break;
      }
    }
  }

  static getLevels(): MemberLevelRule[] {
    const stmt = db.prepare('SELECT * FROM member_levels ORDER BY min_points');
    return stmt.all() as MemberLevelRule[];
  }

  static updateLevel(id: number, data: Partial<MemberLevelRule>): MemberLevelRule | null {
    const fields = Object.keys(data).filter(k => k !== 'id').map(k => `${k} = @${k}`).join(', ');
    if (!fields) {
      const stmt = db.prepare('SELECT * FROM member_levels WHERE id = ?');
      return stmt.get(id) as MemberLevelRule || null;
    }
    
    const stmt = db.prepare(`UPDATE member_levels SET ${fields} WHERE id = @id`);
    stmt.run({ ...data, id });
    
    const getStmt = db.prepare('SELECT * FROM member_levels WHERE id = ?');
    return getStmt.get(id) as MemberLevelRule || null;
  }
}

export class CouponService {
  static getAll(): Coupon[] {
    const stmt = db.prepare('SELECT * FROM coupons ORDER BY created_at DESC');
    return stmt.all() as Coupon[];
  }

  static create(data: Omit<Coupon, 'id' | 'used_count'>): Coupon {
    const stmt = db.prepare(`
      INSERT INTO coupons (name, type, value, min_amount, start_date, end_date, total_count, used_count)
      VALUES (@name, @type, @value, @min_amount, @start_date, @end_date, @total_count, 0)
    `);
    const result = stmt.run(data);
    return { ...data, id: result.lastInsertRowid as number, used_count: 0 };
  }

  static issue(couponId: number, userId: number): UserCoupon {
    const couponStmt = db.prepare('SELECT * FROM coupons WHERE id = ?');
    const coupon = couponStmt.get(couponId) as Coupon;
    if (!coupon) throw new Error('优惠券不存在');
    
    if (coupon.used_count >= coupon.total_count) {
      throw new Error('优惠券已领完');
    }
    
    const stmt = db.prepare(`
      INSERT INTO user_coupons (user_id, coupon_id, status)
      VALUES (?, ?, 'unused')
    `);
    const result = stmt.run(userId, couponId);
    
    db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?').run(couponId);
    
    return {
      id: result.lastInsertRowid as number,
      user_id: userId,
      coupon_id: couponId,
      status: 'unused'
    };
  }

  static getUserCoupons(userId: number, status?: UserCouponStatus): (UserCoupon & { coupon?: Coupon })[] {
    let query = `
      SELECT uc.*, c.*
      FROM user_coupons uc
      JOIN coupons c ON uc.coupon_id = c.id
      WHERE uc.user_id = ?
    `;
    const params: any[] = [userId];
    
    if (status) {
      query += ' AND uc.status = ?';
      params.push(status);
    }
    
    const stmt = db.prepare(query);
    const rows = stmt.all(...params) as any[];
    
    return rows.map(r => ({
      id: r.id,
      user_id: r.user_id,
      coupon_id: r.coupon_id,
      status: r.status,
      used_at: r.used_at,
      coupon: {
        id: r.coupon_id,
        name: r.name,
        type: r.type,
        value: r.value,
        min_amount: r.min_amount,
        start_date: r.start_date,
        end_date: r.end_date,
        total_count: r.total_count,
        used_count: r.used_count
      }
    }));
  }
}
