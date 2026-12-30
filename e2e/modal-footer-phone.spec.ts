import { test, expect, type Page } from '@playwright/test'

/**
 * A lone footer button takes the whole footer on a phone.
 *
 * Carbon's footer gives one button the right half, which on a phone is a
 * small target beside an empty half. Wider screens keep the half.
 */
async function footerShares(page: Page) {
  await page.goto('/components/modal/usage')
  await page.getByRole('button', { name: 'Open Modal' }).click()
  const actions = page.locator('.nb-modal--actions')
  await expect(actions).toBeVisible()
  return actions.evaluate((el) => {
    const share = () =>
      Array.from(
        el.children,
        (b) =>
          b.getBoundingClientRect().width / el.getBoundingClientRect().width,
      )
    const two = share()
    // The demo has two buttons: the rule under test is `:only-child`.
    el.firstElementChild!.remove()
    return { two, one: share() }
  })
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('one button fills the footer, two share it', async ({ page }) => {
    const { two, one } = await footerShares(page)
    expect(two).toHaveLength(2)
    for (const share of two) expect(share).toBeCloseTo(0.5, 2)
    expect(one).toHaveLength(1)
    expect(one[0]).toBeCloseTo(1, 2)
  })
})

test('on a desktop one button keeps the right half', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const { one } = await footerShares(page)
  expect(one[0]).toBeCloseTo(0.5, 2)
})
