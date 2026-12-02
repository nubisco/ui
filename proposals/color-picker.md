# Proposal: choosing a colour

Status: **proposal, waiting for Jose's approval. No code until it is approved.**

An interactive preview of every mode below, built from the real `@nubisco/ui` 5.72.1
components and tokens (with the proposed parts prototyped inside the preview only), is
published separately for review. The decisions it settled are folded into this text.

This replaces the `NbColorPicker` in this branch (PR #30), which Jose rejected on
2026-12-02. It drew its own slider and worked in one place only. Once this design is
approved, that code is deleted and the parts below are built in order, each as its own
change.

## What is wrong with PR #30, in one paragraph

It built a picker-only slider (a hand-made track, handle and keyboard handler) instead
of using `NbSlider`, and it shipped as one fixed block that only fits a form. A colour
is chosen in three kinds of place: a settings form, a popover from a swatch button, and
a context or overflow menu ("Label colour"). One block cannot serve all three, so
products would end up wrapping or copying it.

## The shape: one panel, three hosts

```
NbColorPanel            the content: presets, sliders, hex field
  inline                placed directly in a form or settings page
  NbColorPicker         a form field whose popover holds an NbColorPanel
  NbMenu                a menu that holds swatches, and a panel for "Custom..."
```

The panel is the only place the colour logic lives. Every host is an existing or
general component that does not know what a colour is.

## What the library already has

| Need                       | Existing part                                                                                                                | Fit                                                      |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Presets                    | `NbColorStrip` (single and multi select, `wrap`, `showNull`, `onlyView`, default and fluid variants)                         | Use as is, with the accessibility fixes below            |
| Hue, saturation, lightness | `NbSlider` (role `slider`, arrows, Page Up/Down, Home/End, `showInput`, `showBounds`, sizes `xs` to `lg`, default and fluid) | Use as is, with two additive props below                 |
| Hex value                  | `NbTextInput` (sizes, fluid variant, messages, 44px touch area on phones)                                                    | Use as is                                                |
| Field around a trigger     | `NbLabel`, `IWithFieldAppearance`, `IWithMessages`, `useFieldMessage`                                                        | Use as is, the same way `NbSelect` and `NbDatePicker` do |
| Anchored placement         | `placeAnchored()` in `utils/anchorPosition.helper.ts` (used by `NbInfoHint`, `NbFloatingToolbar`, `NbWalkthrough`)           | Use as is                                                |
| Phone sheet                | `NbDatePicker`'s calendar becomes a bottom sheet on a phone, `usePhoneLayout()`                                              | Copy the behaviour into `NbPopover`                      |
| A form inside a menu       | `NbMenu` holds arbitrary content, `useMenuSurface()` keeps teleported parts inside it                                        | Use as is                                                |
| Menu entries               | `NbMenuItem`, `NbSubmenu`, `NbOverflowMenu`                                                                                  | Use as is                                                |
| Roving focus               | `useRovingFocus()`                                                                                                           | Use for the swatch row                                   |
| Strings                    | `useNbStrings()`                                                                                                             | Use for every label the library writes                   |
| Contrast                   | `getContrastingColor()` in `NbColorStrip`, `a11y-color()` in the styles                                                      | Use for check marks and borders                          |

What is missing is one general component and three small additive changes. None of them
is colour-specific except the panel itself.

### Missing 1: `NbPopover`, a general component of its own

The library has no general popover. `NbInfoHint` has one, but it is a tooltip
(`role="tooltip"`, text only), so it cannot hold a form. `NbSelect` and `NbDatePicker`
each draw their own list. A colour picker, a filter panel or a "quick edit" all need the
same thing, so it is proposed as a component of its own, following Carbon's Popover:

```ts
interface IPopoverProps {
  open?: boolean // v-model:open
  placement?: TAnchorSide // 'bottom' by default, flips when there is no room
  align?: 'start' | 'center' | 'end'
  caret?: boolean // Carbon's caret, off by default
  label?: string // accessible name of the dialog
  teleportTo?: string
}
// slots: #trigger="{ open, toggle, props }", default
```

- The content is `role="dialog"` (non-modal), named by `label`. The trigger gets
  `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`.
- Opening moves focus to the first focusable element inside. Escape, an outside press
  or the trigger closes it and returns focus to the trigger. Tab past the end closes it,
  like Carbon's Popover, so it never traps the page.
- It registers its surface with `useMenuSurface()`, so it can open from inside a menu.
- It paints through the surface API, like `NbDatePicker`'s calendar and
  `NbFloatingToolbar`: `useSurfaceLayer({ overlay: true })` bound with `layerProps`, so it
  pins to layer 3 and publishes that plane to whatever is slotted inside. Its CSS reads
  `--nb-c-surface`, `--nb-c-border`, `--nb-c-text` and a shadow on `--nb-c-scrim`, with
  `radius.surface(popover)` and the `motion.popover` enter. It never names a depth or a
  colour.
- On a phone it becomes a bottom sheet over a dimmed page, the way `NbDatePicker`'s
  calendar already does. The desktop does not move.

### Missing 2: two additive props on `NbSlider`

```ts
trackFill?: string             // a CSS background for the track, e.g. a gradient
valueText?: (value: number) => string  // fills aria-valuetext
```

Both are general. `trackFill` serves hue, opacity or a temperature scale. `valueText`
serves any slider whose number means something ("40 percent", "12 degrees"). With
`trackFill` the track grows from 2px to 8px so the gradient can be read, and the filled
segment is hidden because the gradient already shows the value. When neither is set,
`NbSlider` renders exactly as today, pixel for pixel.

### Missing 3: `NbColorStrip` accessibility, without moving a pixel

Today each swatch is a `<button>` with no accessible name and no selected state, so a
screen reader hears "button, button, button". Proposed, all additive:

- Each swatch gets a name: the option's `label` when given, else the hex value read as
  "Colour #2f6fde". The null swatch is "No colour".
- Single select becomes `role="radiogroup"` with `role="radio"` and `aria-checked`.
  Multi select keeps buttons with `aria-pressed`.
- With the new `roving` prop, arrow keys (and Home, End) move between swatches through
  `useRovingFocus()`, and the strip is one Tab stop.

**Decided by Jose on 2026-12-02:** arrow-key navigation is an opt-in prop, `roving`,
off by default. Every product using `NbColorStrip` today, Stagewright included, keeps
one Tab stop per swatch. `NbColorPanel` turns `roving` on.

## How Carbon approaches it

Carbon has no colour picker. It does have the parts, and the panel follows them:

- **Slider:** Carbon's slider pairs the track with a number input, and has sizes and a
  disabled and read-only state. `NbSlider` with `showInput` already matches.
- **Popover:** non-modal, anchored with auto-alignment, an optional caret, focus moved
  in on open and back on close. `NbPopover` above follows that.
- **Text input:** fixed heights (sm 32px, md 40px, lg 48px, plus the library's xs 24px),
  label above, helper and error below. The hex field is a normal `NbTextInput`.
- **Spacing:** the 2px-based scale. The panel uses 16px padding (Carbon `$spacing-05`)
  and 8px between rows (`$spacing-03`), the same pairing as the library's `md` density
  table.
- **Focus:** the library's focus ring on every control, never a custom one. The swatch
  focus ring sits outside the swatch so it is visible on any colour.
- **Layers:** Carbon's layer model, through the library's surface API. The panel paints
  no surface of its own and reads the contextual tokens of the plane it sits on
  (`--nb-c-field-bg`, `--nb-c-border`, `--nb-c-border-strong`), so it is right inline on
  any of layers 0 to 3. The popover is an overlay and pins to layer 3, as `NbMenu` and
  `NbDatePicker` already do.
- **Accessibility rules:** WCAG 1.4.11 (3:1 for the swatch outline and the slider
  handle), 1.4.1 (never colour alone: the hex value is always shown as text), 2.5.8
  (24px minimum target on desktop), and the fleet's 44px tap on phones.

## The panel: `NbColorPanel`

```ts
interface IColorPanelProps extends IDefaultProps {
  modelValue?: string | null // '#rrggbb', lowercase, or null for "no colour"
  swatches?: string[] | IOption[] // presets, shown first
  custom?: boolean // free choice (sliders and hex), true by default
  nullable?: boolean // offers "No colour"
  size?: 'sm' | 'md' // density of the sliders and field, md by default
  label?: string
  disabled?: boolean
  readonly?: boolean
}
// emits: update:modelValue (live, while dragging), change (on commit)
```

- **Value:** always `#rrggbb`, lowercase. A typed `#abc` is normalised to `#aabbcc`
  on commit. An invalid hex shows the field's error message and does not change the
  value. Alpha is out of scope for now.
- **Live and committed:** `update:modelValue` follows a drag so a preview can update,
  and `change` fires once on release, Enter or blur. A product that saves to a server
  listens to `change`.
- **Presets and free choice together:** the swatches come first. Picking one sets the
  value. Moving a slider or typing a hex sets a custom value, and no swatch is checked.
  With `custom: false` the panel is just the swatch row. With no `swatches` it is just
  the free choice.
- **Hue, saturation and lightness:** three `NbSlider`s, each painted
  with `trackFill` (the hue rainbow, then a grey-to-full saturation, then a
  black-to-white lightness through the current hue) and named with `valueText`
  ("Hue, 214 degrees"). The hex string is the source of truth, so rounding never changes
  a typed value.
- **Sizes:** at `md` each slider has its number input and bounds (`showInput`,
  `showBounds`). At `sm`, the size for popovers, menus and inspectors, they have neither:
  in a 300px surface the number input left the track a few pixels wide, and the hex field
  already gives exact entry.
- **No 2D saturation square** in this version. It is hard to use by keyboard and
  screen reader, and three sliders do the same job. It can be proposed later as its own
  general part if a product needs it.

## The three modes

### 1. Inline, in a form or settings page

The panel is placed directly. Its label comes from the panel's `label` or from an
`NbField` around it, like any other control.

```vue
<NbColorPanel v-model="brand" label="Primary colour" :swatches="presets" />
```

```
Primary colour
[■][■][■][■][■][■][■][■]          presets, NbColorStrip
Hue         [====|===============]  [214]
Saturation  [=========|==========]  [ 72]
Lightness   [======|=============]  [ 52]
Hex         [#2f6fde        ]  [■ preview]
```

Width follows the form column. `size="sm"` is for inspectors and dense side panels.

### 2. In a popover, from a field or a swatch button

`NbColorPicker` is a form field built on `NbTextInput`: label, helper, error and
warning, sizes `xs` to `lg`. The field takes a hex value typed directly (normalised on
Enter or blur, an error message when it is not a colour), shows the colour as its
leading mark, and has a palette button in its actions that opens an `NbPopover` holding
an `NbColorPanel` at `sm`. Its props pass through to the panel.

Open item: `NbTextInput`'s fluid variant does not draw the leading mark or the actions
today, so `NbColorPicker` ships with the default variant only. Fluid follows when
`NbTextInput` supports both slots there.

```vue
<NbColorPicker v-model="brand" label="Primary colour" :swatches="presets" />
```

```
Primary colour
[■ #2f6fde          (palette)]
 ┌────────────────────────────┐
 │ [■][■][■][■][■][■][■][■]   │
 │ Hue                        │
 │ [=========|==============] │
 │ Saturation                 │
 │ [==============|=========] │
 │ Lightness                  │
 │ [=======|================] │
 │ Hex                        │
 │ [#2f6fde            ] [■]  │
 └────────────────────────────┘
```

A product that wants only a swatch button (a toolbar, a table cell) composes the two
general parts itself, with no new component:

```vue
<NbPopover label="Label colour">
  <template #trigger="{ props }">
    <NbButton v-bind="props" variant="ghost" size="sm">
      <span class="swatch" :style="{ background: labelColour }" /> Label colour
    </NbButton>
  </template>
  <NbColorPanel v-model="labelColour" :swatches="presets" size="sm" />
</NbPopover>
```

```
[■]
 ┌──────────────────────┐
 │ [■][■][■][■][■][■]   │
 │ Hue  [===|=======]   │
 │ ...                  │
 └──────────────────────┘
```

### 3. In a context or overflow menu

`NbMenu` already holds forms. The menu shows the presets as one row, and "Custom
colour..." as an `NbSubmenu` (desktop) whose content is an `NbColorPanel` with
`:swatches="[]"`. Choosing a swatch closes the menu. The custom panel commits on
`change` and closes on Enter.

```vue
<NbMenu :open="open" @close="open = false">
  <NbMenuItem label="Rename" />
  <NbMenuDivider />
  <NbColorPanel v-model="colour" :swatches="presets" :custom="false" size="sm"
                label="Colour" @change="open = false" />
  <NbSubmenu label="Custom colour...">
    <NbColorPanel v-model="colour" size="sm" @change="open = false" />
  </NbSubmenu>
</NbMenu>
```

```
┌──────────────────────────┐
│ Rename                   │
│──────────────────────────│
│ Colour                   │
│ [■][■][■][■][■][■]       │
│ Custom colour...       > ├──┐
└──────────────────────────┘  │ Hue  [==|=====]    │
                              │ Sat. [====|===]    │
                              │ Lig. [===|====]    │
                              │ Hex  [#2f6fde  ]   │
                              └────────────────────┘
```

The swatch row is a single stop in the menu's arrow order: Up and Down move between
menu entries, Left and Right move between swatches, Enter or Space picks one.

## Keyboard and screen reader

| Where        | Keys                                                                                                  | Announced                                                                                            |
| ------------ | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Swatch row   | Tab enters, arrows move, Space or Enter picks                                                         | "Colour, radio group", "Blue, #2f6fde, checked, 3 of 8"                                              |
| Each slider  | `NbSlider`'s keys: arrows by 1, Page Up/Down by 10, Home/End                                          | "Hue, slider, 214 degrees"                                                                           |
| Hex field    | Type, Enter commits, Escape restores the last value                                                   | "Hex, edit text, #2f6fde", error read through `aria-describedby`                                     |
| Picker field | Type a hex, Enter commits. The palette button opens on Enter or Space, Escape closes and refocuses it | "Primary colour, edit text, #2f6fde", then "Choose primary colour, button, pop-up dialog, collapsed" |
| Popover      | Focus moves in on open, Tab past the end closes                                                       | "Primary colour, dialog"                                                                             |
| Live value   | A polite live region reads the committed value once, not every drag step                              | "Colour #2f6fde"                                                                                     |

## Phones

- `NbColorPicker`'s popover is a bottom sheet over a dimmed page, as `NbDatePicker`'s
  calendar is. The panel fills the sheet's width.
- In a menu, the menu stays a menu (on a phone `NbMenu` caps its width to the screen,
  it does not become a sheet). "Custom colour..." is an `NbMenuItem` there instead of a
  side submenu: it closes the menu and opens the panel in an `NbPopover` bottom sheet.
- Swatches, slider handles and the hex field get the fleet's 44px tap, through the one
  `usePhoneLayout()` signal and the `bp.phone-touch` mixin. The swatch row wraps.
- Nothing on the desktop moves. The rules are scoped to the phone signal only.

## Light and dark

- Swatches show the chosen colour as is, with a 1px inset outline in
  `--nb-c-border-strong`. That token is per plane and already measured at 3:1 against
  the plane it sits on, so no swatch ever disappears and no runtime contrast check is
  needed. Measured in the preview: 3.31 to 3.35 on all four layers and in the popover,
  in light, dark, and tinted dark.
- Nothing in the picker has a literal colour or a `--nb-c-layer-N` token. Every value
  comes from the plane, so tinted dark surfaces (`configureDarkSurfaces()`) and
  increased contrast apply with no extra code. The preview runs themed as Accord
  (engineers, tinted dark) and shows the panel on all four layers side by side.
- The check mark on a selected swatch is black or white by contrast
  (`getContrastingColor()`, already in `NbColorStrip`).
- Slider tracks are gradients and look the same in both themes. The handle keeps
  `NbSlider`'s own ring, which already meets 3:1 on both.
- In forced-colours mode the swatch fill is kept (`forced-color-adjust: none` on the
  fill only), the outline uses system colours, and the hex text carries the value.

## What a product still decides

The panel picks a colour, nothing more. Whether a brand colour must reach 4.5:1 on a
surface is the product's rule. Accord, the first user, already adjusts a chosen brand
colour per mode and shows the result, so it needs nothing extra from the panel.

## Order of work, after approval

1. `NbSlider`: `trackFill` and `valueText` (additive, docs and tests).
2. `NbColorStrip`: accessible names and states, and the opt-in `roving` prop.
3. `NbPopover`: the general component, with its own docs page and phone sheet.
4. `NbColorPanel` and `NbColorPicker`, docs for all three modes, and the PR #30 code
   removed.

Each step is its own pull request, stops at green, and merges only after Jose's yes.
