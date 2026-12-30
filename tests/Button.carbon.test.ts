import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { createRouter, createMemoryHistory, RouterLink } from 'vue-router'
import {
  focusablesWithin,
  tabStopsWithin,
} from '../src/composables/useFocusTrap.composable'
import Button from '../src/components/Button.vue'

describe('NbButton anatomy', () => {
  it('wraps the label in its own span, before the icon', () => {
    const w = mount(Button, {
      props: { icon: 'arrow-right' },
      slots: { default: 'Continue' },
    })
    const children = Array.from(w.element.children).map((c) => c.className)
    expect(children[0]).toContain('nb-button__label')
    expect(children[1]).toContain('nb-button__decorations')
    expect(w.find('.nb-button__label').text()).toBe('Continue')
  })

  it('renders no div inside the button', () => {
    const w = mount(Button, {
      props: { icon: 'arrow-right' },
      slots: { default: 'Continue' },
    })
    expect(w.find('div').exists()).toBe(false)
  })

  it('marks a labelled button with an icon, and keeps the slot while loading', () => {
    const w = mount(Button, {
      props: { loading: true },
      slots: { default: 'Save' },
    })
    expect(w.classes()).toContain('nb-button--with-icon')
    expect(w.find('.nb-button__spinner').exists()).toBe(true)
  })
})

describe('NbButton danger variants', () => {
  it('renders danger-tertiary as danger outlined', () => {
    const w = mount(Button, { props: { variant: 'danger-tertiary' } })
    expect(w.classes()).toContain('nb-button--danger')
    expect(w.classes()).toContain('nb-button--outlined')
  })

  it('renders danger-ghost as its own class', () => {
    const w = mount(Button, { props: { variant: 'danger-ghost' } })
    expect(w.classes()).toContain('nb-button--danger-ghost')
  })
})

describe('NbButton label', () => {
  it('names an icon-only button and gives it a tooltip', async () => {
    const w = mount(Button, {
      props: { icon: 'trash', label: 'Delete' },
      attachTo: document.body,
    })
    expect(w.attributes('aria-label')).toBe('Delete')
    await w.trigger('focusin')
    await new Promise((r) => setTimeout(r, 0))
    const chip = document.querySelector('.nb-tooltip')
    expect(chip?.textContent).toContain('Delete')
    w.unmount()
  })

  it('lets an explicit aria-label win the spoken name', () => {
    const w = mount(Button, {
      props: { icon: 'trash', label: 'Delete' },
      attrs: { 'aria-label': 'Delete invoice 2026/002' },
    })
    expect(w.attributes('aria-label')).toBe('Delete invoice 2026/002')
  })

  it('ignores label on a labelled button', () => {
    const w = mount(Button, {
      props: { icon: 'trash', label: 'Delete' },
      slots: { default: 'Delete invoice' },
    })
    expect(w.attributes('aria-label')).toBeUndefined()
  })
})

describe('NbButton pressed', () => {
  it('has no aria-pressed unless pressed is set', () => {
    expect(mount(Button).attributes('aria-pressed')).toBeUndefined()
  })

  it('reflects pressed as aria-pressed and a class', () => {
    const on = mount(Button, { props: { pressed: true, variant: 'ghost' } })
    expect(on.attributes('aria-pressed')).toBe('true')
    expect(on.classes()).toContain('nb-button--pressed')
    const off = mount(Button, { props: { pressed: false } })
    expect(off.attributes('aria-pressed')).toBe('false')
  })
})

describe('NbButton disabled link', () => {
  it('drops the href so Enter cannot follow it', () => {
    const w = mount(Button, {
      props: { href: '/invoices', disabled: true },
      slots: { default: 'Invoices' },
    })
    expect(w.element.tagName).toBe('A')
    expect(w.attributes('href')).toBeUndefined()
    expect(w.attributes('aria-disabled')).toBe('true')
  })

  it('renders a plain anchor instead of a RouterLink while disabled', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/:p(.*)*', component: { render: () => null } }],
    })
    const Host = defineComponent({
      render: () =>
        h(Button, { to: '/invoices', disabled: true }, () => 'Invoices'),
    })
    const w = mount(Host, { global: { plugins: [router] } })
    expect(w.findComponent(RouterLink).exists()).toBe(false)
    expect(w.find('a').attributes('href')).toBeUndefined()
  })

  it('prevents the default action on click', async () => {
    const w = mount(Button, {
      props: { href: '/invoices', disabled: true },
      slots: { default: 'Invoices' },
    })
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    w.element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(w.emitted('click')).toBeUndefined()
  })
})

