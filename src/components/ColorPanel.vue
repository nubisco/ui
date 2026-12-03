<template>
  <div
    ref="rootRef"
    :class="[
      'nb-color-panel',
      `nb-color-panel--${size}`,
      { 'nb-color-panel--disabled': disabled },
    ]"
    :role="custom ? 'group' : undefined"
    :aria-labelledby="custom && label ? labelId : undefined"
    @keydown="onKeydown"
    @focusout="onFocusOut"
  >
    <!-- With presets, the label is the strip's own, so the radio group and
         the panel share one visible name. Without, the panel draws it. -->
    <NbLabel
      v-if="label && !hasSwatches"
      :id="labelId"
      class="nb-color-panel__label"
      :disabled="disabled"
    >
      {{ label }}
    </NbLabel>

    <NbColorStrip
      v-if="hasSwatches"
      :id="stripId"
      ref="stripRef"
      class="nb-color-panel__strip"
      :model-value="stripValue"
      :options="stripOptions"
      :label="label || undefined"
      :show-null="nullable"
      roving
      @update:model-value="pickSwatch"
      @click="onStripClick"
    />

    <template v-if="custom">
      <div class="nb-color-panel__sliders">
        <NbSlider
          v-for="channel in channels"
          :key="channel.key"
          :class="`nb-color-panel__slider nb-color-panel__slider--${channel.key}`"
          :model-value="hsl[channel.key]"
          :label="channel.label"
          :min="0"
          :max="channel.max"
          :size="size"
          :show-input="size === 'md'"
          :show-bounds="size === 'md'"
          :track-fill="channel.fill"
          :value-text="channel.text"
          :disabled="disabled || readonly"
          @update:model-value="onSlide(channel.key, $event)"
          @change="onSlideEnd"
        />
      </div>

      <div class="nb-color-panel__hex">
        <NbLabel :for="hexId" :disabled="disabled">
          {{ strings.colorPanelHex }}
        </NbLabel>
        <div class="nb-color-panel__hex-row">
          <div class="nb-color-panel__hex-field">
            <NbTextInput
              :id="hexId"
              v-model="hexText"
              :size="size"
              :error="hexError"
              :disabled="disabled"
              :readonly="readonly"
              spellcheck="false"
              autocomplete="off"
              autocapitalize="off"
              @keydown="onHexKeydown"
              @blur="commitHex(false)"
            />
          </div>
          <span
            class="nb-color-panel__preview"
            :class="{ 'nb-color-panel__preview--empty': !value }"
            :style="value ? { backgroundColor: value } : undefined"
            aria-hidden="true"
          />
        </div>
      </div>
    </template>

    <!-- The committed value, read once. A drag commits on release, so this
         never reads every step of it. -->
    <span class="nb-color-panel__live" aria-live="polite" aria-atomic="true">{{
      announced
    }}</span>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
  type ComponentPublicInstance,
} from 'vue'
import NbLabel from './Label.vue'
import NbColorStrip from './ColorStrip.vue'
import NbSlider from './Slider.vue'
import NbTextInput from './TextInput.vue'
import type { IColorPanelProps } from './ColorPanel.d'
import type { IOption } from '@/types/Option'
import { useNbStrings } from '@/composables/useNbStrings.composable'
import { useStableId } from '@/composables/useStableId.composable'
import { focusablesWithin } from '@/composables/useFocusTrap.composable'
import {
  hexToHsl,
  hslToHex,
  normalizeHex,
  type IHsl,
} from '@/utils/color.helper'

/*
 * The one place the library's colour choice lives: presets, then hue,
 * saturation and lightness, then the hex value. Every part of it is a library
 * control (NbColorStrip, NbSlider, NbTextInput), and it paints no surface of
 * its own, so it is right inline in a form, in an NbPopover and in an NbMenu,
 * on any layer.
 */

const props = withDefaults(defineProps<IColorPanelProps>(), {
  modelValue: null,
  swatches: () => [],
  custom: true,
  nullable: false,
  size: 'md',
  label: undefined,
  id: undefined,
  disabled: false,
  readonly: false,
})

const emit = defineEmits<{
  /** Every change, live, while a slider is dragged or a swatch is picked. */
  'update:modelValue': [value: string | null]
  /** Once per commit: a slider released, a swatch picked, Enter, or blur. */
  change: [value: string | null]
}>()

const strings = useNbStrings()
const baseId = useStableId(props)
const stripId = `${baseId}-presets`
const hexId = `${baseId}-hex`
const labelId = computed(() =>
  hasSwatches.value ? `${stripId}-label` : `${baseId}-label`,
)

const rootRef = ref<HTMLElement | null>(null)
const stripRef = ref<ComponentPublicInstance | null>(null)

