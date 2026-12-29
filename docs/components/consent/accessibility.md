---
layout: nubisco
title: Consent
intro: '`NbConsent` asks a person whether an application may connect to their account: who is asking, as whom, for what, and where the answer goes.'
source: src/components/Consent.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: not recorded
  keyboard: not recorded
  screenReader: not recorded
---

## Accessibility

- The question is the page's `h1`, and it changes with `state`, so each state announces what it is.
- The permissions are a list with a heading that names the application, so a screen reader hears how many there are and can step through them.
- Each option is a checkbox named by its label alone. Its `helper` is its description, read after the name and not as part of it.
- A warning appears directly after the option that caused it, in reading order.
- Cancel comes before Connect in both visual and focus order, and neither is focused on load: the person reads before they answer.
- While `busy`, both answers and the options are disabled.
