import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Toast from './Toast';
import { useUIStore } from '@/store';

interface LayoutProps {
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  children?: React.ReactNode;
}

export default function Layout({ title, subtitle, headerActions, children }: LayoutProps) {
  const { sidebarOpen } = useUIStore();

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div
        className={`transition-all duration-300 ${
          sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'
        }`}
      >
        <Header title={title} subtitle={subtitle}>
          {headerActions}
        </Header>
        <main className="p-4 lg:p-6">
          {children || <Outlet />}
        </main>
      </div>
      <Toast />
    </div>
  );
}
