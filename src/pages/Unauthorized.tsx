import { Link } from 'react-router-dom'

export function Unauthorized() {
  return (
    <div className="status-page">
      <div className="status-card">
        <p className="status-code">403</p>
        <h1>Access denied</h1>
        <p className="muted">
          Your account doesn&apos;t have permission to view this page.
        </p>
        <Link to="/dashboard" className="btn btn-primary">
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
