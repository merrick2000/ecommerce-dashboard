import type { PaymentFamily, PaymentProvider } from '@zuri/shared'
import { planForStore, resolveFeatures, storeOwner } from '../services/platform'
import { refreshBillingByRef } from '../services/billing'
import { and, asc, desc, eq, gte, inArray, isNotNull, lte, or, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { orderEvents, orderItems, orders, paymentAccounts, paymentTransactions, products, stores, type Order } from '../db/schema'
import { decryptJson } from '../lib/crypto'
import { env } from '../lib/env'
import { badRequest, conflict, HttpError, notFound } from '../lib/errors'
import { markOrderPaid, markOrderRefunded } from '../services/orders'
import { roundMoney } from '../services/pricing'
import { reconcilePoOrders, refreshPoOrder } from '../services/po'
import { expectedCharge, quoteCharge } from './charge'
import { HOSTED_PROVIDERS, isHosted, makeClient, specOf, type ProviderSpec } from './registry'
import { ROUTING } from './routing'
import type { InitiateResult, PaymentProviderClient, PaymentRequest, ProviderMode, StatusResult } from './types'
import { type StoreAddress, storeLink } from '../lib/store-url'

export { makeClient, setClientFactory } from './registry'

type Creds = Partial<Record<ProviderMode, Record<string, string>>>
const MAX_ATTEMPTS_PER_HOUR = 5
/** Rounding tolerance (providers round up): one unit for currencies without cents, one cent otherwise. */
const tolerance = (currency: string) => (roundMoney(0.01, currency) === 0 ? 1 : 0.01)
/** How long a sale marked failed at a hosted platform is still checked again. */
const LATE_PAYMENT_MS = 48 * 3600_000

export interface LoadedAccount {
  id: number
  provider: PaymentProvider
  spec: ProviderSpec
  mode: ProviderMode
  webhookToken: string
  client: PaymentProviderClient
}

export async function loadAccounts(storeId: string, onlyEnabled = true): Promise<LoadedAccount[]> {
  const rows = await db
    .select()
    .from(paymentAccounts)
    .where(onlyEnabled ? and(eq(paymentAccounts.storeId, storeId), eq(paymentAccounts.enabled, true)) : eq(paymentAccounts.storeId, storeId))
  return rows.flatMap((row) => {
    const creds = decryptJson<Creds>(row.credentialsEnc, {})
    const spec = specOf(row.provider)
    if (!spec) return []
    const mode: ProviderMode = spec.hosted ? 'live' : row.mode
    const client = makeClient(row.provider, mode, creds[mode] ?? {})
    return client ? [{ id: row.id, provider: row.provider, spec, mode, webhookToken: row.webhookToken, client }] : []
  })
}

export const webhookUrl = (provider: string, token: string) => `${env.APP_URL.replace(/\/$/, '')}/api/v1/webhooks/${provider}/${token}`

/** Families included in the card plan feature (Pro and above): bank card and PayPal. */
const PLAN_FAMILIES: readonly PaymentFamily[] = ['card', 'wallet']

/**
 * Accounts customers can pay with right now. Bank card and PayPal accounts only count while the store's plan
 * includes them (Pro and above): a downgraded store keeps its keys, they simply stop being offered.
 */
async function payableAccounts(storeId: string): Promise<LoadedAccount[]> {
  let accounts = await loadAccounts(storeId)
  // Card through a Zuri subaccount: digital products only. An active physical product in the store takes it away.
  if (accounts.some((a) => a.provider === 'whop_platform') && (await (await import('../services/whop-subaccounts')).storeHasPhysical(storeId))) accounts = accounts.filter((a) => a.provider !== 'whop_platform')
  // The subaccount is approved by Zuri and carries Zuri's fee: it does not depend on the plan's card feature.
  const planned = (a: LoadedAccount) => PLAN_FAMILIES.includes(a.spec.family) && a.provider !== 'whop_platform'
  if (!accounts.some(planned)) return accounts
  return (await planForStore(storeId)).features.cardPayments ? accounts : accounts.filter((a) => !planned(a))
}

function networksOf(accounts: LoadedAccount[]) {
  const enabled = new Set(accounts.filter((a) => a.spec.routed).map((a) => a.provider as string))
  const out: { country: string; networks: string[] }[] = []
  for (const [country, networks] of Object.entries(ROUTING)) {
    const ok = Object.entries(networks)
      .filter(([, providers]) => providers.some((p) => enabled.has(p)))
      .map(([n]) => n)
    if (ok.length) out.push({ country, networks: ok })
  }
  return out
}

/** Pays et réseaux réellement payables pour cette boutique (selon les moyens activés). */
export async function availableNetworks(storeId: string) {
  return (await paymentOptions(storeId)).networks
}

type MethodOption = { provider: PaymentProvider; test: boolean }

/**
 * Everything the checkout can offer: Mobile Money networks by country, bank card and PayPal (test: no real charge).
 * paypal.currency: what PayPal charges for an order in `currency` when it does not take it (euros for FCFA).
 */
export async function paymentOptions(storeId: string): Promise<{ networks: { country: string; networks: string[] }[]; card: (MethodOption & { currencies: readonly string[] }) | null; paypal: (MethodOption & { currencies: readonly string[] }) | null }> {
  const owner = await storeOwner(storeId)
  if (!owner || !(await resolveFeatures(owner)).onlinePayments) return { networks: [], card: null, paypal: null }
  const accounts = await payableAccounts(storeId)
  const pick = (family: PaymentFamily) => {
    // Card: Stripe first when both are connected (it charges the order currency as is), then Whop.
    const a = accounts.find((x) => x.spec.family === family && x.provider === 'stripe') ?? accounts.find((x) => x.spec.family === family)
    return a ? { provider: a.provider, test: a.mode === 'sandbox', currencies: a.spec.currencies ?? [] } : null
  }
  return { networks: networksOf(accounts), card: pick('card'), paypal: pick('wallet') }
}

/** The store can take an online payment through its own accounts (Mobile Money or card). */
export async function hasOnlinePayment(storeId: string) {
  const o = await paymentOptions(storeId)
  return o.networks.length > 0 || o.card !== null || o.paypal !== null
}

async function loadPayableOrder(token: string) {
  const [row] = await db.select({ order: orders, store: stores }).from(orders).innerJoin(stores, eq(stores.id, orders.storeId)).where(eq(orders.accessToken, token)).limit(1)
  if (!row) throw notFound('Commande')
  const [item] = await db.select({ product: products }).from(orderItems).innerJoin(products, eq(products.id, orderItems.productId)).where(eq(orderItems.orderId, row.order.id)).limit(1)
  return { ...row, product: item?.product ?? null }
}

/** How the customer chose to pay. Mobile Money needs a country and a network; the other families do not. */
export type PayInput =
  | { method: 'mobile_money'; country: string; network: string; phone?: string }
  | { method: Exclude<PaymentFamily, 'mobile_money' | 'manual' | 'platform'>; provider?: PaymentProvider; country?: string }

function buildRequest(order: Order, store: StoreAddress, input: { country: string; network: string; phone: string }, account: LoadedAccount, product: Awaited<ReturnType<typeof loadPayableOrder>>['product'], charge: { amount: number; currency: string }): PaymentRequest {
  const integration = product?.payment.method === 'integration' ? product.payment.integration : null
  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    amount: charge.amount,
    currency: charge.currency,
    phone: input.phone,
    country: input.country,
    network: input.network,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    label: product?.name ?? undefined,
    returnUrl: storeLink(store, `/order/${order.accessToken}`),
    cancelUrl: product ? storeLink(store, `/p/${product.id}#commander`) : undefined,
    webhookUrl: webhookUrl(account.provider, account.webhookToken),
    chariowProductId: integration?.platform === 'chariow' ? integration.productId : null,
    maketouProductId: integration?.platform === 'maketou' ? integration.productId : null,
    maketouFreePrice: integration?.platform === 'maketou' ? Boolean(integration.freePrice) : false,
  }
}

