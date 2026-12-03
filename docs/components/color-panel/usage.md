---
layout: nubisco
title: Color Panel
intro: '`NbColorPanel` is where a person chooses a color: presets first, then hue, saturation and lightness, then the hex value. It is built from `NbColorStrip`, `NbSlider` and `NbTextInput`, paints no surface of its own, and works in three places: inline in a form, in an `NbPopover`, and in an `NbMenu`.'
source: src/components/ColorPanel.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

<preview :props="availableProps" v-slot="{ resultingProps }">
  <div style="width: 100%; max-width: 420px">
    <NbColorPanel v-bind="resultingProps" v-model="brand" :swatches="presets" @change="brandCommitted = $event" />
    <p style="margin: 16px 0 0; font-size: 12px">Value <code>{{ brand ?? 'null' }}</code>, last change <code>{{ brandCommitted ?? 'none' }}</code></p>
  </div>
</preview>

```vue
<template>
  <NbColorPanel
    v-model="brand"
    label="Primary color"
    :swatches="presets"
    @change="save"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const brand = ref('#2f6fde')
const presets = [
  { value: '#2f6fde', label: 'Blue' },
  { value: '#0f8a7e', label: 'Teal' },
  { value: '#da1e28', label: 'Red' },
]
</script>
```

## When to use it

Use the panel wherever a person picks a color: a brand color in settings, a label color in a menu, a fill in an inspector. It is the one place the library's color logic lives, so a product never builds its own sliders or hex field for this.

- For a color in a form, with a label, a message and a typed hex value, use `NbColorPicker`. It is a field that opens this panel in a popover.
- For a fixed set of colors and nothing else, `:custom="false"` gives the presets alone. `NbColorStrip` is the bare row, if you need its multi-select or view-only modes.

## Presets and free choice

The presets come first. Picking one sets the value. Moving a slider or typing a hex sets a custom value, and no preset is checked. With `:custom="false"` the panel is the presets alone. With no `swatches` it is the free choice alone. `nullable` adds "No color" as the first swatch, which sets the value to `null`.

The value is always `#rrggbb` in lowercase. A typed `#abc` becomes `#aabbcc`. An invalid hex shows the field's error and keeps the previous value, and <kbd>Escape</kbd> takes the edit back. Alpha is not supported.

## Live and committed

`update:modelValue` follows every move, so a preview can follow a drag. `change` fires once per commit: a slider released, a preset picked, <kbd>Enter</kbd> in the hex field, or focus leaving a field that changed. A product that saves to a server listens to `change`.

## Sizes

At `md` each slider has its number input and its bounds. At `sm`, the size for popovers, menus and inspectors, it has neither: in a narrow surface the number input left the track a few pixels wide, and the hex field already gives exact entry.

<preview>
  <div style="width: 272px">
    <NbColorPanel v-model="inspector" label="Fill" :swatches="presets.slice(0, 6)" size="sm" />
  </div>
</preview>

## The three modes

### 1. Inline, in a form or settings page

Place the panel directly. Its width follows the form column. Its `label` names it, or put it in an `NbField`.

```vue
<NbColorPanel v-model="brand" label="Primary color" :swatches="presets" />
```

### 2. In a popover, from a field or a swatch button

`NbColorPicker` is the form field: it opens this panel in an `NbPopover`. A toolbar or a table cell that only needs a swatch button composes the two general parts itself:

<preview>
  <NbPopover label="Text color">
    <template #trigger="{ props }">
      <NbButton v-bind="props" variant="ghost" size="sm">
        <span :style="{ display: 'inline-block', width: '16px', height: '16px', marginInlineEnd: '8px', background: textColor, boxShadow: 'inset 0 0 0 1px var(--nb-c-border-strong)' }" />
        Text color
      </NbButton>
    </template>
    <div style="width: 272px">
      <NbColorPanel v-model="textColor" :swatches="presets" size="sm" />
    </div>
  </NbPopover>
</preview>

```vue
<NbPopover label="Text color">
  <template #trigger="{ props }">
    <NbButton v-bind="props" variant="ghost" size="sm">Text color</NbButton>
  </template>
  <NbColorPanel v-model="textColor" :swatches="presets" size="sm" />
</NbPopover>
```

The popover pins itself to the top layer and the panel reads that layer's tokens, so nothing here sets a color or a depth. Give the panel a width (272px holds eight presets in a row): the popover is sized by its content.

### 3. In a context or overflow menu

The menu shows the presets as one row, and "Custom color..." one step away. On a desktop that is an `NbSubmenu` holding the panel without presets. On a phone a side submenu has no room, so "Custom color..." is an `NbMenuItem` that closes the menu and opens the panel in an `NbPopover`, which is a bottom sheet there. Picking a preset closes the menu, because the panel reports a `change`. The custom panel closes it on <kbd>Enter</kbd>.

