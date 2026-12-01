import { createHmac, timingSafeEqual } from 'node:crypto'
import { digits, httpJson, type HeaderGetter, type InitiateResult, type PaymentProviderClient, type PaymentRequest, type StatusResult } from '../types'

const BASE = 'https://api.chariow.com/v1'

/**
 * Chariow (https://chariow.dev) : paiement hébergé, produit configuré chez Chariow.
 * Webhooks « Pulses » (Automations → Pulses) : corps { event, sale: { id, status, amount }, ... }, signé en
 * HMAC-SHA256 du corps brut avec le secret whsec_ du Pulse (en-tête x-chariow-signature: sha256=<hex>).
 * Statuts : initiated, awaiting_payment, completed, settled, failed, abandoned. failed et abandoned ne sont
 * pas définitifs (paiement Mobile Money validé en retard) : le service les revérifie pendant 48 heures.
 */
export class Chariow implements PaymentProviderClient {
  readonly name = 'chariow' as const
  constructor(private creds: { apiKey: string; webhookSecret?: string }) {}

  async initiate(req: PaymentRequest): Promise<InitiateResult> {
    if (!req.chariowProductId) return { status: 'failed', error: 'Identifiant Chariow non configuré pour ce produit' }
    const [first = 'Client', ...rest] = (req.customerName || 'Client').trim().split(/\s+/)
    const { ok, status, data } = await httpJson(`${BASE}/checkout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.creds.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: req.chariowProductId,
        email: req.customerEmail,
        first_name: first.slice(0, 50),
        // Nom de famille obligatoire chez Chariow : un client qui n'a saisi qu'un mot le reprend.
        last_name: (rest.join(' ') || first).slice(0, 50),
        phone: { number: digits(req.phone), country_code: req.country },
        redirect_url: req.returnUrl,
        payment_currency: req.currency,
        custom_metadata: { order_id: String(req.orderId) },
      }),
      timeoutMs: 30_000,
    })
    if (!ok) return { status: 'failed', error: data?.message ?? `Chariow HTTP ${status}`, raw: data }
    const step = data?.data?.step
    const saleId = data?.data?.purchase?.id
    if (step === 'payment' && saleId && data?.data?.payment?.checkout_url) return { status: 'redirect', ref: String(saleId), redirectUrl: data.data.payment.checkout_url }
    if (step === 'completed' && saleId) return { status: 'processing', ref: String(saleId) }
    if (step === 'already_purchased') return { status: 'failed', error: 'Ce client a déjà acheté ce produit' }
    return { status: 'failed', error: `Chariow : réponse inattendue (${step ?? 'aucune étape'})`, raw: data }
  }

  async checkStatus(ref: string): Promise<StatusResult> {
    const { ok, data } = await httpJson(`${BASE}/sales/${encodeURIComponent(ref)}`, { headers: { Authorization: `Bearer ${this.creds.apiKey}` }, timeoutMs: 15_000 })
    if (!ok) return { status: 'pending', raw: data }
    const s = String(data?.data?.status ?? '')
    const status = ['completed', 'settled'].includes(s) ? 'paid' : ['failed', 'abandoned'].includes(s) ? 'failed' : 'pending'
    // Montant payé dans la devise du paiement (sinon celle du produit), en unités normales (99 = 99 $).
    const paid = data?.data?.payment?.amount ?? data?.data?.amount
    const amount = typeof paid?.value === 'number' ? paid.value : Number(paid?.value)
    return { status, ...(Number.isFinite(amount) && paid?.currency ? { amount, currency: String(paid.currency).toUpperCase() } : {}), raw: { status: s } }
  }

  webhookRef(payload: any): string | null {
    const id = payload?.sale?.id ?? payload?.data?.sale?.id ?? payload?.data?.purchase?.id ?? payload?.data?.id
    return id ? String(id) : null
  }

  /** Sans secret enregistré, le webhook est accepté (la vente est revérifiée par l'API). */
  async verifyWebhook(raw: string, header: HeaderGetter): Promise<boolean> {
    const secret = this.creds.webhookSecret?.trim()
    if (!secret) return true
    const got = (header('x-chariow-signature') ?? '').trim().replace(/^sha256=/i, '').toLowerCase()
    const want = createHmac('sha256', secret).update(raw).digest('hex')
    const a = Buffer.from(got)
    const b = Buffer.from(want)
    return a.length === b.length && timingSafeEqual(a, b)
  }
}
