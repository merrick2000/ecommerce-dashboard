/**
 * Request metrics kept in memory since the process started: count, errors and duration per route.
 * Read by the super admin System page to spot slow pages before sellers complain.
 */
type RouteStat = { count: number; errors: number; totalMs: number; maxMs: number; slow: number; buckets: number[] }

/** Duration buckets (ms) for an approximate p95. */
const BOUNDS = [25, 50, 100, 200, 400, 800, 1600, 3200, 6400, Infinity]
const routes = new Map<string, RouteStat>()
export const startedAt = Date.now()
export const SLOW_MS = 1000

export function recordRequest(route: string, ms: number, status: number) {
  let r = routes.get(route)
  if (!r) {
    if (routes.size > 500) return
    r = { count: 0, errors: 0, totalMs: 0, maxMs: 0, slow: 0, buckets: BOUNDS.map(() => 0) }
    routes.set(route, r)
  }
  r.count++
  r.totalMs += ms
  if (ms > r.maxMs) r.maxMs = ms
  if (ms >= SLOW_MS) r.slow++
  if (status >= 500) r.errors++
  r.buckets[BOUNDS.findIndex((b) => ms <= b)]!++
}

function p95(r: RouteStat) {
  const target = r.count * 0.95
  let seen = 0
  for (const [i, n] of r.buckets.entries()) {
    seen += n
    if (seen >= target) return BOUNDS[i] === Infinity ? r.maxMs : BOUNDS[i]!
  }
  return r.maxMs
}

export function requestMetrics(limit = 25) {
  const rows = [...routes.entries()].map(([route, r]) => ({ route, count: r.count, errors: r.errors, avgMs: Math.round(r.totalMs / r.count), p95Ms: p95(r), maxMs: Math.round(r.maxMs), slow: r.slow }))
  const total = rows.reduce((s, r) => s + r.count, 0)
  return {
    total,
    errors: rows.reduce((s, r) => s + r.errors, 0),
    slow: rows.reduce((s, r) => s + r.slow, 0),
    /** Slowest first (p95), then busiest. */
    routes: rows.sort((a, b) => b.p95Ms - a.p95Ms || b.count - a.count).slice(0, limit),
    busiest: [...rows].sort((a, b) => b.count - a.count).slice(0, 10),
  }
}
