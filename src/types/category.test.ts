import { describe, expect, it } from 'vitest'
import { contrastRatio } from '../lib/colorContrast'
import {
  getWellbeingCategory,
  isWellbeingCategoryId,
  SPOTS_PER_CATEGORY,
  TOTAL_PASSPORT_SPOTS,
  WELLBEING_CATEGORIES,
} from './category'

describe('WELLBEING_CATEGORIES', () => {
  it('has exactly six fixed categories', () => {
    expect(WELLBEING_CATEGORIES).toHaveLength(6)
  })

  it('has unique ids', () => {
    const ids = WELLBEING_CATEGORIES.map((c) => c.id)
    expect(new Set(ids).size).toBe(6)
  })

  it('gives every category a label and a color', () => {
    for (const category of WELLBEING_CATEGORIES) {
      expect(category.label.length).toBeGreaterThan(0)
      expect(category.color).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it('meets WCAG AA contrast (4.5:1) for every color/colorText pairing', () => {
    for (const category of WELLBEING_CATEGORIES) {
      expect(contrastRatio(category.color, category.colorText)).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('getWellbeingCategory', () => {
  it('returns the matching category', () => {
    expect(getWellbeingCategory('physical').label).toBe('Physical wellness')
  })
})

describe('isWellbeingCategoryId', () => {
  it('accepts known ids', () => {
    expect(isWellbeingCategoryId('financial')).toBe(true)
  })

  it('rejects unknown strings', () => {
    expect(isWellbeingCategoryId('not-a-category')).toBe(false)
  })
})

describe('passport spot totals', () => {
  it('has 6 spots per category and 36 total', () => {
    expect(SPOTS_PER_CATEGORY).toBe(6)
    expect(TOTAL_PASSPORT_SPOTS).toBe(36)
  })
})
