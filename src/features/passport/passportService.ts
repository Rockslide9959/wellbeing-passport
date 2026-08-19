import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../../lib/firebase'
import type { WellbeingEvent } from '../../types/event'
import type { Completion, Passport } from '../../types/passport'
import type { UserProfile } from '../../types/user'
import { computeCompletionOutcome, createEmptyCategoryProgress, sumCategoryProgress } from './passportLogic'

export class CompletionError extends Error {}

function passportCounterRef(uid: string) {
  return doc(db, 'passportCounters', uid)
}

function passportRef(uid: string, passportNumber: number) {
  return doc(db, 'passports', `${uid}_${passportNumber}`)
}

function completionRef(uid: string, eventId: string) {
  return doc(db, 'completions', `${uid}_${eventId}`)
}

export interface MarkCompletedResult {
  countsTowardPassport: boolean
  passportJustCompleted: boolean
  completedPassportId: string | null
}

/**
 * The single atomic operation behind honest self-reporting: creates an immutable
 * completion record and, if it counts, advances the employee's active passport —
 * rolling it over to a fresh one the moment all six categories reach 6/6. Uses a
 * Firestore transaction so concurrent/duplicate attempts can't corrupt progress,
 * and is safe to retry: the completion doc's deterministic ID means a retried
 * attempt after the first one already succeeded is rejected before anything else
 * is touched.
 */
export async function markActivityCompleted(
  event: WellbeingEvent,
  profile: UserProfile,
): Promise<MarkCompletedResult> {
  const uid = profile.uid
  const compRef = completionRef(uid, event.id)
  const counterRef = passportCounterRef(uid)

  return runTransaction(db, async (transaction) => {
    const existingCompletion = await transaction.get(compRef)
    if (existingCompletion.exists()) {
      throw new CompletionError('You have already completed this activity.')
    }

    const counterSnap = await transaction.get(counterRef)
    const activePassportNumber = counterSnap.exists() ? (counterSnap.data().activePassportNumber as number) : 1
    const activeRef = passportRef(uid, activePassportNumber)
    const activeSnap = await transaction.get(activeRef)

    const currentProgress = activeSnap.exists()
      ? (activeSnap.data() as Passport).categoryProgress
      : createEmptyCategoryProgress()

    const outcome = computeCompletionOutcome(currentProgress, event.category)

    transaction.set(compRef, {
      employeeUid: uid,
      employeeName: profile.fullName,
      employeeNumber: profile.employeeNumber,
      eventId: event.id,
      eventTitle: event.title,
      category: event.category,
      completedAt: serverTimestamp(),
      countsTowardPassport: outcome.countsTowardPassport,
      passportId: outcome.countsTowardPassport ? activeRef.id : null,
      slotNumber: outcome.slotNumber,
      correction: null,
    })

    if (!outcome.countsTowardPassport) {
      return { countsTowardPassport: false, passportJustCompleted: false, completedPassportId: null }
    }

    if (!activeSnap.exists()) {
      transaction.set(activeRef, {
        employeeUid: uid,
        passportNumber: activePassportNumber,
        status: 'active',
        categoryProgress: outcome.updatedCategoryProgress,
        overallProgress: outcome.updatedOverallProgress,
        startedAt: serverTimestamp(),
        completedAt: null,
        createdAt: serverTimestamp(),
      })
    } else {
      transaction.update(activeRef, {
        categoryProgress: outcome.updatedCategoryProgress,
        overallProgress: outcome.updatedOverallProgress,
      })
    }

    if (!counterSnap.exists()) {
      transaction.set(counterRef, { employeeUid: uid, activePassportNumber, updatedAt: serverTimestamp() })
    }

    if (!outcome.passportNowComplete) {
      return { countsTowardPassport: true, passportJustCompleted: false, completedPassportId: null }
    }

    // Final spot filled: close out this passport and roll over to a fresh one.
    transaction.update(activeRef, { status: 'completed', completedAt: serverTimestamp() })

    const nextPassportNumber = activePassportNumber + 1
    const nextRef = passportRef(uid, nextPassportNumber)
    transaction.set(nextRef, {
      employeeUid: uid,
      passportNumber: nextPassportNumber,
      status: 'active',
      categoryProgress: createEmptyCategoryProgress(),
      overallProgress: 0,
      startedAt: serverTimestamp(),
      completedAt: null,
      createdAt: serverTimestamp(),
    })
    transaction.set(counterRef, { employeeUid: uid, activePassportNumber: nextPassportNumber, updatedAt: serverTimestamp() })

    // Deterministic ID: a retried transaction overwrites the same notification rather than duplicating it.
    const notificationRef = doc(db, 'notifications', `passport_${activeRef.id}`)
    transaction.set(notificationRef, {
      type: 'passport-completed',
      employeeUid: uid,
      employeeName: profile.fullName,
      employeeNumber: profile.employeeNumber,
      passportId: activeRef.id,
      passportNumber: activePassportNumber,
      completedAt: serverTimestamp(),
    })

    return { countsTowardPassport: true, passportJustCompleted: true, completedPassportId: activeRef.id }
  })
}

