import { MOCK_ACCOUNTS } from '../auth/mockUsers'
import { getPermissionsForRole, ROLE_LABELS } from '../auth/permissions'
import { Can } from '../components/Can'
import type { Role } from '../auth/types'

const ROLE_BADGE_CLASS: Record<Role, string> = {
  admin: 'badge badge-admin',
  manager: 'badge badge-manager',
  user: 'badge badge-user',
}

export function AdminDashboard() {
  const users = Object.values(MOCK_ACCOUNTS).map((account) => account.user)

  return (
    <div className="page">
      <header className="page-head">
        <h1>Admin Dashboard</h1>
        <p className="muted">
          Restricted to administrators (<code>users:manage</code>).
        </p>
      </header>

      <section className="card">
        <h2>User management</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Permissions</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td className="muted">{u.email}</td>
                <td>
                  <span className={ROLE_BADGE_CLASS[u.role]}>
                    {ROLE_LABELS[u.role]}
                  </span>
                </td>
                <td className="muted">{getPermissionsForRole(u.role).length}</td>
                <td className="row-actions">
                  <Can
                    permission="users:manage"
                    fallback={<span className="muted">—</span>}
                  >
                    <button type="button" className="btn btn-ghost btn-sm">
                      Edit
                    </button>
                  </Can>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Can permission="settings:manage">
        <section className="card">
          <h2>System settings</h2>
          <p className="muted">
            Only roles with <code>settings:manage</code> see this panel.
          </p>
          <div className="setting-row">
            <span>Maintenance mode</span>
            <button type="button" className="btn btn-ghost btn-sm">
              Toggle
            </button>
          </div>
          <div className="setting-row">
            <span>Allow new sign-ups</span>
            <button type="button" className="btn btn-ghost btn-sm">
              Toggle
            </button>
          </div>
        </section>
      </Can>
    </div>
  )
}
