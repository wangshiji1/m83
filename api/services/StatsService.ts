import db from '../db/index.js';

export class StatsService {
  static getDashboardData() {
    const today = new Date().toISOString().split('T')[0];
    
    const todaySessionsStmt = db.prepare(`
      SELECT COUNT(*) as count FROM sessions 
      WHERE DATE(start_time) = ? AND status != 'cancelled'
    `);
    const todaySessions = todaySessionsStmt.get(today) as { count: number };
    
    const todayTicketsStmt = db.prepare(`
      SELECT COUNT(*) as count FROM tickets t
      JOIN orders o ON t.order_id = o.id
      WHERE DATE(o.created_at) = ? AND o.status = 'paid' AND t.status != 'refunded'
    `);
    const todayTickets = todayTicketsStmt.get(today) as { count: number };
    
    const todayRevenueStmt = db.prepare(`
      SELECT COALESCE(SUM(CASE WHEN o.status = 'paid' THEN o.pay_amount ELSE 0 END), 0) as total
      FROM orders
      WHERE DATE(created_at) = ?
    `);
    const todayRevenue = todayRevenueStmt.get(today) as { total: number };
    
    const todayRefundStmt = db.prepare(`
      SELECT COALESCE(SUM(pay_amount), 0) as total FROM orders
      WHERE DATE(created_at) = ? AND status = 'refunded'
    `);
    const todayRefund = todayRefundStmt.get(today) as { total: number };
    
    const netRevenue = todayRevenue.total - todayRefund.total;
    
    const newMembersStmt = db.prepare(`
      SELECT COUNT(*) as count FROM members
      WHERE DATE(created_at) = ?
    `);
    const newMembers = newMembersStmt.get(today) as { count: number };
    
    const revenueTrendStmt = db.prepare(`
      SELECT 
        DATE(created_at) as date,
        COALESCE(SUM(CASE WHEN status = 'paid' THEN pay_amount ELSE 0 END), 0) as gross_amount,
        COALESCE(SUM(CASE WHEN status = 'refunded' THEN pay_amount ELSE 0 END), 0) as refund_amount,
        COALESCE(SUM(CASE WHEN status = 'paid' THEN pay_amount WHEN status = 'refunded' THEN -pay_amount ELSE 0 END), 0) as net_amount
      FROM orders
      WHERE created_at >= DATE('now', '-7 days')
      GROUP BY DATE(created_at)
      ORDER BY date
    `);
    const revenueTrend = revenueTrendStmt.all() as { date: string; gross_amount: number; refund_amount: number; net_amount: number }[];
    
    const topMoviesStmt = db.prepare(`
      SELECT 
        m.title,
        COUNT(CASE WHEN o.status = 'paid' THEN t.id ELSE NULL END) as tickets,
        COALESCE(SUM(CASE WHEN o.status = 'paid' THEN t.price WHEN o.status = 'refunded' THEN -t.price ELSE 0 END), 0) as revenue
      FROM tickets t
      JOIN orders o ON t.order_id = o.id
      JOIN sessions s ON t.session_id = s.id
      JOIN movies m ON s.movie_id = m.id
      WHERE o.status IN ('paid', 'refunded')
      GROUP BY m.id
      ORDER BY revenue DESC
      LIMIT 5
    `);
    const topMovies = topMoviesStmt.all() as { title: string; tickets: number; revenue: number }[];
    
    return {
      today_sessions: todaySessions.count,
      today_tickets: todayTickets.count,
      today_revenue: netRevenue,
      today_refund: todayRefund.total,
      new_members: newMembers.count,
      revenue_trend: revenueTrend.map(r => ({ ...r, amount: r.net_amount })),
      top_movies: topMovies
    };
  }

