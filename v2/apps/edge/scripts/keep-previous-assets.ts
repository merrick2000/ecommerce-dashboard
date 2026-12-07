/**
 * Keeps the previous release's dashboard files online after a deploy.
 *
 * A dashboard tab opened before a deploy still references the old hashed chunks. Cloudflare drops
 * every file that is not in the new upload, so the next lazy page load fails and the app has to
 * reload the whole page. To avoid that, we:
 *   1. write dist/asset-manifest.json, the list of files of THIS build;
 *   2. download the files listed in the live manifest (previous build) that this build no longer has.
 * Only the previous release is carried over (its manifest lists its own files), so files never pile up.
 *
 * Usage: bun scripts/keep-previous-assets.ts <live origin>, e.g. https://app.zurisell.store
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

const DIST = join(import.meta.dir, '../../dashboard/dist')
const MANIFEST = 'asset-manifest.json'
const origin = process.argv[2]?.replace(/\/$/, '')

async function listFiles(dir: string, prefix = ''): Promise<string[]> {
  const out: string[] = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${e.name}` : e.name
    if (e.isDirectory()) out.push(...(await listFiles(join(dir, e.name), rel)))
    else out.push(rel)
  }
  return out
}

const current = (await listFiles(join(DIST, 'assets'))).map((f) => `assets/${f}`)
await writeFile(join(DIST, MANIFEST), JSON.stringify({ files: current }))
console.log(`[keep-previous-assets] ${current.length} files in this build`)

if (!origin) process.exit(0)

let previous: string[] = []
try {
  const res = await fetch(`${origin}/${MANIFEST}`, { headers: { 'cache-control': 'no-cache' } })
  // An SPA fallback answers HTML for unknown paths: only trust a real JSON manifest.
  if (res.ok && res.headers.get('content-type')?.includes('json')) previous = ((await res.json()) as { files?: string[] }).files ?? []
} catch (err) {
  console.warn('[keep-previous-assets] live manifest unavailable:', err)
}

const have = new Set(current)
const missing = previous.filter((f) => /^assets\/[\w./-]+$/.test(f) && !f.includes('..') && !have.has(f))
let kept = 0
for (let i = 0; i < missing.length; i += 16) {
  await Promise.all(
    missing.slice(i, i + 16).map(async (f) => {
      try {
        const res = await fetch(`${origin}/${f}`)
        const type = res.headers.get('content-type') ?? ''
        if (!res.ok || type.includes('text/html')) return
        const path = join(DIST, f)
        await mkdir(dirname(path), { recursive: true })
        await writeFile(path, new Uint8Array(await res.arrayBuffer()))
        kept++
      } catch {
        /* a missing old file only means that one page will reload, as before */
      }
    }),
  )
}
console.log(`[keep-previous-assets] kept ${kept}/${missing.length} files from the previous release`)
