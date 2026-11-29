<template>
  <div
    ref="rootRef"
    class="nb-user-menu"
    :class="{
      'nb-user-menu--identity': showIdentity,
      'nb-user-menu--elevated': !!props.roleBadge,
    }"
  >
    <slot name="trigger" :open="open" :toggle="toggle">
      <!-- Expanded rail: a labelled row, so the account lines up with the
           labelled items above it instead of floating as a lone circle. The
           visible name is the accessible name; no aria-label overrides it. -->
      <button
        v-if="showIdentity"
        type="button"
        class="nb-user-menu__identity"
        :title="props.user.email"
        aria-haspopup="menu"
        :aria-expanded="open"
        :disabled="disabled"
        @click="toggle"
      >
        <span class="nb-user-menu__avatar" aria-hidden="true">
          <img
            v-if="showPicture"
            class="nb-user-menu__picture"
            :src="props.user.picture ?? undefined"
            alt=""
            @error="pictureFailed = true"
          />
          <template v-else>{{ initials(props.user) }}</template>
        </span>
        <span class="nb-user-menu__identity-text">
          <span class="nb-user-menu__identity-name">{{ displayName }}</span>
          <span v-if="secondaryLine" class="nb-user-menu__identity-email">{{
            secondaryLine
          }}</span>
          <span v-if="props.roleBadge" class="nb-user-menu__sr-only">
            ({{ props.roleBadge }})</span
          >
        </span>
      </button>
      <button
        v-else
        type="button"
        class="nb-user-menu__avatar"
        :title="props.user.email"
        :aria-label="
          props.roleBadge
            ? `${t('userMenu.ACCOUNT_MENU')} (${props.roleBadge})`
            : t('userMenu.ACCOUNT_MENU')
        "
        aria-haspopup="menu"
        :aria-expanded="open"
        :disabled="disabled"
        @click="toggle"
      >
        <img
          v-if="showPicture"
          class="nb-user-menu__picture"
          :src="props.user.picture ?? undefined"
          alt=""
          @error="pictureFailed = true"
        />
        <template v-else>{{ initials(props.user) }}</template>
      </button>
    </slot>

    <Teleport to="body" :disabled="!teleportReady">
      <Transition name="nb-user-menu-pop">
        <div
          v-if="open"
          ref="panelRef"
          class="nb-user-menu__panel"
          :style="panelStyle"
          role="menu"
        >
          <p class="nb-user-menu__label">{{ t('userMenu.SIGNED_IN_AS') }}</p>
          <p class="nb-user-menu__email">{{ props.user.email }}</p>
          <p v-if="props.roleBadge" class="nb-user-menu__role">
            <NbIcon name="shield-star" size="sm" />
            {{ props.roleBadge }}
          </p>

          <template v-if="showAccountActions">
            <div class="nb-user-menu__divider" role="separator" />

            <template v-if="props.accounts && props.accounts.length">
              <!-- The remove control is a sibling of the account's button,
                   not an icon inside it: a button cannot hold another
                   control, and the clickable icon it used to be was out of
                   reach of the keyboard and had no name. -->
              <div
                v-for="account in props.accounts"
                :key="account.id"
                class="nb-user-menu__account-row"
                role="none"
              >
                <button
                  type="button"
                  role="menuitem"
                  class="nb-user-menu__account"
                  :class="{
                    'nb-user-menu__account--current': account.current,
                  }"
                  :disabled="account.current"
                  @click="onSwitch(account)"
                >
                  <span class="nb-user-menu__account-main">
                    <span class="nb-user-menu__account-email">{{
                      account.email
                    }}</span>
                    <span
                      v-if="account.name"
                      class="nb-user-menu__account-name"
                      >{{ account.name }}</span
                    >
                  </span>
                  <NbIcon
                    v-if="account.current"
                    name="check"
                    size="sm"
                    class="nb-user-menu__check"
                  />
                </button>
                <NbButton
                  v-if="!account.current && account.removable !== false"
                  class="nb-user-menu__remove"
                  role="menuitem"
                  variant="ghost"
                  size="sm"
                  icon="x"
                  :label="t('userMenu.REMOVE_ACCOUNT')"
                  tooltip-position="left"
                  @click.stop="onRemove(account)"
                />
              </div>
            </template>
            <button
              v-else-if="props.accountsUnknown"
              type="button"
              role="menuitem"
              class="nb-user-menu__action"
              @click="onSwitchAccount"
            >
              <NbIcon name="users" size="sm" />
              {{ t('userMenu.SWITCH_ACCOUNT') }}
            </button>

            <button
              type="button"
              role="menuitem"
              class="nb-user-menu__action"
              @click="onAddAccount"
            >
              <NbIcon name="plus" size="sm" />
              {{ t('userMenu.USE_ANOTHER_ACCOUNT') }}
            </button>
          </template>

          <!-- Appearance is a personal setting, so it lives here in every
               product. Built in, so no product hand-rolls its own block. -->
          <template v-if="props.showTheme">
            <div class="nb-user-menu__divider" role="separator" />
            <div
              class="nb-user-menu__appearance"
              role="group"
              :aria-labelledby="appearanceId"
            >
              <p :id="appearanceId" class="nb-user-menu__appearance-title">
                {{ t('userMenu.APPEARANCE') }}
              </p>
              <NbRadio
                :name="appearanceId"
                :options="themeOptions"
                :model-value="themeController.theme.value"
                @update:model-value="
                  (value: unknown) => themeController.setTheme(value as TTheme)
                "
              />
            </div>
          </template>

          <template v-if="$slots.default">
            <div class="nb-user-menu__divider" role="separator" />
            <slot :close="close" />
          </template>

          <div class="nb-user-menu__divider" role="separator" />

          <button
            v-if="showProfile"
            type="button"
            role="menuitem"
            class="nb-user-menu__action"
            @click="onProfile"
          >
            <NbIcon name="user" size="sm" />
            {{ t('userMenu.PROFILE') }}
          </button>
          <button
            type="button"
            role="menuitem"
            class="nb-user-menu__action nb-user-menu__action--danger"
            @click="onSignOut"
          >
            <NbIcon name="sign-out" size="sm" />
            {{ t('userMenu.SIGN_OUT') }}
          </button>
          <button
            v-for="scope in widerSignOuts"
            :key="scope"
            type="button"
            role="menuitem"
            class="nb-user-menu__action nb-user-menu__action--danger"
            :data-scope="scope"
            @click="onSignOutScope(scope)"
          >
            <NbIcon
              :name="scope === 'identity' ? 'globe' : 'users-three'"
              size="sm"
              :style="KEEP_ICON_WIDTH"
            />
            {{ t(SIGN_OUT_KEYS[scope]) }}
          </button>

          <template v-if="props.brand !== 'none'">
            <div class="nb-user-menu__divider" role="separator" />
            <slot name="brand">
              <p class="nb-user-menu__brand">
                <template v-for="(part, i) in brandParts" :key="i">
                  <NbNubiscoMark
                    v-if="part.mark"
                    :size="13"
                    class="nb-user-menu__mark"
                  />
                  <span v-if="part.name" class="nb-user-menu__brand-name">{{
                    part.text
                  }}</span>
                  <span v-else>{{ part.text }}</span>
                </template>
              </p>
            </slot>
          </template>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { useTeleportReady } from '@/composables/useTeleportReady.composable'
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  useId,
  type Ref,
} from 'vue'
import { usePhoneLayout } from '@/composables/usePhoneLayout.composable'
import { useI18n } from 'vue-i18n'
import NbIcon from './Icon.vue'
import NbButton from './Button.vue'
import NbNubiscoMark from './NubiscoMark.vue'
import NbRadio from './Radio.vue'
import { useTheme, type TTheme } from '@/composables/useTheme.composable'
import type {
  IUserMenuAccount,
  IUserMenuProps,
  TUserMenuSignOutScope,
} from './UserMenu.d'
import { initialsOf } from '@/utils/initials.helper'

