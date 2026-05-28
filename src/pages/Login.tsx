import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Film, Eye, EyeOff, User, Lock } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore, useUIStore } from '@/store';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { showToast } = useUIStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      showToast('请输入用户名和密码', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.auth.login(username, password);
      if (res.success && res.data) {
        login(res.data as any);
        showToast('登录成功', 'success');
        navigate('/');
      } else {
        showToast(res.error || '登录失败', 'error');
      }
    } catch (error) {
      showToast('网络错误，请重试', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cinema-gradient flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cinema-gold/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative w-full max-w-md">
        <div className="glass-card p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gold-gradient mb-4 shadow-gold">
              <Film className="w-8 h-8 text-cinema-bg" />
            </div>
            <h1 className="text-2xl font-bold text-cinema-text font-outfit mb-2">
              影院一体化管理平台
            </h1>
            <p className="text-cinema-text-secondary">
              请登录您的账户
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-cinema-text-secondary mb-2">
                用户名
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cinema-text-secondary" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="输入用户名"
                  className="input-field w-full pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-cinema-text-secondary mb-2">
                密码
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cinema-text-secondary" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="输入密码"
                  className="input-field w-full pl-10 pr-10"
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cinema-text-secondary hover:text-cinema-text transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? '登录中...' : '登 录'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-sm text-cinema-text-secondary text-center mb-3">
              演示账号
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-white/5 rounded-lg p-2 text-center">
                <p className="text-cinema-gold font-medium">管理员</p>
                <p className="text-cinema-text-secondary">admin / admin123</p>
              </div>
              <div className="bg-white/5 rounded-lg p-2 text-center">
                <p className="text-cinema-gold font-medium">售票员</p>
                <p className="text-cinema-text-secondary">staff / staff123</p>
              </div>
              <div className="bg-white/5 rounded-lg p-2 text-center">
                <p className="text-cinema-gold font-medium">用户</p>
                <p className="text-cinema-text-secondary">user / user123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
