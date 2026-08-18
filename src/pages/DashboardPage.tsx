import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'

export function DashboardPage() {
  const { profile } = useAuth()

  return (
    <main className="placeholder">
      <h1>Welcome{profile ? `, ${profile.fullName}` : ''}</h1>
      <p>
        You're logged in as {profile?.role === 'admin' ? 'an administrator' : 'an employee'}. Wellbeing
        activities, your passport, and more are on the way.
      </p>
      <p>
        <Link to="/profile">View profile</Link>
      </p>
    </main>
  )
}
