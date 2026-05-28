import { useState, useEffect } from 'react';
import { QrCode, Check, X, Clock, MapPin, Film, Search } from 'lucide-react';
import { api } from '@/lib/api';
import { useUIStore } from '@/store';
import Layout from '@/components/Layout';

export default function Checkin() {
  const { showToast } = useUIStore();
  const [ticketNo, setTicketNo] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [ticketInfo, setTicketInfo] = useState<any>(null);
  const [checkResult, setCheckResult] = useState<'success' | 'error' | null>(null);
  const [checkinLog, setCheckinLog] = useState<any[]>([]);

  useEffect(() => {
    loadCheckinLog();
  }, []);

  const loadCheckinLog = async () => {
    try {
      const res = await api.tickets.getCheckInLog(new Date().toISOString().split('T')[0]);
      if (res.success) setCheckinLog(res.data as any[] || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleVerify = async () => {
    if (!ticketNo.trim()) return;
    
    setVerifying(true);
    setTicketInfo(null);
    setCheckResult(null);
    
    try {
      const res = await api.tickets.verify(ticketNo.trim());
      if (res.success && res.data) {
        setTicketInfo(res.data);
      } else {
        setCheckResult('error');
        showToast(res.error || '票据无效', 'error');
      }
    } catch (error) {
      setCheckResult('error');
      showToast('验证失败', 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleCheckin = async () => {
    if (!ticketInfo) return;
    
    try {
      const res = await api.tickets.checkIn(ticketInfo.id);
      if (res.success) {
        setCheckResult('success');
        showToast('检票成功', 'success');
        loadCheckinLog();
        setTimeout(() => {
          setTicketNo('');
          setTicketInfo(null);
          setCheckResult(null);
        }, 2000);
      } else {
        setCheckResult('error');
        showToast(res.error || '检票失败', 'error');
      }
    } catch (error: any) {
      setCheckResult('error');
      showToast(error.message || '检票失败', 'error');
    }
  };

  const statusBadge = (status: string) => {
    const styles: any = {
      valid: 'badge-success',
      used: 'badge-warning',
      refunded: 'badge-error',
    };
    const labels: any = {
      valid: '有效',
      used: '已检票',
      refunded: '已退票',
    };
    return <span className={`badge ${styles[status]}`}>{labels[status]}</span>;
  };

  return (
    <Layout title="检票核销" subtitle="扫码验证电影票">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <div className={`w-24 h-24 mx-auto rounded-2xl flex items-center justify-center mb-4 ${checkResult === 'success' ? 'bg-cinema-success/20' : checkResult === 'error' ? 'bg-cinema-error/20' : 'bg-cinema-gold/20'}`}>
              {checkResult === 'success' ? (
                <Check className="w-12 h-12 text-cinema-success" />
              ) : checkResult === 'error' ? (
                <X className="w-12 h-12 text-cinema-error" />
              ) : (
                <QrCode className="w-12 h-12 text-cinema-gold" />
              )}
            </div>
            <h3 className="text-xl font-semibold text-cinema-text font-outfit">
              {checkResult === 'success' ? '检票成功！' : checkResult === 'error' ? '检票失败' : '扫描票据二维码'}
            </h3>
            <p className="text-cinema-text-secondary mt-1">
              {checkResult === 'success' ? '请观众入场观影' : checkResult === 'error' ? '请检查票据信息' : '输入票号或扫码验证'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-cinema-text-secondary" />
              <input
                type="text"
                value={ticketNo}
                onChange={(e) => setTicketNo(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
                placeholder="输入票据编号或扫描二维码..."
                className="input-field w-full pl-12 text-lg py-4"
                autoFocus
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleVerify}
                disabled={verifying || !ticketNo.trim()}
                className="btn-secondary"
              >
                {verifying ? '验证中...' : '验证票据'}
              </button>
              <button
                onClick={handleCheckin}
                disabled={!ticketInfo || ticketInfo.status !== 'valid' || checkResult !== null}
                className="btn-primary"
              >
                确认检票
              </button>
            </div>
          </div>

          {ticketInfo && checkResult === null && (
            <div className="mt-6 p-4 rounded-xl bg-white/5 space-y-3">
              <div className="flex items-center gap-3">
                <Film className="w-5 h-5 text-cinema-gold" />
                <span className="font-medium text-cinema-text">{ticketInfo.movie_title}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-cinema-text-secondary" />
                <span className="text-cinema-text-secondary">{ticketInfo.hall_name} · {ticketInfo.row_label}排{ticketInfo.column_num}座</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-cinema-text-secondary" />
                <span className="text-cinema-text-secondary">
                  {new Date(ticketInfo.start_time).toLocaleString('zh-CN')}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-cinema-text-secondary">状态</span>
                {statusBadge(ticketInfo.status)}
              </div>
            </div>
          )}
        </div>

        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-cinema-text font-outfit mb-4">
            今日检票记录
          </h3>
          
          {checkinLog.length === 0 ? (
            <div className="text-center py-12 text-cinema-text-secondary">
              暂无检票记录
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {checkinLog.map((log) => (
                <div key={log.id} className="p-4 rounded-xl bg-white/5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-cinema-success/20 flex items-center justify-center flex-shrink-0">
                    <Check className="w-5 h-5 text-cinema-success" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-cinema-text truncate">{log.movie_title}</p>
                    <p className="text-sm text-cinema-text-secondary">
                      {log.hall_name} · {log.row_label}{log.column_num}座 · {log.user_name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-cinema-text-secondary">
                      {new Date(log.checked_in_at).toLocaleTimeString('zh-CN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
