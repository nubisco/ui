---
layout: nubisco
title: Entry Card
intro: '`NbEntryCard` is the card a product shows at its front door: one question, the product named above it, the answer below it.'
source: src/components/EntryCard.vue
tab: code
pageTabs: ['usage', 'code', 'accessibility']
---

## Two answers

```vue
<template>
  <NbEntryCard product-name="Acta" title="Leave this organization?">
    <template #actions>
      <NbButtonSet fluid size="lg">
        <NbButton variant="secondary">Cancel</NbButton>
        <NbButton variant="primary">Leave</NbButton>
      </NbButtonSet>
    </template>
  </NbEntryCard>
</template>
```

## A lockup of the product's own

A product with a wordmark fills the `lockup` slot, and `productName` and `productIcon` are then not drawn.

```vue
<template>
  <NbEntryCard title="Sign in">
    <template #lockup><ProductLogo with-wordmark /></template>
  </NbEntryCard>
</template>
```

## Props

| Prop           | Type             | Default | Description                                                    |
| -------------- | ---------------- | ------- | -------------------------------------------------------------- |
| `productName`  | `string`         |         | The product, shown beside its icon at the top of the card.     |
| `productIcon`  | `string \| null` |         | The product's icon URL. Without one the lockup shows initials. |
| `title`        | `string`         |         | What the card asks or says, as its one heading.                |
| `description`  | `string`         |         | One or two sentences under the title.                          |
| `headingLevel` | `'h1'` to `'h6'` | `'h1'`  | The heading element for `title`.                               |
| `page`         | `boolean`        | `false` | Lay the card out as the whole page.                            |

## Slots

| Slot          | Description                                           |
| ------------- | ----------------------------------------------------- |
| `lockup`      | Replaces the icon and product name.                   |
| `description` | Replaces `description`, for a sentence with emphasis. |
| default       | The body: a form, a list, a message.                  |
| `actions`     | The answer, at the bottom of the card.                |
| `footer`      | A quiet line below everything, a region away.         |
