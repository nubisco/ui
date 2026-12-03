---
layout: nubisco
title: Color Panel
intro: '`NbColorPanel` is where a person chooses a color: presets first, then hue, saturation and lightness, then the hex value. It is built from `NbColorStrip`, `NbSlider` and `NbTextInput`, paints no surface of its own, and works in three places: inline in a form, in an `NbPopover`, and in an `NbMenu`.'
source: src/components/ColorPanel.vue
tab: code
pageTabs: ['usage', 'code', 'accessibility']
---

## Value

`v-model` is a `#rrggbb` string in lowercase, or `null`. A value given in another form (`#2F6FDE`, `#abc`) is read as its `#rrggbb` equivalent. The hex string is the source of truth: the sliders are derived from it, and a hex is only rebuilt from them when a slider moves, so rounding never changes a value someone typed.

```vue
<script setup lang="ts">
import { ref } from 'vue'

const color = ref<string | null>('#2f6fde')

async function save(value: string | null) {
  await api.updateBrand({ color: value })
}
</script>

<template>
  <NbColorPanel
    v-model="color"
    label="Primary color"
    :swatches="presets"
    @change="save"
  />
</template>
```

`update:modelValue` follows a drag. `change` fires once per commit, so `save` above runs on release, on a picked preset, on <kbd>Enter</kbd> and on leaving a field that changed, never on every step of a drag.

## Presets

`swatches` takes hex strings or options. An option takes its color from `color`, else from `value`, and its name from `label`, which a screen reader says instead of the hex value. A preset that is not a hex color is left out.

```ts
const presets = [
  '#2f6fde',
  { value: '#0f8a7e', label: 'Teal' },
  { value: 'brand', color: '#7c4dde', label: 'Brand purple' },
]
```

## Props

| Prop         | Type                    | Default | Description                                                                   |
| ------------ | ----------------------- | ------- | ----------------------------------------------------------------------------- |
| `modelValue` | `string \| null`        | `null`  | The color, `#rrggbb` lowercase, or `null`. Use as `v-model`.                  |
| `swatches`   | `string[] \| IOption[]` | `[]`    | Presets, shown first. Hex colors only.                                        |
| `custom`     | `boolean`               | `true`  | The sliders and the hex field. `false` leaves the presets only.               |
| `nullable`   | `boolean`               | `false` | Offers "No color" as the first swatch, and lets an emptied hex field be null. |
| `size`       | `'md' \| 'sm'`          | `'md'`  | `md` gives each slider its number input and bounds. `sm` drops both.          |
| `label`      | `string`                | none    | Names the panel. With presets, it is also the presets' visible label.         |
| `disabled`   | `boolean`               | `false` | Prevents any change and dims the controls.                                    |
| `readonly`   | `boolean`               | `false` | Shows the value. The hex can be selected and copied, nothing changes.         |
| `id`         | `string`                | auto    | Base for the ids of the parts.                                                |

## Events

| Event               | Payload          | Description                                                           |
| ------------------- | ---------------- | --------------------------------------------------------------------- |
| `update:modelValue` | `string \| null` | Every change, live, for `v-model`.                                    |
| `change`            | `string \| null` | Once per commit: release, a picked preset, Enter, or leaving a field. |

Picking the preset that is already chosen, or pressing <kbd>Enter</kbd> in the hex field without changing it, still reports `change`: it is a choice, and a menu that closes on `change` closes on it. Leaving a field that did not change reports nothing.

## Exposed methods

| Member  | Type         | Description                               |
| ------- | ------------ | ----------------------------------------- |
| `focus` | `() => void` | Moves focus to the panel's first control. |

## Strings

The names the panel writes itself come from `provideNbStrings()`, in US English by default.

| Key                    | Default                                                                |
| ---------------------- | ---------------------------------------------------------------------- |
| `colorPanelHue`        | `Hue`                                                                  |
| `colorPanelSaturation` | `Saturation`                                                           |
| `colorPanelLightness`  | `Lightness`                                                            |
| `colorPanelHex`        | `Hex`                                                                  |
| `colorPanelDegrees`    | `(n) => '214 degrees'`                                                 |
| `colorPanelPercent`    | `(n) => '40 percent'`                                                  |
| `colorPanelInvalidHex` | `Use six hex digits, for example #2f6fde.`                             |
| `colorStripColor`      | `(hex) => 'Color #2f6fde'`, also the announcement of a committed value |
| `colorStripNoColor`    | `No color`                                                             |

## Tokens used

The panel paints no surface and names no color or depth. These are the tokens of whatever plane holds it.

| Token                                           | Applied to                                           |
| ----------------------------------------------- | ---------------------------------------------------- |
| `--nb-c-border-strong`                          | The outline of each swatch and of the preview        |
| `--nb-c-field-bg`, `--nb-c-border`, text tokens | Through `NbTextInput`, `NbSlider` and `NbColorStrip` |
| `--nb-radius-control`                           | The preview's corner, the same as a swatch's         |
| `--nb-field-height-md`, `--nb-field-height-sm`  | The preview's size, the hex field's height           |
| `--nb-spacing-16`, `--nb-spacing-8`             | The gaps between rows                                |

<!--@include: ./_shared.md-->
