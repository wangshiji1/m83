import db from '../db/index.js';
import type { User, UserRole } from '../../shared/types.js';

export class AuthService {
  static login(username: string, password: string): User | null {
    const stmt = db.prepare('SELECT id, username, role, name, phone, created_at FROM users WHERE username = ? AND password = ?');
    const user = stmt.get(username, password) as User | undefined;
    return user || null;
  }

  static register(username: string, password: string, name: string, phone: string): User {
    const stmt = db.prepare(`
      INSERT INTO users (username, password, role, name, phone)
      VALUES (?, ?, 'customer', ?, ?)
    `);
    const result = stmt.run(username, password, name, phone);
    return {
      id: result.lastInsertRowid as number,
      username,
      role: 'customer',
      name,
      phone,
      created_at: new Date().toISOString()
    };
  }

  static getById(id: number): User | null {
    const stmt = db.prepare('SELECT id, username, role, name, phone, created_at FROM users WHERE id = ?');
    const user = stmt.get(id) as User | undefined;
    return user || null;
  }

  static getAll(): User[] {
    const stmt = db.prepare('SELECT id, username, role, name, phone, created_at FROM users ORDER BY created_at DESC');
    return stmt.all() as User[];
  }
}
