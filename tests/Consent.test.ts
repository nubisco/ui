import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Consent from '../src/components/Consent.vue'

const base = {
  clientName: 'Claude',
  productName: 'OpenBridge',
  account: 'ada@example.test',
  permissions: ['See your devices', { label: 'Read the logs' }],
  returnHost: 'claude.example.test',
  revokeHint: 'You can disconnect it from Settings at any time.',
}

const control = {
  id: 'control',
  label: 'Also allow it to operate devices',
  helper: 'Switch, open and adjust anything.',
  warningTitle: 'This includes gates and locks',
  warning: 'It will be able to open them.',
}

function buttons(w: ReturnType<typeof mount>): string[] {
  return w.findAll('button').map((b) => b.text())
}

describe('NbConsent', () => {
  it('asks who may connect to what, as whom', () => {
    const w = mount(Consent, { props: base })
    expect(w.find('h1').text()).toBe('Connect Claude to OpenBridge?')
    expect(w.find('.nb-entry-card__description').text()).toBe(
      'Signed in as ada@example.test. Claude gets the access below, and nothing else.',
    )
    expect(w.find('.nb-consent__strong').text()).toBe('ada@example.test')
  })

  it('leaves the product out of the question when there is none', () => {
    const w = mount(Consent, {
      props: { ...base, productName: undefined, account: undefined },
    })
    expect(w.find('h1').text()).toBe('Connect Claude?')
    expect(w.find('.nb-entry-card__description').text()).toBe(
      'Claude gets the access below, and nothing else.',
    )
  })

  it('lists each permission on its own line', () => {
    const w = mount(Consent, { props: base })
    expect(w.find('.nb-contained-list__title').text()).toBe(
      'Claude will be able to',
    )
    const rows = w.findAll('.nb-contained-list-item')
    expect(rows.map((r) => r.text())).toEqual([
      'See your devices',
      'Read the logs',
    ])
  })

  it('says where the answer goes and how to undo it, without stray spaces', () => {
    const w = mount(Consent, { props: base })
    expect(w.find('.nb-consent__fine').text()).toBe(
      'You return to claude.example.test. You can disconnect it from Settings at any time.',
    )
  })

  it('starts an option unticked, and warns only once it is ticked', async () => {
    const w = mount(Consent, { props: { ...base, options: [control] } })
    const box = w.find('input[type="checkbox"]')
    expect((box.element as HTMLInputElement).checked).toBe(false)
    expect(w.find('.nb-consent__warning').exists()).toBe(false)

    await box.setValue(true)
    expect(w.emitted('update:selected')).toEqual([[['control']]])

    await w.setProps({ selected: ['control'] })
    expect(w.find('.nb-consent__warning').text()).toContain(
      'This includes gates and locks',
    )

    await w.find('input[type="checkbox"]').setValue(false)
    expect(w.emitted('update:selected')![1]).toEqual([[]])
  })

  it('answers with approve or deny, cancel first', async () => {
    const w = mount(Consent, { props: base })
    expect(buttons(w)).toEqual(['Cancel', 'Connect'])
    await w.findAll('button')[1].trigger('click')
    await w.findAll('button')[0].trigger('click')
    expect(w.emitted('approve')).toHaveLength(1)
    expect(w.emitted('deny')).toHaveLength(1)
  })

  it('takes no answer while busy', () => {
    const w = mount(Consent, { props: { ...base, busy: true } })
    for (const button of w.findAll('button')) {
      expect(button.attributes('disabled')).toBeDefined()
    }
  })

  it('asks a signed-out person to sign in, and shares nothing yet', async () => {
    const w = mount(Consent, { props: { ...base, state: 'signed-out' } })
    expect(w.find('h1').text()).toBe('Sign in to continue')
    expect(w.find('.nb-contained-list').exists()).toBe(false)
    expect(buttons(w)).toEqual(['Sign in'])
    await w.find('button').trigger('click')
    expect(w.emitted('sign-in')).toHaveLength(1)
  })

  it('explains a request that cannot continue, with no way to approve it', () => {
    const w = mount(Consent, {
      props: { ...base, state: 'invalid', reason: 'Unknown application.' },
    })
    expect(w.find('h1').text()).toBe('This request cannot continue')
    expect(w.text()).toContain('Unknown application.')
    expect(w.findAll('button')).toHaveLength(0)

    const fallback = mount(Consent, { props: { ...base, state: 'invalid' } })
    expect(fallback.text()).toContain('The connection request is not valid.')
  })

  it('shows nothing to answer while the request is being checked', () => {
    const w = mount(Consent, { props: { ...base, state: 'loading' } })
    expect(w.find('h1').text()).toBe('Checking the request')
    expect(w.findAll('button')).toHaveLength(0)
  })

  it('treats the application name as somebody else’s text', () => {
    // A right-to-left override, a line break and a zero-width space: the
    // tricks that reorder or hide what a person reads.
    const w = mount(Consent, {
      props: {
        ...base,
        clientName: 'Cla\u202Eude\n\u200B   Trusted',
      },
    })
    expect(w.find('h1').text()).toBe('Connect Cla ude Trusted to OpenBridge?')
    const isolated = w.find('.nb-entry-card__description bdi:not([class])')
    expect(isolated.text()).toBe('Cla ude Trusted')
  })

  it('caps a name too long to be a name', () => {
    const w = mount(Consent, {
      props: { ...base, clientName: 'x'.repeat(500) },
    })
    expect(w.find('.nb-contained-list__title').text()).toBe(
      `${'x'.repeat(80)}… will be able to`,
    )
  })

  it('never shortens the return host, whose end says whose it is', () => {
    const host = `claude.example.test.${'a'.repeat(120)}.attacker.example.test`
    const w = mount(Consent, { props: { ...base, returnHost: host } })
    const shown = w.find('.nb-consent__fine .nb-consent__strong').text()
    expect(shown).toBe(host)
    expect(shown.endsWith('.attacker.example.test')).toBe(true)
  })

  it('takes its own button labels', () => {
    const w = mount(Consent, {
      props: { ...base, connectLabel: 'Allow', cancelLabel: 'Refuse' },
    })
    expect(buttons(w)).toEqual(['Refuse', 'Allow'])
  })
})
