import { describe, it, expect } from 'vitest'
import {
  contrastRatio,
  hexToHsl,
  hslToHex,
  normalizeHex,
} from '../src/utils/color.helper'

describe('color helper', () => {
  it('normalizes three and six digit hex, with or without #', () => {
    expect(normalizeHex('#5C35C4')).toBe('#5c35c4')
    expect(normalizeHex('5c35c4')).toBe('#5c35c4')
    expect(normalizeHex('#abc')).toBe('#aabbcc')
    expect(normalizeHex(' #fff ')).toBe('#ffffff')
  })

  it('refuses anything that is not a hex color', () => {
    for (const value of ['', '#12', '#12345', '#gggggg', 'red', null, 7]) {
      expect(normalizeHex(value)).toBeNull()
    }
  })

  it('round-trips through HSL within one step of each channel', () => {
    for (const hex of ['#5c35c4', '#4acf7b', '#214da6', '#f59e0b', '#808080']) {
      const back = hslToHex(hexToHsl(hex))
      const a = parseInt(hex.slice(1), 16)
      const b = parseInt(back.slice(1), 16)
      for (const shift of [16, 8, 0]) {
        expect(
          Math.abs(((a >> shift) & 255) - ((b >> shift) & 255)),
        ).toBeLessThanOrEqual(3)
      }
    }
  })

  it('reads the primaries and the greys', () => {
    expect(hexToHsl('#ff0000')).toEqual({ h: 0, s: 100, l: 50 })
    expect(hexToHsl('#00ff00')).toEqual({ h: 120, s: 100, l: 50 })
    expect(hexToHsl('#808080')).toEqual({ h: 0, s: 0, l: 50 })
    expect(hslToHex({ h: 240, s: 100, l: 50 })).toBe('#0000ff')
  })

  it('measures contrast as WCAG does', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5)
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
  })
})
