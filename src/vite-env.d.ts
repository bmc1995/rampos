/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Base URL of the separate backend API project (flights, customers, weather).
   * Unset until that project exists — the arrivals client falls back to
   * placeholder data. See `src/arrivals/arrivalsClient.ts`.
   */
  readonly VITE_API_BASE_URL?: string
  /** OIDC issuer URL (e.g. https://tenant.auth0.com). Setting this enables SSO. */
  readonly VITE_OIDC_ISSUER?: string
  /** Public OAuth2/OIDC client id. Required alongside the issuer to enable SSO. */
  readonly VITE_OIDC_CLIENT_ID?: string
  /** Redirect URI registered with the IdP. Defaults to `<origin>/callback`. */
  readonly VITE_OIDC_REDIRECT_URI?: string
  /** Post-logout redirect URI. Defaults to `<origin>/login`. */
  readonly VITE_OIDC_POST_LOGOUT_REDIRECT_URI?: string
  /** Space-separated scopes. Defaults to `openid profile email`. */
  readonly VITE_OIDC_SCOPE?: string
  /** ID-token claim that carries the user's roles. Defaults to `roles`. */
  readonly VITE_OIDC_ROLES_CLAIM?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
