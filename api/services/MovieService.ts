import db from '../db/index.js';
import type { Movie, MovieStatus } from '../../shared/types.js';

export class MovieService {
  static getAll(status?: MovieStatus, genre?: string): Movie[] {
    let query = 'SELECT * FROM movies WHERE 1=1';
    const params: any[] = [];
    
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (genre) {
      query += ' AND genre LIKE ?';
      params.push(`%${genre}%`);
    }
    query += ' ORDER BY created_at DESC';
    
    const stmt = db.prepare(query);
    return stmt.all(...params) as Movie[];
  }

  static getById(id: number): Movie | null {
    const stmt = db.prepare('SELECT * FROM movies WHERE id = ?');
    const movie = stmt.get(id) as Movie | undefined;
    return movie || null;
  }

  static create(data: Omit<Movie, 'id' | 'created_at'>): Movie {
    const stmt = db.prepare(`
      INSERT INTO movies (title, director, cast, duration, genre, rating, poster_url, trailer_url, description, status, release_date)
      VALUES (@title, @director, @cast, @duration, @genre, @rating, @poster_url, @trailer_url, @description, @status, @release_date)
    `);
    const result = stmt.run(data);
    return { ...data, id: result.lastInsertRowid as number, created_at: new Date().toISOString() };
  }

  static update(id: number, data: Partial<Movie>): Movie | null {
    const fields = Object.keys(data).filter(k => k !== 'id').map(k => `${k} = @${k}`).join(', ');
    if (!fields) return this.getById(id);
    
    const stmt = db.prepare(`UPDATE movies SET ${fields} WHERE id = @id`);
    stmt.run({ ...data, id });
    return this.getById(id);
  }

  static delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM movies WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  static updateStatus(id: number, status: MovieStatus): Movie | null {
    const stmt = db.prepare('UPDATE movies SET status = ? WHERE id = ?');
    stmt.run(status, id);
    return this.getById(id);
  }
}
