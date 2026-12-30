import { test, expect, type Page } from '@playwright/test'

/**
 * Scrolling an element into view never pushes the frame sideways on a phone.
 *
 * A closed inspector waits just past the right edge of the content row. The
 * row clipped it with `overflow: hidden`, which hides the overflow and still
 * lets `scrollIntoView` scroll it: the whole page slid left and stayed there.
 * jsdom has no layout, so only a browser can tell.
 */

const DEMO = '/components/shell/usage'

/** Scrolls something at the far end of `<main>` into the centre. */
async function scrollToTheRightOfMain(page: Page) {
  await page.goto(DEMO)
  const main = page.locator('.nb-shell__main').first()
  await main.waitFor()
  return main.evaluate((el) => {
    const target = document.createElement('div')
    target.style.cssText =
      'align-self:flex-end;flex:none;width:40px;height:20px'
    el.appendChild(target)
    target.scrollIntoView({ block: 'center', inline: 'center' })
    const row = el.closest('.nb-shell__content-row')!
    return { scrollLeft: row.scrollLeft, x: el.getBoundingClientRect().left }
  })
}

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

test('a collapsed frame does not scroll sideways', async ({ page }) => {
  const { scrollLeft } = await scrollToTheRightOfMain(page)
  expect(scrollLeft).toBe(0)
})
