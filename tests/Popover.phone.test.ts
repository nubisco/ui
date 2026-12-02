import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import Popover from '../src/components/Popover.vue'
import { stubPhone, unstubPhone } from './__mocks__/phoneLayout'

/**
 * NbPopover on a phone: a bottom sheet over a dimmed page, the way
 * NbDatePicker's calendar is, with the label as its title and a close button.
 * The anchored placement is not bound there.
 */

const surface = () =>
  document.body.querySelector<HTMLElement>('.nb-popover__surface')
const scrim = () =>
  document.body.querySelector<HTMLElement>('.nb-popover__scrim')

const flush = async () => {
  await nextTick()
  await nextTick()
}

async function openSheet() {
  const wrapper = mount(
    {
      components: { Popover },
      template: `
        <Popover label="Label colour">
          <template #trigger="{ props }">
            <button class="trigger" v-bind="props">Colour</button>
          </template>
          <input class="first" />
        </Popover>`,
    },
    { attachTo: document.body },
  )
  await wrapper.find('.trigger').trigger('click')
  await flush()
  expect(surface()).not.toBeNull()
  return wrapper
}

describe('NbPopover in the phone layout', () => {
  afterEach(() => {
    unstubPhone()
    document.body.innerHTML = ''
  })

  it('is a sheet over a scrim, with no anchored position', async () => {
    stubPhone()
    const wrapper = await openSheet()
    expect(surface()!.classList.contains('nb-popover__surface--sheet')).toBe(
      true,
    )
    expect(scrim()).not.toBeNull()
    expect(scrim()!.getAttribute('aria-hidden')).toBe('true')
    expect(surface()!.getAttribute('style')).toBeNull()
    wrapper.unmount()
  })

  it('stays a non-modal dialog on the overlay layer', async () => {
    stubPhone()
    const wrapper = await openSheet()
    expect(surface()!.getAttribute('role')).toBe('dialog')
    expect(surface()!.classList.contains('nb-layer-3')).toBe(true)
    wrapper.unmount()
  })

  it('titles the sheet with the label and offers a close button', async () => {
    stubPhone()
    const wrapper = await openSheet()
    expect(
      surface()!.querySelector('.nb-popover__sheet-title')!.textContent,
    ).toBe('Label colour')
    const close = surface()!.querySelector<HTMLElement>('.nb-close-button')!
    expect(close.getAttribute('aria-label')).toBe('Close')
    close.click()
    await flush()
    expect(surface()).toBeNull()
    expect(document.activeElement).toBe(document.querySelector('.trigger'))
    wrapper.unmount()
  })

  it('focuses the sheet, so a field at its top does not raise the keyboard', async () => {
    stubPhone()
    const wrapper = await openSheet()
    expect(document.activeElement).toBe(surface())
    wrapper.unmount()
  })

  it('closes when the scrim is tapped, and returns focus to the trigger', async () => {
    stubPhone()
    const wrapper = await openSheet()
    // The press on the scrim is not an outside press: the scrim closes on
    // its own click, so the tap never lands on the page underneath.
    scrim()!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    await flush()
    expect(surface()).not.toBeNull()
    scrim()!.click()
    await flush()
    expect(surface()).toBeNull()
    expect(scrim()).toBeNull()
    expect(document.activeElement).toBe(document.querySelector('.trigger'))
    wrapper.unmount()
  })
})
