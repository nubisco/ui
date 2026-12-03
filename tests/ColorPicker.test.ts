import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import ColorPicker from '../src/components/ColorPicker.vue'
import Modal from '../src/components/Modal.vue'

/**
 * NbColorPicker: a hex field with the colour as its leading mark, and a
 * palette button that opens an NbColorPanel in an NbPopover.
 */

const PRESETS = [
  { value: '#2f6fde', label: 'Blue' },
  { value: '#0f8a7e', label: 'Teal' },
]

const REAL = { NbGrid: false, NbLabel: false }

function mountPicker(props: Record<string, unknown> = {}) {
  return mount(ColorPicker, {
    props: {
      modelValue: '#2f6fde',
      label: 'Primary color',
      swatches: PRESETS,
      ...props,
    },
    attachTo: document.body,
    global: { stubs: REAL },
  })
}

const flush = async () => {
  await nextTick()
  await nextTick()
}

function key(target: EventTarget, k: string) {
  const event = new KeyboardEvent('keydown', {
    key: k,
    bubbles: true,
    cancelable: true,
  })
  target.dispatchEvent(event)
  return event
}

const field = (w: ReturnType<typeof mountPicker>) =>
  w.find<HTMLInputElement>('input.nb-text-input__field')
const button = (w: ReturnType<typeof mountPicker>) =>
  w.find('.nb-color-picker__button')
const dialog = () =>
  document.body.querySelector<HTMLElement>('.nb-popover__surface')

afterEach(() => {
  document.body.innerHTML = ''
})

describe('NbColorPicker', () => {
  it('is a labelled field with the colour as its leading mark', () => {
    const w = mountPicker()
    expect(field(w).element.value).toBe('#2f6fde')
    const id = field(w).attributes('id')!
    expect(document.querySelector(`label[for="${id}"]`)?.textContent).toContain(
      'Primary color',
    )
    const swatch = w.find('.nb-text-input__leading .nb-color-picker__swatch')
    expect(swatch.attributes('style')).toContain('background-color')
    expect(swatch.attributes('aria-hidden')).toBe('true')
    w.unmount()
  })

  it('names the palette button after the field, as a dialog trigger', () => {
    const w = mountPicker()
    const b = button(w)
    expect(b.attributes('aria-label') ?? b.text()).toContain(
      'Choose primary color',
    )
    expect(b.attributes('aria-haspopup')).toBe('dialog')
    expect(b.attributes('aria-expanded')).toBe('false')
    w.unmount()
  })

  it('opens a panel in a popover named by the label', async () => {
    const w = mountPicker()
    await button(w).trigger('click')
    await flush()
    const surface = dialog()!
    expect(surface.getAttribute('role')).toBe('dialog')
    expect(surface.getAttribute('aria-label')).toBe('Primary color')
    expect(surface.querySelector('.nb-color-panel--sm')).not.toBeNull()
    expect(surface.querySelectorAll('[role="radio"]')).toHaveLength(2)
    expect(button(w).attributes('aria-expanded')).toBe('true')
    w.unmount()
  })

  it('takes the panel’s value live, and its commit as a change', async () => {
    const w = mountPicker()
    await button(w).trigger('click')
    await flush()
    dialog()!.querySelectorAll<HTMLElement>('[role="radio"]')[1].click()
    await flush()
    expect(w.emitted('update:modelValue')).toEqual([['#0f8a7e']])
    expect(w.emitted('change')).toEqual([['#0f8a7e']])
    expect(field(w).element.value).toBe('#0f8a7e')
    w.unmount()
  })

  it('commits a typed hex on Enter, normalised', async () => {
    const w = mountPicker()
    await field(w).setValue('ABC')
    key(field(w).element, 'Enter')
    await flush()
    expect(w.emitted('update:modelValue')).toEqual([['#aabbcc']])
    expect(w.emitted('change')).toEqual([['#aabbcc']])
    expect(field(w).element.value).toBe('#aabbcc')
    w.unmount()
  })

  it('commits on blur, and reports nothing when nothing changed', async () => {
    const w = mountPicker()
    await field(w).trigger('blur')
    expect(w.emitted('change')).toBeUndefined()
    await field(w).setValue('#0F8A7E')
    await field(w).trigger('blur')
    expect(w.emitted('change')).toEqual([['#0f8a7e']])
    w.unmount()
  })

  it('shows the field’s error for an invalid hex and keeps the value', async () => {
    const w = mountPicker()
    await field(w).setValue('nope')
    key(field(w).element, 'Enter')
    await flush()
    expect(w.emitted('update:modelValue')).toBeUndefined()
    expect(field(w).attributes('aria-invalid')).toBe('true')
    expect(w.text()).toContain('Use six hex digits, for example #2f6fde.')
    // The leading mark still shows the kept value.
    expect(w.find('.nb-color-picker__swatch').attributes('style')).toContain(
      'background-color',
    )
    w.unmount()
  })

  it('lets the error prop show when nothing typed is wrong', () => {
    const w = mountPicker({ error: 'Pick a darker color.' })
    expect(w.text()).toContain('Pick a darker color.')
    w.unmount()
  })

  it('restores the value on Escape, and spends the key only then', async () => {
    const w = mountPicker()
    await field(w).setValue('#12')
    const spent = key(field(w).element, 'Escape')
    await flush()
    expect(spent.defaultPrevented).toBe(true)
    expect(field(w).element.value).toBe('#2f6fde')
    expect(field(w).attributes('aria-invalid')).toBeUndefined()
    expect(key(field(w).element, 'Escape').defaultPrevented).toBe(false)
    w.unmount()
  })

  it('an Escape that restores does not close a dialog around it', async () => {
    let closed = 0
    const w = mount(
      {
        components: { ColorPicker, Modal },
        setup: () => ({ c: ref('#2f6fde'), onClose: () => closed++ }),
        template: `<Modal :open="true" title="Brand" @close="onClose"><ColorPicker v-model="c" label="Primary color" /></Modal>`,
      },
      { attachTo: document.body, global: { stubs: REAL } },
    )
    await flush()
    const input = document.querySelector<HTMLInputElement>(
      '.nb-color-picker input',
    )!
    input.value = '#zz'
    input.dispatchEvent(new Event('input'))
    await flush()
    key(input, 'Escape')
    await flush()
    expect(closed).toBe(0)
    expect(input.value).toBe('#2f6fde')
    // With nothing to take back, the same key closes the dialog.
    key(input, 'Escape')
    expect(closed).toBe(1)
    w.unmount()
  })

  it('allows an empty field when nullable, which sets null', async () => {
    const w = mountPicker({ nullable: true })
    await field(w).setValue('')
    await field(w).trigger('blur')
    expect(w.emitted('update:modelValue')).toEqual([[null]])
    expect(w.emitted('change')).toEqual([[null]])
    expect(
      w.find('.nb-color-picker__swatch').attributes('style'),
    ).toBeUndefined()
    w.unmount()
  })

  it('follows v-model', async () => {
    const w = mountPicker()
    await w.setProps({ modelValue: '#DA1E28' })
    expect(field(w).element.value).toBe('#da1e28')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    w.unmount()
  })

  it('opens nothing when disabled or read only', () => {
    for (const p of [{ disabled: true }, { readonly: true }]) {
      const w = mountPicker(p)
      expect(button(w).attributes('disabled')).toBeDefined()
      w.unmount()
    }
  })

  it('draws the default variant only', () => {
    const w = mountPicker({ variant: 'fluid' })
    expect(w.find('.nb-text-input--default').exists()).toBe(true)
    w.unmount()
  })
})
