import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AppIcon from '../src/components/AppIcon.vue'
import { appInitialsOf } from '../src/utils/initials.helper'

describe('appInitialsOf', () => {
  it('takes the first letter of the first two words', () => {
    expect(appInitialsOf('Nubisco Analytics Cloud')).toBe('NA')
    expect(appInitialsOf('  accord  ')).toBe('A')
  })

  it('keeps a whole grapheme', () => {
    expect(appInitialsOf('étude app')).toBe('ÉA')
  })

  it('is empty with nothing to go on', () => {
    expect(appInitialsOf(undefined)).toBe('')
    expect(appInitialsOf(null)).toBe('')
    expect(appInitialsOf('   ')).toBe('')
  })
})

describe('NbAppIcon', () => {
  it('shows the icon when there is one', () => {
    const w = mount(AppIcon, {
      props: { name: 'Acta', src: 'https://example.test/acta.png' },
    })
    const img = w.find('img')
    expect(img.attributes('src')).toBe('https://example.test/acta.png')
    expect(img.attributes('alt')).toBe('')
    expect(w.text()).toBe('')
  })

  it('shows initials without an icon, or with an empty one', () => {
    const w = mount(AppIcon, { props: { name: 'Nubisco Acta', src: null } })
    expect(w.find('img').exists()).toBe(false)
    expect(w.text()).toBe('NA')
    const empty = mount(AppIcon, { props: { name: 'Acta', src: '  ' } })
    expect(empty.find('img').exists()).toBe(false)
    expect(empty.text()).toBe('A')
  })

  it('falls back to initials when the icon fails, and retries a new one', async () => {
    const w = mount(AppIcon, {
      props: { name: 'Accord', src: 'https://example.test/old.png' },
    })
    await w.find('img').trigger('error')
    expect(w.find('img').exists()).toBe(false)
    expect(w.text()).toBe('A')

    await w.setProps({ src: 'https://example.test/new.png' })
    expect(w.find('img').attributes('src')).toBe('https://example.test/new.png')
  })

  it('names the app for assistive technology', () => {
    const w = mount(AppIcon, { props: { name: 'Acta' } })
    expect(w.attributes('role')).toBe('img')
    expect(w.attributes('aria-label')).toBe('Acta')
    expect(w.attributes('title')).toBe('Acta')
    expect(w.find('.nb-app-icon__initials').attributes('aria-hidden')).toBe(
      'true',
    )
  })

  it('stays silent when decorative', () => {
    const w = mount(AppIcon, { props: { name: 'Acta', decorative: true } })
    expect(w.attributes('aria-hidden')).toBe('true')
    expect(w.attributes('role')).toBeUndefined()
    expect(w.attributes('aria-label')).toBeUndefined()
    expect(w.attributes('title')).toBeUndefined()
  })

  it('applies the size', () => {
    expect(mount(AppIcon).classes()).toContain('nb-app-icon--md')
    expect(mount(AppIcon, { props: { size: 'sm' } }).classes()).toContain(
      'nb-app-icon--sm',
    )
  })

  it('takes a size in pixels, and scales the initials with it', () => {
    const w = mount(AppIcon, { props: { name: 'Acta', size: 18 } })
    expect(w.classes().some((c) => /^nb-app-icon--/.test(c))).toBe(false)
    const style = w.attributes('style')!
    expect(style).toContain('width: 18px')
    expect(style).toContain('height: 18px')
    expect(style).toMatch(/font-size: 7\.\d+px/)
  })

  it('takes its own colours', () => {
    const w = mount(AppIcon, {
      props: { name: 'Acta', background: 'var(--nb-c-chart-3)', color: '#000' },
    })
    const style = w.attributes('style')!
    expect(style).toContain('background: var(--nb-c-chart-3)')
    expect(style).toContain('color: rgb(0, 0, 0)')
  })
})
