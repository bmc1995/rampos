import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import type { Permission, Role } from '../auth/types'

interface ProtectedRouteProps {
  /** Require any one of these roles. Omit to allow any authenticated user. */
  roles?: Role[]
  /** Require all of these permissions. Omit to skip permission checks. */
  permissions?: Permission[]
}

/**
 * Route guard for use as a layout/wrapper route. It checks, in order:
 *   1. session is restored (renders nothing briefly while loading)
 *   2. user is authenticated -> else redirect to /login
 *   3. user satisfies role/permission requirements -> else /unauthorized
 *
 * Renders the matched child route via <Outlet/> when all checks pass.
 */
export function ProtectedRoute({ roles, permissions }: ProtectedRouteProps) {
  const { isReady, isAuthenticated, user, hasPermission } = useAuth()
  const location = useLocation()

  // Wait for the persisted session to load before deciding anything.
  if (!isReady) return null

  if (!isAuthenticated || !user) {
    // Remember where the user was headed so we can return them after login.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  const roleOk = !roles || roles.includes(user.role)
  const permsOk =
    !permissions || permissions.every((perm) => hasPermission(perm))

  if (!roleOk || !permsOk) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}