// Resolution order per string: the host app's global catalog under
// `userMenu.*` for the active locale, else the built-in default for the
// active language, else built-in English. This keeps the menu correct in any
// host while letting products override or add locales without touching the
// library.
const teleportReady = useTeleportReady()

const BUILT_IN: Record<string, Record<string, string>> = {
  en: {
    ACCOUNT_MENU: 'Account menu',
    SIGNED_IN_AS: 'Signed in as',
    SWITCH_ACCOUNT: 'Switch account',
    USE_ANOTHER_ACCOUNT: 'Use another account',
    REMOVE_ACCOUNT: 'Sign this account out of this browser',
    PROFILE: 'Profile',
    SIGN_OUT: 'Sign out',
    SIGN_OUT_IDENTITY: 'Sign out of this account everywhere',
    SIGN_OUT_EVERYONE: 'Sign out of all accounts',
    APPEARANCE: 'Appearance',
    THEME_LIGHT: 'Light',
    THEME_DARK: 'Dark',
    THEME_SYSTEM: 'Match my system',
    poweredBy: 'Accord by Nubisco',
  },
  pt: {
    ACCOUNT_MENU: 'Menu de conta',
    SIGNED_IN_AS: 'Sessão iniciada como',
    SWITCH_ACCOUNT: 'Mudar de conta',
    USE_ANOTHER_ACCOUNT: 'Usar outra conta',
    REMOVE_ACCOUNT: 'Terminar a sessão desta conta neste browser',
    PROFILE: 'Perfil',
    SIGN_OUT: 'Terminar sessão',
    SIGN_OUT_IDENTITY: 'Terminar sessão desta conta em todo o lado',
    SIGN_OUT_EVERYONE: 'Terminar sessão de todas as contas',
    APPEARANCE: 'Aspeto',
    THEME_LIGHT: 'Claro',
    THEME_DARK: 'Escuro',
    THEME_SYSTEM: 'Seguir o sistema',
    poweredBy: 'Accord da Nubisco',
  },
}

