import { Timestamp } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'
import { getEventLifecycleState, type WellbeingEvent } from './event'

function ts(iso: string) {
  return Timestamp.fromDate(new Date(iso))
}

function baseEvent(overrides: Partial<WellbeingEvent> = {}) {
  return {
    status: 'published' as const,
    eventStart: ts('2026-06-01T09:00:00Z'),
    eventEnd: ts('2026-06-01T11:00:00Z'),
    submissionOpensAt: ts('2026-06-01T09:00:00Z'),
    submissionClosesAt: ts('2026-06-03T00:00:00Z'),
    ...overrides,
  }
}

describe('getEventLifecycleState', () => {
  it('returns "cancelled" regardless of timing when status is cancelled', () => {
    const event = baseEvent({ status: 'cancelled' })
    expect(getEventLifecycleState(event, new Date('2026-06-02T00:00:00Z'))).toBe('cancelled')
  })

  it('returns "upcoming" before the submission window opens', () => {
    const event = baseEvent()
    expect(getEventLifecycleState(event, new Date('2026-05-30T00:00:00Z'))).toBe('upcoming')
  })

  it('returns "claimable" inside the submission window', () => {
    const event = baseEvent()
    expect(getEventLifecycleState(event, new Date('2026-06-01T10:00:00Z'))).toBe('claimable')
  })

  it('returns "closed" after the submission window closes but before the event ends... ', () => {
    // submission window closes 2026-06-03, event already ended 2026-06-01 — use a
    // late-closing window relative to the event to exercise the "closed" branch.
    const event = baseEvent({ eventEnd: ts('2026-06-05T00:00:00Z') })
    expect(getEventLifecycleState(event, new Date('2026-06-04T00:00:00Z'))).toBe('closed')
  })

  it('returns "completed" once the event end time has passed, even if submissions are still open', () => {
    const event = baseEvent({ submissionClosesAt: ts('2026-06-10T00:00:00Z') })
    expect(getEventLifecycleState(event, new Date('2026-06-02T00:00:00Z'))).toBe('completed')
  })

  it('treats the exact close boundary as still claimable', () => {
    const event = baseEvent({ eventEnd: ts('2026-06-10T00:00:00Z') })
    expect(getEventLifecycleState(event, new Date('2026-06-03T00:00:00Z'))).toBe('claimable')
  })
})
