import { useEffect, useState } from 'react';
import { Search, RotateCcw, Eye, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore, useUIStore } from '@/store';
import Layout from '@/components/Layout';
import type { Order } from '../../shared/types';

export default function Orders() {
  const { user } = useAuthStore();
  const { showToast } = useUIStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (user?.role === 'customer') params.userId = user.id;
      if (filterStatus !== 'all') params.status = filterStatus;
      
      const res = await api.orders.getAll(params);
      if (res.success) setOrders(res.data as any[] || []);
    } finally {
      setLoading(false);
    }
  };

  const handleRefund = async (orderId: number) => {
    if (!confirm('确定要退票吗？')) return;
    try {
      const res = await api.orders.refund(orderId);
      if (res.success) {
        showToast('退票成功', 'success');
        loadOrders();
        setSelectedOrder(null);
      } else {
        showToast(res.error || '退票失败', 'error');
      }
    } catch (error) {
      showToast('操作失败', 'error');
    }
  };

  const statusBadge = (status: string) => {
    const styles: any = {
      pending: 'badge-warning',
      paid: 'badge-success',
      refunded: 'badge-info',
      cancelled: 'badge-error',
    };
    const labels: any = {
      pending: '待支付',
      paid: '已支付',
      refunded: '已退票',
      cancelled: '已取消',
    };
    return <span className={`badge ${styles[status]}`}>{labels[status]}</span>;
  };

  const filteredOrders = orders.filter(
    (o) =>
      o.order_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.session?.movie?.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout title="订单管理" subtitle="查看和管理所有订单">
      <div className="space-y-4">
        <div className="glass-card p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cinema-text-secondary" />
              <input
                type="text"
                placeholder="搜索订单号或影片名称..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field w-full pl-10"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'paid', 'pending', 'refunded'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${filterStatus === s ? 'bg-cinema-gold text-cinema-bg font-medium' : 'bg-white/5 text-cinema-text-secondary hover:bg-white/10'}`}
                >
                  {s === 'all' ? '全部' : s === 'paid' ? '已支付' : s === 'pending' ? '待支付' : '已退票'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-cinema-text-secondary">加载中...</div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <p className="text-cinema-text-secondary">暂无订单数据</p>
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-white/5">
                    <th className="table-header">订单号</th>
                    <th className="table-header">影片</th>
                    <th className="table-header">场次</th>
                    <th className="table-header">座位</th>
                    <th className="table-header">金额</th>
                    <th className="table-header">状态</th>
                    <th className="table-header">创建时间</th>
                    <th className="table-header">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="table-row">
                      <td className="table-cell font-mono text-sm">{order.order_no}</td>
                      <td className="table-cell">{order.session?.movie?.title}</td>
                      <td className="table-cell">
                        <div>
                          <p>{order.session?.hall?.name}</p>
                          <p className="text-xs text-cinema-text-secondary">
                            {new Date(order.session?.start_time).toLocaleString('zh-CN', {
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </td>
                      <td className="table-cell">
                        <div className="flex flex-wrap gap-1">
                          {order.tickets?.slice(0, 2).map((t: any) => (
                            <span key={t.id} className="text-xs bg-white/10 px-2 py-0.5 rounded">
                              {t.row_label}{t.column_num}
                            </span>
                          ))}
                          {order.tickets?.length > 2 && (
                            <span className="text-xs text-cinema-text-secondary">+{order.tickets.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="table-cell font-semibold text-cinema-gold">¥{order.pay_amount}</td>
                      <td className="table-cell">{statusBadge(order.status)}</td>
                      <td className="table-cell text-sm text-cinema-text-secondary">
                        {new Date(order.created_at).toLocaleString('zh-CN')}
                      </td>
                      <td className="table-cell">
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-1.5 hover:bg-white/10 rounded transition-colors"
                            title="查看详情"
                          >
                            <Eye className="w-4 h-4 text-cinema-text-secondary" />
                          </button>
                          {order.status === 'paid' && (
                            <button
                              onClick={() => handleRefund(order.id)}
                              className="p-1.5 hover:bg-cinema-error/20 rounded transition-colors"
                              title="退票"
                            >
                              <RotateCcw className="w-4 h-4 text-cinema-error" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="glass-card w-full max-w-md">
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-cinema-text font-outfit">订单详情</h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 hover:bg-white/10 rounded"
              >
                <X className="w-5 h-5 text-cinema-text-secondary" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-20 rounded-lg overflow-hidden">
                  <img
                    src={selectedOrder.session?.movie?.poster_url || 'https://picsum.photos/64/80'}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-semibold text-cinema-text">{selectedOrder.session?.movie?.title}</p>
                  <p className="text-sm text-cinema-text-secondary">{selectedOrder.session?.hall?.name}</p>
                  <p className="text-sm text-cinema-text-secondary">
                    {new Date(selectedOrder.session?.start_time).toLocaleString('zh-CN')}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-cinema-text-secondary">订单号</span>
                  <span className="font-mono text-cinema-text">{selectedOrder.order_no}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cinema-text-secondary">座位</span>
                  <span className="text-cinema-text">
                    {selectedOrder.tickets?.map((t: any) => `${t.row_label}${t.column_num}`).join(', ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cinema-text-secondary">原价</span>
                  <span className="text-cinema-text">¥{selectedOrder.total_amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cinema-text-secondary">优惠</span>
                  <span className="text-cinema-success">-¥{selectedOrder.discount_amount}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-white/10">
                  <span className="text-cinema-text-secondary">实付</span>
                  <span className="text-xl font-bold text-cinema-gold">¥{selectedOrder.pay_amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cinema-text-secondary">状态</span>
                  {statusBadge(selectedOrder.status)}
                </div>
              </div>

              {selectedOrder.status === 'paid' && (
                <div className="pt-4 border-t border-white/10">
                  <button onClick={() => handleRefund(selectedOrder.id)} className="btn-danger w-full">
                    <RotateCcw className="w-4 h-4 inline mr-2" />
                    申请退票
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
