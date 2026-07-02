import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { ROLE_LABELS } from '../auth/permissions'
import type { Permission } from '../auth/types'

interface NavItem {
  to: string
  label: string
  /** Only show this link when the user holds the permission (if set). */
  permission?: Permission
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', permission: 'dashboard:view' },
  { to: '/arrivals', label: 'Arrival Board', permission: 'arrivals:view' },
  { to: '/dispatch', label: 'Task Dispatch', permission: 'dispatch:view' },
  { to: '/fueling', label: 'Fueling', permission: 'fueling:view' },
  { to: '/ramp', label: 'Ramp', permission: 'ramp:view' },
  { to: '/safety', label: 'Safety', permission: 'safety:view' },
  { to: '/analytics', label: 'Analytics', permission: 'analytics:view' },
  { to: '/admin', label: 'Admin', permission: 'users:manage' },
]

/** Authenticated app shell: sidebar nav + top bar + routed content. */
export function Layout() {
  const { user, logout, hasPermission } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.permission || hasPermission(item.permission),
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">BMC&nbsp;Starter</div>
        <nav className="nav">
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-spacer" />
          {user && (
            <div className="user-box">
              <div className="user-meta">
                <span className="user-name">{user.name}</span>
                <span className="user-role">{ROLE_LABELS[user.role]}</span>
              </div>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                Sign out
              </button>
            </div>
          )}
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
