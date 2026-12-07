import type { PaymentProvider } from '@zuri/shared'

export type ProviderMode = 'sandbox' | 'live'

export interface PaymentRequest {
  orderId: string
  orderNumber: string
  /** Amount to charge, in `currency`: the order total, converted when the provider does not take the order currency. */
  amount: number
  currency: string
  /** Mobile Money only (empty for card, wallet and platform payments). */
  phone: string
  country: string
  network: string
  customerName: string | null
  customerEmail: string | null
  /** What the customer buys, shown on hosted card pages (product name). */
  label?: string
  /** Où renvoyer le client après un paiement hébergé (page commande du storefront). */
  returnUrl: string
  /** Où renvoyer le client qui abandonne le paiement (page de vente du produit), si le prestataire le distingue. */
  cancelUrl?: string
  /** URL de webhook propre au compte de la boutique. */
  webhookUrl: string
  /** Identifiants produit chez les plateformes hébergées (Chariow/Maketou). */
  chariowProductId?: string | null
  maketouProductId?: string | null
  /** Maketou : produit en « Prix libre » (seul cas où le montant peut être imposé). */
  maketouFreePrice?: boolean
}

export type InitiateResult =
  | { status: 'processing'; ref: string; message?: string; raw?: unknown }
  | { status: 'redirect'; ref: string; redirectUrl: string; raw?: unknown }
  | { status: 'otp_required'; ref: string; otp: { flow: string; ussdInstruction?: string; oprToken?: string }; raw?: unknown }
  | { status: 'failed'; error: string; raw?: unknown }

export interface StatusResult {
  /** refunded and disputed only concern a payment that was paid (refund, chargeback). */
  status: 'paid' | 'failed' | 'pending' | 'refunded' | 'disputed'
  /** Montant confirmé par le provider, quand son API le renvoie : vérifié contre la commande. */
  amount?: number
  /** Devise de ce montant : le contrôle ne se fait que si elle est celle de la commande. */
  currency?: string
  raw?: unknown
}

/** Lecture d'un en-tête de la requête de webhook (insensible à la casse). */
export type HeaderGetter = (name: string) => string | undefined

/**
 * What a webhook is about. Its content is NEVER trusted: the payment is always checked again with checkStatus.
 * payment: a payment changed (paid, failed); refund and dispute: a paid payment was refunded or contested.
 */
export interface WebhookEvent {
  kind: 'payment' | 'refund' | 'dispute'
  ref: string
}

export type RefundResult = { ok: true; ref: string } | { ok: false; error: string }

export interface PaymentProviderClient {
  readonly name: PaymentProvider
  initiate(req: PaymentRequest): Promise<InitiateResult>
  checkStatus(ref: string): Promise<StatusResult>
  /** Extrait la référence d'un webhook. Le statut n'est JAMAIS cru : on revérifie via checkStatus. */
  webhookRef(payload: unknown): string | null
  /** Richer reading of a webhook (refunds, disputes). Without it, every webhook is a payment event on webhookRef. */
  parseWebhook?(payload: unknown, header: HeaderGetter): WebhookEvent | null | Promise<WebhookEvent | null>
  /** Refund of a paid payment, for providers that support it (amount in the charge currency). */
  refund?(ref: string, amount: number, currency: string): Promise<RefundResult>
  /**
   * Signature du webhook, quand la plateforme en fournit une. false : webhook ignoré. La vente reste de toute
   * façon revérifiée par l'API : la signature évite seulement des appels inutiles provoqués par un tiers.
   */
  verifyWebhook?(raw: string, header: HeaderGetter, payload: unknown): Promise<boolean>
  confirmOtp?(req: PaymentRequest, ref: string, otp: string, otpData: Record<string, unknown>): Promise<InitiateResult>
}

export class ProviderHttpError extends Error {}

/** fetch JSON avec délai, un provider lent ne doit pas bloquer la requête du client. */
export async function httpJson(url: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<{ ok: boolean; status: number; data: any }> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(init.timeoutMs ?? 15_000) })
  const text = await res.text()
  let data: any = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { raw: text.slice(0, 500) }
  }
  return { ok: res.ok, status: res.status, data }
}

export const digits = (s: string) => s.replace(/\D/g, '')
export const intAmount = (n: number) => Math.ceil(n)
