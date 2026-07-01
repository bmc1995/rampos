import { createContext } from 'react'
import type { Permission, Role, User } from './types'

export interface AuthContextValue {
  /** The signed-in user, or null when logged out. */
  user: User | null
  /** True once the initial session-restore from storage has completed. */
  isReady: boolean
  isAuthenticated: boolean
  /** Whether OIDC/OAuth SSO is configured (VITE_OIDC_* env present). */
  isOidcEnabled: boolean
  /** Mock credential login. Returns the user on success, null when invalid. */
  login: (email: string, password: string) => User | null
  /** Start the OIDC redirect flow. Navigates away; `returnTo` is the post-login path. */
  loginWithOidc: (returnTo?: string) => void
  /** Finish the OIDC flow on the callback route. Returns where to navigate next. */
  completeOidcLogin: () => Promise<string>
  logout: () => void
  hasRole: (role: Role) => boolean
  hasPermission: (permission: Permission) => boolean
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
