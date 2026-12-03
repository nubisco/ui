---
layout: nubisco
title: Slider
intro: '`NbSlider` is a draggable range input with an optional `NbNumberInput` companion. It supports single-value and two-handle range modes.'
source: src/components/Slider.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: tested
  keyboard: tested
  screenReader: not recorded
---

## What the component guarantees

- **Handles are sliders.** Each handle is `role="slider"` in the tab order, with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`. A single slider is named by its `label` (`aria-labelledby`). In range mode the two handles are named "Minimum" and "Maximum", after the label when there is one, and each handle's bounds stop at the other's value, so the reader hears the real limits.
- **Validation a reader hears.** With `error`, each handle carries `aria-invalid="true"` and `aria-describedby` points at the visible message by its id (`{id}-error`, `{id}-warning`, `{id}-helper`). A message present on load is read on focus; one that appears or changes later mounts with `role="alert"` (error) or `role="status"` (warning).
- **A visible focus ring.** The single handle draws 2px of `--nb-c-focus-ring`. A range handle is clipped to a triangle, which would clip its outline, so the track carries the ring while either handle has focus.
- **Words for the value, when you give them.** With `valueText`, each handle carries `aria-valuetext` ("214 degrees", "40 percent"), so a value with a unit or a meaning is read as such. Without it, the bare number is read.
- **A painted track holds 3:1.** With `trackFill`, the track takes a 1px inset outline in `--nb-c-border-strong`, which the theme measures at 3:1 against the plane it sits on, in light, dark and tinted dark. The handle keeps its own fill and focus ring.
- **The number field says what its handle says.** With `show-input`, each `NbNumberInput` beside the track is an editable spin button named exactly as the handle it edits: "Volume" for a single slider, "Price Minimum" and "Price Maximum" for a range, from the same elements (`aria-labelledby` on the field's `<input>`). A range without a label names its fields "Minimum" and "Maximum", as it names its handles.
- Keys and validation tested in `tests/fieldValidationAria.test.ts`, `valueText` and `trackFill` in `tests/Slider.test.ts`, the number fields' names in `tests/Slider.default.test.ts`, markup by axe in `tests/axe.test.ts`, and the painted track's outline in each theme in `e2e/slider-track-fill.spec.ts`.

## Keyboard

| Key                                       | Action               |
| ----------------------------------------- | -------------------- |
| <kbd>→</kbd> <kbd>↑</kbd>                 | Up one `step`        |
| <kbd>←</kbd> <kbd>↓</kbd>                 | Down one `step`      |
| <kbd>Page Up</kbd> / <kbd>Page Down</kbd> | Up or down ten steps |
| <kbd>Home</kbd> / <kbd>End</kbd>          | To `min` or `max`    |

## What you own

- **A `label`.** Without it a single slider has no name, neither the handle nor the number field beside it.
- **Units and meaning.** `aria-valuenow` is a bare number. If the value is a percentage, a price or a time, pass `valueText`, or say so in the label ("Volume, percent").
- **The picture on a painted track.** `trackFill` is drawn as given. The outline keeps its edge visible, but whether the gradient itself reads is yours: never let it be the only way to know the value.
- **Not acting on every step.** Keys emit `update:modelValue` and `change` on every press. Debounce anything expensive.

## Known gaps

- No manual screen reader pass has been recorded for this component.

<!--@include: ./_shared.md-->
