/**
 * Colour arithmetic for NbColorPanel and NbColorPicker.
 *
 * A colour is held as a `#rrggbb` string, lowercase. Hue, saturation and
 * lightness are whole numbers (0 to 360, 0 to 100, 0 to 100), which is what
 * the three sliders step through. The hex string is the source of truth: the
 * sliders are derived from it, and a hex is only rebuilt from them when a
 * slider moves, so rounding never changes a value someone typed.
 */

export interface IHsl {
  /** Hue, 0 to 360 degrees. */
  h: number
  /** Saturation, 0 to 100 percent. */
  s: number
  /** Lightness, 0 to 100 percent. */
  l: number
}

const SHORT_HEX = /^[0-9a-f]{3}$/
const LONG_HEX = /^[0-9a-f]{6}$/

/**
 * `#abc`, `abc`, `#AABBCC` or ` aabbcc ` to `#aabbcc`. Anything that is not
 * three or six hex digits, with or without the `#`, is `null`.
 */
export function normalizeHex(input: string | null | undefined): string | null {
  if (typeof input !== 'string') return null
  let digits = input.trim().replace(/^#/, '').toLowerCase()
  if (SHORT_HEX.test(digits)) {
    digits = digits
      .split('')
      .map((c) => c + c)
      .join('')
  }
  return LONG_HEX.test(digits) ? `#${digits}` : null
}

/** A `#rrggbb` colour as hue, saturation and lightness, rounded. */
export function hexToHsl(hex: string): IHsl {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1))
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

/** Hue, saturation and lightness as a `#rrggbb` colour. */
export function hslToHex({ h, s, l }: IHsl): string {
  const sat = s / 100
  const light = l / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = sat * Math.min(light, 1 - light)
  const f = (n: number) =>
    light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return (
    '#' +
    [f(0), f(8), f(4)]
      .map((x) =>
        Math.round(x * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
