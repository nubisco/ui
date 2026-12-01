import { readonly, ref, type Ref } from 'vue'
import { sharedSingleton } from '../utils/sharedState.helper'

/**
 * Whether the tab is running the version that is deployed.
 *
 * - `current`: nothing to say.
 * - `available`: a newer version is deployed, and this tab still works. Tell
 *   the person, and let them refresh when they are ready.
 * - `broken`: this tab asked for code the deploy removed (a lazy route's
 *   chunk), so it cannot continue. Ask them to refresh now.
 *
 * `NbAppUpdate` draws the two states. This file decides them, so a product
 * that needs a different surface can read the same state.
 */
export type TAppUpdateState = 'current' | 'available' | 'broken'

/** A route as the router hands it to `onError`. */
export interface IAppUpdateRoute {
  fullPath: string
}

/**
 * The part of vue-router this needs, typed structurally so the library does
 * not depend on vue-router. A `Router` from `createRouter()` satisfies it.
 */
export interface IAppUpdateRouter {
  onError(
    handler: (error: unknown, to?: IAppUpdateRoute) => void,
  ): (() => void) | void
  resolve?(to: string): { href: string }
}

export interface IAppUpdateOptions {
  /**
   * The app's router. A lazy route whose chunk fails to load is how a stale
   * tab breaks, and the router is the only one that knows where the person
   * was going, so the refresh can open that page rather than the old one.
   */
  router?: IAppUpdateRouter
  /** Milliseconds between checks while the tab is visible. Default 5 minutes. */
  interval?: number
  /**
   * The version this tab runs. Defaults to the `nb-app-version` meta tag that
   * `@nubisco/ui/vite` writes into the build's `index.html`.
   */
  version?: string
  /** Where the deployed version is read. Defaults to the meta tag's `data-src`. */
  src?: string
}

const DEFAULT_INTERVAL = 5 * 60 * 1000
/** A focus that arrives sooner than this after the last check does not check again. */
const FOCUS_THROTTLE = 30 * 1000

/**
 * The messages a browser gives a dynamic import whose file is gone or is not
 * JavaScript: Chromium, Firefox, Safari, and Vite's preload of the CSS that
 * goes with a chunk.
 */
const CHUNK_FAILURE =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|Expected a JavaScript(-or-Wasm)? module script/i

/** Whether `error` is a lazily loaded chunk that could not be loaded. */
export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false
  const message =
    typeof error === 'string'
      ? error
      : ((error as { message?: unknown }).message ?? '')
  return typeof message === 'string' && CHUNK_FAILURE.test(message)
}

interface IAppUpdateShared {
  state: Ref<TAppUpdateState>
  latestVersion: Ref<string | null>
  /** Where the refresh should land, when a failed navigation said so. */
  target: Ref<string | null>
  runningVersion: string | null
  src: string | null
  lastCheck: number
  inflight: Promise<void> | null
  users: number
  teardown: (() => void) | null
}

const shared = () =>
  sharedSingleton<IAppUpdateShared>('app-update', () => ({
    state: ref<TAppUpdateState>('current'),
    latestVersion: ref<string | null>(null),
    target: ref<string | null>(null),
    runningVersion: null,
    src: null,
    lastCheck: 0,
    inflight: null,
    users: 0,
    teardown: null,
  }))

function readMeta(): { version: string | null; src: string | null } {
  if (typeof document === 'undefined') return { version: null, src: null }
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="nb-app-version"]',
  )
  return {
    version: meta?.content || null,
    src: meta?.dataset.src || null,
  }
}

function report(version: string): void {
  const s = shared()
  if (!version || !s.runningVersion) return
  s.latestVersion.value = version
  if (version !== s.runningVersion && s.state.value === 'current') {
    s.state.value = 'available'
  }
}

function check(): Promise<void> {
  const s = shared()
  if (!s.src || !s.runningVersion || s.state.value !== 'current') {
    return Promise.resolve()
  }
  if (s.inflight) return s.inflight
  s.lastCheck = Date.now()
  s.inflight = (async () => {
    try {
      const res = await fetch(s.src!, {
        cache: 'no-store',
        headers: { accept: 'application/json' },
      })
      if (!res.ok) return
      const body = (await res.json()) as { version?: unknown }
      if (typeof body.version === 'string') report(body.version)
    } catch {
      // Offline, or a server that answers with something that is not the
      // file. Neither says anything about the version, so say nothing.
    } finally {
      s.inflight = null
    }
  })()
  return s.inflight
}

