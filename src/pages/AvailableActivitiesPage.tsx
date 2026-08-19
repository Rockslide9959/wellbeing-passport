import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import { CategoryBadge } from '../features/categories/CategoryBadge'
import { LifecycleTag } from '../features/events/LifecycleTag'
import { subscribeToVisibleEvents } from '../features/events/eventsService'
import '../features/events/events.css'
import { subscribeToCompletionHistory } from '../features/passport/passportService'
import { formatDateTime } from '../lib/formatDate'
import { getEventFormat, getEventLifecycleState } from '../types/event'
import type { WellbeingEvent } from '../types/event'
import type { Completion } from '../types/passport'

export function AvailableActivitiesPage() {
  const { user } = useAuth()
  const [events, setEvents] = useState<WellbeingEvent[] | null>(null)
  const [completions, setCompletions] = useState<Completion[] | null>(null)

  useEffect(() => subscribeToVisibleEvents(setEvents), [])
  useEffect(() => {
    if (!user) return
    return subscribeToCompletionHistory(user.uid, setCompletions)
  }, [user])

  const completionByEventId = useMemo(() => {
    const map = new Map<string, Completion>()
    for (const completion of completions ?? []) {
      map.set(completion.eventId, completion)
    }
    return map
  }, [completions])

  const loading = events === null || completions === null
  const available = events?.filter((event) => !completionByEventId.has(event.id)) ?? []
  const completed = events?.filter((event) => completionByEventId.has(event.id)) ?? []

  return (
    <main className="page">
      <h1>Wellbeing activities</h1>

      {loading && <p>Loading…</p>}

      {!loading && events && events.length === 0 && <p>No activities are available right now. Check back soon.</p>}

      {!loading && events && events.length > 0 && available.length === 0 && (
        <p>You're all caught up — no new activities to complete right now.</p>
      )}

      {!loading && available.length > 0 && (
        <ul className="activity-list">
          {available.map((event) => (
            <li key={event.id} className="activity-card">
              <div className="activity-card__meta">
                <LifecycleTag state={getEventLifecycleState(event, new Date())} />
                <CategoryBadge categoryId={event.category} />
              </div>
              <h3>
                <Link to={`/activities/${event.id}`}>{event.title}</Link>
              </h3>
              <p>{getEventFormat(event.format).label}</p>
              <p>
                {formatDateTime(event.eventStart.toDate())} – {formatDateTime(event.eventEnd.toDate())}
              </p>
            </li>
          ))}
        </ul>
      )}

      {!loading && completed.length > 0 && (
        <section className="activities-completed-section">
          <h2>Completed</h2>
          <ul className="activity-list">
            {completed.map((event) => {
              const completion = completionByEventId.get(event.id)
              if (!completion) return null
              return (
                <li key={event.id} className="activity-card activity-card--completed">
                  <div className="activity-card__meta">
                    <span className="status-tag status-tag--done">Completed</span>
                    <CategoryBadge categoryId={event.category} />
                  </div>
                  <h3>
                    <Link to={`/activities/${event.id}`}>{event.title}</Link>
                  </h3>
                  <p>{getEventFormat(event.format).label}</p>
                  <p>Completed {formatDateTime(completion.completedAt.toDate())}</p>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </main>
  )
}
