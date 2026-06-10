import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/stores/useAuth';

/** Gate routes behind auth (and optionally a set of roles). */
export function ProtectedRoute({ children, roles }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'idle' || status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center text-text-tertiary">…</div>
    );
  }
  if (status !== 'authenticated') {
    return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/app" replace />;
  }
  return children;
}
