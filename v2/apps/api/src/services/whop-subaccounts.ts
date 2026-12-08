/**
 * Level 3 card payments: a Whop subaccount of Zuri for sellers who have no processor of their own.
 *
 * Rules:
 * - digital products only: the seller can apply with at least one active digital product and no active physical
 *   product; once approved, an active physical product in the store takes the card away (store level), and an
 *   order containing a physical product is never charged through the subaccount (order level);
 * - never automatic: the seller accepts the terms (date, IP and fee kept), a super admin approves or rejects;
 * - Zuri never holds the money: payments are charged on the subaccount, Zuri's fee goes to Zuri's Whop account,
 *   identity checks (KYC) and payouts happen on Whop's own pages.
 */
import { and, desc, eq, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { paymentAccounts, paymentTransactions, products, stores, whopSubaccounts } from '../db/schema'
import { encryptJson, randomToken } from '../lib/crypto'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'
import { conflict, HttpError, notFound } from '../lib/errors'
import { createWhopAccount, createWhopAccountLink, getWhopAccount, getWhopPayment, whopKycOf, whopPaymentIdOf, whopVariantOf, WhopApiError } from '../payments/providers/whop'
import { platformWhop } from './billing-whop'
import { button, layout, small } from './emails'
import { sendEmail, ZURI_FROM } from './notify'
import { getSetting, setSetting, storeOwner } from './platform'

export interface SubaccountSettings {
  /** Sellers can apply (Zuri's Whop account must be connected too). */
  enabled: boolean
  feePercent: number
  feeFixedCents: number
  minPriceCents: number
}
export const DEFAULT_SUBACCOUNT_SETTINGS: SubaccountSettings = { enabled: false, feePercent: 2, feeFixedCents: 20, minPriceCents: 500 }

export async function subaccountSettings(): Promise<SubaccountSettings> {
  return { ...DEFAULT_SUBACCOUNT_SETTINGS, ...((await getSetting<Partial<SubaccountSettings> | null>('whop.subaccounts', null)) ?? {}) }
}
export const saveSubaccountSettings = (s: SubaccountSettings) => setSetting('whop.subaccounts', s)

type Row = typeof whopSubaccounts.$inferSelect

/** Active products of the store, by type. */
export async function productMix(storeId: string) {
  const rows = await db.select({ type: products.type, n: dsql<number>`count(*)::int` }).from(products).where(and(eq(products.storeId, storeId), eq(products.isActive, true))).groupBy(products.type)
  const of = (t: string) => rows.find((r) => r.type === t)?.n ?? 0
  return { digital: of('digital'), physical: of('physical') }
}

export const storeHasPhysical = async (storeId: string) => (await productMix(storeId)).physical > 0

const rowOf = async (storeId: string) => (await db.select().from(whopSubaccounts).where(eq(whopSubaccounts.storeId, storeId)).limit(1))[0] ?? null

/** What the seller sees (no internal note). */
function publicRow(r: Row | null) {
  if (!r) return null
  return { status: r.status, productUrl: r.productUrl, socialUrl: r.socialUrl, rejectionReason: r.rejectionReason, fee: r.feeSnapshot, kycStatus: r.kycStatus, payoutsActive: r.payoutsActive, mode: r.mode, createdAt: r.createdAt.toISOString(), reviewedAt: r.reviewedAt?.toISOString() ?? null }
}

export async function sellerView(storeId: string) {
  const [settings, platform, mix] = await Promise.all([subaccountSettings(), platformWhop(), productMix(storeId)])
  let row = await rowOf(storeId)
  // Identity check done on Whop's page: read again, at most every 2 minutes.
  if (row?.status === 'approved' && row.kycStatus !== 'approved' && (!row.kycCheckedAt || Date.now() - row.kycCheckedAt.getTime() > 120_000)) row = (await refreshKyc(row)) ?? row
  return {
    available: settings.enabled && Boolean(platform),
    fee: { percent: settings.feePercent, fixedCents: settings.feeFixedCents, minPriceCents: settings.minPriceCents },
    products: mix,
    eligible: mix.digital > 0 && mix.physical === 0,
    request: publicRow(row),
    /** Approved, but a physical product is active: the card through Zuri is off until it is removed. */
    blockedByPhysical: row?.status === 'approved' && mix.physical > 0,
  }
}

export async function applyForSubaccount(storeId: string, input: { productUrl: string; socialUrl: string; note?: string | null; termsAccepted: boolean }, ip: string | null) {
  const view = await sellerView(storeId)
  if (!view.available) throw new HttpError(403, 'La carte bancaire via Zuri n’est pas encore ouverte.', 'subaccount_unavailable')
  if (!input.termsAccepted) throw new HttpError(422, 'Accepte les conditions d’activation pour envoyer ta demande.', 'terms_required')
  if (view.products.physical > 0) throw new HttpError(422, 'Ta boutique a des produits physiques actifs. La carte via Zuri est réservée aux produits digitaux : connecte ton propre compte (Whop, Stripe) pour vendre du physique par carte.', 'physical_products')
  if (view.products.digital === 0) throw new HttpError(422, 'Publie au moins un produit digital avant de demander la carte via Zuri.', 'no_digital_product')
  const current = await rowOf(storeId)
  if (current && current.status !== 'rejected') throw conflict(current.status === 'pending' ? 'Ta demande est déjà en cours d’examen.' : 'La carte via Zuri est déjà activée pour cette boutique.', 'subaccount_exists')
  const values = {
    status: 'pending',
    productUrl: input.productUrl,
    socialUrl: input.socialUrl,
    note: input.note || null,
    termsAcceptedAt: new Date(),
    termsAcceptedIp: ip?.slice(0, 64) ?? null,
    feeSnapshot: { percent: view.fee.percent, fixedCents: view.fee.fixedCents, minPriceCents: view.fee.minPriceCents },
    rejectionReason: null,
    reviewedBy: null,
    reviewedAt: null,
    updatedAt: new Date(),
  }
  if (current) await db.update(whopSubaccounts).set(values).where(eq(whopSubaccounts.id, current.id))
  else await db.insert(whopSubaccounts).values({ storeId, ...values })
  const [store] = await db.select({ name: stores.name }).from(stores).where(eq(stores.id, storeId)).limit(1)
  const { enqueue } = await import('../jobs/queue')
  await enqueue('admin.notify', { title: `Carte via Zuri demandée : ${store?.name ?? storeId}`, body: input.productUrl, path: '/admin/card-accounts', tag: `subaccount-${storeId}` })
  return sellerView(storeId)
}

export async function adminList() {
  const rows = await db
    .select({ r: whopSubaccounts, storeName: stores.name, storeSlug: stores.slug })
    .from(whopSubaccounts)
    .innerJoin(stores, eq(stores.id, whopSubaccounts.storeId))
    .orderBy(dsql`case ${whopSubaccounts.status} when 'pending' then 0 else 1 end`, desc(whopSubaccounts.updatedAt))
    .limit(300)
  return Promise.all(
    rows.map(async ({ r, storeName, storeSlug }) => {
      const owner = await storeOwner(r.storeId)
      return { id: r.id, storeId: r.storeId, storeName, storeSlug, owner: owner ? { id: owner.id, name: owner.name, email: owner.email } : null, status: r.status, productUrl: r.productUrl, socialUrl: r.socialUrl, note: r.note, fee: r.feeSnapshot, termsAcceptedAt: r.termsAcceptedAt.toISOString(), termsAcceptedIp: r.termsAcceptedIp, rejectionReason: r.rejectionReason, accountId: r.accountId, mode: r.mode, kycStatus: r.kycStatus, payoutsActive: r.payoutsActive, products: await productMix(r.storeId), createdAt: r.createdAt.toISOString(), reviewedAt: r.reviewedAt?.toISOString() ?? null }
    }),
  )
}

const byId = async (id: number) => {
  const [r] = await db.select().from(whopSubaccounts).where(eq(whopSubaccounts.id, id)).limit(1)
  if (!r) throw notFound('Demande')
  return r
}

/** Payment account of the store for the subaccount: enabled while approved, with the fee the seller accepted. */
async function setPaymentAccount(r: Row, enabled: boolean) {
  const [acc] = await db.select().from(paymentAccounts).where(and(eq(paymentAccounts.storeId, r.storeId), eq(paymentAccounts.provider, 'whop_platform'))).limit(1)
  if (!r.accountId || !r.mode) {
    if (acc) await db.update(paymentAccounts).set({ enabled: false }).where(eq(paymentAccounts.id, acc.id))
    return
  }
  const creds = { [r.mode]: { accountId: r.accountId, feePercent: String(r.feeSnapshot.percent), feeFixedCents: String(r.feeSnapshot.fixedCents), minPriceCents: String(r.feeSnapshot.minPriceCents) } }
  const values = { enabled, mode: r.mode, credentialsEnc: encryptJson(creds) }
  if (acc) await db.update(paymentAccounts).set(values).where(eq(paymentAccounts.id, acc.id))
  else await db.insert(paymentAccounts).values({ storeId: r.storeId, provider: 'whop_platform', webhookToken: randomToken(24), ...values })
}

async function mailSeller(r: Row, subject: string, inner: string) {
  const owner = await storeOwner(r.storeId)
  if (!owner) return
  const [store] = await db.select({ name: stores.name }).from(stores).where(eq(stores.id, r.storeId)).limit(1)
  await sendEmail(owner.email, subject, layout(store?.name ?? 'Zuri', inner), ZURI_FROM).catch((e) => console.error('[subaccount] email', e))
}

const settingsLink = (storeId: string) => `${env.APP_URL.replace(/\/$/, '')}/stores/${storeId}/settings?tab=payments`

/** Super admin approves: Zuri creates the Whop subaccount, then the store can take cards (KYC before payouts). */
export async function approveSubaccount(id: number, adminId: number) {
  const r = await byId(id)
  if (r.status === 'approved') return r
  const platform = await platformWhop()
  if (!platform) throw new HttpError(503, 'Connecte d’abord le compte Whop de Zuri (Paramètres).', 'whop_unconfigured')
  const owner = await storeOwner(r.storeId)
  const [store] = await db.select().from(stores).where(eq(stores.id, r.storeId)).limit(1)
  if (!owner || !store) throw notFound('Boutique')
  // Same subaccount again after a suspension, as long as it was made in the same mode.
  let accountId = r.mode === platform.mode ? r.accountId : null
  if (!accountId) {
    try {
      const a = await createWhopAccount(platform.mode, platform.apiKey, { email: owner.email, title: store.name, externalId: r.storeId, country: store.country, website: r.socialUrl, metadata: { store_id: r.storeId, source: 'zuri' } })
      accountId = a.id
    } catch (e) {
      const msg = e instanceof WhopApiError ? e.message : e instanceof Error ? e.message : 'erreur'
      throw new HttpError(424, `Whop n’a pas créé le sous-compte : ${msg}`, 'whop_subaccount_failed')
    }
  }
  const [done] = await db.update(whopSubaccounts).set({ status: 'approved', accountId, mode: platform.mode, rejectionReason: null, reviewedBy: adminId, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(whopSubaccounts.id, id)).returning()
  await setPaymentAccount(done!, true)
  await mailSeller(
    done!,
    'Carte bancaire activée sur ta boutique',
    `<p>Bonne nouvelle : ta demande est acceptée. Tes clients peuvent payer tes produits digitaux par carte bancaire.</p><p>Avant de retirer ton argent, vérifie ton identité auprès de Whop (quelques minutes). Tu le fais depuis Paramètres, Paiements.</p>${button(settingsLink(r.storeId), 'Vérifier mon identité')}${small(`Commission Zuri : ${done!.feeSnapshot.percent} % + ${(done!.feeSnapshot.fixedCents / 100).toFixed(2)} $ par vente réussie, en plus des frais Whop.`)}`,
  )
  return done!
}

export async function rejectSubaccount(id: number, adminId: number, reason: string) {
  const r = await byId(id)
  const [done] = await db.update(whopSubaccounts).set({ status: 'rejected', rejectionReason: reason, reviewedBy: adminId, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(whopSubaccounts.id, id)).returning()
  await setPaymentAccount(done!, false)
  await mailSeller(done!, 'Ta demande de carte bancaire', `<p>Ta demande de paiement par carte via Zuri n’a pas été acceptée.</p><p><strong>Motif :</strong> ${escapeHtml(reason)}</p><p>Tu peux corriger et refaire une demande, ou connecter ton propre compte (Whop, Stripe) depuis Paramètres, Paiements.</p>${button(settingsLink(r.storeId), 'Voir mes paiements')}`)
  return done!
}

/** Suspended (forbidden product, abusive disputes): cards stop at once; reactivated by the admin. */
export async function suspendSubaccount(id: number, adminId: number, reason: string, suspended: boolean) {
  const r = await byId(id)
  if (suspended ? r.status !== 'approved' : r.status !== 'suspended') throw conflict(suspended ? 'Seul un compte actif peut être suspendu.' : 'Ce compte n’est pas suspendu.', 'bad_status')
  const [done] = await db.update(whopSubaccounts).set({ status: suspended ? 'suspended' : 'approved', rejectionReason: suspended ? reason : null, reviewedBy: adminId, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(whopSubaccounts.id, id)).returning()
  await setPaymentAccount(done!, !suspended)
  if (suspended) await mailSeller(done!, 'Paiement par carte suspendu', `<p>Le paiement par carte via Zuri est suspendu sur ta boutique.</p><p><strong>Motif :</strong> ${escapeHtml(reason)}</p><p>Réponds à cet email pour en parler.</p>`)
  return done!
}

/** Whop page for the seller: identity check, or payouts (withdrawals are made by the seller on Whop). */
export async function subaccountLink(storeId: string, useCase: 'account_onboarding' | 'payouts_portal') {
  const r = await rowOf(storeId)
  if (!r || r.status !== 'approved' || !r.accountId || !r.mode) throw new HttpError(404, 'Aucun sous-compte actif pour cette boutique.', 'no_subaccount')
  const platform = await platformWhop()
  if (!platform || platform.mode !== r.mode) throw new HttpError(503, 'Whop est indisponible pour le moment. Réessaie plus tard.', 'whop_unconfigured')
  const back = `${settingsLink(storeId)}&whop=back`
  try {
    return await createWhopAccountLink(platform.mode, platform.apiKey, { accountId: r.accountId, useCase, returnUrl: back, refreshUrl: back })
  } catch (e) {
    console.warn('[subaccount] link', e instanceof Error ? e.message : e)
    throw new HttpError(424, 'Whop n’a pas ouvert la page. Réessaie dans un instant.', 'whop_link_failed')
  }
}

export async function refreshKyc(r: Row): Promise<Row | null> {
  const platform = await platformWhop()
  if (!platform || !r.accountId || platform.mode !== r.mode) return null
  try {
    const k = whopKycOf(await getWhopAccount(platform.mode, platform.apiKey, r.accountId))
    const [done] = await db.update(whopSubaccounts).set({ ...k, kycCheckedAt: new Date(), updatedAt: new Date() }).where(eq(whopSubaccounts.id, r.id)).returning()
    return done ?? null
  } catch (e) {
    console.warn('[subaccount] kyc', e instanceof Error ? e.message : e)
    await db.update(whopSubaccounts).set({ kycCheckedAt: new Date() }).where(eq(whopSubaccounts.id, r.id))
    return null
  }
}

/**
 * Events of the subaccounts, heard on Zuri's own webhook: identity checks, and the payments of their orders
 * (never trusted as such: the order is checked again through the API). Returns true when handled here.
 */
export async function handleSubaccountEvent(payload: any): Promise<boolean> {
  const type = String(payload?.type ?? '')
  if (type === 'account.updated' || type === 'identity_profile.updated') {
    const id = type === 'account.updated' ? payload?.data?.id : (payload?.account_id ?? payload?.data?.account_id)
    if (id) {
      const [r] = await db.select().from(whopSubaccounts).where(eq(whopSubaccounts.accountId, String(id))).limit(1)
      if (r) await refreshKyc(r)
    }
    return true
  }
  const isOrder = (d: any) => d?.metadata?.source === 'zuri' && d?.metadata?.order_id
  if (type.startsWith('payment.') && isOrder(payload?.data)) {
    const variant = whopVariantOf(payload.data)
    if (variant) await refreshOrderByRef(variant)
    return true
  }
  if (type.startsWith('refund.') || type.startsWith('dispute.')) {
    const payId = whopPaymentIdOf(payload)
    const platform = await platformWhop()
    if (!payId || !platform) return false
    const p = await getWhopPayment(platform.mode, platform.apiKey, payId).catch(() => null)
    if (!p || !isOrder(p)) return false
    const variant = whopVariantOf(p)
    const [tx] = variant ? await db.select({ id: paymentTransactions.id }).from(paymentTransactions).where(and(eq(paymentTransactions.provider, 'whop_platform'), eq(paymentTransactions.providerRef, variant))).limit(1) : []
    if (tx) await (await import('../payments/service')).syncSettledPayment(tx.id)
    return true
  }
  return false
}

async function refreshOrderByRef(variant: string) {
  const [tx] = await db.select({ orderId: paymentTransactions.orderId }).from(paymentTransactions).where(and(eq(paymentTransactions.provider, 'whop_platform'), eq(paymentTransactions.providerRef, variant))).limit(1)
  if (tx) await (await import('../payments/service')).refreshOrderPayment(tx.orderId)
}

