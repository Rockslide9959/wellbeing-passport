import type { Timestamp } from 'firebase/firestore'

export interface PassportCompletedNotification {
  id: string
  type: 'passport-completed'
  employeeUid: string
  employeeName: string
  employeeNumber: string
  passportId: string
  passportNumber: number
  completedAt: Timestamp
}
