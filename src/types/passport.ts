import type { Timestamp } from 'firebase/firestore'
import type { WellbeingCategoryId } from './category'

export type PassportStatus = 'active' | 'completed'

export type CategoryProgress = Record<WellbeingCategoryId, number>

export interface Passport {
  id: string
  employeeUid: string
  passportNumber: number
  status: PassportStatus
  categoryProgress: CategoryProgress
  overallProgress: number
  startedAt: Timestamp
  completedAt: Timestamp | null
  createdAt: Timestamp
}

export interface CompletionCorrection {
  correctedBy: string
  correctedAt: Timestamp
  reason: string
  previousCountsTowardPassport: boolean
  previousPassportId: string | null
  previousSlotNumber: number | null
}

export interface Completion {
  id: string
  employeeUid: string
  employeeName: string
  employeeNumber: string
  eventId: string
  eventTitle: string
  category: WellbeingCategoryId
  completedAt: Timestamp
  countsTowardPassport: boolean
  passportId: string | null
  slotNumber: number | null
  correction: CompletionCorrection | null
}
