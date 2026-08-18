import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CategoryBadge } from '../features/categories/CategoryBadge'
import { LifecycleTag } from '../features/events/LifecycleTag'
import { subscribeToEvent } from '../features/events/eventsService'
import '../features/events/events.css'
import { formatDateTime } from '../lib/formatDate'
import { getEventFormat, getEventLifecycleState } from '../types/event'
import type { WellbeingEvent } from '../types/event'

export function ActivityDetailsPage() {
  const { eventId } = useParams<{ eventId: string }>()
  const [event, setEvent] = useState<WellbeingEvent | null | undefined>(undefined)

  useEffect(() => {
    if (!eventId) return
    return subscribeToEvent(eventId, setEvent)
  }, [eventId])

  if (event === undefined) {
    return (
      <main className="page">
        <p>Loading…</p>
      </main>
    )
  }

  if (event === null) {
    return (
      <main className="page">
        <h1>Activity not found</h1>
      </main>
    )
  }

  const lifecycleState = getEventLifecycleState(event, new Date())

  return (
    <main className="page">
      <div className="activity-card__meta">
        <LifecycleTag state={lifecycleState} />
        <CategoryBadge categoryId={event.category} />
      </div>
      <h1>{event.title}</h1>
      <p>{getEventFormat(event.format).label}</p>
      {event.description && <p>{event.description}</p>}

      <dl>
        <dt>Event time</dt>
        <dd>
          {formatDateTime(event.eventStart.toDate())} – {formatDateTime(event.eventEnd.toDate())}
        </dd>
        <dt>Submission window</dt>
        <dd>
          {formatDateTime(event.submissionOpensAt.toDate())} – {formatDateTime(event.submissionClosesAt.toDate())}
        </dd>
        {event.location && (
          <>
            <dt>Location</dt>
            <dd>{event.location}</dd>
          </>
        )}
        {event.onlineLink && (
          <>
            <dt>Online link</dt>
            <dd>
              <a href={event.onlineLink} target="_blank" rel="noreferrer">
                {event.onlineLink}
              </a>
            </dd>
          </>
        )}
        {event.instructions && (
          <>
            <dt>Instructions</dt>
            <dd>{event.instructions}</dd>
          </>
        )}
      </dl>
    </main>
  )
}
