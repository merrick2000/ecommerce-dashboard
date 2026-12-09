import { createHmac, timingSafeEqual } from 'node:crypto'
import { httpJson, type HeaderGetter, type InitiateResult, type PaymentProviderClient, type PaymentRequest, type ProviderMode, type StatusResult, type WebhookEvent } from '../types'

/**
 * Whop (docs.whop.com, REST API v1). Used twice:
 * - by sellers, with their own Whop account (card payments on their store, like Stripe);
 * - by Zuri itself, to collect subscriptions by card (services/billing-whop.ts).
 *
 * A checkout configuration carries an inline variant (price, currency, one-time or monthly renewal) and our
 * metadata; Whop hosts the payment page. A payment is only trusted once read again from the API.
 */
export const WHOP_API_VERSION = '2026-12-08-1'
export const whopBase = (mode: ProviderMode) => (mode === 'live' ? 'https://api.whop.com/api/v1' : 'https://sandbox-api.whop.com/api/v1')
/** Events the webhook created by Zuri listens to. */
export const WHOP_EVENTS = ['payment.succeeded', 'payment.failed', 'refund.created', 'refund.updated', 'dispute.created', 'dispute.updated', 'membership.deactivated', 'membership.cancel_at_period_end_changed'] as const
/** Currencies offered to sellers: an FCFA order is charged in euros at the fixed parity (first of the list). */
export const WHOP_CURRENCIES = ['EUR', 'USD', 'GBP', 'CAD', 'AUD', 'CHF'] as const
/** Zuri's own account also hears about its subaccounts (KYC, their payments). */
export const WHOP_PLATFORM_EVENTS = [...WHOP_EVENTS, 'account.updated', 'identity_profile.updated'] as const

export class WhopApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | null,
  ) {
    super(message)
  }
}

export interface WhopCreds {
  apiKey: string
  /** Company id (biz_...), shown in the address of the Whop dashboard. */
  companyId: string
  webhookSecret?: string
}

/** Payment as read from the API (only the fields Zuri uses). */
export interface WhopPayment {
  id: string
  status: string
  substatus?: string | null
  currency?: string | null
  subtotal?: { amount: string } | null
  amount_charged?: { amount: string } | null
  refunded_amount?: { amount: string } | string | null
  metadata?: Record<string, string> | null
  membership_id?: string | null
  checkout_configuration_id?: string | null
  billing_reason?: string | null
  paid_at?: string | null
  failure_message?: string | null
  line_items?: { variant_id?: string | null }[] | null
  variant_id?: string | null
  plan?: { id?: string } | null
}

export const whopVariantOf = (p: Pick<WhopPayment, 'line_items' | 'variant_id' | 'plan'>): string | null => p.line_items?.find((l) => l?.variant_id)?.variant_id ?? p.variant_id ?? p.plan?.id ?? null
/** Amount the buyer paid for the item, in major units (before tax and surcharge). */
export const whopPaidAmount = (p: WhopPayment): number => Number(p.subtotal?.amount ?? p.amount_charged?.amount ?? NaN)

