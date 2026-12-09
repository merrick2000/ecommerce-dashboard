/**
 * Subscriptions paid by card through Zuri's own Whop account.
 *
 * - 1 month: a monthly renewal, charged every 30 days until the seller stops it (cancelled at the end of the
 *   paid period, from the Subscription page). Each renewal payment adds 30 days.
 * - 6, 12 or 24 months: one payment, nothing charged afterwards (same as Mobile Money).
 *
 * The plan is only extended after the payment is read again from the Whop API (status paid, currency and amount
 * checked). Webhooks are signed; the payment id dedupes renewals.
 */
import { intlPriceFor, PLANS, promoPriceIntl, type BillingMonths, type PlanId } from '@zuri/shared'
import { and, eq, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { billingPayments, subscriptions, type User } from '../db/schema'
import { decryptJson, encryptJson, randomToken, safeEqual } from '../lib/crypto'
import { env } from '../lib/env'
import { HttpError } from '../lib/errors'
import { cancelWhopMembership, connectWhop, WHOP_PLATFORM_EVENTS, createWhopCheckout, disconnectWhop, getWhopPayment, isWhopPaid, listWhopPayments, verifyWhopSignature, whopPaidAmount, whopPaymentIdOf, whopVariantOf, WhopApiError, type WhopPayment } from '../payments/providers/whop'
import type { ProviderMode } from '../payments/types'
import { activatePaid, billingPromo } from './billing'
import { getSetting, setSetting } from './platform'

export interface PlatformWhop {
  mode: ProviderMode
  apiKey: string
  companyId: string
  webhookId: string
  webhookSecret: string
  /** Part of the webhook address, so that only Whop knows it. */
  token: string
  name: string | null
  connectedAt: string
}

export const RENEWAL_DAYS = 30

export async function platformWhop(): Promise<PlatformWhop | null> {
  const v = decryptJson<PlatformWhop | null>(await getSetting<string | null>('whop.platform', null), null)
  return v?.apiKey && v.companyId ? v : null
}

export const whopBillingWebhookUrl = (token: string) => `${env.APP_URL.replace(/\/$/, '')}/api/v1/webhooks/whop-billing/${token}`

/** Super admin: checks the key, creates the webhook in Zuri's Whop account and keeps everything encrypted. */
export async function connectPlatformWhop(input: { mode: ProviderMode; apiKey: string; companyId: string }) {
  const prev = await platformWhop()
  const token = prev?.token ?? randomToken(24)
  let r: Awaited<ReturnType<typeof connectWhop>>
  try {
    r = await connectWhop(input.mode, input, whopBillingWebhookUrl(token), prev && prev.apiKey === input.apiKey && prev.mode === input.mode ? prev.webhookId : null, { events: WHOP_PLATFORM_EVENTS, childResourceEvents: true })
  } catch (e) {
    if (e instanceof WhopApiError && e.status === 401) throw new HttpError(422, input.mode === 'live' ? 'Whop refuse cette clé. Une clé de production vient de whop.com, pas de sandbox.whop.com.' : 'Whop refuse cette clé. En mode test, la clé vient de sandbox.whop.com.', 'whop_key_invalid')
    if (e instanceof WhopApiError && (e.status === 403 || e.status === 404)) throw new HttpError(422, 'Whop refuse l’accès : vérifie l’identifiant biz_ et les droits de la clé (paiements, checkout, abonnements et webhooks).', 'whop_key_permissions')
    if (e instanceof WhopApiError) throw new HttpError(422, `Whop : ${e.message}`, 'whop_error')
    throw new HttpError(503, 'Whop ne répond pas pour le moment. Réessaie dans un instant.', 'whop_unreachable')
  }
  if (prev && (prev.apiKey !== input.apiKey || prev.mode !== input.mode)) await disconnectWhop(prev.mode, prev.apiKey, prev.webhookId)
  const cfg: PlatformWhop = { ...input, webhookId: r.webhookId, webhookSecret: r.webhookSecret, token, name: r.name, connectedAt: new Date().toISOString() }
  await setSetting('whop.platform', encryptJson(cfg))
  return cfg
}

export async function disconnectPlatformWhop() {
  const prev = await platformWhop()
  if (prev) await disconnectWhop(prev.mode, prev.apiKey, prev.webhookId)
  await setSetting('whop.platform', null)
}

/** What the dashboard needs to offer the card (no secret). */
export async function whopGateway() {
  const cfg = await platformWhop()
  return cfg ? { test: cfg.mode === 'sandbox', currencies: ['usd', 'eur'] as const } : null
}

export const cardPrice = async (plan: Exclude<PlanId, 'free'>, months: BillingMonths, currency: 'usd' | 'eur') => {
  const list = intlPriceFor(plan, currency, months)
  return { list, amount: promoPriceIntl(list, await billingPromo()) }
}

/** Opens Whop's payment page for a plan. 1 month: a monthly renewal; longer: one payment. */
export async function startWhopBilling(user: User, input: { plan: Exclude<PlanId, 'free'>; months: BillingMonths; currency: 'usd' | 'eur' }) {
  const cfg = await platformWhop()
  if (!cfg) throw new HttpError(503, 'Le paiement par carte n’est pas encore disponible.', 'card_unavailable')
  const { list, amount } = await cardPrice(input.plan, input.months, input.currency)
  const currency = input.currency.toUpperCase()
  const renewal = input.months === 1
  const [bp] = await db.insert(billingPayments).values({ userId: user.id, plan: input.plan, months: input.months, amount, listAmount: list, currency, provider: 'whop' }).returning()
  const app = env.APP_URL.replace(/\/$/, '')
  try {
    const c = await createWhopCheckout(cfg.mode, cfg, {
      title: `Zuri ${PLANS[input.plan].name}${renewal ? '' : ` · ${input.months} mois`}`,
      amount,
      currency,
      renewal,
      metadata: { kind: 'billing', billing_payment_id: String(bp!.id), user_id: String(user.id), plan: input.plan, months: String(input.months) },
      redirectUrl: `${app}/billing?payment=${bp!.id}`,
      idempotencyKey: `zuri-billing-${bp!.id}`,
    })
    await db.update(billingPayments).set({ providerRef: c.variantId }).where(eq(billingPayments.id, bp!.id))
    return { id: bp!.id, status: 'redirect' as const, redirectUrl: c.purchaseUrl }
  } catch (e) {
    const reason = e instanceof Error ? e.message : 'Erreur inconnue'
    await db.update(billingPayments).set({ status: 'failed', error: `Whop : ${reason}`.slice(0, 300) }).where(eq(billingPayments.id, bp!.id))
    console.warn('[billing whop]', reason)
    throw new HttpError(424, `Le paiement par carte n’a pas pu être préparé. Réessaie dans un instant.${user.isPlatformAdmin ? ` (Détail pour le super admin : ${reason})` : ''}`, 'payment_failed')
  }
}

type Row = typeof billingPayments.$inferSelect

/** Original checkout of a Whop payment: our metadata first, the variant (one per checkout) otherwise. */
async function originOf(p: WhopPayment): Promise<Row | null> {
  const id = Number(p.metadata?.billing_payment_id)
  if (Number.isInteger(id) && id > 0) {
    const [bp] = await db.select().from(billingPayments).where(and(eq(billingPayments.id, id), eq(billingPayments.provider, 'whop'))).limit(1)
    if (bp) return bp
  }
  const variant = whopVariantOf(p)
  if (!variant) return null
  const [bp] = await db.select().from(billingPayments).where(and(eq(billingPayments.provider, 'whop'), eq(billingPayments.providerRef, variant))).limit(1)
  return bp ?? null
}

const amountOk = (p: WhopPayment, expected: Row) => String(p.currency ?? '').toUpperCase() === expected.currency && whopPaidAmount(p) + 0.01 >= expected.amount

/**
 * A paid Whop payment, read from the API: activates the first payment of a checkout, or adds a renewal.
 * Returns what happened (for tests and logs).
 */
export async function applyWhopPayment(p: WhopPayment): Promise<'activated' | 'renewed' | 'duplicate' | 'ignored'> {
  if (!isWhopPaid(p)) return 'ignored'
  const origin = await originOf(p)
  if (!origin) return 'ignored'
  if (!amountOk(p, origin)) {
    console.warn(`[billing whop] amount mismatch for ${origin.id}: ${whopPaidAmount(p)} ${p.currency} instead of ${origin.amount} ${origin.currency}`)
    return 'ignored'
  }
  // First payment of the checkout: pending (or failed after a refused card, then paid with another one) to paid, once.
  if (origin.status !== 'paid') {
    const [done] = await db
      .update(billingPayments)
      .set({ status: 'paid', paidAt: p.paid_at ? new Date(p.paid_at) : new Date(), note: p.id, error: null })
      .where(and(eq(billingPayments.id, origin.id), dsql`${billingPayments.status} <> 'paid'`))
      .returning()
    if (!done) return 'duplicate'
    await activatePaid(done, origin.months === 1 ? { days: RENEWAL_DAYS } : {})
    if (origin.months === 1 && p.membership_id) await startRenewal(origin.userId, p.membership_id)
    return 'activated'
  }
  if (origin.note === p.id || origin.months !== 1) return 'duplicate'
  // Renewal of a monthly membership: one row per payment id, inserted once even if webhooks race.
  const row = await db.transaction(async (tx) => {
    await tx.execute(dsql`select pg_advisory_xact_lock(hashtext(${`whop:${p.id}`}))`)
    const [seen] = await tx.select({ id: billingPayments.id }).from(billingPayments).where(and(eq(billingPayments.provider, 'whop'), eq(billingPayments.providerRef, p.id))).limit(1)
    if (seen) return null
    const [r] = await tx
      .insert(billingPayments)
      .values({ userId: origin.userId, plan: origin.plan, months: 1, amount: whopPaidAmount(p), listAmount: origin.listAmount, currency: origin.currency, provider: 'whop', providerRef: p.id, status: 'paid', paidAt: p.paid_at ? new Date(p.paid_at) : new Date(), note: `renewal of ${origin.id}` })
      .returning()
    return r ?? null
  })
  if (!row) return 'duplicate'
  await activatePaid(row, { days: RENEWAL_DAYS })
  if (p.membership_id) await startRenewal(origin.userId, p.membership_id)
  return 'renewed'
}

/** Remembers the running monthly renewal; an older one (another plan) is stopped so nothing is charged twice. */
async function startRenewal(userId: number, membershipId: string) {
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1)
  if (sub?.renewalRef && sub.renewalRef !== membershipId) await cancelMembership(sub.renewalRef, false)
  if (sub?.renewalRef === membershipId) return
  await db.update(subscriptions).set({ renewalProvider: 'whop', renewalRef: membershipId, renewalCanceled: false, updatedAt: new Date() }).where(eq(subscriptions.userId, userId))
}

