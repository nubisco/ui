import {
  inject,
  onBeforeUnmount,
  watch,
  type InjectionKey,
  type Ref,
} from 'vue'
import type { IMenuContext } from '../components/Menu.d'

/**
 * The surfaces an open NbPopover counts as its own: popups that controls
 * inside it teleport to the body (an NbSelect list, an NbDatePicker calendar,
 * a nested NbPopover). A press or a focus move into one of them is not a move
 * out of the popover.
 */
export interface IPopoverSurfaceContext {
  registerSurface: (el: HTMLElement) => void
  unregisterSurface: (el: HTMLElement) => void
}

export const NB_POPOVER_SURFACES: InjectionKey<IPopoverSurfaceContext> =
  Symbol.for('@nubisco/ui:popover-surfaces')

/**
 * Tells an enclosing NbMenu, or an enclosing NbPopover, that a popover drawn
 * outside it still belongs to it.
 *
 * NbSelect's list and NbDatePicker's calendar are teleported to the body, so
 * they are not inside the menu's element. A menu that holds a form (a filter
 * panel, a quick edit) took a press on one of their options as a press
 * outside, closed on mousedown, and unmounted the field before the click
 * that picks the option ever arrived: the pick was lost. NbSubmenu already
 * registers its list this way. An NbPopover has the same problem with the
 * same popups, so they register with it too. Outside both this does nothing.
 */
export function useMenuSurface(el: Ref<HTMLElement | null>): void {
  const owners = [
    inject<IMenuContext | null>('nb-menu', null),
    inject(NB_POPOVER_SURFACES, null),
  ].filter((owner): owner is IMenuContext | IPopoverSurfaceContext => !!owner)
  if (!owners.length) return
  watch(el, (next, previous) => {
    for (const owner of owners) {
      if (previous) owner.unregisterSurface(previous)
      if (next) owner.registerSurface(next)
    }
  })
  onBeforeUnmount(() => {
    if (!el.value) return
    for (const owner of owners) owner.unregisterSurface(el.value)
  })
}