interface II18nLike {
  t: (key: string) => string
  te: (key: string) => boolean
  locale: { value: string }
}

/**
 * The product's vue-i18n, when it installed one. A product without vue-i18n still gets a
 * working menu in the built-in strings, the way NbSidebarHeaderToggle already does, rather
 * than a setup error that leaves the rail with no account menu at all.
 */
function tryI18n(): II18nLike | null {
  try {
    return useI18n({ useScope: 'global' }) as unknown as II18nLike
  } catch {
    return null
  }
}
const i18n = tryI18n()

function t(fullKey: string): string {
  if (i18n?.te(fullKey)) return i18n.t(fullKey)
  const key = fullKey.slice('userMenu.'.length)
  const lang = String(i18n?.locale.value ?? 'en')
    .toLowerCase()
    .split('-')[0]
  return BUILT_IN[lang]?.[key] ?? BUILT_IN.en[key] ?? fullKey
}

const themeController = useTheme()
const themeOptions = computed(() => [
  { label: t('userMenu.THEME_LIGHT'), value: 'light' },
  { label: t('userMenu.THEME_DARK'), value: 'dark' },
  { label: t('userMenu.THEME_SYSTEM'), value: 'system' },
])
const appearanceId = `nb-user-menu-appearance-${useId()}`

