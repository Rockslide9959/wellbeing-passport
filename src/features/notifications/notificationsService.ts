import { collection, limit, onSnapshot, orderBy, query, type Unsubscribe } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import type { PassportCompletedNotification } from '../../types/notification'

const NOTIFICATIONS_COLLECTION = 'notifications'

/** Live subscription to the most recent passport-completion notifications, newest first. Admin-only per rules. */
export function subscribeToNotifications(
  onChange: (notifications: PassportCompletedNotification[]) => void,
  max = 50,
): Unsubscribe {
  const q = query(collection(db, NOTIFICATIONS_COLLECTION), orderBy('completedAt', 'desc'), limit(max))
  return onSnapshot(q, (snapshot) => {
    onChange(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as PassportCompletedNotification))
  })
}
