---
layout: nubisco
title: Popover
intro: "`NbPopover` is a small non-modal dialog anchored to the control that opens it. It holds anything a person works in and then leaves: a colour panel, a filter form, a quick edit. It follows Carbon's Popover, paints through the surface API, and becomes a bottom sheet on a phone."
source: src/components/Popover.vue
tab: code
pageTabs: ['usage', 'code', 'accessibility']
---

## The trigger

The `trigger` slot receives `open`, `toggle` and `props`. `props` carries `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls` (while open), a click handler that toggles the popover, and an Escape handler. Bind all of it on one focusable control:

```vue
<NbPopover label="Label colour">
  <template #trigger="{ props }">
    <NbButton v-bind="props" variant="ghost" size="sm">Label colour</NbButton>
  </template>
  <NbColorStrip v-model="colour" :options="presets" />
</NbPopover>
```

The popover is placed against that control and returns focus to it.

## Opening it from code

`v-model:open` opens and closes it. Without it, the trigger does it alone.

```vue
<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)

async function apply() {
  await save()
  open.value = false
}
</script>

<template>
  <NbPopover v-model:open="open" label="Filters">
    <template #trigger="{ props }">
      <NbButton v-bind="props">Filters</NbButton>
    </template>
    <FilterForm @submit="apply" />
  </NbPopover>
</template>
```

The default slot also receives `close`.

## Surfaces

The popover is teleported, so it uses `useSurfaceLayer({ overlay: true })`: it pins to the top layer and publishes that layer to its content. A panel inside reads `--nb-c-surface`, `--nb-c-border` and `--nb-c-field-bg` from it and is right in light, dark and tinted dark with no code of its own.

Popups that controls inside it teleport out (an `NbSelect` list, an `NbDatePicker` calendar, another `NbPopover`) register through `useMenuSurface()`, so a press or a focus move into them is not a move out of the popover. A custom teleported popup inside a popover can register the same way.

## Props

| Prop         | Type                                     | Default    | Description                                                                     |
| ------------ | ---------------------------------------- | ---------- | ------------------------------------------------------------------------------- |
| `open`       | `boolean`                                | `false`    | Whether it is open. Use as `v-model:open`.                                      |
| `placement`  | `'bottom' \| 'top' \| 'left' \| 'right'` | `'bottom'` | Preferred side of the trigger. Flips when there is no room.                     |
| `align`      | `'start' \| 'center' \| 'end'`           | `'start'`  | Alignment along the trigger's edge. Follows the page's direction.               |
| `caret`      | `boolean`                                | `false`    | Draws a caret pointing at the trigger.                                          |
| `label`      | `string`                                 | none       | Accessible name of the dialog, and the sheet's title on a phone. Always set it. |
| `teleportTo` | `string`                                 | `'body'`   | Teleport target.                                                                |

## Events

| Event         | Payload   | Description                         |
| ------------- | --------- | ----------------------------------- |
| `update:open` | `boolean` | It opened or closed, for `v-model`. |

## Slots

| Slot      | Props                     | Description                                    |
| --------- | ------------------------- | ---------------------------------------------- |
| `trigger` | `{ open, toggle, props }` | The control that opens it. Bind `props` on it. |
| `default` | `{ close }`               | The content.                                   |

## Exposed methods

| Member       | Type         | Description                                                 |
| ------------ | ------------ | ----------------------------------------------------------- |
| `close`      | `() => void` | Closes it.                                                  |
| `toggle`     | `() => void` | Opens it when closed, closes it when open.                  |
| `reposition` | `() => void` | Places it against the trigger again, after a layout change. |

## Tokens used

| Token                                  | Applied to                                       |
| -------------------------------------- | ------------------------------------------------ |
| `--nb-c-surface`, `--nb-c-border`      | Surface and border, from the overlay layer       |
| `--nb-c-text`                          | Text                                             |
| `--nb-c-scrim`                         | Shadow, and the dimmed page behind a phone sheet |
| `--nb-radius-popover`                  | Corner                                           |
| `--nb-zindex-modal-dropdown`           | Stacking, above dialogs and sheets               |
| `--nb-motion-quick`, `--nb-ease-enter` | Arrival                                          |

<!--@include: ./_shared.md-->