const props = withDefaults(defineProps<IUserMenuProps>(), {
  accounts: undefined,
  accountsUnknown: false,
  showAccountActions: true,
  showProfile: true,
  // The vendor mark renders BY DEFAULT, and that is the wrong default: a
  // consuming product should not have to opt out of showing someone else's
  // brand inside its own account menu. It stays 'footer' here only because
  // flipping it would silently remove the footer from every product already
  // shipping one, which is a breaking change. Two escapes exist today and
  // are documented under "White-labelling" in docs/components/user-menu:
  // brand="none" removes the footer, and the #brand slot replaces it with
  // the product's own line. Flip this default to 'none' in the next major.
  brand: 'footer',
  placement: 'right-end',
  trigger: 'avatar',
  showTheme: false,
  roleBadge: undefined,
  signOutScopes: undefined,
  disabled: false,
})

// The wider sign-outs sit under "Sign out", which stays first because it is
// the one people mean. Only the scopes the product asked for render, so a
// product that sets none gets exactly the menu it had (the template carries no
// comment for them either: dev builds keep template comments, and the pinned
// render in UserMenu.default.test.ts would see one). One fixed order whatever
// order the product gave, so the menu reads the same everywhere: narrowest
// first.
const SIGN_OUT_ORDER: TUserMenuSignOutScope[] = ['identity', 'everyone']
const SIGN_OUT_KEYS: Record<TUserMenuSignOutScope, string> = {
  identity: 'userMenu.SIGN_OUT_IDENTITY',
  everyone: 'userMenu.SIGN_OUT_EVERYONE',
}
// A long label wraps on a narrow panel, and a wrapping row shrank its icon,
// which pulled the label out of line with the rows above it. Set inline, on
// these rows only, so the stylesheet every product already loads is unchanged.
const KEEP_ICON_WIDTH = { flex: 'none' }
const widerSignOuts = computed(() =>
  SIGN_OUT_ORDER.filter((scope) => props.signOutScopes?.includes(scope)),
)

// The rail's variant, as NbShell provides it. Absent outside a shell, where an
// identity trigger has no rail to follow and shows the row.
const railVariant = inject<Ref<'compact' | 'verbose'> | null>(
  'nb-shell-sidebar-variant',
  null,
)
const showIdentity = computed(
  () =>
    props.trigger === 'identity' &&
    (railVariant?.value ?? 'verbose') === 'verbose',
)
const displayName = computed(() => props.user.name?.trim() || props.user.email)
// The email as a second line only when a name took the first; otherwise the
// email is already the first line.
// A name that merely repeats the email (common for accounts that never set
// one) is treated as no name, so the email is not printed twice.
const secondaryLine = computed(() => {
  const name = props.user.name?.trim()
  if (!name) return ''
  return name.toLowerCase() === props.user.email.trim().toLowerCase()
    ? ''
    : props.user.email
})

// An avatar URL can stop resolving (the platform 404s a replaced avatar's old
// URL), so a failed load falls back to initials, and a new URL gets a fresh try.
const pictureFailed = ref(false)
watch(
  () => props.user.picture,
  () => {
    pictureFailed.value = false
  },
)
const showPicture = computed(() => !!props.user.picture && !pictureFailed.value)

// The session is held by Accord, the product, and Accord is made by Nubisco,
// the company. Both are names and stay untranslated inside the localised
// sentence, so the emphasis is found rather than hardcoded per locale. The
// Nubisco mark sits beside the word Nubisco and nowhere else: it is the
// company's mark, so placed first it would read as Accord's logo. A
// translation that drops both names renders wholly emphasised (the
// higher-contrast half of the pair), led by the mark.
const BRAND_NAMES = /(Accord|Nubisco)/

interface IBrandPart {
  text: string
  name: boolean
  mark: boolean
}

const brandParts = computed<IBrandPart[]>(() => {
  const line = t('userMenu.poweredBy')
  if (!BRAND_NAMES.test(line)) return [{ text: line, name: true, mark: true }]
  let marked = false
  return line
    .split(BRAND_NAMES)
    .filter((text) => text !== '')
    .map((text) => {
      const name = text === 'Accord' || text === 'Nubisco'
      const mark = text === 'Nubisco' && !marked
      if (mark) marked = true
      // Spaces kept: the flex gap draws them, and textContent (what a screen
      // reader reads) still says "Accord by Nubisco", not "AccordbyNubisco".
      return { text, name, mark }
    })
})

