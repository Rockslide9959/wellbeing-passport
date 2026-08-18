type IconProps = { className?: string }

// Small original glyphs matching the style of features/categories/icons.tsx —
// simple geometric currentColor strokes, deliberately not from any icon library.

export function HomeIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 11.5 12 4l8 7.5M6 10v9h12v-9" />
    </svg>
  )
}

export function ActivitiesIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="4" y="4.5" width="16" height="15" rx="2" />
      <path strokeLinecap="round" d="M8 9h8M8 13h8M8 17h5" />
    </svg>
  )
}

export function PassportIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <circle cx="12" cy="10" r="2.5" />
      <path strokeLinecap="round" d="M8.5 16.5c.6-1.7 2-2.5 3.5-2.5s2.9.8 3.5 2.5" />
    </svg>
  )
}

export function HistoryIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 1 1 2.6 5.9" />
      <path strokeLinecap="round" d="M4 8v4h4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4.5l3 2" />
    </svg>
  )
}

export function ProfileIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 20c1.2-3.7 4-5.5 7-5.5s5.8 1.8 7 5.5" />
    </svg>
  )
}

export function AdminIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.5 5 6v5c0 4.5 3 7.6 7 9.5 4-1.9 7-5 7-9.5V6l-7-2.5Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9.2 12 1.9 1.9 3.7-3.9" />
    </svg>
  )
}

export function LogoutIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 16l4-4-4-4M19 12H9" />
    </svg>
  )
}