export async function whopCall<T = any>(mode: ProviderMode, apiKey: string, method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: Record<string, unknown>, opts: { idempotencyKey?: string; timeoutMs?: number } = {}): Promise<T> {
  const { ok, status, data } = await httpJson(`${whopBase(mode)}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Api-Version-Date': WHOP_API_VERSION,
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(opts.idempotencyKey ? { 'Idempotency-Key': opts.idempotencyKey } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    timeoutMs: opts.timeoutMs ?? 20_000,
  })
  if (!ok) throw new WhopApiError(data?.error?.message ?? `Whop HTTP ${status}`, status, data?.error?.type ?? null)
  return data as T
}

/**
 * Standard Webhooks signature: "v1,<base64 HMAC-SHA256>" over "<webhook-id>.<webhook-timestamp>.<raw body>".
 * Whop says the key is the "ws_..." secret itself; Standard Webhooks libraries use the base64 part decoded.
 * Both are accepted, the comparison is constant-time.
 */
export function verifyWhopSignature(raw: string, header: HeaderGetter, secret: string, maxAgeSec: number | null = 300, now = Date.now()): boolean {
  const id = header('webhook-id')
  const ts = header('webhook-timestamp')
  const sig = header('webhook-signature')
  if (!id || !ts || !sig || !secret) return false
  if (!/^\d+$/.test(ts) || (maxAgeSec !== null && Math.abs(now / 1000 - Number(ts)) > maxAgeSec)) return false
  const content = `${id}.${ts}.${raw}`
  const keys: Buffer[] = [Buffer.from(secret, 'utf8')]
  const tail = secret.replace(/^(ws|whsec)_/, '')
  if (tail !== secret && /^[A-Za-z0-9+/=]+$/.test(tail)) keys.push(Buffer.from(tail, 'base64'))
  const wanted = keys.map((k) => Buffer.from(createHmac('sha256', k).update(content).digest('base64')))
  return sig.split(' ').some((part) => {
    const [v, value] = part.split(',')
    if (v !== 'v1' || !value) return false
    const got = Buffer.from(value)
    return wanted.some((w) => w.length === got.length && timingSafeEqual(w, got))
  })
}

/** Inline checkout: one payment (one_time) or a monthly renewal (30 days). */
export async function createWhopCheckout(
  mode: ProviderMode,
  creds: Pick<WhopCreds, 'apiKey' | 'companyId'>,
  input: { title: string; amount: number; currency: string; renewal?: boolean; metadata: Record<string, string>; redirectUrl: string; idempotencyKey: string; applicationFee?: number },
): Promise<{ id: string; purchaseUrl: string; variantId: string }> {
  const price = Math.round(input.amount * 100) / 100
  const c = await whopCall(mode, creds.apiKey, 'POST', '/checkout_configurations', {
    account_id: creds.companyId,
    mode: 'payment',
    currency: input.currency.toLowerCase(),
    metadata: input.metadata,
    redirect_url: input.redirectUrl,
    variant: {
      account_id: creds.companyId,
      title: input.title.slice(0, 80),
      currency: input.currency.toLowerCase(),
      // For a renewal plan Whop charges initial_price on top of the first renewal_price: it must stay 0 there.
      initial_price: input.renewal ? 0 : price,
      // Whop refuses an inline renewal plan without product details (checked in the sandbox): one product per title.
      ...(input.renewal
        ? { billing_type: 'renewal', renewal_price: price, billing_period: 30, product: { title: input.title.slice(0, 80), external_identifier: `zuri-${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)}` } }
        : { billing_type: 'one_time' }),
      visibility: 'hidden',
      force_create_new_plan: true,
      // Subaccount of Zuri: Zuri's fee, in major units, taken from the payment (the rest goes to the seller).
      ...(input.applicationFee ? { application_fee_amount: input.applicationFee } : {}),
      metadata: input.metadata,
    },
  }, { idempotencyKey: input.idempotencyKey })
  const purchaseUrl = c?.purchase_url
  const variantId = c?.variant?.id ?? c?.plan?.id
  if (!c?.id || !purchaseUrl || !variantId) throw new WhopApiError('Whop : paiement créé sans adresse de paiement', 502, 'no_purchase_url')
  return { id: String(c.id), purchaseUrl: String(purchaseUrl), variantId: String(variantId) }
}

export const getWhopPayment = (mode: ProviderMode, apiKey: string, id: string) => whopCall<WhopPayment>(mode, apiKey, 'GET', `/payments/${encodeURIComponent(id)}`, undefined, { timeoutMs: 15_000 })

/** Payments of a variant (Zuri creates one per checkout), newest first. */
export async function listWhopPayments(mode: ProviderMode, creds: Pick<WhopCreds, 'apiKey' | 'companyId'>, variantId: string): Promise<WhopPayment[]> {
  const q = new URLSearchParams({ account_id: creds.companyId, variant_id: variantId, first: '20' })
  const r = await whopCall<{ data?: WhopPayment[] }>(mode, creds.apiKey, 'GET', `/payments?${q}`, undefined, { timeoutMs: 15_000 })
  return r?.data ?? []
}

export const isWhopPaid = (p: WhopPayment) => p.status === 'paid' || p.substatus === 'succeeded'
const REFUNDED = new Set(['refunded', 'auto_refunded'])
const isDisputed = (s: string | null | undefined) => !!s && (s.startsWith('dispute') || s === 'open_dispute')
const isLostDispute = (s: string | null | undefined) => s === 'dispute_lost'

/** Stops a monthly renewal: at the end of the paid period, or now. */
export async function cancelWhopMembership(mode: ProviderMode, apiKey: string, membershipId: string, atPeriodEnd: boolean) {
  return whopCall(mode, apiKey, 'POST', `/memberships/${encodeURIComponent(membershipId)}/cancel`, { cancel_at_period_end: atPeriodEnd, reason: 'Zuri' })
}

/**
 * Checks the key and creates the webhook in the Whop account. The secret is only given back at creation:
 * a webhook left by an earlier connection to the same address is deleted first.
 */
export async function connectWhop(mode: ProviderMode, creds: Pick<WhopCreds, 'apiKey' | 'companyId'>, url: string, previousWebhookId?: string | null, opts: { events?: readonly string[]; childResourceEvents?: boolean } = {}): Promise<{ webhookId: string; webhookSecret: string; name: string | null }> {
  let name: string | null = null
  try {
    const co = await whopCall(mode, creds.apiKey, 'GET', `/companies/${encodeURIComponent(creds.companyId)}`, undefined, { timeoutMs: 15_000 })
    name = co?.title ?? co?.name ?? null
  } catch (e) {
    if (e instanceof WhopApiError && e.status === 401) throw e
  }
  if (previousWebhookId) await whopCall(mode, creds.apiKey, 'DELETE', `/webhooks/${encodeURIComponent(previousWebhookId)}`).catch(() => undefined)
  try {
    const list = await whopCall<{ data?: { id: string; url: string }[] }>(mode, creds.apiKey, 'GET', `/webhooks?${new URLSearchParams({ account_id: creds.companyId, first: '100' })}`)
    for (const w of list?.data ?? []) if (w?.url === url) await whopCall(mode, creds.apiKey, 'DELETE', `/webhooks/${encodeURIComponent(w.id)}`).catch(() => undefined)
  } catch {
    /* listing is a nicety: creation below says whether the key works */
  }
  const hook = await whopCall(mode, creds.apiKey, 'POST', '/webhooks', { url, events: [...(opts.events ?? WHOP_EVENTS)], api_version_date: WHOP_API_VERSION, resource_id: creds.companyId, title: 'Zuri', enabled: true, ...(opts.childResourceEvents ? { child_resource_events: true } : {}) })
  if (!hook?.id || !hook?.webhook_secret) throw new WhopApiError('Whop : webhook créé sans secret', 502, 'no_webhook_secret')
  return { webhookId: String(hook.id), webhookSecret: String(hook.webhook_secret), name: name ? String(name).slice(0, 120) : null }
}

export async function disconnectWhop(mode: ProviderMode, apiKey: string, webhookId: string | null | undefined) {
  if (webhookId) await whopCall(mode, apiKey, 'DELETE', `/webhooks/${encodeURIComponent(webhookId)}`).catch(() => undefined)
}

/** Payment, refund or dispute in a webhook: the payment id it points to. */
export function whopPaymentIdOf(payload: any): string | null {
  const d = payload?.data
  if (!d) return null
  if (typeof payload?.type === 'string' && payload.type.startsWith('payment.')) return d.id ? String(d.id) : null
  const p = d.payment_id ?? d.payment?.id ?? (typeof d.payment === 'string' ? d.payment : null)
  return p ? String(p) : null
}

/**
 * Whop with the seller's own account: the money goes to the seller's Whop balance, Zuri never holds it.
 * The transaction reference is the variant id (plan_...), one per checkout: its payments are listed to find the paid one.
 */
export class Whop implements PaymentProviderClient {
  readonly name = 'whop' as const
  constructor(
    private creds: WhopCreds,
    private mode: ProviderMode,
  ) {}

  async initiate(req: PaymentRequest): Promise<InitiateResult> {
    try {
      const c = await createWhopCheckout(this.mode, this.creds, {
        title: req.label || `Commande ${req.orderNumber}`,
        amount: req.amount,
        currency: req.currency,
        metadata: { order_id: req.orderId, order_number: req.orderNumber, source: 'zuri' },
        redirectUrl: req.returnUrl,
        idempotencyKey: `zuri-order-${req.orderId}-${Date.now()}`,
      })
      return { status: 'redirect', ref: c.variantId, redirectUrl: c.purchaseUrl }
    } catch (e) {
      return { status: 'failed', error: e instanceof Error ? e.message : 'Whop injoignable' }
    }
  }

  async checkStatus(ref: string): Promise<StatusResult> {
    let list: WhopPayment[]
    try {
      list = await listWhopPayments(this.mode, this.creds, ref)
    } catch (e) {
      if (e instanceof WhopApiError && e.status === 404) return { status: 'failed', raw: { error: e.code } }
      return { status: 'pending', raw: { error: e instanceof Error ? e.message : String(e) } }
    }
    const p = list.find((x) => isWhopPaid(x) || REFUNDED.has(x.substatus ?? '') || isDisputed(x.substatus))
    if (!p) return { status: 'pending', raw: { payments: list.map((x) => `${x.id}:${x.status}/${x.substatus}`) } }
    const out: StatusResult = { status: 'paid', amount: whopPaidAmount(p), currency: String(p.currency ?? '').toUpperCase(), raw: { id: p.id, status: p.status, substatus: p.substatus } }
    if (REFUNDED.has(p.substatus ?? '') || isLostDispute(p.substatus)) return { ...out, status: 'refunded' }
    if (isDisputed(p.substatus) && p.substatus !== 'dispute_won') return { ...out, status: 'disputed' }
    return out
  }

  webhookRef(payload: any): string | null {
    return typeof payload?.type === 'string' && payload.type.startsWith('payment.') && payload?.data ? whopVariantOf(payload.data) : null
  }

  /** Refunds and disputes point to a payment: its variant is read from the API. */
  async parseWebhook(payload: any): Promise<WebhookEvent | null> {
    const type = String(payload?.type ?? '')
    if (type.startsWith('payment.')) {
      const ref = this.webhookRef(payload)
      return ref ? { kind: 'payment', ref } : null
    }
    const kind = type.startsWith('refund.') ? 'refund' : type.startsWith('dispute.') ? 'dispute' : null
    const payId = kind ? whopPaymentIdOf(payload) : null
    if (!kind || !payId) return null
    const p = await getWhopPayment(this.mode, this.creds.apiKey, payId).catch(() => null)
    const ref = p ? whopVariantOf(p) : null
    return ref ? { kind, ref } : null
  }

  async verifyWebhook(raw: string, header: HeaderGetter): Promise<boolean> {
    const secret = this.creds.webhookSecret?.trim()
    // Without a secret the webhook only triggers a check through the API, which decides.
    if (!secret) return true
    // Checked when the worker processes the stored event (maybe later): no age limit, a replay changes nothing.
    return verifyWhopSignature(raw, header, secret, null)
  }
}

/** What the payment settings keep about a connected Whop account (shown to the seller, never secret). */
export interface WhopConnection {
  companyId: string
  name: string | null
  webhook: boolean
  connectedAt: string
}

/** Whop subaccount (biz_...) as read from the API: identity verification and payout capability. */
export interface WhopAccount {
  id: string
  status?: string | null
  verification?: { individual?: { status?: string } | null; business?: { status?: string } | null } | null
  capabilities?: { standard_payout?: string; accept_card_payments?: string } | null
}

/** Creates (or finds again, same email and external id) the subaccount of a seller under Zuri's account. */
export async function createWhopAccount(mode: ProviderMode, apiKey: string, input: { email: string; title: string; externalId: string; country?: string | null; website?: string | null; metadata?: Record<string, string> }): Promise<WhopAccount> {
  const a = await whopCall<WhopAccount>(mode, apiKey, 'POST', '/accounts', {
    email: input.email,
    title: input.title.slice(0, 80),
    external_id: input.externalId,
    ...(input.country ? { country: input.country } : {}),
    ...(input.website ? { website: input.website } : {}),
    metadata: input.metadata ?? {},
  }, { idempotencyKey: `zuri-subaccount-${input.externalId}` })
  if (!a?.id) throw new WhopApiError('Whop : sous-compte créé sans identifiant', 502, 'no_account_id')
  return a
}

export const getWhopAccount = (mode: ProviderMode, apiKey: string, id: string) => whopCall<WhopAccount>(mode, apiKey, 'GET', `/accounts/${encodeURIComponent(id)}`, undefined, { timeoutMs: 15_000 })

/** Hosted Whop page: identity verification (account_onboarding) or payouts (payouts_portal). Short-lived. */
export async function createWhopAccountLink(mode: ProviderMode, apiKey: string, input: { accountId: string; useCase: 'account_onboarding' | 'payouts_portal'; returnUrl: string; refreshUrl: string }): Promise<string> {
  const r = await whopCall(mode, apiKey, 'POST', '/account_links', { account_id: input.accountId, use_case: input.useCase, return_url: input.returnUrl, refresh_url: input.refreshUrl })
  if (!r?.url) throw new WhopApiError('Whop : lien sans adresse', 502, 'no_link_url')
  return String(r.url)
}

/** Verification state of a subaccount, simplified for Zuri. */
export function whopKycOf(a: WhopAccount): { kycStatus: 'not_started' | 'pending' | 'approved' | 'rejected'; payoutsActive: boolean } {
  const st = [a.verification?.individual?.status, a.verification?.business?.status].filter(Boolean) as string[]
  const kycStatus = st.includes('approved') ? 'approved' : st.includes('rejected') ? 'rejected' : st.some((x) => x === 'pending' || x === 'manual_review') ? 'pending' : 'not_started'
  return { kycStatus, payoutsActive: a.capabilities?.standard_payout === 'active' }
}

/** Platform fee for a payment: percent of the amount plus a fixed part (already in the charge currency), 2 decimals. */
export const platformFee = (amount: number, percent: number, fixed: number) => Math.round((amount * percent) / 100 * 100 + fixed * 100) / 100

/**
 * Card payment on the Whop subaccount Zuri opened for an approved seller. Zuri's own key creates the checkout on
 * the subaccount with Zuri's fee; Whop's fees and disputes are the subaccount's. creds: accountId and the fee the
 * seller accepted (percent, fixed cents in USD, minimum price cents in USD). Webhooks reach Zuri's own account.
 */
export class WhopPlatform implements PaymentProviderClient {
  readonly name = 'whop_platform' as const
  constructor(
    private creds: { accountId: string; feePercent: number; feeFixedCents: number; minPriceCents: number },
    private mode: ProviderMode,
    private platform: () => Promise<{ mode: ProviderMode; apiKey: string } | null>,
    private toUsd: (amount: number, currency: string) => Promise<number>,
  ) {}

  private async key() {
    const p = await this.platform()
    // A subaccount only exists in the mode it was created in: never charge it through the other one.
    return p && p.mode === this.mode ? p.apiKey : null
  }

  async initiate(req: PaymentRequest): Promise<InitiateResult> {
    const apiKey = await this.key()
    if (!apiKey) return { status: 'failed', error: 'Whop (Zuri) : compte de la plateforme indisponible' }
    try {
      const usd = await this.toUsd(req.amount, req.currency)
      if (usd * 100 < this.creds.minPriceCents) return { status: 'failed', error: `Montant inférieur au minimum de ${(this.creds.minPriceCents / 100).toFixed(2)} $ pour la carte` }
      const fixed = this.creds.feeFixedCents ? (this.creds.feeFixedCents / 100) * (req.amount / Math.max(usd, 0.01)) : 0
      const fee = platformFee(req.amount, this.creds.feePercent, fixed)
      const c = await createWhopCheckout(this.mode, { apiKey, companyId: this.creds.accountId }, {
        title: req.label || `Commande ${req.orderNumber}`,
        amount: req.amount,
        currency: req.currency,
        metadata: { order_id: req.orderId, order_number: req.orderNumber, source: 'zuri' },
        redirectUrl: req.returnUrl,
        idempotencyKey: `zuri-order-${req.orderId}-${Date.now()}`,
        ...(fee > 0 && fee < req.amount ? { applicationFee: fee } : {}),
      })
      return { status: 'redirect', ref: c.variantId, redirectUrl: c.purchaseUrl }
    } catch (e) {
      return { status: 'failed', error: e instanceof Error ? e.message : 'Whop injoignable' }
    }
  }

  async checkStatus(ref: string): Promise<StatusResult> {
    const apiKey = await this.key()
    if (!apiKey) return { status: 'pending', raw: { error: 'platform unavailable' } }
    return new Whop({ apiKey, companyId: this.creds.accountId }, this.mode).checkStatus(ref)
  }

  webhookRef(payload: any): string | null {
    return typeof payload?.type === 'string' && payload.type.startsWith('payment.') && payload?.data ? whopVariantOf(payload.data) : null
  }
}
