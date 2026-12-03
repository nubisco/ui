---
layout: nubisco
title: Color Picker
intro: '`NbColorPicker` is a form field for a color. It takes a hex value typed directly, shows the color as its leading mark, and has a palette button that opens an `NbColorPanel` in an `NbPopover`.'
source: src/components/ColorPicker.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

<preview :props="availableProps" v-slot="{ resultingProps }">
  <div style="width: 100%; max-width: 360px">
    <NbColorPicker v-bind="resultingProps" v-model="primary" :swatches="presets" @change="primaryCommitted = $event" />
    <p style="margin: 16px 0 0; font-size: 12px">Value <code>{{ primary ?? 'null' }}</code>, last change <code>{{ primaryCommitted ?? 'none' }}</code></p>
  </div>
</preview>

```vue
<template>
  <NbColorPicker
    v-model="brand"
    label="Primary color"
    helper="Shown on your sign-in page and in emails."
    :swatches="presets"
    @change="save"
  />
</template>
```

## When to use it

Use it for a color in a form: a brand color in settings, a calendar's color in its edit dialog. It has everything a field has (label, helper, warning, error, sizes) and a person who knows the hex value types it.

- For a color chosen in place, with no field around it, put `NbColorPanel` in the form directly, or in an `NbPopover` from a swatch button.
- For a color in a menu, see the menu mode on the [Color Panel](../color-panel/usage) page.

## Typing a value

The field takes a hex value, with or without `#`, in three or six digits. It is read on <kbd>Enter</kbd> or when the field loses focus, and written back as `#rrggbb` in lowercase. A value that is not a color shows the field's error and keeps the previous value. <kbd>Escape</kbd> takes back the edit.

An empty field is an error too, unless `nullable` is set, in which case it sets the value to `null`.

<preview>
  <div style="width: 100%; max-width: 360px">
    <NbColorPicker v-model="optional" label="Calendar color" helper="Leave it empty to use the default." :swatches="presets" nullable placeholder="Default" />
  </div>
</preview>

## The panel

The palette button opens an `NbColorPanel` at `sm` in an `NbPopover`, aligned to the field's end. Moving a slider or picking a preset changes the value live, and the field follows. `swatches`, `custom` and `nullable` pass through to the panel.

## Sizes

The field takes `NbTextInput`'s sizes, `xs` to `lg`. The panel in the popover is always `sm`.

<preview>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 360px">
    <NbColorPicker v-model="accent" label="Accent, sm" size="sm" :swatches="presets" />
    <NbColorPicker v-model="accent" label="Accent, lg" size="lg" :swatches="presets" />
  </div>
</preview>

## On a phone

The popover is a bottom sheet over a dimmed page, as `NbPopover` always is on a phone, and the panel fills the sheet's width. Its swatches and slider handles take a 44px tap. The desktop does not change.

## Default variant only

`NbTextInput`'s fluid variant does not draw a leading mark or actions yet, so `NbColorPicker` has no `variant` prop and always draws the default variant. The fluid variant follows when `NbTextInput` supports both there.

<!--@include: ./_shared.md-->
