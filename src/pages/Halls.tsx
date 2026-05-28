import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, MapPin, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { useUIStore } from '@/store';
import Layout from '@/components/Layout';
import type { Hall, HallType, HallStatus, Seat, SeatZone } from '../../shared/types';

export default function Halls() {
  const [halls, setHalls] = useState<Hall[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showSeatModal, setShowSeatModal] = useState(false);
  const [selectedHall, setSelectedHall] = useState<Hall | null>(null);
  const { showToast } = useUIStore();

  const [formData, setFormData] = useState({
    name: '',
    type: '普通' as HallType,
    capacity: 100,
    status: 'active' as HallStatus,
  });

  useEffect(() => {
    loadHalls();
  }, []);

  const loadHalls = async () => {
    setLoading(true);
    try {
      const res = await api.halls.getAll();
      if (res.success) setHalls(res.data as Hall[] || []);
    } finally {
      setLoading(false);
    }
  };

  const loadSeats = async (hallId: number) => {
    try {
      const res = await api.halls.getSeats(hallId);
      if (res.success) setSeats(res.data as Seat[] || []);
    } catch (error) {
      showToast('加载座位失败', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.halls.create(formData);
      if (res.success) {
        showToast('影厅添加成功', 'success');
        setShowModal(false);
        loadHalls();
        setFormData({ name: '', type: '普通', capacity: 100, status: 'active' });
      }
    } catch (error) {
      showToast('操作失败', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该影厅吗？这将同时删除所有相关座位数据。')) return;
    try {
      await api.halls.delete(id);
      showToast('删除成功', 'success');
      loadHalls();
    } catch (error) {
      showToast('删除失败', 'error');
    }
  };

  const handleSeatEdit = (hall: Hall) => {
    setSelectedHall(hall);
    loadSeats(hall.id);
    setShowSeatModal(true);
  };

  const handleZoneChange = (seatId: number, zone: SeatZone) => {
    setSeats(seats.map(s => s.id === seatId ? { ...s, zone } : s));
  };

  const saveSeats = async () => {
    if (!selectedHall) return;
    try {
      const seatData = seats.map(({ row_label, column_num, zone, seat_code }) => ({
        row_label, column_num, zone, seat_code
      }));
      await api.halls.updateSeats(selectedHall.id, seatData);
      showToast('座位布局保存成功', 'success');
      setShowSeatModal(false);
    } catch (error) {
      showToast('保存失败', 'error');
    }
  };

  const rows = [...new Set(seats.map(s => s.row_label))].sort();
  const cols = Math.max(...seats.map(s => s.column_num), 0);

  const zoneColors = {
    VIP: 'bg-cinema-vip/60 border-cinema-vip',
    normal: 'bg-cinema-gold/40 border-cinema-gold',
    couple: 'bg-cinema-couple/60 border-cinema-couple',
  };

  return (
    <Layout
      title="影厅管理"
      subtitle="管理影院影厅及座位布局"
      headerActions={
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          添加影厅
        </button>
      }
    >
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-cinema-text-secondary">加载中...</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {halls.map(hall => (
              <div key={hall.id} className="glass-card-hover p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-cinema-gold/20 flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-cinema-gold" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-cinema-text text-lg">{hall.name}</h3>
                      <span className={`badge ${hall.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                        {hall.status === 'active' ? '运营中' : '维护中'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleSeatEdit(hall)}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      title="编辑座位"
                    >
                      <Edit2 className="w-4 h-4 text-cinema-text-secondary" />
                    </button>
                    <button
                      onClick={() => handleDelete(hall.id)}
                      className="p-2 hover:bg-cinema-error/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-cinema-error" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-cinema-text-secondary">类型</span>
                    <span className="text-cinema-text">{hall.type}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-cinema-text-secondary">容量</span>
                    <span className="text-cinema-text flex items-center gap-1">
                      <Users className="w-4 h-4" /> {hall.capacity} 座
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="glass-card w-full max-w-md">
            <div className="p-6 border-b border-white/10">
              <h3 className="text-xl font-semibold text-cinema-text font-outfit">添加影厅</h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-cinema-text-secondary mb-1">影厅名称</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field w-full"
                  placeholder="如: 1号厅"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">类型</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as HallType })}
                    className="input-field w-full"
                  >
                    <option value="普通">普通厅</option>
                    <option value="IMAX">IMAX厅</option>
                    <option value="3D">3D厅</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-cinema-text-secondary mb-1">座位数</label>
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                    className="input-field w-full"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-cinema-text-secondary mb-1">状态</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as HallStatus })}
                  className="input-field w-full"
                >
                  <option value="active">运营中</option>
                  <option value="maintenance">维护中</option>
                </select>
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

      {showSeatModal && selectedHall && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="glass-card w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-cinema-text font-outfit">
                {selectedHall.name} - 座位布局
              </h3>
            </div>
            <div className="p-6 flex-1 overflow-auto">
              <div className="mb-6 flex items-center gap-6 justify-center">
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded border-2 ${zoneColors.VIP}`} />
                  <span className="text-sm text-cinema-text-secondary">VIP</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded border-2 ${zoneColors.normal}`} />
                  <span className="text-sm text-cinema-text-secondary">普通</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded border-2 ${zoneColors.couple}`} />
                  <span className="text-sm text-cinema-text-secondary">情侣座</span>
                </div>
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
                          const seat = seats.find(s => s.row_label === row && s.column_num === col);
                          return (
                            <button
                              key={col}
                              onClick={() => seat && handleZoneChange(seat.id, 
                                seat.zone === 'normal' ? 'VIP' : seat.zone === 'VIP' ? 'couple' : 'normal'
                              )}
                              className={`w-6 h-6 rounded text-xs border ${seat ? zoneColors[seat.zone] : 'bg-transparent border-dashed border-white/20'}`}
                              title={seat ? `${seat.seat_code} - 点击切换分区` : '无座位'}
                              disabled={!seat}
                            />
                          );
                        })}
                      </div>
                      <span className="w-6 text-center text-xs text-cinema-text-secondary">{row}</span>
                    </div>
                  ))}
                </div>

                <p className="text-center text-xs text-cinema-text-secondary mt-4">
                  点击座位可切换分区: 普通 → VIP → 情侣座
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-white/10 flex justify-end gap-3">
              <button onClick={() => setShowSeatModal(false)} className="btn-secondary">
                取消
              </button>
              <button onClick={saveSeats} className="btn-primary">
                保存布局
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
