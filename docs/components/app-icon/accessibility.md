---
layout: nubisco
title: App Icon
intro: '`NbAppIcon` shows an app: its icon when there is one, its initials in a tile when there is not.'
source: src/components/AppIcon.vue
tab: accessibility
pageTabs: ['usage', 'code', 'accessibility']
a11y:
  automated: not recorded
  keyboard: not applicable
  screenReader: not recorded
---

## Accessibility

- By default, one `img` named by `name`, with the same name as its tooltip.
  The picture inside has an empty `alt` and the initials are hidden, so the
  app is announced once whichever one shows.
- With `decorative`, the whole tile is hidden from assistive technology. Use
  it when the name is written beside the tile.
- With no `name` there is nothing to announce, so give every tile a name or
  make it decorative.
- It takes no focus and has no keyboard behaviour. Put it inside the link or
  button that does.
- The initials are the theme's primary colour with its readable foreground,
  the same pairing as `NbAvatar`. A custom `background` needs a `color` that
  reads on it.
