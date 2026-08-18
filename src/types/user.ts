import type { Timestamp } from 'firebase/firestore'

export type UserRole = 'employee' | 'admin'

export interface UserProfile {
  uid: string
  fullName: string
  employeeNumber: string
  role: UserRole
  createdAt: Timestamp
}
