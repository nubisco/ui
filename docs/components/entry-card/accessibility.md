---
layout: nubisco
title: Entry Card
intro: '`NbEntryCard` is the card a product shows at its front door: one question, the product named above it, the answer below it.'
source: src/components/EntryCard.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: not recorded
  keyboard: not applicable
  screenReader: not recorded
---

## Accessibility

- `title` is the page's `h1` by default, since the card is usually the whole page. Set `headingLevel` when it sits inside a page that already has one.
- The icon in the lockup is decorative, because the product's name is written beside it. A `lockup` slot must carry the product's name itself, as text or as an image's `alt`.
- The card adds no landmark, role or focus handling of its own. Reading order is the visual order: product, question, body, answer, footer.
