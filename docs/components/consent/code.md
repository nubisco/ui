---
layout: nubisco
title: Consent
intro: '`NbConsent` asks a person whether an application may connect to their account: who is asking, as whom, for what, and where the answer goes.'
source: src/components/Consent.vue
tab: code
pageTabs: ['usage', 'code', 'accessibility']
---

## Permissions and options

```vue
<script setup lang="ts">
import { ref } from 'vue'
import * as eye from '@nubisco/ui/icons/eye'
import * as scroll from '@nubisco/ui/icons/scroll'
import type { IConsentOption, IConsentPermission } from '@nubisco/ui'

const permissions: IConsentPermission[] = [
  { label: 'See your devices and their current readings', icon: eye },
  { label: 'Read the bridge logs', icon: scroll },
]

const options: IConsentOption[] = [
  {
    id: 'control',
    label: 'Also allow it to operate devices',
    helper:
      'Switch, open and adjust anything the plugins on this bridge control.',
    warningTitle: 'This includes gates and locks',
    warning: 'Claude will be able to open them without asking you here again.',
  },
]

const selected = ref<string[]>([])
</script>
```

A permission can also be a plain string, which shows without an icon.

## The states

```vue
<template>
  <NbConsent
    :state="state"
    :reason="reason"
    client-name="Claude"
    product-name="OpenBridge"
    @sign-in="signIn"
  />
</template>
```

## The decision is the product's

`approve` and `deny` only report the answer. Sending it is the product's work, and for an OAuth authorization it is usually a real form post, because the answer comes back as a redirect the browser has to follow. Set `busy` while it is being sent.

## The application's name is not yours

`clientName` is whatever the application registered itself as, so it is somebody else's text inside the question. The component drops control and format characters from it (including the bidirectional overrides that reorder what is read), collapses its whitespace and caps it at 80 characters. `account` gets the same treatment. `returnHost` is cleaned the same way but never shortened, because the end of a host is the part that says whose it is: a long one wraps. Always pass `returnHost`, taken from the redirect address the server has already validated: it is the one line that says where the answer really goes.

## Props

| Prop           | Type                                                  | Default     | Description                                                       |
| -------------- | ----------------------------------------------------- | ----------- | ----------------------------------------------------------------- |
| `state`        | `'consent' \| 'loading' \| 'invalid' \| 'signed-out'` | `'consent'` | Where the request stands.                                         |
| `clientName`   | `string`                                              | required    | The application asking to connect.                                |
| `productName`  | `string`                                              |             | The product being connected to.                                   |
| `productIcon`  | `string \| null`                                      |             | The product's icon URL.                                           |
| `account`      | `string`                                              |             | Who is signed in: an email address or a handle.                   |
| `permissions`  | `Array<string \| IConsentPermission>`                 | `[]`        | What the application will be able to do, one line each.           |
| `options`      | `IConsentOption[]`                                    | `[]`        | Access the person may add, each a checkbox that starts unticked.  |
| `selected`     | `string[]`                                            | `[]`        | The ids of the ticked options (`v-model:selected`).               |
| `returnHost`   | `string`                                              |             | The host the browser goes back to afterwards.                     |
| `revokeHint`   | `string`                                              |             | How to undo it later, as one sentence.                            |
| `reason`       | `string`                                              |             | Why an `invalid` request cannot continue.                         |
| `page`         | `boolean`                                             | `false`     | Lay it out as the whole page.                                     |
| `connectLabel` | `string`                                              | "Connect"   | The approving button.                                             |
| `cancelLabel`  | `string`                                              | "Cancel"    | The refusing button.                                              |
| `busy`         | `boolean`                                             | `false`     | Disables both answers and the options while the decision is sent. |

## Events

| Event             | Payload    | Description                           |
| ----------------- | ---------- | ------------------------------------- |
| `approve`         |            | The person agreed.                    |
| `deny`            |            | The person refused.                   |
| `sign-in`         |            | A signed-out person asked to sign in. |
| `update:selected` | `string[]` | The ticked options changed.           |

## Slots

| Slot     | Description                                                   |
| -------- | ------------------------------------------------------------- |
| default  | Something the product must add under the options, kept short. |
| `lockup` | Replaces the icon and product name.                           |
| `footer` | A quiet line below the answer.                                |

## Strings

The sentences come from the library's catalogue, under the keys starting with `consent`, so a product translates them once with `provideNbStrings`. A sentence that carries a value is a function, and the account and the return host are set apart wherever the translation puts them.
