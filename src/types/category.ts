export type WellbeingCategoryId =
  | 'physical'
  | 'emotional-mental'
  | 'occupational'
  | 'intellectual'
  | 'financial'
  | 'community-environmental'

export interface WellbeingCategoryDefinition {
  id: WellbeingCategoryId
  label: string
  color: string
  colorText: string
}

// Fixed, controlled set — six wellbeing categories, each worth six passport spots.
// Colors are inspired by the existing physical tracker's identity system, darkened
// as needed so every color/colorText pairing clears WCAG AA (4.5:1) for normal text.
export const WELLBEING_CATEGORIES: readonly WellbeingCategoryDefinition[] = [
  { id: 'physical', label: 'Physical wellness', color: '#308342', colorText: '#ffffff' },
  { id: 'emotional-mental', label: 'Emotional and mental wellness', color: '#af6017', colorText: '#ffffff' },
  { id: 'occupational', label: 'Occupational health and wellness', color: '#6b6f76', colorText: '#ffffff' },
  { id: 'intellectual', label: 'Intellectual wellness', color: '#1a78bc', colorText: '#ffffff' },
  { id: 'financial', label: 'Financial wellness', color: '#1b3f8f', colorText: '#ffffff' },
  { id: 'community-environmental', label: 'Community and environmental wellness', color: '#8ecb6b', colorText: '#153311' },
] as const

export const WELLBEING_CATEGORY_IDS: readonly WellbeingCategoryId[] = WELLBEING_CATEGORIES.map((c) => c.id)

const CATEGORY_BY_ID = new Map(WELLBEING_CATEGORIES.map((category) => [category.id, category]))

export function getWellbeingCategory(id: WellbeingCategoryId): WellbeingCategoryDefinition {
  const category = CATEGORY_BY_ID.get(id)
  if (!category) {
    throw new Error(`Unknown wellbeing category id: ${id}`)
  }
  return category
}

export function isWellbeingCategoryId(value: string): value is WellbeingCategoryId {
  return CATEGORY_BY_ID.has(value as WellbeingCategoryId)
}

export const SPOTS_PER_CATEGORY = 6
export const TOTAL_PASSPORT_SPOTS = SPOTS_PER_CATEGORY * WELLBEING_CATEGORIES.length
