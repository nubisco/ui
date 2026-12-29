---
layout: nubisco
title: Entry Card
intro: '`NbEntryCard` is the card a product shows at its front door: one question, the product named above it, the answer below it.'
source: src/components/EntryCard.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

```vue
<template>
  <NbEntryCard
    page
    product-name="Acta"
    product-icon="/icon.png"
    title="Sign in to Acta"
    description="Use your Nubisco account."
  >
    <NbTextInput v-model="email" label="Email" />
    <template #actions>
      <NbButton variant="primary" size="lg">Send code</NbButton>
    </template>
  </NbEntryCard>
</template>
```

## When to use it

For the pages a person meets before they are inside the product: signing in, choosing an account, agreeing to connect an application, being told they have no access. These pages sit outside `NbShell`, so nothing else frames them, and each product drawing its own made them drift apart.

To ask whether an application may connect, use [`NbConsent`](../consent/usage), which is this card with the question already written.

## One shape

- **The product is named first.** Its icon and name sit at the top left, so the person knows whose page this is before they read the question.
- **Text starts at the left edge.** A centred paragraph next to a left-aligned checkbox is two alignments in one card.
- **One heading**, the question or the statement, then at most two sentences.
- **The answer is at the bottom**, in full-width large buttons. For two answers use `NbButtonSet` with `fluid`.
- **The footer is a region away**: who runs this door, or a language picker.

## A page or a card

With `page` it is the whole page: centred across and a little below the top, so the card does not jump when its content grows a line. Without it, it is only the card, for a place that already has a layout.
