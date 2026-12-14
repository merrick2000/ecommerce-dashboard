/**
 * Store worker release without touching its routes.
 *
 * `wrangler deploy` rewrites every route of the worker from wrangler.jsonc and drops the routes of the sellers'
 * own domains (created by the API, one per domain): their shops showed a Cloudflare 522/523 until the API put
 * them back. Uploading a version then switching all traffic to it changes the code only, routes stay as they are.
 *
 * `--full`: plain `wrangler deploy`, needed only when the routes in wrangler.jsonc change (the API restores the
 * sellers' domains within 5 minutes, see syncDomainRoutes).
 */
import { $ } from 'bun'

const full = process.argv.includes('--full')
const tag = (process.env.GITHUB_SHA ?? `local-${Date.now()}`).slice(0, 25)

if (full) {
  await $`wrangler deploy`
} else {
  await $`wrangler versions upload --tag ${tag} --message ${`release ${tag}`}`
  await $`wrangler versions deploy --version-tag ${`${tag}@100`} --yes`
}
