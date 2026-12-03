import { test, expect, type Locator, type Page } from '@playwright/test'

/**
 * What jsdom cannot answer about NbColorPanel and NbColorPicker: the colours
 * their outlines resolve to on each plane and in each theme, that the panel
 * paints no surface, the keyboard in a real menu and popover, and the 44px
 * tap on a phone touch screen while a desktop keeps its sizes.
 */

const PANEL = '/components/color-panel/usage'
const PICKER = '/components/color-picker/usage'

async function setTheme(page: Page, theme: 'light' | 'dark' | 'tinted') {
  await page.evaluate((m) => {
    const html = document.documentElement
    html.classList.toggle('dark', m !== 'light')
    if (m === 'tinted') html.setAttribute('data-nb-dark-surfaces', 'tinted')
    else html.removeAttribute('data-nb-dark-surfaces')
  }, theme)
}

/** The outline an element draws, and the plane's strong border beside it. */
function outline(el: Locator) {
  return el.evaluate((node) => {
    const probe = document.createElement('div')
    probe.style.borderTop = '1px solid var(--nb-c-border-strong)'
    node.parentElement!.appendChild(probe)
    const want = getComputedStyle(probe).borderTopColor
    probe.remove()
    return { shadow: getComputedStyle(node).boxShadow, want }
  })
}

for (const theme of ['light', 'dark', 'tinted'] as const) {
  test(`outlines swatches in each plane's strong border, layers 0 to 3, in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(PANEL)
    await setTheme(page, theme)
    const planes = page.locator('.color-panel-plane')
    await expect(planes).toHaveCount(4)
    const seen = new Set<string>()
    for (let n = 0; n < 4; n++) {
      const plane = planes.nth(n)
      await expect(plane).toHaveClass(new RegExp(`nb-layer-${n}`))
      const panel = plane.locator('.nb-color-panel')
      // The panel paints nothing of its own.
      const own = await panel.evaluate((el) => {
        const s = getComputedStyle(el)
        return {
          bg: s.backgroundColor,
          border: s.borderTopWidth,
          shadow: s.boxShadow,
        }
      })
      expect(own).toEqual({
        bg: 'rgba(0, 0, 0, 0)',
        border: '0px',
        shadow: 'none',
      })
      const swatch = plane
        .locator('.nb-color-strip-color:not(.nb-color-strip-color-null)')
        .first()
      // The swatch's box-shadow transitions after the theme switch, so read
      // it again until it has settled on the plane's border.
      await expect
        .poll(async () => {
          const s = await outline(swatch)
          return s.shadow === `${s.want} 0px 0px 0px 1px inset`
        })
        .toBe(true)
      seen.add((await outline(swatch)).want)
      const previewEl = plane.locator('.nb-color-panel__preview')
      await expect
        .poll(async () => {
          const p = await outline(previewEl)
          return p.shadow === `${p.want} 0px 0px 0px 1px inset`
        })
        .toBe(true)
    }
    // Each plane has its own strong border, and the panel follows it.
    expect(seen.size).toBeGreaterThan(1)
  })

  test(`in a popover it reads the overlay plane in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(PICKER)
    await setTheme(page, theme)
    await page
      .getByRole('button', { name: 'Choose primary color' })
      .first()
      .click()
    const dialog = page.getByRole('dialog', { name: 'Primary color' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveClass(/nb-layer-3/)
    const swatch = dialog
      .locator('.nb-color-strip-color:not(.nb-color-strip-color-null)')
      .first()
    await expect
      .poll(async () => {
        const s = await outline(swatch)
        return s.shadow === `${s.want} 0px 0px 0px 1px inset`
      })
      .toBe(true)
    const s = await outline(swatch)
    const want = await dialog.evaluate((el) => {
      const probe = document.createElement('div')
      probe.className = 'nb-layer-3'
      probe.style.borderTop = '1px solid var(--nb-c-border-strong)'
      document.body.appendChild(probe)
      const c = getComputedStyle(probe).borderTopColor
      probe.remove()
      void el
      return c
    })
    expect(s.want).toBe(want)
  })
}

test('a desktop keeps the strip and slider sizes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(PANEL)
  const panel = page.locator('.nb-color-panel').first()
  const swatch = await panel
    .locator('.nb-color-strip-color')
    .first()
    .boundingBox()
  expect(swatch?.width).toBe(30)
  expect(swatch?.height).toBe(30)
  const hit = await panel
    .locator('.nb-slider__track__handle')
    .first()
    .evaluate((el) => getComputedStyle(el, '::after').content)
  expect(hit).toBe('none')
})

