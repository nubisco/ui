import { execSync } from 'node:child_process'
import type { Plugin, ResolvedConfig } from 'vite'

/**
 * Stamps the build's id into the app, so an open tab can tell that a newer
 * version has been deployed since it loaded.
 *
 * Two outputs, both read by `useAppUpdate()` and `NbAppUpdate`:
 *
 * - `<meta name="nb-app-version" content="<id>" data-src="<base>version.json">`
 *   in `index.html`: the version this tab is running, and where to ask for the
 *   current one.
 * - `version.json` (`{ "version": "<id>" }`) next to `index.html`: the version
 *   that is deployed now. The tab fetches it with `cache: 'no-store'`.
 *
 * Why it matters: a deploy replaces the hashed chunks. A tab opened before it
 * still runs the old build, and its next lazy route asks for a chunk that no
 * longer exists. Without a version to compare, the first sign of that is a
 * page that silently does not open.
 *
 * Build only. In dev there is no meta tag, and the runtime then does nothing.
 */
export interface IAppVersionOptions {
  /**
   * The id to stamp. Defaults to the commit being built: `NB_APP_VERSION`,
   * then the CI's commit variable (GitHub Actions, Cloudflare Pages and
   * Workers builds), then `git rev-parse HEAD`, then the build time.
   */
  version?: string
  /** File name of the deployed-version file. Defaults to `version.json`. */
  fileName?: string
}

const COMMIT_VARIABLES = [
  'NB_APP_VERSION',
  'GITHUB_SHA',
  'CF_PAGES_COMMIT_SHA',
  'WORKERS_CI_COMMIT_SHA',
]

/** The commit being built, or the build time when there is no commit to name. */
export function resolveAppVersion(
  env: Record<string, string | undefined> = process.env,
): string {
  for (const name of COMMIT_VARIABLES) {
    const value = env[name]?.trim()
    if (value) return value
  }
  try {
    const sha = execSync('git rev-parse HEAD', {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim()
    if (sha) return sha
  } catch {
    // Not a checkout (a source tarball, a Docker context without .git).
  }
  return `build-${Date.now().toString(36)}`
}

export function nubiscoAppVersion(options: IAppVersionOptions = {}): Plugin {
  const fileName = options.fileName ?? 'version.json'
  let version = ''
  let base = '/'
  // Only an app's own build has a tab to tell. A library build, a server
  // bundle and a VitePress site (which writes its own HTML) get nothing.
  let skip = false
  return {
    name: 'nubisco-ui:app-version',
    apply: 'build',
    configResolved(config: ResolvedConfig) {
      base = config.base || '/'
      skip = !!config.build.lib || !!config.build.ssr || 'vitepress' in config
      if (!skip) version = options.version ?? resolveAppVersion()
    },
    transformIndexHtml() {
      if (skip) return []
      return [
        {
          tag: 'meta',
          attrs: {
            name: 'nb-app-version',
            // Vite escapes attribute values itself.
            content: version,
            'data-src': `${base.endsWith('/') ? base : `${base}/`}${fileName}`,
          },
          injectTo: 'head',
        },
      ]
    },
    generateBundle() {
      if (skip) return
      this.emitFile({
        type: 'asset',
        fileName,
        source: `${JSON.stringify({ version })}\n`,
      })
    },
  }
}
