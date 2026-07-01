// OIDC/OAuth2 configuration, read from Vite env vars (VITE_OIDC_*).
//
// SSO is *optional*: when no issuer/client id is configured the app falls back
// to the mock email/password login. See `.env.example` for the variables.

export interface OidcConfig {
  issuer: string
  clientId: string
  redirectUri: string
  postLogoutRedirectUri: string
  scope: string
  /** Name of the ID-token claim that holds the user's role(s). */
  rolesClaim: string
}

const env = import.meta.env
const origin = window.location.origin

export const OIDC_CONFIG: OidcConfig = {
  // Trailing slash trimmed so discovery URLs concatenate cleanly.
  issuer: (env.VITE_OIDC_ISSUER ?? '').replace(/\/+$/, ''),
  clientId: env.VITE_OIDC_CLIENT_ID ?? '',
  redirectUri: env.VITE_OIDC_REDIRECT_URI ?? `${origin}/callback`,
  postLogoutRedirectUri:
    env.VITE_OIDC_POST_LOGOUT_REDIRECT_URI ?? `${origin}/login`,
  scope: env.VITE_OIDC_SCOPE ?? 'openid profile email',
  rolesClaim: env.VITE_OIDC_ROLES_CLAIM ?? 'roles',
}

/** SSO is available only when both an issuer and a client id are configured. */
export function isOidcConfigured(): boolean {
  return Boolean(OIDC_CONFIG.issuer && OIDC_CONFIG.clientId)
}
