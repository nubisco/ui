import { describe, it, expect } from 'vitest'
import { hexToHsl, hslToHex, normalizeHex } from '../src/utils/color.helper'

describe('normalizeHex', () => {
  it('reads three and six digits, with or without #, in any case', () => {
    expect(normalizeHex('#2F6FDE')).toBe('#2f6fde')
    expect(normalizeHex('2f6fde')).toBe('#2f6fde')
    expect(normalizeHex(' #abc ')).toBe('#aabbcc')
    expect(normalizeHex('ABC')).toBe('#aabbcc')
  })

  it('rejects anything else', () => {
    for (const bad of ['', '#', '#ab', '#abcd', '#abcdefa', 'blue', '#ggg']) {
      expect(normalizeHex(bad)).toBeNull()
    }
    expect(normalizeHex(null)).toBeNull()
    expect(normalizeHex(undefined)).toBeNull()
  })
})

describe('hexToHsl and hslToHex', () => {
  it('converts the primaries and greys', () => {
    expect(hexToHsl('#ff0000')).toEqual({ h: 0, s: 100, l: 50 })
    expect(hexToHsl('#00ff00')).toEqual({ h: 120, s: 100, l: 50 })
    expect(hexToHsl('#0000ff')).toEqual({ h: 240, s: 100, l: 50 })
    expect(hexToHsl('#000000')).toEqual({ h: 0, s: 0, l: 0 })
    expect(hexToHsl('#ffffff')).toEqual({ h: 0, s: 0, l: 100 })
    expect(hslToHex({ h: 0, s: 100, l: 50 })).toBe('#ff0000')
    expect(hslToHex({ h: 240, s: 100, l: 50 })).toBe('#0000ff')
    expect(hslToHex({ h: 0, s: 0, l: 50 })).toBe('#808080')
  })

  it('keeps the hue below 360', () => {
    // A red a hair towards magenta rounds to 360, which is 0.
    expect(hexToHsl('#ff0001').h).toBe(0)
  })

  it('round trips to within a step of the sliders', () => {
    for (const hex of ['#2f6fde', '#0f8a7e', '#c28b00', '#7c4dde']) {
      const back = hslToHex(hexToHsl(hex))
      const channels = (v: string) =>
        [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16))
      const a = channels(hex)
      const b = channels(back)
      a.forEach((c, i) => expect(Math.abs(c - b[i])).toBeLessThanOrEqual(3))
    }
  })
})
