<template>
  <div
    :class="[
      'nb-color-picker',
      {
        'nb-color-picker--disabled': disabled,
        'nb-color-picker--error': !!error,
      },
    ]"
    role="group"
    :aria-labelledby="label ? labelId : undefined"
    :aria-label="label ? undefined : strings.colorPickerLabel"
    :aria-describedby="messageId"
  >
    <NbLabel
      v-if="label"
      :id="labelId"
      :for="hexId"
      :required="required"
      :disabled="disabled"
      class="nb-color-picker__label"
      >{{ label }}</NbLabel
    >

    <div class="nb-color-picker__body">
      <!-- The colour itself, with a sample of text on it, so the person sees
           what they chose and whether words stay readable on it. -->
      <div
        class="nb-color-picker__preview"
        :style="{ background: current, color: previewInk }"
        aria-hidden="true"
      >
        Aa
      </div>

      <div class="nb-color-picker__channels">
        <div
          v-for="channel in channels"
          :key="channel.key"
          class="nb-color-picker__channel"
        >
          <label
            :for="`${baseId}-${channel.key}`"
            class="nb-color-picker__channel-label"
            >{{ channel.label }}</label
          >
          <input
            :id="`${baseId}-${channel.key}`"
            type="range"
            class="nb-color-picker__range"
            min="0"
            :max="channel.max"
            step="1"
            :value="hsl[channel.key]"
            :disabled="disabled"
            :aria-valuetext="channel.valueText"
            :style="{ '--nb-color-picker-track': channel.track }"
            @input="onChannel(channel.key, $event)"
            @change="emitChange"
          />
        </div>
      </div>

      <div class="nb-color-picker__hex">
        <NbTextInput
          :id="hexId"
          :name="name ? `${name}-hex` : undefined"
          :model-value="hexDraft"
          :label="strings.colorPickerHex"
          :disabled="disabled"
          :error="hexInvalid ? strings.colorPickerInvalid : undefined"
          size="sm"
          autocomplete="off"
          spellcheck="false"
          @update:model-value="onHexInput"
          @blur="onHexBlur"
        />
      </div>
    </div>

    <div
      v-if="validSwatches.length"
      class="nb-color-picker__swatches"
      role="radiogroup"
      :aria-label="strings.colorPickerSwatches"
    >
      <button
        v-for="(swatch, index) in validSwatches"
        :key="swatch"
        ref="swatchRefs"
        type="button"
        role="radio"
        class="nb-color-picker__swatch"
        :style="{ background: swatch }"
        :aria-checked="swatch === current"
        :aria-label="swatch"
        :title="swatch"
        :tabindex="index === focusableSwatch ? 0 : -1"
        :disabled="disabled"
        @click="choose(swatch)"
        @keydown="onSwatchKey($event, index)"
      />
    </div>

    <NbMessage
      v-if="error"
      :id="messageId"
      variant="error"
      class="nb-color-picker__message"
      >{{ error }}</NbMessage
    >
    <NbMessage
      v-else-if="warning"
      :id="messageId"
      variant="warning"
      class="nb-color-picker__message"
      >{{ warning }}</NbMessage
    >
    <NbMessage
      v-else-if="helper"
      :id="messageId"
      variant="helper"
      class="nb-color-picker__message"
      >{{ helper }}</NbMessage
    >
  </div>
</template>

<script setup lang="ts">
// ── NbColorPicker ─────────────────────────────────────────────────────────────
// Any colour, as `#rrggbb`. Three native range inputs (hue, saturation,
// lightness), each drawn over the gradient it moves along, a hex field for a
// colour someone already has, and optional preset swatches. Native ranges
// because they come with keyboard, touch and screen-reader behaviour that a
// drawn two-dimensional area would have to rebuild.
//
// The hex is the value. The sliders hold their own HSL beside it, so a grey
// (no saturation) keeps the hue the person had picked, and a typed or chosen
// colour comes out exactly as given rather than rounded through whole-number
// HSL. Only valid colours are emitted.

