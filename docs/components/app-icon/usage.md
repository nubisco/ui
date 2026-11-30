---
layout: nubisco
title: App Icon
intro: '`NbAppIcon` shows an app: its icon when there is one, its initials in a tile when there is not.'
source: src/components/AppIcon.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

```vue
<template>
  <NbAppIcon name="Acta" src="https://acta.example.test/icon.png" />
  <NbAppIcon name="Nubisco Analytics" size="sm" />
</template>
```

## An app is a tile, a person is a circle

Use `NbAppIcon` for apps, products and integrations, and [`NbAvatar`](../avatar/usage) for people. The two share a size scale, so an app and a person sit at the same height in the same row, and the shape tells them apart.

The tile's corner follows the appearance: square in the square appearance, a small round in the rounded one, like the monogram of `NbSidebarBrand`.

## An icon that fails to load shows initials

An app's icon often lives on a host the app controls. When that host stops serving the address, the tile shows initials instead of a broken image. A new `src` gets a fresh attempt.

## Initials

The first letter of each of the first two words of `name`: "Nubisco Analytics" is "NA", "Acta" is "A". `NbSidebarBrand`'s monogram uses the same rule, so a product reads the same in its own sidebar and in another product's list.
