---
layout: nubisco
title: Color Picker
intro: '`NbColorPicker` picks any color. Three sliders move hue, saturation and lightness, a hex field takes a color someone already has, and optional swatches offer presets in one click. The value is always `#rrggbb`.'
source: src/components/ColorPicker.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: not recorded
  keyboard: tested
  screenReader: not recorded
---

## Accessibility

- **The sliders are native range inputs.** Arrow keys move them one step,
  Page Up and Page Down move them further, Home and End go to the ends, and
  touch works as it does everywhere else. A drawn two-dimensional area was
  left out on purpose: it would have had to rebuild all of that.
- **Every control is named.** The group is named by its label, each slider by
  its own visible label (Hue, Saturation, Lightness), and the hex field by
  its label. Each slider reads its value in words, such as "240 degrees" or
  "50%".
- **A color can always be typed.** Someone who cannot drag, or who has their
  brand's hex, types it. A half-typed value changes nothing, and one left
  invalid says what is expected.
- **Swatches are one radio group.** One tab stop, the arrow keys move between
  them and choose, Home and End go to the ends, and each is named by its hex.
- **Messages describe the group.** `error`, `warning` and `helper` are read
  with it.
- **Forced colors keep the real colors.** The tracks, swatches and preview opt
  out of the substitution, because the color is the content.
- **Nothing depends on telling colors apart.** Every value is also shown as
  hex and as numbers.

<!--@include: ./_shared.md-->
