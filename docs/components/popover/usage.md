---
layout: nubisco
title: Popover
intro: "`NbPopover` is a small non-modal dialog anchored to the control that opens it. It holds anything a person works in and then leaves: a colour panel, a filter form, a quick edit. It follows Carbon's Popover, paints through the surface API, and becomes a bottom sheet on a phone."
source: src/components/Popover.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

Bind the trigger slot's `props` on the control that opens it. The default slot is the content.

<preview :props="availableProps" v-slot="{ resultingProps }">
  <NbPopover v-bind="resultingProps">
    <template #trigger="{ props }">
      <NbButton v-bind="props" variant="secondary">Rename</NbButton>
    </template>
    <template #default="{ close }">
      <NbGrid dir="col" gap="xs" style="width: 256px">
        <NbTextInput label="Name" model-value="Quarterly report" />
        <NbGrid dir="row" gap="xs" justify="end">
          <NbButton size="sm" variant="ghost" @click="close">Cancel</NbButton>
          <NbButton size="sm" variant="primary" @click="close">Save</NbButton>
        </NbGrid>
      </NbGrid>
    </template>
  </NbPopover>
</preview>

```vue
<template>
  <NbPopover label="Rename">
    <template #trigger="{ props }">
      <NbButton v-bind="props" variant="secondary">Rename</NbButton>
    </template>
    <template #default="{ close }">
      <NbTextInput v-model="name" label="Name" />
      <NbButton size="sm" variant="primary" @click="save(close)">Save</NbButton>
    </template>
  </NbPopover>
</template>
```

## When to use it

Use a popover for a small task that belongs to one control and keeps the page in view: choosing a colour from a swatch button, narrowing a list from a filter button, editing one value in place.

- For a short description that only needs reading, use `NbInfoHint` or the `v-nb-tooltip` directive. A popover is for content a person works in.
- For a list of actions, use `NbMenu`. A popover has no item navigation.
- For a task that needs the person's full attention, or that must be finished or cancelled, use `NbModal`. A popover closes as soon as focus leaves it.

## Opening and closing

The trigger opens and closes it. Escape, a press outside, and the trigger close it and return focus to the trigger. A press that lands on another control keeps that control focused. Moving focus out of it, by <kbd>Tab</kbd> or by a click, closes it, so it never traps the page.

With `v-model:open` the page can open it, and close it after a choice:

<preview>
  <NbPopover v-model:open="filtersOpen" label="Filters">
    <template #trigger="{ props }">
      <NbButton v-bind="props" variant="ghost" icon="funnel">Filters</NbButton>
    </template>
    <NbGrid dir="col" gap="xs" style="width: 256px">
      <NbSelect v-model="status" label="Status" :options="statusOptions" />
      <NbTextInput v-model="owner" label="Owner" placeholder="Anyone" />
      <NbButton size="sm" variant="primary" @click="filtersOpen = false">Apply</NbButton>
    </NbGrid>
  </NbPopover>
</preview>

A select list or a date picker's calendar opened inside the popover still counts as inside it, so picking an option does not close the popover.

## Placement

`placement` is the side of the trigger it prefers, `bottom` by default. When there is no room on that side it flips to the other, and it slides along the trigger's edge to stay inside the viewport. `align` lines it up with the trigger's start, centre or end, `start` by default. `start` and `end` follow the page's direction.

`caret` draws Carbon's caret pointing at the trigger. It is off by default.

## On a phone

On a phone the popover is a bottom sheet over a dimmed page, as `NbDatePicker`'s calendar is. The sheet carries the `label` as its title and a close button, and sits above the on-screen keyboard. A tap on the dimmed page closes it. The desktop does not change.

## Inside a menu

A popover can open from inside an `NbMenu`. It registers itself with the menu, so a press inside the popover does not close the menu.

<!--@include: ./_shared.md-->