/** Charge of a transaction already started (same amount as the payment request, rate frozen then). */
function chargeOf(order: Order, tx: { chargeAmount: number | null; chargeCurrency: string | null }) {
  return tx.chargeCurrency && tx.chargeAmount != null ? { amount: Number(tx.chargeAmount), currency: tx.chargeCurrency } : { amount: order.total, currency: order.currency }
}

export type PublicPaymentResponse =
  | { status: 'processing'; message: string }
  | { status: 'redirect'; redirectUrl: string }
  | { status: 'otp_required'; ussdInstruction?: string }
  | { status: 'paid' }

/**
 * Accounts that can take this payment, in the order to try them (automatic fallback):
 * - platform sale (product sold on Chariow, Maketou...): the product's platform;
 * - Mobile Money: the providers routed for the country and network;
 * - card, wallet: the store's accounts of that family (the one the customer picked first).
 */
function candidatesFor(order: Order, product: Awaited<ReturnType<typeof loadPayableOrder>>['product'], input: PayInput, accounts: LoadedAccount[]): LoadedAccount[] | { redirectUrl: string } {
  if (order.paymentMethod === 'external') {
    const integration = product?.payment.method === 'integration' ? product.payment.integration : null
    if (!integration) throw badRequest('Aucune plateforme configurée pour ce produit')
    // Selar / lien : simple redirection, la vente est confirmée par la plateforme.
    if (integration.platform === 'selar' || integration.platform === 'link') return { redirectUrl: integration.url! }
    const found = accounts.filter((a) => a.provider === integration.platform)
    if (!found.length) throw badRequest(`La plateforme ${integration.platform} n’est pas connectée`, 'integration_disabled')
    return found
  }
  if (input.method === 'mobile_money') {
    const route = ROUTING[input.country]?.[input.network] ?? []
    const found = route.flatMap((p) => accounts.filter((a) => a.provider === p && a.spec.routed))
    if (!found.length) throw badRequest('Ce réseau n’est pas disponible', 'network_unavailable')
    return found
  }
  const family = accounts.filter((a) => a.spec.family === input.method)
  const found = input.provider ? [...family.filter((a) => a.provider === input.provider), ...family.filter((a) => a.provider !== input.provider)] : family
  if (!found.length) throw badRequest('Ce moyen de paiement n’est pas disponible', 'method_unavailable')
  return found
}

