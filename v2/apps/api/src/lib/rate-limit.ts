import type { Context } from 'hono'
import { createMiddleware } from 'hono/factory'
import { timingSafeEqual } from 'node:crypto'
import { IS_DEV_ENV } from './dev-env'
import { env } from './env'
import { HttpError } from './errors'

/**
 * In-memory limiter (fixed window), enough for one API instance.
 * Behind the Cloudflare Worker, the real IP comes from CF-Connecting-IP.
 *
 * Mobile operators in Africa put thousands of subscribers behind the same public IP (CGNAT). A per-IP
 * limit alone would block real buyers during a big ad campaign. So buyer-facing routes keep a WIDE per-IP
 * limit (anti-flood safety net) and count the real limit per order, phone number or session (`per`).
 */
const buckets = new Map<string, { count: number; resetAt: number }>()

setInterval(() => {
  const now = Date.now()
  for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k)
}, 60_000).unref?.()

export function clientIp(header: (name: string) => string | undefined): string {
  // x-zuri-client-ip: the visitor's address relayed by our Worker (Cloudflare replaces cf-connecting-ip on Worker
  // subrequests with the Worker's address, shared by all visitors). Behind EDGE_SECRET, only the Worker reaches the API.
  return header('x-zuri-client-ip') ?? header('cf-connecting-ip') ?? header('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
}

/** Dev only: a load test carrying the secret key skips the limits (see LOADTEST_KEY). Always false in production. */
const LOADTEST = IS_DEV_ENV && env.LOADTEST_KEY ? Buffer.from(env.LOADTEST_KEY) : null
export function isLoadTest(c: Context): boolean {
  if (!LOADTEST) return false
  const k = Buffer.from(c.req.header('x-loadtest-key') ?? '')
  return k.length === LOADTEST.length && timingSafeEqual(k, LOADTEST)
}

/** Counts one hit; returns the seconds to wait when the limit is exceeded, otherwise null. */
export function hit(id: string, limit: number, windowSec: number): number | null {
  const now = Date.now()
  let b = buckets.get(id)
  if (!b || b.resetAt < now) {
    b = { count: 0, resetAt: now + windowSec * 1000 }
    buckets.set(id, b)
  }
  b.count++
  return b.count > limit ? Math.ceil((b.resetAt - now) / 1000) : null
}

function tooMany(c: Context, retryAfter: number): never {
  c.header('Retry-After', String(retryAfter))
  throw new HttpError(429, 'Trop de tentatives, réessayez plus tard', 'rate_limited')
}

/** Throws a 429 when the identity went over its limit (for limits counted inside a handler, e.g. per phone). */
export function limitOrThrow(c: Context, key: string, identity: string, limit: number, windowSec: number) {
  if (process.env.NODE_ENV === 'test' || isLoadTest(c)) return
  const wait = hit(`${key}:${identity}`, limit, windowSec)
  if (wait != null) tooMany(c, wait)
}

export const rateLimit = (opts: {
  key: string
  limit: number
  windowSec: number
  /** Real limit counted per identity (order token, session...) instead of per IP; `limit` then applies to it. */
  per?: (c: Context) => string | undefined
  /** With `per`: wide per-IP safety net (default 10x the limit). */
  ipLimit?: number
}) =>
  createMiddleware(async (c, next) => {
    if (process.env.NODE_ENV === 'test' || isLoadTest(c)) return next()
    const ip = clientIp((n) => c.req.header(n))
    const who = opts.per?.(c)
    if (opts.per) {
      const ipWait = hit(`${opts.key}:ip:${ip}`, opts.ipLimit ?? opts.limit * 10, opts.windowSec)
      if (ipWait != null) tooMany(c, ipWait)
      if (who) {
        const wait = hit(`${opts.key}:id:${who}`, opts.limit, opts.windowSec)
        if (wait != null) tooMany(c, wait)
      }
    } else {
      const wait = hit(`${opts.key}:${ip}`, opts.limit, opts.windowSec)
      if (wait != null) tooMany(c, wait)
    }
    await next()
  })

/** `per` helper: the `:token` route parameter (one order). */
export const perToken = (c: Context) => c.req.param('token')