function reportBroken(target?: string): void {
  const s = shared()
  if (target) s.target.value = target
  s.state.value = 'broken'
}

function refresh(): void {
  if (typeof window === 'undefined') return
  const target = shared().target.value
  if (target) window.location.assign(target)
  else window.location.reload()
}

function attach(options: IAppUpdateOptions): () => void {
  const s = shared()
  const meta = readMeta()
  s.runningVersion = options.version ?? meta.version
  s.src = options.src ?? meta.src
  // No version means a dev server or a build without `@nubisco/ui/vite`.
  // There, a failed lazy import is a bug in the code, not a deploy, so this
  // stays out of the way rather than blaming an update.
  if (!s.runningVersion || typeof window === 'undefined') return () => {}

  const removers: (() => void)[] = []

  const onVisible = () => {
    if (document.visibilityState !== 'visible') return
    if (Date.now() - s.lastCheck < FOCUS_THROTTLE) return
    void check()
  }
  document.addEventListener('visibilitychange', onVisible)
  window.addEventListener('focus', onVisible)
  removers.push(() => {
    document.removeEventListener('visibilitychange', onVisible)
    window.removeEventListener('focus', onVisible)
  })

  const timer = window.setInterval(() => {
    if (document.visibilityState === 'visible') void check()
  }, options.interval ?? DEFAULT_INTERVAL)
  removers.push(() => window.clearInterval(timer))

  // Vite fires this when a chunk, or the CSS that goes with it, fails to
  // preload. It is not prevented: the import still rejects, so the router's
  // own error path runs as well and can say where the person was going.
  const onPreloadError = () => reportBroken()
  window.addEventListener('vite:preloadError', onPreloadError)
  removers.push(() =>
    window.removeEventListener('vite:preloadError', onPreloadError),
  )

  const router = options.router
  if (router) {
    const remove = router.onError((error, to) => {
      if (!isChunkLoadError(error)) return
      let href: string | undefined
      if (to) {
        try {
          href = router.resolve?.(to.fullPath).href ?? to.fullPath
        } catch {
          href = to.fullPath
        }
      }
      reportBroken(href)
    })
    if (typeof remove === 'function') removers.push(remove)
  }

  return () => removers.forEach((remove) => remove())
}

/**
 * Tells an open tab that a newer version of the app is deployed, and catches
 * the moment a stale tab breaks.
 *
 * Most products mount `<NbAppUpdate>` and never call this directly. Call it to
 * read the state yourself, or to `report()` a version that arrived another way
 * (a live socket):
 *
 * ```ts
 * const update = useAppUpdate()
 * socket.on('version', (v) => update.report(v))
 * ```
 *
 * The version this tab runs comes from the meta tag `@nubisco/ui/vite` writes
 * into `index.html`, and the deployed one from the `version.json` it writes
 * beside it. Without the plugin there is no version, and nothing happens.
 */
export function useAppUpdate() {
  const s = shared()
  return {
    state: readonly(s.state),
    latestVersion: readonly(s.latestVersion),
    /** The version this tab runs, once `start()` has read it. */
    runningVersion: () => s.runningVersion,
    /**
     * Start watching. Safe to call more than once: the listeners are shared,
     * and they come off when the last caller has stopped.
     */
    start(options: IAppUpdateOptions = {}): () => void {
      s.users += 1
      if (s.users === 1) s.teardown = attach(options)
      let stopped = false
      return () => {
        if (stopped) return
        stopped = true
        s.users -= 1
        if (s.users === 0) {
          s.teardown?.()
          s.teardown = null
        }
      }
    },
    /** Ask the server for the deployed version now. */
    check,
    /** A version learned another way, such as a live socket. */
    report,
    /** The tab cannot continue. `target` is where the refresh should land. */
    reportBroken,
    /** Reload, opening the page the person was trying to reach if known. */
    refresh,
  }
}

/** Test seam: back to a fresh, unstarted state. */
export function resetAppUpdate(): void {
  const s = shared()
  s.teardown?.()
  s.teardown = null
  s.users = 0
  s.state.value = 'current'
  s.latestVersion.value = null
  s.target.value = null
  s.runningVersion = null
  s.src = null
  s.lastCheck = 0
  s.inflight = null
}