import { computed, ref, watch } from 'vue'
import NbLabel from './Label.vue'
import NbMessage from './Message.vue'
import NbTextInput from './TextInput.vue'
import type { IColorPickerProps } from './ColorPicker.d'
import { useStableId } from '@/composables/useStableId.composable'
import { useNbStrings } from '@/composables/useNbStrings.composable'
import {
  contrastRatio,
  hexToHsl,
  hslToHex,
  normalizeHex,
  type IHsl,
} from '@/utils/color.helper'

defineOptions({ name: 'NbColorPicker' })

const props = withDefaults(defineProps<IColorPickerProps>(), {
  modelValue: null,
  swatches: () => [],
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

const nbStrings = useNbStrings()
const strings = computed(() => nbStrings.value)

const baseId = useStableId(props)
const labelId = `${baseId}-label`
const hexId = `${baseId}-hex`
const messageId = computed(() =>
  props.error || props.warning || props.helper
    ? `${baseId}-message`
    : undefined,
)

const DEFAULT = '#000000'
const current = ref(normalizeHex(props.modelValue) ?? DEFAULT)
const hsl = ref<IHsl>(hexToHsl(current.value))

function setHex(hex: string) {
  current.value = hex
  hsl.value = hexToHsl(hex)
}
const hexDraft = ref(current.value)
const hexInvalid = ref(false)

// A value from outside moves the sliders, unless it is the colour they already
// show (which keeps the hue of a grey the person is still adjusting).
watch(
  () => props.modelValue,
  (value) => {
    const hex = normalizeHex(value)
    if (!hex || hex === current.value) return
    setHex(hex)
    hexDraft.value = hex
    hexInvalid.value = false
  },
)

/** Black or white, whichever reads better on the colour. */
const previewInk = computed(() =>
  contrastRatio(current.value, '#ffffff') >=
  contrastRatio(current.value, '#000000')
    ? '#ffffff'
    : '#000000',
)

type TChannel = keyof IHsl

const channels = computed(() => {
  const { h, s, l } = hsl.value
  const at = (patch: Partial<IHsl>) => hslToHex({ h, s, l, ...patch })
  return [
    {
      key: 'h' as TChannel,
      label: strings.value.colorPickerHue,
      max: 360,
      valueText: strings.value.colorPickerDegrees(h),
      track: `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360]
        .map((deg) => hslToHex({ h: deg, s: 100, l: 50 }))
        .join(', ')})`,
    },
    {
      key: 's' as TChannel,
      label: strings.value.colorPickerSaturation,
      max: 100,
      valueText: strings.value.colorPickerPercent(s),
      track: `linear-gradient(to right, ${at({ s: 0 })}, ${at({ s: 100 })})`,
    },
    {
      key: 'l' as TChannel,
      label: strings.value.colorPickerLightness,
      max: 100,
      valueText: strings.value.colorPickerPercent(l),
      track: `linear-gradient(to right, #000000, ${at({ l: 50 })}, #ffffff)`,
    },
  ]
})

function publish() {
  hexDraft.value = current.value
  hexInvalid.value = false
  emit('update:modelValue', current.value)
}

function emitChange() {
  emit('change', current.value)
}

function onChannel(key: TChannel, event: Event) {
  const value = Number((event.target as HTMLInputElement).value)
  hsl.value = { ...hsl.value, [key]: value }
  current.value = hslToHex(hsl.value)
  publish()
}

function onHexInput(value: string | number | null) {
  hexDraft.value = String(value ?? '')
  const hex = normalizeHex(hexDraft.value)
  // Only a complete colour moves anything. A half-typed one waits.
  if (!hex) return
  hexInvalid.value = false
  if (hex !== current.value) {
    setHex(hex)
    emit('update:modelValue', current.value)
    emit('change', current.value)
  }
}

function onHexBlur() {
  if (normalizeHex(hexDraft.value)) {
    hexDraft.value = current.value
    hexInvalid.value = false
  } else {
    hexInvalid.value = true
  }
}

// ── Swatches: one radio group, arrow keys move, a single tab stop ──

const validSwatches = computed(() => {
  const seen = new Set<string>()
  for (const raw of props.swatches) {
    const hex = normalizeHex(raw)
    if (hex) seen.add(hex)
  }
  return [...seen]
})

const swatchRefs = ref<HTMLButtonElement[]>([])
const focusableSwatch = computed(() => {
  const index = validSwatches.value.indexOf(current.value)
  return index === -1 ? 0 : index
})

function choose(hex: string) {
  setHex(hex)
  publish()
  emitChange()
}

function onSwatchKey(event: KeyboardEvent, index: number) {
  const count = validSwatches.value.length
  const step =
    event.key === 'ArrowRight' || event.key === 'ArrowDown'
      ? 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
        ? -1
        : 0
  let next: number
  if (step) next = (index + step + count) % count
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = count - 1
  else return
  event.preventDefault()
  choose(validSwatches.value[next]!)
  swatchRefs.value[next]?.focus()
}
</script>

<style lang="scss" scoped>
@use '../styles/variables/breakpoints' as bp;

.nb-color-picker {
  display: flex;
  flex-direction: column;
  gap: var(--nb-field-label-gap);

  &--disabled {
    opacity: var(--nb-field-disabled-opacity);
  }

  &__body {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) minmax(7rem, 9rem);
    align-items: center;
    gap: var(--nb-spacing-16);
  }

  &__preview {
    width: 3.5rem;
    height: 3.5rem;
    border: 1px solid var(--nb-c-border);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
  }

  &__channels {
    display: flex;
    flex-direction: column;
    gap: var(--nb-spacing-8);
    min-width: 0;
  }

  &__channel {
    display: grid;
    grid-template-columns: 6rem minmax(0, 1fr);
    align-items: center;
    gap: var(--nb-spacing-8);
  }

  &__channel-label {
    color: var(--nb-c-text-subtle);
    font-size: var(--nb-type-body-sm-size);
  }

  // The native range, with the gradient as its track and a ring as its thumb.
  &__range {
    appearance: none;
    width: 100%;
    height: 1rem;
    margin: 0;
    background: var(--nb-color-picker-track);
    border: 1px solid var(--nb-c-border);
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid var(--nb-c-focus-ring);
      outline-offset: 2px;
    }

    &:disabled {
      cursor: not-allowed;
    }

    &::-webkit-slider-thumb {
      appearance: none;
      width: 0.75rem;
      height: 1.25rem;
      background: var(--nb-c-white);
      border: 2px solid var(--nb-c-black);
      box-shadow: 0 0 0 1px var(--nb-c-white);
    }

    &::-moz-range-thumb {
      width: 0.75rem;
      height: 1.25rem;
      background: var(--nb-c-white);
      border: 2px solid var(--nb-c-black);
      border-radius: 0;
    }
  }

  &__swatches {
    display: flex;
    flex-wrap: wrap;
    gap: var(--nb-spacing-8);
  }

  &__swatch {
    width: 1.75rem;
    height: 1.75rem;
    padding: 0;
    border: 1px solid var(--nb-c-border);
    cursor: pointer;

    &[aria-checked='true'] {
      outline: 2px solid var(--nb-c-text);
      outline-offset: 2px;
    }

    &:focus-visible {
      outline: 2px solid var(--nb-c-focus-ring);
      outline-offset: 2px;
    }

    &:disabled {
      cursor: not-allowed;
    }
  }

  @media (forced-colors: active) {
    &__range,
    &__swatch,
    &__preview {
      forced-color-adjust: none;
    }
  }
}

@include bp.phone {
  // The preview's own width, not auto: the full-width hex field below would
  // otherwise lend its minimum width to the first column.
  .nb-color-picker__body {
    grid-template-columns: 3.5rem minmax(0, 1fr);
  }

  .nb-color-picker__hex {
    grid-column: 1 / -1;
  }

  .nb-color-picker__channel {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--nb-spacing-4);
  }
}

@include bp.phone-touch {
  .nb-color-picker__range {
    height: 1.75rem;
  }

  .nb-color-picker__swatch {
    width: 2.75rem;
    height: 2.75rem;
  }
}
</style>
