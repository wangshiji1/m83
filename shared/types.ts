export type UserRole = 'admin' | 'staff' | 'customer';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  name: string;
  phone: string;
  created_at: string;
}

export type MovieStatus = 'coming' | 'showing' | 'ended';

export interface Movie {
  id: number;
  title: string;
  director: string;
  cast: string;
  duration: number;
  genre: string;
  rating: string;
  poster_url: string;
  trailer_url: string;
  description: string;
  status: MovieStatus;
  release_date: string;
  created_at: string;
}

export type HallType = 'IMAX' | '3D' | '普通';
export type HallStatus = 'active' | 'maintenance';

export interface Hall {
  id: number;
  name: string;
  type: HallType;
  capacity: number;
  status: HallStatus;
  created_at: string;
}

export type SeatZone = 'VIP' | 'normal' | 'couple';

export interface Seat {
  id: number;
  hall_id: number;
  row_label: string;
  column_num: number;
  zone: SeatZone;
  seat_code: string;
}

export type SessionStatus = 'scheduled' | 'showing' | 'ended' | 'cancelled';

export interface Session {
  id: number;
  movie_id: number;
  hall_id: number;
  start_time: string;
  end_time: string;
  vip_price: number;
  normal_price: number;
  couple_price: number;
  status: SessionStatus;
  created_at: string;
  movie?: Movie;
  hall?: Hall;
}

export type OrderStatus = 'pending' | 'paid' | 'refunded' | 'cancelled';
export type PayMethod = 'wechat' | 'alipay' | 'cash' | 'card';

export interface Order {
  id: number;
  order_no: string;
  user_id: number;
  session_id: number;
  total_amount: number;
  discount_amount: number;
  pay_amount: number;
  pay_method?: PayMethod;
  status: OrderStatus;
  coupon_id?: number;
  created_at: string;
  user?: User;
  session?: Session & { movie?: Movie; hall?: Hall };
  tickets?: Ticket[];
}

export type TicketStatus = 'valid' | 'used' | 'refunded';

export interface Ticket {
  id: number;
  ticket_no: string;
  order_id: number;
  session_id: number;
  seat_id: number;
  price: number;
  zone: SeatZone;
  qr_code: string;
  status: TicketStatus;
  checked_in_at?: string;
  seat?: Seat;
}

export type MemberLevel = 'silver' | 'gold' | 'platinum' | 'diamond';

export interface Member {
  id: number;
  user_id: number;
  level: MemberLevel;
  points: number;
  total_spent: number;
  expire_date: string;
  created_at: string;
  user?: User;
}

export interface MemberLevelRule {
  id: number;
  name: string;
  min_points: number;
  discount_rate: number;
  benefits: string;
}

export type CouponType = 'percent' | 'fixed' | 'session_special';

export interface Coupon {
  id: number;
  name: string;
  type: CouponType;
  value: number;
  min_amount: number;
  start_date: string;
  end_date: string;
  total_count: number;
  used_count: number;
}

export type UserCouponStatus = 'unused' | 'used' | 'expired';

export interface UserCoupon {
  id: number;
  user_id: number;
  coupon_id: number;
  status: UserCouponStatus;
  used_at?: string;
  coupon?: Coupon;
}

export interface PointProduct {
  id: number;
  name: string;
  type: 'ticket' | 'merchandise';
  description: string;
  points_required: number;
  image_url: string;
  stock: number;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface PointExchangeRecord {
  id: number;
  member_id: number;
  product_id: number;
  points_cost: number;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
}

export type PromotionType = 'session_discount' | 'buy_one_get_one' | 'special_price';

export interface Promotion {
  id: number;
  name: string;
  type: PromotionType;
  value: number;
  movie_id?: number;
  hall_id?: number;
  session_id?: number;
  start_date: string;
  end_date: string;
  start_time?: string;
  end_time?: string;
  min_purchase: number;
  status: 'active' | 'inactive' | 'expired';
  created_at: string;
  movie?: Movie;
  hall?: Hall;
}

export interface PointRule {
  id: number;
  name: string;
  type: 'earn_per_yuan' | 'earn_session' | 'redeem_discount';
  value: number;
  description: string;
  status: 'active' | 'inactive';
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface DashboardData {
  today_sessions: number;
  today_tickets: number;
  today_revenue: number;
  new_members: number;
  revenue_trend: { date: string; amount: number }[];
  top_movies: { title: string; tickets: number; revenue: number }[];
}
