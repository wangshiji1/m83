import { useEffect, useState } from 'react';
import {
  Users,
  Ticket,
  Gift,
  Tag,
  Percent,
  Plus,
  Trash2,
  Edit,
  Save,
  Star,
  ShoppingBag,
  Award,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore, useUIStore } from '@/store';
import Layout from '@/components/Layout';

const tabs = [
  { id: 'members', label: '会员列表', icon: Users },
  { id: 'levels', label: '等级规则', icon: Award },
  { id: 'points', label: '积分商城', icon: Gift },
  { id: 'coupons', label: '优惠券', icon: Ticket },
  { id: 'promotions', label: '营销活动', icon: Tag },
  { id: 'records', label: '积分记录', icon: Clock },
];

export default function Members() {
  const { user } = useAuthStore();
  const { showToast } = useUIStore();
  const [activeTab, setActiveTab] = useState('members');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');

  const [members, setMembers] = useState<any[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [pointProducts, setPointProducts] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [pointRecords, setPointRecords] = useState<any[]>([]);
  const [pointRules, setPointRules] = useState<any[]>([]);

  const [filterLevel, setFilterLevel] = useState('all');
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    loadTabData();
  }, [activeTab]);

  const loadTabData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'members':
          const memRes = await api.members.getAll(filterLevel === 'all' ? undefined : { level: filterLevel });
          if (memRes.success) setMembers(memRes.data as any[] || []);
          break;
        case 'levels':
          const lvRes = await api.members.getLevels();
          if (lvRes.success) setLevels(lvRes.data as any[] || []);
          const ruleRes = await api.members.getPointRules();
          if (ruleRes.success) setPointRules(ruleRes.data as any[] || []);
          break;
        case 'points':
          const prodRes = await api.members.getPointProducts();
          if (prodRes.success) setPointProducts(prodRes.data as any[] || []);
          break;
        case 'coupons':
          const coupRes = await api.marketing.getCoupons();
          if (coupRes.success) setCoupons(coupRes.data as any[] || []);
          break;
        case 'promotions':
          const promoRes = await api.marketing.getPromotions();
          if (promoRes.success) setPromotions(promoRes.data as any[] || []);
          break;
        case 'records':
          const recRes = await api.members.getPointRecords();
          if (recRes.success) setPointRecords(recRes.data as any[] || []);
          break;
      }
    } finally {
      setLoading(false);
    }
  };

  const openModal = (type: string, data?: any) => {
    setModalType(type);
    setFormData(data || {});
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let res;
      switch (modalType) {
        case 'product':
          res = formData.id
            ? await api.members.updatePointProduct(formData.id, formData)
            : await api.members.createPointProduct(formData);
          break;
        case 'coupon':
          res = formData.id
            ? await api.marketing.updateCoupon(formData.id, formData)
            : await api.marketing.createCoupon(formData);
          break;
        case 'promotion':
          res = formData.id
            ? await api.marketing.updatePromotion(formData.id, formData)
            : await api.marketing.createPromotion(formData);
          break;
      }

      if (res?.success) {
        showToast('操作成功', 'success');
        setShowModal(false);
        loadTabData();
      } else {
        showToast(res?.error || '操作失败', 'error');
      }
    } catch (error) {
      showToast('操作失败', 'error');
    }
  };

  const handleDelete = async (type: string, id: number) => {
    if (!confirm('确定删除吗？')) return;
    try {
      let res;
      switch (type) {
        case 'product':
          res = await api.members.deletePointProduct(id);
          break;
        case 'coupon':
          res = await api.marketing.deleteCoupon(id);
          break;
        case 'promotion':
          res = await api.marketing.deletePromotion(id);
          break;
      }

      if (res?.success) {
        showToast('删除成功', 'success');
        loadTabData();
      } else {
        showToast(res?.error || '删除失败', 'error');
      }
    } catch (error) {
      showToast('删除失败', 'error');
    }
  };

  const handleRedeem = async (productId: number) => {
    if (!user) {
      showToast('请先登录', 'error');
      return;
    }
    try {
      const member = await api.members.getByUserId(user.id);
      if (!member.success || !member.data) {
        showToast('您还不是会员', 'error');
        return;
      }
      
      const res = await api.members.redeemProduct({
        memberId: (member.data as any).id,
        productId,
      });

      if (res.success) {
        showToast('兑换成功', 'success');
        loadTabData();
      } else {
        showToast(res.error || '兑换失败', 'error');
      }
    } catch (error) {
      showToast('兑换失败', 'error');
    }
  };

  const levelColors: Record<string, { bg: string; text: string; label: string }> = {
    silver: { bg: 'bg-gray-400', text: 'text-gray-400', label: '银卡' },
    gold: { bg: 'bg-yellow-400', text: 'text-yellow-400', label: '金卡' },
    platinum: { bg: 'bg-cyan-400', text: 'text-cyan-400', label: '铂金' },
    diamond: { bg: 'bg-blue-400', text: 'text-blue-400', label: '钻石' },
  };

  return (
    <Layout title="会员与营销" subtitle="会员管理与营销活动配置">
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${activeTab === tab.id ? 'bg-gold-gradient text-cinema-bg font-medium' : 'bg-white/5 text-cinema-text-secondary hover:bg-white/10'}`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-cinema-text-secondary">加载中...</div>
          </div>
        ) : (
          <>
            {activeTab === 'members' && (
              <div className="space-y-4">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-sm text-cinema-text-secondary">等级筛选:</span>
                  <select value={filterLevel} onChange={e => setFilterLevel(e.target.value)} className="input-field w-auto">
                    <option value="all">全部</option>
                    {Object.entries(levelColors).map(([key, value]) => (
                      <option key={key} value={key}>{value.label}</option>
                    ))}
                  </select>
                </div>

                <div className="glass-card overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left px-6 py-4 text-sm font-medium text-cinema-text-secondary">会员</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-cinema-text-secondary">等级</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-cinema-text-secondary">积分</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-cinema-text-secondary">累计消费</th>
                        <th className="text-left px-6 py-4 text-sm font-medium text-cinema-text-secondary">注册时间</th>
                      </tr>
                    </thead>
                    <tbody>
                      {members.map(member => (
                        <tr key={member.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-cinema-gold/20 flex items-center justify-center">
                                <span className="text-cinema-gold font-medium">{member.user?.name?.charAt(0) || 'M'}</span>
                              </div>
                              <div>
                                <p className="text-cinema-text font-medium">{member.user?.name}</p>
                                <p className="text-sm text-cinema-text-secondary">{member.user?.phone}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-xs ${levelColors[member.level]?.bg || ''} bg-opacity-20 ${levelColors[member.level]?.text}`}>
                              {levelColors[member.level]?.label || member.level}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-cinema-gold fill-cinema-gold" />
                              <span className="text-cinema-text font-medium">{member.points}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-cinema-text">¥{member.total_spent}</td>
                          <td className="px-6 py-4 text-cinema-text-secondary text-sm">
                            {new Date(member.created_at).toLocaleDateString('zh-CN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'levels' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-6">
                  <h3 className="font-semibold text-cinema-text mb-4">会员等级规则</h3>
                  <div className="space-y-4">
                    {levels.map(level => (
                      <div key={level.id} className="p-4 rounded-xl bg-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Award className="w-8 h-8 text-cinema-gold" />
                          <div>
                            <p className="text-cinema-text font-medium">{level.name}</p>
                            <p className="text-sm text-cinema-text-secondary">{level.min_points}积分升级 · {level.discount_rate}折优惠</p>
                          </div>
                        </div>
                        <button onClick={() => openModal('level', level)} className="p-2 hover:bg-white/10 rounded-lg">
                          <Edit className="w-4 h-4 text-cinema-text-secondary" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card p-6">
                  <h3 className="font-semibold text-cinema-text mb-4">积分获取规则</h3>
                  <div className="space-y-4">
                    {pointRules.map(rule => (
                      <div key={rule.id} className="p-4 rounded-xl bg-white/5">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-cinema-text font-medium">{rule.name}</span>
                          <span className="text-cinema-gold font-bold">{rule.value}</span>
                        </div>
                        <p className="text-sm text-cinema-text-secondary">{rule.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'points' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button onClick={() => openModal('product')} className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    添加商品
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {pointProducts.map(product => (
                    <div key={product.id} className="glass-card overflow-hidden">
                      <div className="aspect-square bg-gradient-to-br from-cinema-gold/20 to-cinema-vip/20 flex items-center justify-center">
                        {product.type === 'ticket' ? (
                          <Ticket className="w-16 h-16 text-cinema-gold" />
                        ) : (
                          <ShoppingBag className="w-16 h-16 text-cinema-gold" />
                        )}
                      </div>
                      <div className="p-4">
                        <h4 className="font-medium text-cinema-text mb-1">{product.name}</h4>
                        <p className="text-sm text-cinema-text-secondary mb-3 line-clamp-2">{product.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-cinema-gold fill-cinema-gold" />
                            <span className="text-cinema-gold font-bold">{product.points_required}</span>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded ${product.status === 'active' ? 'bg-cinema-success/20 text-cinema-success' : 'bg-gray-500/20 text-gray-400'}`}>
                            {product.status === 'active' ? '可兑换' : '已下架'}
                          </span>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => handleRedeem(product.id)}
                            disabled={product.status !== 'active'}
                            className="flex-1 py-2 rounded-lg bg-cinema-gold/20 text-cinema-gold text-sm font-medium hover:bg-cinema-gold/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            兑换
                          </button>
                          <button onClick={() => openModal('product', product)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10">
                            <Edit className="w-4 h-4 text-cinema-text-secondary" />
                          </button>
                          <button onClick={() => handleDelete('product', product.id)} className="p-2 rounded-lg bg-white/5 hover:bg-cinema-error/20">
                            <Trash2 className="w-4 h-4 text-cinema-error" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'coupons' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button onClick={() => openModal('coupon')} className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    创建优惠券
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {coupons.map(coupon => (
                    <div key={coupon.id} className="glass-card p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-medium text-cinema-text">{coupon.name}</h4>
                          <p className="text-sm text-cinema-text-secondary">
                            {coupon.type === 'percent' ? `${coupon.value * 100}%折扣` : `立减${coupon.value}元`}
                          </p>
                        </div>
                        <div className="text-2xl font-bold text-cinema-gold">
                          {coupon.type === 'percent' ? `${coupon.value * 10}折` : `¥${coupon.value}`}
                        </div>
                      </div>
                      <div className="space-y-1 text-sm text-cinema-text-secondary">
                        <p>满{coupon.min_amount}元可用</p>
                        <p>有效期: {coupon.start_date} ~ {coupon.end_date}</p>
                        <p>已领: {coupon.used_count}/{coupon.total_count}</p>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => openModal('coupon', coupon)}
                          className="flex-1 py-2 rounded-lg bg-white/5 text-cinema-text text-sm hover:bg-white/10"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDelete('coupon', coupon.id)}
                          className="p-2 rounded-lg bg-white/5 hover:bg-cinema-error/20"
                        >
                          <Trash2 className="w-4 h-4 text-cinema-error" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'promotions' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button onClick={() => openModal('promotion')} className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    创建活动
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {promotions.map(promo => (
                    <div key={promo.id} className="glass-card p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-cinema-gold/20 flex items-center justify-center">
                            <Percent className="w-5 h-5 text-cinema-gold" />
                          </div>
                          <div>
                            <h4 className="font-medium text-cinema-text">{promo.name}</h4>
                            <p className="text-sm text-cinema-text-secondary">
                              {promo.type === 'session_discount' ? '场次折扣' : promo.type === 'buy_one_get_one' ? '买一送一' : '特惠价'}
                            </p>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded ${promo.status === 'active' ? 'bg-cinema-success/20 text-cinema-success' : 'bg-gray-500/20 text-gray-400'}`}>
                          {promo.status === 'active' ? '进行中' : '已结束'}
                        </span>
                      </div>
                      <div className="space-y-1 text-sm text-cinema-text-secondary">
                        <p>折扣: {promo.type === 'session_discount' ? `${promo.value * 100}%` : `¥${promo.value}`}</p>
                        <p>活动期: {promo.start_date} ~ {promo.end_date}</p>
                        {promo.movie_title && <p>适用影片: {promo.movie_title}</p>}
                        {promo.hall_name && <p>适用影厅: {promo.hall_name}</p>}
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => openModal('promotion', promo)}
                          className="flex-1 py-2 rounded-lg bg-white/5 text-cinema-text text-sm hover:bg-white/10"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDelete('promotion', promo.id)}
                          className="p-2 rounded-lg bg-white/5 hover:bg-cinema-error/20"
                        >
                          <Trash2 className="w-4 h-4 text-cinema-error" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'records' && (
              <div className="glass-card overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left px-6 py-4 text-sm font-medium text-cinema-text-secondary">会员</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-cinema-text-secondary">积分变动</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-cinema-text-secondary">原因</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-cinema-text-secondary">时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pointRecords.map((record: any) => (
                      <tr key={record.id} className="border-b border-white/5 hover:bg-white/5">
                        <td className="px-6 py-4 text-cinema-text">{record.user_name}</td>
                        <td className="px-6 py-4">
                          <span className={`font-medium ${record.change > 0 ? 'text-cinema-success' : 'text-cinema-error'}`}>
                            {record.change > 0 ? '+' : ''}{record.change}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-cinema-text-secondary">{record.reason}</td>
                        <td className="px-6 py-4 text-cinema-text-secondary text-sm">
                          {new Date(record.created_at).toLocaleString('zh-CN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <h3 className="text-xl font-semibold text-cinema-text">
                {modalType === 'product' ? (formData.id ? '编辑商品' : '添加商品') :
                 modalType === 'coupon' ? (formData.id ? '编辑优惠券' : '创建优惠券') :
                 '创建营销活动'}
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {modalType === 'product' && (
                <>
                  <div>
                    <label className="block text-sm text-cinema-text-secondary mb-1">商品名称</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="input-field w-full"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-cinema-text-secondary mb-1">类型</label>
                    <select
                      value={formData.type || 'ticket'}
                      onChange={e => setFormData({ ...formData, type: e.target.value })}
                      className="input-field w-full"
                    >
                      <option value="ticket">影票</option>
                      <option value="merchandise">周边</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-cinema-text-secondary mb-1">描述</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="input-field w-full"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">所需积分</label>
                      <input
                        type="number"
                        value={formData.points_required || 0}
                        onChange={e => setFormData({ ...formData, points_required: parseInt(e.target.value) || 0 })}
                        className="input-field w-full"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">库存</label>
                      <input
                        type="number"
                        value={formData.stock || 0}
                        onChange={e => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                        className="input-field w-full"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-cinema-text-secondary mb-1">状态</label>
                    <select
                      value={formData.status || 'active'}
                      onChange={e => setFormData({ ...formData, status: e.target.value })}
                      className="input-field w-full"
                    >
                      <option value="active">上架</option>
                      <option value="inactive">下架</option>
                    </select>
                  </div>
                </>
              )}

              {modalType === 'coupon' && (
                <>
                  <div>
                    <label className="block text-sm text-cinema-text-secondary mb-1">优惠券名称</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="input-field w-full"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">类型</label>
                      <select
                        value={formData.type || 'percent'}
                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                        className="input-field w-full"
                      >
                        <option value="percent">折扣券</option>
                        <option value="fixed">立减券</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">面值</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.value || 0}
                        onChange={e => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
                        className="input-field w-full"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-cinema-text-secondary mb-1">最低消费</label>
                    <input
                      type="number"
                      value={formData.min_amount || 0}
                      onChange={e => setFormData({ ...formData, min_amount: parseFloat(e.target.value) || 0 })}
                      className="input-field w-full"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">开始日期</label>
                      <input
                        type="date"
                        value={formData.start_date || ''}
                        onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                        className="input-field w-full"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">结束日期</label>
                      <input
                        type="date"
                        value={formData.end_date || ''}
                        onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                        className="input-field w-full"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-cinema-text-secondary mb-1">发放数量</label>
                    <input
                      type="number"
                      value={formData.total_count || 100}
                      onChange={e => setFormData({ ...formData, total_count: parseInt(e.target.value) || 0 })}
                      className="input-field w-full"
                    />
                  </div>
                </>
              )}

              {modalType === 'promotion' && (
                <>
                  <div>
                    <label className="block text-sm text-cinema-text-secondary mb-1">活动名称</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="input-field w-full"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">活动类型</label>
                      <select
                        value={formData.type || 'session_discount'}
                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                        className="input-field w-full"
                      >
                        <option value="session_discount">场次折扣</option>
                        <option value="special_price">特惠价</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">折扣值</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.value || 0}
                        onChange={e => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
                        className="input-field w-full"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">开始日期</label>
                      <input
                        type="date"
                        value={formData.start_date || ''}
                        onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                        className="input-field w-full"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-cinema-text-secondary mb-1">结束日期</label>
                      <input
                        type="date"
                        value={formData.end_date || ''}
                        onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                        className="input-field w-full"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-cinema-text-secondary mb-1">状态</label>
                    <select
                      value={formData.status || 'active'}
                      onChange={e => setFormData({ ...formData, status: e.target.value })}
                      className="input-field w-full"
                    >
                      <option value="active">启用</option>
                      <option value="inactive">禁用</option>
                    </select>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  <Save className="w-4 h-4 inline mr-2" />
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
