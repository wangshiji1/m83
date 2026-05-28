import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, ChevronRight, ShoppingCart, Ticket, Star, Percent, Tag, X, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore, useUIStore } from '@/store';
import Layout from '@/components/Layout';
import type { Movie } from '../../shared/types';

export default function Ticketing() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { showToast } = useUIStore();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [seatData, setSeatData] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);

  const [memberInfo, setMemberInfo] = useState<any>(null);
  const [userCoupons, setUserCoupons] = useState<any[]>([]);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [usePoints, setUsePoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [showCouponModal, setShowCouponModal] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadMovies();
  }, []);

  const loadMovies = async () => {
    setLoading(true);
    try {
      const res = await api.movies.getAll({ status: 'showing' });
      if (res.success) setMovies(res.data as Movie[] || []);
    } finally {
      setLoading(false);
    }
  };

  const handleMovieSelect = async (movie: Movie) => {
    setSelectedMovie(movie);
    setSelectedSession(null);
    setSeatData(null);
    setSelectedSeats([]);
    setStep(2);
    
    try {
      const res = await api.sessions.getAll({ movieId: movie.id, date: today });
      if (res.success) setSessions(res.data as any[] || []);
    } catch (error) {
      showToast('加载场次失败', 'error');
    }
  };

  const loadMemberAndCoupons = async () => {
    if (!user) return;
    try {
      const memberRes = await api.members.getByUserId(user.id);
      if (memberRes.success) {
        setMemberInfo(memberRes.data);
      }
      
      const couponRes = await api.marketing.getUserCoupons(user.id, { status: 'available' });
      if (couponRes.success) {
        setUserCoupons(couponRes.data as any[] || []);
      }
    } catch (error) {
      console.error('加载会员信息失败', error);
    }
  };

  const loadPromotions = async (session: any) => {
    try {
      const promoRes = await api.marketing.getAvailablePromotions({
        sessionId: session.id,
        movieId: session.movie_id,
        hallId: session.hall_id,
      });
      if (promoRes.success) {
        setPromotions(promoRes.data as any[] || []);
      }
    } catch (error) {
      console.error('加载促销活动失败', error);
    }
  };

  const handleSessionSelect = async (session: any) => {
    setSelectedSession(session);
    setSelectedSeats([]);
    setSelectedCoupon(null);
    setUsePoints(false);
    setPointsToUse(0);
    setStep(3);
    
    try {
      const [seatRes] = await Promise.all([
        api.sessions.getSeats(session.id),
        loadMemberAndCoupons(),
        loadPromotions(session),
      ]);
      if (seatRes.success) setSeatData(seatRes.data);
    } catch (error) {
      showToast('加载座位失败', 'error');
    }
  };

  const toggleSeat = (seatId: number) => {
    setSelectedSeats(prev => 
      prev.includes(seatId) 
        ? prev.filter(id => id !== seatId)
        : [...prev, seatId]
    );
  };

  const calculateOriginalTotal = () => {
    if (!seatData || !selectedSession) return 0;
    return selectedSeats.reduce((total, seatId) => {
      const seat = seatData.seats.find((s: any) => s.id === seatId);
      if (!seat) return total;
      if (seat.zone === 'VIP') return total + selectedSession.vip_price;
      if (seat.zone === 'couple') return total + selectedSession.couple_price;
      return total + selectedSession.normal_price;
    }, 0);
  };

  const calculatePromotionDiscount = (amount: number) => {
    if (promotions.length === 0 || amount === 0) return 0;
    let maxDiscount = 0;
    promotions.forEach(promo => {
      let discount = 0;
      if (promo.type === 'session_discount') {
        discount = amount * (1 - promo.value);
      } else if (promo.type === 'special_price') {
        discount = Math.max(0, amount - promo.value * selectedSeats.length);
      }
      maxDiscount = Math.max(maxDiscount, discount);
    });
    return Math.round(maxDiscount * 100) / 100;
  };

  const calculateCouponDiscount = (amount: number) => {
    if (!selectedCoupon || amount === 0) return 0;
    if (amount < selectedCoupon.min_amount) return 0;
    if (selectedCoupon.type === 'percent') {
      return Math.round(amount * (1 - selectedCoupon.value) * 100) / 100;
    } else if (selectedCoupon.type === 'fixed') {
      return Math.min(selectedCoupon.value, amount);
    }
    return 0;
  };

  const calculatePointsDiscount = (amount: number) => {
    if (!usePoints || !memberInfo || amount === 0) return 0;
    const pointsValue = 0.01;
    const maxPointsDiscount = amount * 0.5;
    const pointsDiscount = Math.min(pointsToUse * pointsValue, maxPointsDiscount);
    return Math.round(pointsDiscount * 100) / 100;
  };

  const calculateTotal = () => {
    const original = calculateOriginalTotal();
    const promoDiscount = calculatePromotionDiscount(original);
    const afterPromo = Math.max(0, original - promoDiscount);
    const couponDiscount = calculateCouponDiscount(afterPromo);
    const afterCoupon = Math.max(0, afterPromo - couponDiscount);
    const pointsDiscount = calculatePointsDiscount(afterCoupon);
    return Math.max(0, Math.round((afterCoupon - pointsDiscount) * 100) / 100);
  };

  useEffect(() => {
    if (memberInfo && usePoints) {
      const original = calculateOriginalTotal();
      const promoDiscount = calculatePromotionDiscount(original);
      const afterPromo = Math.max(0, original - promoDiscount);
      const maxPoints = Math.floor(Math.min(memberInfo.points, afterPromo * 0.5 / 0.01));
      setPointsToUse(maxPoints);
    } else {
      setPointsToUse(0);
    }
  }, [memberInfo, usePoints, selectedSeats]);

  const handleConfirm = async () => {
    if (selectedSeats.length === 0) {
      showToast('请选择座位', 'error');
      return;
    }

    try {
      const res = await api.orders.create({
        userId: user?.id || 3,
        sessionId: selectedSession.id,
        seatIds: selectedSeats,
        couponId: selectedCoupon?.user_coupon_id,
        usePoints: usePoints ? pointsToUse : 0,
      });
      
      if (res.success) {
        const orderData = res.data as any;
        const payRes = await api.orders.pay(orderData.id, 'cash');
        if (payRes.success) {
          showToast('购票成功', 'success');
          navigate('/orders');
        }
      } else {
        showToast(res.error || '购票失败', 'error');
      }
    } catch (error) {
      showToast('操作失败', 'error');
    }
  };

  const getStepIcon = (s: number) => {
    if (step > s) return 'OK';
    return String(s);
  };

  const getZoneConfig = (zone: string) => {
    const configs: any = {
      VIP: { bg: 'bg-cinema-vip', border: 'border-cinema-vip', label: 'VIP', price: selectedSession?.vip_price || 0 },
      normal: { bg: 'bg-cinema-gold', border: 'border-cinema-gold', label: '普通', price: selectedSession?.normal_price || 0 },
      couple: { bg: 'bg-cinema-couple', border: 'border-cinema-couple', label: '情侣', price: selectedSession?.couple_price || 0 },
    };
    return configs[zone] || configs.normal;
  };

  const getStepBadgeClass = (s: number) => {
    let base = 'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ';
    if (step === s) {
      return base + 'bg-gold-gradient text-cinema-bg';
    } else if (step > s) {
      return base + 'bg-cinema-success text-white';
    } else {
      return base + 'bg-white/10 text-cinema-text-secondary';
    }
  };

  const getStepLabelClass = (s: number) => {
    return 'ml-2 text-sm ' + (step >= s ? 'text-cinema-text' : 'text-cinema-text-secondary');
  };

  const getSeatClass = (seat: any, isSelected: boolean, isSold: boolean, zoneStyle: any) => {
    let base = 'w-8 h-8 rounded text-xs border-2 transition-all ';
    if (isSold) {
      return base + 'bg-gray-600 border-gray-600 cursor-not-allowed opacity-50';
    } else if (isSelected) {
      return base + zoneStyle.bg + ' ' + zoneStyle.border + ' scale-110 shadow-lg';
    } else {
      return base + zoneStyle.bg + '/40 ' + zoneStyle.border + ' hover:scale-105';
    }
  };

  const rows: string[] = [...new Set(seatData?.seats?.map((s: any) => s.row_label) || [])].sort() as string[];
  const cols = Math.max(...(seatData?.seats?.map((s: any) => s.column_num) || [0]), 0);

  return (
    <Layout title="售票中心" subtitle="在线选座购票">
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-6">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center">
              <div className={getStepBadgeClass(s)}>
                {getStepIcon(s)}
              </div>
              <span className={getStepLabelClass(s)}>
                {s === 1 ? '选择影片' : s === 2 ? '选择场次' : '选择座位'}
              </span>
              {s < 3 && <ChevronRight className="w-5 h-5 mx-4 text-cinema-text-secondary" />}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div>
            <h3 className="text-lg font-semibold text-cinema-text mb-4">正在热映</h3>
            {loading ? (
              <div className="text-cinema-text-secondary">加载中...</div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {movies.map(movie => (
                  <div
                    key={movie.id}
                    onClick={() => handleMovieSelect(movie)}
                    className="glass-card-hover cursor-pointer overflow-hidden">
                    <div className="aspect-[2/3] relative">
                      <img
                        src={movie.poster_url || 'https://picsum.photos/200/300'}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h4 className="font-semibold text-white">{movie.title}</h4>
                        <p className="text-xs text-gray-300">{movie.duration}分钟</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 2 && selectedMovie && (
          <div>
            <div className="flex items-center gap-4 mb-6">
              <button
                onClick={() => setStep(1)}
                className="btn-secondary text-sm py-2 px-4">
                返回影片
              </button>
              <h3 className="text-lg font-semibold text-cinema-text">{selectedMovie.title}</h3>
            </div>

            <div className="glass-card p-6">
              <h4 className="font-medium text-cinema-text mb-4">今日场次</h4>
              {sessions.length === 0 ? (
                <div className="text-cinema-text-secondary text-center py-8">今日无排片</div>
              ) : (
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {sessions.map((session: any) => (
                    <button
                      key={session.id}
                      onClick={() => handleSessionSelect(session)}
                      className="p-4 rounded-xl bg-white/5 hover:bg-cinema-gold/20 border border-white/10 hover:border-cinema-gold/50 transition-all text-left">
                      <p className="text-xl font-bold text-cinema-text">
                        {new Date(session.start_time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-sm text-cinema-text-secondary">
                        {session.hall?.name}
                      </p>
                      <p className="text-sm text-cinema-gold mt-1">
                        {session.normal_price}元起
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {showCouponModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="glass-card w-full max-w-lg max-h-[80vh] overflow-y-auto">
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-cinema-text">选择优惠券</h3>
                <button onClick={() => setShowCouponModal(false)} className="p-1 hover:bg-white/10 rounded">
                  <X className="w-5 h-5 text-cinema-text-secondary" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                {userCoupons.length === 0 ? (
                  <div className="text-center py-8 text-cinema-text-secondary">
                    <Ticket className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>暂无可用优惠券</p>
                  </div>
                ) : (
                  userCoupons.map(coupon => {
                    const isSelected = selectedCoupon?.user_coupon_id === coupon.user_coupon_id;
                    const isDisabled = calculateOriginalTotal() > 0 && calculateOriginalTotal() < coupon.min_amount;
                    return (
                      <div
                        key={coupon.user_coupon_id}
                        onClick={() => !isDisabled && setSelectedCoupon(isSelected ? null : coupon)}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-cinema-gold bg-cinema-gold/10'
                            : isDisabled
                            ? 'border-white/5 bg-white/5 opacity-50 cursor-not-allowed'
                            : 'border-white/10 bg-white/5 hover:border-cinema-gold/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="text-2xl font-bold text-cinema-gold">
                              {coupon.type === 'percent' ? `${(coupon.value * 10).toFixed(0)}折` : `¥${coupon.value}`}
                            </div>
                            <div>
                              <h4 className="font-medium text-cinema-text">{coupon.name}</h4>
                              <p className="text-xs text-cinema-text-secondary">
                                {coupon.type === 'percent' ? '折扣券' : '立减券'}
                              </p>
                            </div>
                          </div>
                          {isSelected && (
                            <div className="w-6 h-6 rounded-full bg-cinema-gold flex items-center justify-center">
                              <CheckCircle className="w-4 h-4 text-cinema-bg" />
                            </div>
                          )}
                        </div>
                        <div className="text-sm text-cinema-text-secondary">
                          <p>满{coupon.min_amount}元可用</p>
                          <p>有效期至 {coupon.end_date}</p>
                        </div>
                        {isDisabled && (
                          <p className="text-xs text-cinema-error mt-2">当前订单金额不满足使用条件</p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
              <div className="p-6 border-t border-white/10 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setSelectedCoupon(null);
                    setShowCouponModal(false);
                  }}
                  className="btn-secondary"
                >
                  不使用
                </button>
                <button
                  onClick={() => setShowCouponModal(false)}
                  className="btn-primary"
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 3 && selectedSession && seatData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <button onClick={() => setStep(2)} className="btn-secondary text-sm py-2 px-4">
                  返回场次
                </button>
                <h4 className="font-semibold text-cinema-text">选择座位</h4>
                <div />
              </div>

              <div className="flex items-center gap-6 justify-center mb-6">
                {['VIP', 'normal', 'couple'].map(key => {
                  const value = getZoneConfig(key);
                  return (
                    <div key={key} className="flex items-center gap-2">
                      <div className={'w-6 h-6 rounded ' + value.bg + '/60 border-2 ' + value.border} />
                      <span className="text-sm text-cinema-text-secondary">
                        {value.label} {value.price}元
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="w-full max-w-xl mx-auto">
                <div className="h-8 bg-gradient-to-r from-transparent via-cinema-gold/30 to-transparent rounded-lg mb-6 flex items-center justify-center">
                  <span className="text-xs text-cinema-gold tracking-widest">银 幕</span>
                </div>

                <div className="space-y-2">
                  {rows.map(row => (
                    <div key={row} className="flex items-center gap-2">
                      <span className="w-6 text-center text-xs text-cinema-text-secondary">{row}</span>
                      <div className="flex-1 flex gap-1 justify-center">
                        {Array.from({ length: cols }, (_, i) => i + 1).map(col => {
                          const seat = seatData.seats.find((s: any) => s.row_label === row && s.column_num === col);
                          if (!seat) return <div key={col} className="w-8 h-8" />;
                          
                          const isSelected = selectedSeats.includes(seat.id);
                          const isSold = seat.status === 'sold' || seat.status === 'used';
                          const zoneStyle = getZoneConfig(seat.zone);
                          
                          return (
                            <button
                              key={col}
                              onClick={() => !isSold && toggleSeat(seat.id)}
                              disabled={isSold}
                              className={getSeatClass(seat, isSelected, isSold, zoneStyle)}
                            />
                          );
                        })}
                      </div>
                      <span className="w-6 text-center text-xs text-cinema-text-secondary">{row}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="glass-card p-6 h-fit sticky top-24">
              <h4 className="font-semibold text-cinema-text mb-4">订单信息</h4>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-20 rounded-lg overflow-hidden">
                    <img
                      src={selectedMovie?.poster_url || 'https://picsum.photos/64/80'}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-medium text-cinema-text">{selectedMovie?.title}</p>
                    <p className="text-sm text-cinema-text-secondary flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {selectedSession.hall?.name}
                    </p>
                    <p className="text-sm text-cinema-text-secondary flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {' '}
                      {new Date(selectedSession.start_time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-3">
                  <p className="text-sm text-cinema-text-secondary mb-2">
                    已选座位 ({selectedSeats.length})
                  </p>
                  {selectedSeats.length === 0 ? (
                    <p className="text-cinema-text-secondary text-sm">请点击座位选择</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedSeats.map(seatId => {
                        const seat = seatData.seats.find((s: any) => s.id === seatId);
                        return (
                          <span key={seatId} className="px-2 py-1 bg-cinema-gold/20 text-cinema-gold rounded text-sm">
                            {seat?.seat_code}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {promotions.length > 0 && selectedSeats.length > 0 && (
                  <div className="border-t border-white/10 pt-3">
                    <p className="text-sm text-cinema-text-secondary mb-2 flex items-center gap-1">
                      <Tag className="w-3 h-3" /> 限时优惠
                    </p>
                    <div className="space-y-1">
                      {promotions.map(promo => (
                        <div key={promo.id} className="flex justify-between items-center text-sm">
                          <span className="text-cinema-success">{promo.name}</span>
                          <span className="text-cinema-success">-¥{calculatePromotionDiscount(calculateOriginalTotal())}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t border-white/10 pt-3">
                  <button
                    onClick={() => setShowCouponModal(true)}
                    className="w-full flex items-center justify-between text-sm hover:bg-white/5 p-2 rounded-lg"
                  >
                    <span className="text-cinema-text-secondary flex items-center gap-1">
                      <Ticket className="w-4 h-4" /> 优惠券
                    </span>
                    {selectedCoupon ? (
                      <span className="text-cinema-gold">{selectedCoupon.name} -¥{calculateCouponDiscount(Math.max(0, calculateOriginalTotal() - calculatePromotionDiscount(calculateOriginalTotal())))}</span>
                    ) : (
                      <span className="text-cinema-text-secondary">
                        {userCoupons.length > 0 ? `${userCoupons.length}张可用` : '暂无可用'}
                      </span>
                    )}
                  </button>
                </div>

                {memberInfo && selectedSeats.length > 0 && (
                  <div className="border-t border-white/10 pt-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-cinema-text-secondary flex items-center gap-1">
                        <Star className="w-4 h-4 text-cinema-gold" /> 积分抵扣 (可用{memberInfo.points}积分)
                      </span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={usePoints}
                          onChange={e => setUsePoints(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cinema-gold"></div>
                      </label>
                    </div>
                    {usePoints && (
                      <p className="text-sm text-cinema-success">抵扣{pointsToUse}积分，抵现¥{calculatePointsDiscount(Math.max(0, calculateOriginalTotal() - calculatePromotionDiscount(calculateOriginalTotal()) - calculateCouponDiscount(Math.max(0, calculateOriginalTotal() - calculatePromotionDiscount(calculateOriginalTotal())))))} (最高50%)</p>
                    )}
                  </div>
                )}

                <div className="border-t border-white/10 pt-3 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-cinema-text-secondary">原价</span>
                    <span className="text-cinema-text-secondary">¥{calculateOriginalTotal()}</span>
                  </div>
                  {(calculatePromotionDiscount(calculateOriginalTotal()) > 0 || calculateCouponDiscount(calculateOriginalTotal()) > 0 || calculatePointsDiscount(calculateOriginalTotal()) > 0) && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-cinema-text-secondary">优惠减免</span>
                      <span className="text-cinema-success">-¥{calculatePromotionDiscount(calculateOriginalTotal()) + calculateCouponDiscount(Math.max(0, calculateOriginalTotal() - calculatePromotionDiscount(calculateOriginalTotal()))) + calculatePointsDiscount(Math.max(0, calculateOriginalTotal() - calculatePromotionDiscount(calculateOriginalTotal()) - calculateCouponDiscount(Math.max(0, calculateOriginalTotal() - calculatePromotionDiscount(calculateOriginalTotal())))))}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2 border-t border-white/5">
                    <span className="text-cinema-text font-medium">实付</span>
                    <span className="text-2xl font-bold text-cinema-gold">
                      ¥{calculateTotal()}
                    </span>
                  </div>
                </div>
              </div>

              <button onClick={handleConfirm} disabled={selectedSeats.length === 0} className="btn-primary w-full">
                <ShoppingCart className="w-5 h-5 inline mr-2" />
                确认购票
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
