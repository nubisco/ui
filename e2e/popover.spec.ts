import { test, expect, type Page } from '@playwright/test'

/**
 * What jsdom cannot answer about NbPopover: where it lands against a real
 * trigger, whether it flips and stays on screen, what colours it paints in
 * each theme, and whether the phone sheet fits a phone.
 */

const PAGE = '/components/popover/usage'
const surface = (page: Page) => page.locator('.nb-popover__surface')

/**
 * Waits out the arrival. Its travel is a transform, so a rectangle read
 * mid-animation is a few pixels off the place the popover settles at.
 */
async function settled(page: Page) {
  await surface(page).evaluate((el) =>
    Promise.all(el.getAnimations().map((a) => a.finished)),
  )
}

async function openRename(page: Page) {
  const trigger = page.getByRole('button', { name: 'Rename' }).first()
  await trigger.click()
  await expect(surface(page)).toBeVisible()
  await settled(page)
  return trigger
}

/** Moves the first preview's popover wrapper to a fixed spot on screen. */
async function pinTrigger(page: Page, css: string) {
  await page
    .locator('.nb-popover')
    .first()
    .evaluate((el, style) => {
      el.setAttribute('style', `position: fixed; z-index: 1; ${style}`)
    }, css)
}

const rect = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => el.getBoundingClientRect().toJSON())

test('opens below its trigger, start aligned, with focus on the first field', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(PAGE)
  const trigger = await openRename(page)
  const t = await trigger.evaluate((el) => el.getBoundingClientRect().toJSON())
  const s = await rect(page, '.nb-popover__surface')
  expect(s.top).toBeCloseTo(t.bottom + 4, 0)
  expect(s.left).toBeCloseTo(t.left, 0)
  await expect(page.getByRole('dialog', { name: 'Rename' })).toBeVisible()
  await expect(surface(page).getByRole('textbox')).toBeFocused()
})

test('flips above and slides inwards in the bottom right corner', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 700 })
  await page.goto(PAGE)
  await pinTrigger(page, 'right: 4px; bottom: 4px;')
  const trigger = await openRename(page)
  const t = await trigger.evaluate((el) => el.getBoundingClientRect().toJSON())
  const s = await rect(page, '.nb-popover__surface')
  expect(s.bottom).toBeCloseTo(t.top - 4, 0)
  expect(s.left).toBeGreaterThanOrEqual(0)
  expect(s.right).toBeLessThanOrEqual(1024)
  expect(s.top).toBeGreaterThanOrEqual(0)
  await expect(surface(page)).toHaveClass(/nb-popover__surface--top/)
})

test('stays inside the viewport from the left edge of a narrow window', async ({
  page,
}) => {
  await page.setViewportSize({ width: 700, height: 600 })
  await page.goto(PAGE)
  await pinTrigger(page, 'left: 0; top: 200px;')
  await openRename(page)
  const s = await rect(page, '.nb-popover__surface')
  expect(s.left).toBeGreaterThanOrEqual(0)
  expect(s.right).toBeLessThanOrEqual(700)
  await expect(surface(page)).toHaveClass(/nb-popover__surface--bottom/)
})

for (const theme of ['light', 'dark', 'tinted'] as const) {
  test(`paints the overlay plane's surface and border in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(PAGE)
    await page.evaluate((m) => {
      const html = document.documentElement
      html.classList.toggle('dark', m !== 'light')
      if (m === 'tinted') html.setAttribute('data-nb-dark-surfaces', 'tinted')
      else html.removeAttribute('data-nb-dark-surfaces')
    }, theme)
    await openRename(page)
    const painted = await surface(page).evaluate((el) => {
      const own = getComputedStyle(el)
      // What a plain layer-3 element resolves to in this theme.
      const probe = document.createElement('div')
      probe.className = 'nb-layer-3'
      probe.style.background = 'var(--nb-c-surface)'
      probe.style.borderColor = 'var(--nb-c-border)'
      probe.style.color = 'var(--nb-c-text)'
      document.body.appendChild(probe)
      const want = getComputedStyle(probe)
      const out = {
        bg: own.backgroundColor,
        border: own.borderTopColor,
        text: own.color,
        wantBg: want.backgroundColor,
        wantBorder: want.borderTopColor,
        wantText: want.color,
      }
      probe.remove()
      return out
    })
    expect(painted.bg).toBe(painted.wantBg)
    expect(painted.border).toBe(painted.wantBorder)
    expect(painted.text).toBe(painted.wantText)
  })
}

test('reduced motion keeps the fade and drops the travel', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.goto(PAGE)
  await page.getByRole('button', { name: 'Rename' }).first().click()
  const name = await surface(page).evaluate(
    (el) => getComputedStyle(el).animationName,
  )
  expect(name).toMatch(/^nb-popover-in-bottom-reduced/)
  await context.close()
})

test('Tab past the last control closes it and moves on, Escape returns to the trigger', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(PAGE)
  const trigger = await openRename(page)
  await page.keyboard.press('Escape')
  await expect(surface(page)).toHaveCount(0)
  await expect(trigger).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(surface(page)).toBeVisible()
  // Name field, Cancel, Save, then out.
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(surface(page)).toHaveCount(0)
  const focusedInPage = await page.evaluate(
    () =>
      document.activeElement !== document.body &&
      !!document.activeElement?.closest('.VPContent, main, #app'),
  )
  expect(focusedInPage).toBe(true)
})

test('picking from a select inside it keeps it open', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(PAGE)
  await page.getByRole('button', { name: 'Filters' }).first().click()
  await expect(surface(page)).toBeVisible()
  await surface(page).locator('.nb-select').first().click()
  await page.locator('.nb-select__dropdown').getByText('Closed').click()
  await expect(surface(page)).toBeVisible()
  await expect(surface(page).locator('.nb-select').first()).toContainText(
    'Closed',
  )
})

for (const size of [
  { width: 390, height: 844 },
  { width: 360, height: 740 },
  { width: 844, height: 390 },
]) {
  test(`is a bottom sheet that fits a ${size.width}x${size.height} phone`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: size,
      hasTouch: true,
      isMobile: true,
    })
    const page = await context.newPage()
    await page.goto(PAGE)
    await page.getByRole('button', { name: 'Rename' }).first().tap()
    await expect(surface(page)).toBeVisible()
    await expect(surface(page)).toHaveClass(/nb-popover__surface--sheet/)
    await settled(page)
    await expect(page.locator('.nb-popover__scrim')).toBeVisible()
    const s = await rect(page, '.nb-popover__surface')
    expect(s.left).toBeCloseTo(0, 0)
    expect(s.right).toBeCloseTo(size.width, 0)
    expect(s.bottom).toBeCloseTo(size.height, 0)
    expect(s.top).toBeGreaterThanOrEqual(0)
    await page.locator('.nb-popover__scrim').tap({ position: { x: 10, y: 10 } })
    await expect(surface(page)).toHaveCount(0)
    await context.close()
  })
}
