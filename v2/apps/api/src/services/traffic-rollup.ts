/**
 * Visit summaries: each closed day (in the store's timezone) is summarized once into traffic_daily
 * (store and per product) and traffic_daily_dims (channel, device, country, campaign, referrer, hour).
 * Each closed month gets its exact unique visitors in traffic_monthly (unique visitors cannot be added up).
 *
 * Why per closed day and not counted at write time: recent days are read from the raw events anyway (exact,
 * including unique visitors), and a closed day never changes. Summarizing it once is exact and costs one
 * read of one day, thanks to the monthly partitions.
 *
 * Every run is idempotent (the day is replaced). The hourly job re-summarizes the last 2 UTC days (so every
 * timezone has closed its day), then walks back through history a few days at a time until the first visit.
 */
import { sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { stores } from '../db/schema'
import { channelOf, hostOf, paidOf } from '../routes/traffic'
import { getSetting, setSetting } from './platform'

const ENGAGED = dsql`('scroll_50', 'cta_click', 'form_focus', 'checkout_initiate', 'whatsapp_click', 'video_play')`
/** History days summarized per hourly run (the rest at the next run). */
const BACKFILL_DAYS_PER_RUN = 21

const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400_000).toISOString().slice(0, 10)
const utcToday = () => new Date().toISOString().slice(0, 10)

/**
 * Store timezones, read from the business tables in their own statement and handed to the visits queries as
 * a value (analytics boundary: visits may move to their own database).
 */
async function storeZones() {
  const rows = await db.select({ id: stores.id, timezone: stores.timezone }).from(stores)
  return JSON.stringify(rows)
}
const zones = (json: string) => dsql`jsonb_to_recordset(${json}::jsonb) as s(id text, timezone text)`

/** Events of local day `day` for every store (UTC window widened by a day on each side, then exact local date). */
const dayEvents = (day: string, tz: string) => dsql`
  select e.*, s.timezone as tz from page_events e join ${zones(tz)} on s.id = e.store_id
  where e.created_at >= ${addDays(day, -1)}::timestamptz and e.created_at < ${addDays(day, 2)}::timestamptz
    and (e.created_at at time zone s.timezone)::date = ${day}::date`

export async function rollupDay(day: string, tz?: string) {
  tz ??= await storeZones()
  const vid = dsql`coalesce(e.visitor_id, e.session_id)`
  await db.transaction(async (tx) => {
    await tx.execute(dsql`set local statement_timeout = '120s'`)
    await tx.execute(dsql`delete from traffic_daily where day = ${day}::date`)
    await tx.execute(dsql`delete from traffic_daily_dims where day = ${day}::date`)

    // Store totals ('' product) and per product, in one pass.
    await tx.execute(dsql`
      with e as materialized (${dayEvents(day, tz)})
      insert into traffic_daily (store_id, day, product_id, visitors, new_visitors, sessions, views, engaged, scrolled, clicked, started, checkouts)
      select e.store_id, ${day}::date, coalesce(e.product_id, ''),
        count(distinct ${vid}) filter (where e.event_type = 'page_view'),
        case when grouping(e.product_id) = 1 then
          count(distinct e.visitor_id) filter (where e.event_type = 'page_view' and e.visitor_id is not null and not exists (
            select 1 from page_events p where p.store_id = e.store_id and p.visitor_id = e.visitor_id and p.created_at < (${day}::date::timestamp at time zone e.tz)))
        else 0 end,
        count(distinct e.session_id) filter (where e.event_type = 'page_view'),
        count(*) filter (where e.event_type = 'page_view'),
        count(distinct e.session_id) filter (where e.event_type in ${ENGAGED}),
        count(distinct e.session_id) filter (where e.event_type in ('scroll_50', 'scroll_75', 'scroll_100')),
        count(distinct e.session_id) filter (where e.event_type in ('cta_click', 'whatsapp_click')),
        count(distinct e.session_id) filter (where e.event_type in ('form_focus', 'checkout_initiate')),
        count(distinct e.session_id) filter (where e.event_type = 'checkout_initiate')
      from e
      group by grouping sets ((e.store_id), (e.store_id, e.product_id))
      having grouping(e.product_id) = 1 or e.product_id is not null`)

    // Breakdowns from the first page view of each visit (it carries the source), plus visits per local hour.
    await tx.execute(dsql`
      with e as materialized (${dayEvents(day, tz)}),
      s as materialized (
        select distinct on (e.store_id, e.session_id) e.store_id, e.session_id, ${vid} as vid, e.tz, e.created_at,
          ${channelOf(dsql`e.utm_source`, dsql`e.utm_medium`, dsql`e.referrer`)} as channel, ${paidOf(dsql`e.utm_medium`)} as is_paid,
          coalesce(e.device_type, 'unknown') as device, coalesce(nullif(e.country, ''), 'XX') as country,
          ${hostOf(dsql`e.referrer`)} as host, e.utm_source, e.utm_campaign
        from e where e.event_type = 'page_view' order by e.store_id, e.session_id, e.created_at),
      d as (
        select store_id, 'channel' as dim, channel as key, vid, session_id, is_paid from s
        union all select store_id, 'device', device, vid, session_id, is_paid from s
        union all select store_id, 'country', country, vid, session_id, is_paid from s
        union all select store_id, 'referrer', left(host, 255), vid, session_id, is_paid from s where host is not null
        union all select store_id, 'campaign', left(coalesce(utm_source, '') || '|' || utm_campaign, 255), vid, session_id, is_paid from s where coalesce(utm_campaign, '') <> ''
        union all select store_id, 'hour', extract(hour from created_at at time zone tz)::int::text, vid, session_id, is_paid from s)
      insert into traffic_daily_dims (store_id, day, dim, key, visitors, sessions, paid_visitors)
      select store_id, ${day}::date, dim, key, count(distinct vid), count(distinct session_id), count(distinct vid) filter (where is_paid)
      from d group by store_id, dim, key`)
  })
  // Last day of a month: the month is closed, its exact unique visitors are stored.
  if (addDays(day, 1).slice(8) === '01') await rollupMonth(`${day.slice(0, 7)}-01`, tz)
}

