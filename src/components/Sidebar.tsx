import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Film,
  Calendar,
  Ticket,
  ShoppingCart,
  QrCode,
  BarChart3,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore, useUIStore } from '@/store';

const menuItems = [
  { path: '/', icon: LayoutDashboard, label: '仪表盘', roles: ['admin', 'staff'] },
  { path: '/movies', icon: Film, label: '影片管理', roles: ['admin'] },
  { path: '/sessions', icon: Calendar, label: '场次编排', roles: ['admin'] },
  { path: '/halls', icon: Settings, label: '影厅管理', roles: ['admin'] },
  { path: '/ticketing', icon: ShoppingCart, label: '售票中心', roles: ['admin', 'staff', 'customer'] },
  { path: '/orders', icon: Ticket, label: '订单管理', roles: ['admin', 'staff', 'customer'] },
  { path: '/checkin', icon: QrCode, label: '检票核销', roles: ['admin', 'staff'] },
  { path: '/statistics', icon: BarChart3, label: '票房统计', roles: ['admin'] },
  { path: '/members', icon: Users, label: '会员管理', roles: ['admin'] },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();

  const filteredMenuItems = menuItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity lg:hidden ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={toggleSidebar}
      />

      <aside
        className={`fixed top-0 left-0 h-full bg-cinema-bg-secondary border-r border-white/10 z-50 
          transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-0 lg:w-20'}`}
      >
        <div className={`h-full flex flex-col ${sidebarOpen ? '' : 'items-center lg:items-center'}`}>
          <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 w-full">
            <div className={`flex items-center gap-2 ${sidebarOpen ? '' : 'lg:hidden'}`}>
              <div className="w-8 h-8 rounded-lg bg-gold-gradient flex items-center justify-center">
                <Film className="w-5 h-5 text-cinema-bg" />
              </div>
              <span className={`font-outfit font-bold text-lg text-gradient-gold ${sidebarOpen ? '' : 'hidden lg:hidden'}`}>
                影院管理
              </span>
            </div>
            <button
              onClick={toggleSidebar}
              className="lg:hidden p-1 hover:bg-white/10 rounded"
            >
              <X className="w-5 h-5 text-cinema-text" />
            </button>
          </div>

          <nav className="flex-1 py-4 px-2 w-full overflow-y-auto">
            {filteredMenuItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-all
                    ${isActive 
                      ? 'bg-cinema-gold/15 text-cinema-gold border-l-2 border-cinema-gold' 
                      : 'text-cinema-text-secondary hover:bg-white/5 hover:text-cinema-text'
                    } ${sidebarOpen ? '' : 'lg:justify-center lg:px-2'}`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className={`${sidebarOpen ? '' : 'lg:hidden'}`}>{item.label}</span>
                  {isActive && sidebarOpen && (
                    <ChevronRight className="w-4 h-4 ml-auto" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-3 w-full">
            {sidebarOpen ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-2">
                  <div className="w-10 h-10 rounded-full bg-cinema-gold/20 flex items-center justify-center">
                    <span className="text-cinema-gold font-semibold">
                      {user?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-cinema-text font-medium truncate">{user?.name}</p>
                    <p className="text-xs text-cinema-text-secondary">
                      {user?.role === 'admin' ? '管理员' : user?.role === 'staff' ? '售票员' : '用户'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-cinema-text-secondary hover:bg-white/5 hover:text-cinema-error rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>退出登录</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogout}
                className="hidden lg:flex items-center justify-center w-full p-2 text-cinema-text-secondary hover:text-cinema-error transition-colors"
                title="退出登录"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
