import type { Timestamp } from 'firebase/firestore'
import type { WellbeingCategoryId } from './category'

export type EventFormat =
  | 'in-person'
  | 'talk'
  | 'online-session'
  | 'workshop'
  | 'activity'
  | 'volunteer-community'
  | 'other'

export interface EventFormatDefinition {
  id: EventFormat
  label: string
}

export const EVENT_FORMATS: readonly EventFormatDefinition[] = [
  { id: 'in-person', label: 'In-person event' },
  { id: 'talk', label: 'Talk' },
  { id: 'online-session', label: 'Online session' },
  { id: 'workshop', label: 'Workshop' },
  { id: 'activity', label: 'Activity' },
  { id: 'volunteer-community', label: 'Volunteer/community activity' },
  { id: 'other', label: 'Other' },
] as const

const FORMAT_BY_ID = new Map(EVENT_FORMATS.map((f) => [f.id, f]))

export function getEventFormat(id: EventFormat): EventFormatDefinition {
  const format = FORMAT_BY_ID.get(id)
  if (!format) {
    throw new Error(`Unknown event format id: ${id}`)
  }
  return format
}

export function isEventFormat(value: string): value is EventFormat {
  return FORMAT_BY_ID.has(value as EventFormat)
}

export type EventStatus = 'draft' | 'published' | 'cancelled' | 'archived'

export interface WellbeingEvent {
  id: string
  title: string
  description: string
  category: WellbeingCategoryId
  format: EventFormat
  eventStart: Timestamp
  eventEnd: Timestamp
  submissionOpensAt: Timestamp
  submissionClosesAt: Timestamp
  location?: string
  onlineLink?: string
  instructions?: string
  status: EventStatus
  createdBy: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

/** Employee-facing lifecycle label, derived from status + the current time. */
export type EventLifecycleState = 'upcoming' | 'claimable' | 'closed' | 'cancelled' | 'completed'

export function getEventLifecycleState(
  event: Pick<WellbeingEvent, 'status' | 'eventEnd' | 'submissionOpensAt' | 'submissionClosesAt'>,
  now: Date,
): EventLifecycleState {
  if (event.status === 'cancelled') {
    return 'cancelled'
  }
  if (now > event.eventEnd.toDate()) {
    return 'completed'
  }
  if (now < event.submissionOpensAt.toDate()) {
    return 'upcoming'
  }
  if (now > event.submissionClosesAt.toDate()) {
    return 'closed'
  }
  return 'claimable'
}

export const EVENT_LIFECYCLE_LABELS: Record<EventLifecycleState, string> = {
  upcoming: 'Upcoming',
  claimable: 'Open for completion',
  closed: 'Submission closed',
  cancelled: 'Cancelled',
  completed: 'Completed',
}
