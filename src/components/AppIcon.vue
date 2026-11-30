<template>
  <span
    class="nb-app-icon"
    :class="[typeof size === 'number' ? null : `nb-app-icon--${size}`]"
    :style="sizeStyle"
    :role="decorative ? undefined : 'img'"
    :aria-label="decorative ? undefined : accessibleName || undefined"
    :aria-hidden="decorative ? 'true' : undefined"
    :title="decorative ? undefined : accessibleName || undefined"
  >
    <img
      v-if="showImage"
      class="nb-app-icon__image"
      :src="src ?? undefined"
      alt=""
      @error="failed = true"
    />
    <span v-else class="nb-app-icon__initials" aria-hidden="true">{{
      initials
    }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { IAppIconProps } from './AppIcon.d'
import { appInitialsOf } from '@/utils/initials.helper'

const props = withDefaults(defineProps<IAppIconProps>(), {
  name: undefined,
  src: undefined,
  size: 'md',
  background: undefined,
  color: undefined,
  decorative: false,
})

// A new address gets a fresh attempt: the failure belonged to the old one.
const failed = ref(false)
watch(
  () => props.src,
  () => {
    failed.value = false
  },
)

/*
 * A number sizes the tile directly, on the same line NbAvatar follows: the
 * initials take 0.40 of the box at 20px, falling to 0.35 at 40px, because a
 * bigger tile needs proportionally less.
 */
const sizeStyle = computed(() => {
  const style: Record<string, string> = {}
  if (typeof props.size === 'number') {
    const px = Math.max(1, props.size)
    const ratio = Math.min(0.42, Math.max(0.3, 0.4 - (px - 20) * 0.0025))
    style.width = `${px}px`
    style.height = `${px}px`
    style.fontSize = `${Math.round(px * ratio * 100) / 100}px`
  }
  if (props.background) style.background = props.background
  if (props.color) style.color = props.color
  return style
})

const showImage = computed(() => !!props.src?.trim() && !failed.value)
const initials = computed(() => appInitialsOf(props.name))
const accessibleName = computed(() => props.name?.trim() || '')
</script>

<style lang="scss">
@use '../styles/logic/radius' as radius;

// An app's mark: a tile, where a person's (NbAvatar) is a circle. Its corner
// follows the appearance, like NbSidebarBrand's monogram: square in the
// square appearance, a small round in the rounded one.
.nb-app-icon {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  @include radius.standalone(control-sm);
  overflow: hidden;
  vertical-align: middle;
  // Primary with its readable foreground, so initials stay legible in any
  // theme. The same pairing as NbAvatar and NbSidebarBrand's monogram.
  background: var(--nb-c-primary, #6b46c1);
  color: var(--nb-c-primary-a11y, #fff);
  // The overline set's weight: the one 12px role that carries weight.
  font-weight: var(--nb-type-overline-weight, 600);
  letter-spacing: 0.02em;
  line-height: 1;
  user-select: none;

  &--xs {
    width: 20px;
    height: 20px;
    font-size: var(--nb-type-overline-size);
  }
  &--sm {
    width: 24px;
    height: 24px;
    font-size: var(--nb-type-overline-size);
  }
  &--md {
    width: 28px;
    height: 28px;
    font-size: var(--nb-type-overline-size);
  }
  &--lg {
    width: 40px;
    height: 40px;
    font-size: var(--nb-type-body-compact-size);
  }
}

.nb-app-icon__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
