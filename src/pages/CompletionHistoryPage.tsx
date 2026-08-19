import { useEffect, useState } from 'react'
import { useAuth } from '../features/auth/useAuth'
import { CategoryBadge } from '../features/categories/CategoryBadge'
import '../features/events/events.css'
import { subscribeToCompletionHistory } from '../features/passport/passportService'
import { formatDateTime } from '../lib/formatDate'
import type { Completion } from '../types/passport'

export function CompletionHistoryPage() {
  const { user } = useAuth()
  const [completions, setCompletions] = useState<Completion[] | null>(null)

  useEffect(() => {
    if (!user) return
    return subscribeToCompletionHistory(user.uid, setCompletions)
  }, [user])

  return (
    <main className="page">
      <h1>Completion history</h1>
      <p>Your full record of every activity you've completed, newest first — it stays here even after an activity expires.</p>
      {completions === null && <p>Loading…</p>}
      {completions !== null && completions.length === 0 && <p>You haven't completed any activities yet.</p>}
      {completions !== null && completions.length > 0 && (
        <ul className="activity-list">
          {completions.map((completion) => (
            <li key={completion.id} className="activity-card">
              <div className="activity-card__meta">
                <CategoryBadge categoryId={completion.category} />
                {!completion.countsTowardPassport && <span className="status-tag">Not counted</span>}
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
