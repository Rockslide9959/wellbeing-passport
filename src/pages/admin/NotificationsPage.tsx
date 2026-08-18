import { useEffect, useState } from 'react'
import { subscribeToNotifications } from '../../features/notifications/notificationsService'
import '../../features/events/events.css'
import { formatDateTime } from '../../lib/formatDate'
import type { PassportCompletedNotification } from '../../types/notification'

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<PassportCompletedNotification[] | null>(null)

  useEffect(() => subscribeToNotifications(setNotifications), [])

  return (
    <main className="page">
      <h1>Notifications</h1>
      <p>Employees are listed here the moment they fill every category of a passport.</p>

      {notifications === null && <p>Loading…</p>}
      {notifications !== null && notifications.length === 0 && <p>No passport completions yet.</p>}

      {notifications !== null && notifications.length > 0 && (
        <ul className="activity-list">
          {notifications.map((notification) => (
            <li key={notification.id} className="activity-card">
              <div className="activity-card__meta">
                <span className="status-tag">Passport completed</span>
              </div>
              <h3>{notification.employeeName}</h3>
              <p>
                Employee number {notification.employeeNumber} · Passport #{notification.passportNumber}
              </p>
              <p>Completed {formatDateTime(notification.completedAt.toDate())}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