// ── Value ──────────────────────────────────────────────────

/** The colour shown, `#rrggbb` or null. Follows `modelValue`. */
const value = ref<string | null>(normalizeHex(props.modelValue))
/** The last value `change` reported, so a blur with no edit reports nothing. */
let committed: string | null = value.value

const hsl = reactive<IHsl>(
  value.value ? hexToHsl(value.value) : { h: 0, s: 0, l: 50 },
)
const hexText = ref(value.value ?? '')
const hexError = ref('')

/**
 * Brings the sliders and the hex field to the value. The sliders move only
 * when they do not already describe it, so dragging one never makes another
 * jump through a rounding round trip.
 */
function syncFromValue() {
  const v = value.value
  if (v && hslToHex(hsl) !== v) Object.assign(hsl, hexToHsl(v))
  if (normalizeHex(hexText.value) !== v) hexText.value = v ?? ''
  hexError.value = ''
}

watch(
  () => props.modelValue,
  (next) => {
    const v = normalizeHex(next)
    if (v === value.value) return
    value.value = v
    committed = v
    syncFromValue()
  },
)

function setValue(v: string | null) {
  if (v === value.value) return
  value.value = v
  emit('update:modelValue', v)
  syncFromValue()
}

// ── Commit and announce ────────────────────────────────────

const announced = ref('')
let announceTimer: ReturnType<typeof setTimeout> | undefined

/**
 * Reports the value with `change`. `force` reports it even when it has not
 * changed: picking a swatch or pressing Enter is a choice, and a menu that
 * closes on `change` should close on it.
 */
function commit(force: boolean) {
  if (!force && value.value === committed) return
  committed = value.value
  emit('change', value.value)
  // Arrow keys on a slider commit on every press. The slider itself reads
  // each new number, so the colour is read once the presses stop.
  clearTimeout(announceTimer)
  const said = value.value
    ? strings.value.colorStripColor(value.value)
    : strings.value.colorStripNoColor
  announceTimer = setTimeout(() => (announced.value = said), 500)
}

/** Leaving the panel, or one of its fields, commits what was typed there. */
function onFocusOut() {
  commit(false)
}

// ── Presets ────────────────────────────────────────────────

interface ISwatch {
  value: string
  color: string
  label?: string
  disabled?: boolean
}

/** The presets as hex colours. One that is not a colour is left out. */
const swatchList = computed<ISwatch[]>(() =>
  (props.swatches as (string | IOption)[]).flatMap((item) => {
    const raw =
      typeof item === 'string' ? item : (item.color ?? String(item.value))
    const hex = normalizeHex(raw)
    if (!hex) return []
    const label = typeof item === 'string' ? undefined : item.label
    return [{ value: hex, color: hex, label, disabled: false }]
  }),
)

const hasSwatches = computed(() => swatchList.value.length > 0)

const stripOptions = computed<IOption[]>(() =>
  swatchList.value.map((swatch) => ({
    ...swatch,
    disabled: props.disabled || props.readonly,
  })),
)

/*
 * What the strip shows as chosen. A custom colour checks no swatch, which
 * the strip reads from an empty string: `null` would make it offer the
 * "No color" swatch, which only `nullable` should.
 */
const stripValue = computed(() => {
  if (value.value === null) return props.nullable ? null : ''
  return swatchList.value.some((s) => s.value === value.value)
    ? value.value
    : ''
})

function pickSwatch(next: unknown) {
  if (props.disabled || props.readonly) return
  if (next === '' || next === undefined) return
  setValue(next === null ? null : normalizeHex(String(next)))
  commit(true)
}

/*
 * The strip reports no change when the chosen swatch is picked again, yet
 * that is still a choice, and a menu that closes on `change` should close.
 * The click reaches here after the strip has handled it, while the swatch
 * still carries the state from before it.
 */
function onStripClick(event: MouseEvent) {
  if (props.disabled || props.readonly) return
  const swatch = (event.target as HTMLElement | null)?.closest('button')
  if (swatch?.classList.contains('selected')) commit(true)
}

// ── Sliders ────────────────────────────────────────────────

type TChannel = keyof IHsl

const HUE_FILL =
  'linear-gradient(to right, hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%))'

/*
 * The tracks are pictures of their own scale, so they are the one place the
 * panel writes colours: the hue wheel, grey to full colour at the current
 * lightness, and black through the current hue to white.
 */
