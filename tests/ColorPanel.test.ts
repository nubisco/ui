import { describe, it, expect, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parse } from 'vue/compiler-sfc'
import { compileString } from 'sass-embedded'
import ColorPanel from '../src/components/ColorPanel.vue'
import Menu from '../src/components/Menu.vue'
import MenuItem from '../src/components/MenuItem.vue'
import Submenu from '../src/components/Submenu.vue'
import { NB_PHONE_TOUCH_QUERY } from '../src/composables/usePhoneLayout.composable'

/**
 * NbColorPanel: presets, then hue, saturation and lightness, then the hex
 * field. The hex string is the value, `update:modelValue` follows every move
 * and `change` reports each commit once.
 */

const PRESETS = [
  { value: '#2f6fde', label: 'Blue' },
  { value: '#0f8a7e', label: 'Teal' },
  { value: '#da1e28', label: 'Red' },
]

// The real grid and label: the strip's swatches are NbGrid buttons, and the
// suite's stub would report each click twice.
const REAL = { NbGrid: false, NbLabel: false }

function mountPanel(props: Record<string, unknown> = {}) {
  return mount(ColorPanel, {
    props: { modelValue: '#2f6fde', swatches: PRESETS, ...props },
    attachTo: document.body,
    global: { stubs: REAL },
  })
}

function key(target: EventTarget, k: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key: k,
    bubbles: true,
    cancelable: true,
    ...init,
  })
  target.dispatchEvent(event)
  return event
}

const radios = (w: ReturnType<typeof mountPanel>) => w.findAll('[role="radio"]')
const handles = (w: ReturnType<typeof mountPanel>) =>
  w.findAll('[role="slider"]')
const hexInput = (w: ReturnType<typeof mountPanel>) =>
  w.find<HTMLInputElement>('.nb-color-panel__hex input')

