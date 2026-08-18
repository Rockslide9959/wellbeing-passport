import { useEffect, useState } from 'react'
import { useAuth } from '../features/auth/useAuth'
import { PassportProgressList } from '../features/passport/PassportProgressList'
import { subscribeToActivePassport } from '../features/passport/passportService'
import { PuzzlePassport } from '../features/passport/PuzzlePassport'
import type { Passport } from '../types/passport'

export function CurrentPassportPage() {
  const { user } = useAuth()
  const [passport, setPassport] = useState<Passport | null | undefined>(undefined)

  useEffect(() => {
    if (!user) return
    return subscribeToActivePassport(user.uid, setPassport)
  }, [user])

  return (
    <main className="page">
      <h1>Your passport</h1>
      {passport === undefined && <p>Loading…</p>}
      {passport === null && <p>Complete your first wellbeing activity to start your passport.</p>}
      {passport && (
        <>
          <p>Passport #{passport.passportNumber}</p>
          <PuzzlePassport categoryProgress={passport.categoryProgress} />
          <PassportProgressList categoryProgress={passport.categoryProgress} />
        </>
      )}
    </main>
  )
}
