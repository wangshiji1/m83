## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        FE["React + TypeScript + TailwindCSS"]
        FE --> Pages["页面组件"]
        FE --> Store["Zustand 状态管理"]
        FE --> Router["React Router 路由"]
    end

    subgraph "后端层"
        API["Express.js + TypeScript"]
        API --> Ctrl["控制器层"]
        API --> Svc["服务层"]
        API --> Repo["数据访问层"]
    end

    subgraph "数据层"
        DB["SQLite 数据库"]
        DB --> Movies["影片表"]
        DB --> Halls["影厅表"]
        DB --> Seats["座位表"]
        DB --> Sessions["场次表"]
        DB --> Orders["订单表"]
        DB --> Tickets["票务表"]
        DB --> Members["会员表"]
        DB --> Users["用户表"]
    end

    FE -->|"HTTP/REST"| API
    API -->|"SQL"| DB
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + TailwindCSS@3 + Vite
- **初始化工具**：vite-init
- **后端**：Express@4 + TypeScript（ESM格式）
- **数据库**：SQLite（better-sqlite3），适合单机部署的影院管理场景
- **状态管理**：Zustand
- **路由**：React Router DOM v6
- **图表**：Recharts
- **图标**：lucide-react
- **日期处理**：date-fns

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/login` | 登录页 |
| `/` | 仪表盘（运营概览） |
| `/movies` | 影片列表 |
| `/movies/:id` | 影片详情 |
| `/sessions` | 场次编排（排片日历） |
| `/sessions/new` | 新增场次 |
| `/halls` | 影厅列表 |
| `/halls/:id/seats` | 座位布局编辑 |
| `/ticketing` | 售票中心（选座购票） |
| `/orders` | 订单管理 |
| `/checkin` | 检票核销 |
| `/statistics` | 票房统计 |
| `/members` | 会员列表 |
| `/members/benefits` | 会员权益配置 |
| `/profile` | 个人中心 |

## 4. API定义

### 4.1 认证模块
```
POST   /api/auth/login          # 用户登录
POST   /api/auth/register       # 用户注册
GET    /api/auth/me             # 获取当前用户信息
```

### 4.2 影片模块
```
GET    /api/movies              # 获取影片列表（支持分页、筛选）
GET    /api/movies/:id          # 获取影片详情
POST   /api/movies              # 创建影片
PUT    /api/movies/:id          # 更新影片
DELETE /api/movies/:id          # 删除影片
PATCH  /api/movies/:id/status   # 更新上映状态
```

### 4.3 影厅模块
```
GET    /api/halls               # 获取影厅列表
GET    /api/halls/:id           # 获取影厅详情
POST   /api/halls               # 创建影厅
PUT    /api/halls/:id           # 更新影厅
DELETE /api/halls/:id           # 删除影厅
GET    /api/halls/:id/seats     # 获取影厅座位布局
PUT    /api/halls/:id/seats     # 更新影厅座位布局
```

### 4.4 场次模块
```
GET    /api/sessions            # 获取场次列表（支持日期、影厅筛选）
GET    /api/sessions/:id        # 获取场次详情
POST   /api/sessions            # 创建场次
PUT    /api/sessions/:id        # 更新场次
DELETE /api/sessions/:id        # 删除场次
GET    /api/sessions/calendar   # 获取排片日历数据
POST   /api/sessions/batch      # 批量创建场次
```

### 4.5 售票模块
```
GET    /api/sessions/:id/seats  # 获取场次座位状态
POST   /api/orders              # 创建订单
GET    /api/orders              # 获取订单列表
GET    /api/orders/:id          # 获取订单详情
POST   /api/orders/:id/refund   # 退票
```

### 4.6 检票模块
```
POST   /api/tickets/verify      # 验票（扫码）
POST   /api/tickets/:id/checkin # 核销检票
GET    /api/tickets/checkin-log # 检票记录
```

### 4.7 统计模块
```
GET    /api/stats/dashboard     # 仪表盘数据
GET    /api/stats/box-office    # 票房统计
GET    /api/stats/movie-rank    # 影片排行
GET    /api/stats/hall-usage    # 影厅利用率
GET    /api/stats/export        # 报表导出
```

### 4.8 会员模块
```
GET    /api/members             # 获取会员列表
GET    /api/members/:id         # 获取会员详情
POST   /api/members             # 注册会员
PUT    /api/members/:id         # 更新会员信息
GET    /api/members/levels      # 获取会员等级规则
PUT    /api/members/levels/:id  # 更新会员等级规则
POST   /api/coupons             # 创建优惠券
GET    /api/coupons             # 获取优惠券列表
POST   /api/coupons/:id/issue   # 发放优惠券
```

## 5. 服务端架构图

```mermaid
graph LR
    subgraph "控制器层"
        AuthCtrl["AuthController"]
        MovieCtrl["MovieController"]
        HallCtrl["HallController"]
        SessionCtrl["SessionController"]
        OrderCtrl["OrderController"]
        TicketCtrl["TicketController"]
        StatsCtrl["StatsController"]
        MemberCtrl["MemberController"]
    end

    subgraph "服务层"
        AuthSvc["AuthService"]
        MovieSvc["MovieService"]
        HallSvc["HallService"]
        SessionSvc["SessionService"]
        OrderSvc["OrderService"]
        TicketSvc["TicketService"]
        StatsSvc["StatsService"]
        MemberSvc["MemberService"]
    end

    subgraph "数据访问层"
        DB["SQLite Database"]
    end

    AuthCtrl --> AuthSvc --> DB
    MovieCtrl --> MovieSvc --> DB
    HallCtrl --> HallSvc --> DB
    SessionCtrl --> SessionSvc --> DB
    OrderCtrl --> OrderSvc --> DB
    TicketCtrl --> TicketSvc --> DB
    StatsCtrl --> StatsSvc --> DB
    MemberCtrl --> MemberSvc --> DB
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "users" {
        int id PK
        string username
        string password
        string role "admin|staff|customer"
        string name
        string phone
        datetime created_at
    }

    "movies" {
        int id PK
        string title
        string director
        string cast
        int duration
        string genre
        string rating
        string poster_url
        string trailer_url
        string description
        string status "coming|showing|ended"
        datetime release_date
        datetime created_at
    }

    "halls" {
        int id PK
        string name
        string type "IMAX|3D|普通"
        int capacity
        string status "active|maintenance"
        datetime created_at
    }

    "seats" {
        int id PK
        int hall_id FK
        string row_label
        int column_num
        string zone "VIP|normal|couple"
        string seat_code
    }

    "sessions" {
        int id PK
        int movie_id FK
        int hall_id FK
        datetime start_time
        datetime end_time
        decimal vip_price
        decimal normal_price
        decimal couple_price
        string status "scheduled|showing|ended|cancelled"
        datetime created_at
    }

    "orders" {
        int id PK
        string order_no
        int user_id FK
        int session_id FK
        decimal total_amount
        decimal discount_amount
        decimal pay_amount
        string pay_method "wechat|alipay|cash|card"
        string status "pending|paid|refunded|cancelled"
        int coupon_id FK
        datetime created_at
    }

    "tickets" {
        int id PK
        string ticket_no
        int order_id FK
        int session_id FK
        int seat_id FK
        decimal price
        string zone
        string qr_code
        string status "valid|used|refunded"
        datetime checked_in_at
    }

    "members" {
        int id PK
        int user_id FK
        string level "silver|gold|platinum|diamond"
        int points
        decimal total_spent
        datetime expire_date
        datetime created_at
    }

    "member_levels" {
        int id PK
        string name
        int min_points
        decimal discount_rate
        string benefits
    }

    "coupons" {
        int id PK
        string name
        string type "percent|fixed"
        decimal value
        decimal min_amount
        datetime start_date
        datetime end_date
        int total_count
        int used_count
    }

    "user_coupons" {
        int id PK
        int user_id FK
        int coupon_id FK
        string status "unused|used|expired"
        datetime used_at
    }

    users ||--o{ orders : "places"
    users ||--o| members : "has"
    users ||--o{ user_coupons : "holds"
    movies ||--o{ sessions : "scheduled_in"
    halls ||--o{ sessions : "hosts"
    halls ||--o{ seats : "contains"
    sessions ||--o{ orders : "generates"
    sessions ||--o{ tickets : "issues"
    orders ||--o{ tickets : "contains"
    seats ||--o{ tickets : "assigned_to"
    members }|--|| member_levels : "belongs_to"
    coupons ||--o{ user_coupons : "issued_as"
```

### 6.2 数据定义语言

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('admin','staff','customer')),
    name TEXT,
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE movies (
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

CREATE TABLE halls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT DEFAULT '普通' CHECK(type IN ('IMAX','3D','普通')),
    capacity INTEGER NOT NULL,
    status TEXT DEFAULT 'active' CHECK(status IN ('active','maintenance')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE seats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hall_id INTEGER NOT NULL REFERENCES halls(id) ON DELETE CASCADE,
    row_label TEXT NOT NULL,
    column_num INTEGER NOT NULL,
    zone TEXT NOT NULL DEFAULT 'normal' CHECK(zone IN ('VIP','normal','couple')),
    seat_code TEXT NOT NULL,
    UNIQUE(hall_id, row_label, column_num)
);

CREATE TABLE sessions (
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

CREATE TABLE orders (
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

CREATE TABLE tickets (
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

CREATE TABLE members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
    level TEXT DEFAULT 'silver' CHECK(level IN ('silver','gold','platinum','diamond')),
    points INTEGER DEFAULT 0,
    total_spent DECIMAL(10,2) DEFAULT 0,
    expire_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE member_levels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    min_points INTEGER NOT NULL DEFAULT 0,
    discount_rate DECIMAL(3,2) NOT NULL DEFAULT 1.00,
    benefits TEXT
);

CREATE TABLE coupons (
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

CREATE TABLE user_coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    coupon_id INTEGER NOT NULL REFERENCES coupons(id),
    status TEXT DEFAULT 'unused' CHECK(status IN ('unused','used','expired')),
    used_at DATETIME
);

-- 索引
CREATE INDEX idx_sessions_movie ON sessions(movie_id);
CREATE INDEX idx_sessions_hall ON sessions(hall_id);
CREATE INDEX idx_sessions_start ON sessions(start_time);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_session ON orders(session_id);
CREATE INDEX idx_tickets_order ON tickets(order_id);
CREATE INDEX idx_tickets_session ON tickets(session_id);
CREATE INDEX idx_tickets_seat ON tickets(seat_id);
CREATE INDEX idx_seats_hall ON seats(hall_id);
CREATE INDEX idx_members_user ON members(user_id);
CREATE INDEX idx_user_coupons_user ON user_coupons(user_id);

-- 初始数据：管理员账户
INSERT INTO users (username, password, role, name, phone) VALUES ('admin', 'admin123', 'admin', '系统管理员', '13800000000');

-- 初始数据：会员等级
INSERT INTO member_levels (name, min_points, discount_rate, benefits) VALUES ('银卡', 0, 0.95, '购票95折');
INSERT INTO member_levels (name, min_points, discount_rate, benefits) VALUES ('金卡', 1000, 0.90, '购票9折,生日优惠');
INSERT INTO member_levels (name, min_points, discount_rate, benefits) VALUES ('铂金卡', 5000, 0.85, '购票85折,优先选座');
INSERT INTO member_levels (name, min_points, discount_rate, benefits) VALUES ('钻石卡', 20000, 0.80, '购票8折,VIP休息室');
```
