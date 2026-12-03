import { test, expect } from '@playwright/test'

/**
 * What jsdom cannot answer about NbColorStrip's `roving`: real Tab and arrow
 * keys, in a real focus order, with and without the prop.
 */

const STRIP = '/components/color-strip/usage'

test('a roving strip is one Tab stop that the arrow keys move along', async ({
  page,
}) => {
  await page.goto(STRIP)
  const group = page.getByRole('radiogroup', { name: 'Label color' })
  await expect(group).toBeVisible()
  const emerald = group.getByRole('radio', { name: 'Emerald' })
  await expect(emerald).toHaveAttribute('aria-checked', 'true')
  await expect(emerald).toHaveAttribute('tabindex', '0')

  await emerald.focus()
  await page.keyboard.press('ArrowRight')
  await expect(group.getByRole('radio', { name: 'Ocean' })).toBeFocused()
  await page.keyboard.press('End')
  await expect(group.getByRole('radio', { name: 'Crimson' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(group.getByRole('radio', { name: 'Grape' })).toBeFocused()
  // Moving looks, it does not choose.
  await expect(emerald).toHaveAttribute('aria-checked', 'true')

  await page.keyboard.press('Space')
  await expect(group.getByRole('radio', { name: 'Grape' })).toHaveAttribute(
    'aria-checked',
    'true',
  )

  // Tab leaves the strip in one press, and Shift+Tab comes back to the stop.
  await page.keyboard.press('Tab')
  const inside = await group.evaluate((el) =>
    el.contains(document.activeElement),
  )
  expect(inside).toBe(false)
  await page.keyboard.press('Shift+Tab')
  await expect(group.getByRole('radio', { name: 'Grape' })).toBeFocused()
})

test('a strip without roving keeps a Tab stop per swatch', async ({ page }) => {
  await page.goto(STRIP)
  // The first preview: the usage playground, with no `roving`.
  const strip = page.locator('.nb-color-strip:has(button)').first()
  const swatches = strip.locator('button.nb-color-strip-color')
  await expect(swatches.first()).toBeVisible()
  await expect(swatches.first()).toHaveAttribute('tabindex', '0')
  await expect(swatches.nth(1)).toHaveAttribute('tabindex', '0')
  await swatches.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(swatches.first()).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(swatches.nth(1)).toBeFocused()
})
