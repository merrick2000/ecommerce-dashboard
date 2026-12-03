import { createPublicKey, verify } from 'node:crypto'
import { httpJson, intAmount, type HeaderGetter, type InitiateResult, type PaymentProviderClient, type PaymentRequest, type StatusResult } from '../types'

const BASE = 'https://api.maketou.net'

/**
 * Maketou (https://docs-api.maketou.com) : paiement hébergé, panier créé pour un produit Maketou.
 * Webhook passé à chaque panier (webhookUrl) : corps identique à la lecture du panier { id, status, ... },
 * envoyé pour completed et payment_failed (un payment_failed peut devenir completed). Signature Ed25519 :
 * X-Cart-Signature: t=<secondes>,v1=<base64> sur « t.JSON canonique » (clés triées, sans espaces), clé
 * publique commune à toutes les boutiques (GET /api/v1/stores/cart/webhook-signing-key, sans clé API).
 */
export class Maketou implements PaymentProviderClient {
  readonly name = 'maketou' as const
  constructor(private creds: { apiKey: string }) {}

  async initiate(req: PaymentRequest): Promise<InitiateResult> {
    if (!req.maketouProductId) return { status: 'failed', error: 'Identifiant Maketou non configuré pour ce produit' }
    const [first = 'Client', ...rest] = (req.customerName || 'Client').trim().split(/\s+/)
    const { status, data } = await httpJson(`${BASE}/api/v1/stores/cart/checkout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.creds.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productDocumentId: req.maketouProductId,
        email: req.customerEmail,
        firstName: first,
        lastName: rest.join(' ') || first,
        phone: req.phone,
        redirectURL: req.returnUrl,
        webhookUrl: req.webhookUrl,
        // Montant imposé seulement pour un produit en « Prix libre » chez Maketou (sinon refusé ou ignoré).
        ...(req.maketouFreePrice ? { customerPrice: intAmount(req.amount) } : {}),
        meta: { order_id: String(req.orderId) },
      }),
      timeoutMs: 30_000,
    })
    if (status === 201 && data?.cart?.id && data?.redirectUrl) return { status: 'redirect', ref: String(data.cart.id), redirectUrl: data.redirectUrl }
    if (data?.code === 'CUSTOMER_PRICE_BELOW_MINIMUM') return { status: 'failed', error: 'Maketou : le total est sous le prix minimum du produit en Prix libre', raw: data }
    return { status: 'failed', error: data?.message ?? data?.code ?? `Maketou HTTP ${status}`, raw: data }
  }

  async checkStatus(ref: string): Promise<StatusResult> {
    const { ok, data } = await httpJson(`${BASE}/api/v1/stores/cart/${encodeURIComponent(ref)}`, { headers: { Authorization: `Bearer ${this.creds.apiKey}` }, timeoutMs: 15_000 })
    if (!ok) return { status: 'pending', raw: data }
    const s = String(data?.status ?? '')
    return { status: s === 'completed' ? 'paid' : ['payment_failed', 'abandoned'].includes(s) ? 'failed' : 'pending', raw: { status: s } }
  }

  webhookRef(payload: any): string | null {
    return payload?.id ? String(payload.id) : null
  }

  async verifyWebhook(_raw: string, header: HeaderGetter, payload: unknown): Promise<boolean> {
    const sig = header('x-cart-signature') ?? ''
    const t = sig.match(/t=(\d+)/)?.[1]
    const v1 = sig.match(/v1=([^,]+)/)?.[1]
    if (!t || !v1) return false
    if (Math.abs(Math.floor(Date.now() / 1000) - Number(t)) > 300) return false
    const pem = await signingKey()
    // Clé publique injoignable : on accepte, la vente est revérifiée par l'API.
    if (!pem) return true
    try {
      return verify(null, Buffer.from(`${t}.${canonicalJson(payload)}`), createPublicKey(pem), Buffer.from(v1, 'base64'))
    } catch {
      return false
    }
  }
}

/** JSON canonique de Maketou : clés triées à tous les niveaux, sans espaces, valeurs undefined retirées. */
export function canonicalJson(v: unknown): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v)
  if (Array.isArray(v)) return `[${v.map((x) => (x === undefined ? 'null' : canonicalJson(x))).join(',')}]`
  const o = v as Record<string, unknown>
  const keys = Object.keys(o)
    .filter((k) => o[k] !== undefined)
    .sort((a, b) => a.localeCompare(b))
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(o[k])}`).join(',')}}`
}

let keyCache: { pem: string; at: number } | null = null
/** Clé publique de signature, gardée 24 heures. Remplaçable en test. */
export let signingKey = async (): Promise<string | null> => {
  if (keyCache && Date.now() - keyCache.at < 86400_000) return keyCache.pem
  const { ok, data } = await httpJson(`${BASE}/api/v1/stores/cart/webhook-signing-key`, { timeoutMs: 8000 }).catch(() => ({ ok: false, data: null }))
  if (!ok || typeof data?.publicKey !== 'string') return keyCache?.pem ?? null
  keyCache = { pem: data.publicKey, at: Date.now() }
  return keyCache.pem
}
export function setSigningKey(f: typeof signingKey) {
  signingKey = f
}
