import { describe, expect, it } from 'vitest'
import { jigsawEdgesFor, jigsawPiecePath } from './jigsawPath'

describe('jigsawEdgesFor', () => {
  const rows = 6
  const cols = 6

  it('puts flat edges on every grid boundary', () => {
    for (let c = 0; c < cols; c++) {
      expect(jigsawEdgesFor(0, c, rows, cols).top).toBe('flat')
      expect(jigsawEdgesFor(rows - 1, c, rows, cols).bottom).toBe('flat')
    }
    for (let r = 0; r < rows; r++) {
      expect(jigsawEdgesFor(r, 0, rows, cols).left).toBe('flat')
      expect(jigsawEdgesFor(r, cols - 1, rows, cols).right).toBe('flat')
    }
  })

  it('gives every interior shared edge a knob on exactly one side and a blank on the other', () => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const left = jigsawEdgesFor(r, c, rows, cols)
        const right = jigsawEdgesFor(r, c + 1, rows, cols)
        const pair = [left.right, right.left].sort()
        expect(pair).toEqual(['blank', 'knob'])
      }
    }
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols; c++) {
        const top = jigsawEdgesFor(r, c, rows, cols)
        const bottom = jigsawEdgesFor(r + 1, c, rows, cols)
        const pair = [top.bottom, bottom.top].sort()
        expect(pair).toEqual(['blank', 'knob'])
      }
    }
  })
})

describe('jigsawPiecePath', () => {
  it('produces a closed path starting and ending at the top-left corner', () => {
    const d = jigsawPiecePath(0, 0, 40, 40, { top: 'flat', right: 'knob', bottom: 'blank', left: 'flat' })
    expect(d.startsWith('M 0 0')).toBe(true)
    expect(d.trim().endsWith('Z')).toBe(true)
  })

  it('draws a plain rectangle when every edge is flat', () => {
    const d = jigsawPiecePath(0, 0, 10, 20, { top: 'flat', right: 'flat', bottom: 'flat', left: 'flat' })
    expect(d).toBe('M 0 0 L 10 0 L 10 20 L 0 20 L 0 0 Z')
  })
})
