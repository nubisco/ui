<template>
  <div :class="['nb-entry-card', { 'nb-entry-card--page': page }]">
    <NbPanel class="nb-entry-card__card">
      <div v-if="$slots.lockup || productName" class="nb-entry-card__lockup">
        <slot name="lockup">
          <NbAppIcon
            :name="productName"
            :src="productIcon"
            size="md"
            decorative
          />
          <span class="nb-entry-card__product">{{ productName }}</span>
        </slot>
      </div>

      <component
        :is="headingLevel"
        v-if="title"
        class="nb-entry-card__title type-heading-03"
      >
        {{ title }}
      </component>
      <p
        v-if="description || $slots.description"
        class="nb-entry-card__description"
      >
        <slot name="description">{{ description }}</slot>
      </p>

      <div v-if="$slots.default" class="nb-entry-card__body">
        <slot />
      </div>

      <div v-if="$slots.actions" class="nb-entry-card__actions">
        <slot name="actions" />
      </div>

      <div v-if="$slots.footer" class="nb-entry-card__footer">
        <slot name="footer" />
      </div>
    </NbPanel>
  </div>
</template>

<script setup lang="ts">
import NbAppIcon from './AppIcon.vue'
import NbPanel from './Panel.vue'
import type { IEntryCardProps } from './EntryCard.d'

/**
 * The card a product shows at its front door: signing in, choosing an
 * account, agreeing to connect an application, being told there is no access.
 * One question, the product named above it, the answer below it.
 */
withDefaults(defineProps<IEntryCardProps>(), {
  productName: undefined,
  productIcon: undefined,
  title: undefined,
  description: undefined,
  headingLevel: 'h1',
  page: false,
})
</script>

<style scoped lang="scss">
.nb-entry-card {
  display: flex;
  justify-content: center;

  // The whole page: the card sits a little below the top rather than dead
  // centre, so it does not jump when its content grows a line.
  &--page {
    min-height: 100dvh;
    align-items: flex-start;
    background: var(--nb-c-bg);
    padding: clamp(16px, 12vh, 128px) var(--nb-spacing-16) var(--nb-spacing-16);
  }

  &__card {
    width: 100%;
    max-width: 400px;
    padding: var(--nb-spacing-24);
    flex-shrink: 0;
    text-align: start;
  }

  &__lockup {
    display: flex;
    align-items: center;
    gap: var(--nb-spacing-8);
    margin-bottom: var(--nb-spacing-24);
  }

  &__product {
    font-family: var(--nb-type-heading-01-family);
    font-size: var(--nb-type-heading-01-size);
    font-weight: var(--nb-type-heading-01-weight);
    line-height: var(--nb-type-heading-01-line-height);
    letter-spacing: var(--nb-type-heading-01-letter-spacing);
    color: var(--nb-c-text);
  }

  &__title {
    margin: 0;
    color: var(--nb-c-text);
  }

  &__description {
    margin: var(--nb-spacing-4) 0 0;
    color: var(--nb-c-text-subtle);
    font-size: var(--nb-type-body-md-size);
    line-height: var(--nb-type-body-md-line-height);
    letter-spacing: var(--nb-type-body-md-letter-spacing);
  }

  &__body {
    margin-top: var(--nb-spacing-24);
  }

  &__actions {
    margin-top: var(--nb-spacing-24);
  }

  // A region away from the answer: who runs this door, a language picker.
  &__footer {
    margin-top: var(--nb-spacing-32);
    color: var(--nb-c-text-muted);
    font-size: var(--nb-type-body-sm-size);
    line-height: var(--nb-type-body-sm-line-height);
    letter-spacing: var(--nb-type-body-sm-letter-spacing);
  }
}
</style>
