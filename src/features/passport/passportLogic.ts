import { SPOTS_PER_CATEGORY, WELLBEING_CATEGORIES, type WellbeingCategoryId } from '../../types/category'
import type { CategoryProgress } from '../../types/passport'

export function createEmptyCategoryProgress(): CategoryProgress {
  const progress = {} as CategoryProgress
  for (const category of WELLBEING_CATEGORIES) {
    progress[category.id] = 0
  }
  return progress
}

export function sumCategoryProgress(categoryProgress: CategoryProgress): number {
  return WELLBEING_CATEGORIES.reduce((sum, category) => sum + categoryProgress[category.id], 0)
}

/** A passport is complete only when every category has reached 6/6 — never merely because the sum reaches 36. */
export function isPassportComplete(categoryProgress: CategoryProgress): boolean {
  return WELLBEING_CATEGORIES.every((category) => categoryProgress[category.id] >= SPOTS_PER_CATEGORY)
}

export interface CompletionOutcome {
  countsTowardPassport: boolean
  slotNumber: number | null
  updatedCategoryProgress: CategoryProgress
  updatedOverallProgress: number
  passportNowComplete: boolean
}

/**
 * Pure decision logic for one completed activity against the employee's current
 * active-passport category progress. A single event can only ever fill one spot,
 * a category can never exceed 6/6, and completing the passport requires every
 * category at 6/6 — not merely an overall count of 36.
 */
export function computeCompletionOutcome(
  currentProgress: CategoryProgress,
  category: WellbeingCategoryId,
): CompletionOutcome {
  const currentCount = currentProgress[category]

  if (currentCount >= SPOTS_PER_CATEGORY) {
    return {
      countsTowardPassport: false,
      slotNumber: null,
      updatedCategoryProgress: currentProgress,
      updatedOverallProgress: sumCategoryProgress(currentProgress),
      passportNowComplete: false,
    }
  }

  const slotNumber = currentCount + 1
  const updatedCategoryProgress: CategoryProgress = { ...currentProgress, [category]: slotNumber }

  return {
    countsTowardPassport: true,
    slotNumber,
    updatedCategoryProgress,
    updatedOverallProgress: sumCategoryProgress(updatedCategoryProgress),
    passportNowComplete: isPassportComplete(updatedCategoryProgress),
  }
}
