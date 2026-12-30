import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import EntryCard from '../src/components/EntryCard.vue'

describe('NbEntryCard', () => {
  it('names the product above the question', () => {
    const w = mount(EntryCard, {
      props: { productName: 'Acta', title: 'Sign in to Acta' },
    })
    expect(w.find('.nb-entry-card__product').text()).toBe('Acta')
    const title = w.find('.nb-entry-card__title')
    expect(title.element.tagName).toBe('H1')
    expect(title.text()).toBe('Sign in to Acta')
  })

  it('has no lockup without a product or a lockup slot', () => {
    const w = mount(EntryCard, { props: { title: 'Sign in' } })
    expect(w.find('.nb-entry-card__lockup').exists()).toBe(false)
  })

  it('takes a lockup of the product’s own', () => {
    const w = mount(EntryCard, {
      props: { productName: 'Acta' },
      slots: { lockup: '<img class="wordmark" alt="Acta" />' },
    })
    expect(w.find('.wordmark').exists()).toBe(true)
    expect(w.find('.nb-entry-card__product').exists()).toBe(false)
  })

  it('renders only the regions that are filled', () => {
    const bare = mount(EntryCard, { props: { title: 'Sign in' } })
    for (const region of ['description', 'body', 'actions', 'footer']) {
      expect(bare.find(`.nb-entry-card__${region}`).exists()).toBe(false)
    }
    const full = mount(EntryCard, {
      props: { title: 'Sign in', description: 'Use your account.' },
      slots: { default: 'body', actions: 'actions', footer: 'footer' },
    })
    expect(full.find('.nb-entry-card__description').text()).toBe(
      'Use your account.',
    )
    expect(full.find('.nb-entry-card__body').text()).toBe('body')
    expect(full.find('.nb-entry-card__actions').text()).toBe('actions')
    expect(full.find('.nb-entry-card__footer').text()).toBe('footer')
  })

  it('follows the heading level it is given', () => {
    const w = mount(EntryCard, {
      props: { title: 'Sign in', headingLevel: 'h2' },
    })
    expect(w.find('.nb-entry-card__title').element.tagName).toBe('H2')
  })

  it('is the whole page only when asked', () => {
    expect(mount(EntryCard, { props: { title: 'x' } }).classes()).not.toContain(
      'nb-entry-card--page',
    )
    expect(
      mount(EntryCard, { props: { title: 'x', page: true } }).classes(),
    ).toContain('nb-entry-card--page')
  })
})
