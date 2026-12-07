import { createHmac, timingSafeEqual } from 'node:crypto'
import { httpJson, type HeaderGetter, type InitiateResult, type PaymentProviderClient, type PaymentRequest, type StatusResult, type WebhookEvent } from '../types'

const BASE = 'https://api.stripe.com/v1'
/** Pinned so that responses and webhook payloads keep the shape this client reads, whatever the account default. */
export const STRIPE_API_VERSION = '2024-06-20'
/** Events the webhook endpoint created by Zuri listens to. */
export const STRIPE_EVENTS = [
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'checkout.session.async_payment_failed',
  'checkout.session.expired',
  'charge.refunded',
  'charge.dispute.created',
  'charge.dispute.closed',
] as const
/** An unpaid Checkout page expires after this long: an abandoned payment stops being checked soon. */
const SESSION_TTL_S = 60 * 60

/** Currencies Stripe takes in whole units (https://docs.stripe.com/currencies#zero-decimal). */
const ZERO_DECIMAL = new Set(['BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'VND', 'VUV', 'XAF', 'XOF', 'XPF'])
/** Whole units, but still written with two decimals at Stripe (always 00). */
const WHOLE_TWO_DECIMAL = new Set(['ISK', 'UGX'])

/** Amount in Stripe's smallest unit. */
export function toStripeAmount(amount: number, currency: string): number {
  const c = currency.toUpperCase()
  if (ZERO_DECIMAL.has(c)) return Math.round(amount)
  if (WHOLE_TWO_DECIMAL.has(c)) return Math.round(amount) * 100
  return Math.round(amount * 100)
}
export function fromStripeAmount(amount: number, currency: string): number {
  return ZERO_DECIMAL.has(currency.toUpperCase()) ? amount : amount / 100
}

/** Flattens an object into Stripe's form encoding (a[b][0][c]=v). */
export function formEncode(data: Record<string, unknown>, prefix = '', out = new URLSearchParams()): URLSearchParams {
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined || v === null || v === '') continue
    const key = prefix ? `${prefix}[${k}]` : k
    if (Array.isArray(v)) v.forEach((item, i) => (typeof item === 'object' && item !== null ? formEncode(item as Record<string, unknown>, `${key}[${i}]`, out) : out.append(`${key}[${i}]`, String(item))))
    else if (typeof v === 'object') formEncode(v as Record<string, unknown>, key, out)
    else out.append(key, String(v))
  }
  return out
}

export class StripeApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | null,
  ) {
    super(message)
  }
}

/** Mode of a Stripe key, read from its prefix (secret sk_ or restricted rk_). null: not a Stripe secret key. */
export function stripeKeyMode(key: string): 'sandbox' | 'live' | null {
  if (/^(sk|rk)_test_/.test(key)) return 'sandbox'
  if (/^(sk|rk)_live_/.test(key)) return 'live'
  return null
}

/**
 * Stripe with the seller's own account: the money goes straight to the seller, Zuri never holds it.
 * Payments go through a Checkout Session (Stripe's hosted page: cards, Apple Pay, Google Pay and the methods the
 * seller turned on). The transaction reference is the session id (cs_...). Refunds and disputes are made by the
 * seller in Stripe; their webhooks, and checkStatus, bring them back to the order.
 */
export class Stripe implements PaymentProviderClient {
  readonly name = 'stripe' as const
  constructor(private creds: { secretKey: string; webhookSecret?: string }) {}

