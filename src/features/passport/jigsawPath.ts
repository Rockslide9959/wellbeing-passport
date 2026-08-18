export type EdgeStyle = 'flat' | 'knob' | 'blank'

export interface PieceEdges {
  top: EdgeStyle
  right: EdgeStyle
  bottom: EdgeStyle
  left: EdgeStyle
}

/**
 * Deterministic knob/blank assignment for a rows x cols grid of jigsaw pieces,
 * so every shared edge between two neighboring cells is a knob on one side and
 * the complementary blank on the other (edges on the grid boundary are flat).
 * Alternating the parity offset between the right-edge and bottom-edge rules
 * avoids every piece looking identical.
 */
export function jigsawEdgesFor(row: number, col: number, rows: number, cols: number): PieceEdges {
  const hasKnobRight = (r: number, c: number) => (r + c) % 2 === 0
  const hasKnobBottom = (r: number, c: number) => (r + c) % 2 === 1

  const left: EdgeStyle = col === 0 ? 'flat' : hasKnobRight(row, col - 1) ? 'blank' : 'knob'
  const top: EdgeStyle = row === 0 ? 'flat' : hasKnobBottom(row - 1, col) ? 'blank' : 'knob'
  const right: EdgeStyle = col === cols - 1 ? 'flat' : hasKnobRight(row, col) ? 'knob' : 'blank'
  const bottom: EdgeStyle = row === rows - 1 ? 'flat' : hasKnobBottom(row, col) ? 'knob' : 'blank'

  return { top, right, bottom, left }
}

/**
 * Builds an SVG path `d` string for one jigsaw piece occupying [x, y, x+w, y+h],
 * with a semicircular tab bulging outward for 'knob' edges and dipping inward
 * for 'blank' edges (a plain straight line for 'flat' edges on the grid border).
 */
export function jigsawPiecePath(x: number, y: number, w: number, h: number, edges: PieceEdges): string {
  const bumpH = h * 0.22
  const bumpW = w * 0.22

  const parts: string[] = [`M ${x} ${y}`]

  // Top edge: left -> right. Knob bulges up (out of the piece), blank dips down (into it).
  parts.push(horizontalEdge(x, x + w, y, edges.top, bumpW, bumpH))
  // Right edge: top -> bottom. Knob bulges right, blank dips left.
  parts.push(verticalEdge(y, y + h, x + w, edges.right, bumpH, bumpW))
  // Bottom edge: right -> left. Knob bulges down, blank dips up.
  parts.push(horizontalEdge(x + w, x, y + h, edges.bottom, bumpW, bumpH, true))
  // Left edge: bottom -> top. Knob bulges left, blank dips right.
  parts.push(verticalEdge(y + h, y, x, edges.left, bumpH, bumpW, true))

  parts.push('Z')
  return parts.join(' ')
}

function horizontalEdge(
  xStart: number,
  xEnd: number,
  y: number,
  style: EdgeStyle,
  bumpW: number,
  bumpH: number,
  reversed = false,
): string {
  if (style === 'flat') {
    return `L ${xEnd} ${y}`
  }
  const mid = (xStart + xEnd) / 2
  const direction = xEnd > xStart ? 1 : -1
  // Outward from the piece: down (+y) on the top edge's forward pass, up (-y) on the bottom edge's reversed pass.
  const outward = reversed ? -1 : 1
  const bulge = style === 'knob' ? outward : -outward
  const sweep = direction * bulge > 0 ? 1 : 0
  return [
    `L ${mid - direction * bumpW} ${y}`,
    `A ${bumpW} ${bumpH} 0 0 ${sweep} ${mid + direction * bumpW} ${y}`,
    `L ${xEnd} ${y}`,
  ].join(' ')
}

function verticalEdge(
  yStart: number,
  yEnd: number,
  x: number,
  style: EdgeStyle,
  bumpH: number,
  bumpW: number,
  reversed = false,
): string {
  if (style === 'flat') {
    return `L ${x} ${yEnd}`
  }
  const mid = (yStart + yEnd) / 2
  const direction = yEnd > yStart ? 1 : -1
  // Outward from the piece: right (+x) on the right edge's forward pass, left (-x) on the left edge's reversed pass.
  const outward = reversed ? -1 : 1
  const bulge = style === 'knob' ? outward : -outward
  const sweep = direction * bulge > 0 ? 0 : 1
  return [
    `L ${x} ${mid - direction * bumpH}`,
    `A ${bumpW} ${bumpH} 0 0 ${sweep} ${x} ${mid + direction * bumpH}`,
    `L ${x} ${yEnd}`,
  ].join(' ')
}
