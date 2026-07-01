/**
 * Decode a JWT's payload WITHOUT verifying its signature.
 *
 * This is safe in the flow we use it: the ID token is fetched directly from the
 * IdP's token endpoint over TLS during the authorization-code exchange, so it
 * is not attacker-controlled. If you ever start accepting tokens from a less
 * trusted source, verify the signature against the issuer's JWKS first —
 * ideally on a backend, not in the browser.
 */
export function decodeJwtPayload<T = Record<string, unknown>>(token: string): T {
  const segments = token.split('.')
  if (segments.length !== 3) {
    throw new Error('Malformed JWT')
  }

  const base64 = segments[1].replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')

  // atob yields a binary string; re-decode it as UTF-8 to preserve non-ASCII.
  const json = decodeURIComponent(
    atob(padded)
      .split('')
      .map((char) => '%' + char.charCodeAt(0).toString(16).padStart(2, '0'))
      .join(''),
  )

  return JSON.parse(json) as T
}
