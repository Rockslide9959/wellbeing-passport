import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { useAuth } from '../features/auth/useAuth'
import { CategoryBadge } from '../features/categories/CategoryBadge'
import { getWellbeingCategory } from '../types/category'
import { LifecycleTag } from '../features/events/LifecycleTag'
import { subscribeToEvent } from '../features/events/eventsService'
import '../features/events/events.css'
import { formatDateTime } from '../lib/formatDate'
import { CongratsModal } from '../features/passport/CongratsModal'
import { CompletionError, markActivityCompleted, subscribeToCompletion } from '../features/passport/passportService'
import { getEventFormat, getEventLifecycleState } from '../types/event'
import type { WellbeingEvent } from '../types/event'
import type { Completion } from '../types/passport'

export function ActivityDetailsPage() {
  const { eventId } = useParams<{ eventId: string }>()
  const { user, profile } = useAuth()
  const [event, setEvent] = useState<WellbeingEvent | null | undefined>(undefined)
  const [completion, setCompletion] = useState<Completion | null | undefined>(undefined)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [congrats, setCongrats] = useState<{ passportId: string } | null>(null)

  useEffect(() => {
    if (!eventId) return
    return subscribeToEvent(eventId, setEvent)
  }, [eventId])

  useEffect(() => {
    if (!eventId || !user) return
    return subscribeToCompletion(user.uid, eventId, setCompletion)
  }, [eventId, user])

  if (event === undefined || completion === undefined) {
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
  const alreadyCompleted = completion !== null
  const canComplete = lifecycleState === 'claimable' && !alreadyCompleted

  async function handleConfirm() {
    if (!user || !profile || !event) return
    setSubmitting(true)
    setError(null)
    try {
      const result = await markActivityCompleted(event, profile)
      setConfirmOpen(false)
      if (result.passportJustCompleted && result.completedPassportId) {
        setCongrats({ passportId: result.completedPassportId })
      }
    } catch (err) {
      setError(err instanceof CompletionError ? err.message : 'Could not mark this activity as completed. Please try again.')
      setConfirmOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  function eligibilityMessage(): string | null {
    if (alreadyCompleted) return "You've already completed this activity."
    if (lifecycleState === 'upcoming') return 'The submission window has not opened yet.'
    if (lifecycleState === 'closed') return 'The submission window for this activity has closed.'
    if (lifecycleState === 'cancelled') return 'This activity has been cancelled.'
    if (lifecycleState === 'completed') return 'This activity has already taken place.'
    return null
  }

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

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {alreadyCompleted && (
        <p role="status">
          Completed {formatDateTime(completion.completedAt.toDate())}
          {completion.countsTowardPassport ? ' — counted toward your passport.' : ' — did not count toward your passport (category already full).'}
        </p>
      )}

      {canComplete ? (
        <button className="btn btn-primary" type="button" onClick={() => setConfirmOpen(true)}>
          Mark as completed
        </button>
      ) : (
        !alreadyCompleted && <p>{eligibilityMessage()}</p>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm completion"
        message={`Mark "${event.title}" as completed? This will be recorded under ${getWellbeingCategory(event.category).label}.`}
        confirmLabel="Confirm"
        busy={submitting}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />

      {congrats && (
        <CongratsModal open={true} passportId={congrats.passportId} onClose={() => setCongrats(null)} />
      )}
    </main>
  )
}
