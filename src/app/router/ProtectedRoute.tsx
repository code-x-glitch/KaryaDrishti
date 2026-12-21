import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthProvider';
import { isDevAuthBypass } from '@/lib/devAuth';
import type { AppRole } from '@/types';

export function ProtectedRoute({ role }: { role: AppRole }) {
  const { configured, loading, user, profile } = useAuth();
  const location = useLocation();

  // Preserve local dashboard preview only in development.
  if (isDevAuthBypass()) return <Outlet />;

  if (!configured) {
    return <Navigate to="/login" replace state={{ from: location.pathname, reason: 'supabase-not-configured' }} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] text-[var(--color-text)] px-6">
        <div className="flex items-center gap-3 text-[14px] text-[var(--color-text-muted)]">
          <span className="h-4 w-4 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-action)] animate-spin" aria-hidden="true" />
          Loading account…
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname, reason: 'auth-required' }} />;
  }

  if (!profile) {
    return <Navigate to="/login" replace state={{ from: location.pathname, reason: 'profile-missing' }} />;
  }

  if (profile.account_status === 'suspended') {
    return <Navigate to="/login" replace state={{ from: location.pathname, reason: 'suspended' }} />;
  }

  if (profile.role !== role) {
    const target = profile.role === 'admin' ? '/admin/dashboard' : profile.role === 'staff' ? '/staff/dashboard' : '/citizen/dashboard';
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
