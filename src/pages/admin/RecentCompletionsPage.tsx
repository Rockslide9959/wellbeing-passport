import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CategoryBadge } from '../../features/categories/CategoryBadge'
import '../../features/events/events.css'
import '../../features/admin/admin.css'
import { subscribeToNotifications } from '../../features/notifications/notificationsService'
import { PassportCompleteBadge } from '../../features/passport/PassportCompleteBadge'
import { subscribeToAllCompletions } from '../../features/passport/passportService'
import { formatDateTime } from '../../lib/formatDate'
import type { PassportCompletedNotification } from '../../types/notification'
import type { Completion } from '../../types/passport'

type FeedFilter = 'all' | 'activity' | 'passport'

type FeedItem =
  | { kind: 'activity'; key: string; millis: number; completion: Completion }
  | { kind: 'passport'; key: string; millis: number; notification: PassportCompletedNotification }

const FEED_LIMIT = 300

export function RecentCompletionsPage() {
  const [completions, setCompletions] = useState<Completion[] | null>(null)
  const [notifications, setNotifications] = useState<PassportCompletedNotification[] | null>(null)
  const [filter, setFilter] = useState<FeedFilter>('all')

  useEffect(() => subscribeToAllCompletions(setCompletions, FEED_LIMIT), [])
  useEffect(() => subscribeToNotifications(setNotifications, FEED_LIMIT), [])

  const feed = useMemo<FeedItem[] | null>(() => {
    if (completions === null || notifications === null) return null
    const activityItems: FeedItem[] = completions.map((completion) => ({
      kind: 'activity',
      key: `a_${completion.id}`,
      millis: completion.completedAt.toMillis(),
      completion,
    }))
    const passportItems: FeedItem[] = notifications.map((notification) => ({
      kind: 'passport',
      key: `p_${notification.id}`,
      millis: notification.completedAt.toMillis(),
      notification,
    }))
    return [...activityItems, ...passportItems].sort((a, b) => b.millis - a.millis)
  }, [completions, notifications])

  const filtered = feed?.filter((item) => filter === 'all' || item.kind === filter) ?? null

  return (
    <main className="page page--tab">
      <h2>Recent completions</h2>
      <p>Every activity completion and full passport completion, newest first — kept here permanently.</p>

      <div className="feed-filter" role="group" aria-label="Filter recent completions">
        <button
          type="button"
          className={`feed-filter__btn${filter === 'all' ? ' feed-filter__btn--active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button
          type="button"
          className={`feed-filter__btn${filter === 'activity' ? ' feed-filter__btn--active' : ''}`}
          onClick={() => setFilter('activity')}
        >
          Activity completions
        </button>
        <button
          type="button"
          className={`feed-filter__btn${filter === 'passport' ? ' feed-filter__btn--active' : ''}`}
          onClick={() => setFilter('passport')}
        >
          Passport completions
        </button>
      </div>

      {filtered === null && <p>Loading…</p>}
      {filtered !== null && filtered.length === 0 && <p>Nothing to show yet.</p>}

      {filtered !== null && filtered.length > 0 && (
        <ul className="activity-list">
          {filtered.map((item) =>
            item.kind === 'passport' ? (
              <li key={item.key} className="activity-card activity-card--passport-complete">
                <div className="activity-card__meta">
                  <PassportCompleteBadge />
                </div>
                <h3>
                  <Link to={`/admin/employees/${item.notification.employeeUid}`}>{item.notification.employeeName}</Link>
                </h3>
                <p>
                  Employee number {item.notification.employeeNumber} · Passport #{item.notification.passportNumber}
                </p>
                <p>Completed {formatDateTime(item.notification.completedAt.toDate())}</p>
              </li>
            ) : (
              <li key={item.key} className="activity-card">
                <div className="activity-card__meta">
                  <CategoryBadge categoryId={item.completion.category} />
                  {!item.completion.countsTowardPassport && <span className="status-tag">Not counted</span>}
                  {item.completion.correction && <span className="status-tag">Corrected</span>}
                </div>
                <h3>{item.completion.eventTitle}</h3>
                <p>
                  <Link to={`/admin/employees/${item.completion.employeeUid}`}>{item.completion.employeeName}</Link> ·
                  Employee number {item.completion.employeeNumber}
                </p>
                <p>Completed {formatDateTime(item.completion.completedAt.toDate())}</p>
              </li>
            ),
          )}
        </ul>
      )}
    </main>
  )
}
