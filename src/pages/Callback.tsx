import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

/**
 * OIDC redirect landing page. Completes the authorization-code exchange, then
 * navigates to wherever the user was originally headed.
 */
export function Callback() {
  const { completeOidcLogin } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  // The authorization code is single-use; guard against StrictMode's
  // double-invoke of effects in development so we only exchange it once.
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    completeOidcLogin()
      .then((returnTo) => navigate(returnTo, { replace: true }))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Sign-in failed.')
      })
  }, [completeOidcLogin, navigate])

  return (
    <div className="status-page">
      <div className="status-card">
        {error ? (
          <>
            <h1>Sign-in failed</h1>
            <p className="muted">{error}</p>
            <Link to="/login" className="btn btn-primary">
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            <h1>Signing you in…</h1>
            <p className="muted">Completing secure sign-in.</p>
          </>
        )}
      </div>
    </div>
  )
}