for (const size of [
  { width: 390, height: 844 },
  { width: 360, height: 740 },
  { width: 844, height: 390 },
]) {
  test(`a ${size.width}x${size.height} phone gets 44px swatches and handles, and the sheet fits`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: size,
      hasTouch: true,
      isMobile: true,
    })
    const page = await context.newPage()
    await page.goto(PICKER)
    await page
      .getByRole('button', { name: 'Choose primary color' })
      .first()
      .tap()
    const sheet = page.locator('.nb-popover__surface--sheet')
    await expect(sheet).toBeVisible()
    await sheet.evaluate((el) =>
      Promise.all(el.getAnimations().map((a) => a.finished)),
    )
    const box = await sheet.boundingBox()
    expect(box!.x).toBeCloseTo(0, 0)
    expect(box!.width).toBeCloseTo(size.width, 0)

    const panel = sheet.locator('.nb-color-panel')
    const panelBox = await panel.boundingBox()
    // The panel fills the sheet, less its padding.
    expect(panelBox!.width).toBeGreaterThan(size.width - 40)

    const swatches = panel.locator('.nb-color-strip-color')
    const first = await swatches.first().boundingBox()
    expect(first?.width).toBe(44)
    expect(first?.height).toBe(44)
    // The row wraps inside the panel instead of running off the screen.
    const last = await swatches.last().boundingBox()
    expect(last!.x + last!.width).toBeLessThanOrEqual(
      panelBox!.x + panelBox!.width + 0.5,
    )

    // A tap 18px beside the handle's centre still lands on the handle.
    const handle = panel.locator('.nb-slider__track__handle').first()
    const h = await handle.boundingBox()
    const hit = await page.evaluate(
      ({ x, y }) =>
        document
          .elementFromPoint(x, y)
          ?.closest('.nb-slider__track__handle') !== null,
      { x: h!.x + h!.width / 2, y: h!.y + h!.height / 2 + 18 },
    )
    expect(hit).toBe(true)

    // Nothing sits past the screen edge.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
    await context.close()
  })
}

test('the picker: type, open, pick, and Escape back to the button', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(PICKER)
  const field = page.getByRole('textbox', { name: 'Primary color' }).first()
  await field.fill('nope')
  await field.press('Enter')
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await field.press('Escape')
  await expect(field).toHaveValue('#7c4dde')
  await field.fill('2F6FDE')
  await field.press('Enter')
  await expect(field).toHaveValue('#2f6fde')

  const button = page
    .getByRole('button', { name: 'Choose primary color' })
    .first()
  await button.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Primary color' })
  await expect(dialog).toBeVisible()
  // Focus moved in, onto the chosen swatch.
  await expect(dialog.getByRole('radio', { name: 'Blue' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Space')
  await expect(field).toHaveValue('#0f8a7e')
  // Tab moves through the panel without closing it.
  await page.keyboard.press('Tab')
  await expect(dialog.getByRole('slider', { name: 'Hue' })).toBeFocused()
  await page.keyboard.press('PageUp')
  await expect(field).not.toHaveValue('#0f8a7e')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(button).toBeFocused()
})

test('in a menu the swatch row is one stop between the entries', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(PANEL)
  await page
    .getByRole('button', { name: 'Actions for Engineering' })
    .first()
    .click()
  const menu = page.getByRole('menu').first()
  await expect(menu).toBeVisible()
  await page.getByRole('menuitem', { name: 'Rename' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('radio', { name: 'Blue' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(menu.getByRole('radio', { name: 'Teal' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(
    page.getByRole('menuitem', { name: 'Custom color...' }),
  ).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused()

  // The custom panel in the submenu takes focus, and Enter commits and
  // closes the menu.
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  const hue = page.locator('.nb-submenu').getByRole('slider', { name: 'Hue' })
  await expect(hue).toBeFocused()
  // Tab moves between the panel's own controls without closing the menu.
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  const hex = page.locator('.nb-submenu').getByRole('textbox', { name: 'Hex' })
  await expect(hex).toBeFocused()
  await hex.fill('#112233')
  await page.keyboard.press('Enter')
  await expect(menu).toHaveCount(0)
  await expect(
    page.locator('code', { hasText: '#112233' }).first(),
  ).toBeVisible()

  // Picking a preset closes the menu too.
  await page.getByRole('button', { name: 'Actions for Design' }).first().click()
  await page
    .getByRole('menu')
    .first()
    .getByRole('radio', { name: 'Red' })
    .click()
  await expect(page.getByRole('menu')).toHaveCount(0)
})
