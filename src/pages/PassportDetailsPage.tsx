import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { PassportProgressList } from '../features/passport/PassportProgressList'
import { subscribeToPassport } from '../features/passport/passportService'
import { PuzzlePassport } from '../features/passport/PuzzlePassport'
import { formatDateTime } from '../lib/formatDate'
import type { Passport } from '../types/passport'

export function PassportDetailsPage() {
  const { passportId } = useParams<{ passportId: string }>()
  const [passport, setPassport] = useState<Passport | null | undefined>(undefined)

  useEffect(() => {
    if (!passportId) return
    return subscribeToPassport(passportId, setPassport)
  }, [passportId])

  if (passport === undefined) {
    return (
      <main className="page">
        <p>Loading…</p>
      </main>
    )
  }

  if (passport === null) {
    return (
      <main className="page">
        <h1>Passport not found</h1>
      </main>
    )
  }

  return (
    <main className="page">
      <h1>Passport #{passport.passportNumber}</h1>
      <p>Status: {passport.status === 'completed' ? 'Completed' : 'Active'}</p>
      <p>Started {formatDateTime(passport.startedAt.toDate())}</p>
      {passport.completedAt && <p>Completed {formatDateTime(passport.completedAt.toDate())}</p>}
      <PuzzlePassport categoryProgress={passport.categoryProgress} />
      <PassportProgressList categoryProgress={passport.categoryProgress} />
    </main>
  )
}
