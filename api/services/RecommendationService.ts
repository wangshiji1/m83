import db from '../db/index.js';
import type { Movie, Hall } from '../../shared/types.js';

export class RecommendationService {
  static getScheduleRecommendations(date?: string): any[] {
    const targetDate = date || new Date().toISOString().split('T')[0];
    
    const movieStatsStmt = db.prepare(`
      SELECT 
        m.id as movie_id,
        m.title,
        m.duration,
        m.genre,
        COUNT(CASE WHEN o.status = 'paid' AND t.status != 'refunded' THEN t.id ELSE NULL END) as total_tickets,
        COALESCE(SUM(CASE WHEN o.status = 'paid' THEN t.price WHEN o.status = 'refunded' THEN -t.price ELSE 0 END), 0) as total_revenue,
        COUNT(DISTINCT s.id) as session_count,
        ROUND(COUNT(CASE WHEN o.status = 'paid' AND t.status != 'refunded' THEN t.id ELSE NULL END) * 1.0 / NULLIF(COUNT(DISTINCT s.id), 0), 2) as avg_tickets_per_session
      FROM movies m
      LEFT JOIN sessions s ON m.id = s.movie_id AND DATE(s.start_time) >= DATE('now', '-30 days') AND s.status != 'cancelled'
      LEFT JOIN tickets t ON s.id = t.session_id
      LEFT JOIN orders o ON t.order_id = o.id
      WHERE m.status = 'showing'
      GROUP BY m.id
      ORDER BY total_revenue DESC
    `);
    
    const movieStats = movieStatsStmt.all() as any[];
    
    const hallsStmt = db.prepare(`
      SELECT id, name, type, capacity FROM halls WHERE status = 'active'
    `);
    const halls = hallsStmt.all() as Hall[];
    
    const recommendations = movieStats.map((movie, index) => {
      const score = this.calculateScore(movie, index);
      const hallPriority = this.getHallPriority(movie, halls);
      const timePriority = this.getTimePriority(movie);
      const reason = this.generateReason(movie, score, index);
      
      return {
        movie_id: movie.movie_id,
        title: movie.title,
        duration: movie.duration,
        genre: movie.genre,
        score,
        hall_priority: hallPriority,
        time_priority: timePriority,
        reason,
        stats: {
          total_tickets: movie.total_tickets,
          total_revenue: movie.total_revenue,
          session_count: movie.session_count,
          avg_tickets_per_session: movie.avg_tickets_per_session
        }
      };
    });
    
    return recommendations.sort((a, b) => b.score - a.score);
  }

  private static calculateScore(movie: any, rank: number): number {
    let score = 0;
    
    const revenueScore = Math.min(movie.total_revenue / 1000, 100) * 0.5;
    const ticketScore = Math.min(movie.total_tickets / 50, 100) * 0.3;
    const avgScore = Math.min(movie.avg_tickets_per_session / 20, 100) * 0.15;
    const rankScore = Math.max(0, 100 - rank * 10) * 0.05;
    
    score = revenueScore + ticketScore + avgScore + rankScore;
    
    return Math.round(score * 10) / 10;
  }

  private static getHallPriority(movie: any, halls: Hall[]): number[] {
    const sortedHalls = [...halls].sort((a, b) => {
      if (movie.total_revenue > 5000) {
        return b.capacity - a.capacity;
      }
      return a.capacity - b.capacity;
    });
    
    return sortedHalls.map(h => h.id);
  }

  private static getTimePriority(movie: any): string[] {
    const avgTickets = movie.avg_tickets_per_session || 0;
    
    if (avgTickets >= 30) {
      return ['20:30', '17:00', '13:30', '10:00'];
    } else if (avgTickets >= 15) {
      return ['17:00', '13:30', '20:30', '10:00'];
    } else {
      return ['10:00', '13:30', '17:00', '20:30'];
    }
  }

  private static generateReason(movie: any, score: number, rank: number): string {
    const reasons: string[] = [];
    
    if (movie.total_revenue >= 10000) {
      reasons.push('票房表现优异');
    } else if (movie.total_revenue >= 5000) {
      reasons.push('票房表现良好');
    } else if (movie.total_revenue >= 1000) {
      reasons.push('票房表现一般');
    }
    
    if (movie.avg_tickets_per_session >= 25) {
      reasons.push('单场上座率高');
    } else if (movie.avg_tickets_per_session >= 10) {
      reasons.push('单场上座率稳定');
    }
    
    if (rank < 3) {
      reasons.push('建议重点排片');
    }
    
    return reasons.join('，') || '常规排片';
  }

  static getHallOccupancyStats(hallId: number, days: number = 30): any {
    const stmt = db.prepare(`
      SELECT 
        s.id,
        m.title,
        s.start_time,
        h.capacity,
        COUNT(CASE WHEN t.status != 'refunded' AND o.status = 'paid' THEN t.id ELSE NULL END) as ticket_count,
        ROUND(COUNT(CASE WHEN t.status != 'refunded' AND o.status = 'paid' THEN t.id ELSE NULL END) * 100.0 / h.capacity, 2) as occupancy_rate
      FROM sessions s
      JOIN halls h ON s.hall_id = h.id
      JOIN movies m ON s.movie_id = m.id
      LEFT JOIN tickets t ON s.id = t.session_id
      LEFT JOIN orders o ON t.order_id = o.id
      WHERE s.hall_id = ? AND DATE(s.start_time) >= DATE('now', '-' || ? || ' days') AND s.status != 'cancelled'
      GROUP BY s.id
      ORDER BY s.start_time DESC
    `);
    
    return stmt.all(hallId, days);
  }

  static getTimeSlotPerformance(days: number = 30): any[] {
    const stmt = db.prepare(`
      SELECT 
        strftime('%H:%M', s.start_time) as time_slot,
        COUNT(DISTINCT s.id) as session_count,
        COUNT(CASE WHEN t.status != 'refunded' AND o.status = 'paid' THEN t.id ELSE NULL END) as total_tickets,
        ROUND(AVG(CASE WHEN t.status != 'refunded' AND o.status = 'paid' THEN 1 ELSE 0 END), 4) as avg_tickets
      FROM sessions s
      LEFT JOIN tickets t ON s.id = t.session_id
      LEFT JOIN orders o ON t.order_id = o.id
      WHERE DATE(s.start_time) >= DATE('now', '-' || ? || ' days') AND s.status != 'cancelled'
      GROUP BY time_slot
      ORDER BY total_tickets DESC
    `);
    
    return stmt.all(days);
  }
}
