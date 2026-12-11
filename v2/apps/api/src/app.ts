import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { secureHeaders } from 'hono/secure-headers'
import { IS_DEV_ENV } from './lib/dev-env'
import { authRoutes } from './routes/auth'
import { integrationRoutes } from './routes/integrations'
import { invitationRoutes } from './routes/invitations'
import { notificationRoutes, telegramWebhookRoutes } from './routes/notifications'
import { paymentRoutes } from './routes/payments'
import { publicRoutes } from './routes/public'
import { siteRoutes } from './routes/site'
import { reviewRoutes } from './routes/reviews'
import { referralRoutes } from './routes/referrals'
import { siteBetaRoutes } from './routes/site-beta'
import { announcementRoutes } from './routes/announcements'
import { activationRoutes } from './routes/activation'
import { storeRoutes } from './routes/stores'
import { adminRoutes } from './routes/admin'
import { billingRoutes } from './routes/billing'
import { apiKeyRoutes } from './routes/api-keys'
import { mcpRoutes } from './routes/mcp'
import type { AppEnv } from './lib/context'
import { HttpError } from './lib/errors'
import { ValidationError } from './lib/validate'
import { issuesToEnglish, toEnglish, wantsEnglish } from './lib/error-messages'
import { env, isProd } from './lib/env'
import { safeEqual } from './lib/crypto'
import { sql } from './db/client'
import { recordRequest, SLOW_MS } from './lib/metrics'

export const app = new Hono<AppEnv>()

if (!isProd && process.env.NODE_ENV !== 'test') app.use(logger())

/**
 * Metrics per route (super admin System page) and, in production, a log of writes, errors and slow requests
 * (visible in the Dokploy logs).
 */
const QUIET_WRITES = new Set(['/api/v1/track', '/api/v1/capi/checkout'])
const refusals = new Map<string, number>()
function countRefusal(route: string) {
  refusals.set(route, (refusals.get(route) ?? 0) + 1)
}
setInterval(() => {
  if (!refusals.size) return
  console.log(`[http] refusés par la limite anti-abus (dernière minute) : ${[...refusals].map(([r, n]) => `${r} ${n}`).join(', ')}`)
  refusals.clear()
}, 60_000).unref?.()

if (process.env.NODE_ENV !== 'test') {
  app.use('/api/*', async (c, next) => {
    const start = performance.now()
    await next()
    const ms = Math.round(performance.now() - start)
    const status = c.res.status
    recordRequest(`${c.req.method} ${c.req.routePath}`, ms, status)
    if (!isProd) return
    // Errors and slow requests: always, one line each.
    if (status >= 500 || ms >= SLOW_MS) return void console.log(`[http] ${c.req.method} ${c.req.path} ${status} ${ms}ms`)
    // Refusals by the rate limiter: counted, one summary line per minute (a flood must not drown the logs).
    if (status === 429) return void countRefusal(`${c.req.method} ${c.req.routePath}`)
    // Writes are logged, except high-volume beacons (visit tracking, Meta checkout): those are in the System page.
    if (c.req.method !== 'GET' && c.req.method !== 'HEAD' && !QUIET_WRITES.has(c.req.routePath)) console.log(`[http] ${c.req.method} ${c.req.path} ${status} ${ms}ms`)
  })
}
app.use(secureHeaders())
// Environnement de test (zurisell.dev) : rien n'est indexé. Reconnu à l'adresse, donc inactif en prod.
if (IS_DEV_ENV)
  app.use(async (c, next) => {
    await next()
    c.header('X-Robots-Tag', 'noindex, nofollow')
  })

// Derrière le Worker : seules les requêtes portant le secret partagé sont acceptées.
if (env.EDGE_SECRET) {
  const secret = env.EDGE_SECRET
  app.use('/api/*', async (c, next) => {
    if (c.req.path === '/api/health') return next()
    if (!safeEqual(c.req.header('x-edge-secret') ?? '', secret)) return c.json({ error: wantsEnglish(c) ? 'Direct access not allowed' : 'Accès direct interdit', code: 'edge_only' }, 403)
    await next()
  })
}

app.get('/api/health', async (c) => {
  await sql`select 1`
  return c.json({ ok: true })
})

const api = new Hono<AppEnv>().route('/auth', authRoutes).route('/stores', storeRoutes).route('/admin', adminRoutes).route('/reviews', reviewRoutes).route('/referrals', referralRoutes).route('/site-beta', siteBetaRoutes).route('/announcements', announcementRoutes).route('/seller', activationRoutes).route('/billing', billingRoutes).route('/invitations', invitationRoutes).route('/notifications', notificationRoutes).route('/api-keys', apiKeyRoutes).route('/mcp', mcpRoutes).route('/v1', publicRoutes).route('/v1', siteRoutes).route('/v1', paymentRoutes).route('/v1', integrationRoutes).route('/v1', telegramWebhookRoutes)
app.route('/api', api)

app.notFound((c) => c.json({ error: wantsEnglish(c) ? 'Route not found' : 'Route introuvable', code: 'not_found' }, 404))

app.onError((err, c) => {
  // Tableau de bord en anglais (x-zuri-lang: en) : message traduit, code inchangé.
  const en = wantsEnglish(c)
  const msg = (message: string, code?: string) => (en ? toEnglish(message, code) : message)
  if (err instanceof ValidationError) return c.json({ error: msg(err.message, err.code), code: err.code, issues: en ? issuesToEnglish(err.issues) : err.issues }, 422)
  if (err instanceof HttpError) return c.json({ error: msg(err.message, err.code), code: err.code }, err.status)
  // Violation d'unicité Postgres non anticipée → 409 plutôt que 500.
  if ((err as { code?: string }).code === '23505') return c.json({ error: msg('Cette valeur existe déjà', 'conflict'), code: 'conflict' }, 409)
  console.error(err)
  return c.json({ error: msg('Erreur interne', 'internal'), code: 'internal' }, 500)
})

export type AppType = typeof api
