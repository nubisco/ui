---
layout: nubisco
title: Color Picker
intro: '`NbColorPicker` is a form field for a color. It takes a hex value typed directly, shows the color as its leading mark, and has a palette button that opens an `NbColorPanel` in an `NbPopover`.'
source: src/components/ColorPicker.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: tested
  keyboard: tested
  screenReader: not recorded
---

## Keyboard

| Where          | Key                                 | Does                                                                                                |
| -------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| Field          | Typing, <kbd>Enter</kbd>            | Commits the typed hex                                                                               |
| Field          | <kbd>Esc</kbd>                      | Takes back an edit in progress. With nothing to take back, it is left for a dialog around the field |
| Palette button | <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the panel. Focus moves into it                                                      |
| Panel          | <kbd>Esc</kbd>                      | Closes it and returns focus to the palette button                                                   |
| Panel          | <kbd>Tab</kbd>                      | Moves through it. Past the last control, closes it and moves on                                     |

Inside the panel, the keys are `NbColorPanel`'s.

## What the component guarantees

- **A field like any other.** "Primary color, edit text, #2f6fde". The helper, warning or error is its description, and an invalid hex sets `aria-invalid`.
- **The palette button is named after the field.** "Choose primary color, button, pop-up dialog, collapsed", through `aria-haspopup="dialog"` and `aria-expanded` from `NbPopover`.
- **The popover is a dialog named by the label**, not modal and never a focus trap, as `NbPopover` guarantees.
- **The value is never color alone.** The leading swatch is decorative and hidden from assistive technology. The hex text in the field is the value.
- **An Escape that takes back an edit is spent.** A dialog around the field stays open. The next Escape reaches it.
- Tested in `tests/ColorPicker.test.ts`, markup by axe in `tests/axe.test.ts`, and in a real browser in `e2e/color-panel.spec.ts`.

## What you own

- **A `label`.** It names the field, the palette button and the popover.
- **Names for your presets**, as on `NbColorPanel`.

## Known gaps

- **Default variant only.** `NbTextInput`'s fluid variant draws neither the leading swatch nor the palette button yet.
- **No manual screen reader pass** has been recorded for this component.

<!--@include: ./_shared.md-->