/**
 * Lance le paiement d'une commande. Essaie les providers dans l'ordre (repli automatique) et limite le
 * nombre de tentatives, l'ancien code permettait de spammer des demandes USSD vers n'importe quel numéro.
 */
export async function initiatePayment(token: string, raw: PayInput): Promise<PublicPaymentResponse> {
  const { order, store, product } = await loadPayableOrder(token)
  // Reprise depuis la page commande (paiement sur une plateforme) : le numéro de la commande suffit.
  const mobile = raw.method === 'mobile_money' ? { country: raw.country, network: raw.network, phone: raw.phone || order.customerPhone || '' } : { country: raw.country ?? '', network: '', phone: '' }
  if (raw.method === 'mobile_money' && order.paymentMethod !== 'external' && mobile.phone.length < 6) throw badRequest('Numéro de téléphone requis', 'phone_required')
  if (order.paymentStatus === 'paid') return { status: 'paid' }
  if (order.paymentStatus !== 'pending') throw conflict('Cette commande ne peut plus être payée', 'not_payable')
  if (order.paymentMethod === 'cod') throw badRequest('Cette commande se paie à la livraison', 'cod_order')
  if (order.paymentMethod === 'manual') throw badRequest('Cette commande se paie selon les instructions de la boutique', 'manual_order')

  const [{ attempts } = { attempts: 0 }] = await db
    .select({ attempts: dsql<number>`count(*)::int` })
    .from(paymentTransactions)
    .where(and(eq(paymentTransactions.orderId, order.id), gte(paymentTransactions.createdAt, new Date(Date.now() - 3600_000))))
  if (attempts >= MAX_ATTEMPTS_PER_HOUR) throw new HttpError(429, 'Trop de tentatives de paiement. Réessayez dans une heure.', 'too_many_attempts')

  let picked = candidatesFor(order, product, raw, await payableAccounts(store.id))
  if (!Array.isArray(picked)) return { status: 'redirect', redirectUrl: picked.redirectUrl }
  // Never a physical product through a Zuri subaccount, whatever the store had when the page was opened.
  if (picked.some((a) => a.provider === 'whop_platform')) {
    const [physical] = await db.select({ id: orderItems.id }).from(orderItems).where(and(eq(orderItems.orderId, order.id), eq(orderItems.productType, 'physical'))).limit(1)
    if (physical) {
      picked = picked.filter((a) => a.provider !== 'whop_platform')
      if (!picked.length) throw badRequest('La carte n’est pas disponible pour cette commande', 'method_unavailable')
    }
  }

  const errors: string[] = []
  for (const account of picked) {
    let result: InitiateResult
    let charge: Awaited<ReturnType<typeof quoteCharge>> = { amount: order.total, currency: order.currency, fxRate: null }
    try {
      charge = await quoteCharge(order.total, order.currency, account.spec)
      result = await account.client.initiate(buildRequest(order, store, mobile, account, product, charge))
    } catch (e) {
      result = { status: 'failed', error: e instanceof Error ? e.message : 'Erreur réseau' }
    }
    const converted = charge.fxRate != null
    await db.insert(paymentTransactions).values({
      orderId: order.id,
      provider: account.provider,
      providerRef: result.status === 'failed' ? null : result.ref,
      country: mobile.country || null,
      network: mobile.network || null,
      phone: mobile.phone || null,
      status: result.status,
      amount: order.total,
      currency: order.currency,
      chargeAmount: converted ? charge.amount : null,
      chargeCurrency: converted ? charge.currency : null,
      fxRate: charge.fxRate,
      providerResponse: result.status === 'otp_required' ? { otp: result.otp } : null,
      errorMessage: result.status === 'failed' ? result.error.slice(0, 500) : null,
    })
    if (result.status === 'failed') {
      errors.push(`${account.provider}: ${result.error}`)
      continue
    }
    await db.update(orders).set({ paymentProvider: account.provider, paymentRef: result.ref }).where(eq(orders.id, order.id))
    await db.insert(orderEvents).values({
      orderId: order.id,
      type: 'payment_started',
      message: `Paiement lancé via ${account.provider}${converted ? ` (${charge.amount} ${charge.currency})` : ''}`,
      data: { method: account.spec.family, network: mobile.network || undefined, country: mobile.country || undefined, ...(converted ? { chargeAmount: charge.amount, chargeCurrency: charge.currency, fxRate: charge.fxRate } : {}) },
    })
    if (result.status === 'redirect') return { status: 'redirect', redirectUrl: result.redirectUrl }
    if (result.status === 'otp_required') return { status: 'otp_required', ussdInstruction: result.otp.ussdInstruction }
    return { status: 'processing', message: 'Validez le paiement sur votre téléphone' }
  }
  console.warn(`[payments] échec commande ${order.orderNumber}:`, errors)
  throw new HttpError(424, 'Le paiement n’a pas pu être lancé. Réessayez ou choisissez un autre réseau.', 'payment_failed')
}

