import type { Permission, Role } from './types'

/**
 * The single source of truth mapping each role to the permissions it grants.
 * Edit this table to change what a role can do across the whole app.
 */
const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: [
    'dashboard:view',
    'arrivals:view',
    'dispatch:view',
    'dispatch:manage',
    'fueling:view',
    'fueling:manage',
    'ramp:view',
    'ramp:manage',
    'safety:view',
    'safety:manage',
    'analytics:view',
    'users:view',
    'users:manage',
    'settings:manage',
  ],
  manager: [
    'dashboard:view',
    'arrivals:view',
    'dispatch:view',
    // Supervisors dispatch work: assign crew and raise service requests.
    'dispatch:manage',
    'fueling:view',
    // Supervisors own QC sign-off, incident reports, and inventory oversight.
    'fueling:manage',
    'ramp:view',
    // Supervisors reposition aircraft, assign wingwalkers, and own the
    // shift-handoff snapshot (generate + acknowledge).
    'ramp:manage',
    'safety:view',
    // Supervisors sign off on incidents and release out-of-service lockouts.
    'safety:manage',
    'analytics:view',
    'users:view',
  ],
  // LSTs live on the arrival board and the dispatch queue — they view and work
  // tasks (accept/start/complete) but can't assign others or raise requests.
  // They perform the fueling workflow (fueling:view) but not QC/inventory
  // management, which is a supervisor responsibility (fueling:manage).
  // On the ramp they read the map and execute tows (ramp:view) but can't
  // reposition aircraft or run the shift handoff (ramp:manage).
  // On safety they document pre-existing damage, report incidents, and run
  // pre-shift equipment inspections (safety:view) but can't sign off incidents
  // or release out-of-service lockouts (safety:manage).
  user: [
    'dashboard:view',
    'arrivals:view',
    'dispatch:view',
    'fueling:view',
    'ramp:view',
    'safety:view',
  ],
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
