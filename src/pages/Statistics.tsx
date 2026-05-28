import { useEffect, useState } from 'react';
import { Download, TrendingUp, Users, DollarSign, Film } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { api } from '@/lib/api';
import { useUIStore } from '@/store';
import Layout from '@/components/Layout';

export default function Statistics() {
  const { showToast } = useUIStore();
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });
  const [boxOfficeData, setBoxOfficeData] = useState<any[]>([]);
  const [movieRankData, setMovieRankData] = useState<any[]>([]);
  const [hallUsageData, setHallUsageData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#F5A623', '#27AE60', '#9B59B6', '#E91E63', '#3498DB'];

  useEffect(() => {
    loadData();
  }, [dateRange]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [boxOfficeRes, movieRankRes, hallUsageRes] = await Promise.all([
        api.stats.getBoxOffice({ startDate: dateRange.start, endDate: dateRange.end, groupBy: 'day' }),
        api.stats.getMovieRank({ startDate: dateRange.start, endDate: dateRange.end }),
        api.stats.getHallUsage({ startDate: dateRange.start, endDate: dateRange.end }),
      ]);

      if (boxOfficeRes.success) setBoxOfficeData(boxOfficeRes.data as any[] || []);
      if (movieRankRes.success) setMovieRankData(movieRankRes.data as any[] || []);
      if (hallUsageRes.success) setHallUsageData(hallUsageRes.data as any[] || []);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      showToast('正在生成报表...', 'info');
    } catch (error) {
      showToast('导出失败', 'error');
    }
  };

  const totalRevenue = boxOfficeData.reduce((sum, item) => sum + (item.total_revenue || 0), 0);
  const totalOrders = boxOfficeData.reduce((sum, item) => sum + (item.order_count || 0), 0);
  const totalTickets = boxOfficeData.reduce((sum, item) => sum + (item.ticket_count || 0), 0);

  const stats = [
    { label: '总票房', value: `¥${totalRevenue.toFixed(0)}`, icon: DollarSign, color: 'text-cinema-gold', bg: 'bg-cinema-gold/10' },
    { label: '订单数', value: totalOrders, icon: Film, color: 'text-cinema-success', bg: 'bg-cinema-success/10' },
    { label: '售票数', value: totalTickets, icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: '影片数', value: movieRankData.length, icon: Users, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  ];

  return (
    <Layout
      title="票房统计"
      subtitle="多维度数据分析与报表"
      headerActions={
        <button onClick={handleExport} className="btn-primary flex items-center gap-2">
          <Download className="w-4 h-4" />
          导出报表
        </button>
      }
    >
      <div className="space-y-6">
        <div className="glass-card p-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-cinema-text-secondary">时间范围：</span>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="input-field w-auto"
            />
            <span className="text-cinema-text-secondary">至</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="input-field w-auto"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="glass-card-hover p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-cinema-text-secondary text-sm">{stat.label}</p>
                    <p className="text-2xl font-bold text-cinema-text font-mono mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.bg}`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-cinema-text-secondary">加载中...</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card p-5">
              <h3 className="text-lg font-semibold text-cinema-text font-outfit mb-4">票房趋势</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={boxOfficeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="period" stroke="#9CA3AF" fontSize={12} />
                    <YAxis stroke="#9CA3AF" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A1A2E',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        color: '#F0F0F5',
                      }}
                      formatter={(value: number) => [`¥${value.toFixed(0)}`, '票房']}
                    />
                    <Line
                      type="monotone"
                      dataKey="total_revenue"
                      stroke="#F5A623"
                      strokeWidth={2}
                      dot={{ fill: '#F5A623' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="text-lg font-semibold text-cinema-text font-outfit mb-4">影片票房占比</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={movieRankData.slice(0, 5)}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="total_revenue"
                      label={({ title, percent }) => `${title} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {movieRankData.slice(0, 5).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A1A2E',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        color: '#F0F0F5',
                      }}
                      formatter={(value: number) => [`¥${value.toFixed(0)}`, '票房']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-2 glass-card p-5">
              <h3 className="text-lg font-semibold text-cinema-text font-outfit mb-4">影厅上座率</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hallUsageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                    <YAxis stroke="#9CA3AF" fontSize={12} unit="%" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A1A2E',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        color: '#F0F0F5',
                      }}
                    />
                    <Bar dataKey="occupancy_rate" fill="#F5A623" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-2 glass-card p-5">
              <h3 className="text-lg font-semibold text-cinema-text font-outfit mb-4">影片票房排行</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-white/5">
                      <th className="table-header w-16">排名</th>
                      <th className="table-header">影片</th>
                      <th className="table-header">订单数</th>
                      <th className="table-header">售票数</th>
                      <th className="table-header">总票房</th>
                      <th className="table-header">均价</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movieRankData.map((movie, index) => (
                      <tr key={movie.id} className="table-row">
                        <td className="table-cell">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                              index === 0
                                ? 'bg-gold-gradient text-cinema-bg'
                                : index === 1
                                ? 'bg-gray-400/20 text-gray-400'
                                : index === 2
                                ? 'bg-orange-700/20 text-orange-400'
                                : 'bg-white/5 text-cinema-text-secondary'
                            }`}
                          >
                            {index + 1}
                          </span>
                        </td>
                        <td className="table-cell font-medium">{movie.title}</td>
                        <td className="table-cell">{movie.order_count}</td>
                        <td className="table-cell">{movie.ticket_count}</td>
                        <td className="table-cell font-semibold text-cinema-gold">¥{movie.total_revenue?.toFixed(0)}</td>
                        <td className="table-cell text-cinema-text-secondary">¥{movie.avg_amount?.toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
