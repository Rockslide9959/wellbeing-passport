import type { WellbeingCategoryId } from '../../types/category'

// Small original glyphs (currentColor strokes) — one per category. Deliberately
// simple/geometric so they read clearly at small sizes and don't resemble any
// existing icon library or brand mark.
type IconProps = { className?: string }

function PhysicalIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="4.5" r="2" />
      <path strokeLinecap="round" d="M12 8v5m0 0-4 7m4-7 4 7M8 11l-3 2m11-2 3 2" />
    </svg>
  )
}

function EmotionalMentalIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 20s-7-4.6-7-10a4.5 4.5 0 0 1 7-3.7A4.5 4.5 0 0 1 19 10c0 5.4-7 10-7 10Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 11h2l1.5-2 2 4 1.5-2h2.5" />
    </svg>
  )
}

function OccupationalIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3.5" y="7.5" width="17" height="12" rx="2" />
      <path strokeLinecap="round" d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3.5 13h17" />
    </svg>
  )
}

function IntellectualIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5.5C10.7 4.2 8.8 3.8 7 4.3c-2 .6-3.3 2.4-3.3 4.5 0 3.6 4 5.7 8.3 9.7 4.3-4 8.3-6.1 8.3-9.7 0-2.1-1.3-3.9-3.3-4.5-1.8-.5-3.7-.1-5 1.2Z" />
      <path strokeLinecap="round" d="M12 5.5V16" />
    </svg>
  )
}

function FinancialIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <ellipse cx="12" cy="7" rx="7" ry="3" />
      <path strokeLinecap="round" d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
    </svg>
  )
}

function CommunityEnvironmentalIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21c4-3.5 7-7.2 7-11a7 7 0 1 0-14 0c0 3.8 3 7.5 7 11Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 14V7m0 0c-2 0-3.5-1.2-3.5-3M12 7c1.8 0 3-1 3.3-2.6" />
    </svg>
  )
}

const ICONS: Record<WellbeingCategoryId, (props: IconProps) => React.JSX.Element> = {
  physical: PhysicalIcon,
  'emotional-mental': EmotionalMentalIcon,
  occupational: OccupationalIcon,
  intellectual: IntellectualIcon,
  financial: FinancialIcon,
  'community-environmental': CommunityEnvironmentalIcon,
}

export function CategoryIcon({ categoryId, className }: { categoryId: WellbeingCategoryId; className?: string }) {
  const Icon = ICONS[categoryId]
  return <Icon className={className} />
}
