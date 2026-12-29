<template>
  <NbEntryCard
    class="nb-consent"
    :product-name="productName"
    :product-icon="productIcon"
    :title="title"
    :page="page"
  >
    <template v-if="$slots.lockup" #lockup><slot name="lockup" /></template>

    <template v-if="descriptionParts.length" #description>
      <template v-for="(part, index) in descriptionParts" :key="index">
        <bdi v-if="part.kind === 'client'">{{ part.text }}</bdi>
        <bdi v-else-if="part.kind === 'strong'" class="nb-consent__strong">{{
          part.text
        }}</bdi>
        <template v-else>{{ part.text }}</template>
      </template>
    </template>

    <NbSpinner v-if="state === 'loading'" size="sm" />

    <NbBanner
      v-else-if="state === 'invalid'"
      status="error"
      variant="inline"
      :title="reason || strings.consentInvalidReason"
    />

    <template v-else-if="state === 'consent'">
      <NbContainedList
        v-if="permissionRows.length"
        :title="strings.consentAbleTo(client)"
        size="md"
        wrap
      >
        <NbContainedListItem
          v-for="(permission, index) in permissionRows"
          :key="index"
          :title="permission.label"
        >
          <template v-if="permission.icon" #leading>
            <NbIcon :name="permission.icon" size="sm" aria-hidden="true" />
          </template>
        </NbContainedListItem>
      </NbContainedList>

      <div
        v-for="option in options"
        :key="option.id"
        class="nb-consent__option"
      >
        <NbCheckbox
          :id="`${uid}-${option.id}`"
          :model-value="isSelected(option.id)"
          :label="option.label"
          :helper="option.helper"
          :disabled="busy"
          @update:model-value="toggle(option.id, $event)"
        />
        <NbBanner
          v-if="
            isSelected(option.id) && (option.warningTitle || option.warning)
          "
          class="nb-consent__warning"
          status="warning"
          variant="inline"
          :title="option.warningTitle"
        >
          {{ option.warning }}
        </NbBanner>
      </div>

      <div v-if="$slots.default" class="nb-consent__extra"><slot /></div>

      <p v-if="finePrint.length" class="nb-consent__fine">
        <template v-for="(part, index) in finePrint" :key="index">
          <bdi v-if="part.kind === 'strong'" class="nb-consent__strong">{{
            part.text
          }}</bdi>
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
    </template>

    <template v-if="state === 'consent'" #actions>
      <NbButtonSet fluid size="lg">
        <NbButton variant="secondary" :disabled="busy" @click="emit('deny')">
          {{ cancelLabel ?? strings.consentCancel }}
        </NbButton>
        <NbButton variant="primary" :disabled="busy" @click="emit('approve')">
          {{ connectLabel ?? strings.consentConnect }}
        </NbButton>
      </NbButtonSet>
    </template>
    <template v-else-if="state === 'signed-out'" #actions>
      <NbButton
        class="nb-consent__wide"
        variant="primary"
        size="lg"
        @click="emit('sign-in')"
      >
        {{ strings.consentSignIn }}
      </NbButton>
    </template>

    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </NbEntryCard>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'
import NbBanner from './Banner.vue'
import NbButton from './Button.vue'
import NbButtonSet from './ButtonSet.vue'
import NbCheckbox from './Checkbox.vue'
import NbContainedList from './ContainedList.vue'
import NbContainedListItem from './ContainedListItem.vue'
import NbEntryCard from './EntryCard.vue'
import NbIcon from './Icon.vue'
import NbSpinner from './Spinner.vue'
import { useNbStrings } from '@/composables/useNbStrings.composable'
import type { IConsentPermission, IConsentProps } from './Consent.d'

/**
 * The screen that asks a person whether an application may connect to their
 * account: who is asking, as whom, for what, and where the answer goes. The
 * product owns the request and the decision. This owns how it is asked.
 */
const props = withDefaults(defineProps<IConsentProps>(), {
  state: 'consent',
  productName: undefined,
  productIcon: undefined,
  account: undefined,
  permissions: () => [],
  options: () => [],
  selected: () => [],
  returnHost: undefined,
  revokeHint: undefined,
  reason: undefined,
  page: false,
  connectLabel: undefined,
  cancelLabel: undefined,
  busy: false,
})

const emit = defineEmits<{
  /** The person agreed. `selected` holds the options they ticked. */
  approve: []
  /** The person refused. */
  deny: []
  /** A signed-out person asked to sign in. */
  'sign-in': []
  'update:selected': [ids: string[]]
}>()

const strings = useNbStrings()
const uid = useId()

