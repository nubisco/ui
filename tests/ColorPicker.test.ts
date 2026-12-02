import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ColorPicker from '../src/components/ColorPicker.vue'

const mountPicker = (props: Record<string, unknown> = {}) =>
  mount(ColorPicker, {
    props: { label: 'Brand color', ...props },
    attachTo: document.body,
  })

const ranges = (w: ReturnType<typeof mountPicker>) =>
  w.findAll('input[type="range"]')

describe('NbColorPicker', () => {
  it('shows the model value on the sliders and in the hex field', () => {
    const w = mountPicker({ modelValue: '#ff0000' })
    const [h, s, l] = ranges(w)
    expect((h!.element as HTMLInputElement).value).toBe('0')
    expect((s!.element as HTMLInputElement).value).toBe('100')
    expect((l!.element as HTMLInputElement).value).toBe('50')
    expect(
      (w.find('input:not([type="range"])').element as HTMLInputElement).value,
    ).toBe('#ff0000')
    w.unmount()
  })

  it('emits #rrggbb when a slider moves', async () => {
    const w = mountPicker({ modelValue: '#ff0000' })
    await ranges(w)[0]!.setValue('240')
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['#0000ff'])
    w.unmount()
  })

  it('takes a typed hex once it is complete, and never a half-typed one', async () => {
    const w = mountPicker({ modelValue: '#000000' })
    const hex = w.find('input:not([type="range"])')
    await hex.setValue('#12')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    await hex.setValue('#5C35C4')
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['#5c35c4'])
    expect(w.emitted('change')!.at(-1)).toEqual(['#5c35c4'])
    w.unmount()
  })

  it('says so when the hex field is left invalid', async () => {
    const w = mountPicker({ modelValue: '#000000' })
    const hex = w.find('input:not([type="range"])')
    await hex.setValue('nope')
    await hex.trigger('blur')
    expect(w.text()).toContain('six hex digits')
    w.unmount()
  })

  it('names every control and the group', () => {
    const w = mountPicker()
    const group = w.find('[role="group"]')
    const labelId = group.attributes('aria-labelledby')
    expect(w.find(`#${labelId}`).text()).toBe('Brand color')
    for (const range of ranges(w)) {
      const id = range.attributes('id')
      expect(w.find(`label[for="${id}"]`).exists()).toBe(true)
      expect(range.attributes('aria-valuetext')).toBeTruthy()
    }
    w.unmount()
  })

  it('offers swatches as one radio group with a single tab stop and arrow keys', async () => {
    const w = mountPicker({
      modelValue: '#214da6',
      swatches: ['#5c35c4', '#214da6', 'not a color', '#5C35C4'],
    })
    const radios = w.findAll('[role="radio"]')
    // The invalid one and the duplicate are skipped.
    expect(radios).toHaveLength(2)
    expect(radios[1]!.attributes('aria-checked')).toBe('true')
    expect(radios.map((r) => r.attributes('tabindex'))).toEqual(['-1', '0'])
    await radios[1]!.trigger('keydown', { key: 'ArrowRight' })
    expect(w.emitted('update:modelValue')!.at(-1)).toEqual(['#5c35c4'])
    w.unmount()
  })

  it('follows a new model value from outside', async () => {
    const w = mountPicker({ modelValue: '#000000' })
    await w.setProps({ modelValue: '#00ff00' })
    expect((ranges(w)[0]!.element as HTMLInputElement).value).toBe('120')
    w.unmount()
  })

  it('keeps every control off when disabled', () => {
    const w = mountPicker({ disabled: true, swatches: ['#5c35c4'] })
    for (const el of w.findAll('input, button')) {
      expect(el.attributes('disabled')).toBeDefined()
    }
    w.unmount()
  })

  it('describes the group by its message', () => {
    const w = mountPicker({ error: 'Pick a darker color.' })
    const id = w.find('[role="group"]').attributes('aria-describedby')
    expect(w.find(`#${id}`).text()).toContain('Pick a darker color.')
    w.unmount()
  })
})
