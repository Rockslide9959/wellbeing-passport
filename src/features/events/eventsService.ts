import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../../lib/firebase'
import type { WellbeingCategoryId } from '../../types/category'
import type { EventFormat, EventStatus, WellbeingEvent } from '../../types/event'

const EVENTS_COLLECTION = 'events'

export interface EventFormInput {
  title: string
  description: string
  category: WellbeingCategoryId
  format: EventFormat
  eventStart: Date
  eventEnd: Date
  submissionOpensAt: Date
  submissionClosesAt: Date
  location?: string
  onlineLink?: string
  instructions?: string
}

export class EventValidationError extends Error {}

function assertValidTimeRanges(input: EventFormInput) {
  if (input.eventEnd <= input.eventStart) {
    throw new EventValidationError('Event end time must be after the event start time.')
  }
  if (input.submissionClosesAt <= input.submissionOpensAt) {
    throw new EventValidationError('Submission window close time must be after the open time.')
  }
}

function toFirestoreInput(input: EventFormInput) {
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    format: input.format,
    eventStart: Timestamp.fromDate(input.eventStart),
    eventEnd: Timestamp.fromDate(input.eventEnd),
    submissionOpensAt: Timestamp.fromDate(input.submissionOpensAt),
    submissionClosesAt: Timestamp.fromDate(input.submissionClosesAt),
    ...(input.location?.trim() ? { location: input.location.trim() } : {}),
    ...(input.onlineLink?.trim() ? { onlineLink: input.onlineLink.trim() } : {}),
    ...(input.instructions?.trim() ? { instructions: input.instructions.trim() } : {}),
  }
}

export async function createEvent(input: EventFormInput, createdByUid: string, publish: boolean) {
  if (input.title.trim().length === 0) {
    throw new EventValidationError('Title is required.')
  }
  assertValidTimeRanges(input)

  await addDoc(collection(db, EVENTS_COLLECTION), {
    ...toFirestoreInput(input),
    status: publish ? 'published' : 'draft',
    createdBy: createdByUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateEvent(eventId: string, input: EventFormInput) {
  if (input.title.trim().length === 0) {
    throw new EventValidationError('Title is required.')
  }
  assertValidTimeRanges(input)

  await updateDoc(doc(db, EVENTS_COLLECTION, eventId), {
    ...toFirestoreInput(input),
    updatedAt: serverTimestamp(),
  })
}

export async function setEventStatus(eventId: string, status: EventStatus) {
  await updateDoc(doc(db, EVENTS_COLLECTION, eventId), {
    status,
    updatedAt: serverTimestamp(),
  })
}

function fromSnapshot(snapshot: { docs: { id: string; data: () => Record<string, unknown> }[] }): WellbeingEvent[] {
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as WellbeingEvent)
}

/** Live subscription to every activity, for the admin activities list. */
export function subscribeToAllEvents(onChange: (events: WellbeingEvent[]) => void): Unsubscribe {
  const q = query(collection(db, EVENTS_COLLECTION), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snapshot) => onChange(fromSnapshot(snapshot)))
}

/** Live subscription to activities visible to employees: published or (formerly published, now) cancelled. */
export function subscribeToVisibleEvents(onChange: (events: WellbeingEvent[]) => void): Unsubscribe {
  const q = query(
    collection(db, EVENTS_COLLECTION),
    where('status', 'in', ['published', 'cancelled']),
    orderBy('eventStart', 'desc'),
  )
  return onSnapshot(q, (snapshot) => onChange(fromSnapshot(snapshot)))
}

export function subscribeToEvent(eventId: string, onChange: (event: WellbeingEvent | null) => void): Unsubscribe {
  return onSnapshot(doc(db, EVENTS_COLLECTION, eventId), (snapshot) => {
    onChange(snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as WellbeingEvent) : null)
  })
}
