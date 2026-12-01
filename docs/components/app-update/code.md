---
layout: nubisco
title: App Update
intro: '`NbAppUpdate` tells an open tab that a newer version of the app has been deployed, and asks for a refresh. While the tab still works it is a small notice that stays until the refresh. Once the tab has broken it is a dialog that only the refresh closes.'
source: src/components/AppUpdate.vue
tab: code
pageTabs: ['usage', 'code', 'accessibility']
---

## Props

| Prop        | Type                             | Default        | Description                                                                          |
| ----------- | -------------------------------- | -------------- | ------------------------------------------------------------------------------------ |
| `product`   | `string`                         | none           | The product's name, used in both sentences. Without it the sentences are generic     |
| `router`    | `Router`                         | none           | The app's vue-router. A failed lazy route marks the tab broken, and remembers where  |
| `interval`  | `number`                         | `300000`       | Milliseconds between checks while the tab is visible                                 |
| `placement` | `'bottom-start' \| 'bottom-end'` | `'bottom-end'` | Corner of the notice. It sits one layer below `NbToaster`, so a toast passes over it |

## `useAppUpdate()`

The state behind the component, for a product that reads it or feeds it.

| Member                 | Description                                                        |
| ---------------------- | ------------------------------------------------------------------ |
| `state`                | `'current' \| 'available' \| 'broken'`, read only                  |
| `latestVersion`        | The deployed version last seen, read only                          |
| `start(options)`       | Start watching. Returns a stop function. `NbAppUpdate` calls this  |
| `check()`              | Read `version.json` now                                            |
| `report(version)`      | A version learned another way, such as a live socket               |
| `reportBroken(target)` | The tab cannot continue. `target` is where the refresh should land |
| `refresh()`            | Reload, into the page the person was trying to reach when known    |

`isChunkLoadError(error)` says whether an error is a lazily loaded chunk that
could not be loaded, in Chromium, Firefox and Safari's wording.

## Vite plugin

`nubiscoUI()` includes it. To use it on its own:

```ts
import { nubiscoAppVersion } from '@nubisco/ui/vite'

plugins: [nubiscoAppVersion({ version: process.env.RELEASE })]
```

| Option     | Default                                                                                                        |
| ---------- | -------------------------------------------------------------------------------------------------------------- |
| `version`  | `NB_APP_VERSION`, then `GITHUB_SHA`, `CF_PAGES_COMMIT_SHA`, `WORKERS_CI_COMMIT_SHA`, then `git rev-parse HEAD` |
| `fileName` | `version.json`                                                                                                 |

It writes nothing for a library build, a server bundle or a VitePress site.

## Strings

`appUpdateAvailable(product?)`, `appUpdateAvailableHint`,
`appUpdateBrokenTitle(product?)`, `appUpdateBrokenBody` and `appUpdateRefresh`,
in the string catalogue.
