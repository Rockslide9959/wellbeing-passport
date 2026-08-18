import { SPOTS_PER_CATEGORY, TOTAL_PASSPORT_SPOTS, WELLBEING_CATEGORIES } from '../../types/category'
import type { CategoryProgress } from '../../types/passport'
import { CategoryIcon } from '../categories/icons'
import { jigsawEdgesFor, jigsawPiecePath } from './jigsawPath'
import { sumCategoryProgress } from './passportLogic'
import './puzzlePassport.css'

const COLS = WELLBEING_CATEGORIES.length
const ROWS = SPOTS_PER_CATEGORY
const CELL = 56
const GAP_PADDING = 14 // extra canvas margin so tabs bulging outward aren't clipped
const WIDTH = COLS * CELL + GAP_PADDING * 2
const HEIGHT = ROWS * CELL + GAP_PADDING * 2

/**
 * The visual "puzzle passport": a 6 (categories) x 6 (slots per category)
 * jigsaw grid. A piece is filled with its category color once that slot has
 * been earned; unfilled pieces are drawn as a light outline. Purely decorative
 * — PassportProgressList remains the accessible text/number source of truth.
 */
export function PuzzlePassport({ categoryProgress }: { categoryProgress: CategoryProgress }) {
  const total = sumCategoryProgress(categoryProgress)

  return (
    <figure className="puzzle-passport" aria-hidden="true">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="puzzle-passport__svg">
        {WELLBEING_CATEGORIES.map((category, col) => {
          const filled = categoryProgress[category.id]
          return Array.from({ length: ROWS }, (_, row) => {
            const x = GAP_PADDING + col * CELL
            const y = GAP_PADDING + row * CELL
            const edges = jigsawEdgesFor(row, col, ROWS, COLS)
            const d = jigsawPiecePath(x, y, CELL, CELL, edges)
            const isFilled = row < filled
            return (
              <path
                key={`${category.id}-${row}`}
                d={d}
                className={`puzzle-passport__piece${isFilled ? '' : ' puzzle-passport__piece--empty'}`}
                fill={isFilled ? category.color : undefined}
                stroke={isFilled ? category.color : undefined}
              />
            )
          })
        })}
      </svg>
      <div className="puzzle-passport__legend">
        {WELLBEING_CATEGORIES.map((category) => (
          <div key={category.id} className="puzzle-passport__legend-item">
            <span className="puzzle-passport__swatch" style={{ backgroundColor: category.color }}>
              <CategoryIcon categoryId={category.id} className="puzzle-passport__legend-icon" />
            </span>
            <span>{category.label}</span>
          </div>
        ))}
      </div>
      <figcaption className="puzzle-passport__caption">
        {total} of {TOTAL_PASSPORT_SPOTS} pieces filled
      </figcaption>
    </figure>
  )
}
