import { Navigate, Outlet } from 'react-router-dom';
import { isDevAuthBypass } from '@/lib/devAuth';

/**
 * Temporary development-only route guard (Phase 1).
 * Real role-based auth/authorization is implemented in a later phase.
 * Set VITE_DEV_BYPASS_AUTH=true in local env and restart the dev server.
 */
export function ProtectedRoute({ role }: { role: 'citizen' | 'staff' | 'admin' }) {
  if (isDevAuthBypass()) return <Outlet />;
  return <Navigate to="/login" replace state={{ fromRole: role, reason: 'auth-required-phase1' }} />;
}
