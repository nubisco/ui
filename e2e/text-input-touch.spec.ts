import { test, expect, type Page } from '@playwright/test'

/**
 * NbTextInput takes a 44px tap on a phone touch screen, and moves no pixel.
 *
 * Every field size is under 44px on a phone, so the input grows to 44px and
 * gives the difference back with negative margins (TextInput.vue). What only a
 * real browser can answer: that the input really is 44px, that the field looks
 * exactly as it did, that a tap just outside the drawn field lands in it, and
 * that a desktop is untouched.
 */

const PAGE = '/components/text-input/usage'
const FIELD =
  '.nb-text-input:not(.nb-text-input--multiline) input.nb-text-input__field'

/** A box in page coordinates, so where the page is scrolled does not count. */
const pageBox = (l: import('@playwright/test').Locator) =>
  l.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }
  })

const WRAPPER =
  'xpath=ancestor::*[contains(@class,"nb-text-input__field-wrapper")][1]'

/** What the field was before: the input at its own height, no margins. */
const WITHOUT = `${FIELD} { height: var(--nb-text-input-inner-h) !important; margin-block: 0 !important; }`

async function first(page: Page) {
  await page.goto(PAGE)
  const input = page.locator(`main ${FIELD}`).first()
  await input.scrollIntoViewIfNeeded()
  const wrapper = input.locator(WRAPPER)
  return { input, wrapper }
}

test.describe('on a phone touch screen', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })

  test('every field takes 44px and is drawn exactly as before', async ({
    page,
  }) => {
    await page.goto(PAGE)
    expect(
      await page.evaluate(() => matchMedia('(pointer: coarse)').matches),
    ).toBe(true)
    const inputs = page.locator(`main ${FIELD}`)
    await inputs.first().waitFor()
    const count = await inputs.count()
    expect(count).toBeGreaterThan(0)

    const before: { box: unknown; shot: Buffer; h: number }[] = []
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i)
      await input.scrollIntoViewIfNeeded()
      const wrapper = input.locator(WRAPPER)
      before.push({
        box: await pageBox(wrapper),
        shot: await wrapper.screenshot(),
        h: (await input.boundingBox())!.height,
      })
    }
    await page.addStyleTag({ content: WITHOUT })
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i)
      await input.scrollIntoViewIfNeeded()
      const wrapper = input.locator(WRAPPER)
      const own = (await input.boundingBox())!.height
      // Grown to 44px, or left alone when it was already that tall.
      // xs is left out on purpose (TextInput.vue): it keeps its own height.
      const xs = await input.evaluate(
        (el) => !!el.closest('.nb-text-input--xs'),
      )
      expect(before[i].h, `field ${i}: its height`).toBeCloseTo(
        xs ? own : Math.max(44, own),
        0,
      )
      expect(await pageBox(wrapper), `field ${i}: its box`).toEqual(
        before[i].box,
      )
      expect(
        (await wrapper.screenshot()).equals(before[i].shot),
        `field ${i}: its pixels`,
      ).toBe(true)
    }
  })

  test('a tap just above the drawn field lands in it', async ({ page }) => {
    const { input, wrapper } = await first(page)
    const field = (await wrapper.boundingBox())!
    const grown = (await input.boundingBox())!
    expect(grown.y).toBeLessThan(field.y)
    await page.touchscreen.tap(grown.x + grown.width / 2, grown.y + 1)
    await expect(input).toBeFocused()
  })
})

test('a desktop keeps the input at its own height', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const { input } = await first(page)
  const { h, inner } = await input.evaluate((el) => ({
    h: el.getBoundingClientRect().height,
    inner:
      parseFloat(
        getComputedStyle(el).getPropertyValue('--nb-text-input-inner-h'),
      ) || NaN,
  }))
  expect(h).toBeLessThan(44)
  expect(Number.isNaN(inner) || Math.abs(h - inner) < 1).toBe(true)
})
