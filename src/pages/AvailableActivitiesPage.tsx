import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CategoryBadge } from '../features/categories/CategoryBadge'
import { LifecycleTag } from '../features/events/LifecycleTag'
import { subscribeToVisibleEvents } from '../features/events/eventsService'
import '../features/events/events.css'
import { formatDateTime } from '../lib/formatDate'
import { getEventFormat, getEventLifecycleState } from '../types/event'
import type { WellbeingEvent } from '../types/event'

export function AvailableActivitiesPage() {
  const [events, setEvents] = useState<WellbeingEvent[] | null>(null)

  useEffect(() => subscribeToVisibleEvents(setEvents), [])

  return (
    <main className="page">
      <h1>Wellbeing activities</h1>

      {events === null && <p>Loading…</p>}
      {events !== null && events.length === 0 && <p>No activities are available right now. Check back soon.</p>}

      {events !== null && events.length > 0 && (
        <ul className="activity-list">
          {events.map((event) => (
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
    </main>
  )
}
