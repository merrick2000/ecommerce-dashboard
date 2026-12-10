/**
 * Journal of server sends to Meta's Conversions API: one row per send in capi_events (an insert, no rewrite
 * of the store settings). The settings page shows the latest 20; rows older than 30 days are purged nightly.
 */
import { desc, eq, lt, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { capiEvents, type CapiLogEntry } from '../db/schema'

const KEEP_DAYS = 30

export async function recordCapi(storeId: string, entry: Omit<CapiLogEntry, 'at'>) {
  await db
    .insert(capiEvents)
    .values({ storeId, event: entry.event.slice(0, 40), ref: entry.ref?.slice(0, 60) ?? null, ok: entry.ok, status: entry.status, eventsReceived: entry.eventsReceived, fbtraceId: entry.fbtraceId?.slice(0, 100) ?? null, error: entry.error, test: entry.test })
    .catch((e) => console.warn('[capi] journal', e))
}

/** Latest sends of a store, newest first (same shape as the former array). */
export async function capiLog(storeId: string, limit = 20): Promise<CapiLogEntry[]> {
  const rows = await db.select().from(capiEvents).where(eq(capiEvents.storeId, storeId)).orderBy(desc(capiEvents.at), desc(capiEvents.id)).limit(limit)
  return rows.map((r) => ({ at: r.at.toISOString(), event: r.event, ref: r.ref, ok: r.ok, status: r.status, eventsReceived: r.eventsReceived, fbtraceId: r.fbtraceId, error: r.error, test: r.test }))
}

export async function purgeCapiLog() {
  const res = await db.delete(capiEvents).where(lt(capiEvents.at, dsql`now() - make_interval(days => ${KEEP_DAYS})`))
  return Number((res as unknown as { count?: number }).count ?? 0)
}