const channels = computed(() => [
  {
    key: 'h' as TChannel,
    label: strings.value.colorPanelHue,
    max: 360,
    fill: HUE_FILL,
    text: strings.value.colorPanelDegrees,
  },
  {
    key: 's' as TChannel,
    label: strings.value.colorPanelSaturation,
    max: 100,
    fill: `linear-gradient(to right, hsl(${hsl.h} 0% ${hsl.l}%), hsl(${hsl.h} 100% ${hsl.l}%))`,
    text: strings.value.colorPanelPercent,
  },
  {
    key: 'l' as TChannel,
    label: strings.value.colorPanelLightness,
    max: 100,
    fill: `linear-gradient(to right, hsl(0 0% 0%), hsl(${hsl.h} ${hsl.s}% 50%), hsl(0 0% 100%))`,
    text: strings.value.colorPanelPercent,
  },
])

function onSlide(channel: TChannel, next: number | [number, number]) {
  if (typeof next !== 'number') return
  hsl[channel] = next
  setValue(hslToHex(hsl))
}

/*
 * NbSlider reports `change` on release and on each key press. On release it
 * reports before its last move, so the commit waits for that move.
 */
function onSlideEnd() {
  void Promise.resolve().then(() => commit(false))
}

// ── Hex field ──────────────────────────────────────────────

/** Reads the hex field. Invalid text shows the error and keeps the value. */
function commitHex(force: boolean) {
  if (props.disabled || props.readonly) return
  const text = hexText.value.trim()
  if (!text) {
    if (value.value === null) {
      hexError.value = ''
      return
    }
    if (props.nullable) {
      hexError.value = ''
      setValue(null)
      commit(force)
      return
    }
    hexError.value = strings.value.colorPanelInvalidHex
    return
  }
  const hex = normalizeHex(text)
  if (!hex) {
    hexError.value = strings.value.colorPanelInvalidHex
    return
  }
  hexError.value = ''
  hexText.value = hex
  setValue(hex)
  commit(force)
}

function onHexKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    commitHex(true)
    return
  }
  if (event.key !== 'Escape') return
  // An edit in progress: Escape takes it back, and is spent doing so. With
  // nothing to take back it is left for the popover or menu around us.
  const edited = hexError.value || normalizeHex(hexText.value) !== value.value
  if (!edited) return
  event.preventDefault()
  event.stopPropagation()
  hexText.value = value.value ?? ''
  hexError.value = ''
}

// ── Keyboard inside other surfaces ─────────────────────────

const OWN_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
])

/*
 * The panel's keys stay in the panel. An arrow in the hex field or on a
 * slider is the control's, and a menu around the panel would otherwise also
 * move its highlight (or, in a submenu, close it on Left). A Tab between the
 * panel's own controls is a move inside it, and a menu would otherwise close
 * on it. A Tab off either end still reaches whatever holds the panel.
 */
function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (!target) return
  if (OWN_KEYS.has(event.key)) {
    if (target.closest('input, textarea, [role="slider"]'))
      event.stopPropagation()
    return
  }
  if (event.key !== 'Tab') return
  const stops = focusablesWithin(rootRef.value)
  const at = stops.indexOf(target)
  if (at === -1) return
  const inside = event.shiftKey ? at > 0 : at < stops.length - 1
  if (inside) event.stopPropagation()
}

const MENU_ITEMS =
  '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'

let menuEl: HTMLElement | null = null

function stripEl(): HTMLElement | null {
  const el = stripRef.value?.$el as HTMLElement | undefined
  return el?.querySelector<HTMLElement>('.nb-color-strip') ?? null
}

/** The swatch the strip's single Tab stop rests on. */
function stripStop(): HTMLElement | null {
  return (
    stripEl()?.querySelector<HTMLElement>('button[tabindex="0"]') ??
    stripEl()?.querySelector<HTMLElement>('button:not([disabled])') ??
    null
  )
}

/** The menu's entries, in order, as NbMenu's arrow keys see them. */
function menuItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(MENU_ITEMS)).filter(
    (el) =>
      !el.closest('.nb-submenu') &&
      (el.getAttribute('aria-disabled') !== 'true' ||
        el.hasAttribute('data-nb-explained')),
  )
}

const follows = (a: Node, b: Node) =>
  !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

/*
 * In an NbMenu, the swatch row is one stop in the menu's Up and Down order,
 * between the entries around it: Up and Down move between entries, Left and
 * Right between swatches. NbMenu walks its menu items only, so the panel
 * steps in for the two moves that touch the row, and leaves every other key
 * to the menu.
 */
