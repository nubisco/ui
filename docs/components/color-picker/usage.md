---
layout: nubisco
title: Color Picker
intro: '`NbColorPicker` picks any color. Three sliders move hue, saturation and lightness, a hex field takes a color someone already has, and optional swatches offer presets in one click. The value is always `#rrggbb`.'
source: src/components/ColorPicker.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

<preview :props="availableProps" v-slot="{ resultingProps }">
  <NbColorPicker v-bind="resultingProps" v-model="color" />
</preview>

```vue
<template>
  <NbColorPicker v-model="color" label="Brand color" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const color = ref('#5c35c4')
</script>
```

## When to use it

Use `NbColorPicker` when the color is the person's to choose, such as a brand
color. When the choice is between a few colors you defined, use
[`NbColorStrip`](/components/color-strip/usage) instead: it is smaller and
needs no explanation.

## Swatches

Pass `swatches` to offer presets under the sliders. Values that are not hex
colors are skipped, and duplicates are shown once.

<preview>
  <NbColorPicker v-model="branded" label="Brand color" :swatches="swatches" />
</preview>

```vue
<NbColorPicker
  v-model="color"
  label="Brand color"
  :swatches="['#5c35c4', '#214da6', '#0f766e', '#b45309', '#b91c1c']"
/>
```

## Checking the color

The picker accepts any color. If your product needs the color to be readable
on white, or against white text, check it where you use it and pass the
outcome as `error` or `warning`. The preview square shows "Aa" in black or
white, whichever reads better, so the person sees the problem too.

<!--@include: ./_shared.md-->
