import { Menu } from 'lucide-react';
import { useUIStore } from '@/store';

interface HeaderProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}

export default function Header({ title, subtitle, children }: HeaderProps) {
  const { toggleSidebar } = useUIStore();

  return (
    <header className="bg-cinema-bg-secondary/50 backdrop-blur-sm border-b border-white/10 sticky top-0 z-30">
      <div className="h-16 px-4 lg:px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <Menu className="w-5 h-5 text-cinema-text" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-cinema-text font-outfit">{title}</h1>
            {subtitle && (
              <p className="text-sm text-cinema-text-secondary hidden sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {children}
        </div>
      </div>
    </header>
  );
}
