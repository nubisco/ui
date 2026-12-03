---
layout: nubisco
title: Slider
intro: '`NbSlider` is a draggable range input with an optional `NbNumberInput` companion. It supports single-value and two-handle range modes.'
source: src/components/Slider.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

<preview :props="availableProps" v-slot="{ resultingProps }">
  <NbSlider v-model="value" v-bind="resultingProps" style="width: 100%" />
</preview>

```vue
<template>
  <NbSlider v-model="volume" label="Volume" :min="0" :max="100" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
const volume = ref(50)
</script>
```

## Without number input

Hide the companion input when screen space is tight or the precise value is not important.

<preview>
  <NbSlider v-model="value" label="Brightness" :show-input="false" style="width: 100%" />
</preview>

## A painted track

When the scale is itself a picture (a hue, an opacity, a temperature), pass it as `track-fill`. The track grows to 8px so the picture can be read, takes a 1px outline in the plane's strong border so its pale end never melts into the surface, and leaves out the filled segment, because the picture already shows where the value sits. Pair it with `value-text`, so a screen reader hears what the number means.

<preview>
  <NbSlider v-model="hue" label="Hue" :min="0" :max="360" :track-fill="hueFill" :value-text="degrees" :show-input="false" style="width: 100%" />
</preview>

```vue
<template>
  <NbSlider
    v-model="hue"
    label="Hue"
    :min="0"
    :max="360"
    :track-fill="rainbow"
    :value-text="(v) => `${v} degrees`"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
const hue = ref(214)
const rainbow =
  'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)'
</script>
```

Without either prop the slider is drawn exactly as before.

## Validation states

<preview>
  <NbSlider v-model="value" label="Budget" error="Value exceeds limit" style="width: 100%" />
  <NbSlider v-model="value" label="Budget" warning="Approaching limit" style="width: 100%" />
</preview>

<!--@include: ./_shared.md-->
