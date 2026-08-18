import { SPOTS_PER_CATEGORY, TOTAL_PASSPORT_SPOTS, WELLBEING_CATEGORIES } from '../../types/category'
import type { CategoryProgress } from '../../types/passport'
import { sumCategoryProgress } from './passportLogic'
import { CategoryBadge } from '../categories/CategoryBadge'
import './passport.css'

export function PassportProgressList({ categoryProgress }: { categoryProgress: CategoryProgress }) {
  const total = sumCategoryProgress(categoryProgress)

  return (
    <div>
      <p className="passport-overall" role="status">
        {total} of {TOTAL_PASSPORT_SPOTS} passport spots filled
      </p>
      <ul className="passport-progress-list">
        {WELLBEING_CATEGORIES.map((category) => (
          <li key={category.id}>
            <CategoryBadge categoryId={category.id} filledSpots={categoryProgress[category.id]} />
            <progress max={SPOTS_PER_CATEGORY} value={categoryProgress[category.id]} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  )
}
