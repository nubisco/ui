<template>
  <span ref="anchorRef" class="nb-popover">
    <slot
      name="trigger"
      :open="isOpen"
      :toggle="toggle"
      :props="triggerProps"
    />

    <Teleport :to="teleportTo" :disabled="!teleportReady">
      <!-- Phone only: the popover is a sheet, and the page behind it is
           dimmed and takes no taps. A tap here closes the sheet. -->
      <div
        v-if="isOpen && phone"
        ref="scrimRef"
        class="nb-popover__scrim"
        aria-hidden="true"
        @click="close"
      />
      <div
        v-if="isOpen"
        :id="surfaceId"
        ref="surfaceRef"
        role="dialog"
        :aria-label="label || undefined"
        tabindex="-1"
        data-nb-confirm-floating
        :class="[
          'nb-popover__surface',
          phone
            ? 'nb-popover__surface--sheet'
            : `nb-popover__surface--${placedSide}`,
          { 'nb-popover__surface--caret': caret && !phone },
        ]"
        v-bind="layerProps"
        :style="phone ? undefined : surfaceStyle"
        @keydown="onSurfaceKeydown"
        @focusout="onSurfaceFocusOut"
      >
        <div v-if="phone" class="nb-popover__sheet-head">
          <span class="nb-popover__sheet-title">{{ label }}</span>
          <NbCloseButton @click="close" />
        </div>
        <div ref="bodyRef" class="nb-popover__body">
          <slot :close="close" />
        </div>
      </div>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  watch,
  type VNode,
} from 'vue'
import NbCloseButton from './CloseButton.vue'
import { useTeleportReady } from '@/composables/useTeleportReady.composable'
import { useStableId } from '@/composables/useStableId.composable'
import { useSurfaceLayer } from '@/composables/useSurfaceLayer.composable'
import { usePhoneLayout } from '@/composables/usePhoneLayout.composable'
import { useVisualViewportVar } from '@/composables/useVisualViewportVar.composable'
import {
  NB_POPOVER_SURFACES,
  useMenuSurface,
} from '@/composables/useMenuSurface.composable'
import {
  FOCUSABLE_SELECTOR,
  focusablesWithin,
  tabStopsWithin,
  openModalSurfaces,
} from '@/composables/useFocusTrap.composable'
import {
  placeAnchored,
  viewportSize,
  type TAnchorAlign,
  type TAnchorSide,
} from '@/utils/anchorPosition.helper'
import type { IPopoverProps, IPopoverTriggerSlotProps } from './Popover.d'

/*
 * A general popover, after Carbon's: a non-modal dialog anchored to the
 * control that opens it, holding anything (a colour panel, a filter form, a
 * quick edit). Focus moves in when it opens and back to the trigger when it
 * closes, and leaving it by Tab closes it without trapping the page.
 *
 * NbInfoHint is a tooltip (text only, opens on hover) and NbMenu is a list of
 * actions. This is the third shape: content a person works in, then leaves.
 */

const props = withDefaults(defineProps<Omit<IPopoverProps, 'open'>>(), {
  placement: 'bottom',
  align: 'start',
  caret: false,
  label: undefined,
  teleportTo: 'body',
})

const isOpen = defineModel<boolean>('open', { default: false })

defineSlots<{
  trigger?: (props: IPopoverTriggerSlotProps) => VNode[]
  default?: (props: { close: () => void }) => VNode[]
}>()

const teleportReady = useTeleportReady()
const surfaceId = `${useStableId({})}-dialog`

// Teleported, so its DOM parent says nothing about depth. An overlay pins to
// the top plane and publishes that to whatever is slotted inside, so a panel
// in it reads the right surface, border and field colours on its own.
const { layerProps } = useSurfaceLayer({ overlay: true })

/*
 * On a phone the popover is a bottom sheet over a dimmed page, as
 * NbDatePicker's calendar is: a 300px box anchored to a trigger runs off a
 * 375px screen, and a keyboard raised by a field inside covers whatever is
 * below it. The sheet sits on the visible part of the viewport. The anchored
 * path is simply not bound there, so a desktop renders what it always would.
 */
const { phone } = usePhoneLayout()
useVisualViewportVar(() => isOpen.value)

const anchorRef = ref<HTMLElement | null>(null)
const surfaceRef = ref<HTMLElement | null>(null)
const bodyRef = ref<HTMLElement | null>(null)
const scrimRef = ref<HTMLElement | null>(null)

// Inside an NbMenu, a press in the popover is not a press outside the menu,
// and inside another NbPopover it is not a press outside that one.
useMenuSurface(surfaceRef)

