import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Slider from '../src/components/Slider.vue'

const NbLabelStub = {
  name: 'NbLabel',
  template: '<label data-testid="nb-label" v-bind="$attrs"><slot /></label>',
}

const NbMessageStub = {
  name: 'NbMessage',
  props: ['variant'],
  template:
    '<span data-testid="nb-message" :data-variant="variant"><slot /></span>',
}

const NbGridStub = {
  name: 'NbGrid',
  props: ['is', 'dir', 'align', 'justify', 'gap', 'grow', 'flex'],
  template: '<div v-bind="$attrs"><slot /></div>',
}

const NbNumberInputStub = {
  name: 'NbNumberInput',
  props: ['modelValue', 'min', 'max', 'step', 'disabled', 'size'],
  template:
    '<input data-testid="nb-number-input" type="number" :value="modelValue" :min="min" :max="max" :disabled="disabled" />',
  emits: ['update:modelValue', 'change'],
}

describe('Slider', () => {
  const createWrapper = (props = {}) =>
    mount(Slider, {
      props,
      global: {
        stubs: {
          NbLabel: NbLabelStub,
          NbMessage: NbMessageStub,
          NbGrid: NbGridStub,
          NbNumberInput: NbNumberInputStub,
        },
      },
    })

  it('renders the track', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('.nb-slider__track').exists()).toBe(true)
  })

  it('renders min and max labels', () => {
    const wrapper = createWrapper({ min: 10, max: 90 })
    const labels = wrapper.findAll('.nb-slider__track-label')
    expect(labels[0].text()).toBe('10')
    expect(labels[1].text()).toBe('90')
  })

  it('renders label when provided', () => {
    const wrapper = createWrapper({ label: 'Volume' })
    expect(wrapper.find('[data-testid="nb-label"]').text()).toBe('Volume')
  })

  it('renders number input by default', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('[data-testid="nb-number-input"]').exists()).toBe(true)
  })

  it('does not render number input when showInput is false', () => {
    const wrapper = createWrapper({ showInput: false })
    expect(wrapper.find('[data-testid="nb-number-input"]').exists()).toBe(false)
  })

  it('applies disabled class', () => {
    const wrapper = createWrapper({ disabled: true })
    expect(wrapper.classes()).toContain('nb-slider--disabled')
  })

  it('applies error class', () => {
    const wrapper = createWrapper({ error: 'Out of range' })
    expect(wrapper.classes()).toContain('nb-slider--error')
  })

  it('applies warning class', () => {
    const wrapper = createWrapper({ warning: 'Near limit' })
    expect(wrapper.classes()).toContain('nb-slider--warning')
  })

  it('shows error message', () => {
    const wrapper = createWrapper({ error: 'Invalid value' })
    const msg = wrapper.find('[data-testid="nb-message"]')
    expect(msg.attributes('data-variant')).toBe('error')
    expect(msg.text()).toBe('Invalid value')
  })

  it('shows helper message', () => {
    const wrapper = createWrapper({ helper: 'Drag to adjust' })
    const msg = wrapper.find('[data-testid="nb-message"]')
    expect(msg.attributes('data-variant')).toBe('helper')
  })

  it('renders single handle when not range', () => {
    const wrapper = createWrapper({ modelValue: 50 })
    expect(wrapper.findAll('.nb-slider__track__handle')).toHaveLength(1)
    expect(wrapper.find('.nb-slider__track__handle--low').exists()).toBe(false)
  })

  it('renders two handles when range is true', () => {
    const wrapper = createWrapper({ range: true, modelValue: [20, 80] })
    expect(wrapper.find('.nb-slider__track__handle--low').exists()).toBe(true)
    expect(wrapper.find('.nb-slider__track__handle--high').exists()).toBe(true)
  })

  it('renders two number inputs when range is true', () => {
    const wrapper = createWrapper({ range: true, modelValue: [20, 80] })
    expect(wrapper.findAll('[data-testid="nb-number-input"]')).toHaveLength(2)
  })

  it('applies range class when range is true', () => {
    const wrapper = createWrapper({ range: true })
    expect(wrapper.classes()).toContain('nb-slider--range')
  })

  it('applies size class', () => {
    const wrapper = createWrapper({ size: 'sm' })
    expect(wrapper.classes()).toContain('nb-slider--sm')
  })

  it('renders fluid variant label inside box', () => {
    const wrapper = createWrapper({ variant: 'fluid', label: 'Speed' })
    expect(wrapper.find('.nb-slider__inner-label').text()).toBe('Speed')
  })
})