describe('NbButton disabledReason', () => {
  it('stays focusable with aria-disabled, and swallows the click', async () => {
    const w = mount(Button, {
      props: { disabled: true, disabledReason: 'Already sent' },
      slots: { default: 'Send' },
    })
    expect(w.attributes('disabled')).toBeUndefined()
    expect(w.attributes('aria-disabled')).toBe('true')
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    w.element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(w.emitted('click')).toBeUndefined()
  })

  it('shows the reason on keyboard focus, under the icon-only label', async () => {
    const w = mount(Button, {
      props: {
        icon: 'paper-plane-tilt',
        label: 'Send',
        disabled: true,
        disabledReason: 'Already sent',
      },
      attachTo: document.body,
    })
    expect(w.attributes('aria-label')).toBe('Send')
    await w.trigger('focusin')
    await new Promise((r) => setTimeout(r, 0))
    const chip = document.querySelector('.nb-tooltip')
    expect(chip?.textContent).toContain('Already sent')
    expect(chip?.textContent).toContain('Send')
    w.unmount()
  })

  it('gives a link a tab stop, which it has none of without an href', () => {
    const w = mount(Button, {
      props: { href: '/next', disabled: true, disabledReason: 'Not yet' },
      slots: { default: 'Next' },
    })
    expect(w.attributes('href')).toBeUndefined()
    expect(w.attributes('tabindex')).toBe('0')
    const plain = mount(Button, {
      props: { href: '/next', disabled: true },
      slots: { default: 'Next' },
    })
    expect(plain.attributes('tabindex')).toBeUndefined()
  })

  it('counts as a tab stop for a surface, but not as a place to put focus', () => {
    const root = document.createElement('div')
    root.innerHTML =
      '<button class="nb-button nb-button--explained" aria-disabled="true"></button>' +
      '<button class="nb-button" aria-disabled="true"></button>' +
      '<button class="nb-button"></button>'
    const [explained, , enabled] = Array.from(root.children)
    expect(tabStopsWithin(root)).toEqual([explained, enabled])
    expect(focusablesWithin(root)).toEqual([enabled])
  })

  it('stays natively disabled without a reason', () => {
    const w = mount(Button, {
      props: { disabled: true },
      slots: { default: 'Send' },
    })
    expect(w.attributes('disabled')).toBeDefined()
  })
})

describe('NbButton align', () => {
  it('starts the label by default, as Carbon does', () => {
    const w = mount(Button, { slots: { default: 'Buy' } })
    expect(w.classes()).not.toContain('nb-button--centered')
  })

  it('centres the label when asked', () => {
    const w = mount(Button, {
      props: { align: 'center' },
      slots: { default: 'Buy' },
    })
    expect(w.classes()).toContain('nb-button--centered')
  })

  // The first import of the whole library can pass 5s under a full parallel run.
  it('takes the app default from the plugin, and a button can still opt out', async () => {
    const { default: NubiscoUI } = await import('../src/main')
    const global = {
      plugins: [[NubiscoUI, { button: { align: 'center' } }]] as never,
    }
    const centred = mount(Button, { slots: { default: 'Buy' }, global })
    expect(centred.classes()).toContain('nb-button--centered')
    const start = mount(Button, {
      props: { align: 'start' },
      slots: { default: 'Filter' },
      global,
    })
    expect(start.classes()).not.toContain('nb-button--centered')
  }, 20_000)

  it('leaves buttons alone when the plugin is installed without a default', async () => {
    const { default: NubiscoUI } = await import('../src/main')
    const w = mount(Button, {
      slots: { default: 'Save' },
      global: { plugins: [NubiscoUI] },
    })
    expect(w.classes()).not.toContain('nb-button--centered')
  })
})