export async function confirmOtp(token: string, otp: string): Promise<PublicPaymentResponse> {
  const { order, store, product } = await loadPayableOrder(token)
  if (order.paymentStatus === 'paid') return { status: 'paid' }
  const [tx] = await db
    .select()
    .from(paymentTransactions)
    .where(and(eq(paymentTransactions.orderId, order.id), eq(paymentTransactions.status, 'otp_required')))
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(1)
  if (!tx) throw badRequest('Aucun paiement en attente de code', 'no_otp_pending')
  const account = (await loadAccounts(store.id)).find((a) => a.provider === tx.provider)
  if (!account?.client.confirmOtp) throw badRequest('Ce moyen de paiement ne gère pas les codes')
  const req = buildRequest(order, store, { country: tx.country ?? '', network: tx.network ?? '', phone: tx.phone ?? '' }, account, product, chargeOf(order, tx))
  const otpData = ((tx.providerResponse as { otp?: Record<string, unknown> } | null)?.otp ?? {}) as Record<string, unknown>
  const result = await account.client.confirmOtp(req, tx.providerRef ?? '', otp, otpData)
  if (result.status === 'failed') {
    await db.update(paymentTransactions).set({ errorMessage: result.error.slice(0, 500) }).where(eq(paymentTransactions.id, tx.id))
    throw badRequest(result.error || 'Code invalide', 'otp_invalid')
  }
  const ref = result.ref
  await db.update(paymentTransactions).set({ status: result.status === 'redirect' ? 'redirect' : 'processing', providerRef: ref }).where(eq(paymentTransactions.id, tx.id))
  if (ref !== order.paymentRef) await db.update(orders).set({ paymentRef: ref }).where(eq(orders.id, order.id))
  const state = await refreshOrderPayment(order.id)
  if (state === 'paid') return { status: 'paid' }
  if (result.status === 'redirect') return { status: 'redirect', redirectUrl: result.redirectUrl }
  return { status: 'processing', message: 'Paiement en cours de validation' }
}

/**
 * Interroge le provider pour les transactions en cours de la commande.
 * C'est la SEULE voie qui peut marquer une commande payée côté provider
 * (webhook, polling et réconciliation passent tous par ici).
 */
