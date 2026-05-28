import { useEffect } from 'react';
import { CheckCircle, XCircle, Info } from 'lucide-react';
import { useUIStore } from '@/store';

export default function Toast() {
  const { toast, hideToast } = useUIStore();

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(hideToast, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast, hideToast]);

  if (!toast) return null;

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-cinema-success" />,
    error: <XCircle className="w-5 h-5 text-cinema-error" />,
    info: <Info className="w-5 h-5 text-blue-400" />,
  };

  return (
    <div className="fixed top-20 right-4 z-50 animate-pulse-glow">
      <div className="glass-card px-4 py-3 flex items-center gap-3 min-w-[280px]">
        {icons[toast.type]}
        <span className="text-cinema-text">{toast.message}</span>
      </div>
    </div>
  );
}