  async call<T = any>(method: 'GET' | 'POST' | 'DELETE', path: string, body?: Record<string, unknown>, timeoutMs = 20_000): Promise<T> {
    const form = body ? formEncode(body).toString() : ''
    const url = method === 'GET' && form ? `${BASE}${path}${path.includes('?') ? '&' : '?'}${form}` : `${BASE}${path}`
    const { ok, status, data } = await httpJson(url, {
      method,
      headers: { Authorization: `Bearer ${this.creds.secretKey}`, 'Stripe-Version': STRIPE_API_VERSION, ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
      ...(method === 'POST' ? { body: form } : {}),
      timeoutMs,
    })
    if (!ok) throw new StripeApiError(data?.error?.message ?? `Stripe HTTP ${status}`, status, data?.error?.code ?? data?.error?.type ?? null)
    return data as T
  }

  async initiate(req: PaymentRequest): Promise<InitiateResult> {
    const currency = req.currency.toLowerCase()
    const email = req.customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.customerEmail) ? req.customerEmail : undefined
    const metadata = { order_id: req.orderId, order_number: req.orderNumber, source: 'zuri' }
    try {
      const s = await this.call('POST', '/checkout/sessions', {
        mode: 'payment',
        line_items: [{ quantity: 1, price_data: { currency, unit_amount: toStripeAmount(req.amount, req.currency), product_data: { name: (req.label || `Commande ${req.orderNumber}`).slice(0, 250) } } }],
        success_url: req.returnUrl,
        // Back to the order page, where the customer can try again or pick another way to pay.
        cancel_url: req.returnUrl,
        customer_email: email,
        client_reference_id: req.orderId,
        metadata,
        payment_intent_data: { metadata, description: `Commande ${req.orderNumber}` },
        locale: 'auto',
        expires_at: Math.floor(Date.now() / 1000) + SESSION_TTL_S,
      })
      if (!s?.id || !s?.url) return { status: 'failed', error: 'Stripe : session sans adresse de paiement', raw: s }
      return { status: 'redirect', ref: String(s.id), redirectUrl: String(s.url) }
    } catch (e) {
      return { status: 'failed', error: e instanceof Error ? e.message : 'Stripe injoignable' }
    }
  }

  async checkStatus(ref: string): Promise<StatusResult> {
    let s: any
    try {
      s = await this.call('GET', `/checkout/sessions/${encodeURIComponent(ref)}`, { expand: ['payment_intent.latest_charge'] }, 15_000)
    } catch (e) {
      // Session unknown to this key (deleted account, other mode): not payable any more. Anything else: check again later.
      if (e instanceof StripeApiError && e.status === 404) return { status: 'failed', raw: { error: e.code } }
      return { status: 'pending', raw: { error: e instanceof Error ? e.message : String(e) } }
    }
    const paid = s.payment_status === 'paid' || s.payment_status === 'no_payment_required'
    if (!paid) return { status: s.status === 'expired' ? 'failed' : 'pending', raw: { status: s.status, payment_status: s.payment_status } }
    const currency = String(s.currency ?? '').toUpperCase()
    const out: StatusResult = { status: 'paid', amount: fromStripeAmount(Number(s.amount_total ?? 0), currency), currency, raw: { status: s.status, payment_status: s.payment_status } }
    const charge = typeof s.payment_intent === 'object' ? s.payment_intent?.latest_charge : null
    if (!charge || typeof charge !== 'object') return out
    // Fully refunded only: a partial refund leaves the order paid.
    if (charge.refunded) return { ...out, status: 'refunded' }
    if (charge.disputed) {
      const list = await this.call('GET', '/disputes', { charge: charge.id, limit: 1 }, 15_000).catch(() => null)
      const d = list?.data?.[0]
      // won or inquiry closed: the money stays; lost: it went back to the customer; otherwise still open.
      if (!d) return out
      if (d.status === 'lost') return { ...out, status: 'refunded' }
      if (d.status === 'won' || d.status === 'warning_closed') return out
      return { ...out, status: 'disputed' }
    }
    return out
  }

  webhookRef(payload: any): string | null {
    const o = payload?.data?.object
    return typeof payload?.type === 'string' && payload.type.startsWith('checkout.session.') && o?.id ? String(o.id) : null
  }

  /** Refunds and disputes point to a payment intent: the Checkout Session that created it is looked up. */
  async parseWebhook(payload: any): Promise<WebhookEvent | null> {
    const type = String(payload?.type ?? '')
    const o = payload?.data?.object
    if (type.startsWith('checkout.session.')) return o?.id ? { kind: 'payment', ref: String(o.id) } : null
    const kind = type === 'charge.refunded' ? 'refund' : type.startsWith('charge.dispute.') ? 'dispute' : null
    const intent = typeof o?.payment_intent === 'string' ? o.payment_intent : o?.payment_intent?.id
    if (!kind || !intent) return null
    const list = await this.call('GET', '/checkout/sessions', { payment_intent: intent, limit: 1 }, 15_000)
    const id = list?.data?.[0]?.id
    return id ? { kind, ref: String(id) } : null
  }