afterEach(() => {
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('NbColorPanel: parts', () => {
  it('shows presets, three sliders and the hex field', () => {
    const w = mountPanel({ label: 'Primary color' })
    expect(radios(w)).toHaveLength(3)
    expect(handles(w)).toHaveLength(3)
    expect(hexInput(w).element.value).toBe('#2f6fde')
    // One name for the strip and the panel.
    const group = w.find('.nb-color-panel')
    expect(group.attributes('role')).toBe('group')
    const labelId = group.attributes('aria-labelledby')!
    expect(w.find('[role="radiogroup"]').attributes('aria-labelledby')).toBe(
      labelId,
    )
    expect(document.getElementById(labelId)?.textContent?.trim()).toBe(
      'Primary color',
    )
    w.unmount()
  })

  it('gives each slider its number input and bounds at md, and neither at sm', () => {
    const md = mountPanel()
    expect(md.findAll('.nb-slider__input')).toHaveLength(3)
    expect(md.findAll('.nb-slider__track-label')).toHaveLength(6)
    md.unmount()
    const sm = mountPanel({ size: 'sm' })
    expect(sm.findAll('.nb-slider__input')).toHaveLength(0)
    expect(sm.findAll('.nb-slider__track-label')).toHaveLength(0)
    expect(sm.findAll('.nb-slider--sm')).toHaveLength(3)
    expect(sm.find('.nb-text-input--sm').exists()).toBe(true)
    sm.unmount()
  })

  it('names the sliders and reads their values in words', () => {
    const w = mountPanel()
    const [hue, sat, light] = handles(w)
    expect(hue.attributes('aria-valuetext')).toBe('218 degrees')
    expect(sat.attributes('aria-valuetext')).toBe('73 percent')
    expect(light.attributes('aria-valuetext')).toBe('53 percent')
    const labels = w.findAll('.nb-slider__label').map((l) => l.text())
    expect(labels).toEqual(['Hue', 'Saturation', 'Lightness'])
    w.unmount()
  })

  it('paints each track with its own scale', () => {
    const w = mountPanel()
    const tracks = w.findAll('.nb-slider__track')
    expect(tracks[0].attributes('style')).toContain('linear-gradient')
    // Grey to full colour at the current lightness, and black through the
    // current hue to white (jsdom writes hsl() back as rgb()).
    expect(tracks[1].attributes('style')).toContain(
      'linear-gradient(to right, rgb(135, 135, 135), rgb(',
    )
    expect(tracks[2].attributes('style')).toMatch(
      /linear-gradient\(to right, rgb\(0, 0, 0\), rgb\(.*\), rgb\(255, 255, 255\)\)/,
    )
    expect(w.findAll('.nb-slider__track__fill')).toHaveLength(0)
    w.unmount()
  })

  it('is presets only with custom off', () => {
    const w = mountPanel({ custom: false, label: 'Color' })
    expect(radios(w)).toHaveLength(3)
    expect(handles(w)).toHaveLength(0)
    expect(w.find('.nb-color-panel__hex').exists()).toBe(false)
    expect(w.find('.nb-color-panel').attributes('role')).toBeUndefined()
    w.unmount()
  })

  it('is free choice only with no swatches, and draws its own label', () => {
    const w = mountPanel({ swatches: [], label: 'Fill' })
    expect(w.find('[role="radiogroup"]').exists()).toBe(false)
    const labelId = w.find('.nb-color-panel').attributes('aria-labelledby')!
    expect(document.getElementById(labelId)?.textContent?.trim()).toBe('Fill')
    w.unmount()
  })

  it('reads presets from strings and options, and leaves out non colours', () => {
    const w = mountPanel({
      swatches: [
        '#ABC',
        { value: 'brand', color: '#112233', label: 'Ink' },
        'blue',
      ],
    })
    const names = radios(w).map((r) => r.attributes('aria-label'))
    expect(names).toEqual(['Color #aabbcc', 'Ink'])
    w.unmount()
  })
})

describe('NbColorPanel: presets', () => {
  it('checks the preset that matches the value', () => {
    const w = mountPanel({ modelValue: '#0F8A7E' })
    expect(radios(w).map((r) => r.attributes('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
    ])
    w.unmount()
  })

  it('checks none for a custom colour, and offers no "No color" unless nullable', () => {
    const w = mountPanel({ modelValue: '#123456' })
    expect(
      radios(w).every((r) => r.attributes('aria-checked') === 'false'),
    ).toBe(true)
    expect(radios(w)).toHaveLength(3)
    w.unmount()
    const empty = mountPanel({ modelValue: null })
    expect(radios(empty)).toHaveLength(3)
    empty.unmount()
  })

  it('picks a preset: the value, then a change', async () => {
    const w = mountPanel()
    await radios(w)[2].trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([['#da1e28']])
    expect(w.emitted('change')).toEqual([['#da1e28']])
    expect(hexInput(w).element.value).toBe('#da1e28')
    w.unmount()
  })

  it('reports a change when the chosen preset is picked again', async () => {
    const w = mountPanel()
    await radios(w)[0].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('change')).toEqual([['#2f6fde']])
    w.unmount()
  })

  it('offers "No color" when nullable, which sets null', async () => {
    const w = mountPanel({ nullable: true })
    const first = radios(w)[0]
    expect(first.attributes('aria-label')).toBe('No color')
    await first.trigger('click')
    expect(w.emitted('update:modelValue')).toEqual([[null]])
    expect(w.emitted('change')).toEqual([[null]])
    expect(hexInput(w).element.value).toBe('')
    w.unmount()
  })

  it('is one Tab stop, with the arrow keys between swatches', async () => {
    const w = mountPanel()
    await nextTick()
    await nextTick()
    const tabStops = radios(w).filter((r) => r.attributes('tabindex') === '0')
    expect(tabStops).toHaveLength(1)
    w.unmount()
  })
})

describe('NbColorPanel: sliders', () => {
  it('moves the colour live and commits on each key press', async () => {
    const w = mountPanel()
    key(handles(w)[0].element, 'PageUp')
    await Promise.resolve()
    await nextTick()
    const updates = w.emitted('update:modelValue')!
    expect(updates).toHaveLength(1)
    const next = updates[0][0] as string
    expect(next).toMatch(/^#[0-9a-f]{6}$/)
    expect(next).not.toBe('#2f6fde')
    expect(w.emitted('change')).toEqual([[next]])
    expect(hexInput(w).element.value).toBe(next)
    expect(handles(w)[0].attributes('aria-valuetext')).toBe('228 degrees')
    w.unmount()
  })

  it('does not move the other sliders through a rounding round trip', async () => {
    const w = mountPanel()
    const before = handles(w).map((h) => h.attributes('aria-valuenow'))
    for (let i = 0; i < 5; i++) {
      key(handles(w)[0].element, 'ArrowRight')
      await nextTick()
    }
    const after = handles(w).map((h) => h.attributes('aria-valuenow'))
    expect(after[0]).toBe(String(Number(before[0]) + 5))
    expect(after.slice(1)).toEqual(before.slice(1))
    w.unmount()
  })

  it('commits what a number input changed when focus leaves it', async () => {
    const w = mountPanel()
    const input = w.find<HTMLInputElement>('.nb-slider__input input')
    await input.setValue('100')
    await input.trigger('change')
    expect(w.emitted('update:modelValue')).toBeTruthy()
    expect(w.emitted('change')).toBeUndefined()
    await input.trigger('focusout')
    expect(w.emitted('change')).toHaveLength(1)
    // Leaving again with nothing new reports nothing.
    await hexInput(w).trigger('focusout')
    expect(w.emitted('change')).toHaveLength(1)
    w.unmount()
  })
})

describe('NbColorPanel: hex field', () => {
  it('commits a valid hex on Enter, normalised', async () => {
    const w = mountPanel()
    await hexInput(w).setValue('#ABC')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    key(hexInput(w).element, 'Enter')
    await nextTick()
    expect(w.emitted('update:modelValue')).toEqual([['#aabbcc']])
    expect(w.emitted('change')).toEqual([['#aabbcc']])
    expect(hexInput(w).element.value).toBe('#aabbcc')
    w.unmount()
  })

  it('commits on blur, only when the value changed', async () => {
    const w = mountPanel()
    await hexInput(w).trigger('blur')
    expect(w.emitted('change')).toBeUndefined()
    await hexInput(w).setValue('0f8a7e')
    await hexInput(w).trigger('blur')
    expect(w.emitted('change')).toEqual([['#0f8a7e']])
    // The matching preset is now checked.
    expect(radios(w)[1].attributes('aria-checked')).toBe('true')
    w.unmount()
  })

  it('shows an error for an invalid hex and keeps the value', async () => {
    const w = mountPanel()
    await hexInput(w).setValue('#12')
    key(hexInput(w).element, 'Enter')
    await nextTick()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('change')).toBeUndefined()
    expect(hexInput(w).attributes('aria-invalid')).toBe('true')
    expect(w.text()).toContain('Use six hex digits, for example #2f6fde.')
    w.unmount()
  })

  it('treats an emptied field as invalid unless nullable', async () => {
    const w = mountPanel()
    await hexInput(w).setValue('')
    await hexInput(w).trigger('blur')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(hexInput(w).attributes('aria-invalid')).toBe('true')
    w.unmount()
    const n = mountPanel({ nullable: true })
    await hexInput(n).setValue('')
    await hexInput(n).trigger('blur')
    expect(n.emitted('update:modelValue')).toEqual([[null]])
    expect(n.emitted('change')).toEqual([[null]])
    n.unmount()
  })

  it('restores the value on Escape, and spends the key only then', async () => {
    const w = mountPanel()
    await hexInput(w).setValue('#zz')
    const spent = key(hexInput(w).element, 'Escape')
    await nextTick()
    expect(spent.defaultPrevented).toBe(true)
    expect(hexInput(w).element.value).toBe('#2f6fde')
    expect(hexInput(w).attributes('aria-invalid')).toBeUndefined()
    const left = key(hexInput(w).element, 'Escape')
    expect(left.defaultPrevented).toBe(false)
    w.unmount()
  })
})

describe('NbColorPanel: value from outside', () => {
  it('follows v-model without emitting', async () => {
    const w = mountPanel()
    await w.setProps({ modelValue: '#DA1E28' })
    expect(hexInput(w).element.value).toBe('#da1e28')
    expect(radios(w)[2].attributes('aria-checked')).toBe('true')
    expect(handles(w)[0].attributes('aria-valuenow')).toBe('357')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(w.emitted('change')).toBeUndefined()
    // A blur after that reports nothing: it is not a change.
    await hexInput(w).trigger('blur')
    expect(w.emitted('change')).toBeUndefined()
    w.unmount()
  })

  it('works with v-model two ways', async () => {
    const w = mount(
      {
        components: { ColorPanel },
        setup: () => ({ c: ref<string | null>('#2f6fde'), PRESETS }),
        template: `<div><ColorPanel v-model="c" :swatches="PRESETS" /><output>{{ c }}</output></div>`,
      },
      { attachTo: document.body, global: { stubs: REAL } },
    )
    await w.findAll('[role="radio"]')[1].trigger('click')
    expect(w.find('output').text()).toBe('#0f8a7e')
    w.unmount()
  })
})

describe('NbColorPanel: announcing', () => {
  it('reads the committed colour once, after the presses stop', async () => {
    vi.useFakeTimers()
    const w = mountPanel()
    const live = () => w.find('[aria-live="polite"]').text()
    key(handles(w)[0].element, 'ArrowRight')
    key(handles(w)[0].element, 'ArrowRight')
    await Promise.resolve()
    await nextTick()
    expect(live()).toBe('')
    vi.advanceTimersByTime(500)
    await nextTick()
    expect(live()).toBe(`Color ${hexInput(w).element.value}`)
    w.unmount()
  })
})

describe('NbColorPanel: disabled and read only', () => {
  it('disables every control', () => {
    const w = mountPanel({ disabled: true })
    expect(radios(w).every((r) => r.attributes('disabled') !== undefined)).toBe(
      true,
    )
    expect(
      handles(w).every((h) => h.attributes('aria-disabled') === 'true'),
    ).toBe(true)
    expect(hexInput(w).attributes('disabled')).toBeDefined()
    w.unmount()
  })

  it('changes nothing when read only', async () => {
    const w = mountPanel({ readonly: true })
    expect(hexInput(w).attributes('readonly')).toBeDefined()
    await radios(w)[1].trigger('click')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })
})

describe('NbColorPanel: keys inside other surfaces', () => {
  it('keeps a slider or field arrow key in the panel', () => {
    const w = mountPanel()
    const outside = vi.fn()
    document.body.addEventListener('keydown', outside)
    key(handles(w)[0].element, 'ArrowUp')
    key(hexInput(w).element, 'Home')
    expect(outside).not.toHaveBeenCalled()
    // Escape is never kept: the popover or menu around it needs it.
    key(handles(w)[0].element, 'Escape')
    expect(outside).toHaveBeenCalledTimes(1)
    document.body.removeEventListener('keydown', outside)
    w.unmount()
  })

  it('keeps a Tab between its own controls, and lets one off the end go', () => {
    const w = mountPanel({ size: 'sm' })
    const outside = vi.fn()
    document.body.addEventListener('keydown', outside)
    key(handles(w)[0].element, 'Tab')
    expect(outside).not.toHaveBeenCalled()
    key(hexInput(w).element, 'Tab')
    expect(outside).toHaveBeenCalledTimes(1)
    key(radios(w)[0].element, 'Tab', { shiftKey: true })
    expect(outside).toHaveBeenCalledTimes(2)
    document.body.removeEventListener('keydown', outside)
    w.unmount()
  })

  it('is one stop in a menu, between the entries around it', async () => {
    const w = mount(
      {
        components: { ColorPanel, Menu, MenuItem },
        setup: () => ({ c: ref('#0f8a7e'), PRESETS }),
        template: `
          <Menu :open="true">
            <MenuItem label="Rename" />
            <li role="none"><ColorPanel v-model="c" :swatches="PRESETS" :custom="false" label="Color" size="sm" /></li>
            <MenuItem label="Delete" />
          </Menu>`,
      },
      { attachTo: document.body, global: { stubs: REAL } },
    )
    await nextTick()
    await nextTick()
    const [rename, del] = Array.from(
      document.querySelectorAll<HTMLElement>('[role="menuitem"]'),
    )
    const swatch = () =>
      document.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')!
    expect(swatch().getAttribute('aria-label')).toBe('Teal')

    rename.focus()
    key(rename, 'ArrowDown')
    expect(document.activeElement).toBe(swatch())
    key(swatch(), 'ArrowDown')
    expect(document.activeElement).toBe(del)
    key(del, 'ArrowUp')
    expect(document.activeElement).toBe(swatch())
    key(swatch(), 'ArrowUp')
    expect(document.activeElement).toBe(rename)
    // Left and Right stay with the swatches.
    rename.focus()
    key(rename, 'ArrowDown')
    key(swatch(), 'ArrowRight')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Red')
    w.unmount()
  })
})

describe('NbColorPanel: in a submenu', () => {
  it('takes focus when the submenu opens from the keyboard', async () => {
    const w = mount(
      {
        components: { ColorPanel, Menu, MenuItem, Submenu },
        setup: () => ({ c: ref('#0f8a7e') }),
        template: `
          <Menu :open="true">
            <MenuItem label="Rename" />
            <Submenu label="Custom color...">
              <li role="none"><ColorPanel v-model="c" size="sm" /></li>
            </Submenu>
          </Menu>`,
      },
      { attachTo: document.body, global: { stubs: REAL } },
    )
    await nextTick()
    const trigger = document.querySelector<HTMLElement>('.nb-submenu-trigger')!
    trigger.focus()
    key(trigger, 'ArrowRight')
    await nextTick()
    await nextTick()
    await nextTick()
    const hue = document.querySelector<HTMLElement>(
      '.nb-submenu [role="slider"]',
    )
    expect(hue).not.toBeNull()
    expect(document.activeElement).toBe(hue)
    // Left on the slider moves the hue, and does not close the submenu.
    key(hue!, 'ArrowLeft')
    await nextTick()
    expect(document.querySelector('.nb-submenu')).not.toBeNull()
    expect(
      w.findComponent(ColorPanel).emitted('update:modelValue'),
    ).toBeTruthy()
    w.unmount()
  })
})

describe('NbColorPanel: phone touch sizes', () => {
  /** The compiled rules of the panel, with the media query each sits in. */
  function rules() {
    const path = join(__dirname, '../src/components/ColorPanel.vue')
    const { descriptor } = parse(readFileSync(path, 'utf8'))
    const css = descriptor.styles
      .map((s) => compileString(s.content, { url: pathToFileURL(path) }).css)
      .join('\n')
      .replace(/\/\*[\s\S]*?\*\//g, '')
    const out: { media: string | null; selector: string; body: string }[] = []
    const walk = (text: string, media: string | null) => {
      let i = 0
      while (i < text.length) {
        const open = text.indexOf('{', i)
        if (open === -1) break
        const head = text.slice(i, open).trim()
        let depth = 1
        let j = open + 1
        while (depth && j < text.length) {
          if (text[j] === '{') depth++
          else if (text[j] === '}') depth--
          j++
        }
        const inner = text.slice(open + 1, j - 1)
        if (head.startsWith('@media')) walk(inner, head.slice(6).trim())
        else if (!head.startsWith('@'))
          out.push({ media, selector: head, body: inner })
        i = j
      }
    }
    walk(css, null)
    return out
  }

  const touch = (m: string | null) =>
    !!m && m.replace(/\s+/g, '') === NB_PHONE_TOUCH_QUERY.replace(/\s+/g, '')

  it('grows swatches and slider handles to 44px on a phone touch screen', () => {
    const all = rules()
    const swatch = all.find(
      (r) => touch(r.media) && r.selector.includes('nb-color-strip-color'),
    )
    expect(swatch?.body).toContain('width: 44px')
    const handle = all.find(
      (r) => touch(r.media) && r.selector.includes('nb-slider__track__handle'),
    )
    expect(handle?.body).toMatch(/inset-block: min\(0px, .*44px/)
  })

  it('changes no size outside the phone touch query', () => {
    for (const rule of rules().filter((r) => !touch(r.media))) {
      expect(rule.body).not.toContain('44px')
      expect(rule.body).not.toContain('!important')
    }
  })
})
