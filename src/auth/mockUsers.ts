import type { Role, User } from './types'

/**
 * Stand-in for a real user/auth backend. Each entry pairs a login credential
 * with the user record returned on success. Swap this file out for real API
 * calls in `AuthContext` when wiring up a backend.
 */
interface MockAccount {
  password: string
  user: User
}

export const MOCK_ACCOUNTS: Record<string, MockAccount> = {
  'admin@example.com': {
    password: 'admin',
    user: {
      id: 'u_admin',
      name: 'Ada Admin',
      email: 'admin@example.com',
      role: 'admin',
    },
  },
  'manager@example.com': {
    password: 'manager',
    user: {
      id: 'u_manager',
      name: 'Max Manager',
      email: 'manager@example.com',
      role: 'manager',
    },
  },
  'user@example.com': {
    password: 'user',
    user: {
      id: 'u_user',
      name: 'Uma User',
      email: 'user@example.com',
      role: 'user',
    },
  },
}

/** Validate credentials against the mock account list. */
export function authenticate(email: string, password: string): User | null {
  const account = MOCK_ACCOUNTS[email.trim().toLowerCase()]
  if (account && account.password === password) {
    return account.user
  }
  return null
}

/** Convenience list for the demo "quick login" buttons on the login screen. */
export const DEMO_LOGINS: { email: string; password: string; role: Role }[] = [
  { email: 'admin@example.com', password: 'admin', role: 'admin' },
  { email: 'manager@example.com', password: 'manager', role: 'manager' },
  { email: 'user@example.com', password: 'user', role: 'user' },
]
