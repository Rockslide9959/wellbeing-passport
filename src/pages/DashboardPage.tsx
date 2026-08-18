import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'

export function DashboardPage() {
  const { profile } = useAuth()

  return (
    <main className="placeholder">
      <h1>Welcome{profile ? `, ${profile.fullName}` : ''}</h1>
      <p>You're logged in as {profile?.role === 'admin' ? 'an administrator' : 'an employee'}.</p>
      <p>
        <Link to="/activities">Browse wellbeing activities</Link>
      </p>
      <p>
        <Link to="/passport">View your passport</Link>
      </p>
      <p>
        <Link to="/passports">Previous passports</Link>
      </p>
      <p>
        <Link to="/history">Completion history</Link>
      </p>
      <p>
        <Link to="/profile">View profile</Link>
      </p>
      {profile?.role === 'admin' && (
        <p>
          <Link to="/admin">Go to admin dashboard</Link>
        </p>
      )}
    </main>
  )
}
