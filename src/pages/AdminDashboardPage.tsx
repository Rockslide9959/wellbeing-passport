import { Link } from 'react-router-dom'

export function AdminDashboardPage() {
  return (
    <main className="placeholder">
      <h1>Admin dashboard</h1>
      <p>Employee participation, notifications, and reports are on the way.</p>
      <p>
        <Link to="/admin/activities">Manage activities</Link>
      </p>
    </main>
  )
}