describe('Slider trackFill', () => {
  const HUE =
    'linear-gradient(to right, red, yellow, lime, cyan, blue, magenta, red)'
  const mountWith = (props = {}) =>
    mount(Slider, { props: { modelValue: 40, ...props } })

  it('paints the track with the given background and drops the filled segment', () => {
    const wrapper = mountWith({ trackFill: HUE })
    expect(wrapper.classes()).toContain('nb-slider--track-fill')
    const track = wrapper.get('.nb-slider__track')
    expect(track.attributes('style')).toContain('linear-gradient')
    expect(wrapper.find('.nb-slider__track__fill').exists()).toBe(false)
  })

  it('drops the filled segment in range mode too', () => {
    const wrapper = mountWith({
      trackFill: HUE,
      range: true,
      modelValue: [10, 60],
    })
    expect(wrapper.find('.nb-slider__track__fill').exists()).toBe(false)
    expect(wrapper.findAll('[role="slider"]')).toHaveLength(2)
  })

  it('keeps the gradient under a validation state', () => {
    const wrapper = mountWith({ trackFill: HUE, error: 'Too warm' })
    expect(wrapper.get('.nb-slider__track').attributes('style')).toContain(
      'linear-gradient',
    )
  })

  it('draws the plain track when unset', () => {
    const wrapper = mountWith()
    expect(wrapper.classes()).not.toContain('nb-slider--track-fill')
    expect(wrapper.get('.nb-slider__track').attributes('style')).toBeUndefined()
    expect(wrapper.find('.nb-slider__track__fill').exists()).toBe(true)
  })

  it('still moves by keyboard, and emits as before', async () => {
    const wrapper = mountWith({ trackFill: HUE, modelValue: 10 })
    await wrapper.get('[role="slider"]').trigger('keydown', { key: 'PageUp' })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([20])
    expect(wrapper.emitted('change')?.[0]).toEqual([20])
  })
})

describe('Slider valueText', () => {
  it('fills aria-valuetext on the handle', async () => {
    const wrapper = mount(Slider, {
      props: {
        modelValue: 214,
        max: 360,
        label: 'Hue',
        valueText: (v: number) => `${v} degrees`,
      },
    })
    const handle = wrapper.get('[role="slider"]')
    expect(handle.attributes('aria-valuetext')).toBe('214 degrees')
    expect(handle.attributes('aria-valuenow')).toBe('214')
    await wrapper.setProps({ modelValue: 90 })
    expect(handle.attributes('aria-valuetext')).toBe('90 degrees')
  })

  it('names each range handle value', () => {
    const wrapper = mount(Slider, {
      props: {
        range: true,
        modelValue: [20, 80],
        valueText: (v: number) => `${v} percent`,
      },
    })
    const [low, high] = wrapper.findAll('[role="slider"]')
    expect(low.attributes('aria-valuetext')).toBe('20 percent')
    expect(high.attributes('aria-valuetext')).toBe('80 percent')
  })

  it('renders no aria-valuetext when unset', () => {
    const wrapper = mount(Slider, { props: { modelValue: 40 } })
    expect(
      wrapper.get('[role="slider"]').attributes('aria-valuetext'),
    ).toBeUndefined()
  })
})
