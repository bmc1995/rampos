import { useCallback, useMemo, useState } from 'react'
import { AuthContext, type AuthContextValue } from './AuthContext'
import { authenticate } from './mockUsers'
import { isOidcConfigured } from './oidcConfig'
import {
  beginLogin as oidcBeginLogin,
  completeLogin as oidcCompleteLogin,
  hasOidcSession,
  logout as oidcLogout,
} from './oidcClient'
import { roleHasPermission } from './permissions'
import type { Permission, Role, User } from './types'

const STORAGE_KEY = 'bmc.auth.user'

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    // Corrupted/unavailable storage — treat as logged out.
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Restore any persisted session synchronously on first render. `isReady`
  // stays in the context so this can be swapped for an async backend later
  // (e.g. validating a token) without changing consumers.
  const [user, setUser] = useState<User | null>(() => readStoredUser())
  const isReady = true

  const persist = useCallback((found: User) => {
    setUser(found)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(found))
  }, [])

  const login = useCallback(
    (email: string, password: string): User | null => {
      const found = authenticate(email, password)
      if (found) persist(found)
      return found
    },
    [persist],
  )

  // Kicks off a full-page redirect to the IdP; resolves only by navigating away.
  const loginWithOidc = useCallback((returnTo?: string) => {
    void oidcBeginLogin(returnTo)
  }, [])

  // Called from the /callback route once the IdP redirects back.
  const completeOidcLogin = useCallback(async (): Promise<string> => {
    const { user: found, returnTo } = await oidcCompleteLogin()
    persist(found)
    return returnTo
  }, [persist])

  const logout = useCallback(() => {
    const wasOidc = hasOidcSession()
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
    // For OIDC sessions, end the IdP session too (redirects the page away).
    if (wasOidc) void oidcLogout()
  }, [])

  const hasRole = useCallback(
    (role: Role) => user?.role === role,
    [user],
  )

  const hasPermission = useCallback(
    (permission: Permission) =>
      user ? roleHasPermission(user.role, permission) : false,
    [user],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isReady,
      isAuthenticated: user !== null,
      isOidcEnabled: isOidcConfigured(),
      login,
      loginWithOidc,
      completeOidcLogin,
      logout,
      hasRole,
      hasPermission,
    }),
    [
      user,
      isReady,
      login,
      loginWithOidc,
      completeOidcLogin,
      logout,
      hasRole,
      hasPermission,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
