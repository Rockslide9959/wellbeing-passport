import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'

export function DashboardPage() {
  const { profile } = useAuth()

  return (
    <main className="page">
      <h1>Welcome{profile ? `, ${profile.fullName}` : ''}</h1>
      <p>You're logged in as {profile?.role === 'admin' ? 'an administrator' : 'an employee'}.</p>
      <p>
        <Link to="/passports">Previous passports</Link>
      </p>
    </main>
  )
}
