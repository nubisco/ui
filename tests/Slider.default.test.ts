import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parse } from 'vue/compiler-sfc'
import { compileString } from 'sass-embedded'
import Slider from '../src/components/Slider.vue'

/**
 * The render every product gets without opting into `trackFill` or
 * `valueText`, pinned.
 *
 * The snapshots were recorded from 5.72.1, before either prop existed, and
 * they hold the markup of each configuration and the compiled styles. A
 * product that sets neither prop must keep this markup and these styles byte
 * for byte, which is what "pixel for pixel" means for a component whose only
 * inputs to the screen are its DOM and its CSS. Stagewright rides on this.
 *
 * If one of these fails, the change moved an existing product. Do not update
 * the snapshot to make it pass. Gate the change behind a prop instead.
 *
 * One change since is allowed, and it is attributes only: the number field
 * beside the track is named after its handle (`aria-label` or
 * `aria-labelledby` on its `<input>`). `withoutFieldNames` takes exactly those
 * two attributes off the `<input>` elements and nothing else, so everything
 * else is still compared to the recorded markup byte for byte. The two range
 * configurations at the end were recorded from 5.75.0, before that change.
 */

const CONFIGS: Record<string, Record<string, unknown>> = {
  default: {},
  'label and value': { label: 'Volume', modelValue: 40 },
  'range with label': {
    label: 'Price',
    range: true,
    modelValue: [200, 800],
    min: 0,
    max: 1000,
    step: 10,
  },
  'fluid, small, no bounds': {
    label: 'Gain',
    variant: 'fluid',
    size: 'sm',
    showBounds: false,
    modelValue: 3,
  },
  'no input, disabled': { showInput: false, disabled: true, modelValue: 70 },
  error: { label: 'Budget', error: 'Value exceeds limit', modelValue: 90 },
  warning: { label: 'Budget', warning: 'Approaching limit', modelValue: 80 },
  'range, no label': { range: true, modelValue: [20, 60] },
  'range, fluid, disabled': {
    label: 'Window',
    range: true,
    variant: 'fluid',
    disabled: true,
    modelValue: [10, 90],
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

/**
 * The names the number fields gained, taken off again.
 *
 * Only `<input>` tags are touched, and no `<input>` carried either attribute
 * before, so this strips what was added and cannot hide anything that was
 * there.
 */
function withoutFieldNames(html: string): string {
  return html.replace(/<input\b[^>]*>/g, (tag) =>
    tag.replace(/ aria-label(?:ledby)?="[^"]*"/g, ''),
  )
}

/**
 * The compiled styles, less the rules only a painted track can match.
 *
 * `.nb-slider--track-fill` is set only when `trackFill` is, so its rules
 * never apply to a slider without it. Every other rule is compared as is.
 */
function compiledStyles(): string {
  const path = join(__dirname, '../src/components/Slider.vue')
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
  // Expanded output puts each rule on its own lines, with no nesting left.
  return css.replace(/^[^{}\n]*nb-slider--track-fill[^{]*\{[^}]*\}\n*/gm, '')
}

describe('NbSlider default render', () => {
  for (const [name, props] of Object.entries(CONFIGS)) {
    it(`is unchanged: ${name}`, () => {
      wrapper = mount(Slider, { props, attachTo: document.body, ...REAL })
      expect(withoutFieldNames(stable(wrapper.html()))).toMatchSnapshot()
    })
  }

  it('names each number field as its handle is named', () => {
    const cases: [Record<string, unknown>, string[]][] = [
      [{ label: 'Volume', modelValue: 40 }, ['labelledby:slider-ID-label']],
      [
        { label: 'Price', range: true, modelValue: [200, 800], max: 1000 },
        [
          'labelledby:slider-ID-label slider-ID-low',
          'labelledby:slider-ID-label slider-ID-high',
        ],
      ],
      [
        { range: true, modelValue: [20, 60] },
        ['label:Minimum', 'label:Maximum'],
      ],
      [{ modelValue: 40 }, ['none']],
    ]
    for (const [props, want] of cases) {
      wrapper = mount(Slider, { props, attachTo: document.body, ...REAL })
      const name = (el: Element) => {
        const by = el.getAttribute('aria-labelledby')
        const label = el.getAttribute('aria-label')
        if (by) return `labelledby:${stable(by)}`
        return label ? `label:${label}` : 'none'
      }
      const handles = wrapper
        .findAll('[role="slider"]')
        .map((h) => name(h.element))
      const fields = wrapper
        .findAll('.nb-number-input__field')
        .map((f) => name(f.element))
      expect(fields).toEqual(want)
      expect(fields).toEqual(handles)
      wrapper.unmount()
      wrapper = null
    }
  })

  it('keeps its compiled styles', () => {
    expect(compiledStyles()).toMatchSnapshot()
  })

  it('emits what it emitted for keys, pointer and the number field', async () => {
    wrapper = mount(Slider, {
      props: { modelValue: 10, label: 'Volume' },
      attachTo: document.body,
      ...REAL,
    })
    const handle = wrapper.find('[role="slider"]')
    for (const key of ['ArrowRight', 'ArrowUp', 'PageUp', 'End', 'Tab']) {
      await handle.trigger('keydown', { key })
    }
    expect(wrapper.emitted('update:modelValue')!.map((e) => e[0])).toEqual([
      11, 11, 20, 100,
    ])
    expect(wrapper.emitted('change')!.map((e) => e[0])).toEqual([
      11, 11, 20, 100,
    ])
  })
})