/**
 * The application's name is whatever it registered itself as, so it is
 * somebody else's text inside our sentences. Control and format characters
 * (which include the bidirectional overrides that can reorder what is read)
 * are dropped, whitespace is collapsed and the length is capped, so a name
 * cannot rewrite the question it appears in. The account gets the same
 * treatment.
 *
 * The return host is cleaned but never shortened: the end of a host is the
 * part that says whose it is, so a cut-off one could show a trusted-looking
 * start and hide the real domain. It wraps instead.
 */
const NAME_LIMIT = 80
function plain(
  value: string | undefined | null,
  limit: number = NAME_LIMIT,
): string {
  const cleaned = (value ?? '')
    .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const chars = Array.from(cleaned)
  return chars.length > limit ? `${chars.slice(0, limit).join('')}…` : cleaned
}

const client = computed(() => plain(props.clientName))
const signedInAs = computed(() => plain(props.account))
const returnTo = computed(() => plain(props.returnHost, Infinity))

const title = computed(() => {
  const s = strings.value
  if (props.state === 'loading') return s.consentLoading
  if (props.state === 'invalid') return s.consentInvalidTitle
  if (props.state === 'signed-out') return s.consentSignInTitle
  return s.consentTitle(client.value, plain(props.productName))
})

type TPartKind = 'text' | 'client' | 'strong'
interface IPart {
  text: string
  kind: TPartKind
}

/**
 * A catalogue string decides where a value sits in the sentence, so each
 * value is found in the finished sentence and set apart there, rather than
 * the sentence being assembled around it in English word order. A value set
 * apart is its own element, isolated from the direction of the text around it.
 */
function mark(
  sentence: string,
  values: Array<{ value: string; kind: TPartKind }>,
): IPart[] {
  let parts: IPart[] = sentence ? [{ text: sentence, kind: 'text' }] : []
  for (const { value, kind } of values) {
    if (!value) continue
    parts = parts.flatMap((part) => {
      const at = part.kind === 'text' ? part.text.indexOf(value) : -1
      if (at < 0) return [part]
      return [
        { text: part.text.slice(0, at), kind: 'text' as const },
        { text: value, kind },
        { text: part.text.slice(at + value.length), kind: 'text' as const },
      ].filter((piece) => piece.text !== '')
    })
  }
  return parts
}

const descriptionParts = computed<IPart[]>(() => {
  const s = strings.value
  const asClient = { value: client.value, kind: 'client' as const }
  if (props.state === 'loading') return []
  if (props.state === 'invalid') return mark(s.consentInvalidBody, [])
  if (props.state === 'signed-out') {
    return mark(s.consentSignInBody(client.value), [asClient])
  }
  return signedInAs.value
    ? mark(s.consentSignedInAs(signedInAs.value, client.value), [
        { value: signedInAs.value, kind: 'strong' },
        asClient,
      ])
    : mark(s.consentAccessOnly(client.value), [asClient])
})

const finePrint = computed<IPart[]>(() => {
  const parts = returnTo.value
    ? mark(strings.value.consentReturnTo(returnTo.value), [
        { value: returnTo.value, kind: 'strong' },
      ])
    : []
  if (props.revokeHint) {
    parts.push({
      text: `${parts.length ? ' ' : ''}${props.revokeHint}`,
      kind: 'text',
    })
  }
  return parts
})

const permissionRows = computed<IConsentPermission[]>(() =>
  props.permissions.map((permission) =>
    typeof permission === 'string' ? { label: permission } : permission,
  ),
)

function isSelected(id: string): boolean {
  return props.selected.includes(id)
}

function toggle(id: string, on: boolean): void {
  const rest = props.selected.filter((selected) => selected !== id)
  emit('update:selected', on ? [...rest, id] : rest)
}
</script>

<style scoped lang="scss">
.nb-consent {
  &__strong {
    color: var(--nb-c-text);
  }

  &__option {
    margin-top: var(--nb-spacing-24);

    & + & {
      margin-top: var(--nb-spacing-16);
    }
  }

  &__warning {
    margin-top: var(--nb-spacing-12);
  }

  &__extra {
    margin-top: var(--nb-spacing-24);
  }

  &__fine {
    margin: var(--nb-spacing-24) 0 0;
    color: var(--nb-c-text-muted);
    font-size: var(--nb-type-body-sm-size);
    line-height: var(--nb-type-body-sm-line-height);
    letter-spacing: var(--nb-type-body-sm-letter-spacing);
    // A long return host wraps in full rather than running out of the card.
    overflow-wrap: anywhere;
  }

  &__wide {
    width: 100%;
  }
}
</style>