// Popups that controls inside this one teleport out (a select list, a
// calendar, a nested popover) still count as inside it.
const ownedSurfaces = new Set<HTMLElement>()
provide(NB_POPOVER_SURFACES, {
  registerSurface: (el) => ownedSurfaces.add(el),
  unregisterSurface: (el) => ownedSurfaces.delete(el),
})

function isInside(node: Node | null): boolean {
  if (!node) return false
  if (surfaceRef.value?.contains(node)) return true
  if (anchorRef.value?.contains(node)) return true
  if (scrimRef.value?.contains(node)) return true
  for (const surface of ownedSurfaces) if (surface.contains(node)) return true
  return false
}

// ── Trigger ────────────────────────────────────────────────

function triggerEl(): HTMLElement | null {
  const anchor = anchorRef.value
  if (!anchor) return null
  return (
    anchor.querySelector<HTMLElement>('[aria-haspopup="dialog"]') ??
    (anchor.firstElementChild as HTMLElement | null)
  )
}

function toggle() {
  isOpen.value = !isOpen.value
}

function close() {
  isOpen.value = false
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !isOpen.value) return
  // The press is this popover's. An enclosing menu or dialog keeps its state.
  event.preventDefault()
  event.stopPropagation()
  close()
}

const triggerProps = computed(() => ({
  'aria-haspopup': 'dialog',
  'aria-expanded': isOpen.value ? 'true' : 'false',
  'aria-controls': isOpen.value ? surfaceId : undefined,
  onClick: toggle,
  onKeydown: onTriggerKeydown,
}))

// ── Placement ──────────────────────────────────────────────

const placedSide = ref<TAnchorSide>(props.placement)
const position = ref({ top: 0, left: 0, arrowOffset: 50 })

const surfaceStyle = computed(() => ({
  top: `${position.value.top}px`,
  left: `${position.value.left}px`,
  '--nb-popover-caret-offset': `${position.value.arrowOffset}%`,
}))

/** `start` and `end` are logical. The helper is physical, so flip in RTL. */
function physicalAlign(anchor: HTMLElement): TAnchorAlign {
  const align = props.align as TAnchorAlign
  if (align === 'center') return align
  if (props.placement === 'left' || props.placement === 'right') return align
  if (getComputedStyle(anchor).direction !== 'rtl') return align
  return align === 'start' ? 'end' : 'start'
}

function reposition() {
  if (phone.value) return
  const anchor = triggerEl() ?? anchorRef.value
  const surface = surfaceRef.value
  if (!anchor || !surface) return
  // Layout size, not getBoundingClientRect: the entrance animation's travel
  // would otherwise be measured as part of the surface's place.
  const size = { width: surface.offsetWidth, height: surface.offsetHeight }
  const placement = placeAnchored(anchor.getBoundingClientRect(), size, {
    side: props.placement as TAnchorSide,
    align: physicalAlign(anchor),
    shift: true,
    gap: props.caret ? 8 : 4,
    viewport: viewportSize(),
  })
  placedSide.value = placement.side
  position.value = {
    top: placement.top,
    left: placement.left,
    arrowOffset: placement.arrowOffset,
  }
}

// ── Focus ──────────────────────────────────────────────────

/** Moves focus in: the first control, or the dialog itself when it has none. */
function focusInside() {
  const surface = surfaceRef.value
  if (!surface) return
  // On a phone the sheet itself takes focus, so a text field at the top of
  // it does not raise the keyboard over the sheet the moment it opens.
  const first = phone.value ? null : focusablesWithin(bodyRef.value)[0]
  ;(first ?? surface).focus()
}

/*
 * Focus goes back to the trigger when the popover closes, with the two
 * exceptions NbMenu makes. If it has already gone somewhere real (Tab moved
 * on, a press outside landed on another control), taking it back would undo
 * what the person just did. And if a modal surface is open and the trigger is
 * not in it, restoring would pull focus out of that dialog.
 */
function focusIsOurs(el: Element | null): boolean {
  if (!el || el === document.body) return true
  if (!el.isConnected) return true
  return isInside(el) && !anchorRef.value?.contains(el)
}

function restoreFocus() {
  const target = triggerEl()
  if (!target?.isConnected) return
  const modals = openModalSurfaces()
  const top = modals[modals.length - 1]
  if (top && !top.contains(target)) return
  if (!focusIsOurs(document.activeElement)) return
  target.focus()
}

/**
 * The tab stop after the trigger, in the page (or the dialog the trigger is
 * in). The popover is teleported to the end of the body, so the browser's own
 * next stop after its last control is the address bar, not the page.
 */
