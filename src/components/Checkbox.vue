<template>
  <label :class="['nb-checkbox', { 'nb-checkbox--disabled': isDisabled }]">
    <span class="nb-checkbox__control">
      <input
        type="checkbox"
        :checked="modelValue"
        :disabled="isDisabled"
        :indeterminate="indeterminate"
        :aria-invalid="group?.invalid?.value"
        :aria-labelledby="hasHelper ? labelId : undefined"
        :aria-describedby="describedBy"
        class="nb-checkbox__input"
        @change="handleChange"
      />
      <span class="nb-checkbox__box">
        <svg
          v-if="modelValue && !indeterminate"
          class="nb-checkbox__check"
          viewBox="0 0 10 8"
          fill="none"
        >
          <path
            d="M1 4l3 3 5-6"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span v-if="indeterminate" class="nb-checkbox__dash" />
      </span>
    </span>
    <span v-if="hasHelper" class="nb-checkbox__text">
      <span :id="labelId" class="nb-checkbox__label">{{ label }}</span>
      <span :id="helperId" class="nb-checkbox__helper">{{ helper }}</span>
    </span>
    <span v-else-if="label" class="nb-checkbox__label">{{ label }}</span>
    <slot v-else />
  </label>
</template>

<script setup lang="ts">
import { computed, inject, useId } from 'vue'
import { ICheckboxProps } from './Checkbox.d'
import { NB_CHECKBOX_GROUP_CONTEXT } from './CheckboxGroup.context'

const props = withDefaults(defineProps<ICheckboxProps>(), {
  id: 'checkbox',
  modelValue: false,
  disabled: false,
  indeterminate: false,
})

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

// Group-level disabled cascades to every child without prop-drilling
const group = inject(NB_CHECKBOX_GROUP_CONTEXT, null)
const isDisabled = computed(() => props.disabled || !!group?.disabled.value)

// The helper sits inside the <label>, whose whole text would otherwise become
// the checkbox's name. Naming the input from the label line alone keeps the
// helper a description. Without a helper nothing changes: no ids, same markup.
const uid = useId()
const labelId = `${uid}-label`
const helperId = `${uid}-helper`
const hasHelper = computed(() => !!props.label && !!props.helper)
const describedBy = computed(() => {
  const ids = [
    group?.describedBy?.value,
    hasHelper.value ? helperId : undefined,
  ].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
})

function handleChange(e: Event) {
  if (!isDisabled.value) {
    emit('update:modelValue', (e.target as HTMLInputElement).checked)
  }
}
</script>

<style scoped lang="scss">
@use '../styles/logic/motion' as motion;
@use '../styles/logic/radius' as radius;
@use '../styles/variables/breakpoints' as bp;
@use '../styles/logic/touch' as touch;

.nb-checkbox {
  display: inline-flex;
  // Top-align so the box stays on the first line of multi-line labels
  align-items: flex-start;
  gap: 10px;
  min-height: 20px;
  cursor: pointer;
  user-select: none;
  font-family: var(--nb-font-family-sans);

  // The whole label row is the target. On a phone touch screen it grows to a
  // fingertip, 20px of first line plus 12px either side, without moving the
  // box off the first line of a long label.
  @include bp.phone-touch {
    padding-block: 12px;
  }

  &--disabled {
    opacity: var(--nb-field-disabled-opacity, 0.45);
    cursor: not-allowed;
  }

  &__control {
    position: relative;
    flex-shrink: 0;
    // Centers the 16px box against the first 20px text line
    margin-top: 2px;
    // The padded row is 44px tall but only as wide as the box when there is
    // no label (a table's select column), so the box gets a 44px square too.
    @include touch.hit-area($position: false);
  }

  &__input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
    pointer-events: none;
  }

  &__box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    border: 1px solid var(--nb-c-field-border);
    // a checkbox at capsule radius is a circle, which is a radio
    @include radius.standalone(control-sm);
    transition:
      background var(--nb-motion-quick) var(--nb-ease-standard),
      border-color var(--nb-motion-quick) var(--nb-ease-standard),
      box-shadow var(--nb-motion-quick) var(--nb-ease-standard);
    color: var(--nb-c-bg);
  }

  &__check {
    width: 10px;
    height: 8px;
  }

  &__dash {
    width: 8px;
    height: 2px;
    background: currentColor;
  }

  &__label {
    font-size: var(--nb-type-body-compact-size);
    color: var(--nb-c-text);
    line-height: var(--nb-type-body-compact-line-height);
  }

  &__text {
    display: flex;
    flex-direction: column;
    gap: var(--nb-spacing-4);
    min-width: 0;
  }

  &__helper {
    font-size: var(--nb-type-helper-text-size);
    line-height: var(--nb-type-helper-text-line-height);
    letter-spacing: var(--nb-type-helper-text-letter-spacing);
    color: var(--nb-c-text-muted);
  }

  /* Checked / indeterminate state */
  &__input:checked ~ &__box,
  &__input:indeterminate ~ &__box {
    background: var(--nb-c-contrast);
    border-color: var(--nb-c-contrast);
  }

  /* Focus ring */
  &__input:focus-visible ~ &__box {
    box-shadow: 0 0 0 2px var(--nb-c-focus-ring);
  }

  &:hover:not(.nb-checkbox--disabled) &__box {
    border-color: var(--nb-c-primary);
  }
}
</style>
