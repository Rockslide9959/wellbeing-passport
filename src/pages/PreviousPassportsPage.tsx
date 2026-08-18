import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import { subscribeToCompletedPassports } from '../features/passport/passportService'
import { formatDateTime } from '../lib/formatDate'
import type { Passport } from '../types/passport'

export function PreviousPassportsPage() {
  const { user } = useAuth()
  const [passports, setPassports] = useState<Passport[] | null>(null)

  useEffect(() => {
    if (!user) return
    return subscribeToCompletedPassports(user.uid, setPassports)
  }, [user])

  return (
    <main className="page">
      <h1>Previous passports</h1>
      {passports === null && <p>Loading…</p>}
      {passports !== null && passports.length === 0 && <p>You haven't completed a full passport yet.</p>}
      {passports !== null && passports.length > 0 && (
        <ul className="activity-list">
          {passports.map((passport) => (
            <li key={passport.id} className="activity-card">
              <h3>
                <Link to={`/passports/${passport.id}`}>Passport #{passport.passportNumber}</Link>
              </h3>
              {passport.completedAt && <p>Completed {formatDateTime(passport.completedAt.toDate())}</p>}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
