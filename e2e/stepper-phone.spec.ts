import { test, expect, type Locator, type Page } from '@playwright/test'

/**
 * Four and five horizontal steps fit a phone.
 *
 * Every step kept an 8rem floor, so four of them needed 512px inside a 350px
 * dialog body and the row was cut off. On a phone only the current step keeps
 * its words and the others are their markers.
 */

/** The body width of a full-screen dialog at 390px: 390 less 2 x 20px. */
const DIALOG_BODY = 350

async function stepper(page: Page, url: string, steps: number) {
  await page.goto(url)
  const root = page
    .locator('.nb-stepper--horizontal')
    .filter({
      has: page.locator(`.nb-stepper__step:nth-child(${steps}):last-child`),
    })
    .first()
  await root.waitFor()
  await root.evaluate((el, width) => {
    ;(el as HTMLElement).style.width = `${width}px`
  }, DIALOG_BODY)
  return root
}

function measure(root: Locator) {
  return root.evaluate((el) => {
    const list = el.querySelector('.nb-stepper__list')!
    return {
      overflow: list.scrollWidth - list.clientWidth,
      labels: Array.from(
        el.querySelectorAll('.nb-stepper__label'),
        (label) => ({
          text: label.textContent!.trim(),
          shown: label.getBoundingClientRect().width > 1,
          current: !!label.closest('[aria-current="step"]'),
        }),
      ),
    }
  })
}

const CASES = [
  { steps: 4, url: '/components/stepper/usage' },
  { steps: 5, url: '/components/stepper/code' },
]

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  for (const { steps, url } of CASES) {
    test(`${steps} steps fit and only the current one is labelled`, async ({
      page,
    }) => {
      const box = await measure(await stepper(page, url, steps))
      expect(box.overflow).toBeLessThanOrEqual(0)
      expect(box.labels).toHaveLength(steps)
      for (const label of box.labels) {
        expect(label.shown, label.text).toBe(label.current)
      }
    })
  }
})

test('on a desktop every step keeps its label', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/components/stepper/usage')
  const root = page.locator('.nb-stepper--horizontal').first()
  await root.waitFor()
  const box = await measure(root)
  expect(box.labels.every((label) => label.shown)).toBe(true)
})
