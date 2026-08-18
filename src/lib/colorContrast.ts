/** Relative luminance per WCAG 2.x, for a #rrggbb hex color. */
function relativeLuminance(hex: string): number {
  const normalized = hex.replace('#', '')
  const channel = (offset: number) => parseInt(normalized.slice(offset, offset + 2), 16) / 255
  const linearize = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const [r, g, b] = [0, 2, 4].map((offset) => linearize(channel(offset))) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two #rrggbb colors, from 1 (no contrast) to 21 (black/white). */
export function contrastRatio(hexA: string, hexB: string): number {
  const [lighter, darker] = [relativeLuminance(hexA), relativeLuminance(hexB)].sort((a, b) => b - a) as [
    number,
    number,
  ]
  return (lighter + 0.05) / (darker + 0.05)
}
