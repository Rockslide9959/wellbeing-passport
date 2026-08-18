import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { EventForm } from '../../features/events/EventForm'
import {
  EventValidationError,
  setEventStatus,
  subscribeToEvent,
  updateEvent,
  type EventFormInput,
} from '../../features/events/eventsService'
import type { EventStatus, WellbeingEvent } from '../../types/event'

export function EditActivityPage() {
  const { eventId } = useParams<{ eventId: string }>()
  const navigate = useNavigate()
  const [event, setEvent] = useState<WellbeingEvent | null | undefined>(undefined)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!eventId) return
    return subscribeToEvent(eventId, setEvent)
  }, [eventId])

  async function handleSave(input: EventFormInput) {
    if (!eventId) return
    setSubmitting(true)
    setError(null)
    try {
      await updateEvent(eventId, input)
      navigate('/admin/activities', { replace: true })
    } catch (err) {
      setError(err instanceof EventValidationError ? err.message : 'Could not save changes. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleStatusChange(status: EventStatus) {
    if (!eventId) return
    setSubmitting(true)
    setError(null)
    try {
      await setEventStatus(eventId, status)
    } catch {
      setError('Could not update the activity status. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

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

  return (
    <main className="page">
      <h1>Edit activity</h1>
      <p>
        Status: <strong>{event.status}</strong>
      </p>
      <div className="event-form-actions" style={{ marginBottom: '1.25rem' }}>
        {event.status === 'draft' && (
          <button className="btn btn-primary" disabled={submitting} onClick={() => handleStatusChange('published')}>
            Publish
          </button>
        )}
        {event.status === 'published' && (
          <button className="btn btn-danger" disabled={submitting} onClick={() => handleStatusChange('cancelled')}>
            Cancel activity
          </button>
        )}
        {event.status !== 'archived' && (
          <button className="btn btn-secondary" disabled={submitting} onClick={() => handleStatusChange('archived')}>
            Archive
          </button>
        )}
      </div>
      <EventForm initialEvent={event} submitting={submitting} error={error} primaryLabel="Save changes" onSubmit={handleSave} />
    </main>
  )
}
