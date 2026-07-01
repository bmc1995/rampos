// Hand-rolled OpenID Connect / OAuth2 Authorization Code + PKCE flow for a SPA
// public client (no client secret). Talks to any spec-compliant IdP via
// `.well-known/openid-configuration` discovery.
//
// Flow:
//   beginLogin()    -> redirect to the IdP authorize endpoint
//   (IdP redirects back to /callback)
//   completeLogin() -> exchange the code for tokens, map claims -> app User
//   logout()        -> clear local tokens, redirect to the IdP end-session

import { OIDC_CONFIG } from './oidcConfig'
import { codeChallengeS256, randomUrlSafe } from './pkce'
import { decodeJwtPayload } from './jwt'
import type { Role, User } from './types'

/** Subset of the OIDC discovery document we rely on. */
interface ProviderMetadata {
  authorization_endpoint: string
  token_endpoint: string
  end_session_endpoint?: string
}

interface TokenResponse {
  access_token: string
  id_token: string
  token_type: string
  expires_in?: number
}

/** Standard claims we read, plus an index signature for the configurable ones. */
interface IdTokenClaims {
  sub: string
  name?: string
  preferred_username?: string
  email?: string
  nonce?: string
  [claim: string]: unknown
}

/** Per-login values persisted across the redirect to the IdP and back. */
interface OidcTransaction {
  state: string
  nonce: string
  codeVerifier: string
  returnTo: string
}

const TX_KEY = 'bmc.oidc.tx'
const SESSION_KEY = 'bmc.auth.oidc'

// App roles, most-privileged first, so claim mapping prefers the strongest.
const APP_ROLES: Role[] = ['admin', 'manager', 'user']

let metadataCache: ProviderMetadata | null = null

/** Fetch (and cache) the IdP's discovery document. */
async function discover(): Promise<ProviderMetadata> {
  if (metadataCache) return metadataCache
  const res = await fetch(`${OIDC_CONFIG.issuer}/.well-known/openid-configuration`)
  if (!res.ok) {
    throw new Error(`OIDC discovery failed (${res.status})`)
  }
  metadataCache = (await res.json()) as ProviderMetadata
  return metadataCache
}

/**
 * Map the IdP's roles claim onto the app's Role union. Picks the highest-
 * privilege app role present in the claim, defaulting to 'user'.
 *
 * Customize this if your IdP uses different role names (e.g. map an
 * "Administrators" group onto 'admin').
 */
export function mapClaimToRole(claimValue: unknown): Role {
  const values = Array.isArray(claimValue)
    ? claimValue.map(String)
    : typeof claimValue === 'string'
      ? claimValue.split(/[\s,]+/)
      : []
  const normalized = values.map((value) => value.toLowerCase())
  return APP_ROLES.find((role) => normalized.includes(role)) ?? 'user'
}

function claimsToUser(claims: IdTokenClaims): User {
  return {
    id: claims.sub,
    name: claims.name ?? claims.preferred_username ?? claims.email ?? claims.sub,
    email: claims.email ?? '',
    role: mapClaimToRole(claims[OIDC_CONFIG.rolesClaim]),
  }
}

/** Begin the redirect flow. `returnTo` is where the user lands after sign-in. */
export async function beginLogin(returnTo = '/dashboard'): Promise<void> {
  const meta = await discover()
  const state = randomUrlSafe()
  const nonce = randomUrlSafe()
  const codeVerifier = randomUrlSafe(64)
  const codeChallenge = await codeChallengeS256(codeVerifier)

  const tx: OidcTransaction = {
    state,
    nonce,
    codeVerifier,
    // Guard against open-redirects: only keep in-app paths.
    returnTo: returnTo.startsWith('/') ? returnTo : '/dashboard',
  }
  sessionStorage.setItem(TX_KEY, JSON.stringify(tx))

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: OIDC_CONFIG.clientId,
    redirect_uri: OIDC_CONFIG.redirectUri,
    scope: OIDC_CONFIG.scope,
    state,
    nonce,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  })

  window.location.assign(`${meta.authorization_endpoint}?${params}`)
}

/**
 * Complete the flow on the callback route: validate state, exchange the code
 * for tokens, verify the nonce, and map claims to a User. Returns the user plus
 * the original `returnTo` so the caller can navigate there.
 */
export async function completeLogin(): Promise<{ user: User; returnTo: string }> {
  const params = new URLSearchParams(window.location.search)

  const errorCode = params.get('error')
  if (errorCode) {
    throw new Error(params.get('error_description') ?? errorCode)
  }

  const raw = sessionStorage.getItem(TX_KEY)
  if (!raw) {
    throw new Error('Missing OIDC login state — please start sign-in again.')
  }
  sessionStorage.removeItem(TX_KEY)
  const tx = JSON.parse(raw) as OidcTransaction

  const code = params.get('code')
  if (!code) throw new Error('Authorization code missing from callback.')
  if (params.get('state') !== tx.state) throw new Error('OIDC state mismatch.')

  const meta = await discover()
  const res = await fetch(meta.token_endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: OIDC_CONFIG.redirectUri,
      client_id: OIDC_CONFIG.clientId,
      code_verifier: tx.codeVerifier,
    }),
  })
  if (!res.ok) {
    throw new Error(`Token exchange failed (${res.status})`)
  }

  const tokens = (await res.json()) as TokenResponse
  const claims = decodeJwtPayload<IdTokenClaims>(tokens.id_token)
  if (claims.nonce && claims.nonce !== tx.nonce) {
    throw new Error('OIDC nonce mismatch.')
  }

  // Keep the id_token so logout can pass it as id_token_hint. localStorage is
  // the usual SPA tradeoff here (convenient, but readable by XSS) — move token
  // handling to an HttpOnly-cookie backend if your threat model needs it.
  localStorage.setItem(SESSION_KEY, JSON.stringify({ idToken: tokens.id_token }))

  return { user: claimsToUser(claims), returnTo: tx.returnTo }
}

/** Whether the current session was established via OIDC. */
export function hasOidcSession(): boolean {
  return localStorage.getItem(SESSION_KEY) !== null
}

function readIdToken(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as { idToken: string }).idToken : null
  } catch {
    return null
  }
}

/**
 * Clear local OIDC tokens and redirect to the IdP's end-session endpoint (RP-
 * initiated logout). Falls back to a local redirect if discovery fails or the
 * IdP advertises no end-session endpoint.
 */
export async function logout(): Promise<void> {
  const idToken = readIdToken()
  localStorage.removeItem(SESSION_KEY)

  try {
    const meta = await discover()
    if (meta.end_session_endpoint) {
      const params = new URLSearchParams({
        post_logout_redirect_uri: OIDC_CONFIG.postLogoutRedirectUri,
      })
      if (idToken) params.set('id_token_hint', idToken)
      window.location.assign(`${meta.end_session_endpoint}?${params}`)
      return
    }
  } catch {
    // Fall through to a local-only logout below.
  }

  window.location.assign(OIDC_CONFIG.postLogoutRedirectUri)
}
