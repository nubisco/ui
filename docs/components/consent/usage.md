---
layout: nubisco
title: Consent
intro: '`NbConsent` asks a person whether an application may connect to their account: who is asking, as whom, for what, and where the answer goes.'
source: src/components/Consent.vue
tab: usage
pageTabs: ['usage', 'code', 'accessibility']
---

```vue
<template>
  <NbConsent
    v-model:selected="selected"
    page
    client-name="Claude"
    product-name="OpenBridge"
    product-icon="/logo.svg"
    account="ada@example.test"
    :permissions="permissions"
    :options="options"
    return-host="claude.example.test"
    revoke-hint="You can disconnect Claude from Settings at any time."
    @approve="decide('approve')"
    @deny="decide('deny')"
  />
</template>
```

## When to use it

For a product that is its own authorization server: an application (a connector, an agent, another service) was sent here, and the person decides whether it may act as them. The product owns the request and the decision. This owns how the question is asked, so it reads the same in every product.

## What it always says

- **Who is asking and what they connect to**, as the title.
- **As whom**, so someone with two accounts sees which one they are about to share.
- **What the application will be able to do, one line each.** A list can be checked line by line. A sentence with four clauses cannot.
- **Where the answer goes**, the host the browser returns to, and **how to undo it**.
- **Cancel and Connect**, the same size, side by side.

## Write permissions as lines

Each permission is a short sentence starting with a verb, about one kind of thing: "See your devices and their current readings", "Read the bridge logs". Leave out what the application cannot do, unless it is the reason the person can say yes.

## Access the person may add

Anything beyond reading belongs in `options`, each a checkbox that starts unticked, with a `helper` that says what it allows. When ticking it has a consequence the label does not carry, give it a `warningTitle` and a `warning`, which appear once it is ticked.

## The other three states

`state` covers the moments around the question: `loading` before the request has been checked, `invalid` for a request that cannot continue (with the `reason`), and `signed-out` for a person who has to sign in before they can decide. None of them offers Connect.
