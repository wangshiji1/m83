import db from '../db/index.js';
import type { Promotion, Coupon } from '../../shared/types.js';

export class MarketingService {
  static getAllPromotions(status?: string): any[] {
    let query = `
      SELECT 
        p.*,
        m.title as movie_title,
        h.name as hall_name
      FROM promotions p
      LEFT JOIN movies m ON p.movie_id = m.id
      LEFT JOIN halls h ON p.hall_id = h.id
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY p.created_at DESC';
    
    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  static getPromotionById(id: number): any | null {
    const stmt = db.prepare(`
      SELECT 
        p.*,
        m.title as movie_title,
        h.name as hall_name
      FROM promotions p
      LEFT JOIN movies m ON p.movie_id = m.id
      LEFT JOIN halls h ON p.hall_id = h.id
      WHERE p.id = ?
    `);
    return stmt.get(id) || null;
  }

  static createPromotion(data: {
    name: string;
    type: 'session_discount' | 'special_price';
    value: number;
    movie_id?: number;
    hall_id?: number;
    start_date: string;
    end_date: string;
    start_time?: string;
    end_time?: string;
    min_purchase?: number;
  }): any {
    const stmt = db.prepare(`
      INSERT INTO promotions (name, type, value, movie_id, hall_id, start_date, end_date, start_time, end_time, min_purchase, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
    `);
    
    const result = stmt.run(
      data.name,
      data.type,
      data.value,
      data.movie_id || null,
      data.hall_id || null,
      data.start_date,
      data.end_date,
      data.start_time || null,
      data.end_time || null,
      data.min_purchase || 0
    );
    
    return {
      id: result.lastInsertRowid as number,
      ...data,
      status: 'active',
      created_at: new Date().toISOString()
    };
  }

  static updatePromotion(id: number, data: Partial<Promotion>): boolean {
    const fields = Object.keys(data).filter(k => k !== 'id').map(k => `${k} = ?`).join(', ');
    const values = Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id');
    
    const stmt = db.prepare(`UPDATE promotions SET ${fields} WHERE id = ?`);
    const result = stmt.run(...values, id);
    
    return result.changes > 0;
  }

  static deletePromotion(id: number): boolean {
    const stmt = db.prepare('DELETE FROM promotions WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  static getAvailablePromotions(sessionId?: number, movieId?: number, hallId?: number): any[] {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().slice(0, 5);
    
    let query = `
      SELECT * FROM promotions 
      WHERE status = 'active'
      AND start_date <= ?
      AND end_date >= ?
    `;
    const params: any[] = [today, today];
    
    if (movieId) {
      query += ' AND (movie_id IS NULL OR movie_id = ?)';
      params.push(movieId);
    }
    if (hallId) {
      query += ' AND (hall_id IS NULL OR hall_id = ?)';
      params.push(hallId);
    }
    
    query += `
      AND (start_time IS NULL OR start_time <= ?)
      AND (end_time IS NULL OR end_time >= ?)
    `;
    params.push(currentTime, currentTime);
    
    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  static calculateDiscount(amount: number, sessionId?: number, movieId?: number, hallId?: number): {
    discount: number;
    promotions: any[];
  } {
    const promotions = this.getAvailablePromotions(sessionId, movieId, hallId);
    let totalDiscount = 0;
    const appliedPromotions: any[] = [];
    
    for (const promo of promotions) {
      if (amount >= promo.min_purchase) {
        let discount = 0;
        
        if (promo.type === 'session_discount') {
          discount = amount * (1 - promo.value);
        } else if (promo.type === 'special_price') {
          discount = amount - promo.value;
        }
        
        if (discount > 0) {
          totalDiscount += discount;
          appliedPromotions.push({ ...promo, discount });
        }
      }
    }
    
    return {
      discount: Math.min(totalDiscount, amount),
      promotions: appliedPromotions
    };
  }

  static getAllCoupons(status?: string): Coupon[] {
    let query = 'SELECT * FROM coupons';
    const params: any[] = [];
    
    if (status) {
      if (status === 'active') {
        query += ' WHERE start_date <= DATE("now") AND end_date >= DATE("now") AND used_count < total_count';
      } else if (status === 'expired') {
        query += ' WHERE end_date < DATE("now")';
      }
    }
    
    query += ' ORDER BY created_at DESC';
    
    const stmt = db.prepare(query);
    return stmt.all(...params) as Coupon[];
  }

  static createCoupon(data: {
    name: string;
    type: 'percent' | 'fixed';
    value: number;
    min_amount: number;
    start_date: string;
    end_date: string;
    total_count: number;
  }): any {
    const stmt = db.prepare(`
      INSERT INTO coupons (name, type, value, min_amount, start_date, end_date, total_count, used_count)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0)
    `);
    
    const result = stmt.run(
      data.name,
      data.type,
      data.value,
      data.min_amount,
      data.start_date,
      data.end_date,
      data.total_count
    );
    
    return {
      id: result.lastInsertRowid as number,
      ...data,
      used_count: 0
    };
  }

  static updateCoupon(id: number, data: Partial<Coupon>): boolean {
    const fields = Object.keys(data).filter(k => k !== 'id').map(k => `${k} = ?`).join(', ');
    const values = Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id');
    
    const stmt = db.prepare(`UPDATE coupons SET ${fields} WHERE id = ?`);
    const result = stmt.run(...values, id);
    
    return result.changes > 0;
  }

  static deleteCoupon(id: number): boolean {
    const stmt = db.prepare('DELETE FROM coupons WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  static distributeCouponToUser(userId: number, couponId: number): boolean {
    const couponStmt = db.prepare('SELECT * FROM coupons WHERE id = ?');
    const coupon = couponStmt.get(couponId) as Coupon;
    
    if (!coupon) return false;
    if (coupon.used_count >= coupon.total_count) return false;
    
    const userCheckStmt = db.prepare(`
      SELECT COUNT(*) as count FROM user_coupons 
      WHERE user_id = ? AND coupon_id = ? AND status = 'unused'
    `);
    const check = userCheckStmt.get(userId, couponId) as { count: number };
    if (check.count > 0) return false;
    
    const stmt = db.prepare(`
      INSERT INTO user_coupons (user_id, coupon_id, status)
      VALUES (?, ?, 'unused')
    `);
    
    const result = stmt.run(userId, couponId);
    return result.changes > 0;
  }

  static getUserCoupons(userId: number, status?: string): any[] {
    let query = `
      SELECT 
        uc.*,
        c.name,
        c.type,
        c.value,
        c.min_amount,
        c.start_date,
        c.end_date
      FROM user_coupons uc
      JOIN coupons c ON uc.coupon_id = c.id
      WHERE uc.user_id = ?
    `;
    const params: any[] = [userId];
    
    if (status) {
      query += ' AND uc.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY uc.created_at DESC';
    
    const stmt = db.prepare(query);
    return stmt.all(...params);
  }
}
