/**
 * Super admin System page: health of the API process, the database and the background queues.
 * Read-only, cheap queries (catalog views), safe to refresh every 30 s.
 */
import { sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { env } from '../lib/env'
import { requestMetrics, SLOW_MS, startedAt } from '../lib/metrics'
import { trackQueueLength, trackStats } from './track-buffer'
import { trafficRetentionDays } from './traffic-retention'
import { rollupState } from './traffic-rollup'

type Row = Record<string, unknown>
const rows = async (q: ReturnType<typeof dsql>) => (await db.execute(q)) as unknown as Row[]

export async function systemHealth() {
  const t0 = performance.now()
  await db.execute(dsql`select 1`)
  const pingMs = Math.round((performance.now() - t0) * 10) / 10

  const [conn] = await rows(dsql`
    select
      (select setting::int from pg_settings where name = 'max_connections') as max,
      count(*)::int as total,
      count(*) filter (where state = 'active')::int as active,
      count(*) filter (where state = 'idle')::int as idle,
      count(*) filter (where state like 'idle in transaction%')::int as idle_in_tx,
      count(*) filter (where wait_event_type = 'Lock')::int as waiting_lock,
      coalesce(max(extract(epoch from now() - query_start)) filter (where state = 'active' and query not ilike '%pg_stat_activity%'), 0)::float as longest_active_s
    from pg_stat_activity where datname = current_database()`)

  const [size] = await rows(dsql`select pg_database_size(current_database())::bigint as bytes`)
  const tables = await rows(dsql`
    select c.relname as name, pg_total_relation_size(c.oid)::bigint as bytes, coalesce(s.n_live_tup, 0)::bigint as rows,
      coalesce(s.seq_scan, 0)::bigint as seq_scans, coalesce(s.idx_scan, 0)::bigint as idx_scans
    from pg_class c join pg_namespace n on n.oid = c.relnamespace left join pg_stat_user_tables s on s.relid = c.oid
    where c.relkind = 'r' and n.nspname = 'public'
    order by pg_total_relation_size(c.oid) desc limit 12`)

  const [cache] = await rows(dsql`
    select case when sum(blks_hit) + sum(blks_read) = 0 then 1 else sum(blks_hit)::float / (sum(blks_hit) + sum(blks_read)) end as ratio
    from pg_stat_database where datname = current_database()`)

  // Slowest queries: only if the pg_stat_statements extension is installed on the server.
  let slowQueries: Row[] | null = null
  try {
    slowQueries = await rows(dsql`
      select left(regexp_replace(query, '\\s+', ' ', 'g'), 220) as query, calls::bigint as calls,
        round(mean_exec_time::numeric, 1)::float as mean_ms, round(total_exec_time::numeric / 1000, 1)::float as total_s
      from pg_stat_statements where dbid = (select oid from pg_database where datname = current_database())
      order by total_exec_time desc limit 10`)
  } catch {
    slowQueries = null
  }

  // Background queues (pg-boss): waiting, running, failed in the last 24 h.
  let queues: Row[] = []
  try {
    queues = await rows(dsql`
      select name,
        count(*) filter (where state in ('created', 'retry'))::int as waiting,
        count(*) filter (where state = 'active')::int as running,
        count(*) filter (where state = 'failed' and completed_on > now() - interval '24 hours')::int as failed_24h,
        count(*) filter (where state = 'completed' and completed_on > now() - interval '24 hours')::int as done_24h,
        coalesce(max(extract(epoch from now() - created_on)) filter (where state in ('created', 'retry') and start_after <= now()), 0)::float as oldest_waiting_s
      from pgboss.job group by name order by waiting desc, name`)
  } catch {
    queues = []
  }

  const mem = process.memoryUsage()
  return {
    api: { uptimeS: Math.round((Date.now() - startedAt) / 1000), rssMb: Math.round(mem.rss / 1048576), heapMb: Math.round(mem.heapUsed / 1048576), poolMax: env.DB_POOL_MAX, slowMs: SLOW_MS },
    requests: requestMetrics(),
    db: {
      pingMs,
      sizeBytes: Number(size?.bytes ?? 0),
      cacheHitRatio: Number(cache?.ratio ?? 1),
      connections: { max: Number(conn?.max ?? 0), total: Number(conn?.total ?? 0), active: Number(conn?.active ?? 0), idle: Number(conn?.idle ?? 0), idleInTx: Number(conn?.idle_in_tx ?? 0), waitingLock: Number(conn?.waiting_lock ?? 0), longestActiveS: Math.round(Number(conn?.longest_active_s ?? 0)) },
      tables: tables.map((r) => ({ name: String(r.name), bytes: Number(r.bytes), rows: Number(r.rows), seqScans: Number(r.seq_scans), idxScans: Number(r.idx_scans) })),
      slowQueries: slowQueries?.map((r) => ({ query: String(r.query), calls: Number(r.calls), meanMs: Number(r.mean_ms), totalS: Number(r.total_s) })) ?? null,
    },
    queues: queues.map((r) => ({ name: String(r.name), waiting: Number(r.waiting), running: Number(r.running), failed24h: Number(r.failed_24h), done24h: Number(r.done_24h), oldestWaitingS: Math.round(Number(r.oldest_waiting_s)) })),
    traffic: {
      buffered: trackQueueLength(),
      ...trackStats,
      retentionDays: await trafficRetentionDays(),
      rollup: await rollupState(),
      partitions: Number(((await rows(dsql`select count(*)::int as n from pg_inherits where inhparent = 'page_events'::regclass`))[0] ?? {}).n ?? 0),
      inDefault: Number(((await rows(dsql`select count(*)::int as n from page_events_default`))[0] ?? {}).n ?? 0),
    },
  }
}