/**
 * Admin correction of an accidental completion. Preserves an audit trail
 * (correction metadata is attached, never deleted). If the completion counted
 * toward a still-active passport and this was the most recently filled slot in
 * that category, the slot is safely reversed. If the passport has already
 * completed and rolled over (or the slot ordering can no longer be cleanly
 * reversed), the correction is still recorded for audit purposes but the
 * passport/rollover itself is not retroactively undone — see the README
 * "Known limitations" section.
 */
export async function correctCompletion(completion: Completion, adminUid: string, reason: string): Promise<void> {
  const compRef = doc(db, 'completions', completion.id)

  if (!completion.countsTowardPassport || !completion.passportId) {
    await runTransaction(db, async (transaction) => {
      transaction.update(compRef, {
        correction: {
          correctedBy: adminUid,
          correctedAt: serverTimestamp(),
          reason,
          previousCountsTowardPassport: completion.countsTowardPassport,
          previousPassportId: completion.passportId,
          previousSlotNumber: completion.slotNumber,
        },
      })
    })
    return
  }

  const passportDocRef = doc(db, 'passports', completion.passportId)

  await runTransaction(db, async (transaction) => {
    const passportSnap = await transaction.get(passportDocRef)
    const correction = {
      correctedBy: adminUid,
      correctedAt: serverTimestamp(),
      reason,
      previousCountsTowardPassport: completion.countsTowardPassport,
      previousPassportId: completion.passportId,
      previousSlotNumber: completion.slotNumber,
    }

    const passport = passportSnap.exists() ? (passportSnap.data() as Passport) : null
    const canCleanlyReverse =
      passport !== null &&
      passport.status === 'active' &&
      passport.categoryProgress[completion.category] === completion.slotNumber

    if (canCleanlyReverse && passport) {
      const updatedProgress = {
        ...passport.categoryProgress,
        [completion.category]: passport.categoryProgress[completion.category] - 1,
      }
      transaction.update(passportDocRef, {
        categoryProgress: updatedProgress,
        overallProgress: sumCategoryProgress(updatedProgress),
      })
      transaction.update(compRef, { countsTowardPassport: false, passportId: null, slotNumber: null, correction })
    } else {
      // Not cleanly reversible (passport already completed/rolled over, or a
      // later completion has since filled a subsequent slot) — audit only.
      transaction.update(compRef, { correction })
    }
  })
}

function fromDocs<T>(snapshot: { docs: { id: string; data: () => Record<string, unknown> }[] }): T[] {
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as T)
}

export function subscribeToActivePassport(uid: string, onChange: (passport: Passport | null) => void): Unsubscribe {
  const q = query(collection(db, 'passports'), where('employeeUid', '==', uid), where('status', '==', 'active'))
  return onSnapshot(q, (snapshot) => {
    const passports = fromDocs<Passport>(snapshot)
    onChange(passports[0] ?? null)
  })
}

export function subscribeToCompletedPassports(uid: string, onChange: (passports: Passport[]) => void): Unsubscribe {
  const q = query(
    collection(db, 'passports'),
    where('employeeUid', '==', uid),
    where('status', '==', 'completed'),
    orderBy('passportNumber', 'desc'),
  )
  return onSnapshot(q, (snapshot) => onChange(fromDocs<Passport>(snapshot)))
}

export function subscribeToCompletionHistory(uid: string, onChange: (completions: Completion[]) => void): Unsubscribe {
  const q = query(collection(db, 'completions'), where('employeeUid', '==', uid), orderBy('completedAt', 'desc'))
  return onSnapshot(q, (snapshot) => onChange(fromDocs<Completion>(snapshot)))
}

/** Live subscription to the most recent activity completions across every employee. Admin-only per rules. */
export function subscribeToAllCompletions(
  onChange: (completions: Completion[]) => void,
  max = 300,
): Unsubscribe {
  const q = query(collection(db, 'completions'), orderBy('completedAt', 'desc'), limit(max))
  return onSnapshot(q, (snapshot) => onChange(fromDocs<Completion>(snapshot)))
}

export function subscribeToCompletion(
  uid: string,
  eventId: string,
  onChange: (completion: Completion | null) => void,
): Unsubscribe {
  return onSnapshot(completionRef(uid, eventId), (snapshot) => {
    onChange(snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as Completion) : null)
  })
}

export function subscribeToPassport(passportId: string, onChange: (passport: Passport | null) => void): Unsubscribe {
  return onSnapshot(doc(db, 'passports', passportId), (snapshot) => {
    onChange(snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as Passport) : null)
  })
}

// Re-exported for callers that need to construct a Timestamp for display-only comparisons.
export { Timestamp }