function onMenuKeydown(event: KeyboardEvent) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  const strip = stripEl()
  const stop = stripStop()
  if (!menuEl || !strip || !stop) return
  const target = event.target as HTMLElement
  const items = menuItems(menuEl)
  const down = event.key === 'ArrowDown'
  let next: HTMLElement | null = null

  if (strip.contains(target)) {
    const before = items.filter((item) => follows(item, strip))
    const after = items.filter((item) => follows(strip, item))
    next = down
      ? (after[0] ?? before[0] ?? null)
      : (before[before.length - 1] ?? after[after.length - 1] ?? null)
  } else {
    const at = items.indexOf(target)
    if (at === -1) return
    const neighbour = items[down ? at + 1 : at - 1]
    const between = down
      ? follows(target, strip) && (!neighbour || follows(strip, neighbour))
      : follows(strip, target) && (!neighbour || follows(neighbour, strip))
    if (between) next = stop
  }

  if (!next) return
  event.preventDefault()
  event.stopPropagation()
  next.focus()
}

onMounted(() => {
  const root = rootRef.value
  if (!root) return
  menuEl = root.closest<HTMLElement>('[role="menu"]')
  menuEl?.addEventListener('keydown', onMenuKeydown, true)

  /*
   * An NbSubmenu opened from the keyboard moves focus to its first item. A
   * panel is not an item, so focus would stay on the submenu's trigger, out
   * of reach. Once the submenu has tried, the panel takes it.
   */
  if (root.closest('.nb-submenu')) {
    void nextTick(() => {
      const active = document.activeElement
      if (
        active?.classList.contains('nb-submenu-trigger') &&
        active.getAttribute('aria-expanded') === 'true'
      )
        focusablesWithin(rootRef.value)[0]?.focus()
    })
  }
})

onBeforeUnmount(() => {
  clearTimeout(announceTimer)
  menuEl?.removeEventListener('keydown', onMenuKeydown, true)
  menuEl = null
})

defineExpose({
  /** Moves focus to the panel's first control. */
  focus: () => focusablesWithin(rootRef.value)[0]?.focus(),
})
</script>

<style scoped lang="scss">
@use '../styles/variables/breakpoints' as bp;
@use '../styles/logic/touch' as touch;

/*
 * The panel paints no surface. It sits on whatever plane holds it (a form, a
 * layer, a popover, a menu) and reads that plane's contextual tokens through
 * the controls inside it, so it is right on every layer, in light, dark and
 * tinted dark, with no colour or depth of its own.
 */
.nb-color-panel {
  display: flex;
  flex-direction: column;
  gap: var(--nb-spacing-16);
  min-width: 0;

  &--sm {
    gap: var(--nb-spacing-8);
  }
}

.nb-color-panel__sliders {
  display: flex;
  flex-direction: column;
  gap: var(--nb-spacing-8);
}

.nb-color-panel__hex {
  display: flex;
  flex-direction: column;
  gap: var(--nb-field-label-gap);
}

// Lined up with the field box, so a message under the field does not pull
// the preview down with it.
.nb-color-panel__hex-row {
  display: flex;
  align-items: flex-start;
  gap: var(--nb-spacing-8);
}

.nb-color-panel__hex-field {
  flex: 1;
  min-width: 0;
}

/*
 * The swatches and the preview show the colour as it is, outlined in the
 * plane's strong border. That token holds 3:1 against the plane it sits on,
 * so a swatch the colour of the surface still has an edge.
 */
.nb-color-panel__preview {
  flex: none;
  box-sizing: border-box;
  width: var(--nb-field-height-md);
  height: var(--nb-field-height-md);
  border-radius: var(--nb-radius-control);
  box-shadow: inset 0 0 0 1px var(--nb-c-border-strong);
  // The fill is the content. Forced colours keep it, and the hex text beside
  // it carries the value in any case.
  forced-color-adjust: none;
}

.nb-color-panel--sm .nb-color-panel__preview {
  width: var(--nb-field-height-sm);
  height: var(--nb-field-height-sm);
}

.nb-color-panel--disabled .nb-color-panel__preview {
  opacity: var(--nb-field-disabled-opacity);
}

.nb-color-panel__strip
  :deep(.nb-color-strip-color:not(.nb-color-strip-color-null)) {
  box-shadow: inset 0 0 0 1px var(--nb-c-border-strong);
  forced-color-adjust: none;
}

.nb-color-panel__live {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

// ── Phones: the fleet's 44px tap, on the panel's own controls ──
// NbColorStrip and NbSlider keep their sizes everywhere else. The hex field
// already grows its own touch area.
.nb-color-panel :deep(.nb-slider__track__handle) {
  @include touch.hit-area(44px, false);
}

@include bp.phone-touch {
  // The swatches grow to 44px and the row wraps to the panel's width. The
  // strip sets its width and wrapping inline, so only !important reaches them.
  .nb-color-panel__strip :deep(.nb-color-strip) {
    max-width: none !important;
    flex-wrap: wrap !important;
  }

  .nb-color-panel__strip :deep(.nb-color-strip-color) {
    flex: none;
    width: 44px;
    height: 44px;
  }
}
</style>
