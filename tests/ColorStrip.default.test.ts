import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parse } from 'vue/compiler-sfc'
import { compileString } from 'sass-embedded'
import ColorStrip from '../src/components/ColorStrip.vue'

/**
 * The render every product gets without opting into `roving`, pinned.
 *
 * The snapshots were recorded from 5.72.1, before the strip had names,
 * states or `roving`, and they hold the markup of each configuration and the
 * compiled styles. Since then every swatch says what it is (a name, and a
 * checked or pressed state) and the strip says what it is (a radio group or a
 * group, named by its label). Jose agreed those are on for everyone, because
 * they change no pixel. So the comparison takes out exactly those attributes,
 * and nothing else, and every other byte must match: elements, classes,
 * styles, tabindex, all of it.
 *
 * If one of these fails, the change moved an existing product. Do not update
 * the snapshot to make it pass. Gate the change behind a prop instead.
 */

const OPTIONS = [
  { value: 'grape', color: '#5c35c4' },
  { value: 'emerald', color: '#4acf7b', label: 'Emerald' },
  { value: 'ocean', color: '#214da6' },
]

const CONFIGS: Record<string, Record<string, unknown>> = {
  default: {},
  'label and a selection': {
    label: 'Color',
    options: OPTIONS,
    modelValue: 'ocean',
  },
  'null swatch': { options: ['#ff0000', '#00ff00'], modelValue: null },
  'show null, fluid': {
    label: 'Color',
    variant: 'fluid',
    showNull: true,
    options: OPTIONS,
    modelValue: 'grape',
  },
  multiple: { allowMultiple: true, options: OPTIONS, modelValue: ['ocean'] },
  'only view': { onlyView: true, options: OPTIONS, modelValue: 'grape' },
  wrap: {
    wrap: true,
    options: ['#111111', '#222222', '#333333', '#444444', '#555555'],
  },
  'disabled option': {
    options: [{ value: 'a', color: '#123456', disabled: true }, '#abcdef'],
    modelValue: '#abcdef',
  },
}

let wrapper: ReturnType<typeof mount> | null = null

/*
 * The real siblings, not the suite's presentational stubs, so the snapshot is
 * the markup a product actually gets.
 */
const REAL = {
  global: {
    stubs: { NbGrid: false, NbLabel: false, NbIcon: false, NbMessage: false },
  },
}

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
})

/** Ids from useId() count across mounts, so they are normalised. */
function stable(html: string): string {
  return html.replace(/-v-\d+(?:-\d+)*/g, '-ID')
}

/** The markup less the accessibility attributes that are on for everyone. */
function withoutNames(root: Element): string {
  const copy = root.cloneNode(true) as Element
  copy.querySelectorAll('.nb-color-strip').forEach((strip) => {
    strip.removeAttribute('role')
    strip.removeAttribute('aria-labelledby')
  })
  copy.querySelectorAll('button.nb-color-strip-color').forEach((swatch) => {
    for (const name of ['role', 'aria-label', 'aria-checked', 'aria-pressed'])
      swatch.removeAttribute(name)
  })
  copy
    .querySelectorAll('label[id$="-label"]')
    .forEach((label) => label.removeAttribute('id'))
  return stable(copy.outerHTML)
}

describe('NbColorStrip default render', () => {
  for (const [name, props] of Object.entries(CONFIGS)) {
    it(`is unchanged: ${name}`, () => {
      wrapper = mount(ColorStrip, { props, attachTo: document.body, ...REAL })
      expect(withoutNames(wrapper.element)).toMatchSnapshot()
    })
  }

  it('keeps its compiled styles', () => {
    const path = join(__dirname, '../src/components/ColorStrip.vue')
    const { descriptor } = parse(readFileSync(path, 'utf8'))
    const css = descriptor.styles
      .map(
        (s) =>
          compileString(s.content, {
            syntax: 'scss',
            url: pathToFileURL(path),
            style: 'expanded',
          }).css,
      )
      .join('\n')
    expect(css).toMatchSnapshot()
  })

  it('keeps a Tab stop per swatch and leaves the arrow keys alone', async () => {
    wrapper = mount(ColorStrip, {
      props: { options: OPTIONS, modelValue: 'emerald' },
      attachTo: document.body,
      ...REAL,
    })
    const swatches = wrapper.findAll('button.nb-color-strip-color')
    expect(swatches.map((s) => s.attributes('tabindex'))).toEqual([
      '0',
      '0',
      '0',
    ])
    ;(swatches[0].element as HTMLElement).focus()
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    })
    swatches[0].element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(swatches[0].element)
    expect(swatches.map((s) => s.attributes('tabindex'))).toEqual([
      '0',
      '0',
      '0',
    ])
  })

  it('emits what it emitted on a click', async () => {
    wrapper = mount(ColorStrip, {
      props: { options: OPTIONS, modelValue: 'grape' },
      attachTo: document.body,
      ...REAL,
    })
    const swatches = wrapper.findAll('button.nb-color-strip-color')
    await swatches[2].trigger('click')
    await swatches[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')!.map((e) => e[0])).toEqual([
      'ocean',
      'grape',
    ])
    expect(wrapper.emitted('change')).toBeUndefined()
  })
})
