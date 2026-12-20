import { Navigate, Outlet } from 'react-router-dom';

/**
 * Temporary development-only route guard (Phase 1).
 * Real role-based auth/authorization is implemented in a later phase.
 * Set VITE_DEV_BYPASS_AUTH=true in local env to preview dashboards.
 */
export function ProtectedRoute({ role }: { role: 'citizen' | 'staff' | 'admin' }) {
  const bypass = import.meta.env.VITE_DEV_BYPASS_AUTH === 'true';
  if (bypass) return <Outlet />;
  return <Navigate to="/login" replace state={{ fromRole: role, reason: 'auth-required-phase1' }} />;
}
