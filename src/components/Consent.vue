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
        <span v-if="part.strong" class="nb-consent__strong">{{
          part.text
        }}</span>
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
        :title="strings.consentAbleTo(clientName)"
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
          <span v-if="part.strong" class="nb-consent__strong">{{
            part.text
          }}</span>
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

const title = computed(() => {
  const s = strings.value
  if (props.state === 'loading') return s.consentLoading
  if (props.state === 'invalid') return s.consentInvalidTitle
  if (props.state === 'signed-out') return s.consentSignInTitle
  return s.consentTitle(props.clientName, props.productName ?? '')
})

interface IPart {
  text: string
  strong: boolean
}

/**
 * A catalogue string decides where a value sits in the sentence, so the value
 * is found in the finished sentence and set apart there, rather than the
 * sentence being assembled around it in English word order.
 */
function emphasise(sentence: string, value: string | undefined): IPart[] {
  if (!sentence) return []
  const at = value ? sentence.indexOf(value) : -1
  if (!value || at < 0) return [{ text: sentence, strong: false }]
  return [
    { text: sentence.slice(0, at), strong: false },
    { text: value, strong: true },
    { text: sentence.slice(at + value.length), strong: false },
  ].filter((part) => part.text !== '')
}

const descriptionParts = computed<IPart[]>(() => {
  const s = strings.value
  if (props.state === 'loading') return []
  if (props.state === 'invalid') return emphasise(s.consentInvalidBody, '')
  if (props.state === 'signed-out') {
    return emphasise(s.consentSignInBody(props.clientName), '')
  }
  return props.account
    ? emphasise(
        s.consentSignedInAs(props.account, props.clientName),
        props.account,
      )
    : emphasise(s.consentAccessOnly(props.clientName), '')
})

const finePrint = computed<IPart[]>(() => {
  const parts = props.returnHost
    ? emphasise(
        strings.value.consentReturnTo(props.returnHost),
        props.returnHost,
      )
    : []
  if (props.revokeHint) {
    parts.push({
      text: `${parts.length ? ' ' : ''}${props.revokeHint}`,
      strong: false,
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
  }

  &__wide {
    width: 100%;
  }
}
</style>
