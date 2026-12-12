import { paymentProviderSchema } from '@zuri/shared'
import { eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db/client'
import { stores } from '../db/schema'
import type { AppEnv } from '../lib/context'
import { notFound } from '../lib/errors'
import { perToken, rateLimit } from '../lib/rate-limit'
import { v } from '../lib/validate'
import { availableNetworks, confirmOtp, initiatePayment, paymentOptions, paymentStatus, type PayInput } from '../payments/service'
import { ingestWebhook } from '../payments/webhooks'
import { createPoSession, handlePoWebhook } from '../services/po'

const tokenParam = z.object({ token: z.string().min(20).max(64) })

/** Mobile Money (the default, as before): country and network. Card and wallet: the provider, optional. */
const payBody = z.union([
  z.object({ method: z.literal('mobile_money').optional(), country: z.string().length(2).toUpperCase(), network: z.string().min(2).max(20).toLowerCase(), phone: z.string().trim().min(6).max(25).optional() }),
  z.object({ method: z.enum(['card', 'wallet']), provider: paymentProviderSchema.optional(), country: z.string().length(2).toUpperCase().optional() }),
])

export const paymentRoutes = new Hono<AppEnv>()
  .get('/stores/:slug/payment-networks', async (c) => {
    const [store] = await db.select({ id: stores.id }).from(stores).where(eq(stores.slug, c.req.param('slug'))).limit(1)
    if (!store) throw notFound('Boutique')
    c.header('Cache-Control', 'public, max-age=60')
    return c.json(await availableNetworks(store.id))
  })
  /** Everything the checkout can offer: Mobile Money networks by country, and bank card. */
  .get('/stores/:slug/payment-options', async (c) => {
    const [store] = await db.select({ id: stores.id }).from(stores).where(eq(stores.slug, c.req.param('slug'))).limit(1)
    if (!store) throw notFound('Boutique')
    c.header('Cache-Control', 'public, max-age=60')
    return c.json(await paymentOptions(store.id))
  })
  .post(
    '/orders/:token/pay',
    rateLimit({ key: 'pay', limit: 10, windowSec: 600, per: perToken, ipLimit: 300 }),
    v('param', tokenParam),
    v('json', payBody),
    async (c) => {
      const body = c.req.valid('json')
      const input: PayInput = 'network' in body ? { ...body, method: 'mobile_money' } : body
      return c.json(await initiatePayment(c.req.valid('param').token, input))
    },
  )
  .post('/orders/:token/otp', rateLimit({ key: 'otp', limit: 10, windowSec: 600 }), v('param', tokenParam), v('json', z.object({ otp: z.string().trim().min(3).max(12) })), async (c) =>
    c.json(await confirmOtp(c.req.valid('param').token, c.req.valid('json').otp)),
  )
  .get('/orders/:token/payment-status', rateLimit({ key: 'pstatus', limit: 60, windowSec: 300, per: perToken, ipLimit: 3000 }), v('param', tokenParam), async (c) => {
    c.header('Cache-Control', 'no-store')
    return c.json(await paymentStatus(c.req.valid('param').token))
  })
  /** Payment Orchestrator : session de paiement (montant calculé côté serveur), à ouvrir avec le widget ou en redirection. */
  .post('/orders/:token/po-session', rateLimit({ key: 'po-session', limit: 20, windowSec: 600, per: perToken, ipLimit: 400 }), v('param', tokenParam), async (c) => {
    c.header('Cache-Control', 'no-store')
    const body = (await c.req.json().catch(() => ({}))) as { fresh?: unknown }
    return c.json(await createPoSession(c.req.valid('param').token, { fresh: body?.fresh === true }))
  })
  /**
   * Webhooks Payment Orchestrator (corps BRUT pour la signature) : URL propre à la boutique (recommandée,
   * affichée dans Paramètres > Paiements) ou URL globale (compte de la plateforme).
   */
  .post('/webhooks/payment-orchestrator/:webhookToken', async (c) => {
    const status = await handlePoWebhook(await c.req.text(), c.req.header('x-po-signature'), c.req.param('webhookToken'))
    return c.json({ received: status === 200 }, status as 200 | 400 | 500)
  })
  .post('/webhooks/payment-orchestrator', async (c) => {
    const status = await handlePoWebhook(await c.req.text(), c.req.header('x-po-signature'))
    return c.json({ received: status === 200 }, status as 200 | 400 | 500)
  })
  /** Whop account of the platform (subscriptions paid by card): signed, answered at once. */
  .post('/webhooks/whop-billing/:token', async (c) => {
    const raw = await c.req.text().catch(() => '')
    const { handleWhopBillingWebhook } = await import('../services/billing-whop')
    const status = await handleWhopBillingWebhook(c.req.param('token'), raw, (n) => c.req.header(n))
    return c.json({ received: status === 200 }, status)
  })
  /**
   * URL de webhook par compte : /webhooks/:provider/:webhookToken. The delivery is stored and processed by the
   * worker (payments/webhooks.ts): the answer is immediate, and always 200 (no oracle on tokens).
   */
  .post('/webhooks/:provider/:webhookToken', v('param', z.object({ provider: paymentProviderSchema, webhookToken: z.string().min(16).max(64) })), async (c) => {
    const { provider, webhookToken } = c.req.valid('param')
    // Corps brut gardé : certaines signatures (Chariow) se calculent sur les octets reçus.
    const raw = await c.req.text().catch(() => '')
    try {
      await ingestWebhook(provider, webhookToken, raw, c.req.header())
    } catch (e) {
      console.error(`[webhook ${provider}]`, e)
      // Not stored: the provider must send it again.
      return c.text('Retry later', 503)
    }
    return c.text('OK')
  })
