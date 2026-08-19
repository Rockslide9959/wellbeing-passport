import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CategoryBadge } from '../../features/categories/CategoryBadge'
import { subscribeToAllEvents } from '../../features/events/eventsService'
import '../../features/events/events.css'
import '../../features/admin/admin.css'
import { formatDateTime } from '../../lib/formatDate'
import { getEventFormat } from '../../types/event'
import type { WellbeingEvent } from '../../types/event'

export function ActivitiesListPage() {
  const [events, setEvents] = useState<WellbeingEvent[] | null>(null)

  useEffect(() => subscribeToAllEvents(setEvents), [])

  return (
    <main className="page page--tab">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2>Activities</h2>
        <Link className="btn btn-primary" to="/admin/activities/new">
          Create activity
        </Link>
      </div>

      {events === null && <p>Loading…</p>}
      {events !== null && events.length === 0 && <p>No activities yet. Create the first one to get started.</p>}

      {events !== null && events.length > 0 && (
        <ul className="activity-list">
          {events.map((event) => (
            <li key={event.id} className="activity-card">
              <div className="activity-card__meta">
                <span className="status-tag">{event.status}</span>
                <CategoryBadge categoryId={event.category} />
              </div>
              <h3>
                <Link to={`/admin/activities/${event.id}`}>{event.title}</Link>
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
