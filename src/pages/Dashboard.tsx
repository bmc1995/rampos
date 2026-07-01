import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Can } from '../components/Can'
import { getPermissionsForRole, ROLE_LABELS } from '../auth/permissions'

const STATS = [
  { label: 'Active sessions', value: '1,284' },
  { label: 'Tasks due today', value: '12' },
  { label: 'Open tickets', value: '7' },
]

export function Dashboard() {
  const { user } = useAuth()
  if (!user) return null

  const permissions = getPermissionsForRole(user.role)

  return (
    <div className="page">
      <header className="page-head">
        <h1>Dashboard</h1>
        <p className="muted">
          Welcome back, {user.name}. You are signed in as{' '}
          <strong>{ROLE_LABELS[user.role]}</strong>.
        </p>
      </header>

      <section className="stat-grid">
        {STATS.map((stat) => (
          <div key={stat.label} className="card stat-card">
            <span className="stat-value">{stat.value}</span>
            <span className="stat-label">{stat.label}</span>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Your permissions</h2>
        <p className="muted">
          These are derived from your role via the central RBAC table.
        </p>
        <ul className="perm-list">
          {permissions.map((perm) => (
            <li key={perm}>
              <code>{perm}</code>
            </li>
          ))}
        </ul>
      </section>

      {/* RBAC-gated widgets — each only renders if the user has the permission. */}
      <Can permission="analytics:view">
        <section className="card">
          <h2>Analytics</h2>
          <p className="muted">
            Visible to managers and admins. See the{' '}
            <Link to="/analytics">analytics page</Link>.
          </p>
        </section>
      </Can>

      <Can permission="users:manage">
        <section className="card highlight">
          <h2>Admin tools</h2>
          <p className="muted">
            You have administrative access. Open the{' '}
            <Link to="/admin">Admin Dashboard</Link>.
          </p>
        </section>
      </Can>
    </div>
  )
}
