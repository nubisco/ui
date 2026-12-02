import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import Popover from '../src/components/Popover.vue'
import Menu from '../src/components/Menu.vue'
import { useMenuSurface } from '../src/composables/useMenuSurface.composable'

/**
 * NbPopover: a non-modal dialog anchored to its trigger. Focus goes in when it
 * opens and back to the trigger when it closes, and Tab out of it closes it
 * without trapping the page.
 */

const surface = () =>
  document.body.querySelector<HTMLElement>('.nb-popover__surface')

const flush = async () => {
  await nextTick()
  await nextTick()
}

function mountPopover(
  options: { props?: string; extra?: string; content?: string } = {},
) {
  return mount(
    {
      components: { Popover },
      setup() {
        const open = ref(false)
        return { open }
      },
      template: `
        <div>
          <button class="before">Before</button>
          <Popover v-model:open="open" label="Label colour" ${options.props ?? ''}>
            <template #trigger="{ props }">
              <button class="trigger" v-bind="props">Colour</button>
            </template>
            ${options.content ?? '<input class="first" /><button class="last">Apply</button>'}
          </Popover>
          <button class="after">After</button>
          ${options.extra ?? ''}
        </div>`,
    },
    { attachTo: document.body },
  )
}

async function openIt(wrapper: ReturnType<typeof mountPopover>) {
  await wrapper.find('.trigger').trigger('click')
  await flush()
  expect(surface()).not.toBeNull()
}

const trigger = () => document.querySelector<HTMLElement>('.trigger')!

