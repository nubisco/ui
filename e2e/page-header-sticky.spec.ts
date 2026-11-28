import { test, expect } from '@playwright/test'

/**
 * A sticky NbPageHeader inside NbShell's main region sits flush with the top
 * of the scroll area.
 *
 * The main region pads its top (1.5rem on a desktop), and a header stuck at 0
 * stopped that far down, so the content scrolling under it showed through the
 * gap above it (the CMS release page). The shell now publishes that padding
 * as --nb-shell-main-padding-top, and the sticky header sits that far up.
 * Measured with a header carrying PageHeader's own scoped sticky style.
 */

test('page header: sticky in the shell sits flush with the scroll top', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/components/shell/code')
  await page.locator('.nb-shell__main').first().waitFor()
  const m = await page.evaluate(() => {
    // PageHeader's styles are scoped: find its scope attribute in the loaded CSS.
    let scope = ''
    for (const sheet of Array.from(document.styleSheets)) {
      let rules: CSSRuleList
      try {
        rules = sheet.cssRules
      } catch {
        continue
      }
      for (const rule of Array.from(rules)) {
        const hit = /\.nb-page-header--sticky\[(data-v-[a-z0-9]+)\]/.exec(
          (rule as CSSStyleRule).selectorText ?? '',
        )
        if (hit) scope = hit[1]
      }
    }
    // The shell publishes its main region's top padding.
    const main = document.querySelector('.nb-shell__main') as HTMLElement
    const published = getComputedStyle(main)
      .getPropertyValue('--nb-shell-main-padding-top')
      .trim()
    const probe = document.createElement('div')
    probe.style.height = published || '0px'
    document.body.append(probe)
    const publishedPx = probe.getBoundingClientRect().height
    probe.remove()

    // A scroller padded the way the main region is, with a sticky header in it.
    const scroller = document.createElement('div')
    scroller.style.cssText = `position: fixed; inset: 0 auto auto 0; width: 600px; height: 400px; overflow-y: auto; padding-top: ${published}; --nb-shell-main-padding-top: ${published}`
    const header = document.createElement('header')
    header.className = 'nb-page-header nb-page-header--sticky'
    header.setAttribute(scope, '')
    header.textContent = 'Sticky title'
    const tall = document.createElement('div')
    tall.style.height = '3000px'
    scroller.append(header, tall)
    document.body.append(scroller)
    scroller.scrollTop = 400
    return {
      scope,
      publishedPx,
      paddingPx: parseFloat(getComputedStyle(main).paddingTop),
      scrolled: scroller.scrollTop,
      gap:
        header.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top,
    }
  })
  expect(m.scope).not.toBe('')
  expect(m.publishedPx).toBe(m.paddingPx)
  expect(m.scrolled).toBeGreaterThan(0)
  expect(Math.abs(m.gap)).toBeLessThan(1)
})
