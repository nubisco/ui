---
layout: nubisco
title: Color Panel
intro: '`NbColorPanel` is where a person chooses a color: presets first, then hue, saturation and lightness, then the hex value. It is built from `NbColorStrip`, `NbSlider` and `NbTextInput`, paints no surface of its own, and works in three places: inline in a form, in an `NbPopover`, and in an `NbMenu`.'
source: src/components/ColorPanel.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: tested
  keyboard: tested
  screenReader: not recorded
---

## Keyboard

| Where       | Key                                                                                 | Does                                                                                                           |
| ----------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Presets     | <kbd>Tab</kbd>                                                                      | Into the row, on the chosen swatch or the first. One stop for the row                                          |
| Presets     | <kbd>→</kbd> / <kbd>←</kbd>                                                         | Next or previous swatch, wrapping round                                                                        |
| Presets     | <kbd>Home</kbd> / <kbd>End</kbd>                                                    | First or last swatch                                                                                           |
| Presets     | <kbd>Space</kbd> / <kbd>Enter</kbd>                                                 | Picks the swatch                                                                                               |
| Each slider | Arrows, <kbd>Page Up</kbd> / <kbd>Page Down</kbd>, <kbd>Home</kbd> / <kbd>End</kbd> | `NbSlider`'s keys: by 1, by 10, to the ends                                                                    |
| Hex field   | <kbd>Enter</kbd>                                                                    | Commits the typed value                                                                                        |
| Hex field   | <kbd>Esc</kbd>                                                                      | Takes back an edit in progress. With nothing to take back, it is left for the popover or menu around the panel |

In an `NbMenu`, the swatch row is one stop in the menu's order: <kbd>↑</kbd> and <kbd>↓</kbd> move between the menu's entries and the row, <kbd>←</kbd> and <kbd>→</kbd> between swatches. An `NbSubmenu` holding the panel moves focus to its first control when it opens from the keyboard.

## What the component guarantees

- **Every control is a library control with its own name.** The presets are an `NbColorStrip` radio group ("Blue, radio, checked"), the sliders are `NbSlider`s named "Hue", "Saturation" and "Lightness", and the hex field is an `NbTextInput` named "Hex".
- **Each slider says its value in words.** "Hue, slider, 214 degrees", "Saturation, slider, 72 percent", through `aria-valuetext`.
- **One visible name.** With presets, the panel's `label` is the radio group's label, and the panel's group is named by the same element, so the name is written once.
- **The committed value is read once.** A polite live region reads "Color #2f6fde" after a commit. A drag commits on release, and a run of key presses is read when the presses stop, so it never reads every step.
- **An invalid hex is an error, not a silent change.** The field shows its message, `aria-invalid` is set, the message is the field's description, and the value is kept.
- **The value is never color alone.** The hex text is always shown beside the preview (WCAG 1.4.1).
- **Every swatch keeps an edge.** Swatches and the preview are outlined in `--nb-c-border-strong`, which holds 3:1 against the plane they sit on (WCAG 1.4.11), in light, dark and tinted dark.
- **Forced colors keep the fill.** The swatch and preview fills are content, so they keep their color, and the hex text carries the value regardless.
- **The panel's keys stay in it.** An arrow key on a slider or in the hex field, and a <kbd>Tab</kbd> between the panel's own controls, do not reach a menu around it. <kbd>Esc</kbd>, and a <kbd>Tab</kbd> off either end, do.
- **A phone gets a 44px tap** on each swatch and slider handle, inside the phone touch query only.
- Tested in `tests/ColorPanel.test.ts`, markup by axe in `tests/axe.test.ts`, and in a real browser (layers, themes, the popover, the menu and a phone) in `e2e/color-panel.spec.ts`.

## What you own

- **A `label`.** Without one, the presets are an unnamed radio group. Inside an `NbPopover` the dialog's own label is a fair name, which is what `NbColorPicker` does.
- **Names for your presets.** "Color #da1e28" is accurate, "Red" is what a person calls it.
- **Whether a color is readable where you use it.** The panel picks a color. If a brand color must reach 4.5:1 on a surface, that is the product's rule to check.

## Known gaps

- **At `md`, each slider's number input has no name of its own.** It comes from `NbSlider`, whose number input is not yet named after the slider's label (the same entry is in `tests/axe-baseline.json` for `NbSlider`). The handle beside it is named. At `sm` there is no number input.
- **In a menu, Up and Down reach the swatch row only from the entries next to it.** A menu that wraps from its last entry to its first does not stop on a row placed first.
- **No manual screen reader pass** has been recorded for this component.

<!--@include: ./_shared.md-->
