// Core RBAC domain types.

/** Roles a user can hold. Ordered loosely from most to least privileged. */
export type Role = 'admin' | 'manager' | 'user'

/**
 * Fine-grained permissions. Format is `<resource>:<action>`.
 * Components and route guards check permissions, not roles directly, so that
 * the role -> permission mapping can change without touching the UI.
 */
export type Permission =
  | 'dashboard:view'
  | 'arrivals:view'
  | 'dispatch:view'
  | 'dispatch:manage'
  | 'fueling:view'
  | 'fueling:manage'
  | 'ramp:view'
  | 'ramp:manage'
  | 'safety:view'
  | 'safety:manage'
  | 'analytics:view'
  | 'users:view'
  | 'users:manage'
  | 'settings:manage'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}
