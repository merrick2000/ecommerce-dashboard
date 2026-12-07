import { httpJson, type HeaderGetter, type InitiateResult, type PaymentProviderClient, type PaymentRequest, type ProviderMode, type StatusResult, type WebhookEvent } from '../types'

/**
 * Currencies PayPal can charge (https://developer.paypal.com/api/rest/reference/currency-codes/). FCFA is not one
 * of them: an order in FCFA is charged in euros at the fixed parity, the first currency of this list.
 */
export const PAYPAL_CURRENCIES = ['EUR', 'USD', 'GBP', 'CAD', 'AUD', 'CHF', 'JPY', 'CNY', 'CZK', 'DKK', 'HKD', 'HUF', 'ILS', 'MYR', 'MXN', 'TWD', 'NZD', 'NOK', 'PHP', 'PLN', 'SGD', 'SEK', 'THB', 'BRL'] as const
/** No decimals at PayPal for these. */
const WHOLE = new Set(['HUF', 'JPY', 'TWD'])

/** Events the webhook created by Zuri listens to. */
export const PAYPAL_EVENTS = [
  'CHECKOUT.ORDER.APPROVED',
  'CHECKOUT.ORDER.COMPLETED',
  'PAYMENT.CAPTURE.COMPLETED',
  'PAYMENT.CAPTURE.DENIED',
  'PAYMENT.CAPTURE.DECLINED',
  'PAYMENT.CAPTURE.REFUNDED',
  'PAYMENT.CAPTURE.REVERSED',
  'CUSTOMER.DISPUTE.CREATED',
  'CUSTOMER.DISPUTE.RESOLVED',
] as const

export const paypalBase = (mode: ProviderMode) => (mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com')
export const paypalValue = (amount: number, currency: string) => (WHOLE.has(currency.toUpperCase()) ? String(Math.round(amount)) : amount.toFixed(2))

export class PaypalApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | null,
  ) {
    super(message)
  }
}

/** OAuth tokens, kept until shortly before they expire (about 9 hours): one token call per account, not per payment. */
const tokens = new Map<string, { token: string; until: number }>()
export const clearPaypalTokens = () => tokens.clear()

type Creds = { clientId: string; clientSecret: string; webhookId?: string }

/**
 * PayPal with the seller's own Business account (REST app: client ID and secret). The money goes straight to the
 * seller. Orders API v2: Zuri creates an order, the customer approves it on PayPal, then Zuri captures it when the
 * customer comes back (or when the webhook or the reconciliation sees it approved). The reference is the PayPal order id.
 */
export class Paypal implements PaymentProviderClient {
  readonly name = 'paypal' as const
  private base: string
  constructor(
    private creds: Creds,
    private mode: ProviderMode,
  ) {
    this.base = paypalBase(mode)
  }

