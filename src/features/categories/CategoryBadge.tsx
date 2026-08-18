import { getWellbeingCategory, SPOTS_PER_CATEGORY, type WellbeingCategoryId } from '../../types/category'
import { CategoryIcon } from './icons'
import './categories.css'

interface CategoryBadgeProps {
  categoryId: WellbeingCategoryId
  /** When provided, shows "n/6" progress alongside the label. */
  filledSpots?: number
}

export function CategoryBadge({ categoryId, filledSpots }: CategoryBadgeProps) {
  const category = getWellbeingCategory(categoryId)

  return (
    <span className="category-badge" style={{ backgroundColor: category.color, color: category.colorText }}>
      <CategoryIcon categoryId={categoryId} className="category-badge__icon" />
      <span className="category-badge__label">{category.label}</span>
      {filledSpots !== undefined && (
        <span className="category-badge__progress">
          {filledSpots}/{SPOTS_PER_CATEGORY}
        </span>
      )}
    </span>
  )
}
