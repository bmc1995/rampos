import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="status-page">
      <div className="status-card">
        <p className="status-code">404</p>
        <h1>Page not found</h1>
        <p className="muted">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link to="/dashboard" className="btn btn-primary">
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
