/**
 * Visits (page_events) are kept for a limited time: beyond it the table only grows and slows every query
 * that reads it. Deleted in small batches at night so the database never stalls.
 * The retention is a platform setting (super admin), 400 days by default: a full year stays comparable.
 */
import { sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { getSetting } from './platform'

export const DEFAULT_TRAFFIC_RETENTION_DAYS = 400
const BATCH = 5000
/** Stops after this many batches per night (the rest goes the next night). */
const MAX_BATCHES = 200

export async function trafficRetentionDays() {
  const v = await getSetting<number | null>('traffic.retentionDays', null)
  return v && v >= 30 ? v : DEFAULT_TRAFFIC_RETENTION_DAYS
}

export async function purgeOldTraffic(): Promise<number> {
  const days = await trafficRetentionDays()
  let total = 0
  for (let i = 0; i < MAX_BATCHES; i++) {
    const res = await db.execute(dsql`
      delete from page_events where id in (
        select id from page_events where created_at < now() - make_interval(days => ${days}) order by id limit ${BATCH}
      )`)
    const n = Number((res as unknown as { count?: number }).count ?? 0)
    total += n
    if (n < BATCH) break
  }
  if (total) console.log(`[traffic] ${total} visite(s) de plus de ${days} jours supprimée(s)`)
  return total
}