function tabStopAfterTrigger(): HTMLElement | null {
  const trigger = triggerEl()
  if (!trigger) return null
  const root =
    trigger.closest<HTMLElement>('[aria-modal="true"]') ?? document.body
  const stops = Array.from(
    root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  )
  return (
    stops.find(
      (el) =>
        !trigger.contains(el) &&
        !surfaceRef.value?.contains(el) &&
        el.getAttribute('aria-disabled') !== 'true' &&
        !!(
          trigger.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING
        ),
    ) ?? null
  )
}

function onSurfaceKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    // A field inside that spent this Escape closing its own list has
    // prevented it, and the press is not also the popover's.
    if (event.defaultPrevented) return
    event.preventDefault()
    event.stopPropagation()
    close()
    return
  }

  if (event.key !== 'Tab') return
  const stops = tabStopsWithin(surfaceRef.value)
  const active = document.activeElement
  const atStart =
    !stops.length || active === stops[0] || active === surfaceRef.value
  const atEnd = !stops.length || active === stops[stops.length - 1]

  if (event.shiftKey && atStart) {
    // Back out to the trigger, which is where the popover came from.
    event.preventDefault()
    close()
  } else if (!event.shiftKey && atEnd) {
    // On past it, to whatever follows the trigger. The focus move closes it.
    event.preventDefault()
    const next = tabStopAfterTrigger()
    if (next) next.focus()
    else close()
  }
}

/** Focus that leaves for the page closes the popover. It never traps. */
function onSurfaceFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  // A blur to nothing (the window losing focus) is not a move.
  if (!next || isInside(next)) return
  close()
}

// ── Outside press ──────────────────────────────────────────

let restoreTimer: ReturnType<typeof setTimeout> | undefined
let pressedOutside = false

function onDocumentPointerDown(event: PointerEvent | MouseEvent) {
  const target = event.target as Node | null
  if (!target || isInside(target)) return
  close()
  // The press has not finished: its mousedown, which moves focus to whatever
  // was pressed, comes after this. Restore once it has, so a press on another
  // control keeps that control focused and a press on nothing returns focus
  // to the trigger.
  pressedOutside = true
}

// ── Lifecycle ──────────────────────────────────────────────

let resizeObserver: ResizeObserver | null = null

function listen() {
  document.addEventListener('pointerdown', onDocumentPointerDown, true)
  window.addEventListener('resize', reposition)
  // capture: true also catches scrolls of nested containers, which move the
  // trigger without moving the window.
  window.addEventListener('scroll', reposition, true)
  if (typeof ResizeObserver !== 'undefined' && surfaceRef.value) {
    // Content that grows or shrinks (a section opening inside) is re-placed,
    // so the popover never runs off the viewport after it opened.
    resizeObserver = new ResizeObserver(() => reposition())
    resizeObserver.observe(surfaceRef.value)
  }
}

function unlisten() {
  if (typeof document === 'undefined') return
  document.removeEventListener('pointerdown', onDocumentPointerDown, true)
  window.removeEventListener('resize', reposition)
  window.removeEventListener('scroll', reposition, true)
  resizeObserver?.disconnect()
  resizeObserver = null
}

// Post flush: the surface is in the DOM, measured and placed before the
// browser paints, so it never shows for a frame at the corner of the page.
watch(
  isOpen,
  (value) => {
    if (typeof document === 'undefined') return
    clearTimeout(restoreTimer)
    if (value) {
      reposition()
      requestAnimationFrame(reposition)
      listen()
      focusInside()
      return
    }
    unlisten()
    if (pressedOutside) {
      pressedOutside = false
      restoreTimer = setTimeout(restoreFocus)
    } else {
      restoreFocus()
    }
  },
  { flush: 'post' },
)

// A popover that opens with its v-model already true mounts its surface on the
// first render, which the watcher above does not see.
onMounted(() => {
  if (!isOpen.value) return
  reposition()
  listen()
  focusInside()
})

onBeforeUnmount(() => {
  clearTimeout(restoreTimer)
  unlisten()
})

defineExpose({ close, toggle, reposition })
</script>

<style scoped lang="scss">
@use '../styles/logic/motion' as motion;
@use '../styles/logic/radius' as radius;
@use '../styles/variables/breakpoints' as bp;

.nb-popover {
  display: inline-flex;
}