async function cancelMembership(membershipId: string, atPeriodEnd: boolean) {
  const cfg = await platformWhop()
  if (!cfg) return false
  try {
    await cancelWhopMembership(cfg.mode, cfg.apiKey, membershipId, atPeriodEnd)
    return true
  } catch (e) {
    console.warn('[billing whop] cancel', membershipId, e instanceof Error ? e.message : e)
    return false
  }
}

/** Paid another way: the monthly card renewal stops now (the new payment covers the period). */
export async function stopRenewal(userId: number) {
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1)
  if (!sub?.renewalRef) return
  await cancelMembership(sub.renewalRef, false)
  await db.update(subscriptions).set({ renewalProvider: null, renewalRef: null, renewalCanceled: false, updatedAt: new Date() }).where(eq(subscriptions.userId, userId))
}

/** The seller stops (or resumes) the monthly renewal: the plan runs until the end of the paid period. */
export async function setRenewalCanceled(userId: number, canceled: boolean) {
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1)
  if (!sub?.renewalRef) throw new HttpError(404, 'Aucun renouvellement automatique en cours.', 'no_renewal')
  const cfg = await platformWhop()
  if (!cfg) throw new HttpError(503, 'Le paiement par carte est indisponible pour le moment. Réessaie plus tard.', 'card_unavailable')
  try {
    if (canceled) await cancelWhopMembership(cfg.mode, cfg.apiKey, sub.renewalRef, true)
    else await whopUncancel(cfg, sub.renewalRef)
  } catch (e) {
    console.warn('[billing whop] renewal', canceled, e instanceof Error ? e.message : e)
    throw new HttpError(424, canceled ? 'Le renouvellement n’a pas pu être arrêté. Réessaie dans un instant ou écris au support.' : 'Le renouvellement n’a pas pu être relancé. Choisis à nouveau ta formule pour repartir.', 'renewal_failed')
  }
  await db.update(subscriptions).set({ renewalCanceled: canceled, updatedAt: new Date() }).where(eq(subscriptions.userId, userId))
}

