import { PAYMENT_PROVIDERS, paymentProviderSchema, poSettingsSchema, type PaymentProvider } from '@zuri/shared'
import { po, PoError } from '../services/po'
import { and, eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { HttpError } from '../lib/errors'
import { assertFeature, planForStore, resolveFeatures } from '../services/platform'
import { z } from 'zod'
import { db } from '../db/client'
import { paymentAccounts } from '../db/schema'
import { requirePermission } from '../lib/auth'
import { logActivity } from '../services/activity'
import type { AppEnv } from '../lib/context'
import { decryptJson, encryptJson, randomToken } from '../lib/crypto'
import { env } from '../lib/env'
import { v } from '../lib/validate'
import { connectStripe, disconnectStripe, StripeApiError, stripeKeyMode, type StripeConnection } from '../payments/providers/stripe'
import { connectPaypal, disconnectPaypal, PaypalApiError, type PaypalConnection } from '../payments/providers/paypal'
import { connectWhop, disconnectWhop, WhopApiError, type WhopConnection } from '../payments/providers/whop'
import { webhookUrl } from '../payments/service'
import { applyForSubaccount, sellerView, subaccountLink } from '../services/whop-subaccounts'
import { clientIp, rateLimit } from '../lib/rate-limit'

/** Champs attendus par provider (les noms correspondent aux docs des providers). */
export const PROVIDER_FIELDS: Record<PaymentProvider, string[]> = {
  orchestrator: ['secretKey', 'webhookSecret'],
  feexpay: ['apiKey', 'shopId'],
  fedapay: ['apiKey', 'webhookSecret'],
  paydunya: ['masterKey', 'publicKey', 'privateKey', 'token'],
  pawapay: ['apiKey'],
  chariow: ['apiKey', 'webhookSecret'],
  maketou: ['apiKey'],
  // The webhook secret is created by Zuri in the seller's account (connectStripe), never typed.
  stripe: ['secretKey'],
  // The webhook id is created by Zuri in the seller's PayPal app (connectPaypal), never typed.
  paypal: ['clientId', 'clientSecret'],
  // The webhook (and its secret) is created by Zuri in the seller's Whop account (connectWhop), never typed.
  whop: ['apiKey', 'companyId'],
  // Set by Zuri on approval (services/whop-subaccounts.ts), never typed by the seller.
  whop_platform: [],
}

type Mode = 'sandbox' | 'live'
type Creds = Partial<Record<Mode, Record<string, string>>>
type StripeMeta = Partial<Record<Mode, StripeConnection>>
type PaypalMeta = Partial<Record<Mode, PaypalConnection>>
type WhopMeta = Partial<Record<Mode, WhopConnection>>

const CARD_PLAN_MESSAGE = 'La carte bancaire et PayPal sont inclus à partir de la formule Pro.'

/**
 * Whop: API key and company id (biz_..., in the address of the Whop dashboard), per mode. Changed credentials are
 * checked with Whop and the notifications are set up in the seller's account; removed ones take them away.
 */
async function applyWhopCredentials(body: z.infer<typeof updateSchema>, before: Creds, creds: Creds, meta: WhopMeta, hookUrl: string, cardAllowed: boolean) {
  for (const m of ['sandbox', 'live'] as const) {
    const prev = before[m] ?? {}
    const cur = creds[m] ?? {}
    if (cur.companyId && !/^biz_[A-Za-z0-9]{6,40}$/.test(cur.companyId)) throw new HttpError(422, 'L’identifiant d’entreprise Whop commence par biz_ (dans l’adresse de ton tableau de bord Whop).', 'whop_company_format')
    if (prev.apiKey === cur.apiKey && prev.companyId === cur.companyId) continue
    if (!cur.apiKey || !cur.companyId) {
      if (prev.apiKey && prev.webhookId) await disconnectWhop(m, prev.apiKey, prev.webhookId)
      delete cur.webhookId
      delete cur.webhookSecret
      creds[m] = cur
      delete meta[m]
      continue
    }
    if (!cardAllowed) throw new HttpError(402, CARD_PLAN_MESSAGE, 'plan_feature')
    let r: Awaited<ReturnType<typeof connectWhop>>
    try {
      r = await connectWhop(m, { apiKey: cur.apiKey, companyId: cur.companyId }, hookUrl, prev.apiKey === cur.apiKey ? prev.webhookId : null)
    } catch (e) {
      if (e instanceof WhopApiError && e.status === 401) throw new HttpError(422, m === 'live' ? 'Whop refuse cette clé. Vérifie qu’elle vient de whop.com (pas du bac à sable) et qu’elle est copiée en entier.' : 'Whop refuse cette clé. En mode test, la clé vient de sandbox.whop.com.', 'whop_key_invalid')
      if (e instanceof WhopApiError && (e.status === 403 || e.status === 404)) throw new HttpError(422, 'Whop refuse l’accès : vérifie l’identifiant biz_ et donne à la clé les droits paiements, paiements par lien (checkout) et webhooks.', 'whop_key_permissions')
      if (e instanceof WhopApiError) throw new HttpError(422, `Whop : ${e.message}`, 'whop_error')
      throw new HttpError(503, 'Whop ne répond pas pour le moment. Réessaie dans un instant.', 'whop_unreachable')
    }
    if (prev.apiKey && prev.webhookId && prev.apiKey !== cur.apiKey) await disconnectWhop(m, prev.apiKey, prev.webhookId)
    cur.webhookId = r.webhookId
    cur.webhookSecret = r.webhookSecret
    creds[m] = cur
    meta[m] = { companyId: cur.companyId, name: r.name, webhook: true, connectedAt: new Date().toISOString() }
  }
  if (body.enabled && !(creds[body.mode]?.apiKey && creds[body.mode]?.companyId)) throw new HttpError(422, 'Colle la clé API et l’identifiant biz_ Whop du mode choisi avant d’activer Whop.', 'whop_credentials_missing')
}

/**
 * PayPal: client ID and secret of the seller's REST app, per mode. Changed credentials are checked with PayPal and
 * the notifications are set up in the seller's app; credentials of another app take their old notifications away.
 */
async function applyPaypalCredentials(body: z.infer<typeof updateSchema>, before: Creds, creds: Creds, meta: PaypalMeta, hookUrl: string, cardAllowed: boolean) {
  for (const m of ['sandbox', 'live'] as const) {
    const prev = before[m] ?? {}
    const cur = creds[m] ?? {}
    if (prev.clientId === cur.clientId && prev.clientSecret === cur.clientSecret) continue
    if (!cur.clientId || !cur.clientSecret) {
      if (prev.webhookId) await disconnectPaypal(m, prev)
      delete cur.webhookId
      creds[m] = cur
      delete meta[m]
      continue
    }
    if (!cardAllowed) throw new HttpError(402, CARD_PLAN_MESSAGE, 'plan_feature')
    let r: Awaited<ReturnType<typeof connectPaypal>>
    try {
      r = await connectPaypal(m, { clientId: cur.clientId, clientSecret: cur.clientSecret }, hookUrl)
    } catch (e) {
      if (e instanceof PaypalApiError && e.code === 'wrong_mode')
        throw new HttpError(422, m === 'live' ? 'Ces identifiants sont ceux du mode Sandbox (test). Colle-les dans les clés de test, ou prends ceux de l’onglet Live sur developer.paypal.com.' : 'Ces identifiants sont ceux du mode Live (production). Colle-les dans les clés de production, ou prends ceux de l’onglet Sandbox.', 'paypal_wrong_mode')
      if (e instanceof PaypalApiError) throw new HttpError(422, 'PayPal refuse ces identifiants. Vérifie le Client ID et le Secret, copiés en entier.', 'paypal_credentials_invalid')
      throw new HttpError(503, 'PayPal ne répond pas pour le moment. Réessaie dans un instant.', 'paypal_unreachable')
    }
    // Another app: its notifications to Zuri are removed. Same app (secret renewed): the same webhook is reused.
    if (prev.webhookId && prev.clientId !== cur.clientId) await disconnectPaypal(m, prev)
    if (r.webhookId) cur.webhookId = r.webhookId
    else delete cur.webhookId
    creds[m] = cur
    meta[m] = r.connection
  }
  if (body.enabled && !(creds[body.mode]?.clientId && creds[body.mode]?.clientSecret)) throw new HttpError(422, 'Colle le Client ID et le Secret PayPal du mode choisi avant d’activer PayPal.', 'paypal_credentials_missing')
}

/**
 * Stripe: the seller pastes one secret key. Its prefix says its mode (sk_test_ or sk_live_, rk_ for a restricted
 * key), Zuri checks it with Stripe and sets up the notifications in the seller's account. A replaced or removed key
 * takes its notifications with it.
 */
async function applyStripeKeys(body: z.infer<typeof updateSchema>, creds: Creds, meta: StripeMeta, hookUrl: string, cardAllowed: boolean) {
  const keys: Partial<Record<Mode, string | null>> = {}
  for (const m of ['sandbox', 'live'] as const) {
    const val = body[m]?.secretKey
    if (val === null) keys[m] = null
    else if (typeof val === 'string' && val.trim()) {
      const key = val.trim()
      const mode = stripeKeyMode(key)
      if (!mode) throw new HttpError(422, key.startsWith('pk_') ? 'C’est la clé publiable (pk_). Colle la clé secrète, qui commence par sk_test_ ou sk_live_.' : 'La clé secrète Stripe commence par sk_test_ ou sk_live_.', 'stripe_key_format')
      keys[mode] = key
    }
  }
  for (const [m, key] of Object.entries(keys) as [Mode, string | null][]) {
    const prev = creds[m]
    if (key === null) {
      if (prev?.secretKey) await disconnectStripe(prev.secretKey, prev.webhookEndpointId)
      creds[m] = {}
      delete meta[m]
      continue
    }
    if (prev?.secretKey === key) continue
    if (!cardAllowed) throw new HttpError(402, CARD_PLAN_MESSAGE, 'plan_feature')
    let r: Awaited<ReturnType<typeof connectStripe>>
    try {
      r = await connectStripe(key, hookUrl)
    } catch (e) {
      if (e instanceof StripeApiError) throw new HttpError(422, e.status === 401 ? 'Stripe refuse cette clé. Vérifie que tu as copié la clé secrète en entier.' : `Stripe : ${e.message}`, 'stripe_key_invalid')
      throw new HttpError(503, 'Stripe ne répond pas pour le moment. Réessaie dans un instant.', 'stripe_unreachable')
    }
    if (prev?.secretKey) await disconnectStripe(prev.secretKey, prev.webhookEndpointId)
    creds[m] = { secretKey: key, ...(r.webhookSecret ? { webhookSecret: r.webhookSecret } : {}), ...(r.webhookEndpointId ? { webhookEndpointId: r.webhookEndpointId } : {}) }
    meta[m] = r.connection
  }
  // Turned on without a key for the chosen mode while the other mode has one: the mode of the key wins.
  if (body.enabled && !creds[body.mode]?.secretKey) {
    const other = body.mode === 'live' ? 'sandbox' : 'live'
    if (creds[other]?.secretKey) body.mode = other
    else throw new HttpError(422, 'Colle ta clé secrète Stripe avant d’activer la carte bancaire.', 'stripe_key_missing')
  }
}

const mask = (s: string) => (s.length <= 6 ? '••••' : `${s.slice(0, 3)}••••${s.slice(-3)}`)

const updateSchema = z.object({
  enabled: z.boolean(),
  mode: z.enum(['sandbox', 'live']),
  /** Valeur vide ou absente = on garde la valeur existante. `null` = effacer. */
  sandbox: z.record(z.string(), z.string().max(500).nullable()).optional(),
  live: z.record(z.string(), z.string().max(500).nullable()).optional(),
  /** Réglages non secrets (Payment Orchestrator : mode du widget, langue, pays et opérateurs autorisés). */
  settings: poSettingsSchema.optional(),
})

export const paymentAccountRoutes = new Hono<AppEnv>()
  .use(requirePermission('payments.manage'))
  .get('/', async (c) => {
    const rows = await db.select().from(paymentAccounts).where(eq(paymentAccounts.storeId, c.get('store').id))
    const cardAllowed = (await planForStore(c.get('store').id)).features.cardPayments
    return c.json(
      // The Zuri subaccount has its own block (request, approval), never typed keys.
      PAYMENT_PROVIDERS.filter((p) => p !== 'whop_platform').map((provider) => {
        const row = rows.find((r) => r.provider === provider)
        const creds = decryptJson<Creds>(row?.credentialsEnc, {})
        const describe = (m: 'sandbox' | 'live') => Object.fromEntries(PROVIDER_FIELDS[provider].map((f) => [f, creds[m]?.[f] ? mask(creds[m]![f]!) : null]))
        return {
          provider,
          enabled: row?.enabled ?? false,
          mode: row?.mode ?? 'sandbox',
          fields: PROVIDER_FIELDS[provider],
          sandbox: describe('sandbox'),
          live: describe('live'),
          // URL de webhook propre à cette boutique : à coller dans le dashboard du provider.
          webhookUrl: row ? (provider === 'orchestrator' ? `${env.APP_URL}/api/v1/webhooks/payment-orchestrator/${row.webhookToken}` : `${env.APP_URL}/api/v1/webhooks/${provider}/${row.webhookToken}`) : null,
          settings: provider === 'orchestrator' ? poSettingsSchema.parse(row?.settings ?? {}) : null,
          ...(provider === 'stripe' || provider === 'paypal' || provider === 'whop' ? { connection: ((row?.settings as Record<string, unknown> | null)?.[provider] ?? {}) as StripeMeta | PaypalMeta | WhopMeta, locked: cardAllowed ? null : ('plan' as const) } : {}),
        }
      }),
    )
  })
  .put('/:provider', v('param', z.object({ provider: paymentProviderSchema })), v('json', updateSchema), async (c) => {
    const storeId = c.get('store').id
    const { provider } = c.req.valid('param')
    const body = c.req.valid('json')
    if (provider === 'whop_platform') throw new HttpError(403, 'La carte via Zuri s’active par une demande, depuis le bloc dédié.', 'subaccount_managed')
    if (!(await resolveFeatures(c.get('user'))).onlinePayments) throw new HttpError(403, 'Les paiements en ligne ne sont pas encore ouverts sur ton compte. Le paiement à la livraison reste disponible.', 'online_payments_disabled')
    const plan = await planForStore(storeId)
    await assertFeature(plan, 'onlinePayments')
    const [row] = await db.select().from(paymentAccounts).where(and(eq(paymentAccounts.storeId, storeId), eq(paymentAccounts.provider, provider))).limit(1)
    const creds = decryptJson<Creds>(row?.credentialsEnc, {})
    const before: Creds = structuredClone(creds)
    const webhookToken = row?.webhookToken ?? randomToken(24)
    let extraSettings: Record<string, unknown> | null = null
    if (provider === 'stripe') {
      // A store whose plan no longer includes the card can still turn it off or remove its key.
      if (body.enabled && !plan.features.cardPayments) throw new HttpError(402, CARD_PLAN_MESSAGE, 'plan_feature')
      const meta: StripeMeta = { ...((row?.settings as { stripe?: StripeMeta } | null)?.stripe ?? {}) }
      await applyStripeKeys(body, creds, meta, webhookUrl(provider, webhookToken), plan.features.cardPayments)
      extraSettings = { stripe: meta }
    }
    for (const m of ['sandbox', 'live'] as const) {
      if (provider === 'stripe') break
      const incoming = body[m]
      if (!incoming) continue
      const current = { ...(creds[m] ?? {}) }
      for (const field of PROVIDER_FIELDS[provider]) {
        const val = incoming[field]
        if (val === null) delete current[field]
        else if (typeof val === 'string' && val.trim() !== '') current[field] = val.trim()
      }
      creds[m] = current
    }
    if (provider === 'paypal') {
      if (body.enabled && !plan.features.cardPayments) throw new HttpError(402, CARD_PLAN_MESSAGE, 'plan_feature')
      const meta: PaypalMeta = { ...((row?.settings as { paypal?: PaypalMeta } | null)?.paypal ?? {}) }
      await applyPaypalCredentials(body, before, creds, meta, webhookUrl(provider, webhookToken), plan.features.cardPayments)
      extraSettings = { paypal: meta }
    }
    if (provider === 'whop') {
      if (body.enabled && !plan.features.cardPayments) throw new HttpError(402, CARD_PLAN_MESSAGE, 'plan_feature')
      const meta: WhopMeta = { ...((row?.settings as { whop?: WhopMeta } | null)?.whop ?? {}) }
      await applyWhopCredentials(body, before, creds, meta, webhookUrl(provider, webhookToken), plan.features.cardPayments)
      extraSettings = { whop: meta }
    }
    if (provider === 'orchestrator') {
      // Le préfixe de la clé dit son mode : une clé collée sous le mauvais onglet est rangée au bon endroit
      // (avec le secret de webhook saisi au même endroit), au lieu d'être refusée.
      for (const [from, to, prefix] of [['live', 'sandbox', 'sk_test_'], ['sandbox', 'live', 'sk_live_']] as const) {
        const k = creds[from]?.secretKey
        if (k?.startsWith(prefix)) {
          const moved = { ...(creds[to] ?? {}), secretKey: k, ...(creds[from]?.webhookSecret && body[from]?.webhookSecret ? { webhookSecret: creds[from]!.webhookSecret } : {}) }
          creds[to] = moved
          const rest = { ...(creds[from] ?? {}) }
          delete rest.secretKey
          if (body[from]?.webhookSecret) delete rest.webhookSecret
          creds[from] = rest
        }
      }
      // Mode actif sans clé alors que l'autre mode en a une : on bascule sur le mode de la clé disponible.
      if (body.enabled && !creds[body.mode]?.secretKey) {
        const other = body.mode === 'live' ? 'sandbox' : 'live'
        if (creds[other]?.secretKey) body.mode = other
      }
      // Clé de test en mode test, clé live en production : une erreur ici ferait payer « pour de faux » ou l'inverse.
      for (const [m, prefix] of [['sandbox', 'sk_test_'], ['live', 'sk_live_']] as const) {
        const k = creds[m]?.secretKey
        if (k && !k.startsWith(prefix)) throw new HttpError(422, m === 'sandbox' ? 'En mode test, la clé secrète commence par sk_test_' : 'En production, la clé secrète commence par sk_live_', 'po_key_mode')
        const w = creds[m]?.webhookSecret
        if (w && !w.startsWith('whsec_')) throw new HttpError(422, 'Le secret de webhook commence par whsec_', 'po_webhook_secret')
      }
      if (body.enabled && !creds[body.mode]?.secretKey) throw new HttpError(422, 'Ajoute la clé secrète du mode choisi avant d’activer', 'po_key_missing')
    }
    const settings = extraSettings ?? (provider === 'orchestrator' ? body.settings : undefined)
    const values = { enabled: body.enabled, mode: body.mode, credentialsEnc: encryptJson(creds), ...(settings ? { settings } : {}) }
    if (row) await db.update(paymentAccounts).set(values).where(eq(paymentAccounts.id, row.id))
    else await db.insert(paymentAccounts).values({ storeId, provider, webhookToken, ...values })
    await logActivity(c, { entityType: 'payment_account', entityLabel: provider, action: 'updated', message: `Moyen de paiement ${provider} ${body.enabled ? 'activé' : 'désactivé'} (${body.mode === 'live' ? 'production' : 'test'})` })
    return c.json({ ok: true })
  })
  /** Card through a Zuri Whop subaccount (level 3): eligibility, request and its state. */
  .get('/whop-subaccount', async (c) => c.json(await sellerView(c.get('store').id)))
  .post(
    '/whop-subaccount',
    rateLimit({ key: 'subaccount-apply', limit: 5, windowSec: 3600 }),
    v('json', z.object({ productUrl: z.string().trim().url('Lien du produit invalide (https://…)').max(500), socialUrl: z.string().trim().url('Lien invalide (https://…)').max(500), note: z.string().trim().max(1000).optional(), termsAccepted: z.literal(true, { message: 'Accepte les conditions d’activation' }) })),
    async (c) => {
      if (!(await resolveFeatures(c.get('user'))).onlinePayments) throw new HttpError(403, 'Les paiements en ligne ne sont pas encore ouverts sur ton compte.', 'online_payments_disabled')
      const r = await applyForSubaccount(c.get('store').id, c.req.valid('json'), clientIp((n) => c.req.header(n)))
      await logActivity(c, { entityType: 'payment_account', entityLabel: 'whop_platform', action: 'updated', message: 'Demande de paiement par carte via Zuri envoyée' })
      return c.json(r, 201)
    },
  )
  .post('/whop-subaccount/link', v('json', z.object({ useCase: z.enum(['account_onboarding', 'payouts_portal']) })), async (c) => c.json({ url: await subaccountLink(c.get('store').id, c.req.valid('json').useCase) }))
  /** Payment Orchestrator : test de la clé du mode actif (GET /ping). */
  .post('/orchestrator/test', async (c) => {
    const [row] = await db.select().from(paymentAccounts).where(and(eq(paymentAccounts.storeId, c.get('store').id), eq(paymentAccounts.provider, 'orchestrator'))).limit(1)
    const key = row ? decryptJson<Creds>(row.credentialsEnc, {})[row.mode]?.secretKey : undefined
    if (!key) throw new HttpError(422, 'Enregistre d’abord la clé secrète', 'po_key_missing')
    try {
      const r = await po<{ ok: boolean; merchant: { id: string; name: string }; livemode: boolean }>(key, '/ping')
      return c.json({ ok: true, merchant: r.merchant, livemode: r.livemode })
    } catch (e) {
      return c.json({ ok: false, error: e instanceof PoError ? (e.code === 'invalid_api_key' ? 'Clé invalide ou révoquée' : e.message) : 'Service injoignable' })
    }
  })