  async token(): Promise<string> {
    const key = `${this.mode}:${this.creds.clientId}:${this.creds.clientSecret.slice(-6)}`
    const hit = tokens.get(key)
    if (hit && hit.until > Date.now()) return hit.token
    const { ok, status, data } = await httpJson(`${this.base}/v1/oauth2/token`, {
      method: 'POST',
      headers: { Authorization: `Basic ${Buffer.from(`${this.creds.clientId}:${this.creds.clientSecret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=client_credentials',
      timeoutMs: 15_000,
    })
    if (!ok || !data?.access_token) throw new PaypalApiError(data?.error_description ?? `PayPal HTTP ${status}`, status, data?.error ?? null)
    tokens.set(key, { token: data.access_token, until: Date.now() + Math.max(60, Number(data.expires_in ?? 3600) - 300) * 1000 })
    return data.access_token
  }

  async call<T = any>(method: 'GET' | 'POST' | 'DELETE', path: string, body?: unknown, extra: Record<string, string> = {}): Promise<T> {
    const { ok, status, data } = await httpJson(`${this.base}${path}`, {
      method,
      headers: { Authorization: `Bearer ${await this.token()}`, 'Content-Type': 'application/json', ...extra },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      timeoutMs: 20_000,
    })
    if (!ok) throw new PaypalApiError(data?.details?.[0]?.description ?? data?.message ?? `PayPal HTTP ${status}`, status, data?.details?.[0]?.issue ?? data?.name ?? null)
    return data as T
  }

  async initiate(req: PaymentRequest): Promise<InitiateResult> {
    const currency = req.currency.toUpperCase()
    try {
      const o = await this.call(
        'POST',
        '/v2/checkout/orders',
        {
          intent: 'CAPTURE',
          purchase_units: [
            {
              reference_id: req.orderId,
              custom_id: req.orderId,
              invoice_id: `${req.orderNumber}-${Date.now().toString(36)}`,
              description: (req.label || `Commande ${req.orderNumber}`).slice(0, 127),
              amount: { currency_code: currency, value: paypalValue(req.amount, currency) },
            },
          ],
          payment_source: {
            paypal: {
              experience_context: {
                return_url: req.returnUrl,
                // Back to the order page: the customer can try again or pick another way to pay.
                cancel_url: req.returnUrl,
                user_action: 'PAY_NOW',
                shipping_preference: 'NO_SHIPPING',
              },
            },
          },
        },
        { 'PayPal-Request-Id': `zuri-${req.orderId}-${Date.now()}`, Prefer: 'return=minimal' },
      )
      const link = (o?.links ?? []).find((l: any) => l?.rel === 'payer-action' || l?.rel === 'approve')?.href
      if (!o?.id || !link) return { status: 'failed', error: 'PayPal : commande sans lien de paiement', raw: o }
      return { status: 'redirect', ref: String(o.id), redirectUrl: String(link) }
    } catch (e) {
      return { status: 'failed', error: e instanceof Error ? e.message : 'PayPal injoignable' }
    }
  }

  /**
   * Reads the PayPal order. Approved by the customer but not captured yet: captured here, once (same request id),
   * so the payment completes whichever way Zuri learns about it (return page, webhook, reconciliation).
   */
  async checkStatus(ref: string): Promise<StatusResult> {
    let o: any
    try {
      o = await this.call('GET', `/v2/checkout/orders/${encodeURIComponent(ref)}`)
      if (o?.status === 'APPROVED') {
        o = await this.call('POST', `/v2/checkout/orders/${encodeURIComponent(ref)}/capture`, {}, { 'PayPal-Request-Id': `zuri-capture-${ref}`, Prefer: 'return=representation' }).catch(async (e) => {
          // Captured meanwhile by another check: read it again.
          if (e instanceof PaypalApiError && e.code === 'ORDER_ALREADY_CAPTURED') return this.call('GET', `/v2/checkout/orders/${encodeURIComponent(ref)}`)
          if (e instanceof PaypalApiError && e.status === 422) return { status: 'DECLINED', error: e.code }
          throw e
        })
      }
    } catch (e) {
      // Unknown order (expired before approval, other account): not payable any more. Anything else: later.
      if (e instanceof PaypalApiError && e.status === 404) return { status: 'failed', raw: { error: e.code } }
      return { status: 'pending', raw: { error: e instanceof Error ? e.message : String(e) } }
    }
    if (o?.status === 'DECLINED' || o?.status === 'VOIDED') return { status: 'failed', raw: { status: o.status, error: o.error } }
    if (o?.status !== 'COMPLETED') return { status: 'pending', raw: { status: o?.status } }
    const capture = o.purchase_units?.[0]?.payments?.captures?.[0]
    if (!capture) return { status: 'pending', raw: { status: o.status } }
    const s = String(capture.status ?? '')
    if (s === 'DECLINED' || s === 'FAILED') return { status: 'failed', raw: { status: o.status, capture: s } }
    if (s === 'PENDING') return { status: 'pending', raw: { status: o.status, capture: s } }
    const currency = String(capture.amount?.currency_code ?? '').toUpperCase()
    const out: StatusResult = { status: 'paid', amount: Number(capture.amount?.value), currency, raw: { status: o.status, capture: s, captureId: capture.id } }
    if (s === 'REFUNDED') return { ...out, status: 'refunded' }
    // Dispute (needs the disputes permission of the app; without it, the payment simply stays paid).
    const disputes = await this.call('GET', `/v1/customer/disputes?disputed_transaction_id=${encodeURIComponent(capture.id)}`).catch(() => null)
    const d = disputes?.items?.[0]
    if (!d) return out
    if (d.status !== 'RESOLVED') return { ...out, status: 'disputed' }
    const detail = await this.call('GET', `/v1/customer/disputes/${encodeURIComponent(d.dispute_id)}`).catch(() => null)
    return detail?.dispute_outcome?.outcome_code === 'RESOLVED_BUYER_FAVOUR' ? { ...out, status: 'refunded' } : out
  }

  webhookRef(payload: any): string | null {
    const type = String(payload?.event_type ?? '')
    const r = payload?.resource
    if (type.startsWith('CHECKOUT.ORDER.')) return r?.id ? String(r.id) : null
    return r?.supplementary_data?.related_ids?.order_id ?? null
  }

  /** PayPal order behind a capture (refunds and disputes point to a capture). */
  private async orderOfCapture(captureId: string): Promise<string | null> {
    const c = await this.call('GET', `/v2/payments/captures/${encodeURIComponent(captureId)}`)
    return c?.supplementary_data?.related_ids?.order_id ?? null
  }

  async parseWebhook(payload: any): Promise<WebhookEvent | null> {
    const type = String(payload?.event_type ?? '')
    const r = payload?.resource
    if (type.startsWith('CHECKOUT.ORDER.') || ['PAYMENT.CAPTURE.COMPLETED', 'PAYMENT.CAPTURE.DENIED', 'PAYMENT.CAPTURE.DECLINED', 'PAYMENT.CAPTURE.PENDING'].includes(type)) {
      const ref = this.webhookRef(payload)
      return ref ? { kind: 'payment', ref } : null
    }
    if (type === 'PAYMENT.CAPTURE.REFUNDED' || type === 'PAYMENT.CAPTURE.REVERSED') {
      const direct = r?.supplementary_data?.related_ids?.order_id
      if (direct) return { kind: 'refund', ref: String(direct) }
      const up = (r?.links ?? []).find((l: any) => l?.rel === 'up' && /\/captures\/[^/]+$/.test(String(l?.href)))?.href
      const captureId = up ? String(up).split('/').pop()! : r?.id
      const ref = captureId ? await this.orderOfCapture(captureId) : null
      return ref ? { kind: 'refund', ref } : null
    }
    if (type.startsWith('CUSTOMER.DISPUTE.')) {
      const captureId = r?.disputed_transactions?.[0]?.seller_transaction_id
      const ref = captureId ? await this.orderOfCapture(String(captureId)) : null
      return ref ? { kind: 'dispute', ref } : null
    }
    return null
  }

  /**
   * Signature checked by PayPal itself (verify-webhook-signature, with the id of the webhook Zuri created). Without
   * a webhook id the event is accepted: the payment is read again from PayPal anyway.
   */
  async verifyWebhook(_raw: string, header: HeaderGetter, payload: unknown): Promise<boolean> {
    if (!this.creds.webhookId) return true
    const h = (n: string) => header(n) ?? ''
    if (!h('paypal-transmission-sig')) return false
    const r = await this.call('POST', '/v1/notifications/verify-webhook-signature', {
      auth_algo: h('paypal-auth-algo'),
      cert_url: h('paypal-cert-url'),
      transmission_id: h('paypal-transmission-id'),
      transmission_sig: h('paypal-transmission-sig'),
      transmission_time: h('paypal-transmission-time'),
      webhook_id: this.creds.webhookId,
      webhook_event: payload,
    })
    return r?.verification_status === 'SUCCESS'
  }
}

/** What the payment settings keep about a connected PayPal app (shown to the seller, never secret). */
export interface PaypalConnection {
  /** Notifications set up by Zuri in the seller's PayPal app. false: payments are still confirmed, a bit later. */
  webhook: boolean
  connectedAt: string
}

/**
 * Checks the client ID and secret for this mode, and sets up the notifications in the seller's PayPal app (reusing
 * the one already pointing to this address). Throws PaypalApiError when PayPal refuses the credentials, with the
 * code wrong_mode when they work in the other mode (sandbox credentials pasted as live, or the reverse).
 */
export async function connectPaypal(mode: ProviderMode, creds: { clientId: string; clientSecret: string }, webhookUrl: string): Promise<{ connection: PaypalConnection; webhookId: string | null }> {
  const client = new Paypal(creds, mode)
  try {
    await client.token()
  } catch (e) {
    if (e instanceof PaypalApiError && e.status === 401) {
      const other = await new Paypal(creds, mode === 'live' ? 'sandbox' : 'live').token().then(() => true, () => false)
      if (other) throw new PaypalApiError('wrong mode', 401, 'wrong_mode')
    }
    throw e
  }
  let webhookId: string | null = null
  try {
    const list = await client.call('GET', '/v1/notifications/webhooks')
    webhookId = (list?.webhooks ?? []).find((w: any) => w?.url === webhookUrl)?.id ?? null
    if (!webhookId) {
      const created = await client.call('POST', '/v1/notifications/webhooks', { url: webhookUrl, event_types: PAYPAL_EVENTS.map((name) => ({ name })) })
      webhookId = created?.id ?? null
    }
  } catch (e) {
    console.warn('[paypal] webhook setup', e instanceof Error ? e.message : e)
  }
  return { connection: { webhook: Boolean(webhookId), connectedAt: new Date().toISOString() }, webhookId }
}

/** Removes the webhook Zuri created (credentials replaced or removed). Best effort. */
export async function disconnectPaypal(mode: ProviderMode, creds: Partial<Creds>) {
  if (!creds.clientId || !creds.clientSecret || !creds.webhookId) return
  await new Paypal({ clientId: creds.clientId, clientSecret: creds.clientSecret }, mode).call('DELETE', `/v1/notifications/webhooks/${encodeURIComponent(creds.webhookId)}`).catch(() => undefined)
}
