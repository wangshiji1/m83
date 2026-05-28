import { useEffect, useState } from 'react';
import { Film, Ticket, Users, DollarSign, TrendingUp, TrendingDown, Play } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { api } from '@/lib/api';
import Layout from '@/components/Layout';

interface DashboardData {
  today_sessions: number;
  today_tickets: number;
  today_revenue: number;
  new_members: number;
  revenue_trend: { date: string; amount: number }[];
  top_movies: { title: string; tickets: number; revenue: number }[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await api.stats.getDashboard();
      if (res.success) {
        setData(res.data as DashboardData);
      }
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      label: '今日排片',
      value: data?.today_sessions || 0,
      icon: Film,
      color: 'text-cinema-gold',
      bg: 'bg-cinema-gold/10',
      trend: 0,
    },
    {
      label: '今日售票',
      value: data?.today_tickets || 0,
      icon: Ticket,
      color: 'text-cinema-success',
      bg: 'bg-cinema-success/10',
      trend: 12,
    },
    {
      label: '今日票房',
      value: `¥${data?.today_revenue?.toFixed(2) || '0.00'}`,
      icon: DollarSign,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10',
      trend: 8,
    },
    {
      label: '新增会员',
      value: data?.new_members || 0,
      icon: Users,
      color: 'text-purple-400',
      bg: 'bg-purple-400/10',
      trend: 5,
    },
  ];

  return (
    <Layout title="仪表盘" subtitle="影院运营概览">
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-cinema-text-secondary">加载中...</div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="glass-card-hover p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-cinema-text-secondary text-sm">{stat.label}</p>
                      <p className="text-2xl font-bold text-cinema-text font-mono mt-1">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`p-3 rounded-xl ${stat.bg}`}>
                      <Icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-3">
                    {stat.trend > 0 ? (
                      <TrendingUp className="w-4 h-4 text-cinema-success" />
                    ) : stat.trend < 0 ? (
                      <TrendingDown className="w-4 h-4 text-cinema-error" />
                    ) : (
                      <div className="w-4 h-4" />
                    )}
                    <span className={`text-sm ${stat.trend > 0 ? 'text-cinema-success' : stat.trend < 0 ? 'text-cinema-error' : 'text-cinema-text-secondary'}`}>
                      {stat.trend > 0 ? `+${stat.trend}%` : stat.trend < 0 ? `${stat.trend}%` : '持平'} 较昨日
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card p-5">
              <h3 className="text-lg font-semibold text-cinema-text font-outfit mb-4">
                票房趋势
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data?.revenue_trend || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
                    <YAxis stroke="#9CA3AF" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A1A2E',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        color: '#F0F0F5',
                      }}
                      formatter={(value: number) => [`¥${value.toFixed(2)}`, '票房']}
                    />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#F5A623"
                      strokeWidth={2}
                      dot={{ fill: '#F5A623', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="text-lg font-semibold text-cinema-text font-outfit mb-4">
                热映影片排行
              </h3>
              <div className="space-y-3">
                {data?.top_movies?.map((movie, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                        index === 0
                          ? 'bg-gold-gradient text-cinema-bg'
                          : index === 1
                          ? 'bg-gray-400/20 text-gray-400'
                          : 'bg-orange-700/20 text-orange-400'
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-cinema-text font-medium truncate">{movie.title}</p>
                      <p className="text-xs text-cinema-text-secondary">
                        {movie.tickets} 张票
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-cinema-gold font-semibold">
                        ¥{movie.revenue.toFixed(0)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