export async function refreshOrderPayment(orderId: string): Promise<'paid' | 'pending' | 'failed'> {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) return 'failed'
  if (order.paymentStatus === 'paid') return 'paid'
  // Payment Orchestrator : lecture serveur de la session (seule voie avec le webhook signé).
  if (order.poSessionId) return refreshPoOrder(order)
  const txs = await db
    .select()
    .from(paymentTransactions)
    .where(and(eq(paymentTransactions.orderId, orderId), or(inArray(paymentTransactions.status, ['processing', 'redirect', 'otp_required']), lateHosted())))
    .orderBy(desc(paymentTransactions.createdAt))
    .limit(5)
  if (!txs.length) return 'pending'
  const accounts = await loadAccounts(order.storeId, false)
  let anyPending = false
  for (const tx of txs) {
    if (!tx.providerRef || tx.providerRef.startsWith('pending:')) {
      anyPending = true
      continue
    }
    const account = accounts.find((a) => a.provider === tx.provider)
    if (!account) continue
    let res: StatusResult
    try {
      res = await account.client.checkStatus(tx.providerRef)
    } catch {
      anyPending = true
      continue
    }
    if (res.status === 'paid') {
      // The amount is checked against the current order total, in the currency the provider charged.
      const due = expectedCharge(order, tx)
      const short = res.amount !== undefined && (!res.currency || res.currency === due.currency) && res.amount + tolerance(due.currency) < due.amount
      if (short && isHosted(tx.provider)) {
        // Plateforme hébergée : le client a payé le prix fixé chez elle, qui lui livre déjà le produit. On livre
        // aussi, et on prévient le vendeur que ses prix diffèrent.
        await db.insert(orderEvents).values({ orderId, type: 'payment_amount_mismatch', message: `Montant payé sur ${tx.provider} (${res.amount} ${res.currency ?? ''}) inférieur au total Zuri (${due.amount}) : vérifiez le prix du produit sur ${tx.provider}`, data: { provider: tx.provider, ref: tx.providerRef } })
      } else if (short) {
        // Montant payé inférieur à la commande : on ne livre pas, on signale.
        await db.update(paymentTransactions).set({ status: 'failed', errorMessage: `Montant reçu ${res.amount} < ${due.amount}` }).where(eq(paymentTransactions.id, tx.id))
        await db.insert(orderEvents).values({ orderId, type: 'payment_amount_mismatch', message: `Montant reçu (${res.amount}) inférieur au total (${due.amount} ${due.currency})`, data: { provider: tx.provider, ref: tx.providerRef } })
        continue
      }
      await db.update(paymentTransactions).set({ status: 'paid' }).where(eq(paymentTransactions.id, tx.id))
      await markOrderPaid(orderId, { provider: tx.provider, ref: tx.providerRef })
      return 'paid'
    }
    if (res.status === 'failed') {
      if (tx.status !== 'failed') await db.update(paymentTransactions).set({ status: 'failed', errorMessage: 'Refusé par le provider' }).where(eq(paymentTransactions.id, tx.id))
    } else anyPending = true
  }
  return anyPending ? 'pending' : 'failed'
}

/**
 * Refund or chargeback on a PAID payment, as the provider's API reports it (never as the webhook claims):
 * - refunded (refund, lost dispute): transaction and order refunded, wallet debited if Zuri collected;
 * - disputed: transaction flagged, the seller sees it in the order history;
 * - paid again after a dispute: the dispute was won.
 */
export async function syncSettledPayment(txId: number): Promise<'refunded' | 'disputed' | 'paid' | 'unchanged'> {
  const [row] = await db.select({ tx: paymentTransactions, storeId: orders.storeId }).from(paymentTransactions).innerJoin(orders, eq(orders.id, paymentTransactions.orderId)).where(eq(paymentTransactions.id, txId)).limit(1)
  if (!row || !row.tx.providerRef || !['paid', 'disputed'].includes(row.tx.status)) return 'unchanged'
  const { tx } = row
  const account = (await loadAccounts(row.storeId, false)).find((a) => a.provider === tx.provider)
  if (!account) return 'unchanged'
  const res = await account.client.checkStatus(tx.providerRef!)
  const ref = tx.providerRef!
  if (res.status === 'refunded') {
    await db.update(paymentTransactions).set({ status: 'refunded' }).where(eq(paymentTransactions.id, tx.id))
    const note = tx.status === 'disputed' ? `Contestation perdue : paiement remboursé au client (${tx.provider})` : `Paiement remboursé au client (${tx.provider})`
    await markOrderRefunded(tx.orderId, { provider: tx.provider, ref, note })
    return 'refunded'
  }
  if (res.status === 'disputed' && tx.status !== 'disputed') {
    await db.update(paymentTransactions).set({ status: 'disputed' }).where(eq(paymentTransactions.id, tx.id))
    await db.insert(orderEvents).values({ orderId: tx.orderId, type: 'payment_disputed', message: `Le client conteste le paiement auprès de sa banque (${tx.provider}). Répondez depuis votre compte ${tx.provider}.`, data: { provider: tx.provider, ref } })
    return 'disputed'
  }
  if (res.status === 'paid' && tx.status === 'disputed') {
    await db.update(paymentTransactions).set({ status: 'paid' }).where(eq(paymentTransactions.id, tx.id))
    await db.insert(orderEvents).values({ orderId: tx.orderId, type: 'payment_dispute_won', message: `Contestation gagnée : le paiement reste acquis (${tx.provider})`, data: { provider: tx.provider, ref } })
    return 'paid'
  }
  return 'unchanged'
}

