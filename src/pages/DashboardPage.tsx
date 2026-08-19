import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../features/auth/useAuth'
import { CategoryBadge } from '../features/categories/CategoryBadge'
import { LifecycleTag } from '../features/events/LifecycleTag'
import { subscribeToVisibleEvents } from '../features/events/eventsService'
import '../features/events/events.css'
import './dashboard.css'
import { PassportProgressList } from '../features/passport/PassportProgressList'
import { PuzzlePassport } from '../features/passport/PuzzlePassport'
import { subscribeToActivePassport, subscribeToCompletionHistory } from '../features/passport/passportService'
import { formatDateTime } from '../lib/formatDate'
import { getEventFormat, getEventLifecycleState } from '../types/event'
import type { WellbeingEvent } from '../types/event'
import type { Completion, Passport } from '../types/passport'

const HOME_ACTIVITY_LIMIT = 3

export function DashboardPage() {
  const { user, profile } = useAuth()
  const [passport, setPassport] = useState<Passport | null | undefined>(undefined)
  const [events, setEvents] = useState<WellbeingEvent[] | null>(null)
  const [completions, setCompletions] = useState<Completion[] | null>(null)

  useEffect(() => {
    if (!user) return
    return subscribeToActivePassport(user.uid, setPassport)
  }, [user])

  useEffect(() => subscribeToVisibleEvents(setEvents), [])

  useEffect(() => {
    if (!user) return
    return subscribeToCompletionHistory(user.uid, setCompletions)
  }, [user])

  const completedEventIds = useMemo(() => new Set((completions ?? []).map((c) => c.eventId)), [completions])

  const upcomingActivities = useMemo(() => {
    if (!events) return null
    const now = new Date()
    return events
      .filter((event) => !completedEventIds.has(event.id))
      .filter((event) => {
        const state = getEventLifecycleState(event, now)
        return state === 'claimable' || state === 'upcoming'
      })
      .sort((a, b) => a.eventStart.toMillis() - b.eventStart.toMillis())
      .slice(0, HOME_ACTIVITY_LIMIT)
  }, [events, completedEventIds])

  return (
    <main className="page">
      <h1>Welcome{profile ? `, ${profile.fullName}` : ''}</h1>
      <p className="dashboard-subtitle">
        You're logged in as {profile?.role === 'admin' ? 'an administrator' : 'an employee'}.
      </p>

      <section className="dashboard-section">
        <div className="dashboard-section__header">
          <h2>Your passport</h2>
          <Link to="/passport">View passport</Link>
        </div>
        {passport === undefined && <p>Loading…</p>}
        {passport === null && <p>Complete your first wellbeing activity to start your passport.</p>}
        {passport && (
          <>
            <PuzzlePassport categoryProgress={passport.categoryProgress} />
            <PassportProgressList categoryProgress={passport.categoryProgress} />
          </>
        )}
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section__header">
          <h2>Available activities</h2>
          <Link to="/activities">View all</Link>
        </div>
        {events === null && <p>Loading…</p>}
        {upcomingActivities !== null && upcomingActivities.length === 0 && (
          <p>No activities open for completion right now — check back soon.</p>
        )}
        {upcomingActivities !== null && upcomingActivities.length > 0 && (
          <ul className="activity-list">
            {upcomingActivities.map((event) => (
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
      </section>

      <p>
        <Link to="/passports">Previous passports</Link>
      </p>
    </main>
  )
}