const emit = defineEmits<{
  /** An inline account row was chosen. */
  switch: [account: IUserMenuAccount]
  /** The x on an inline account row was clicked. Does not close the menu. */
  remove: [account: IUserMenuAccount]
  /** "Switch account" (accounts unknown) was chosen. */
  'switch-account': []
  /** "Use another account" was chosen. */
  'add-account': []
  profile: []
  'sign-out': []
  /** A wider sign-out was chosen. Only offered for `signOutScopes`. */
  'sign-out-scope': [scope: TUserMenuSignOutScope]
  open: []
  close: []
}>()

const rootRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const open = ref(false)
const panelStyle = ref<Record<string, string>>({})

function initials(entity: { email: string; name?: string | null }): string {
  return initialsOf(entity)
}

const { phone } = usePhoneLayout()

// The panel's CSS width, for the frame before it has rendered and can be
// measured.
const PANEL_WIDTH_PX = 260
const EDGE_PX = 8

// Shells commonly clip their sidebars (overflow: hidden), so the panel is
// teleported and fixed-positioned from the trigger's viewport rect on open.
function positionPanel() {
  const rect = rootRef.value?.getBoundingClientRect()
  if (!rect) return
  if (phone.value) {
    // On a phone the rail is a drawer as wide as most of the screen, so
    // `right-end` opened the panel past the right edge, out of reach. It opens
    // above the trigger instead, held 8px inside both edges.
    const width = panelRef.value?.offsetWidth || PANEL_WIDTH_PX
    const max = Math.max(EDGE_PX, window.innerWidth - width - EDGE_PX)
    panelStyle.value = {
      left: `${Math.round(Math.min(Math.max(rect.left, EDGE_PX), max))}px`,
      bottom: `${Math.round(window.innerHeight - rect.top + 8)}px`,
    }
    return
  }
  if (props.placement === 'top-start') {
    panelStyle.value = {
      left: `${Math.round(rect.left)}px`,
      bottom: `${Math.round(window.innerHeight - rect.top + 8)}px`,
    }
  } else {
    panelStyle.value = {
      left: `${Math.round(rect.right + 12)}px`,
      bottom: `${Math.round(window.innerHeight - rect.bottom)}px`,
    }
  }
}

function toggle() {
  if (props.disabled) return
  if (open.value) {
    close()
  } else {
    positionPanel()
    open.value = true
    emit('open')
    // The first pass used the stylesheet's width. Once the panel is on screen
    // its real width is known, so a phone places it again with that.
    if (phone.value) void nextTick(positionPanel)
  }
}

function close() {
  if (!open.value) return
  open.value = false
  emit('close')
}

function onSwitch(account: IUserMenuAccount) {
  if (account.current) return
  close()
  emit('switch', account)
}

function onRemove(account: IUserMenuAccount) {
  emit('remove', account)
}

function onSwitchAccount() {
  close()
  emit('switch-account')
}

function onAddAccount() {
  close()
  emit('add-account')
}

function onProfile() {
  close()
  emit('profile')
}

function onSignOut() {
  close()
  emit('sign-out')
}

function onSignOutScope(scope: TUserMenuSignOutScope) {
  close()
  emit('sign-out-scope', scope)
}

function onDocumentClick(event: MouseEvent) {
  if (!open.value) return
  const target = event.target as Node
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target)) {
    return
  }
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})

defineExpose({ open, toggle, close })
</script>

<style lang="scss">
@use '../styles/logic/motion' as motion;
@use '../styles/logic/radius' as radius;
@use '../styles/logic/focus' as focus;
@use '../styles/variables/breakpoints' as bp;

.nb-user-menu {
  position: relative;
  display: flex;
}

.nb-user-menu--identity {
  width: 100%;
}

