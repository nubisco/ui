---
layout: nubisco
title: App Update
intro: '`NbAppUpdate` tells an open tab that a newer version of the app has been deployed, and asks for a refresh. While the tab still works it is a small notice that stays until the refresh. Once the tab has broken it is a dialog that only the refresh closes.'
source: src/components/AppUpdate.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: not recorded
  keyboard: not recorded
  screenReader: not recorded
---

## Accessibility

- **The notice is a polite status.** It does not interrupt what a screen reader
  is saying, and it does not take focus. Its Refresh button is in the normal
  tab order.
- **The notice has no close button on purpose.** It is true until the refresh,
  and a dismissed one would leave the person on a build that is about to
  break.
- **The dialog is an `alertdialog`.** It is named by its heading and described
  by its sentence, so both are read on entry. Focus moves into it and stays
  there, and the Refresh button is the only control.
- **Nothing depends on colour.** The notice says what happened in words.