<preview>
  <ul style="list-style: none; margin: 0; padding: 0; width: 100%; max-width: 420px">
    <li v-for="row in rows" :key="row.name" style="display: flex; align-items: center; gap: 12px; padding: 4px 0 4px 12px; border-bottom: 1px solid var(--nb-c-border)">
      <span :style="{ width: '16px', height: '16px', background: row.color, boxShadow: 'inset 0 0 0 1px var(--nb-c-border-strong)' }" />
      <span style="flex: 1">{{ row.name }}</span>
      <code style="font-size: 12px">{{ row.color }}</code>
      <NbButton variant="ghost" size="sm" icon="dots-three-vertical" :label="`Actions for ${row.name}`" @click="openRowMenu(row, $event)" />
    </li>
  </ul>
  <NbMenu ref="menu" :open="menuOpen" :min-width="248" :max-width="304" @close="menuOpen = false">
    <NbMenuItem label="Rename" icon="pencil-simple" @select="menuOpen = false" />
    <NbMenuDivider />
    <li role="none" style="padding: 8px 16px 12px">
      <NbColorPanel v-if="active" v-model="active.color" label="Color" :swatches="presets" :custom="false" size="sm" @change="menuOpen = false" />
    </li>
    <NbMenuItem v-if="phone" label="Custom color..." icon="palette" @select="openCustom" />
    <NbSubmenu v-else label="Custom color..." icon="palette">
      <li role="none" style="width: 272px; padding: 16px">
        <NbColorPanel v-if="active" v-model="active.color" size="sm" @change="menuOpen = false" />
      </li>
    </NbSubmenu>
    <NbMenuDivider />
    <NbMenuItem label="Delete" icon="trash" danger @select="menuOpen = false" />
  </NbMenu>
  <NbPopover :open="sheetOpen" label="Custom color" @update:open="onSheet">
    <template #trigger><span /></template>
    <NbColorPanel v-if="active" v-model="active.color" />
  </NbPopover>
</preview>

```vue
<script setup lang="ts">
import { usePhoneLayout } from '@nubisco/ui'

const { phone } = usePhoneLayout()
</script>

<template>
  <NbMenu ref="menu" :open="menuOpen" @close="menuOpen = false">
    <NbMenuItem label="Rename" @select="menuOpen = false" />
    <NbMenuDivider />
    <li role="none" style="padding: 8px 16px 12px">
      <NbColorPanel
        v-model="color"
        label="Color"
        :swatches="presets"
        :custom="false"
        size="sm"
        @change="menuOpen = false"
      />
    </li>
    <!-- On a phone: the panel in a bottom sheet. -->
    <NbMenuItem v-if="phone" label="Custom color..." @select="openSheet" />
    <!-- On a desktop: the panel in a submenu. -->
    <NbSubmenu v-else label="Custom color...">
      <li role="none" style="width: 272px; padding: 16px">
        <NbColorPanel v-model="color" size="sm" @change="menuOpen = false" />
      </li>
    </NbSubmenu>
  </NbMenu>

  <NbPopover v-model:open="sheetOpen" label="Custom color">
    <template #trigger><span /></template>
    <NbColorPanel v-model="color" />
  </NbPopover>
</template>
```

In the menu the swatch row is one stop in the menu's arrow order: Up and Down move between the menu's entries and the row, Left and Right move between swatches, and <kbd>Enter</kbd> or <kbd>Space</kbd> picks. A submenu opened from the keyboard moves focus into its panel.

## On every surface

The panel paints no surface. It reads the tokens of the plane it sits on (`--nb-c-field-bg`, `--nb-c-border`, `--nb-c-border-strong` and the text tokens) through the controls inside it, so the same panel is right on any layer, in light, dark and tinted dark. Swatches and the preview show the color as it is, outlined in `--nb-c-border-strong`, which holds 3:1 against the plane, so a swatch the color of the surface still has an edge.

<preview>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); width: 100%; border: 1px solid var(--nb-c-border)">
    <NbLayer v-for="n in [0, 1, 2, 3]" :key="n" :level="n" class="color-panel-plane" style="background: var(--nb-c-surface); padding: 16px">
      <NbColorPanel v-model="planes[n]" :label="`Color on layer ${n}`" :swatches="presets.slice(0, 5)" size="sm" />
    </NbLayer>
  </div>
</preview>

## On a phone

Swatches and slider handles take the fleet's 44px tap on a phone touch screen, and the swatch row wraps to the panel's width. The hex field already grows its own touch area. Nothing changes on a desktop: the rules sit inside the phone touch query only, and `NbColorStrip` and `NbSlider` keep their sizes everywhere else.

<!--@include: ./_shared.md-->
