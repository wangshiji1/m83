import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../cinema.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export default db;

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('admin','staff','customer')),
      name TEXT,
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      director TEXT,
      cast TEXT,
      duration INTEGER NOT NULL,
      genre TEXT,
      rating TEXT,
      poster_url TEXT,
      trailer_url TEXT,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'coming' CHECK(status IN ('coming','showing','ended')),
      release_date DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS halls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT DEFAULT '普通' CHECK(type IN ('IMAX','3D','普通')),
      capacity INTEGER NOT NULL,
      status TEXT DEFAULT 'active' CHECK(status IN ('active','maintenance')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS seats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE CASCADE,
      row_label TEXT NOT NULL,
      column_num INTEGER NOT NULL,
      zone TEXT NOT NULL DEFAULT 'normal' CHECK(zone IN ('VIP','normal','couple')),
      seat_code TEXT NOT NULL,
      UNIQUE(hall_id, row_label, column_num)
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      movie_id INTEGER NOT NULL REFERENCES movies(id),
      hall_id INTEGER NOT NULL REFERENCES halls(id),
      start_time DATETIME NOT NULL,
      end_time DATETIME NOT NULL,
      vip_price DECIMAL(10,2) DEFAULT 0,
      normal_price DECIMAL(10,2) DEFAULT 0,
      couple_price DECIMAL(10,2) DEFAULT 0,
      status TEXT DEFAULT 'scheduled' CHECK(status IN ('scheduled','showing','ended','cancelled')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      CHECK(end_time > start_time)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_no TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id),
      session_id INTEGER NOT NULL REFERENCES sessions(id),
      total_amount DECIMAL(10,2) NOT NULL,
      discount_amount DECIMAL(10,2) DEFAULT 0,
      pay_amount DECIMAL(10,2) NOT NULL,
      pay_method TEXT CHECK(pay_method IN ('wechat','alipay','cash','card')),
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','paid','refunded','cancelled')),
      coupon_id INTEGER REFERENCES coupons(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_no TEXT NOT NULL UNIQUE,
      order_id INTEGER NOT NULL REFERENCES orders(id),
      session_id INTEGER NOT NULL REFERENCES sessions(id),
      seat_id INTEGER NOT NULL REFERENCES seats(id),
      price DECIMAL(10,2) NOT NULL,
      zone TEXT NOT NULL,
      qr_code TEXT,
      status TEXT DEFAULT 'valid' CHECK(status IN ('valid','used','refunded')),
      checked_in_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
      level TEXT DEFAULT 'silver' CHECK(level IN ('silver','gold','platinum','diamond')),
      points INTEGER DEFAULT 0,
      total_spent DECIMAL(10,2) DEFAULT 0,
      expire_date DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS member_levels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      min_points INTEGER NOT NULL DEFAULT 0,
      discount_rate DECIMAL(3,2) NOT NULL DEFAULT 1.00,
      benefits TEXT
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('percent','fixed')),
      value DECIMAL(10,2) NOT NULL,
      min_amount DECIMAL(10,2) DEFAULT 0,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      total_count INTEGER DEFAULT 0,
      used_count INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS user_coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      coupon_id INTEGER NOT NULL REFERENCES coupons(id),
      status TEXT DEFAULT 'unused' CHECK(status IN ('unused','used','expired')),
      used_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS point_products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('ticket','merchandise')),
      description TEXT,
      points_required INTEGER NOT NULL,
      image_url TEXT,
      stock INTEGER DEFAULT -1,
      status TEXT DEFAULT 'active' CHECK(status IN ('active','inactive')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS point_exchange_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER NOT NULL REFERENCES members(id),
      product_id INTEGER NOT NULL REFERENCES point_products(id),
      points_cost INTEGER NOT NULL,
      status TEXT DEFAULT 'completed' CHECK(status IN ('pending','completed','cancelled')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS promotions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('session_discount','buy_one_get_one','special_price')),
      value DECIMAL(10,2) NOT NULL,
      movie_id INTEGER REFERENCES movies(id),
      hall_id INTEGER REFERENCES halls(id),
      session_id INTEGER REFERENCES sessions(id),
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      start_time TIME,
      end_time TIME,
      min_purchase INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active' CHECK(status IN ('active','inactive','expired')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS point_rules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('earn_per_yuan','earn_session','redeem_discount')),
      value DECIMAL(10,2) NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'active' CHECK(status IN ('active','inactive'))
    );

    CREATE TABLE IF NOT EXISTS point_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER NOT NULL REFERENCES members(id),
      change INTEGER NOT NULL DEFAULT 0,
      reason TEXT NOT NULL,
      order_id INTEGER REFERENCES orders(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_movie ON sessions(movie_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_hall ON sessions(hall_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_start ON sessions(start_time);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_session ON orders(session_id);
    CREATE INDEX IF NOT EXISTS idx_tickets_order ON tickets(order_id);
    CREATE INDEX IF NOT EXISTS idx_tickets_session ON tickets(session_id);
    CREATE INDEX IF NOT EXISTS idx_tickets_seat ON tickets(seat_id);
    CREATE INDEX IF NOT EXISTS idx_seats_hall ON seats(hall_id);
    CREATE INDEX IF NOT EXISTS idx_members_user ON members(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_coupons_user ON user_coupons(user_id);
  `);

  const adminCheck = db.prepare('SELECT COUNT(*) as count FROM users WHERE username = ?');
  const adminExists = adminCheck.get('admin') as { count: number };
  
  if (adminExists.count === 0) {
    const insertAdmin = db.prepare(`
      INSERT INTO users (username, password, role, name, phone) 
      VALUES ('admin', 'admin123', 'admin', '系统管理员', '13800000000')
    `);
    insertAdmin.run();
  }

  const staffCheck = db.prepare('SELECT COUNT(*) as count FROM users WHERE username = ?');
  const staffExists = staffCheck.get('staff') as { count: number };
  
  if (staffExists.count === 0) {
    const insertStaff = db.prepare(`
      INSERT INTO users (username, password, role, name, phone) 
      VALUES ('staff', 'staff123', 'staff', '售票员小李', '13900000000')
    `);
    insertStaff.run();
  }

  const customerCheck = db.prepare('SELECT COUNT(*) as count FROM users WHERE username = ?');
  const customerExists = customerCheck.get('user') as { count: number };
  
  if (customerExists.count === 0) {
    const insertCustomer = db.prepare(`
      INSERT INTO users (username, password, role, name, phone) 
      VALUES ('user', 'user123', 'customer', '张三', '13811111111')
    `);
    insertCustomer.run();
  }

  const levelCheck = db.prepare('SELECT COUNT(*) as count FROM member_levels');
  const levelExists = levelCheck.get() as { count: number };
  
  if (levelExists.count === 0) {
    const insertLevel = db.prepare(`
      INSERT INTO member_levels (name, min_points, discount_rate, benefits) 
      VALUES (?, ?, ?, ?)
    `);
    insertLevel.run('银卡', 0, 0.95, '购票95折');
    insertLevel.run('金卡', 1000, 0.90, '购票9折,生日优惠');
    insertLevel.run('铂金卡', 5000, 0.85, '购票85折,优先选座');
    insertLevel.run('钻石卡', 20000, 0.80, '购票8折,VIP休息室');
  }

  const movieCheck = db.prepare('SELECT COUNT(*) as count FROM movies');
  const movieExists = movieCheck.get() as { count: number };
  
  if (movieExists.count === 0) {
    const insertMovie = db.prepare(`
      INSERT INTO movies (title, director, cast, duration, genre, rating, status, release_date, description, poster_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    insertMovie.run(
      '流浪地球3', '郭帆', '吴京,刘德华,李雪健', 173, '科幻/灾难', '9.5', 
      'showing', '2025-01-22', 
      '太阳即将毁灭，人类在地球表面建造出巨大的推进器，寻找新的家园。然而宇宙之路危机四伏，为了拯救地球，流浪地球时代的年轻人再次挺身而出，展开争分夺秒的生死之战。',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sci-fi%20movie%20poster%20wandering%20earth%20space%20disaster&image_size=portrait_4_3'
    );
    
    insertMovie.run(
      '封神第三部', '乌尔善', '费翔,黄渤,于适', 148, '古装/神话', '9.2', 
      'showing', '2025-02-10', 
      '殷商末年，纣王无道，诸侯并起。在姜子牙的带领下，武王伐纣的大业终于迎来决战时刻。封神榜的秘密即将揭晓，神仙人三界的命运将何去何从。',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20mythology%20movie%20poster%20fengshen%20ancient%20battle&image_size=portrait_4_3'
    );
    
    insertMovie.run(
      '速度与激情11', '路易斯·莱特里尔', '范·迪塞尔,杰森·斯坦森', 141, '动作/犯罪', '8.8', 
      'coming', '2025-05-15', 
      '多姆和他的家人必须面对一位比以往任何敌人都更强大的对手。这个威胁将从阴影中浮现，利用多姆过去的罪行来撕裂他的团队。',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fast%20and%20furious%20movie%20poster%20cars%20action%20racing&image_size=portrait_4_3'
    );
    
    insertMovie.run(
      '唐人街探案4', '陈思诚', '王宝强,刘昊然', 136, '喜剧/悬疑', '8.5', 
      'showing', '2025-01-25', 
      '唐仁和秦风再次踏上侦探之旅，这次他们将前往全新的城市，面对更加离奇的案件。真相究竟是什么？',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detective%20chinatown%20movie%20poster%20comedy%20mystery&image_size=portrait_4_3'
    );
  }

  const hallCheck = db.prepare('SELECT COUNT(*) as count FROM halls');
  const hallExists = hallCheck.get() as { count: number };
  
  if (hallExists.count === 0) {
    const insertHall = db.prepare('INSERT INTO halls (name, type, capacity, status) VALUES (?, ?, ?, ?)');
    insertHall.run('1号厅', 'IMAX', 120, 'active');
    insertHall.run('2号厅', '3D', 100, 'active');
    insertHall.run('3号厅', '普通', 80, 'active');
    insertHall.run('4号厅', '普通', 60, 'active');
    insertHall.run('VIP厅', 'VIP', 30, 'active');
  }

  const seatCheck = db.prepare('SELECT COUNT(*) as count FROM seats');
  const seatExists = seatCheck.get() as { count: number };
  
  if (seatExists.count === 0) {
    const insertSeat = db.prepare('INSERT INTO seats (hall_id, row_label, column_num, zone, seat_code) VALUES (?, ?, ?, ?, ?)');
    
    for (let hallId = 1; hallId <= 5; hallId++) {
      const isCoupleHall = hallId === 5;
      const rowLabels = isCoupleHall ? ['A', 'B', 'C', 'D', 'E'] : ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      const cols = isCoupleHall ? 6 : 15;
      
      for (let r = 0; r < rowLabels.length; r++) {
        const row = rowLabels[r];
        for (let c = 1; c <= cols; c++) {
          let zone = 'normal';
          if (r === 0 || r === 1) zone = 'VIP';
          if (isCoupleHall) zone = 'VIP';
          if (c >= 7 && c <= 8 && r >= 3) zone = 'couple';
          
          insertSeat.run(hallId, row, c, zone, `${row}${c}`);
        }
      }
    }
  }

  const sessionCheck = db.prepare('SELECT COUNT(*) as count FROM sessions');
  const sessionExists = sessionCheck.get() as { count: number };
  
  if (sessionExists.count === 0) {
    const insertSession = db.prepare(`
      INSERT INTO sessions (movie_id, hall_id, start_time, end_time, vip_price, normal_price, couple_price, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const today = new Date();
    const times = [
      { start: '10:00', end: '12:50' },
      { start: '13:30', end: '16:20' },
      { start: '17:00', end: '19:50' },
      { start: '20:30', end: '23:20' },
    ];
    
    for (let d = 0; d < 7; d++) {
      const date = new Date(today);
      date.setDate(date.getDate() + d);
      const dateStr = date.toISOString().split('T')[0];
      
      for (let m = 1; m <= 4; m++) {
        for (let t = 0; t < times.length; t++) {
          const hallId = ((m - 1) * times.length + t) % 4 + 1;
          const vipPrice = 88;
          const normalPrice = 58;
          const couplePrice = 98;
          
          insertSession.run(
            m <= 2 ? m : m,
            hallId,
            `${dateStr} ${times[t].start}:00`,
            `${dateStr} ${times[t].end}:00`,
            vipPrice,
            normalPrice,
            couplePrice,
            'scheduled'
          );
        }
      }
    }
  }

  const pointRuleCheck = db.prepare('SELECT COUNT(*) as count FROM point_rules');
  const pointRuleExists = pointRuleCheck.get() as { count: number };
  if (pointRuleExists.count === 0) {
    const insertPointRule = db.prepare(
      'INSERT INTO point_rules (name, type, value, description, status) VALUES (?, ?, ?, ?, ?)'
    );
    insertPointRule.run('消费积分', 'earn_per_yuan', 1, '每消费1元获得1积分', 'active');
    insertPointRule.run('场次积分', 'earn_session', 10, '每场次额外获得10积分', 'active');
  }

  const pointProductCheck = db.prepare('SELECT COUNT(*) as count FROM point_products');
  const pointProductExists = pointProductCheck.get() as { count: number };
  if (pointProductExists.count === 0) {
    const insertPointProduct = db.prepare(
      'INSERT INTO point_products (name, type, description, points_required, stock, status) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insertPointProduct.run('免费影票', 'ticket', '使用积分兑换免费影票一张', 500, 100, 'active');
    insertPointProduct.run('爆米花套餐', 'merchandise', '使用积分兑换爆米花套餐', 200, 50, 'active');
    insertPointProduct.run('可乐饮料', 'merchandise', '使用积分兑换可乐饮料', 100, 200, 'active');
  }

  const promotionCheck = db.prepare('SELECT COUNT(*) as count FROM promotions');
  const promotionExists = promotionCheck.get() as { count: number };
  if (promotionExists.count === 0) {
    const today = new Date().toISOString().split('T')[0];
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);
    const endDateStr = endDate.toISOString().split('T')[0];
    const insertPromotion = db.prepare(
      'INSERT INTO promotions (name, type, value, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insertPromotion.run('周二半价日', 'session_discount', 0.5, today, endDateStr, 'active');
  }

  console.log('Database initialized successfully');
}
