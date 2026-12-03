---
layout: nubisco
title: Color Strip
intro: '`NbColorStrip` is a row of color swatches that acts as a color picker. It supports single selection, multi-selection, wrapping into a square grid, a null/clear option, and a view-only mode.'
source: src/components/ColorStrip.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: tested
  keyboard: tested
  screenReader: not recorded
---

## What the component guarantees

- **Every swatch has a name.** The option's `label` when it has one ("Emerald"), otherwise its colour read out ("Color #4acf7b"). The null swatch is "No color". Both strings come from `provideNbStrings()`.
- **One colour is a radio group.** A strip that selects one colour is `role="radiogroup"`, named by its `label` through `aria-labelledby`, and each swatch is a `radio` with `aria-checked`. The tree exposes "Color, radio group" and "Emerald, radio, checked".
- **Several colours are toggle buttons.** With `allowMultiple`, the strip is a `group` named by its label, and each swatch is a button with `aria-pressed`.
- **A view-only strip claims nothing.** With `onlyView` there is no group role and no state, only the names, because nothing can be chosen.
- **None of this moves a pixel.** The names and states are attributes only: no class, style or element changed, which `tests/ColorStrip.default.test.ts` holds against the markup and styles recorded before they existed.
- Names, states and keys tested in `tests/ColorStrip.test.ts`, markup by axe in `tests/axe.test.ts`, and the keys in a real browser in `e2e/color-strip-roving.spec.ts`.

## Keyboard

By default every swatch is a Tab stop of its own, as it always was.

| Key                                 | Action             |
| ----------------------------------- | ------------------ |
| <kbd>Tab</kbd>                      | To the next swatch |
| <kbd>Space</kbd> / <kbd>Enter</kbd> | Picks the swatch   |

With `roving`, the strip is one Tab stop, resting on the selected swatch or the first one.

| Key                                 | Action                                  |
| ----------------------------------- | --------------------------------------- |
| <kbd>Tab</kbd>                      | Into the strip, and out of it           |
| <kbd>→</kbd> / <kbd>←</kbd>         | Next or previous swatch, wrapping round |
| <kbd>Home</kbd> / <kbd>End</kbd>    | First or last swatch                    |
| <kbd>Space</kbd> / <kbd>Enter</kbd> | Picks the swatch                        |

The arrow keys move focus and do not pick, so a person can look along the row before choosing. Up and Down are left alone, so inside a menu they still move between its entries.

## What you own

- **A `label` on the strip.** Without one the group has no name. If you use the `label` slot instead of the prop, name the strip yourself.
- **A `label` on each option, where the colour has a name.** "Color #dc2626" is accurate, "Crimson" is what a person calls it.
- **`roving` where the strip sits among other controls.** Five swatches are five presses of Tab without it.

## Known gaps

- **No manual screen reader pass** has been recorded for this component.

<!--@include: ./_shared.md-->
