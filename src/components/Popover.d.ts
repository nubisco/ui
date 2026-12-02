import type { TAnchorAlign, TAnchorSide } from '@/utils/anchorPosition.helper'

/**
 * Side of the trigger the popover prefers. It is a preference, not a
 * guarantee: the popover flips when there is no room and stays inside the
 * viewport.
 */
type TPopoverPlacement = `${TAnchorSide}`

/**
 * Where the popover sits along the trigger's edge. `start` lines up the
 * leading edges (left in a left-to-right page, right in a right-to-left one,
 * top for a `left` or `right` placement), `end` the trailing edges, `center`
 * centres the two.
 */
type TPopoverAlign = `${TAnchorAlign}`

interface IPopoverProps {
  /**
   * Whether the popover is open. Use it as `v-model:open` to open and close it
   * from outside. Without it the trigger opens and closes it on its own.
   */
  open?: boolean
  /** Preferred side of the trigger. Defaults to `bottom`. */
  placement?: TPopoverPlacement
  /** Alignment along the trigger's edge. Defaults to `start`. */
  align?: TPopoverAlign
  /** Draws a caret pointing at the trigger, as Carbon's Popover does. Off by default. */
  caret?: boolean
  /**
   * The accessible name of the dialog, and the title of the sheet on a phone.
   * Set it: a dialog with no name is announced as just "dialog".
   */
  label?: string
  /** Teleport target for the popover. Defaults to `body`. */
  teleportTo?: string
}

/** What the `trigger` slot receives. Bind `props` on the control that opens it. */
interface IPopoverTriggerSlotProps {
  /** Whether the popover is open. */
  open: boolean
  /** Opens a closed popover, closes an open one. */
  toggle: () => void
  /**
   * `aria-haspopup`, `aria-expanded`, `aria-controls`, and the click and
   * Escape handlers. `v-bind` them on the trigger button.
   */
  props: Record<string, unknown>
}

export type {
  IPopoverProps,
  IPopoverTriggerSlotProps,
  TPopoverAlign,
  TPopoverPlacement,
}
