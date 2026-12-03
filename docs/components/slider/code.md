---
layout: nubisco
title: Slider
intro: '`NbSlider` is a draggable range input with an optional `NbNumberInput` companion. It supports single-value and two-handle range modes.'
source: src/components/Slider.vue
tab: code
pageTabs: ['usage', 'code', 'accessibility']
---

## Range mode

Set `:range="true"` and bind to a `[low, high]` array to enable two handles.

<preview>
  <NbSlider v-model="rangeValue" label="Price range" :min="0" :max="1000" :step="10" :range="true" style="width: 100%" />
</preview>

```vue
<template>
  <NbSlider
    v-model="range"
    label="Price range"
    :min="0"
    :max="1000"
    :step="10"
    :range="true"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
const range = ref<[number, number]>([200, 800])
</script>
```

## Props

| Prop         | Type                         | Default | Description                                       |
| ------------ | ---------------------------- | ------- | ------------------------------------------------- |
| `modelValue` | `number \| [number, number]` | -       | Current value or `[low, high]` for range mode     |
| `label`      | `string`                     | -       | Label above the slider                            |
| `helper`     | `string`                     | -       | Helper text                                       |
| `error`      | `string`                     | -       | Error message: shows colored underline on track   |
| `warning`    | `string`                     | -       | Warning message: shows colored underline on track |
| `min`        | `number`                     | `0`     | Minimum value                                     |
| `max`        | `number`                     | `100`   | Maximum value                                     |
| `step`       | `number`                     | `1`     | Snap interval                                     |
| `range`      | `boolean`                    | `false` | Enables two-handle range mode                     |
| `disabled`   | `boolean`                    | `false` | Disables dragging and input editing               |
| `showInput`  | `boolean`                    | `true`  | Show `NbNumberInput` alongside the track          |
| `showBounds` | `boolean`                    | `true`  | Print `min` and `max` either side of the track    |
| `trackFill`  | `string`                     | -       | A CSS background for the track, e.g. a gradient   |
| `valueText`  | `(value: number) => string`  | -       | Fills `aria-valuetext` with the words for a value |

## Events

| Event               | Payload                      | Description                           |
| ------------------- | ---------------------------- | ------------------------------------- |
| `update:modelValue` | `number \| [number, number]` | Emitted while dragging and on release |
| `change`            | `number \| [number, number]` | Also emitted on every value change    |

## A painted track and value text

`trackFill` takes any CSS background. The track becomes 8px tall with a 1px inset outline in `--nb-c-border-strong`, and the filled segment is not rendered. The background is set inline, so a validation state recolours the handle and the message and leaves the scale readable. The outline is the only colour the prop adds, and it comes from the plane the slider sits on, so it is right in light, dark and tinted dark.

`valueText` is called with each handle's value and its result is the handle's `aria-valuetext`. In range mode each handle gets its own.

```vue
<NbSlider
  v-model="opacity"
  label="Opacity"
  :track-fill="`linear-gradient(to right, transparent, ${colour})`"
  :value-text="(v) => `${v} percent`"
/>
```

Unset, neither prop renders anything: no class, no style, no attribute.

## Interaction

- Click anywhere on the track to jump the nearest handle to that position.
- Drag a handle with mouse or touch.
- Edit the value directly in the `NbNumberInput`; the handle snaps to the new value.
- Values are always snapped to the nearest `step` increment.
- The number readout is rounded to the precision implied by `step` (a `step`
  of `0.01` shows two decimals), so an off-grid value passed in from outside,
  e.g. `0.35433`, reads as `0.35` instead of overflowing the field. The handle
  position still reflects the exact value.
- In range mode, the lower handle cannot cross the upper handle.

<!--@include: ./_shared.md-->
