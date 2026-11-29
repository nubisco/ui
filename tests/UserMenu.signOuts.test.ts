import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import UserMenu from '../src/components/UserMenu.vue'

/**
 * The wider sign-outs (this account everywhere, every account on this
 * browser). Opt-in through `signOutScopes`. What a product that does not opt
 * in sees is pinned separately, in UserMenu.default.test.ts.
 */

const i18n = createI18n({ legacy: false, locale: 'en', messages: { en: {} } })

let wrapper: ReturnType<typeof mount> | null = null

function reset() {
  wrapper?.unmount()
  wrapper = null
  // A closed panel waits for a transitionend that jsdom never fires.
  document.body.innerHTML = ''
}

afterEach(reset)

async function openWith(
  props: Record<string, unknown> = {},
  plugin = i18n,
): Promise<HTMLElement> {
  wrapper = mount(UserMenu, {
    props: { user: { email: 'jose@nubisco.io', name: 'José' }, ...props },
    global: { plugins: [plugin] },
    attachTo: document.body,
  })
  await wrapper.find('.nb-user-menu__avatar').trigger('click')
  return document.body.querySelector<HTMLElement>('.nb-user-menu__panel')!
}

function signOutLabels(panel: HTMLElement): string[] {
  return [...panel.querySelectorAll('.nb-user-menu__action--danger')].map(
    (el) => el.textContent!.trim(),
  )
}

describe('UserMenu wider sign-outs', () => {
  it('offers only "Sign out" when the product asks for nothing', async () => {
    const panel = await openWith()
    expect(signOutLabels(panel)).toEqual(['Sign out'])
    expect(panel.querySelector('[data-scope]')).toBeNull()
  })

  it('offers only "Sign out" for an empty list', async () => {
    const panel = await openWith({ signOutScopes: [] })
    expect(signOutLabels(panel)).toEqual(['Sign out'])
  })

  it('adds each scope asked for, under "Sign out"', async () => {
    expect(
      signOutLabels(await openWith({ signOutScopes: ['identity'] })),
    ).toEqual(['Sign out', 'Sign out of this account everywhere'])
    reset()
    expect(
      signOutLabels(await openWith({ signOutScopes: ['everyone'] })),
    ).toEqual(['Sign out', 'Sign out of all accounts'])
  })

  it('keeps one order whatever order the product gives', async () => {
    const panel = await openWith({ signOutScopes: ['everyone', 'identity'] })
    expect(signOutLabels(panel)).toEqual([
      'Sign out',
      'Sign out of this account everywhere',
      'Sign out of all accounts',
    ])
    // Menu items, like the rest of the panel, each with its own icon.
    const wider = [...panel.querySelectorAll('[data-scope]')]
    expect(wider.map((el) => el.getAttribute('role'))).toEqual([
      'menuitem',
      'menuitem',
    ])
    expect(
      wider.map((el) =>
        el.querySelector('.nb-icon')?.getAttribute('data-name'),
      ),
    ).toEqual(['globe', 'users-three'])
  })

  it('emits sign-out-scope with the scope and closes the panel', async () => {
    const panel = await openWith({ signOutScopes: ['identity', 'everyone'] })
    panel.querySelector<HTMLElement>('[data-scope="everyone"]')!.click()
    expect(wrapper!.emitted('sign-out-scope')).toEqual([['everyone']])
    expect(wrapper!.emitted('sign-out')).toBeUndefined()
    expect(wrapper!.emitted('close')).toBeTruthy()
    expect((wrapper!.vm as unknown as { open: boolean }).open).toBe(false)
  })

  it('leaves "Sign out" emitting sign-out with no payload', async () => {
    const panel = await openWith({ signOutScopes: ['identity'] })
    const [signOut] = panel.querySelectorAll<HTMLElement>(
      '.nb-user-menu__action--danger',
    )
    signOut.click()
    // Products bind `@sign-out="handleLogout"` by reference, so an argument
    // here would reach their function.
    expect(wrapper!.emitted('sign-out')).toEqual([[]])
    expect(wrapper!.emitted('sign-out-scope')).toBeUndefined()
  })

  it('ignores a scope it does not know', async () => {
    const panel = await openWith({ signOutScopes: ['product', 'identity'] })
    expect(signOutLabels(panel)).toEqual([
      'Sign out',
      'Sign out of this account everywhere',
    ])
  })

  it('speaks Portuguese built in, and takes the host catalog first', async () => {
    const pt = createI18n({ legacy: false, locale: 'pt', messages: { pt: {} } })
    expect(
      signOutLabels(
        await openWith({ signOutScopes: ['identity', 'everyone'] }, pt),
      ),
    ).toEqual([
      'Terminar sessão',
      'Terminar sessão desta conta em todo o lado',
      'Terminar sessão de todas as contas',
    ])
    reset()
    const de = createI18n({
      legacy: false,
      locale: 'de',
      messages: {
        de: {
          userMenu: {
            SIGN_OUT_IDENTITY: 'Dieses Konto überall abmelden',
            SIGN_OUT_EVERYONE: 'Alle Konten abmelden',
          },
        },
      },
    })
    expect(
      signOutLabels(
        await openWith({ signOutScopes: ['identity', 'everyone'] }, de),
      ).slice(1),
    ).toEqual(['Dieses Konto überall abmelden', 'Alle Konten abmelden'])
  })
})
