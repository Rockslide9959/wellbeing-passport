import { useId, useState, type FormEvent } from 'react'
import { WELLBEING_CATEGORIES } from '../../types/category'
import { EVENT_FORMATS, type WellbeingEvent } from '../../types/event'
import { fromDateTimeLocalValue, toDateTimeLocalValue } from './dateTimeLocal'
import type { EventFormInput } from './eventsService'
import './events.css'

export interface EventFormValues {
  title: string
  description: string
  category: string
  format: string
  eventStart: string
  eventEnd: string
  submissionOpensAt: string
  submissionClosesAt: string
  location: string
  onlineLink: string
  instructions: string
}

function toFormValues(event?: WellbeingEvent): EventFormValues {
  if (!event) {
    return {
      title: '',
      description: '',
      category: WELLBEING_CATEGORIES[0]!.id,
      format: EVENT_FORMATS[0]!.id,
      eventStart: '',
      eventEnd: '',
      submissionOpensAt: '',
      submissionClosesAt: '',
      location: '',
      onlineLink: '',
      instructions: '',
    }
  }
  return {
    title: event.title,
    description: event.description,
    category: event.category,
    format: event.format,
    eventStart: toDateTimeLocalValue(event.eventStart.toDate()),
    eventEnd: toDateTimeLocalValue(event.eventEnd.toDate()),
    submissionOpensAt: toDateTimeLocalValue(event.submissionOpensAt.toDate()),
    submissionClosesAt: toDateTimeLocalValue(event.submissionClosesAt.toDate()),
    location: event.location ?? '',
    onlineLink: event.onlineLink ?? '',
    instructions: event.instructions ?? '',
  }
}

interface EventFormProps {
  initialEvent?: WellbeingEvent
  submitting: boolean
  error: string | null
  /** primaryLabel/secondaryLabel omitted -> that action button isn't rendered. */
  primaryLabel: string
  secondaryLabel?: string
  onSubmit: (input: EventFormInput) => void | Promise<void>
  onSecondary?: (input: EventFormInput) => void | Promise<void>
}

export function EventForm({
  initialEvent,
  submitting,
  error,
  primaryLabel,
  secondaryLabel,
  onSubmit,
  onSecondary,
}: EventFormProps) {
  const [values, setValues] = useState<EventFormValues>(() => toFormValues(initialEvent))
  const [localError, setLocalError] = useState<string | null>(null)
  const ids = {
    title: useId(),
    description: useId(),
    category: useId(),
    format: useId(),
    eventStart: useId(),
    eventEnd: useId(),
    submissionOpensAt: useId(),
    submissionClosesAt: useId(),
    location: useId(),
    onlineLink: useId(),
    instructions: useId(),
  }

  function set<K extends keyof EventFormValues>(key: K, value: EventFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function buildInput(): EventFormInput | null {
    const eventStart = fromDateTimeLocalValue(values.eventStart)
    const eventEnd = fromDateTimeLocalValue(values.eventEnd)
    const submissionOpensAt = fromDateTimeLocalValue(values.submissionOpensAt)
    const submissionClosesAt = fromDateTimeLocalValue(values.submissionClosesAt)

    if (!eventStart || !eventEnd || !submissionOpensAt || !submissionClosesAt) {
      setLocalError('Please fill in all date and time fields.')
      return null
    }

    return {
      title: values.title,
      description: values.description,
      category: values.category as EventFormInput['category'],
      format: values.format as EventFormInput['format'],
      eventStart,
      eventEnd,
      submissionOpensAt,
      submissionClosesAt,
      location: values.location,
      onlineLink: values.onlineLink,
      instructions: values.instructions,
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLocalError(null)
    const input = buildInput()
    if (input) {
      void onSubmit(input)
    }
  }

  function handleSecondary() {
    setLocalError(null)
    const input = buildInput()
    if (input && onSecondary) {
      void onSecondary(input)
    }
  }

  return (
    <form className="event-form" onSubmit={handleSubmit} noValidate>
      {(error || localError) && (
        <p className="form-error" role="alert">
          {error ?? localError}
        </p>
      )}

      <div className="event-field">
        <label htmlFor={ids.title}>Title</label>
        <input id={ids.title} value={values.title} onChange={(e) => set('title', e.target.value)} required />
      </div>

      <div className="event-field">
        <label htmlFor={ids.description}>Description</label>
        <textarea
          id={ids.description}
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
        />
      </div>

      <div className="event-field-row">
        <div className="event-field">
          <label htmlFor={ids.category}>Wellbeing category</label>
          <select id={ids.category} value={values.category} onChange={(e) => set('category', e.target.value)}>
            {WELLBEING_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div className="event-field">
          <label htmlFor={ids.format}>Event format</label>
          <select id={ids.format} value={values.format} onChange={(e) => set('format', e.target.value)}>
            {EVENT_FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="event-field-row">
        <div className="event-field">
          <label htmlFor={ids.eventStart}>Event start</label>
          <input
            id={ids.eventStart}
            type="datetime-local"
            value={values.eventStart}
            onChange={(e) => set('eventStart', e.target.value)}
            required
          />
        </div>
        <div className="event-field">
          <label htmlFor={ids.eventEnd}>Event end</label>
          <input
            id={ids.eventEnd}
            type="datetime-local"
            value={values.eventEnd}
            onChange={(e) => set('eventEnd', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="event-field-row">
        <div className="event-field">
          <label htmlFor={ids.submissionOpensAt}>Submission window opens</label>
          <input
            id={ids.submissionOpensAt}
            type="datetime-local"
            value={values.submissionOpensAt}
            onChange={(e) => set('submissionOpensAt', e.target.value)}
            required
          />
        </div>
        <div className="event-field">
          <label htmlFor={ids.submissionClosesAt}>Submission window closes</label>
          <input
            id={ids.submissionClosesAt}
            type="datetime-local"
            value={values.submissionClosesAt}
            onChange={(e) => set('submissionClosesAt', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="event-field">
        <label htmlFor={ids.location}>Location (optional)</label>
        <input id={ids.location} value={values.location} onChange={(e) => set('location', e.target.value)} />
      </div>

      <div className="event-field">
        <label htmlFor={ids.onlineLink}>Online link (optional)</label>
        <input
          id={ids.onlineLink}
          type="url"
          value={values.onlineLink}
          onChange={(e) => set('onlineLink', e.target.value)}
        />
      </div>

      <div className="event-field">
        <label htmlFor={ids.instructions}>Instructions (optional)</label>
        <textarea
          id={ids.instructions}
          value={values.instructions}
          onChange={(e) => set('instructions', e.target.value)}
        />
      </div>

      <div className="event-form-actions">
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : primaryLabel}
        </button>
        {secondaryLabel && onSecondary && (
          <button className="btn btn-secondary" type="button" disabled={submitting} onClick={handleSecondary}>
            {secondaryLabel}
          </button>
        )}
      </div>
    </form>
  )
}
