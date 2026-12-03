import { test, expect, type Page } from '@playwright/test'

/**
 * What jsdom cannot answer about NbSlider's `trackFill` and `valueText`: the
 * colour the painted track's outline resolves to on its plane in each theme,
 * the size it is drawn at, and the value text under a real key press.
 */

const SLIDER = '/components/slider/usage'

async function setTheme(page: Page, theme: 'light' | 'dark' | 'tinted') {
  await page.evaluate((m) => {
    const html = document.documentElement
    html.classList.toggle('dark', m !== 'light')
    if (m === 'tinted') html.setAttribute('data-nb-dark-surfaces', 'tinted')
    else html.removeAttribute('data-nb-dark-surfaces')
  }, theme)
}

for (const theme of ['light', 'dark', 'tinted'] as const) {
  test(`a painted track is outlined in its plane's strong border in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(SLIDER)
    await setTheme(page, theme)
    const track = page
      .locator('.nb-slider--track-fill .nb-slider__track')
      .first()
    await expect(track).toBeVisible()
    const painted = await track.evaluate((el) => {
      // What the strong border resolves to on the plane the track sits on.
      const probe = document.createElement('div')
      probe.style.borderTop = '1px solid var(--nb-c-border-strong)'
      el.parentElement!.appendChild(probe)
      const want = getComputedStyle(probe).borderTopColor
      probe.remove()
      const own = getComputedStyle(el)
      return {
        shadow: own.boxShadow,
        height: el.getBoundingClientRect().height,
        image: own.backgroundImage,
        want,
      }
    })
    expect(painted.shadow).toBe(`${painted.want} 0px 0px 0px 1px inset`)
    expect(painted.height).toBe(8)
    expect(painted.image).toContain('linear-gradient')
    await expect(
      page.locator('.nb-slider--track-fill .nb-slider__track__fill'),
    ).toHaveCount(0)
  })
}

test('a slider without trackFill keeps its 2px track and its fill', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(SLIDER)
  const slider = page.locator('.nb-slider:not(.nb-slider--track-fill)').first()
  const track = slider.locator('.nb-slider__track')
  const box = await track.evaluate((el) => {
    const s = getComputedStyle(el)
    return {
      height: el.getBoundingClientRect().height,
      shadow: s.boxShadow,
      image: s.backgroundImage,
    }
  })
  expect(box).toEqual({ height: 2, shadow: 'none', image: 'none' })
  await expect(slider.locator('.nb-slider__track__fill')).toHaveCount(1)
})

test('the hue slider says its value in degrees', async ({ page }) => {
  await page.goto(SLIDER)
  const handle = page.getByRole('slider', { name: 'Hue' })
  await expect(handle).toHaveAttribute('aria-valuetext', '214 degrees')
  await handle.focus()
  await page.keyboard.press('PageUp')
  await expect(handle).toHaveAttribute('aria-valuetext', '224 degrees')
})