// Scoped under the root class on purpose. The collapsed-rail avatar is a
// <button>, and the global reset's `button, [type='button']` rule sets a
// transparent background at the same specificity as a lone class. Whichever
// stylesheet the consumer's bundler emitted last won, which left the avatar
// unfilled (and its initials unreadable in dark mode) in some apps.
.nb-user-menu .nb-user-menu__avatar {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid var(--nb-c-layer-border-3);
  background: var(--nb-c-primary, #6b46c1);
  // The readable foreground paired with primary, not a literal white: a theme
  // with a light primary (Prelo's dark mode is #9f9398) left white initials at
  // under 3:1. For the default purple this resolves to white, unchanged.
  color: var(--nb-c-primary-a11y, #fff);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--nb-type-body-sm-size);
  font-weight: var(--nb-font-weight-semibold, 600);
  letter-spacing: var(--nb-type-body-sm-letter-spacing);
  cursor: pointer;
  padding: 0;

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }

  // It had none. The inner band is the rail's colour, which is what sits
  // around the avatar.
  &:focus-visible {
    @include focus.ring(var(--nb-shell-sidebar-bg, var(--nb-c-surface)));
  }
}

.nb-user-menu__picture {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

// Matches NbSidebarMenuItem's row: same gap, vertical padding, colours, hover
// and radius, so the account row reads as part of the same list.
.nb-user-menu__identity {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  width: 100%;
  box-sizing: border-box;
  // The avatar is 28px where a nav icon is 16px. Starting 6px earlier than a nav
  // row's 0.75rem puts the avatar's centre on the icons' centre line, which is
  // the misalignment this row exists to fix.
  padding: 0.45rem 0.75rem 0.45rem calc(0.75rem - 6px);
  @include radius.standalone(control-sm);
  border: none;
  background: none;
  color: var(--nb-shell-sidebar-link-hover-color, #fff);
  text-align: left;
  font: inherit;
  // The nav rows' size. `font: inherit` alone picks up the shell's 16px, which
  // made the account label visibly larger than the items above it.
  font-size: var(--nb-type-body-compact-size);
  cursor: pointer;
  transition: background var(--nb-motion-quick) ease;

  &:hover:not(:disabled) {
    background: var(
      --nb-shell-sidebar-link-hover-bg,
      rgba(255, 255, 255, 0.08)
    );
  }

  &:focus-visible {
    @include focus.ring(var(--nb-shell-sidebar-bg, var(--nb-c-surface)));
  }

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
}

.nb-user-menu__identity-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
}

.nb-user-menu__identity-name,
.nb-user-menu__identity-email {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nb-user-menu__identity-name {
  font-weight: 600;
}

.nb-user-menu__identity-email {
  font-size: var(--nb-type-body-sm-size);
  letter-spacing: var(--nb-type-body-sm-letter-spacing);
  color: var(--nb-shell-sidebar-link-color);
}

.nb-user-menu__panel {
  position: fixed;
  width: 260px;

  background: var(--nb-c-layer-3);
  border: 1px solid var(--nb-c-layer-border-3);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
  @include radius.surface(popover);
  padding: 4px;
  z-index: var(--nb-zindex-menu);

  // A phone: never wider than the screen less its two 8px margins, and above
  // the navigation drawer it is opened from (the shell puts that at 300).
  @include bp.phone {
    max-width: calc(100vw - 16px);
    z-index: var(--nb-zindex-modal-dropdown);
  }
}

// Arrives from its trigger (enter curve, quick) and fades away (exit curve,
// micro): a popover that slides back out is a popover the eye follows away
// from the thing the person is about to do next.
@include motion.popover(nb-user-menu-pop, translateX(-4px));

.nb-user-menu__label {
  margin: 0.15rem 1rem 0;
  font-size: var(--nb-type-overline-size);
  font-weight: var(--nb-type-overline-weight);
  text-transform: var(--nb-type-overline-text-transform);
  letter-spacing: var(--nb-type-overline-letter-spacing);
  color: var(--nb-c-text-subtle);
}

.nb-user-menu__email {
  margin: 0.1rem 1rem 0.35rem;
  font-size: var(--nb-type-heading-compact-size);
  font-weight: 600;
  color: var(--nb-c-text);
  overflow: hidden;
  text-overflow: ellipsis;
}

// Elevated powers: a ring in the warning colour around the avatar, with a gap
// in the rail's own colour so it reads as a ring, not a thicker border.
.nb-user-menu--elevated .nb-user-menu__avatar {
  box-shadow:
    0 0 0 2px var(--nb-shell-sidebar-bg, var(--nb-c-layer-1, #fff)),
    0 0 0 4px var(--nb-c-warning, #f59e0b);
}

.nb-user-menu__role {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  margin: 0 1rem 0.35rem;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  font-size: var(--nb-type-body-sm-size);
  font-weight: 600;
  color: var(--nb-c-text);
  background: color-mix(in srgb, var(--nb-c-warning, #f59e0b) 16%, transparent);

  :deep(svg) {
    color: var(--nb-c-warning, #f59e0b);
  }
}

.nb-user-menu__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.nb-user-menu__appearance {
  padding: 0.25rem 1rem 0.35rem;
}

.nb-user-menu__appearance-title {
  margin: 0 0 0.4rem;
  font-size: var(--nb-type-overline-size);
  font-weight: var(--nb-type-overline-weight);
  text-transform: var(--nb-type-overline-text-transform);
  letter-spacing: var(--nb-type-overline-letter-spacing);
  color: var(--nb-c-text-subtle);
}

.nb-user-menu__divider {
  height: 1px;
  background: var(--nb-c-layer-border-3);
  margin: 0.35rem 0;
}

.nb-user-menu__account,
.nb-user-menu__action {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  border: 0;
  background: none;
  padding: 0.45rem 0.75rem;
  font-size: var(--nb-type-body-compact-size);
  // 4px of padding plus the container's 1px border.
  @include radius.inset(5px);
  font-family: inherit;
  color: var(--nb-c-text);
  cursor: pointer;
  text-align: left;

  &:hover {
    background: var(--nb-c-layer-hover-3, rgba(0, 0, 0, 0.05));
  }

  // None of the menu's rows drew a ring, so a keyboard user tabbing
  // through the panel could not see where they were.
  &:focus-visible {
    @include focus.ring(var(--nb-c-layer-3));
  }
}

// An account and its remove control, on one line.
.nb-user-menu__account-row {
  display: flex;
  align-items: center;
  gap: calc(var(--nb-base-unit) * 0.5);

  .nb-user-menu__account {
    flex: 1 1 auto;
    min-width: 0;
  }
}

.nb-user-menu__account--current {
  cursor: default;

  &:hover {
    background: none;
  }
}

.nb-user-menu__account-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.nb-user-menu__account-email {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}

.nb-user-menu__account-name {
  font-size: var(--nb-type-body-sm-size);
  color: var(--nb-c-text-subtle);
}

.nb-user-menu__check {
  color: var(--nb-c-success, #16a34a);
}

.nb-user-menu__panel .nb-user-menu__remove {
  flex: none;
}

.nb-user-menu__brand {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0;
  padding: 0.3rem 1rem 0.15rem;
  font-size: var(--nb-type-body-sm-size);
  line-height: var(--nb-type-body-sm-line-height);
  color: var(--nb-c-text-muted);
  user-select: none;
}

.nb-user-menu__mark {
  width: 13px;
  height: 13px;
  flex: none;
  display: block;
}

.nb-user-menu__brand-name {
  font-weight: 600;
  color: var(--nb-c-text);
}

.nb-user-menu__action--danger {
  color: var(--nb-c-danger, #b91c1c);

  &:hover {
    background: rgba(239, 68, 68, 0.08);
  }
}
</style>
