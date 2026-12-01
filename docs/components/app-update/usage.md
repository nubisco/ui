---
layout: nubisco
title: App Update
intro: '`NbAppUpdate` tells an open tab that a newer version of the app has been deployed, and asks for a refresh. While the tab still works it is a small notice that stays until the refresh. Once the tab has broken it is a dialog that only the refresh closes.'
source: src/components/AppUpdate.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

```vue
<!-- App.vue -->
<NbAppUpdate product="Acme" :router="router" />
```

```ts
// vite.config.ts: already part of nubiscoUI(), nothing to add
plugins: [vue(), ...nubiscoUI()]
```

## Why it exists

A deploy replaces the app's hashed chunks. A tab opened before the deploy still
runs the old build, and the next page it opens lazily asks for a chunk that no
longer exists. If the server answers with the SPA's `index.html`, the browser
reports "Expected a JavaScript module script but the server responded with a
MIME type of text/html", and the page silently does not open. The person keeps
clicking and nothing happens.

`NbAppUpdate` turns that into a sentence and one button.

## The two states

1. **A new version is out, and the tab still works.** A notice in the bottom
   end corner: "A new version of Acme is available. Refresh to get it." It
   has no close button and it blocks nothing, so someone halfway through an
   edit finishes first and then refreshes.
2. **The tab has broken.** A page's code failed to load. A dialog: "Acme has
   been updated. Refresh to keep working." Neither Escape nor the scrim closes
   it. The refresh opens the page they were trying to reach, when the router
   said which one.

## How a tab knows

- `nubiscoUI()` from `@nubisco/ui/vite` stamps the build's commit into
  `index.html` (`<meta name="nb-app-version">`) and writes `version.json`
  beside it. Pass `nubiscoUI({ appVersion: false })` to opt out, or
  `{ appVersion: { version } }` to choose the id.
- The tab compares the two when it becomes visible, when it regains focus, and
  every five minutes while it is visible.
- A failed lazy route (`router.onError`) or Vite's `vite:preloadError` goes
  straight to the second state.
- In dev, and in a build without the plugin, there is no version, and the
  component does nothing: a failed import there is a bug in the code, not a
  deploy.

## What the server must do

- **Answer a missing file under `/assets/` with 404, never with `index.html`.**
  The SPA fallback is for routes, not files.
- Send `index.html` and `version.json` without a long cache. The tab asks for
  `version.json` with `cache: 'no-store'`, so a browser cache never hides a
  deploy, but a CDN in front can.

## A version from somewhere else

A product with a live socket can push the version the moment it deploys:

```ts
const update = useAppUpdate()
socket.on('version', (v) => update.report(v))
```

The periodic check stays on regardless, because a socket can be down.

## Do not

- Build your own "new version" banner. This is the one the fleet shares.
- Reload automatically. The person may be in the middle of something.
