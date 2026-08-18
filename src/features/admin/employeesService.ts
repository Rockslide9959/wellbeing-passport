import { collection, doc, onSnapshot, type Unsubscribe } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import type { UserProfile } from '../../types/user'

/**
 * Live subscription to every employee profile, for the admin employee
 * directory. Fetches the whole `users` collection (admin-only per rules) and
 * filters/sorts client-side rather than adding a `role == 'employee'` +
 * orderBy('fullName') composite index for what's a small, test-scale list.
 */
export function subscribeToEmployees(onChange: (employees: UserProfile[]) => void): Unsubscribe {
  return onSnapshot(collection(db, 'users'), (snapshot) => {
    const employees = snapshot.docs
      .map((d) => d.data() as UserProfile)
      .filter((profile) => profile.role === 'employee')
      .sort((a, b) => a.fullName.localeCompare(b.fullName))
    onChange(employees)
  })
}

/** Live subscription to one employee's profile by uid, for the admin employee detail page. */
export function subscribeToEmployeeProfile(uid: string, onChange: (profile: UserProfile | null) => void): Unsubscribe {
  return onSnapshot(doc(db, 'users', uid), (snapshot) => {
    onChange(snapshot.exists() ? (snapshot.data() as UserProfile) : null)
  })
}
