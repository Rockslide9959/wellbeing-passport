import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/useAuth'
import { EventForm } from '../../features/events/EventForm'
import { createEvent, EventValidationError, type EventFormInput } from '../../features/events/eventsService'

export function CreateActivityPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCreate(input: EventFormInput, publish: boolean) {
    if (!user) return
    setSubmitting(true)
    setError(null)
    try {
      await createEvent(input, user.uid, publish)
      navigate('/admin/activities', { replace: true })
    } catch (err) {
      setError(err instanceof EventValidationError ? err.message : 'Could not create the activity. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page">
      <h1>Create activity</h1>
      <EventForm
        submitting={submitting}
        error={error}
        primaryLabel="Publish"
        secondaryLabel="Save as draft"
        onSubmit={(input) => handleCreate(input, true)}
        onSecondary={(input) => handleCreate(input, false)}
      />
    </main>
  )
}
