<template>
  <div :class="['nb-color-picker', `nb-color-picker--${size}`]">
    <NbPopover
      v-model:open="open"
      class="nb-color-picker__popover"
      :label="label || strings.colorPickerChoose()"
      align="end"
    >
      <template #trigger="{ props: triggerProps }">
        <NbTextInput
          :id="inputId"
          v-model="text"
          :label="label"
          :helper="helper"
          :warning="warning"
          :error="typedError || error"
          :size="size"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          :required="required"
          :name="name"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          @keydown="onKeydown"
          @blur="commitText"
        >
          <template #leading>
            <span
              class="nb-color-picker__swatch"
              :style="value ? { backgroundColor: value } : undefined"
              aria-hidden="true"
            />
          </template>
          <template #actions>
            <NbButton
              v-bind="triggerProps"
              class="nb-color-picker__button"
              variant="ghost"
              icon="palette"
              :size="buttonSize"
              :label="strings.colorPickerChoose(label)"
              :disabled="disabled || readonly"
            />
          </template>
        </NbTextInput>
      </template>

      <NbColorPanel
        class="nb-color-picker__panel"
        :model-value="value"
        :swatches="swatches"
        :custom="custom"
        :nullable="nullable"
        size="sm"
        @update:model-value="onPanelInput"
        @change="onPanelChange"
      />
    </NbPopover>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import NbPopover from './Popover.vue'
import NbTextInput from './TextInput.vue'
import NbButton from './Button.vue'
import NbColorPanel from './ColorPanel.vue'
import type { IColorPickerProps } from './ColorPicker.d'
import { useNbStrings } from '@/composables/useNbStrings.composable'
import { useStableId } from '@/composables/useStableId.composable'
import { normalizeHex } from '@/utils/color.helper'

/*
 * A form field for a colour: an NbTextInput that takes a hex value, with the
 * colour as its leading mark and a palette button that opens an
 * NbColorPanel in an NbPopover. It is composed of those parts and holds no
 * colour logic of its own beyond reading what was typed.
 *
 * Default variant only: NbTextInput's fluid variant does not draw a leading
 * mark or actions yet.
 */

const props = withDefaults(defineProps<IColorPickerProps>(), {
  modelValue: null,
  label: '',
  placeholder: '',
  helper: '',
  warning: '',
  error: '',
  size: 'md',
  swatches: () => [],
  custom: true,
  nullable: false,
  disabled: false,
  readonly: false,
  required: false,
  id: undefined,
  name: undefined,
})

const emit = defineEmits<{
  /** Every change: a valid hex committed, or the panel moved. */
  'update:modelValue': [value: string | null]
  /** Once per commit: Enter or blur in the field, or a commit in the panel. */
  change: [value: string | null]
}>()

const strings = useNbStrings()
const inputId = useStableId(props)
const open = ref(false)

const value = ref<string | null>(normalizeHex(props.modelValue))
let committed: string | null = value.value
const text = ref(value.value ?? '')
const typedError = ref('')

const buttonSize = computed(() => {
  if (props.size === 'lg') return 'md'
  if (props.size === 'xs') return 'xs'
  return 'sm'
})

/** The field shows the value, unless it already says the same thing. */
function syncText() {
  if (normalizeHex(text.value) !== value.value) text.value = value.value ?? ''
  typedError.value = ''
}

watch(
  () => props.modelValue,
  (next) => {
    const v = normalizeHex(next)
    if (v === value.value) return
    value.value = v
    committed = v
    syncText()
  },
)

function setValue(v: string | null) {
  if (v === value.value) return
  value.value = v
  emit('update:modelValue', v)
  syncText()
}

function commit() {
  if (value.value === committed) return
  committed = value.value
  emit('change', value.value)
}

/**
 * Reads the field. A valid hex becomes the value, normalised. Anything else
 * shows the field's error and keeps the previous value.
 */
function commitText() {
  if (props.disabled || props.readonly) return
  const typed = text.value.trim()
  if (!typed) {
    if (value.value === null) {
      typedError.value = ''
    } else if (props.nullable) {
      typedError.value = ''
      setValue(null)
      commit()
    } else {
      typedError.value = strings.value.colorPanelInvalidHex
    }
    return
  }
  const hex = normalizeHex(typed)
  if (!hex) {
    typedError.value = strings.value.colorPanelInvalidHex
    return
  }
  typedError.value = ''
  text.value = hex
  setValue(hex)
  commit()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    commitText()
    return
  }
  if (event.key !== 'Escape') return
  // Escape takes back an edit in progress, and is spent doing so. With
  // nothing to take back it is left for the dialog or menu around the field.
  const edited = !!typedError.value || normalizeHex(text.value) !== value.value
  if (!edited) return
  event.preventDefault()
  event.stopPropagation()
  text.value = value.value ?? ''
  typedError.value = ''
}

function onPanelInput(v: string | null) {
  setValue(v)
}

function onPanelChange(v: string | null) {
  committed = v
  emit('change', v)
}

defineExpose({
  /** Opens the panel. */
  openPanel: () => (open.value = true),
  /** Closes the panel. */
  closePanel: () => (open.value = false),
})
</script>

<style scoped lang="scss">
@use '../styles/variables/breakpoints' as bp;

.nb-color-picker {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

// NbPopover wraps its trigger in an inline box. The field fills the width
// it is given, as any other field does.
.nb-color-picker__popover {
  display: flex;
  min-width: 0;

  > :deep(.nb-text-input) {
    flex: 1;
    min-width: 0;
  }
}

/*
 * The colour as the field's leading mark, outlined in the plane's strong
 * border, which holds 3:1 against the field, so a colour the shade of the
 * field still has an edge.
 */
.nb-color-picker__swatch {
  display: block;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  border-radius: var(--nb-radius-control);
  box-shadow: inset 0 0 0 1px var(--nb-c-border-strong);
  forced-color-adjust: none;
}

.nb-color-picker--xs .nb-color-picker__swatch {
  width: 12px;
  height: 12px;
}

// The panel in the popover: 272px, the width of the approved prototype,
// which holds eight presets in a row and tracks long enough to aim at. On a
// phone the popover is a sheet, and the panel fills it.
.nb-color-picker__panel {
  width: calc(var(--nb-base-unit) * 34);
  max-width: 100%;

  @include bp.phone {
    width: auto;
  }
}
</style>
