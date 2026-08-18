import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { subscribeToNotifications } from '../features/notifications/notificationsService'
import '../features/events/events.css'
import { formatDateTime } from '../lib/formatDate'
import type { PassportCompletedNotification } from '../types/notification'

const RECENT_COUNT = 5

export function AdminDashboardPage() {
  const [notifications, setNotifications] = useState<PassportCompletedNotification[] | null>(null)

  useEffect(() => subscribeToNotifications(setNotifications, RECENT_COUNT), [])

  return (
    <main className="page">
      <h1>Admin dashboard</h1>
      <p style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <Link className="btn btn-secondary" to="/admin/activities">
          Manage activities
        </Link>
        <Link className="btn btn-secondary" to="/admin/employees">
          Browse employees
        </Link>
      </p>

      <h2>Recent passport completions</h2>
      {notifications === null && <p>Loading…</p>}
      {notifications !== null && notifications.length === 0 && (
        <p>No employees have completed a full passport yet.</p>
      )}
      {notifications !== null && notifications.length > 0 && (
        <>
          <ul className="activity-list">
            {notifications.map((notification) => (
              <li key={notification.id} className="activity-card">
                <h3>{notification.employeeName}</h3>
                <p>
                  Employee number {notification.employeeNumber} · Passport #{notification.passportNumber}
                </p>
                <p>Completed {formatDateTime(notification.completedAt.toDate())}</p>
              </li>
            ))}
          </ul>
          <p>
            <Link to="/admin/notifications">View all notifications</Link>
          </p>
        </>
      )}
    </main>
  )
}
