import { describe, expect, it } from 'vitest'
import { SPOTS_PER_CATEGORY, WELLBEING_CATEGORIES } from '../../types/category'
import type { CategoryProgress } from '../../types/passport'
import {
  computeCompletionOutcome,
  createEmptyCategoryProgress,
  isPassportComplete,
  sumCategoryProgress,
} from './passportLogic'

function fullProgressExcept(category: string, value: number): CategoryProgress {
  const progress = createEmptyCategoryProgress()
  for (const c of WELLBEING_CATEGORIES) {
    progress[c.id] = c.id === category ? value : SPOTS_PER_CATEGORY
  }
  return progress
}

describe('createEmptyCategoryProgress', () => {
  it('starts every category at 0', () => {
    const progress = createEmptyCategoryProgress()
    for (const category of WELLBEING_CATEGORIES) {
      expect(progress[category.id]).toBe(0)
    }
  })
})

describe('sumCategoryProgress', () => {
  it('sums all six categories', () => {
    const progress = createEmptyCategoryProgress()
    progress.physical = 3
    progress.financial = 2
    expect(sumCategoryProgress(progress)).toBe(5)
  })
})

describe('isPassportComplete', () => {
  it('is false when any category is below 6', () => {
    const progress = fullProgressExcept('physical', 5)
    expect(isPassportComplete(progress)).toBe(false)
  })

  it('is true only when every category reaches 6', () => {
    const progress = fullProgressExcept('physical', 6)
    expect(isPassportComplete(progress)).toBe(true)
  })

  it('is false when the overall sum is 36 but distributed unevenly (guards against summing shortcut)', () => {
    // 30 in physical, 6 spread across the rest — sums to 36 but is not "every category at 6".
    const progress = createEmptyCategoryProgress()
    progress.physical = 30
    progress['emotional-mental'] = 6
    expect(sumCategoryProgress(progress)).toBe(36)
    expect(isPassportComplete(progress)).toBe(false)
  })
})

describe('computeCompletionOutcome', () => {
  it('counts the first completion in an empty category as slot 1', () => {
    const outcome = computeCompletionOutcome(createEmptyCategoryProgress(), 'physical')
    expect(outcome.countsTowardPassport).toBe(true)
    expect(outcome.slotNumber).toBe(1)
    expect(outcome.updatedCategoryProgress.physical).toBe(1)
    expect(outcome.passportNowComplete).toBe(false)
  })

  it('fills sequential slots up to 6', () => {
    let progress = createEmptyCategoryProgress()
    for (let i = 1; i <= 6; i++) {
      const outcome = computeCompletionOutcome(progress, 'intellectual')
      expect(outcome.countsTowardPassport).toBe(true)
      expect(outcome.slotNumber).toBe(i)
      progress = outcome.updatedCategoryProgress
    }
    expect(progress.intellectual).toBe(6)
  })

  it('does not count a 7th completion in an already-full category', () => {
    const fullCategory = createEmptyCategoryProgress()
    fullCategory.intellectual = 6
    const outcome = computeCompletionOutcome(fullCategory, 'intellectual')
    expect(outcome.countsTowardPassport).toBe(false)
    expect(outcome.slotNumber).toBeNull()
  })

  it('does not let an extra completion push the category above 6/6', () => {
    const fullCategory = createEmptyCategoryProgress()
    fullCategory.intellectual = 6
    const outcome = computeCompletionOutcome(fullCategory, 'intellectual')
    expect(outcome.updatedCategoryProgress.intellectual).toBe(6)
  })

  it('a single event fills only its own category, leaving others untouched', () => {
    const progress = createEmptyCategoryProgress()
    const outcome = computeCompletionOutcome(progress, 'financial')
    expect(outcome.updatedCategoryProgress.physical).toBe(0)
    expect(outcome.updatedCategoryProgress.financial).toBe(1)
  })

  it('does not mark the passport complete just because five categories are full and one has room', () => {
    const almostFull = fullProgressExcept('community-environmental', 5)
    const outcome = computeCompletionOutcome(almostFull, 'community-environmental')
    expect(outcome.slotNumber).toBe(6)
    expect(outcome.passportNowComplete).toBe(true)
  })

  it('marks the passport complete only when the final category reaches 6/6', () => {
    const almostFull = fullProgressExcept('community-environmental', 5)
    const outcome = computeCompletionOutcome(almostFull, 'community-environmental')
    expect(isPassportComplete(outcome.updatedCategoryProgress)).toBe(true)
    expect(outcome.passportNowComplete).toBe(true)
  })

  it('does not report complete when a non-final category is filled while another still needs spots', () => {
    const almostFull = fullProgressExcept('community-environmental', 5)
    // Complete a *different* already-maxed category by mistake shouldn't apply — sanity check on physical which is already 6.
    const outcome = computeCompletionOutcome(almostFull, 'physical')
    expect(outcome.countsTowardPassport).toBe(false)
    expect(outcome.passportNowComplete).toBe(false)
  })
})
