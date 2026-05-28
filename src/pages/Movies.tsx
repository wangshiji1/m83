import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Eye } from 'lucide-react';
import { api } from '@/lib/api';
import { useUIStore } from '@/store';
import Layout from '@/components/Layout';
import type { Movie, MovieStatus } from '../../shared/types';

export default function Movies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<MovieStatus | 'all'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const { showToast } = useUIStore();

  const [formData, setFormData] = useState({
    title: '',
    director: '',
    cast: '',
    duration: 120,
    genre: '',
    rating: '',
    poster_url: '',
    trailer_url: '',
    description: '',
    status: 'coming' as MovieStatus,
    release_date: '',
  });

  useEffect(() => {
    loadMovies();
  }, [filterStatus]);

  const loadMovies = async () => {
    setLoading(true);
    try {
      const res = await api.movies.getAll(filterStatus === 'all' ? undefined : { status: filterStatus });
      if (res.success) {
        setMovies(res.data as Movie[] || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMovie) {
        await api.movies.update(editingMovie.id, formData);
        showToast('影片更新成功', 'success');
      } else {
        await api.movies.create(formData);
        showToast('影片添加成功', 'success');
      }
      setShowModal(false);
      loadMovies();
      resetForm();
    } catch (error) {
      showToast('操作失败', 'error');
    }
  };

  const handleEdit = (movie: Movie) => {
    setEditingMovie(movie);
    setFormData({
      title: movie.title,
      director: movie.director,
      cast: movie.cast,
      duration: movie.duration,
      genre: movie.genre,
      rating: movie.rating,
      poster_url: movie.poster_url,
      trailer_url: movie.trailer_url,
      description: movie.description,
      status: movie.status,
      release_date: movie.release_date,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该影片吗？')) return;
    try {
      await api.movies.delete(id);
      showToast('删除成功', 'success');
      loadMovies();
    } catch (error) {
      showToast('删除失败', 'error');
    }
  };

  const handleStatusChange = async (id: number, status: MovieStatus) => {
    try {
      await api.movies.updateStatus(id, status);
      showToast('状态更新成功', 'success');
      loadMovies();
    } catch (error) {
      showToast('更新失败', 'error');
    }
  };

  const resetForm = () => {
    setEditingMovie(null);
    setFormData({
      title: '',
      director: '',
      cast: '',
      duration: 120,
      genre: '',
      rating: '',
      poster_url: '',
      trailer_url: '',
      description: '',
      status: 'coming',
      release_date: '',
    });
  };

  const filteredMovies = movies.filter(
    (m) =>
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.director.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusBadge = (status: MovieStatus) => {
    const styles = {
      coming: 'badge-info',
      showing: 'badge-success',
      ended: 'badge-warning',
    };
    const labels = {
      coming: '即将上映',
      showing: '热映中',
      ended: '已下映',
    };
    return <span className={`badge ${styles[status]}`}>{labels[status]}</span>;
  };

  return (
    <Layout
      title="影片管理"
      subtitle="管理影院所有影片信息"
      headerActions={
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          添加影片
        </button>
      }
    >
      <div className="space-y-4">
        <div className="glass-card p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cinema-text-secondary" />
              <input
                type="text"
                placeholder="搜索影片名称或导演..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field w-full pl-10"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'showing', 'coming', 'ended'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${
                    filterStatus === s
                      ? 'bg-cinema-gold text-cinema-bg font-medium'
                      : 'bg-white/5 text-cinema-text-secondary hover:bg-white/10'
                  }`}
                >
                  {s === 'all' ? '全部' : s === 'showing' ? '热映' : s === 'coming' ? '即将' : '已下映'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-cinema-text-secondary">加载中...</div>
          </div>
        ) : filteredMovies.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <p className="text-cinema-text-secondary">暂无影片数据</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredMovies.map((movie) => (
              <div key={movie.id} className="glass-card-hover overflow-hidden">
                <div className="aspect-[2/3] relative overflow-hidden">
                  <img
                    src={movie.poster_url || 'https://picsum.photos/300/450'}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://picsum.photos/300/450';
                    }}
                  />
                  <div className="absolute top-2 right-2">{statusBadge(movie.status)}</div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-lg font-semibold text-white font-outfit line-clamp-1">
                      {movie.title}
                    </h3>
                    <p className="text-sm text-gray-300">{movie.director} | {movie.duration}分钟</p>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs bg-cinema-gold/20 text-cinema-gold px-2 py-0.5 rounded">
                      {movie.genre}
                    </span>
                    <span className="text-xs text-cinema-text-secondary">
                      评分 {movie.rating || '-'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(movie)}
                      className="flex-1 btn-secondary text-sm py-2 px-0"
                    >
                      <Edit2 className="w-4 h-4 inline mr-1" />
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(movie.id)}
                      className="px-3 py-2 rounded-lg bg-cinema-error/20 text-cinema-error hover:bg-cinema-error/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <h3 className="text-xl font-semibold text-cinema-text font-outfit">
                {editingMovie ? '编辑影片' : '添加影片'}
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">影片名称 *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="input-field w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">导演</label>
                  <input
                    type="text"
                    value={formData.director}
                    onChange={(e) => setFormData({ ...formData, director: e.target.value })}
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">主演</label>
                  <input
                    type="text"
                    value={formData.cast}
                    onChange={(e) => setFormData({ ...formData, cast: e.target.value })}
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">时长(分钟)</label>
                  <input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">类型</label>
                  <input
                    type="text"
                    value={formData.genre}
                    onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                    className="input-field w-full"
                    placeholder="如: 科幻/动作"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">评分</label>
                  <input
                    type="text"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                    className="input-field w-full"
                    placeholder="如: 9.5"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">上映状态</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as MovieStatus })}
                    className="input-field w-full"
                  >
                    <option value="coming">即将上映</option>
                    <option value="showing">热映中</option>
                    <option value="ended">已下映</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">上映日期</label>
                  <input
                    type="date"
                    value={formData.release_date}
                    onChange={(e) => setFormData({ ...formData, release_date: e.target.value })}
                    className="input-field w-full"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-cinema-text-secondary mb-1">海报链接</label>
                <input
                  type="text"
                  value={formData.poster_url}
                  onChange={(e) => setFormData({ ...formData, poster_url: e.target.value })}
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm text-cinema-text-secondary mb-1">简介</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field w-full h-24 resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  {editingMovie ? '保存' : '添加'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
