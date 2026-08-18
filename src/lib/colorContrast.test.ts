import { describe, expect, it } from 'vitest'
import { contrastRatio } from './colorContrast'

describe('contrastRatio', () => {
  it('gives black on white the maximum ratio', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
  })

  it('gives identical colors a ratio of 1', () => {
    expect(contrastRatio('#3a9d4f', '#3a9d4f')).toBeCloseTo(1, 5)
  })

  it('is symmetric regardless of argument order', () => {
    expect(contrastRatio('#1b3f8f', '#ffffff')).toBeCloseTo(contrastRatio('#ffffff', '#1b3f8f'), 5)
  })
})