function press(target: EventTarget) {
  target.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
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

describe('NbPopover', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('is closed until the trigger is pressed', () => {
    const wrapper = mountPopover()
    expect(surface()).toBeNull()
    wrapper.unmount()
  })

  it('opens and closes from the trigger, and updates v-model:open', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    expect((wrapper.vm as unknown as { open: boolean }).open).toBe(true)
    await wrapper.find('.trigger').trigger('click')
    await flush()
    expect(surface()).toBeNull()
    expect((wrapper.vm as unknown as { open: boolean }).open).toBe(false)
    wrapper.unmount()
  })

  it('opens from outside through v-model:open', async () => {
    const wrapper = mountPopover()
    ;(wrapper.vm as unknown as { open: boolean }).open = true
    await flush()
    expect(surface()).not.toBeNull()
    wrapper.unmount()
  })

  it('works without v-model', async () => {
    const wrapper = mount(
      {
        components: { Popover },
        template: `
          <Popover label="Filters">
            <template #trigger="{ props, open }">
              <button class="trigger" v-bind="props">{{ open ? 'Open' : 'Closed' }}</button>
            </template>
            <input />
          </Popover>`,
      },
      { attachTo: document.body },
    )
    expect(wrapper.find('.trigger').text()).toBe('Closed')
    await wrapper.find('.trigger').trigger('click')
    await flush()
    expect(surface()).not.toBeNull()
    expect(wrapper.find('.trigger').text()).toBe('Open')
    wrapper.unmount()
  })

  it('wires the trigger to the dialog', async () => {
    const wrapper = mountPopover()
    const t = wrapper.find('.trigger')
    expect(t.attributes('aria-haspopup')).toBe('dialog')
    expect(t.attributes('aria-expanded')).toBe('false')
    expect(t.attributes('aria-controls')).toBeUndefined()
    await openIt(wrapper)
    const dialog = surface()!
    expect(t.attributes('aria-expanded')).toBe('true')
    expect(t.attributes('aria-controls')).toBe(dialog.id)
    expect(dialog.id).toBeTruthy()
    expect(dialog.getAttribute('role')).toBe('dialog')
    expect(dialog.getAttribute('aria-modal')).toBeNull()
    expect(dialog.getAttribute('aria-label')).toBe('Label colour')
    wrapper.unmount()
  })

  it('pins to the overlay layer and publishes it to its content', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    const dialog = surface()!
    expect(dialog.classList.contains('nb-layer-3')).toBe(true)
    expect(dialog.getAttribute('data-nb-layer')).toBe('3')
    wrapper.unmount()
  })

  it('is teleported to the body', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    expect(surface()!.parentElement).toBe(document.body)
    wrapper.unmount()
  })

  it('moves focus to the first control inside when it opens', async () => {
    const wrapper = mountPopover()
    trigger().focus()
    await openIt(wrapper)
    expect(document.activeElement).toBe(document.querySelector('.first'))
    wrapper.unmount()
  })

  it('focuses the dialog itself when it has no control', async () => {
    const wrapper = mountPopover({ content: '<p>Read only</p>' })
    await openIt(wrapper)
    expect(document.activeElement).toBe(surface())
    wrapper.unmount()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    const event = key(document.querySelector('.first')!, 'Escape')
    expect(event.defaultPrevented).toBe(true)
    await flush()
    expect(surface()).toBeNull()
    expect(document.activeElement).toBe(trigger())
    wrapper.unmount()
  })

  it('leaves an Escape a field inside already spent to that field', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    const input = document.querySelector('.first')!
    input.addEventListener('keydown', (e) => e.preventDefault())
    key(input, 'Escape')
    await flush()
    expect(surface()).not.toBeNull()
    wrapper.unmount()
  })

  it('closes on Escape from the trigger', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    trigger().focus()
    key(trigger(), 'Escape')
    await flush()
    expect(surface()).toBeNull()
    wrapper.unmount()
  })

  it('closes when the trigger is pressed again, focus on the trigger', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    trigger().click()
    await flush()
    expect(surface()).toBeNull()
    expect(document.activeElement).toBe(trigger())
    wrapper.unmount()
  })

  it('closes on a press outside and returns focus to the trigger', async () => {
    const wrapper = mountPopover({ extra: '<p class="outside">Page</p>' })
    await openIt(wrapper)
    press(document.querySelector('.outside')!)
    await flush()
    expect(surface()).toBeNull()
    await new Promise((r) => setTimeout(r, 0))
    expect(document.activeElement).toBe(trigger())
    wrapper.unmount()
  })

  it('leaves focus on another control a press outside landed on', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    const after = document.querySelector<HTMLElement>('.after')!
    press(after)
    after.focus()
    await flush()
    await new Promise((r) => setTimeout(r, 0))
    expect(surface()).toBeNull()
    expect(document.activeElement).toBe(after)
    wrapper.unmount()
  })

  it('stays open for a press inside', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    press(document.querySelector('.last')!)
    await flush()
    expect(surface()).not.toBeNull()
    wrapper.unmount()
  })

  it('Tab past the last control closes it and moves on past the trigger', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    const last = document.querySelector<HTMLElement>('.last')!
    last.focus()
    const event = key(last, 'Tab')
    expect(event.defaultPrevented).toBe(true)
    await flush()
    expect(surface()).toBeNull()
    expect(document.activeElement).toBe(document.querySelector('.after'))
    wrapper.unmount()
  })

  it('Shift+Tab before the first control closes it and returns to the trigger', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    key(document.querySelector('.first')!, 'Tab', { shiftKey: true })
    await flush()
    expect(surface()).toBeNull()
    expect(document.activeElement).toBe(trigger())
    wrapper.unmount()
  })

  it('Tab between controls inside is left to the browser', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    const event = key(document.querySelector('.first')!, 'Tab')
    expect(event.defaultPrevented).toBe(false)
    expect(surface()).not.toBeNull()
    wrapper.unmount()
  })

  it('closes when focus leaves for the page, without taking it back', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    const before = document.querySelector<HTMLElement>('.before')!
    before.focus()
    await flush()
    expect(surface()).toBeNull()
    expect(document.activeElement).toBe(before)
    wrapper.unmount()
  })

  it('counts a popup a control inside teleports out as inside', async () => {
    // Stands in for NbSelect's list: teleported to the body, registered with
    // the surface it belongs to through useMenuSurface().
    const Floating = defineComponent({
      setup() {
        const el = ref<HTMLElement | null>(null)
        useMenuSurface(el)
        return { el }
      },
      template:
        '<Teleport to="body"><div ref="el" class="floating"><button class="option">Option</button></div></Teleport>',
    })
    const wrapper = mount(
      {
        components: { Popover, Floating },
        template: `
          <Popover label="Filters">
            <template #trigger="{ props }">
              <button class="trigger" v-bind="props">Filters</button>
            </template>
            <input class="first" />
            <Floating />
          </Popover>`,
      },
      { attachTo: document.body },
    )
    await openIt(wrapper)
    const option = document.querySelector<HTMLElement>('.option')!
    press(option)
    option.focus()
    await flush()
    expect(surface()).not.toBeNull()
    wrapper.unmount()
  })

  it('registers with an enclosing NbMenu, so a press inside does not close the menu', async () => {
    const wrapper = mount(
      {
        components: { Popover, Menu },
        setup() {
          const menuOpen = ref(true)
          const open = ref(true)
          return { menuOpen, open }
        },
        template: `
          <Menu :open="menuOpen" @close="menuOpen = false">
            <Popover v-model:open="open" label="Colour">
              <template #trigger="{ props }">
                <button class="trigger" v-bind="props">Colour</button>
              </template>
              <button class="inside">Pick</button>
            </Popover>
          </Menu>`,
      },
      { attachTo: document.body },
    )
    await flush()
    expect(surface()).not.toBeNull()
    const inside = document.querySelector<HTMLElement>('.inside')!
    inside.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    await flush()
    expect((wrapper.vm as unknown as { menuOpen: boolean }).menuOpen).toBe(true)
    wrapper.unmount()
  })

  it('draws no caret unless asked', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    expect(surface()!.classList.contains('nb-popover__surface--caret')).toBe(
      false,
    )
    wrapper.unmount()

    const withCaret = mountPopover({ props: 'caret' })
    await openIt(withCaret)
    expect(surface()!.classList.contains('nb-popover__surface--caret')).toBe(
      true,
    )
    withCaret.unmount()
  })

  it('names its side, so the caret and the arrival point at the trigger', async () => {
    const wrapper = mountPopover({ props: 'placement="top"' })
    await openIt(wrapper)
    // jsdom measures nothing, so the preferred side is kept.
    expect(surface()!.classList.contains('nb-popover__surface--top')).toBe(true)
    wrapper.unmount()
  })

  it('gives the default slot a close function', async () => {
    const wrapper = mountPopover({
      content:
        '<template #default="{ close }"><button class="done" @click="close">Done</button></template>',
    })
    await openIt(wrapper)
    document.querySelector<HTMLElement>('.done')!.click()
    await flush()
    expect(surface()).toBeNull()
    wrapper.unmount()
  })

  it('renders no scrim and no sheet on a desktop', async () => {
    const wrapper = mountPopover()
    await openIt(wrapper)
    expect(document.querySelector('.nb-popover__scrim')).toBeNull()
    expect(surface()!.classList.contains('nb-popover__surface--sheet')).toBe(
      false,
    )
    expect(surface()!.style.top).not.toBe('')
    wrapper.unmount()
  })
})
