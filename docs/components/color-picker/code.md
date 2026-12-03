---
layout: nubisco
title: Color Picker
intro: '`NbColorPicker` is a form field for a color. It takes a hex value typed directly, shows the color as its leading mark, and has a palette button that opens an `NbColorPanel` in an `NbPopover`.'
source: src/components/ColorPicker.vue
tab: code
pageTabs: ['usage', 'code', 'accessibility']
---

## Value

`v-model` is a `#rrggbb` string in lowercase, or `null`. `update:modelValue` follows every change, including a drag in the panel. `change` fires once per commit: <kbd>Enter</kbd> or blur in the field when the value changed, or a commit in the panel.

```vue
<script setup lang="ts">
import { ref } from 'vue'

const brand = ref<string | null>('#2f6fde')
</script>

<template>
  <NbColorPicker
    v-model="brand"
    label="Primary color"
    :swatches="presets"
    @change="save"
  />
</template>
```

## Composition

The picker is `NbTextInput`, `NbButton`, `NbPopover` and `NbColorPanel`, put together. It has no color logic of its own beyond reading what was typed, so anything the panel does (presets, sliders, the hex field, the keyboard) is the panel's. A swatch button in a toolbar composes the same parts without the field: see the popover mode on the [Color Panel](../color-panel/usage) page.

## Props

| Prop          | Type                           | Default | Description                                                               |
| ------------- | ------------------------------ | ------- | ------------------------------------------------------------------------- |
| `modelValue`  | `string \| null`               | `null`  | The color, `#rrggbb` lowercase, or `null`. Use as `v-model`.              |
| `label`       | `string`                       | `''`    | The field's label. Also names the palette button and the popover.         |
| `helper`      | `string`                       | `''`    | Helper text under the field.                                              |
| `warning`     | `string`                       | `''`    | Warning under the field.                                                  |
| `error`       | `string`                       | `''`    | Error under the field. An invalid typed hex shows its own error first.    |
| `placeholder` | `string`                       | `''`    | Placeholder while the field is empty.                                     |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'`  | Field size. The panel is always `sm`.                                     |
| `swatches`    | `string[] \| IOption[]`        | `[]`    | Presets in the panel.                                                     |
| `custom`      | `boolean`                      | `true`  | Sliders and hex field in the panel.                                       |
| `nullable`    | `boolean`                      | `false` | Allows no color: an empty field sets `null`, the panel offers "No color". |
| `disabled`    | `boolean`                      | `false` | Disables the field and the palette button.                                |
| `readonly`    | `boolean`                      | `false` | Shows the value. The palette button is disabled.                          |
| `required`    | `boolean`                      | `false` | Marks the field as required.                                              |
| `id`, `name`  | `string`                       | auto    | Passed to the native field.                                               |

## Events

| Event               | Payload          | Description                                    |
| ------------------- | ---------------- | ---------------------------------------------- |
| `update:modelValue` | `string \| null` | Every change, for `v-model`.                   |
| `change`            | `string \| null` | Once per commit, in the field or in the panel. |

## Exposed methods

| Member       | Type         | Description      |
| ------------ | ------------ | ---------------- |
| `openPanel`  | `() => void` | Opens the panel. |
| `closePanel` | `() => void` | Closes it.       |

## Strings

| Key                    | Default                                                  |
| ---------------------- | -------------------------------------------------------- |
| `colorPickerChoose`    | `(label) => 'Choose primary color'`, or `Choose a color` |
| `colorPanelInvalidHex` | `Use six hex digits, for example #2f6fde.`               |

## Tokens used

| Token                  | Applied to                                          |
| ---------------------- | --------------------------------------------------- |
| `--nb-c-border-strong` | The outline of the leading swatch                   |
| `--nb-radius-control`  | The leading swatch's corner, the same as a preset's |

Everything else is `NbTextInput`'s, `NbPopover`'s and `NbColorPanel`'s.

<!--@include: ./_shared.md-->
