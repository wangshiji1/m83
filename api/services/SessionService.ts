import db from '../db/index.js';
import type { Session, SessionStatus } from '../../shared/types.js';
import { MovieService } from './MovieService.js';
import { HallService } from './HallService.js';

export class SessionService {
  static getAll(options?: {
    date?: string;
    hallId?: number;
    movieId?: number;
    status?: SessionStatus;
  }): (Session & { movie?: any; hall?: any })[] {
    let query = 'SELECT * FROM sessions WHERE 1=1';
    const params: any[] = [];
    
    if (options?.date) {
      query += ' AND DATE(start_time) = ?';
      params.push(options.date);
    }
    if (options?.hallId) {
      query += ' AND hall_id = ?';
      params.push(options.hallId);
    }
    if (options?.movieId) {
      query += ' AND movie_id = ?';
      params.push(options.movieId);
    }
    if (options?.status) {
      query += ' AND status = ?';
      params.push(options.status);
    }
    query += ' ORDER BY start_time';
    
    const stmt = db.prepare(query);
    const sessions = stmt.all(...params) as Session[];
    
    return sessions.map(s => ({
      ...s,
      movie: MovieService.getById(s.movie_id),
      hall: HallService.getById(s.hall_id)
    }));
  }

  static getById(id: number): (Session & { movie?: any; hall?: any }) | null {
    const stmt = db.prepare('SELECT * FROM sessions WHERE id = ?');
    const session = stmt.get(id) as Session | undefined;
    if (!session) return null;
    
    return {
      ...session,
      movie: MovieService.getById(session.movie_id),
      hall: HallService.getById(session.hall_id)
    };
  }

  static checkConflict(hallId: number, startTime: string, endTime: string, excludeId?: number): boolean {
    const intervalMinutes = 15;
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    const checkStart = new Date(start.getTime() - intervalMinutes * 60 * 1000).toISOString();
    const checkEnd = new Date(end.getTime() + intervalMinutes * 60 * 1000).toISOString();
    
    let query = `
      SELECT COUNT(*) as count FROM sessions 
      WHERE hall_id = ? AND status != 'cancelled'
      AND (
        (start_time < ? AND end_time > ?)
        OR (start_time < ? AND end_time > ?)
        OR (start_time >= ? AND end_time <= ?)
      )
    `;
    const params: any[] = [hallId, checkEnd, checkStart, checkEnd, checkStart, checkStart, checkEnd];
    
    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }
    
    const stmt = db.prepare(query);
    const result = stmt.get(...params) as { count: number };
    return result.count > 0;
  }

  static create(data: Omit<Session, 'id' | 'created_at'>): Session {
    const conflict = this.checkConflict(data.hall_id, data.start_time, data.end_time);
    if (conflict) {
      throw new Error('该时段影厅已有排片');
    }
    
    const stmt = db.prepare(`
      INSERT INTO sessions (movie_id, hall_id, start_time, end_time, vip_price, normal_price, couple_price, status)
      VALUES (@movie_id, @hall_id, @start_time, @end_time, @vip_price, @normal_price, @couple_price, @status)
    `);
    const result = stmt.run(data);
    return { ...data, id: result.lastInsertRowid as number, created_at: new Date().toISOString() };
  }

  static update(id: number, data: Partial<Session>): Session | null {
    const existing = this.getById(id);
    if (!existing) return null;
    
    const hallId = data.hall_id || existing.hall_id;
    const startTime = data.start_time || existing.start_time;
    const endTime = data.end_time || existing.end_time;
    
    const conflict = this.checkConflict(hallId, startTime, endTime, id);
    if (conflict) {
      throw new Error('该时段影厅已有排片');
    }
    
    const fields = Object.keys(data).filter(k => k !== 'id').map(k => `${k} = @${k}`).join(', ');
    if (!fields) return existing as Session;
    
    const stmt = db.prepare(`UPDATE sessions SET ${fields} WHERE id = @id`);
    stmt.run({ ...data, id });
    return this.getById(id) as Session;
  }

  static delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM sessions WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  static getCalendarData(startDate: string, endDate: string) {
    const halls = HallService.getAll('active');
    
    const stmt = db.prepare(`
      SELECT * FROM sessions 
      WHERE DATE(start_time) BETWEEN ? AND ?
      AND status != 'cancelled'
      ORDER BY start_time
    `);
    const sessions = stmt.all(startDate, endDate) as Session[];
    
    const sessionsWithDetails = sessions.map(s => ({
      ...s,
      movie: MovieService.getById(s.movie_id),
      hall: HallService.getById(s.hall_id)
    }));
    
    return { halls, sessions: sessionsWithDetails };
  }

  static getSessionSeats(sessionId: number) {
    const session = this.getById(sessionId);
    if (!session) return null;
    
    const seats = HallService.getSeats(session.hall_id);
    
    const ticketStmt = db.prepare(`
      SELECT seat_id, status FROM tickets 
      WHERE session_id = ? AND status != 'refunded'
    `);
    const soldTickets = ticketStmt.all(sessionId) as { seat_id: number; status: string }[];
    
    const soldSeatIds = new Set(soldTickets.map(t => t.seat_id));
    const usedSeatIds = new Set(soldTickets.filter(t => t.status === 'used').map(t => t.seat_id));
    
    return {
      session,
      seats: seats.map(seat => ({
        ...seat,
        status: usedSeatIds.has(seat.id) ? 'used' : 
                soldSeatIds.has(seat.id) ? 'sold' : 'available'
      }))
    };
  }
}
