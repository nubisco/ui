---
layout: nubisco
title: Popover
intro: "`NbPopover` is a small non-modal dialog anchored to the control that opens it. It holds anything a person works in and then leaves: a colour panel, a filter form, a quick edit. It follows Carbon's Popover, paints through the surface API, and becomes a bottom sheet on a phone."
source: src/components/Popover.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: not recorded
  keyboard: tested
  screenReader: not recorded
---

## Keyboard

| Key                                 | Does                                                              |
| ----------------------------------- | ----------------------------------------------------------------- |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On the trigger, opens or closes it                                |
| <kbd>Tab</kbd>                      | Moves between its controls. Past the last, closes it and moves on |
| <kbd>Shift</kbd> + <kbd>Tab</kbd>   | Before the first control, closes it and returns to the trigger    |
| <kbd>Esc</kbd>                      | Closes it and returns focus to the trigger                        |

## Accessibility

- The content is `role="dialog"`, not modal, and named by `label`. Set `label`: a dialog with no name is announced as just "dialog".
- The trigger props carry `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` pointing at the dialog while it is open.
- Opening moves focus to the first control inside, or to the dialog itself when it has none. On a phone the sheet itself takes focus, so a text field at its top does not raise the keyboard over the sheet.
- Escape, a press outside and the trigger close it and return focus to the trigger. A press that lands on another control keeps that control focused.
- It never traps focus. <kbd>Tab</kbd> past its last control closes it and moves on to whatever follows the trigger, because the popover is teleported to the end of the page and the browser's own next stop would be the address bar.
- An Escape that a control inside spent closing its own list (a select, a calendar) does not also close the popover. An Escape the popover spends does not also close an enclosing menu or dialog.
- Inside an `NbModal` or `NbConfirm`, the dialog's focus trap treats the popover as part of it.
- The arrival animation keeps its fade and drops its travel under `prefers-reduced-motion: reduce`.

<!--@include: ./_shared.md-->
