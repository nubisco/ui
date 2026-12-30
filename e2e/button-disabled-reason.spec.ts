import path from 'path'
import { test, expect, type Locator, type Page } from '@playwright/test'

/**
 * A disabled button that says why must let that be read: by hovering it, by
 * tabbing to it and by tapping it, without ever being activated. What jsdom
 * cannot answer is whether the pointer reaches the button at all, which is a
 * matter of which stylesheet rule wins.
 */

const PAGE = '/components/button/usage'
const FIXTURE = `/@fs${path.resolve('e2e/fixtures/disabledReason.ts')}`

const KINDS = [
  'text',
  'tertiary',
  'ghost-icon',
  'link',
  'group-text',
  'group-icon',
] as const

type TView = 'page' | 'modal'
const CASES: [TView, string][] = [
  ...KINDS.map((id): [TView, string] => ['page', id]),
  ['modal', 'modal'],
]

async function mount(page: Page, view: TView | 'popover') {
  await page.goto(PAGE)
  await page.evaluate(
    async ([url, which]) => {
      const fixture = await import(/* @vite-ignore */ url)
      fixture.mount(which)
    },
    [FIXTURE, view] as const,
  )
}

const buttonOf = (page: Page, id: string) =>
  page.locator(`[data-case="${id}"] .nb-button`)

const chip = (page: Page, id: string) =>
  page.locator('.nb-tooltip', { hasText: `Reason for ${id}` })

const clicksOf = (page: Page, id: string) =>
  page.evaluate(
    (key) =>
      (window as unknown as { clicks: Record<string, number> }).clicks[key] ??
      0,
    id,
  )

async function centre(button: Locator) {
  const box = (await button.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

async function tabTo(page: Page, button: Locator) {
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab')
    if (await button.evaluate((el) => el === document.activeElement))
      return true
  }
  return false
}

for (const [view, id] of CASES) {
  test(`${id}: hover shows the reason and draws the button as before`, async ({
    page,
  }) => {
    await mount(page, view)
    const button = buttonOf(page, id)
    await expect(button).toBeVisible()
    await page.mouse.move(1, 1)
    const atRest = await button.screenshot()
    const { x, y } = await centre(button)

    await page.mouse.move(x, y, { steps: 4 })
    await expect(chip(page, id)).toBeVisible()
    await expect(button).toHaveCSS('cursor', 'not-allowed')
    // Still drawn as it was. Only the chip's arrow crosses the button's edge,
    // so the chip is hidden for the comparison, with the pointer left there.
    const hide = await page.addStyleTag({
      content: '.nb-tooltip { visibility: hidden !important; }',
    })
    expect((await button.screenshot()).equals(atRest)).toBe(true)
    await hide.evaluate((el) => (el as Element).remove())

    await page.mouse.click(x, y)
    expect(await clicksOf(page, id)).toBe(0)
    expect(page.url()).not.toContain('#elsewhere')
  })

  test(`${id}: the keyboard reaches it, and cannot press it`, async ({
    page,
  }) => {
    await mount(page, view)
    const button = buttonOf(page, id)
    await expect(button).toBeVisible()

    expect(await tabTo(page, button)).toBe(true)
    await expect(chip(page, id)).toBeVisible()
    await expect(button).toHaveAttribute('aria-disabled', 'true')
    await expect(button).toHaveAccessibleDescription(
      new RegExp(`Reason for ${id}`),
    )

    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    expect(await clicksOf(page, id)).toBe(0)
    expect(page.url()).not.toContain('#elsewhere')
  })

  test.describe(`${id} on a phone touch screen`, () => {
    test.use({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })

    test('a tap shows the reason and a tap elsewhere puts it away', async ({
      page,
    }) => {
      await mount(page, view)
      const button = buttonOf(page, id)
      await expect(button).toBeVisible()
      const { x, y } = await centre(button)

      await page.touchscreen.tap(x, y)
      await expect(chip(page, id)).toBeVisible()
      expect(await clicksOf(page, id)).toBe(0)
      expect(page.url()).not.toContain('#elsewhere')

      await page.locator('#elsewhere').tap()
      await expect(chip(page, id)).toHaveCount(0)
    })
  })
}

test('popover: the last control is reachable when it explains itself', async ({
  page,
}) => {
  await mount(page, 'popover')
  // Opened from the keyboard: a focus that follows a click within half a
  // second is taken to be the click's own, and opens no tooltip.
  await page.getByRole('button', { name: 'Options' }).press('Enter')
  await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(buttonOf(page, 'popover')).toBeFocused()
  await expect(chip(page, 'popover')).toBeVisible()
})

test('a disabled button with no reason is left as it was', async ({ page }) => {
  await mount(page, 'page')
  const button = buttonOf(page, 'plain')
  await expect(button).toBeDisabled()
  await expect(button).toHaveCSS('pointer-events', 'none')
  const { x, y } = await centre(button)
  await page.mouse.move(x, y, { steps: 4 })
  await page.waitForTimeout(700)
  await expect(page.locator('.nb-tooltip')).toHaveCount(0)
  expect(await tabTo(page, button)).toBe(false)
})