.nb-popover__surface {
  // --nb-c-surface, --nb-c-border and --nb-c-text come from the nb-layer-*
  // class useSurfaceLayer binds, so the popover never names a depth or a
  // colour, and a tinted dark theme or increased contrast applies on its own.
  position: fixed;
  // The tier the library keeps for popups inside a modal: a popover opened
  // from a dialog, a sheet or the inspector has to clear all of them.
  z-index: var(--nb-zindex-modal-dropdown);
  box-sizing: border-box;
  max-width: calc(100vw - var(--nb-base-unit) * 3);
  padding: calc(var(--nb-base-unit) * 2);
  border: 1px solid var(--nb-c-border);
  @include radius.surface(popover);
  background: var(--nb-c-surface);
  color: var(--nb-c-text);
  box-shadow: 0 calc(var(--nb-base-unit) * 0.5) calc(var(--nb-base-unit) * 2)
    var(--nb-c-scrim);
  text-align: start;
}

// It arrives from its trigger: down from one above it, sideways from one
// beside it.
.nb-popover__surface--bottom {
  @include motion.popover-in(nb-popover-in-bottom, translateY(-4px));
}

.nb-popover__surface--top {
  @include motion.popover-in(nb-popover-in-top, translateY(4px));
}

.nb-popover__surface--left {
  @include motion.popover-in(nb-popover-in-left, translateX(4px));
}

.nb-popover__surface--right {
  @include motion.popover-in(nb-popover-in-right, translateX(-4px));
}

// Caret: a rotated square that takes the surface and border tokens, the
// same shape NbInfoHint draws, re-aimed at the trigger after a clamp.
.nb-popover__surface--caret::after {
  content: '';
  position: absolute;
  width: var(--nb-base-unit);
  height: var(--nb-base-unit);
  background: var(--nb-c-surface);
  border: 1px solid var(--nb-c-border);
  transform: rotate(45deg);
}

.nb-popover__surface--caret.nb-popover__surface--top::after {
  bottom: calc(var(--nb-base-unit) / -2 - 1px);
  left: var(--nb-popover-caret-offset, 50%);
  margin-left: calc(var(--nb-base-unit) / -2);
  border-top: none;
  border-left: none;
}

.nb-popover__surface--caret.nb-popover__surface--bottom::after {
  top: calc(var(--nb-base-unit) / -2 - 1px);
  left: var(--nb-popover-caret-offset, 50%);
  margin-left: calc(var(--nb-base-unit) / -2);
  border-bottom: none;
  border-right: none;
}

.nb-popover__surface--caret.nb-popover__surface--left::after {
  right: calc(var(--nb-base-unit) / -2 - 1px);
  top: var(--nb-popover-caret-offset, 50%);
  margin-top: calc(var(--nb-base-unit) / -2);
  border-bottom: none;
  border-left: none;
}

.nb-popover__surface--caret.nb-popover__surface--right::after {
  left: calc(var(--nb-base-unit) / -2 - 1px);
  top: var(--nb-popover-caret-offset, 50%);
  margin-top: calc(var(--nb-base-unit) / -2);
  border-top: none;
  border-right: none;
}

// ── Phone: the popover as a bottom sheet ───────────────────
@include bp.phone {
  .nb-popover__scrim {
    position: fixed;
    inset: 0;
    z-index: calc(var(--nb-zindex-modal-dropdown) - 1);
    background: var(--nb-c-scrim);
  }

  .nb-popover__surface--sheet {
    inset-inline: 0;
    // The bottom of the visible viewport, which is the top of the keyboard
    // when one is up. Without the visual viewport properties it is the
    // screen's bottom edge.
    bottom: max(0px, calc(100% - var(--nb-vvt, 0px) - var(--nb-vvh, 100%)));
    width: 100%;
    max-width: none;
    max-height: var(--nb-vvh, 100dvh);
    overflow-y: auto;
    padding: var(--nb-base-unit) calc(var(--nb-base-unit) * 2)
      calc(var(--nb-base-unit) * 2 + env(safe-area-inset-bottom));
    border-inline: 0;
    border-bottom: 0;
    // Rounded where it meets the page, square at the screen edge.
    border-end-start-radius: 0;
    border-end-end-radius: 0;
    @include motion.popover-in(nb-popover-in-sheet, translateY(8px));
  }

  .nb-popover__sheet-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--nb-base-unit);
    margin-bottom: var(--nb-base-unit);
  }

  .nb-popover__sheet-title {
    font-size: var(--nb-type-heading-compact-size);
    font-weight: var(--nb-type-heading-compact-weight);
    line-height: var(--nb-type-heading-compact-line-height);
    color: var(--nb-c-text);
  }
}
</style>
