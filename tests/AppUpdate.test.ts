import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import NbAppUpdate from '../src/components/AppUpdate.vue'
import {
  isChunkLoadError,
  resetAppUpdate,
  useAppUpdate,
  type IAppUpdateRouter,
} from '../src/composables/useAppUpdate.composable'
import {
  nubiscoAppVersion,
  resolveAppVersion,
} from '../src/plugins/vite/appVersion'

enableAutoUnmount(afterEach)

function setMeta(version: string | null, src = '/version.json') {
  document.head
    .querySelectorAll('meta[name="nb-app-version"]')
    .forEach((m) => m.remove())
  if (version === null) return
  const meta = document.createElement('meta')
  meta.name = 'nb-app-version'
  meta.content = version
  meta.dataset.src = src
  document.head.appendChild(meta)
}

function serve(version: string) {
  const fetchMock = vi.fn(
    async () =>
      new Response(JSON.stringify({ version }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** A router double: records the onError handler so a test can fire it. */
function fakeRouter() {
  let handler: ((error: unknown, to?: { fullPath: string }) => void) | null =
    null
  const router: IAppUpdateRouter = {
    onError(h) {
      handler = h
      return () => {
        handler = null
      }
    },
    resolve: (to: string) => ({ href: `/base${to}` }),
  }
  return {
    router,
    fail: (error: unknown, fullPath: string) => handler?.(error, { fullPath }),
    attached: () => handler !== null,
  }
}

// State is reset before each test, never after: a reset while a component
// is still mounted makes it patch a DOM that auto-unmount is tearing down.
beforeEach(() => {
  resetAppUpdate()
  document.body.innerHTML = ''
  setMeta('aaa')
})

afterEach(() => {
  setMeta(null)
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('isChunkLoadError', () => {
  it.each([
    'Failed to fetch dynamically imported module: https://x/assets/a-1.js',
    'error loading dynamically imported module: https://x/assets/a-1.js',
    'Importing a module script failed.',
    'Unable to preload CSS for /assets/a-1.css',
  ])('recognises %s', (message) => {
    expect(isChunkLoadError(new TypeError(message))).toBe(true)
  })

  it('leaves other errors alone', () => {
    expect(isChunkLoadError(new Error('Navigation cancelled'))).toBe(false)
    expect(isChunkLoadError(null)).toBe(false)
  })
})

describe('useAppUpdate', () => {
  it('stays current while the deployed version matches', async () => {
    const fetchMock = serve('aaa')
    const update = useAppUpdate()
    const stop = update.start()
    await update.check()
    expect(fetchMock).toHaveBeenCalledWith('/version.json', expect.anything())
    expect(update.state.value).toBe('current')
    stop()
  })

  it('reports a newer deployed version as available', async () => {
    serve('bbb')
    const update = useAppUpdate()
    const stop = update.start()
    await update.check()
    expect(update.state.value).toBe('available')
    expect(update.latestVersion.value).toBe('bbb')
    stop()
  })

  it('takes a version from another source, such as a live socket', () => {
    const update = useAppUpdate()
    const stop = update.start()
    update.report('ccc')
    expect(update.state.value).toBe('available')
    stop()
  })

  it('does nothing without a version, so a dev server is never blamed on a deploy', async () => {
    setMeta(null)
    const fetchMock = serve('bbb')
    const { router, fail, attached } = fakeRouter()
    const update = useAppUpdate()
    const stop = update.start({ router })
    await update.check()
    fail(new TypeError('Failed to fetch dynamically imported module'), '/x')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(attached()).toBe(false)
    expect(update.state.value).toBe('current')
    stop()
  })

  it('ignores a server that answers with something that is not the file', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<!doctype html>', { status: 200 })),
    )
    const update = useAppUpdate()
    const stop = update.start()
    await update.check()
    expect(update.state.value).toBe('current')
    stop()
  })

  it('checks again when the tab becomes visible', async () => {
    const fetchMock = serve('bbb')
    const update = useAppUpdate()
    const stop = update.start()
    document.dispatchEvent(new Event('visibilitychange'))
    await flushPromises()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(update.state.value).toBe('available')
    stop()
  })

  it('checks on an interval while visible', async () => {
    vi.useFakeTimers()
    const fetchMock = serve('aaa')
    const update = useAppUpdate()
    const stop = update.start({ interval: 1000 })
    await vi.advanceTimersByTimeAsync(3000)
    expect(fetchMock).toHaveBeenCalledTimes(3)
    stop()
    await vi.advanceTimersByTimeAsync(3000)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('marks the tab broken when a lazy route fails, and remembers where it was going', () => {
    const { router, fail } = fakeRouter()
    const update = useAppUpdate()
    const stop = update.start({ router })
    fail(
      new TypeError('Failed to fetch dynamically imported module: /a.js'),
      '/goals',
    )
    expect(update.state.value).toBe('broken')

    const assign = vi.fn()
    vi.stubGlobal('location', { assign, reload: vi.fn() })
    update.refresh()
    expect(assign).toHaveBeenCalledWith('/base/goals')
    stop()
  })

  it('does not treat an ordinary navigation error as a deploy', () => {
    const { router, fail } = fakeRouter()
    const update = useAppUpdate()
    const stop = update.start({ router })
    fail(new Error('boom'), '/goals')
    expect(update.state.value).toBe('current')
    stop()
  })

  it("marks the tab broken on Vite's preload error", () => {
    const update = useAppUpdate()
    const stop = update.start()
    window.dispatchEvent(new Event('vite:preloadError'))
    expect(update.state.value).toBe('broken')
    stop()
  })

  it('shares one set of listeners and removes them with the last caller', () => {
    const { router, attached } = fakeRouter()
    const update = useAppUpdate()
    const a = update.start({ router })
    const b = update.start({ router })
    a()
    expect(attached()).toBe(true)
    b()
    expect(attached()).toBe(false)
  })
})

describe('NbAppUpdate', () => {
  it('shows nothing while the tab is current', () => {
    mount(NbAppUpdate, { props: { product: 'Demo' }, attachTo: document.body })
    expect(document.querySelector('.nb-app-update')).toBeNull()
    expect(document.querySelector('.nb-modal--content')).toBeNull()
  })

  it('shows a notice with no close button when a new version is out', async () => {
    mount(NbAppUpdate, { props: { product: 'Demo' }, attachTo: document.body })
    useAppUpdate().report('bbb')
    await nextTick()
    const notice = document.querySelector('.nb-app-update')
    expect(notice?.textContent).toContain('A new version of Demo is available')
    expect(notice?.querySelector('.nb-toast__close')).toBeNull()
    expect(notice?.querySelector('button')?.textContent?.trim()).toBe('Refresh')
  })

  it('asks for a refresh in a dialog that cannot be dismissed when the tab breaks', async () => {
    mount(NbAppUpdate, { props: { product: 'Demo' }, attachTo: document.body })
    useAppUpdate().reportBroken('/goals')
    await nextTick()
    await nextTick()
    const dialog = document.querySelector('.nb-modal--content')
    expect(dialog?.getAttribute('role')).toBe('alertdialog')
    expect(dialog?.textContent).toContain('Demo has been updated')
    expect(dialog?.querySelector('.nb-modal--close')).toBeNull()

    const assign = vi.fn()
    vi.stubGlobal('location', { assign, reload: vi.fn() })
    ;(
      dialog?.querySelector('.nb-modal--footer button') as HTMLButtonElement
    ).click()
    expect(assign).toHaveBeenCalledWith('/goals')
  })

  it('uses a generic sentence when no product name is given', async () => {
    mount(NbAppUpdate, { attachTo: document.body })
    useAppUpdate().report('bbb')
    await nextTick()
    expect(document.querySelector('.nb-app-update')?.textContent).toContain(
      'A new version is available',
    )
  })
})

describe('nubiscoAppVersion', () => {
  function run(
    config: Record<string, unknown>,
    options: Parameters<typeof nubiscoAppVersion>[0] = { version: 'abc' },
  ) {
    const plugin = nubiscoAppVersion(options)
    ;(plugin.configResolved as (c: unknown) => void)({
      base: '/',
      build: {},
      ...config,
    })
    const tags = (plugin.transformIndexHtml as () => unknown[])()
    const emitted: unknown[] = []
    ;(plugin.generateBundle as (this: unknown) => void).call({
      emitFile: (file: unknown) => emitted.push(file),
    })
    return { tags, emitted }
  }

  it('stamps the version into index.html and writes version.json', () => {
    const { tags, emitted } = run({ base: '/app/' })
    expect(tags).toEqual([
      expect.objectContaining({
        tag: 'meta',
        attrs: {
          name: 'nb-app-version',
          content: 'abc',
          'data-src': '/app/version.json',
        },
      }),
    ])
    expect(emitted).toEqual([
      {
        type: 'asset',
        fileName: 'version.json',
        source: '{"version":"abc"}\n',
      },
    ])
  })

  it('writes nothing for a library build, a server bundle or a VitePress site', () => {
    for (const config of [
      { build: { lib: { entry: 'x' } } },
      { build: { ssr: true } },
      { vitepress: {} },
    ]) {
      const { tags, emitted } = run(config)
      expect(tags).toEqual([])
      expect(emitted).toEqual([])
    }
  })

  it('names the commit from the CI first', () => {
    expect(resolveAppVersion({ GITHUB_SHA: 'deadbeef' })).toBe('deadbeef')
    expect(
      resolveAppVersion({ NB_APP_VERSION: 'v1', GITHUB_SHA: 'deadbeef' }),
    ).toBe('v1')
  })
})
