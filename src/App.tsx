import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuthStore } from '@/store';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Movies from '@/pages/Movies';
import Sessions from '@/pages/Sessions';
import Halls from '@/pages/Halls';
import Ticketing from '@/pages/Ticketing';
import Orders from '@/pages/Orders';
import Checkin from '@/pages/Checkin';
import Statistics from '@/pages/Statistics';
import Members from '@/pages/Members';

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/movies" element={
        <ProtectedRoute roles={['admin']}>
          <Movies />
        </ProtectedRoute>
      } />
      
      <Route path="/sessions" element={
        <ProtectedRoute roles={['admin']}>
          <Sessions />
        </ProtectedRoute>
      } />
      
      <Route path="/halls" element={
        <ProtectedRoute roles={['admin']}>
          <Halls />
        </ProtectedRoute>
      } />
      
      <Route path="/ticketing" element={
        <ProtectedRoute roles={['admin', 'staff', 'customer']}>
          <Ticketing />
        </ProtectedRoute>
      } />
      
      <Route path="/orders" element={
        <ProtectedRoute roles={['admin', 'staff', 'customer']}>
          <Orders />
        </ProtectedRoute>
      } />
      
      <Route path="/checkin" element={
        <ProtectedRoute roles={['admin', 'staff']}>
          <Checkin />
        </ProtectedRoute>
      } />
      
      <Route path="/statistics" element={
        <ProtectedRoute roles={['admin']}>
          <Statistics />
        </ProtectedRoute>
      } />
      
      <Route path="/members" element={
        <ProtectedRoute roles={['admin']}>
          <Members />
        </ProtectedRoute>
      } />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
