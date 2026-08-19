import { NavLink, Outlet } from 'react-router-dom'
import '../features/admin/admin.css'

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `admin-tabs__link${isActive ? ' admin-tabs__link--active' : ''}`

export function AdminDashboardPage() {
  return (
    <div>
      <div className="admin-console__header">
        <h1>Manager console</h1>
        <nav className="admin-tabs" aria-label="Manager console sections">
          <NavLink to="/admin/activities" className={tabClass}>
            Manage activities
          </NavLink>
          <NavLink to="/admin/employees" className={tabClass}>
            Browse employees
          </NavLink>
          <NavLink to="/admin/completions" className={tabClass}>
            Recent completions
          </NavLink>
        </nav>
      </div>
      <Outlet />
    </div>
  )
}
