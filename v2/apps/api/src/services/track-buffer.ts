/**
 * Visit tracking, written in batches.
 *
 * Every page view used to be its own INSERT (one connection, four index updates, one round trip). Under a
 * big ad campaign that competes with orders for the same connections. Events now wait in memory and are
 * written together: at most every FLUSH_MS, or as soon as BATCH_MAX are waiting. One INSERT for hundreds of
 * views.
 *
 * Trade-off: a crash loses at most the last second of visits (statistics only, never orders). On a normal
 * stop (SIGTERM from a deploy) the buffer is written first.
 */
import { inArray, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { pageEvents, products, stores } from '../db/schema'

export type TrackEvent = {
  store_id: string
  product_id: string | null
  event_type: string
  session_id: string
  visitor_id: string | null
  ip_hash: string | null
  referrer: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  device_type: string
  country: string | null
  city: string | null
  region: string | null
  latitude: number | null
  longitude: number | null
  metadata: Record<string, unknown> | null
  created_at: string
}

const FLUSH_MS = 1000
const BATCH_MAX = 500
/** Beyond this, the database is not keeping up: new events are dropped rather than eating the memory. */
const QUEUE_CAP = 20_000

let queue: TrackEvent[] = []
let timer: ReturnType<typeof setTimeout> | null = null
let flushing: Promise<void> | null = null
export const trackStats = { written: 0, dropped: 0, failedBatches: 0 }

/**
 * Writes a batch. Unknown stores are skipped, a product of another store is stored as null (as before).
 * Analytics boundary: the store/product check is its own statement on the business tables, the insert only
 * touches the visits (they may move to their own database).
 */
async function write(batch: TrackEvent[]) {
  const storeIds = [...new Set(batch.map((e) => e.store_id))]
  const productIds = [...new Set(batch.map((e) => e.product_id).filter((x): x is string => !!x))]
  const [knownStores, knownProducts] = await Promise.all([
    db.select({ id: stores.id }).from(stores).where(inArray(stores.id, storeIds)),
    productIds.length ? db.select({ id: products.id, storeId: products.storeId }).from(products).where(inArray(products.id, productIds)) : Promise.resolve([]),
  ])
  const okStore = new Set(knownStores.map((r) => r.id))
  const productStore = new Map(knownProducts.map((r) => [r.id, r.storeId]))
  const rows = batch.filter((e) => okStore.has(e.store_id)).map((e) => ({ ...e, product_id: e.product_id && productStore.get(e.product_id) === e.store_id ? e.product_id : null }))
  if (!rows.length) return
  await db.execute(dsql`
    insert into ${pageEvents} (store_id, product_id, event_type, session_id, visitor_id, ip_hash, referrer, utm_source, utm_medium, utm_campaign, device_type, country, city, region, latitude, longitude, metadata, created_at)
    select e.store_id, e.product_id, e.event_type, e.session_id, e.visitor_id, e.ip_hash, e.referrer, e.utm_source, e.utm_medium, e.utm_campaign, e.device_type, e.country, e.city, e.region, e.latitude, e.longitude, e.metadata, e.created_at
    from jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) as e(
      store_id text, product_id text, event_type text, session_id text, visitor_id text, ip_hash text, referrer text,
      utm_source text, utm_medium text, utm_campaign text, device_type text, country text, city text, region text,
      latitude real, longitude real, metadata jsonb, created_at timestamptz)`)
}

export async function flushTrack(): Promise<void> {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  if (flushing) await flushing
  if (!queue.length) return
  const batch = queue.splice(0, BATCH_MAX)
  flushing = write(batch)
    .then(() => {
      trackStats.written += batch.length
    })
    .catch((e) => {
      trackStats.failedBatches++
      console.warn(`[track] ${batch.length} visite(s) non enregistrée(s)`, (e as Error).message)
    })
    .finally(() => {
      flushing = null
    })
  await flushing
  if (queue.length) schedule(queue.length >= BATCH_MAX ? 0 : FLUSH_MS)
}

function schedule(ms: number) {
  if (timer) return
  timer = setTimeout(() => {
    timer = null
    void flushTrack()
  }, ms)
}

export async function recordTrack(e: TrackEvent) {
  // Tests read the table right after the request: written at once.
  if (process.env.NODE_ENV === 'test') return write([e])
  if (queue.length >= QUEUE_CAP) {
    trackStats.dropped++
    return
  }
  queue.push(e)
  schedule(queue.length >= BATCH_MAX ? 0 : FLUSH_MS)
}

export const trackQueueLength = () => queue.length
