---
layout: nubisco
title: Color Strip
intro: '`NbColorStrip` is a row of color swatches that acts as a color picker. It supports single selection, multi-selection, wrapping into a square grid, a null/clear option, and a view-only mode.'
source: src/components/ColorStrip.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

<preview :props="availableProps" v-slot="{ resultingProps }">
  <NbColorStrip v-bind="resultingProps" v-model="singleModel" />
</preview>

```vue
<template>
  <NbColorStrip v-model="color" label="Theme Color" :options="options" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const color = ref('')
const options = [
  { value: 'grape', color: '#5c35c4' },
  { value: 'emerald', color: '#4acf7b' },
  { value: 'ocean', color: '#214da6' },
]
</script>
```

## One Tab stop, with `roving`

By default every swatch is its own Tab stop. Set `roving` and the strip becomes one: Tab lands on the selected swatch (or the first), Left and Right move between swatches, Home and End jump to the ends, and Space or Enter picks. Use it where the strip sits among other controls, such as a colour panel or a menu, so the swatches do not cost a press of Tab each.

<preview>
  <NbColorStrip v-model="rovingModel" label="Label color" :options="namedOptions" roving />
</preview>

```vue
<template>
  <NbColorStrip v-model="color" label="Label color" :options="options" roving />
</template>
```

Give each option a `label` ("Emerald") and a screen reader says it. Without one, the swatch is named by its colour ("Color #4acf7b").

## View-only mode

Use `onlyView` to display the selected color without allowing interaction.

<preview>
  <NbColorStrip v-model="singleModel" :options="[singleModel]" onlyView />
</preview>

<!--@include: ./_shared.md-->
