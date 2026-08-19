import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { subscribeToEmployeeProfile } from '../../features/admin/employeesService'
import '../../features/events/events.css'
import { PassportCompleteBadge } from '../../features/passport/PassportCompleteBadge'
import { PassportProgressList } from '../../features/passport/PassportProgressList'
import {
  subscribeToActivePassport,
  subscribeToCompletedPassports,
  subscribeToCompletionHistory,
} from '../../features/passport/passportService'
import { PuzzlePassport } from '../../features/passport/PuzzlePassport'
import { formatDateTime } from '../../lib/formatDate'
import { TOTAL_PASSPORT_SPOTS } from '../../types/category'
import type { Completion, Passport } from '../../types/passport'
import type { UserProfile } from '../../types/user'

export function EmployeeDetailPage() {
  const { uid } = useParams<{ uid: string }>()
  const [profile, setProfile] = useState<UserProfile | null | undefined>(undefined)
  const [activePassport, setActivePassport] = useState<Passport | null | undefined>(undefined)
  const [completedPassports, setCompletedPassports] = useState<Passport[] | null>(null)
  const [completions, setCompletions] = useState<Completion[] | null>(null)

  useEffect(() => {
    if (!uid) return
    return subscribeToEmployeeProfile(uid, setProfile)
  }, [uid])

  useEffect(() => {
    if (!uid) return
    return subscribeToActivePassport(uid, setActivePassport)
  }, [uid])

  useEffect(() => {
    if (!uid) return
    return subscribeToCompletedPassports(uid, setCompletedPassports)
  }, [uid])

  useEffect(() => {
    if (!uid) return
    return subscribeToCompletionHistory(uid, setCompletions)
  }, [uid])

  if (profile === undefined) {
    return (
      <main className="page">
        <p>Loading…</p>
      </main>
    )
  }

  if (profile === null) {
    return (
      <main className="page">
        <h1>Employee not found</h1>
        <p>
          <Link to="/admin/employees">Back to employees</Link>
        </p>
      </main>
    )
  }

  return (
    <main className="page">
      <p>
        <Link to="/admin/employees">Back to employees</Link>
      </p>
      <h1>{profile.fullName}</h1>
      <p>Employee number {profile.employeeNumber}</p>

      <h2>Current passport</h2>
      {activePassport === undefined && <p>Loading…</p>}
      {activePassport === null && <p>This employee hasn't started a passport yet.</p>}
      {activePassport && (
        <>
          <p>
            Passport #{activePassport.passportNumber} — {activePassport.overallProgress} of {TOTAL_PASSPORT_SPOTS}{' '}
            spots filled
          </p>
          <PuzzlePassport categoryProgress={activePassport.categoryProgress} />
          <PassportProgressList categoryProgress={activePassport.categoryProgress} />
        </>
      )}

      <h2>Passport history</h2>
      {completedPassports === null && <p>Loading…</p>}
      {completedPassports !== null && completedPassports.length === 0 && (
        <p>No completed passports yet.</p>
      )}
      {completedPassports !== null && completedPassports.length > 0 && (
        <ul className="activity-list">
          {completedPassports.map((passport) => (
            <li key={passport.id} className="activity-card activity-card--passport-complete">
              <div className="activity-card__meta">
                <PassportCompleteBadge />
              </div>
              <h3>
                <Link to={`/passports/${passport.id}`}>Passport #{passport.passportNumber}</Link>
              </h3>
              {passport.completedAt && <p>Completed {formatDateTime(passport.completedAt.toDate())}</p>}
            </li>
          ))}
        </ul>
      )}

      <h2>Recent completions</h2>
      {completions === null && <p>Loading…</p>}
      {completions !== null && completions.length === 0 && <p>No activity completions yet.</p>}
      {completions !== null && completions.length > 0 && (
        <ul className="activity-list">
          {completions.slice(0, 10).map((completion) => (
            <li key={completion.id} className="activity-card">
              <div className="activity-card__meta">
                {!completion.countsTowardPassport && <span className="status-tag">Not counted</span>}
                {completion.correction && <span className="status-tag">Corrected</span>}
              </div>
              <h3>{completion.eventTitle}</h3>
              <p>Completed {formatDateTime(completion.completedAt.toDate())}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
