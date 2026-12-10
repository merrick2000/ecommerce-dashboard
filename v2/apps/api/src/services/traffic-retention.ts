/**
 * Monthly partitions of page_events: the coming months are created ahead, and once the history is
 * summarized (traffic-rollup.ts), months older than the retention are dropped at once (DROP of one
 * partition, instant, no row-by-row delete). Summaries stay forever.
 *
 * Retention: platform setting (super admin), 400 days by default (13 months: this month compares to the
 * same month last year with full detail). Nothing is ever dropped before the history is fully summarized.
 */
import { sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { getSetting } from './platform'
import { rollupState } from './traffic-rollup'

export const DEFAULT_TRAFFIC_RETENTION_DAYS = 400
const MONTHS_AHEAD = 3

type Row = Record<string, unknown>
const monthStart = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1))
const addMonths = (d: Date, n: number) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1))
const ymd = (d: Date) => d.toISOString().slice(0, 10)
const partName = (d: Date) => `page_events_${d.toISOString().slice(0, 7).replace('-', '_')}`

export async function trafficRetentionDays() {
  const v = await getSetting<number | null>('traffic.retentionDays', null)
  return v && v >= 30 ? v : DEFAULT_TRAFFIC_RETENTION_DAYS
}

/** Month partitions currently attached (name, start). */
async function partitions(): Promise<{ name: string; from: Date }[]> {
  const rows = (await db.execute(dsql`
    select c.relname as name, pg_get_expr(c.relpartbound, c.oid) as bound
    from pg_inherits i join pg_class c on c.oid = i.inhrelid
    where i.inhparent = 'page_events'::regclass`)) as unknown as Row[]
  return rows
    .map((r) => ({ name: String(r.name), m: String(r.bound).match(/FROM \('([0-9-]+)/) }))
    .filter((r) => r.m)
    .map((r) => ({ name: r.name, from: new Date(`${r.m![1]!.slice(0, 10)}T00:00:00Z`) }))
}

/** Creates the current month and the next ones if missing. */
export async function ensureTrafficPartitions() {
  const have = new Set((await partitions()).map((p) => p.name))
  let created = 0
  for (let i = 0; i <= MONTHS_AHEAD; i++) {
    const from = addMonths(monthStart(new Date()), i)
    const name = partName(from)
    if (have.has(name)) continue
    try {
      await db.execute(dsql.raw(`create table "${name}" partition of page_events for values from ('${ymd(from)}') to ('${ymd(addMonths(from, 1))}')`))
      created++
    } catch (e) {
      // Rows of that month already landed in the default partition (should not happen with months created ahead).
      console.warn(`[traffic] tiroir ${name} non créé`, (e as Error).message)
    }
  }
  return created
}

/** Drops the months entirely older than the retention, only once the history is summarized. */
export async function dropOldTrafficPartitions() {
  // Off until the seller statistics read the summaries for old periods: the super admin turns it on by
  // setting a retention. Never before the history is fully summarized.
  if (!(await getSetting<number | null>('traffic.retentionDays', null))) return 0
  const state = await rollupState()
  if (!state.complete) return 0
  const days = await trafficRetentionDays()
  const limit = new Date(Date.now() - days * 86400_000)
  let dropped = 0
  for (const p of await partitions()) {
    // The whole month (plus one day of timezone margin) must be older than the limit.
    if (addMonths(p.from, 1).getTime() + 86400_000 > limit.getTime()) continue
    await db.execute(dsql.raw(`drop table "${p.name}"`))
    dropped++
    console.log(`[traffic] visites détaillées de ${p.name.slice(12).replace('_', '-')} supprimées (résumé conservé)`)
  }
  return dropped
}

/** Nightly maintenance. */
export async function maintainTraffic() {
  const created = await ensureTrafficPartitions()
  const dropped = await dropOldTrafficPartitions()
  // Meta sends journal: 30 days.
  const capi = await (await import('./capi-log')).purgeCapiLog()
  return { created, dropped, capi }
}
