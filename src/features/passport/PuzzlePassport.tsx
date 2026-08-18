import { SPOTS_PER_CATEGORY, TOTAL_PASSPORT_SPOTS, WELLBEING_CATEGORIES } from '../../types/category'
import type { CategoryProgress } from '../../types/passport'
import { CategoryIcon } from '../categories/icons'
import { sumCategoryProgress } from './passportLogic'
import './puzzlePassport.css'

// One card per category, arranged 3 columns x 2 rows (matching
// WELLBEING_CATEGORIES' order). Plain rounded squares with a real gap between
// them — an earlier interlocking-jigsaw-piece version kept reading as visually
// overlapping (the tabs meant to interlock always touched or crossed into a
// neighboring piece), so this trades that motif for something unambiguous.
const COLS = 3
const ROWS = 2
const SLOT = 160
const GAP = 20
const PIECE = SLOT - GAP
const CORNER_RADIUS = 18
const PADDING = 10
const WIDTH = COLS * SLOT + PADDING * 2 - GAP
const HEIGHT = ROWS * SLOT + PADDING * 2 - GAP

/**
 * The visual "puzzle passport": each wellbeing category is one always-vividly-
 * colored card carrying its icon and label, with a small 6-dot grid inside
 * that checks off as slots in that category are earned. Purely decorative
 * (aria-hidden) — PassportProgressList below remains the accessible
 * text/number source of truth for every category and count.
 */
export function PuzzlePassport({ categoryProgress }: { categoryProgress: CategoryProgress }) {
  const total = sumCategoryProgress(categoryProgress)

  const pieces = WELLBEING_CATEGORIES.map((category, index) => {
    const row = Math.floor(index / COLS)
    const col = index % COLS
    return {
      category,
      x: PADDING + col * SLOT,
      y: PADDING + row * SLOT,
      filled: categoryProgress[category.id],
      shortLabel: category.label.split(' ')[0],
    }
  })

  return (
    <figure className="puzzle-passport" aria-hidden="true">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="puzzle-passport__svg">
        {pieces.map((piece) => (
          <rect
            key={piece.category.id}
            x={piece.x}
            y={piece.y}
            width={PIECE}
            height={PIECE}
            rx={CORNER_RADIUS}
            className="puzzle-passport__piece"
            fill={piece.category.color}
          />
        ))}
        {pieces.map((piece) => (
          <foreignObject key={piece.category.id} x={piece.x} y={piece.y} width={PIECE} height={PIECE}>
            <div className="puzzle-passport__piece-content">
              <span className="puzzle-passport__icon-badge" style={{ color: piece.category.color }}>
                <CategoryIcon categoryId={piece.category.id} className="puzzle-passport__piece-icon" />
              </span>
              <span className="puzzle-passport__piece-label" style={{ color: piece.category.colorText }}>
                {piece.shortLabel}
              </span>
              <div className="puzzle-passport__dots">
                {Array.from({ length: SPOTS_PER_CATEGORY }, (_, slot) => (
                  <span
                    key={slot}
                    className={`puzzle-passport__dot${slot < piece.filled ? ' puzzle-passport__dot--filled' : ''}`}
                  >
                    {slot < piece.filled && (
                      <svg viewBox="0 0 16 16" className="puzzle-passport__check" style={{ color: piece.category.color }}>
                        <path
                          d="M3 8.5 6.5 12 13 4.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </foreignObject>
        ))}
      </svg>
      <figcaption className="puzzle-passport__caption">
        {total} of {TOTAL_PASSPORT_SPOTS} pieces filled
      </figcaption>
    </figure>
  )
}
