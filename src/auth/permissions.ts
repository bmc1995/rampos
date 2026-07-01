import type { Permission, Role } from './types'

/**
 * The single source of truth mapping each role to the permissions it grants.
 * Edit this table to change what a role can do across the whole app.
 */
const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: [
    'dashboard:view',
    'arrivals:view',
    'analytics:view',
    'users:view',
    'users:manage',
    'settings:manage',
  ],
  manager: ['dashboard:view', 'arrivals:view', 'analytics:view', 'users:view'],
  // The arrival board is the ramp crew's command center, so line-level users
  // (LSTs) get it too.
  user: ['dashboard:view', 'arrivals:view'],
}

/** All permissions granted to a role. */
export function getPermissionsForRole(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] ?? []
}

/** Whether a role grants a specific permission. */
export function roleHasPermission(role: Role, permission: Permission): boolean {
  return getPermissionsForRole(role).includes(permission)
}

/** Human-friendly labels for displaying roles in the UI. */
export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  manager: 'Manager',
  user: 'User',
}
