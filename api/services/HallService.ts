import db from '../db/index.js';
import type { Hall, HallStatus, HallType, Seat, SeatZone } from '../../shared/types.js';

export class HallService {
  static getAll(status?: HallStatus): Hall[] {
    let query = 'SELECT * FROM halls WHERE 1=1';
    const params: any[] = [];
    
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    query += ' ORDER BY id';
    
    const stmt = db.prepare(query);
    return stmt.all(...params) as Hall[];
  }

  static getById(id: number): Hall | null {
    const stmt = db.prepare('SELECT * FROM halls WHERE id = ?');
    const hall = stmt.get(id) as Hall | undefined;
    return hall || null;
  }

  static create(data: Omit<Hall, 'id' | 'created_at'>): Hall {
    const stmt = db.prepare(`
      INSERT INTO halls (name, type, capacity, status)
      VALUES (@name, @type, @capacity, @status)
    `);
    const result = stmt.run(data);
    return { ...data, id: result.lastInsertRowid as number, created_at: new Date().toISOString() };
  }

  static update(id: number, data: Partial<Hall>): Hall | null {
    const fields = Object.keys(data).filter(k => k !== 'id').map(k => `${k} = @${k}`).join(', ');
    if (!fields) return this.getById(id);
    
    const stmt = db.prepare(`UPDATE halls SET ${fields} WHERE id = @id`);
    stmt.run({ ...data, id });
    return this.getById(id);
  }

  static delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM halls WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  static getSeats(hallId: number): Seat[] {
    const stmt = db.prepare('SELECT * FROM seats WHERE hall_id = ? ORDER BY row_label, column_num');
    return stmt.all(hallId) as Seat[];
  }

  static updateSeats(hallId: number, seats: Omit<Seat, 'id' | 'hall_id'>[]): Seat[] {
    db.prepare('DELETE FROM seats WHERE hall_id = ?').run(hallId);
    
    const insertStmt = db.prepare(`
      INSERT INTO seats (hall_id, row_label, column_num, zone, seat_code)
      VALUES (@hall_id, @row_label, @column_num, @zone, @seat_code)
    `);
    
    const insertMany = db.transaction((seatsData) => {
      for (const seat of seatsData) {
        insertStmt.run({ ...seat, hall_id: hallId });
      }
    });
    
    insertMany(seats);
    return this.getSeats(hallId);
  }
}
