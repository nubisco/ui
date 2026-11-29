import { test, expect, type Page } from '@playwright/test'

/**
 * NbUserMenu's wider sign-outs, measured on the live docs example under
 * "Signing out" (both scopes on). The two long labels are the widest rows the
 * panel has held, so on a phone each must stay inside the panel, wrapping if
 * it has to, and the panel inside the screen.
 */

async function openAndMeasure(page: Page) {
  const trigger = page.getByRole('button', { name: 'Account menu' }).first()
  await trigger.click()
  const panel = page.locator('.nb-user-menu__panel', {
    has: page.locator('[data-scope]'),
  })
  await panel.waitFor()
  return panel.evaluate((el) => {
    const box = el.getBoundingClientRect()
    const rows = [...el.querySelectorAll<HTMLElement>('[data-scope]')]
    return {
      labels: [
        ...el.querySelectorAll<HTMLElement>('.nb-user-menu__action--danger'),
      ].map((b) => b.textContent!.trim()),
      panelInside: box.left >= 0 && box.right <= window.innerWidth,
      rowsInside: rows.every((r) => {
        const b = r.getBoundingClientRect()
        return b.left >= box.left - 1 && b.right <= box.right + 1
      }),
      // A wrapped label keeps its icon's width, so every label starts on
      // the same line as "Sign out" above it.
      iconsAligned:
        new Set(
          [
            ...el.querySelectorAll<HTMLElement>(
              '.nb-user-menu__action--danger .nb-icon',
            ),
          ].map((i) => Math.round(i.getBoundingClientRect().width)),
        ).size === 1,
      // No row clips its label.
      noClipping: rows.every((r) => r.scrollWidth <= r.clientWidth + 1),
      pageOverflow:
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    }
  })
}

const LABELS = [
  'Sign out',
  'Sign out of this account everywhere',
  'Sign out of all accounts',
]

test.describe('on a phone', () => {
  // A touch phone: 844x390 is a phone only because it is a touch screen held
  // sideways, which is how the library's phone signal reads it.
  test.use({ hasTouch: true, isMobile: true })

  for (const [width, height] of [
    [390, 844],
    [360, 740],
    [844, 390],
  ]) {
    test(`user menu: the wider sign-outs fit a phone at ${width}x${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/components/user-menu/code')
      const m = await openAndMeasure(page)
      expect(m.labels).toEqual(LABELS)
      expect(m.panelInside).toBe(true)
      expect(m.rowsInside).toBe(true)
      expect(m.iconsAligned).toBe(true)
      expect(m.noClipping).toBe(true)
      expect(m.pageOverflow).toBe(false)
    })
  }
})

test('user menu: the wider sign-outs on a desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/components/user-menu/code')
  const m = await openAndMeasure(page)
  expect(m.labels).toEqual(LABELS)
  expect(m.rowsInside).toBe(true)
  expect(m.noClipping).toBe(true)
})