export async function rollupMonth(month: string, tz?: string) {
  tz ??= await storeZones()
  const next = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 1)).toISOString().slice(0, 10)
  await db.transaction(async (tx) => {
    await tx.execute(dsql`set local statement_timeout = '300s'`)
    await tx.execute(dsql`delete from traffic_monthly where month = ${month}::date`)
    await tx.execute(dsql`
      with e as materialized (
        select e.store_id, e.product_id, coalesce(e.visitor_id, e.session_id) as vid, e.session_id
        from page_events e join ${zones(tz)} on s.id = e.store_id
        where e.event_type = 'page_view'
          and e.created_at >= ${addDays(month, -1)}::timestamptz and e.created_at < ${addDays(next, 1)}::timestamptz
          and (e.created_at at time zone s.timezone)::date >= ${month}::date and (e.created_at at time zone s.timezone)::date < ${next}::date)
      insert into traffic_monthly (store_id, month, product_id, visitors, sessions)
      select store_id, ${month}::date, coalesce(product_id, ''), count(distinct vid), count(distinct session_id)
      from e group by grouping sets ((store_id), (store_id, product_id))
      having grouping(product_id) = 1 or product_id is not null`)
  })
}

/** First day with visits (local dates may start one day earlier than UTC: margin of one day). */
async function firstDay(): Promise<string | null> {
  const [r] = (await db.execute(dsql`select to_char(min(created_at) - interval '1 day', 'YYYY-MM-DD') as d from page_events`)) as unknown as { d: string | null }[]
  return r?.d ?? null
}

export type RollupState = { backfillCursor: string | null; firstDay: string | null; complete: boolean }

/** History walk state: every day >= cursor is summarized. */
export async function rollupState(): Promise<RollupState> {
  const cursor = await getSetting<string | null>('traffic.rollupBackfill', null)
  const first = await firstDay()
  return { backfillCursor: cursor, firstDay: first, complete: !first || (cursor != null && cursor <= first) }
}

/** Hourly job: the last two days, then a slice of history. */
export async function runTrafficRollup() {
  const today = utcToday()
  const recent = [addDays(today, -1), addDays(today, -2)]
  const tz = await storeZones()
  for (const d of recent) await rollupDay(d, tz)

  const state = await rollupState()
  if (state.complete || !state.firstDay) return { recent, backfilled: 0 }
  let cursor = state.backfillCursor ?? recent[1]!
  let done = 0
  while (done < BACKFILL_DAYS_PER_RUN && cursor > state.firstDay) {
    cursor = addDays(cursor, -1)
    await rollupDay(cursor, tz)
    await setSetting('traffic.rollupBackfill', cursor)
    done++
  }
  if (done) console.log(`[traffic] historique résumé jusqu’au ${cursor} (${done} jour(s))`)
  return { recent, backfilled: done }
}
