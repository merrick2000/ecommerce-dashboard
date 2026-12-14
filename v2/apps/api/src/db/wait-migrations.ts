/**
 * The worker no longer runs next to the API: it waits here until the API has applied every migration of this
 * image (the API runs them at start), so it never works on an older database. Gives up after 15 minutes
 * (exit 1: the container restarts and waits again).
 */
import { sql } from './client'

const journal = (await Bun.file(new URL('../../drizzle/meta/_journal.json', import.meta.url)).json()) as { entries: { when: number }[] }
const expected = journal.entries.length
const lastWhen = Math.max(...journal.entries.map((e) => e.when))
const deadline = Date.now() + 15 * 60_000
let said = false

while (true) {
  try {
    const [row] = await sql<{ n: number; last: string | null }[]>`select count(*)::int as n, max(created_at)::text as last from drizzle.__drizzle_migrations`
    if (row && row.n >= expected && Number(row.last) >= lastWhen) break
  } catch {
    // Table not there yet (first start of a new database): keep waiting.
  }
  if (Date.now() > deadline) {
    console.error(`[worker] migrations still missing after 15 min (expected ${expected})`)
    process.exit(1)
  }
  if (!said) {
    console.log(`[worker] waiting for the API to apply the migrations (${expected})`)
    said = true
  }
  await Bun.sleep(3000)
}
await sql.end()
