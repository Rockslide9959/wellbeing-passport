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
  const [profileLoading, setProfileLoading] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setAuthLoading(false)
      if (!nextUser) {
        setProfile(null)
      }
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    if (!user) {
      return
    }
    setProfileLoading(true)
    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid),
      (snapshot) => {
        setProfile(snapshot.exists() ? (snapshot.data() as UserProfile) : null)
        setProfileLoading(false)
      },
      () => {
        setProfile(null)
        setProfileLoading(false)
      },
    )
    return unsubscribe
  }, [user])

  const value: AuthContextValue = {
    user,
    profile,
    loading: authLoading || (user !== null && profileLoading && profile === null),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
