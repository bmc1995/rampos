import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { DEMO_LOGINS } from '../auth/mockUsers'
import { ROLE_LABELS } from '../auth/permissions'

interface LocationState {
  from?: { pathname: string }
}

export function Login() {
  const { login, loginWithOidc, isOidcEnabled } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  // Where to send the user after a successful login.
  const redirectTo =
    (location.state as LocationState | null)?.from?.pathname ?? '/dashboard'

  function submit(emailValue: string, passwordValue: string) {
    const user = login(emailValue, passwordValue)
    if (!user) {
      setError('Invalid email or password.')
      return
    }
    setError('')
    navigate(redirectTo, { replace: true })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    submit(email, password)
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Sign in</h1>
        <p className="auth-subtitle">BMC React Starter — RBAC demo</p>

        {isOidcEnabled && (
          <>
            <button
              type="button"
              className="btn btn-primary sso-btn"
              onClick={() => loginWithOidc(redirectTo)}
            >
              Sign in with SSO
            </button>
            <div className="auth-divider">
              <span>or use a demo account</span>
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              autoComplete="username"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="btn btn-primary">
            Sign in
          </button>
        </form>

        <div className="demo-logins">
          <p className="demo-title">Quick demo logins</p>
          {DEMO_LOGINS.map((demo) => (
            <button
              key={demo.email}
              type="button"
              className="btn btn-ghost demo-btn"
              onClick={() => submit(demo.email, demo.password)}
            >
              Sign in as {ROLE_LABELS[demo.role]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
