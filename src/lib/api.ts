import type { ApiResponse } from '../../shared/types';

const API_BASE = '/api';

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  return data;
}

export const api = {
  auth: {
    login: (username: string, password: string) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    register: (data: { username: string; password: string; name: string; phone: string }) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    me: () => request('/auth/me'),
  },

  movies: {
    getAll: (params?: { status?: string; genre?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/movies${query}`);
    },
    getById: (id: number) => request(`/movies/${id}`),
    create: (data: any) =>
      request('/movies', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: any) =>
      request(`/movies/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request(`/movies/${id}`, { method: 'DELETE' }),
    updateStatus: (id: number, status: string) =>
      request(`/movies/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
  },

  halls: {
    getAll: (params?: { status?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/halls${query}`);
    },
    getById: (id: number) => request(`/halls/${id}`),
    create: (data: any) =>
      request('/halls', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: any) =>
      request(`/halls/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request(`/halls/${id}`, { method: 'DELETE' }),
    getSeats: (id: number) => request(`/halls/${id}/seats`),
    updateSeats: (id: number, seats: any[]) =>
      request(`/halls/${id}/seats`, {
        method: 'PUT',
        body: JSON.stringify({ seats }),
      }),
  },

  sessions: {
    getAll: (params?: { date?: string; hallId?: number; movieId?: number; status?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/sessions${query}`);
    },
    getById: (id: number) => request(`/sessions/${id}`),
    getCalendar: (params?: { startDate?: string; endDate?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/sessions/calendar${query}`);
    },
    getSeats: (id: number) => request(`/sessions/${id}/seats`),
    create: (data: any) =>
      request('/sessions', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: any) =>
      request(`/sessions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request(`/sessions/${id}`, { method: 'DELETE' }),
  },

  orders: {
    getAll: (params?: { userId?: number; sessionId?: number; status?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/orders${query}`);
    },
    getById: (id: number) => request(`/orders/${id}`),
    create: (data: { userId: number; sessionId: number; seatIds: number[]; couponId?: number; usePoints?: number }) =>
      request('/orders', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    pay: (id: number, payMethod: string) =>
      request(`/orders/${id}/pay`, {
        method: 'POST',
        body: JSON.stringify({ payMethod }),
      }),
    refund: (id: number) =>
      request(`/orders/${id}/refund`, { method: 'POST' }),
  },

  tickets: {
    verify: (ticketNo: string) =>
      request('/tickets/verify', {
        method: 'POST',
        body: JSON.stringify({ ticketNo }),
      }),
    checkIn: (id: number) =>
      request(`/tickets/${id}/checkin`, { method: 'POST' }),
    getCheckInLog: (date?: string) => {
      const query = date ? `?date=${date}` : '';
      return request(`/tickets/checkin-log${query}`);
    },
  },

  stats: {
    getDashboard: () => request('/stats/dashboard'),
    getBoxOffice: (params?: { startDate?: string; endDate?: string; groupBy?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/stats/box-office${query}`);
    },
    getMovieRank: (params?: { startDate?: string; endDate?: string; limit?: number }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/stats/movie-rank${query}`);
    },
    getHallUsage: (params?: { startDate?: string; endDate?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/stats/hall-usage${query}`);
    },
    exportReport: (data: any) =>
      request('/stats/export', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },

  members: {
    getAll: (params?: { level?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/members${query}`);
    },
    getById: (id: number) => request(`/members/${id}`),
    getByUserId: (userId: number) => request(`/members/user/${userId}`),
    create: (userId: number) =>
      request('/members', {
        method: 'POST',
        body: JSON.stringify({ userId }),
      }),
    update: (id: number, data: any) =>
      request(`/members/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    getLevels: () => request('/members/levels'),
    updateLevel: (id: number, data: any) =>
      request(`/members/levels/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    getCoupons: () => request('/members/coupons/all'),
    createCoupon: (data: any) =>
      request('/members/coupons', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    issueCoupon: (id: number, userId: number) =>
      request(`/members/coupons/${id}/issue`, {
        method: 'POST',
        body: JSON.stringify({ userId }),
      }),
    getUserCoupons: (userId: number, status?: string) => {
      const query = status ? `?status=${status}` : '';
      return request(`/members/user/${userId}/coupons${query}`);
    },
    getPointRules: () => request('/members/points/rules'),
    updatePointRule: (id: number, data: any) =>
      request(`/members/points/rules/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    getPointProducts: (params?: { status?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/members/points/products${query}`);
    },
    createPointProduct: (data: any) =>
      request('/members/points/products', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updatePointProduct: (id: number, data: any) =>
      request(`/members/points/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    deletePointProduct: (id: number) =>
      request(`/members/points/products/${id}`, { method: 'DELETE' }),
    redeemProduct: (data: { memberId: number; productId: number }) =>
      request('/members/points/redeem', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getPointRecords: (memberId?: number) => request(`/members/points/records${memberId ? `/${memberId}` : ''}`),
    getExchangeRecords: (memberId?: number) => request(`/members/exchange/records${memberId ? `/${memberId}` : ''}`),
    addPoints: (data: { memberId: number; points: number; reason: string; orderId?: number }) =>
      request('/members/points/add', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    calculatePoints: (data: { amount: number; sessionCount?: number }) =>
      request('/members/points/calculate', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  recommendations: {
    getScheduleRecommendations: (params?: { date?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/recommendations/schedule${query}`);
    },
    getHallOccupancy: (hallId: number, days?: number) => {
      const query = days ? `?days=${days}` : '';
      return request(`/recommendations/hall/${hallId}/occupancy${query}`);
    },
    getTimeSlotPerformance: (days?: number) => {
      const query = days ? `?days=${days}` : '';
      return request(`/recommendations/timeslot-performance${query}`);
    },
  },
  marketing: {
    getPromotions: (params?: { status?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/marketing/promotions${query}`);
    },
    getPromotion: (id: number) => request(`/marketing/promotions/${id}`),
    createPromotion: (data: any) =>
      request('/marketing/promotions', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updatePromotion: (id: number, data: any) =>
      request(`/marketing/promotions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    deletePromotion: (id: number) =>
      request(`/marketing/promotions/${id}`, { method: 'DELETE' }),
    getAvailablePromotions: (params?: { sessionId?: number; movieId?: number; hallId?: number }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/marketing/promotions/available${query}`);
    },
    calculateDiscount: (data: { amount: number; sessionId?: number; movieId?: number; hallId?: number }) =>
      request('/marketing/promotions/calculate', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getCoupons: (params?: { status?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/marketing/coupons${query}`);
    },
    createCoupon: (data: any) =>
      request('/marketing/coupons', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateCoupon: (id: number, data: any) =>
      request(`/marketing/coupons/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    deleteCoupon: (id: number) =>
      request(`/marketing/coupons/${id}`, { method: 'DELETE' }),
    distributeCoupon: (data: { userId: number; couponId: number }) =>
      request('/marketing/coupons/distribute', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getUserCoupons: (userId: number, params?: { status?: string }) => {
      const query = params ? `?${new URLSearchParams(params as any).toString()}` : '';
      return request(`/marketing/coupons/user/${userId}${query}`);
    },
  },
};