/** Statut pour le polling du storefront, limité côté route pour ne pas marteler les providers. */
export async function paymentStatus(token: string) {
  const [order] = await db.select({ id: orders.id, paymentStatus: orders.paymentStatus }).from(orders).where(eq(orders.accessToken, token)).limit(1)
  if (!order) throw notFound('Commande')
  if (order.paymentStatus === 'paid') return { status: 'paid' as const }
  return { status: await refreshOrderPayment(order.id) }
}

/** Ventes échouées récentes chez une plateforme hébergée : encore revérifiées (paiement tardif). */
function lateHosted() {
  return and(eq(paymentTransactions.status, 'failed'), inArray(paymentTransactions.provider, HOSTED_PROVIDERS), isNotNull(paymentTransactions.providerRef), gte(paymentTransactions.createdAt, new Date(Date.now() - LATE_PAYMENT_MS)))!
}

/** Runs `fn` on every item, at most `limit` at a time, and stops starting new ones after `deadline`. */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>, deadline = Infinity): Promise<R[]> {
  const out: R[] = []
  let i = 0
  const lane = async () => {
    while (i < items.length && Date.now() < deadline) {
      const item = items[i++]!
      try {
        out.push(await fn(item))
      } catch (e) {
        console.warn('[payments] reconcile item', e instanceof Error ? e.message : e)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane))
  return out
}

/** Concurrent provider calls during a reconciliation (spread over several providers). */
const RECONCILE_CONCURRENCY = 8
/** A reconciliation runs every 5 minutes: it stops starting new checks after 4. */
const RECONCILE_BUDGET_MS = 4 * 60_000

/**
 * Réconciliation périodique (toutes les 5 minutes) : rattrape les paiements dont le client a fermé la page, et
 * les paiements validés en retard chez Chariow ou Maketou (vente d'abord « échouée » puis payée). Les plus anciens
 * d'abord, plusieurs à la fois ; ce qui ne tient pas dans le temps imparti passe au tour suivant.
 */
export async function reconcilePendingPayments() {
  const deadline = Date.now() + RECONCILE_BUDGET_MS
  const rows = await db
    .select({ orderId: paymentTransactions.orderId, first: dsql<Date>`min(${paymentTransactions.createdAt})` })
    .from(paymentTransactions)
    .innerJoin(orders, eq(orders.id, paymentTransactions.orderId))
    .where(
      and(
        or(inArray(paymentTransactions.status, ['processing', 'redirect']), lateHosted()),
        eq(orders.paymentStatus, 'pending'),
        gte(paymentTransactions.createdAt, new Date(Date.now() - 48 * 3600_000)),
        lte(paymentTransactions.createdAt, new Date(Date.now() - 2 * 60_000)),
      ),
    )
    .groupBy(paymentTransactions.orderId)
    .orderBy(asc(dsql`min(${paymentTransactions.createdAt})`))
    .limit(5000)
  const states = await mapLimit(rows, RECONCILE_CONCURRENCY, ({ orderId }) => refreshOrderPayment(orderId), deadline)
  const paid = states.filter((s) => s === 'paid').length
  const po = await reconcilePoOrders()
  const { drainWebhookEvents } = await import('./webhooks')
  const hooks = await drainWebhookEvents(deadline)
  return { checked: rows.length + po.checked, paid: paid + po.paid, unfinished: rows.length - states.length, webhooks: hooks }
}
