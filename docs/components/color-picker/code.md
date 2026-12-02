---
layout: nubisco
title: Color Picker
intro: '`NbColorPicker` picks any color. Three sliders move hue, saturation and lightness, a hex field takes a color someone already has, and optional swatches offer presets in one click. The value is always `#rrggbb`.'
source: src/components/ColorPicker.vue
tab: code
pageTabs: ['usage', 'code', 'accessibility']
---

## Props

| Prop         | Type             | Default | Description                                                                     |
| ------------ | ---------------- | ------- | ------------------------------------------------------------------------------- |
| `modelValue` | `string \| null` | `null`  | The color as `#rrggbb`. Three digit hex is widened. Without one, black          |
| `label`      | `string`         | none    | Names the group. Without it the group is named by the `colorPickerLabel` string |
| `swatches`   | `string[]`       | `[]`    | Preset colors shown as one-click swatches. Invalid values are skipped           |
| `helper`     | `string`         | none    | A hint under the picker                                                         |
| `warning`    | `string`         | none    | A caution under the picker, shown when there is no error                        |
| `error`      | `string`         | none    | An error under the picker. Wins over `warning` and `helper`                     |
| `disabled`   | `boolean`        | `false` | Turns every control off                                                         |
| `required`   | `boolean`        | `false` | Marks the label as required                                                     |
| `name`       | `string`         | none    | Drives the generated ids. The hex field is named `<name>-hex`                   |
| `id`         | `string`         | none    | Explicit id for the picker                                                      |

## Events

| Event               | Payload  | When                                                                    |
| ------------------- | -------- | ----------------------------------------------------------------------- |
| `update:modelValue` | `string` | Every change, as a slider moves or a complete hex is typed              |
| `change`            | `string` | A change is settled: a slider is released, a hex typed, a swatch chosen |

Only valid colors are emitted. A half-typed hex waits, and one left invalid
shows an error in the field when it loses focus.

A typed or chosen color comes out exactly as given. The sliders keep their
own hue, saturation and lightness beside it, so a grey keeps the hue the
person had picked.

## Helpers

`normalizeHex`, `hexToHsl`, `hslToHex` and `contrastRatio` live in
`src/utils/color.helper.ts`, used by the picker.

## Strings

`colorPickerLabel`, `colorPickerHue`, `colorPickerSaturation`,
`colorPickerLightness`, `colorPickerHex`, `colorPickerInvalid`,
`colorPickerSwatches`, `colorPickerDegrees(value)` and
`colorPickerPercent(value)`, in the string catalogue.

<!--@include: ./_shared.md-->
