import { useEffect, useState } from 'react';
import { Plus, Calendar, Clock, MapPin, Trash2, Lightbulb, Star, TrendingUp } from 'lucide-react';
import { api } from '@/lib/api';
import { useUIStore } from '@/store';
import Layout from '@/components/Layout';
import type { Session, Movie, Hall } from '../../shared/types';

export default function Sessions() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showModal, setShowModal] = useState(false);
  const { showToast } = useUIStore();

  const [formData, setFormData] = useState({
    movie_id: 0,
    hall_id: 0,
    start_time: '10:00',
    end_time: '12:30',
    vip_price: 68,
    normal_price: 48,
    couple_price: 88,
  });

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sessionsRes, moviesRes, hallsRes, recRes] = await Promise.all([
        api.sessions.getAll({ date: selectedDate }),
        api.movies.getAll(),
        api.halls.getAll(),
        api.recommendations.getScheduleRecommendations({ date: selectedDate }),
      ]);

      if (sessionsRes.success) setSessions(sessionsRes.data as any[] || []);
      if (moviesRes.success) setMovies(moviesRes.data as Movie[] || []);
      if (hallsRes.success) setHalls(hallsRes.data as Hall[] || []);
      if (recRes.success) setRecommendations(recRes.data as any[] || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.sessions.create({
        ...formData,
        start_time: `${selectedDate} ${formData.start_time}:00`,
        end_time: `${selectedDate} ${formData.end_time}:00`,
        status: 'scheduled',
      });
      
      if (res.success) {
        showToast('场次添加成功', 'success');
        setShowModal(false);
        loadData();
        resetForm();
      } else {
        showToast(res.error || '添加失败', 'error');
      }
    } catch (error) {
      showToast('操作失败', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该场次吗？')) return;
    try {
      await api.sessions.delete(id);
      showToast('删除成功', 'success');
      loadData();
    } catch (error) {
      showToast('删除失败', 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      movie_id: movies[0]?.id || 0,
      hall_id: halls[0]?.id || 0,
      start_time: '10:00',
      end_time: '12:30',
      vip_price: 68,
      normal_price: 48,
      couple_price: 88,
    });
  };

  const sessionsByHall = halls.map(hall => ({
    ...hall,
    sessions: sessions.filter(s => s.hall_id === hall.id).sort((a, b) => a.start_time.localeCompare(b.start_time)),
  }));

  return (
    <Layout
      title="场次编排"
      subtitle="管理每日放映场次"
      headerActions={
        <div className="flex gap-2">
          <button onClick={() => setShowRecommendations(!showRecommendations)} className={`flex items-center gap-2 ${showRecommendations ? 'bg-cinema-gold/20 border-cinema-gold/50 text-cinema-gold' : 'btn-secondary'}`}>
            <Lightbulb className="w-4 h-4" />
            排片建议
          </button>
          <button onClick={() => {
            resetForm();
            setShowModal(true);
          }} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            添加场次
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="glass-card p-4">
          <div className="flex flex-wrap items-center gap-4">
            <Calendar className="w-5 h-5 text-cinema-gold" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input-field w-auto"
            />
            <div className="flex gap-2 ml-auto">
              {[-1, 0, 1].map(offset => {
                const date = new Date();
                date.setDate(date.getDate() + offset);
                const dateStr = date.toISOString().split('T')[0];
                return (
                  <button
                    key={offset}
                    onClick={() => setSelectedDate(dateStr)}
                    className={`px-4 py-2 rounded-lg text-sm transition-all ${
                      selectedDate === dateStr
                        ? 'bg-cinema-gold text-cinema-bg font-medium'
                        : 'bg-white/5 text-cinema-text-secondary hover:bg-white/10'
                    }`}
                  >
                    {offset === -1 ? '昨天' : offset === 0 ? '今天' : '明天'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {showRecommendations && recommendations.length > 0 && (
          <div className="glass-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cinema-gold/20 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-cinema-gold" />
              </div>
              <div>
                <h3 className="font-semibold text-cinema-text">排片推荐</h3>
                <p className="text-sm text-cinema-text-secondary">基于近30天票房数据智能推荐</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendations.slice(0, 6).map((rec, index) => (
                <div key={rec.movie_id} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-cinema-gold/30 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${index < 3 ? 'bg-cinema-gold text-cinema-bg' : 'bg-white/10 text-cinema-text-secondary'}`}>
                        {index + 1}
                      </span>
                      <span className="font-medium text-cinema-text">{rec.title}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-cinema-gold fill-cinema-gold" />
                      <span className="text-sm font-bold text-cinema-gold">{rec.score}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-cinema-text-secondary">
                      <TrendingUp className="w-4 h-4 text-cinema-success" />
                      <span>票房: ¥{rec.stats?.total_revenue || 0}</span>
                    </div>
                    <div className="flex items-center gap-2 text-cinema-text-secondary">
                      <Clock className="w-4 h-4" />
                      <span>场均: {rec.stats?.avg_tickets_per_session || 0}座</span>
                    </div>
                    <div className="flex items-center gap-2 text-cinema-text-secondary">
                      <MapPin className="w-4 h-4" />
                      <span>推荐影厅: {rec.hall_priority?.slice(0, 2).map((id: number) => halls.find(h => h.id === id)?.name || id).join(', ')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-cinema-text-secondary">
                      <Clock className="w-4 h-4" />
                      <span>黄金时段: {rec.time_priority?.[0]}</span>
                    </div>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <span className="text-xs text-cinema-gold bg-cinema-gold/10 px-2 py-1 rounded">
                      {rec.reason}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => {
                      const movie = movies.find(m => m.id === rec.movie_id);
                      if (movie) {
                        const hours = Math.floor(movie.duration / 60);
                        const minutes = movie.duration % 60;
                        const endHour = 10 + hours;
                        setFormData({
                          movie_id: rec.movie_id,
                          hall_id: rec.hall_priority?.[0] || halls[0]?.id || 1,
                          start_time: rec.time_priority?.[0] || '10:00',
                          end_time: `${String(endHour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
                          vip_price: 68,
                          normal_price: 48,
                          couple_price: 88,
                        });
                        setShowModal(true);
                      }
                    }}
                    className="w-full mt-3 py-2 rounded-lg bg-cinema-gold/20 text-cinema-gold text-sm font-medium hover:bg-cinema-gold/30 transition-all">
                    快速排片
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-cinema-text-secondary">加载中...</div>
          </div>
        ) : (
          <div className="space-y-4">
            {sessionsByHall.map(hallData => (
              <div key={hallData.id} className="glass-card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-cinema-gold/20 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-cinema-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-cinema-text">{hallData.name}</h3>
                    <p className="text-sm text-cinema-text-secondary">{hallData.type} · {hallData.capacity}座</p>
                  </div>
                </div>

                {hallData.sessions.length === 0 ? (
                  <div className="text-center py-8 text-cinema-text-secondary">
                    当日无排片
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                    {hallData.sessions.map(session => (
                      <div
                        key={session.id}
                        className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all relative group">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-lg font-bold text-cinema-text">
                              {new Date(session.start_time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleDelete(session.id)}
                              className="p-1 hover:bg-cinema-error/20 text-cinema-error rounded">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-cinema-text-secondary line-clamp-1 mb-1">
                          {session.movie?.title || '-'}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-cinema-text-secondary">
                          <Clock className="w-3 h-3" />
                          <span>
                            {Math.round(
                              (new Date(session.end_time).getTime() -
                                new Date(session.start_time).getTime()
                            ) / 60000)}分钟
                          </span>
                        </div>
                        <div className="mt-2 pt-2 border-t border-white/10 flex gap-2">
                          <span className="text-xs bg-cinema-gold/20 text-cinema-gold px-2 py-0.5 rounded">
                            ¥{session.normal_price}
                          </span>
                          <span className="text-xs bg-cinema-vip/20 text-cinema-vip px-2 py-0.5 rounded">
                            VIP¥{session.vip_price}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="glass-card w-full max-w-lg">
            <div className="p-6 border-b border-white/10">
              <h3 className="text-xl font-semibold text-cinema-text font-outfit">添加场次</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm text-cinema-text-secondary mb-1">选择影片</label>
                  <select
                    value={formData.movie_id}
                    onChange={(e) => setFormData({ ...formData, movie_id: parseInt(e.target.value) })}
                    className="input-field w-full">
                    {movies.map(movie => (
                      <option key={movie.id} value={movie.id}>
                        {movie.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">影厅</label>
                  <select
                    value={formData.hall_id}
                    onChange={(e) => setFormData({ ...formData, hall_id: parseInt(e.target.value) })}
                    className="input-field w-full">
                    {halls.map(hall => (
                      <option key={hall.id} value={hall.id}>
                        {hall.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">开始时间</label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">结束时间</label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">普通票价</label>
                  <input
                    type="number"
                    value={formData.normal_price}
                    onChange={(e) => setFormData({ ...formData, normal_price: parseFloat(e.target.value) || 0 })}
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">VIP票价</label>
                  <input
                    type="number"
                    value={formData.vip_price}
                    onChange={(e) => setFormData({ ...formData, vip_price: parseFloat(e.target.value) || 0 })}
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">情侣座票价</label>
                  <input
                    type="number"
                    value={formData.couple_price}
                    onChange={(e) => setFormData({ ...formData, couple_price: parseFloat(e.target.value) || 0 })}
                    className="input-field w-full"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  添加
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
