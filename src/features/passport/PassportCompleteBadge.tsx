// Original SVG glyph (trophy), matching the style of categories/icons.tsx and
// nav/NavIcons.tsx — no icon library, simple geometric currentColor strokes.
export function PassportCompleteBadge() {
  return (
    <span className="passport-complete-badge">
      <svg
        className="passport-complete-badge__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 4h10v4a5 5 0 0 1-10 0V4Z" />
        <path
          strokeLinecap="round"
          d="M7 5H4.5A1.5 1.5 0 0 0 3 6.5 4 4 0 0 0 7 10.3M17 5h2.5A1.5 1.5 0 0 1 21 6.5 4 4 0 0 1 17 10.3"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.5v3M9.5 20h5M10.2 20v-1.7a1.8 1.8 0 0 1 3.6 0V20" />
      </svg>
      Passport completed
    </span>
  )
}