/** Undo a cancellation planned for the end of the period (PATCH cancel_at_period_end false). */
async function whopUncancel(cfg: PlatformWhop, membershipId: string) {
  const { whopCall } = await import('../payments/providers/whop')
  await whopCall(cfg.mode, cfg.apiKey, 'PATCH', `/memberships/${encodeURIComponent(membershipId)}`, { cancel_at_period_end: false })
}

/** Payment state of a pending Whop checkout, read from the API (return page, reconciliation). */
export async function refreshWhopBilling(bp: Row): Promise<'paid' | 'pending' | 'failed'> {
  const cfg = await platformWhop()
  if (!cfg || !bp.providerRef) return 'pending'
  let list: WhopPayment[]
  try {
    list = await listWhopPayments(cfg.mode, cfg, bp.providerRef)
  } catch {
    return 'pending'
  }
  for (const p of list) if (isWhopPaid(p) && (await applyWhopPayment(p)) !== 'ignored') return 'paid'
  return 'pending'
}

/**
 * Webhook of Zuri's Whop account. Signed (Standard Webhooks, 5 minutes), then everything is read again from the API.
 * Answers fast; Whop retries on anything but 2xx.
 */
export async function handleWhopBillingWebhook(token: string, raw: string, header: (n: string) => string | undefined): Promise<200 | 400 | 401 | 500> {
  const cfg = await platformWhop()
  if (!cfg || !safeEqual(token, cfg.token)) return 401
  if (!verifyWhopSignature(raw, header, cfg.webhookSecret)) return 401
  let payload: any
  try {
    payload = JSON.parse(raw)
  } catch {
    return 400
  }
  const type = String(payload?.type ?? '')
  try {
    // Subaccounts of Zuri (level 3): their identity checks and their orders' payments.
    if (await (await import('./whop-subaccounts')).handleSubaccountEvent(payload)) return 200
    if (type === 'payment.succeeded') {
      const id = whopPaymentIdOf(payload)
      if (id) await applyWhopPayment(await getWhopPayment(cfg.mode, cfg.apiKey, id))
    } else if (type === 'payment.failed') {
      await onWhopPaymentFailed(cfg, payload?.data ?? {})
    } else if (type === 'membership.deactivated') {
      const mem = payload?.data?.id
      if (mem) await db.update(subscriptions).set({ renewalProvider: null, renewalRef: null, renewalCanceled: false, updatedAt: new Date() }).where(eq(subscriptions.renewalRef, String(mem)))
    } else if (type === 'membership.cancel_at_period_end_changed') {
      const d = payload?.data
      if (d?.id) await db.update(subscriptions).set({ renewalCanceled: Boolean(d.cancel_at_period_end), updatedAt: new Date() }).where(eq(subscriptions.renewalRef, String(d.id)))
    } else if (type.startsWith('refund.') || type.startsWith('dispute.')) {
      const { enqueue } = await import('../jobs/queue')
      await enqueue('admin.notify', { title: type.startsWith('refund.') ? 'Abonnement remboursé (Whop)' : 'Contestation d’un paiement d’abonnement (Whop)', body: `Paiement ${whopPaymentIdOf(payload) ?? '?'} : vérifie dans Whop`, path: '/admin/subscriptions', tag: `whop-${type}-${whopPaymentIdOf(payload) ?? ''}` })
    }
  } catch (e) {
    console.error('[billing whop] webhook', type, e)
    return 500
  }
  return 200
}

