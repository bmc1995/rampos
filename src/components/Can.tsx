import type { ReactNode } from 'react'
import { useAuth } from '../auth/useAuth'
import type { Permission, Role } from '../auth/types'

interface CanProps {
  /** Show children if the user has this permission. */
  permission?: Permission
  /** Show children if the user has any one of these roles. */
  roles?: Role[]
  children: ReactNode
  /** Optional fallback rendered when the check fails. */
  fallback?: ReactNode
}

/**
 * Component-level RBAC gate. Renders `children` only when the current user
 * satisfies the given permission and/or role check; otherwise renders
 * `fallback` (nothing by default).
 *
 *   <Can permission="users:manage"><DeleteButton /></Can>
 *   <Can roles={['admin', 'manager']}>...</Can>
 */
export function Can({ permission, roles, children, fallback = null }: CanProps) {
  const { user, hasPermission } = useAuth()

  const permOk = permission ? hasPermission(permission) : true
  const roleOk = roles ? !!user && roles.includes(user.role) : true

  return <>{permOk && roleOk ? children : fallback}</>
}
