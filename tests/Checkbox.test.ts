import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Checkbox from '../src/components/Checkbox.vue'

describe('Checkbox', () => {
  it('renders as a label element', () => {
    const wrapper = mount(Checkbox)
    expect(wrapper.element.tagName.toLowerCase()).toBe('label')
  })

  it('renders unchecked by default', () => {
    const wrapper = mount(Checkbox)
    const input = wrapper.find('input[type="checkbox"]')
    expect(input.element.checked).toBe(false)
  })

  it('renders checked when modelValue is true', () => {
    const wrapper = mount(Checkbox, { props: { modelValue: true } })
    const input = wrapper.find('input[type="checkbox"]')
    expect(input.element.checked).toBe(true)
  })

  it('shows check svg when checked and not indeterminate', () => {
    const wrapper = mount(Checkbox, { props: { modelValue: true } })
    expect(wrapper.find('.nb-checkbox__check').exists()).toBe(true)
    expect(wrapper.find('.nb-checkbox__dash').exists()).toBe(false)
  })

  it('shows dash when indeterminate', () => {
    const wrapper = mount(Checkbox, {
      props: { modelValue: false, indeterminate: true },
    })
    expect(wrapper.find('.nb-checkbox__dash').exists()).toBe(true)
    expect(wrapper.find('.nb-checkbox__check').exists()).toBe(false)
  })

  it('shows label when label prop is provided', () => {
    const wrapper = mount(Checkbox, { props: { label: 'Accept terms' } })
    expect(wrapper.find('.nb-checkbox__label').text()).toBe('Accept terms')
  })

  it('adds nothing to the markup without a helper', () => {
    const wrapper = mount(Checkbox, { props: { label: 'Accept terms' } })
    expect(wrapper.find('.nb-checkbox__text').exists()).toBe(false)
    const input = wrapper.find('input')
    expect(input.attributes('aria-labelledby')).toBeUndefined()
    expect(input.attributes('aria-describedby')).toBeUndefined()
    expect(wrapper.find('.nb-checkbox__label').attributes('id')).toBeUndefined()
  })

  it('shows a helper under the label, as a description and not part of the name', () => {
    const wrapper = mount(Checkbox, {
      props: { label: 'Operate devices', helper: 'Switch and open things.' },
    })
    const label = wrapper.find('.nb-checkbox__label')
    const helper = wrapper.find('.nb-checkbox__helper')
    expect(label.text()).toBe('Operate devices')
    expect(helper.text()).toBe('Switch and open things.')
    const input = wrapper.find('input')
    expect(input.attributes('aria-labelledby')).toBe(label.attributes('id'))
    expect(input.attributes('aria-describedby')).toBe(helper.attributes('id'))
  })

  it('ignores a helper without a label', () => {
    const wrapper = mount(Checkbox, {
      props: { helper: 'Orphan' },
      slots: { default: '<span class="custom">Custom</span>' },
    })
    expect(wrapper.find('.nb-checkbox__helper').exists()).toBe(false)
    expect(wrapper.find('.custom').exists()).toBe(true)
  })

  it('renders slot content when no label prop', () => {
    const wrapper = mount(Checkbox, {
      slots: { default: '<span class="custom">Custom</span>' },
    })
    expect(wrapper.find('.custom').exists()).toBe(true)
  })

  it('applies disabled class when disabled', () => {
    const wrapper = mount(Checkbox, { props: { disabled: true } })
    expect(wrapper.classes()).toContain('nb-checkbox--disabled')
  })

  it('emits update:modelValue with true on check', async () => {
    const wrapper = mount(Checkbox, { props: { modelValue: false } })
    const input = wrapper.find('input[type="checkbox"]')
    input.element.checked = true
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([true])
  })

  it('does not emit when disabled', async () => {
    const wrapper = mount(Checkbox, {
      props: { modelValue: false, disabled: true },
    })
    const input = wrapper.find('input[type="checkbox"]')
    input.element.checked = true
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
