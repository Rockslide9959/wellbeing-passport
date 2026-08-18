import { onAuthStateChanged, type User } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { useEffect, useState, type ReactNode } from 'react'
import { auth, db } from '../../lib/firebase'
import type { UserProfile } from '../../types/user'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  // Set in the same callback as `user`, so there's never a render where a
  // freshly-authenticated user's profile fetch hasn't started yet but
  // profileFetched is stale-false-turned-true from a previous user/session.
  const [profileFetched, setProfileFetched] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setAuthLoading(false)
      if (!nextUser) {
        setProfile(null)
        setProfileFetched(true)
      } else {
        setProfileFetched(false)
      }
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    if (!user) {
      return
    }
    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid),
      (snapshot) => {
        setProfile(snapshot.exists() ? (snapshot.data() as UserProfile) : null)
        setProfileFetched(true)
      },
      () => {
        setProfile(null)
        setProfileFetched(true)
      },
    )
    return unsubscribe
  }, [user])

  const value: AuthContextValue = {
    user,
    profile,
    loading: authLoading || (user !== null && !profileFetched),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