  static getBoxOffice(options?: {
    startDate?: string;
    endDate?: string;
    groupBy?: 'day' | 'movie' | 'hall';
  }) {
    const startDate = options?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = options?.endDate || new Date().toISOString().split('T')[0];
    const groupBy = options?.groupBy || 'day';
    
    let groupField = 'DATE(o.created_at)';
    let selectField = 'DATE(o.created_at) as period';
    
    if (groupBy === 'movie') {
      groupField = 'm.id';
      selectField = 'm.title as period';
    } else if (groupBy === 'hall') {
      groupField = 'h.id';
      selectField = 'h.name as period';
    }
    
    const stmt = db.prepare(`
      SELECT 
        ${selectField},
        COUNT(DISTINCT CASE WHEN o.status = 'paid' THEN o.id ELSE NULL END) as order_count,
        COUNT(CASE WHEN o.status = 'paid' AND t.status != 'refunded' THEN t.id ELSE NULL END) as ticket_count,
        COALESCE(SUM(CASE WHEN o.status = 'paid' THEN o.pay_amount WHEN o.status = 'refunded' THEN -o.pay_amount ELSE 0 END), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN o.status = 'paid' THEN o.pay_amount ELSE 0 END), 0) as gross_revenue,
        COALESCE(SUM(CASE WHEN o.status = 'refunded' THEN o.pay_amount ELSE 0 END), 0) as refund_amount
      FROM orders o
      JOIN tickets t ON o.id = t.order_id
      JOIN sessions s ON o.session_id = s.id
      JOIN movies m ON s.movie_id = m.id
      JOIN halls h ON s.hall_id = h.id
      WHERE o.status IN ('paid', 'refunded') AND DATE(o.created_at) BETWEEN ? AND ?
      GROUP BY ${groupField}
      ORDER BY total_revenue DESC
    `);
    
    return stmt.all(startDate, endDate);
  }

  static getMovieRank(options?: {
    startDate?: string;
    endDate?: string;
    limit?: number;
  }) {
    const startDate = options?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = options?.endDate || new Date().toISOString().split('T')[0];
    const limit = options?.limit || 10;
    
    const stmt = db.prepare(`
      SELECT 
        m.id,
        m.title,
        m.poster_url,
        COUNT(DISTINCT CASE WHEN o.status = 'paid' THEN o.id ELSE NULL END) as order_count,
        COUNT(CASE WHEN o.status = 'paid' AND t.status != 'refunded' THEN t.id ELSE NULL END) as ticket_count,
        COALESCE(SUM(CASE WHEN o.status = 'paid' THEN o.pay_amount WHEN o.status = 'refunded' THEN -o.pay_amount ELSE 0 END), 0) as total_revenue,
        COALESCE(AVG(CASE WHEN o.status = 'paid' THEN o.pay_amount ELSE NULL END), 0) as avg_amount
      FROM orders o
      JOIN tickets t ON o.id = t.order_id
      JOIN sessions s ON o.session_id = s.id
      JOIN movies m ON s.movie_id = m.id
      WHERE o.status IN ('paid', 'refunded') AND DATE(o.created_at) BETWEEN ? AND ?
      GROUP BY m.id
      ORDER BY total_revenue DESC
      LIMIT ?
    `);
    
    return stmt.all(startDate, endDate, limit);
  }

  static getHallUsage(options?: {
    startDate?: string;
    endDate?: string;
  }) {
    const startDate = options?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = options?.endDate || new Date().toISOString().split('T')[0];
    
    const stmt = db.prepare(`
      SELECT 
        h.id,
        h.name,
        h.type,
        h.capacity,
        COUNT(DISTINCT s.id) as session_count,
        COUNT(CASE WHEN t.status != 'refunded' AND o.status = 'paid' THEN t.id ELSE NULL END) as ticket_count,
        COALESCE(SUM(CASE WHEN t.status != 'refunded' AND o.status = 'paid' THEN t.price WHEN o.status = 'refunded' THEN -t.price ELSE 0 END), 0) as total_revenue,
        ROUND(
          COUNT(CASE WHEN t.status != 'refunded' AND o.status = 'paid' THEN t.id ELSE NULL END) * 100.0 / 
          NULLIF(COUNT(DISTINCT s.id) * h.capacity, 0), 2
        ) as occupancy_rate
      FROM halls h
      LEFT JOIN sessions s ON h.id = s.hall_id AND DATE(s.start_time) BETWEEN ? AND ? AND s.status != 'cancelled'
      LEFT JOIN tickets t ON s.id = t.session_id
      LEFT JOIN orders o ON t.order_id = o.id AND o.status IN ('paid', 'refunded')
      GROUP BY h.id
      ORDER BY h.id
    `);
    
    return stmt.all(startDate, endDate);
  }
}