  /**
   * Stripe-Signature: t=<timestamp>,v1=<hmac>... over "<t>.<raw body>". The timestamp is not compared to the clock:
   * events are processed after being stored (sometimes later), a replayed event changes nothing (deduplicated, and
   * the payment is always read again from Stripe). Without a secret saved, the webhook is accepted on the same grounds.
   */
  async verifyWebhook(raw: string, header: HeaderGetter): Promise<boolean> {
    const secret = this.creds.webhookSecret?.trim()
    if (!secret) return true
    const parts = (header('stripe-signature') ?? '').split(',').map((p) => p.trim().split('='))
    const t = parts.find(([k]) => k === 't')?.[1]
    if (!t) return false
    const want = Buffer.from(createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex'))
    return parts.some(([k, v]) => {
      if (k !== 'v1' || !v) return false
      const got = Buffer.from(v)
      return got.length === want.length && timingSafeEqual(got, want)
    })
  }
}

/** What the payment settings keep about a connected Stripe account (shown to the seller, never secret). */
export interface StripeConnection {
  accountId: string
  name: string | null
  country: string | null
  currency: string | null
  chargesEnabled: boolean
  /** Notifications set up by Zuri in the seller's account. false: payments are still confirmed, a bit later. */
  webhook: boolean
  connectedAt: string
}

/**
 * Checks a key and sets up the notifications in the seller's Stripe account, so the seller only pastes one key.
 * An endpoint left by an earlier connection to the same address is replaced (its secret cannot be read again).
 * Throws StripeApiError when Stripe refuses the key.
 */
export async function connectStripe(secretKey: string, webhookUrl: string): Promise<{ connection: StripeConnection; webhookSecret: string | null; webhookEndpointId: string | null }> {
  const client = new Stripe({ secretKey })
  // A restricted key without the account permission is still a valid key (403, not 401).
  const account = await client.call('GET', '/account').catch((e) => {
    if (e instanceof StripeApiError && e.status === 403 && secretKey.startsWith('rk_')) return null
    throw e
  })
  let webhookSecret: string | null = null
  let webhookEndpointId: string | null = null
  try {
    const existing = await client.call('GET', '/webhook_endpoints', { limit: 100 })
    for (const e of existing?.data ?? []) if (e?.url === webhookUrl) await client.call('DELETE', `/webhook_endpoints/${encodeURIComponent(e.id)}`).catch(() => undefined)
    const created = await client.call('POST', '/webhook_endpoints', {
      url: webhookUrl,
      enabled_events: [...STRIPE_EVENTS],
      api_version: STRIPE_API_VERSION,
      description: 'Zuri: payment confirmations, refunds and disputes',
      metadata: { source: 'zuri' },
    })
    webhookSecret = created?.secret ?? null
    webhookEndpointId = created?.id ?? null
  } catch (e) {
    // Restricted key without the webhook permission: payments are still confirmed by the regular checks.
    console.warn('[stripe] webhook setup', e instanceof Error ? e.message : e)
  }
  const name = account?.settings?.dashboard?.display_name || account?.business_profile?.name || account?.email || null
  return {
    connection: {
      accountId: String(account?.id ?? ''),
      name: name ? String(name).slice(0, 120) : null,
      country: account?.country ?? null,
      currency: account?.default_currency ? String(account.default_currency).toUpperCase() : null,
      chargesEnabled: account?.charges_enabled !== false,
      webhook: Boolean(webhookSecret),
      connectedAt: new Date().toISOString(),
    },
    webhookSecret,
    webhookEndpointId,
  }
}

/** Removes the endpoint Zuri created (key replaced or removed). Best effort. */
export async function disconnectStripe(secretKey: string, webhookEndpointId: string | undefined) {
  if (!webhookEndpointId) return
  await new Stripe({ secretKey }).call('DELETE', `/webhook_endpoints/${encodeURIComponent(webhookEndpointId)}`).catch(() => undefined)
}
