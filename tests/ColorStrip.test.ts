import { glyphStubComputed } from './__mocks__/glyphStub'
import { afterEach, describe, it, expect } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ColorStrip from '../src/components/ColorStrip.vue'

describe('ColorStrip', () => {
  const createWrapper = (props = {}, options = {}) => {
    return mount(ColorStrip, {
      props,
      global: {
        stubs: {
          NbLabel: {
            name: 'NbLabel',
            template:
              '<label data-testid="nb-label" v-bind="$attrs"><slot /></label>',
          },
          NbIcon: {
            name: 'NbIcon',
            props: ['name', 'weight', 'color'],
            computed: glyphStubComputed,
            template:
              '<i data-testid="nb-icon" :data-name="resolvedName" :data-weight="weight" :data-color="color"></i>',
          },
          NbGrid: {
            name: 'NbGrid',
            props: ['is', 'id', 'style', 'disabled'],
            template:
              '<component :is="is || \'div\'" :id="id" :style="style" :disabled="disabled" v-bind="$attrs" @click="$emit(\'click\')"><slot /></component>',
          },
        },
      },
      ...options,
    })
  }

  it('renders with default options', () => {
    const wrapper = createWrapper()
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.findAll('button.nb-color-strip-color')).toHaveLength(4)
  })

  it('renders label when provided', () => {
    const wrapper = createWrapper({
      label: 'Select a color',
    })
    const label = wrapper.get('[data-testid="nb-label"]')
    expect(label.text()).toContain('Select a color')
  })

  it('generates unique ID when id prop not provided', () => {
    const wrapper = createWrapper()
    const element = wrapper.find('[id^="nb-color-strip-"]')
    expect(element.exists()).toBe(true)
  })

  it('uses provided id prop', () => {
    const customId = 'my-custom-color-strip'
    const wrapper = createWrapper({
      id: customId,
    })
    const element = wrapper.find(`#${customId}`)
    expect(element.exists()).toBe(true)
  })

  it('connects label to color strip via htmlFor attribute', () => {
    const customId = 'test-strip-id'
    const wrapper = createWrapper({
      label: 'Pick a color',
      id: customId,
    })
    const label = wrapper.get('[data-testid="nb-label"]')
    expect(label.attributes('for')).toBe(customId)
  })

  it('passes wrap prop correctly', () => {
    const wrapper = createWrapper({
      options: [
        '#FF0000',
        '#00FF00',
        '#0000FF',
        '#FFFF00',
        '#FF00FF',
        '#00FFFF',
        '#FFA500',
        '#800080',
        '#FFC0CB',
      ],
      wrap: true,
    })
    const strip = wrapper.get('.nb-color-strip')
    expect(strip.attributes('style')).toContain('max-width: 144px')
    expect(strip.attributes('style')).toContain('flex-wrap: wrap')
  })

  it('keeps a single horizontal row when wrap is false', () => {
    const wrapper = createWrapper({
      options: ['#FF0000', '#00FF00', '#0000FF'],
      wrap: false,
    })
    const strip = wrapper.get('.nb-color-strip')
    expect(strip.attributes('style')).toContain('flex-wrap: nowrap')
    expect(strip.attributes('style')).toContain('max-width: none')
  })

  it('normalizes string options into objects', () => {
    const options = ['#FF0000', '#00FF00', '#0000FF']
    const wrapper = createWrapper({
      options,
      modelValue: '#FF0000',
    })
    const buttons = wrapper.findAll('button.nb-color-strip-color')
    expect(buttons).toHaveLength(3)
    expect(buttons[0].attributes('style')).toContain('background-color')
  })

  it('supports custom color objects with value and color properties', async () => {
    const options = [
      { value: 'red', color: '#FF0000' },
      { value: 'green', color: '#00FF00' },
    ]
    const wrapper = createWrapper({
      options,
      modelValue: 'red',
    })
    const buttons = wrapper.findAll('button.nb-color-strip-color')
    expect(buttons).toHaveLength(2)
    await buttons[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['green'])
  })

  it('provides slot for custom label override', () => {
    const wrapper = createWrapper(
      {
        label: 'Default label',
      },
      {
        slots: {
          label: '<strong>Custom Label</strong>',
        },
      },
    )
    expect(wrapper.text()).toContain('Custom Label')
  })

  it('respects onlyView prop', () => {
    const wrapper = createWrapper({
      onlyView: true,
      options: ['#FF0000'],
    })
    const strip = wrapper.get('.nb-color-strip')
    expect(strip.classes()).toContain('only-view')

    const button = wrapper.get('button.nb-color-strip-color')
    button.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  /*
   * A read-only strip is a display of a ramp, not a control. The null swatch
   * is the "clear my selection" affordance, and there is no selection to
   * clear, so it was an empty slot at the front of every ramp.
   */
  it('offers no null swatch when it cannot be selected', () => {
    const wrapper = createWrapper({
      onlyView: true,
      modelValue: null,
      options: ['#FF0000', '#00FF00'],
    })
    expect(wrapper.findAll('button.nb-color-strip-color')).toHaveLength(2)
  })

  it('still shows one when asked explicitly, for a legend', () => {
    const wrapper = createWrapper({
      onlyView: true,
      showNull: true,
      modelValue: null,
      options: ['#FF0000', '#00FF00'],
    })
    expect(wrapper.findAll('button.nb-color-strip-color')).toHaveLength(3)
  })

  it('respects allowMultiple prop', () => {
    const wrapper = createWrapper({
      allowMultiple: true,
    })
    expect(wrapper.props('allowMultiple')).toBe(true)
  })

  it('prepends null option when showNull is true in single mode', () => {
    const wrapper = createWrapper({
      showNull: true,
      allowMultiple: false,
      options: ['#FF0000', '#00FF00'],
    })

    const buttons = wrapper.findAll('button.nb-color-strip-color')
    expect(buttons).toHaveLength(3)
    expect(
      buttons[0].find('[data-testid="nb-icon"]').attributes('data-name'),
    ).toBe('empty')
  })

  it('prepends null option when model is null in single mode', () => {
    const wrapper = createWrapper({
      showNull: false,
      allowMultiple: false,
      options: ['#FF0000', '#00FF00'],
      modelValue: null,
    })

    const buttons = wrapper.findAll('button.nb-color-strip-color')
    expect(buttons).toHaveLength(3)
    expect(
      buttons[0].find('[data-testid="nb-icon"]').attributes('data-name'),
    ).toBe('empty')
  })

  it('does not prepend null option when allowMultiple is true', () => {
    const wrapper = createWrapper({
      showNull: true,
      allowMultiple: true,
      options: ['#FF0000', '#00FF00'],
    })

    const buttons = wrapper.findAll('button.nb-color-strip-color')
    expect(buttons).toHaveLength(2)
    expect(
      wrapper.find('[data-testid="nb-icon"][data-name="empty"]').exists(),
    ).toBe(false)
  })

  it('clears selection when null option is selected in single mode', async () => {
    const wrapper = createWrapper({
      showNull: true,
      allowMultiple: false,
      modelValue: '#FF0000',
    })

    const buttons = wrapper.findAll('button.nb-color-strip-color')
    await buttons[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
  })

  it('renders empty icon as duotone when null option is selected', () => {
    const wrapper = createWrapper({
      showNull: true,
      allowMultiple: false,
      modelValue: null,
      options: ['#FF0000'],
    })

    const nullIcon = wrapper.get(
      'button.nb-color-strip-color [data-testid="nb-icon"]',
    )
    expect(nullIcon.attributes('data-name')).toBe('empty')
    expect(nullIcon.attributes('data-weight')).toBe('duotone')
  })

  it('keeps null option visible after selecting a color when model starts as null', async () => {
    const wrapper = createWrapper({
      showNull: false,
      allowMultiple: false,
      modelValue: null,
      options: ['#FF0000', '#00FF00'],
    })

    const beforeButtons = wrapper.findAll('button.nb-color-strip-color')
    expect(beforeButtons).toHaveLength(3)
    expect(
      beforeButtons[0].find('[data-testid="nb-icon"]').attributes('data-name'),
    ).toBe('empty')

    await beforeButtons[1].trigger('click')
    await wrapper.setProps({ modelValue: '#FF0000' })

    const afterButtons = wrapper.findAll('button.nb-color-strip-color')
    expect(afterButtons).toHaveLength(3)
    expect(
      afterButtons[0].find('[data-testid="nb-icon"]').attributes('data-name'),
    ).toBe('empty')
  })
})

describe('ColorStrip names and states', () => {
  const OPTIONS = [
    { value: 'grape', color: '#5c35c4' },
    { value: 'emerald', color: '#4acf7b', label: 'Emerald' },
    { value: 'ocean', color: '#214da6' },
  ]
  const REAL = {
    global: {
      stubs: { NbGrid: false, NbLabel: false, NbIcon: false, NbMessage: false },
    },
  }
  const swatches = (w: ReturnType<typeof mount>) =>
    w.findAll('button.nb-color-strip-color')

  it('is a radio group named by its label when it selects one colour', () => {
    const w = mount(ColorStrip, {
      props: { label: 'Colour', options: OPTIONS, modelValue: 'emerald' },
      ...REAL,
    })
    const strip = w.get('.nb-color-strip')
    expect(strip.attributes('role')).toBe('radiogroup')
    const labelId = strip.attributes('aria-labelledby')!
    expect(w.get(`#${labelId}`).text()).toBe('Colour')
    expect(swatches(w).map((s) => s.attributes('role'))).toEqual([
      'radio',
      'radio',
      'radio',
    ])
    expect(swatches(w).map((s) => s.attributes('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
    ])
    expect(swatches(w).map((s) => s.attributes('aria-label'))).toEqual([
      'Color #5c35c4',
      'Emerald',
      'Color #214da6',
    ])
  })

  it('is named by the fluid label too', () => {
    const w = mount(ColorStrip, {
      props: { label: 'Tint', variant: 'fluid', options: OPTIONS },
      ...REAL,
    })
    const labelId = w.get('.nb-color-strip').attributes('aria-labelledby')!
    expect(w.get(`#${labelId}`).text()).toBe('Tint')
  })

  it('names the null swatch "No color" and checks it when nothing is chosen', () => {
    const w = mount(ColorStrip, {
      props: { options: OPTIONS, modelValue: null },
      ...REAL,
    })
    const first = swatches(w)[0]
    expect(first.attributes('aria-label')).toBe('No color')
    expect(first.attributes('aria-checked')).toBe('true')
  })

  it('keeps buttons with a pressed state when it selects several', () => {
    const w = mount(ColorStrip, {
      props: { allowMultiple: true, options: OPTIONS, modelValue: ['ocean'] },
      ...REAL,
    })
    expect(w.get('.nb-color-strip').attributes('role')).toBe('group')
    expect(swatches(w).map((s) => s.attributes('role'))).toEqual([
      undefined,
      undefined,
      undefined,
    ])
    expect(swatches(w).map((s) => s.attributes('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
    ])
  })

  it('names the swatches of a view-only strip and claims no state', () => {
    const w = mount(ColorStrip, {
      props: { onlyView: true, options: OPTIONS, modelValue: 'grape' },
      ...REAL,
    })
    expect(w.get('.nb-color-strip').attributes('role')).toBeUndefined()
    const first = swatches(w)[0]
    expect(first.attributes('aria-label')).toBe('Color #5c35c4')
    expect(first.attributes('aria-checked')).toBeUndefined()
    expect(first.attributes('aria-pressed')).toBeUndefined()
  })
})

describe('ColorStrip roving', () => {
  const OPTIONS = ['#111111', '#222222', '#333333', '#444444']
  const REAL = {
    global: {
      stubs: { NbGrid: false, NbLabel: false, NbIcon: false, NbMessage: false },
    },
  }
  let wrapper: ReturnType<typeof mount> | null = null
  afterEach(() => {
    wrapper?.unmount()
    wrapper = null
  })

  const mountRoving = async (props = {}) => {
    wrapper = mount(ColorStrip, {
      props: {
        options: OPTIONS,
        modelValue: '#333333',
        roving: true,
        ...props,
      },
      attachTo: document.body,
      ...REAL,
    })
    await flushPromises()
    return wrapper
  }
  const buttons = () =>
    Array.from(
      document.querySelectorAll<HTMLElement>('button.nb-color-strip-color'),
    )
  const tabStops = () => buttons().map((b) => b.getAttribute('tabindex'))
  const press = (key: string) => {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    })
    document.activeElement!.dispatchEvent(event)
    return event
  }

  it('is one Tab stop, resting on the selected swatch', async () => {
    await mountRoving()
    expect(tabStops()).toEqual(['-1', '-1', '0', '-1'])
  })

  it('rests on the first swatch when none is selected', async () => {
    await mountRoving({ modelValue: '#999999' })
    expect(tabStops()).toEqual(['0', '-1', '-1', '-1'])
  })

  it('moves with Left and Right, wraps, and goes to the ends with Home and End', async () => {
    await mountRoving()
    buttons()[2].focus()
    expect(press('ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(buttons()[3])
    press('ArrowRight')
    expect(document.activeElement).toBe(buttons()[0])
    press('ArrowLeft')
    expect(document.activeElement).toBe(buttons()[3])
    press('Home')
    expect(document.activeElement).toBe(buttons()[0])
    press('End')
    expect(document.activeElement).toBe(buttons()[3])
    expect(tabStops()).toEqual(['-1', '-1', '-1', '0'])
  })

  it('moves focus only: arrows do not pick a colour', async () => {
    const w = await mountRoving()
    buttons()[2].focus()
    press('ArrowRight')
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('keeps the keys it handles, and lets Up and Down reach a menu around it', async () => {
    const w = await mountRoving()
    const outer: string[] = []
    const listener = (e: Event) => outer.push((e as KeyboardEvent).key)
    document.body.addEventListener('keydown', listener)
    buttons()[2].focus()
    press('ArrowRight')
    press('Home')
    const down = press('ArrowDown')
    press('ArrowUp')
    document.body.removeEventListener('keydown', listener)
    expect(outer).toEqual(['ArrowDown', 'ArrowUp'])
    expect(down.defaultPrevented).toBe(false)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })

  it('skips a disabled swatch', async () => {
    await mountRoving({
      options: [
        '#111111',
        { value: 'x', color: '#222222', disabled: true },
        '#333333',
      ],
      modelValue: '#111111',
    })
    buttons()[0].focus()
    press('ArrowRight')
    expect(document.activeElement).toBe(buttons()[2])
  })

  it('follows a new selection with the Tab stop', async () => {
    const w = await mountRoving()
    await w.setProps({ modelValue: '#111111' })
    await flushPromises()
    expect(tabStops()).toEqual(['0', '-1', '-1', '-1'])
  })

  it('gives every swatch its Tab stop back when turned off', async () => {
    const w = await mountRoving()
    await w.setProps({ roving: false })
    await flushPromises()
    expect(tabStops()).toEqual(['0', '0', '0', '0'])
    buttons()[0].focus()
    expect(press('ArrowRight').defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(buttons()[0])
  })
})
