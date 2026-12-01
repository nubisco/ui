<template>
  <Teleport to="body" :disabled="!teleportReady">
    <!--
      Tier 1: a newer version is deployed and this tab still works. It stays
      until the person refreshes and has no close button, but it blocks
      nothing, so someone halfway through an edit finishes first.
    -->
    <div
      v-if="state === 'available'"
      :class="['nb-app-update', `nb-app-update--${placement}`]"
    >
      <NbToast
        variant="info"
        :title="strings.appUpdateAvailable(product)"
        :message="strings.appUpdateAvailableHint"
        :cta="cta"
        :duration="0"
        :dismissible="false"
        role="status"
        aria-live="polite"
        status-label=""
      />
    </div>
  </Teleport>

  <!--
    Tier 2: the tab asked for code the deploy removed, so it cannot go on.
    No title prop and no header slot, which is what leaves the dialog without
    a close button, and neither Escape nor the scrim dismisses it: the only
    way forward is the refresh.
  -->
  <NbModal
    :open="state === 'broken'"
    size="sm"
    role="alertdialog"
    :labelled-by="headingId"
    :described-by="bodyId"
    :close-on-overlay="false"
    :close-on-escape="false"
  >
    <div class="nb-app-update__dialog">
      <h2 :id="headingId" class="nb-app-update__heading">
        {{ strings.appUpdateBrokenTitle(product) }}
      </h2>
      <p :id="bodyId" class="nb-app-update__body">
        {{ strings.appUpdateBrokenBody }}
      </p>
    </div>
    <template #footer>
      <NbButton variant="primary" @click="update.refresh()">
        {{ strings.appUpdateRefresh }}
      </NbButton>
    </template>
  </NbModal>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, useId } from 'vue'
import NbToast from './Toast.vue'
import NbModal from './Modal.vue'
import NbButton from './Button.vue'
import { useNbStrings } from '@/composables/useNbStrings.composable'
import { useTeleportReady } from '@/composables/useTeleportReady.composable'
import { useAppUpdate } from '@/composables/useAppUpdate.composable'
import type { IAppUpdateProps } from './AppUpdate.d'

const props = withDefaults(defineProps<IAppUpdateProps>(), {
  product: undefined,
  router: undefined,
  interval: undefined,
  placement: 'bottom-end',
})

const nbStrings = useNbStrings()
const strings = computed(() => nbStrings.value)
const teleportReady = useTeleportReady()
const update = useAppUpdate()
const state = update.state

const headingId = `nb-app-update-heading-${useId()}`
const bodyId = `nb-app-update-body-${useId()}`

const cta = computed(() => ({
  label: strings.value.appUpdateRefresh,
  action: () => update.refresh(),
}))

let stop: (() => void) | null = null
onMounted(() => {
  stop = update.start({ router: props.router, interval: props.interval })
})
onUnmounted(() => stop?.())
</script>

<style scoped lang="scss">
@use '../styles/variables/breakpoints' as bp;

/*
 * Its own layer rather than a slot in NbToaster: the notice must show in a
 * product that mounts no toaster, and it must never be pushed out of a full
 * stack by ordinary news. Bottom end, the toaster's corner, because the
 * fleet's rail keeps the account menu at bottom start. One step below the
 * toasts, so a passing toast covers the notice for a moment and the notice
 * never hides a toast.
 */
.nb-app-update {
  position: fixed;
  z-index: calc(var(--nb-zindex-toast) - 1);
  bottom: 0;
  padding: var(--nb-spacing-24);
  padding-bottom: max(var(--nb-spacing-24), env(safe-area-inset-bottom));
  max-width: 100vw;
  box-sizing: border-box;
  pointer-events: none;

  > * {
    pointer-events: auto;
  }

  &--bottom-start {
    inset-inline-start: 0;
  }

  &--bottom-end {
    inset-inline-end: 0;
  }

  @include bp.phone {
    inset-inline: 0;
    padding: var(--nb-spacing-12);
    padding-bottom: max(var(--nb-spacing-12), env(safe-area-inset-bottom));

    :deep(.nb-toast) {
      width: 100%;
      max-width: 100%;
    }
  }
}

.nb-app-update__heading {
  margin: 0 0 var(--nb-spacing-8);
  font-size: var(--nb-type-heading-01-size);
  font-weight: var(--nb-type-heading-01-weight);
  line-height: var(--nb-type-heading-01-line-height);
  color: var(--nb-c-text);
}

.nb-app-update__body {
  margin: 0;
  font-size: var(--nb-type-body-compact-size);
  line-height: var(--nb-type-body-compact-line-height);
  color: var(--nb-c-text-muted);
}
</style>
