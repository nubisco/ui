import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parse } from 'vue/compiler-sfc'
import { compileString } from 'sass-embedded'
import { createI18n } from 'vue-i18n'
import UserMenu from '../src/components/UserMenu.vue'

/**
 * The render every product gets without opting into anything new, pinned.
 *
 * The snapshots were recorded from 5.69.4, before the wider sign-outs were
 * added, and they hold the trigger, the open panel and the compiled styles.
 * A product that sets none of the new props must keep this markup and these
 * styles byte for byte, which is what "pixel for pixel" means for a component
 * whose only inputs to the screen are its DOM and its CSS. Stagewright and
 * every other product ride on this.
 *
 * If one of these fails, the change moved an existing product. Do not update
 * the snapshot to make it pass. Gate the change behind a prop instead.
 */

const i18n = createI18n({ legacy: false, locale: 'en', messages: { en: {} } })

const CONFIGS: Record<string, Record<string, unknown>> = {
  default: {},
  'identity trigger, theme, role': {
    trigger: 'identity',
    showTheme: true,
    roleBadge: 'Operator',
  },
  'inline accounts': {
    accounts: [
      { id: 'a', email: 'jose@nubisco.io', current: true },
      { id: 'b', email: 'tools@nubisco.io', name: 'Tools' },
    ],
  },
  'accounts unknown, no brand': { accountsUnknown: true, brand: 'none' },
  'single account, no profile': {
    showAccountActions: false,
    showProfile: false,
    placement: 'top-start',
  },
}

let wrapper: ReturnType<typeof mount> | null = null

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
})

/**
 * Ids from useId() (the Appearance group, the Nubisco mark's gradients) count
 * across mounts, so they are normalised. Everything else is compared as is.
 */
function stable(html: string): string {
  return html.replace(/-v-\d+(?:-\d+)*/g, '-ID')
}

describe('NbUserMenu default render', () => {
  for (const [name, props] of Object.entries(CONFIGS)) {
    it(`is unchanged: ${name}`, async () => {
      wrapper = mount(UserMenu, {
        props: { user: { email: 'jose@nubisco.io', name: 'José' }, ...props },
        global: { plugins: [i18n] },
        attachTo: document.body,
      })
      expect(stable(wrapper.html())).toMatchSnapshot('trigger')
      const trigger =
        wrapper.find('.nb-user-menu__identity').exists() &&
        props.trigger === 'identity'
          ? '.nb-user-menu__identity'
          : '.nb-user-menu__avatar'
      await wrapper.find(trigger).trigger('click')
      const panel = document.body.querySelector('.nb-user-menu__panel')
      expect(panel).not.toBeNull()
      expect(stable(panel!.outerHTML)).toMatchSnapshot('panel')
    })
  }

  it('keeps its compiled styles', () => {
    const path = join(__dirname, '../src/components/UserMenu.vue')
    const { descriptor } = parse(readFileSync(path, 'utf8'))
    const css = descriptor.styles
      .map(
        (s) =>
          compileString(s.content, {
            syntax: 'scss',
            url: pathToFileURL(path),
            style: 'expanded',
          }).css,
      )
      .join('\n')
    expect(css).toMatchSnapshot()
  })
})