/**
 * A refused card: the checkout is marked failed and the seller is told why (first payment), or the monthly
 * renewal of the running membership failed (renewal). Read again from the API when possible.
 */
async function onWhopPaymentFailed(cfg: PlatformWhop, data: Partial<WhopPayment>) {
  if (!data?.id) return
  let p = data as WhopPayment
  try {
    p = { ...p, ...(await getWhopPayment(cfg.mode, cfg.apiKey, data.id)) }
  } catch {
    /* the signed payload is enough */
  }
  const origin = await originOf(p)
  if (!origin) return
  const message = p.failure_message ? String(p.failure_message) : null
  const { notifyCardFailed } = await import('./billing-failed')
  if (origin.status !== 'paid') {
    await db
      .update(billingPayments)
      .set({ status: 'failed', error: `Carte refusée${message ? ` : ${message}` : ''}`.slice(0, 300) })
      .where(and(eq(billingPayments.id, origin.id), eq(billingPayments.status, 'pending')))
    await notifyCardFailed({ userId: origin.userId, attemptId: origin.id, plan: origin.plan, months: origin.months, amount: origin.amount, currency: origin.currency, message, renewal: false })
    return
  }
  // Renewal: only for the membership that is still running for this seller.
  if (origin.months !== 1 || !p.membership_id) return
  const [sub] = await db.select({ ref: subscriptions.renewalRef }).from(subscriptions).where(eq(subscriptions.userId, origin.userId)).limit(1)
  if (sub?.ref !== p.membership_id) return
  await notifyCardFailed({ userId: origin.userId, attemptId: origin.id, plan: origin.plan, months: 1, amount: origin.amount, currency: origin.currency, message, renewal: true })
}
