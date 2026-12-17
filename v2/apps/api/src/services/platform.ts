/**
 * Plateforme : réglages globaux (super admin), options par compte, formule en vigueur et limites.
 */
import { effectivePlan, LAUNCH, PLANS, type EffectivePlan, type LaunchCalendar, type PlanId, type SignupSource } from '@zuri/shared'
import { and, eq, isNull, sql as dsql } from 'drizzle-orm'
import type { Context } from 'hono'
import { getCookie } from 'hono/cookie'
import { env } from '../lib/env'
import { db } from '../db/client'
import { platformSettings, storeMembers, stores, subscriptions, users, type User } from '../db/schema'
import { HttpError } from '../lib/errors'

export type SettingKey = 'whop.platform' | 'whop.subaccounts' | 'payments.online' | 'billing.enabled' | 'billing.account' | 'import.url' | 'firecrawl.key' | 'po.platform' | 'contact.email' | 'contact.whatsapp' | 'social.links' | 'cart.enabled' | 'site.enabled' | 'billing.promo' | 'wallet.config' | 'fx.rates' | 'clarity.site' | 'clarity.app' | 'livechat' | 'mail.boxes' | 'billing.launch' | 'billing.cardContact' | 'campaign.lastday' | 'campaign.wave' | 'campaign.siteBeta' | 'mail.routing' | 'campaign.cardBilling' | 'campaign.codSheets' | 'traffic.retentionDays' | 'traffic.rollupBackfill'

/**
 * Date de référence du calcul des formules. Toujours l'heure réelle, sauf dans les tests (ZURI_PLAN_NOW
 * fixé par test/setup.ts) : ils ont été écrits pendant la période de lancement et ne doivent pas
 * changer de résultat avec le calendrier.
 */
export const planNow = () => (env.NODE_ENV === 'test' && env.ZURI_PLAN_NOW ? new Date(env.ZURI_PLAN_NOW) : new Date())

export async function getSetting<T>(key: SettingKey, fallback: T): Promise<T> {
  const [row] = await db.select({ value: platformSettings.value }).from(platformSettings).where(eq(platformSettings.key, key)).limit(1)
  return (row?.value as T) ?? fallback
}

export async function setSetting(key: SettingKey, value: unknown) {
  if (key === 'billing.launch') launchCache = null
  // Valeur vide = réglage retiré (la colonne n'accepte pas null).
  if (value === null || value === undefined) {
    await db.delete(platformSettings).where(eq(platformSettings.key, key))
    return
  }
  await db.insert(platformSettings).values({ key, value }).onConflictDoUpdate({ target: platformSettings.key, set: { value, updatedAt: new Date() } })
}

/** Options effectives d'un compte : le super admin a tout, sinon réglage global OU option propre au compte. */
export async function resolveFeatures(user: Pick<User, 'isPlatformAdmin' | 'features'>) {
  if (user.isPlatformAdmin) return { onlinePayments: true, billing: true, urlImport: true, cart: true, siteBuilder: true, ticketing: true }
  const [online, billing, urlImport, cart, site] = await Promise.all([getSetting('payments.online', false), getSetting('billing.enabled', false), getSetting('import.url', false), getSetting('cart.enabled', false), getSetting('site.enabled', false)])
  return {
    onlinePayments: Boolean(online || user.features?.onlinePayments),
    billing: Boolean(billing || user.features?.billing),
    /** Import de produit par lien (Firecrawl + IA, coûteux) : réservé tant que le super admin ne l'ouvre pas. */
    urlImport: Boolean(urlImport || user.features?.urlImport),
    /** Panier (plusieurs produits par commande) : en observation, fermé tant que le super admin ou CART_ENABLED ne l'ouvre pas. */
    cart: Boolean(env.CART_ENABLED === 'true' || cart || user.features?.cart),
    /** Store site editor (home page in sections, beta): per account or for everyone from the super admin. */
    siteBuilder: Boolean(site || user.features?.siteBuilder),
    /** Events store (ticketing): paid option, opened account by account by the super admin only. */
    ticketing: Boolean(user.features?.ticketing),
  }
}

/** Panier ouvert pour cette boutique (option du propriétaire, réglage global ou variable CART_ENABLED). */
export async function storeCartAllowed(storeId: string): Promise<boolean> {
  const owner = await storeOwner(storeId)
  return Boolean(owner && (await resolveFeatures(owner)).cart)
}

/** Site editor open for this store's owner: otherwise the store keeps its classic home page. */
export async function storeSiteAllowed(storeId: string): Promise<boolean> {
  const owner = await storeOwner(storeId)
  return Boolean(owner && (await resolveFeatures(owner)).siteBuilder)
}

/** Calendrier de lancement réglé dans le super admin (date de passage au payant…), valeurs par défaut sinon. Gardé 30 s en mémoire. */
let launchCache: { at: number; value: LaunchCalendar } | null = null
export async function launchCalendar(): Promise<LaunchCalendar> {
  if (launchCache && Date.now() - launchCache.at < 30_000) return launchCache.value
  const stored = await getSetting<Partial<LaunchCalendar> | null>('billing.launch', null)
  const value = { ...LAUNCH, ...(stored ?? {}) }
  launchCache = { at: Date.now(), value }
  return value
}

export async function planForUser(user: Pick<User, 'id' | 'createdAt'>): Promise<EffectivePlan> {
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.userId, user.id)).limit(1)
  return effectivePlan({ createdAt: user.createdAt, subscription: sub ?? null, now: planNow(), launch: await launchCalendar() })
}

/** Propriétaire d'une boutique (sa formule s'applique à la boutique). */
export async function storeOwner(storeId: string) {
  const [row] = await db
    .select({ user: users })
    .from(storeMembers)
    .innerJoin(users, eq(users.id, storeMembers.userId))
    .where(and(eq(storeMembers.storeId, storeId), eq(storeMembers.role, 'owner')))
    .limit(1)
  return row?.user ?? null
}

export async function planForStore(storeId: string): Promise<EffectivePlan> {
  const owner = await storeOwner(storeId)
  if (!owner) return effectivePlan({ createdAt: new Date(), subscription: null, now: planNow(), launch: await launchCalendar() })
  if (owner.isPlatformAdmin) return { ...effectivePlan({ createdAt: owner.createdAt, now: planNow(), launch: await launchCalendar() }), plan: 'business', reason: 'subscription', limits: { stores: null, products: null, ordersPerMonth: null, members: null }, features: PLANS.business.features }
  return planForUser(owner)
}

/**
 * Store beyond the owner's plan (e.g. a 2nd store after the Pro trial): kept intact but shown as paused to
 * customers until the owner picks a plan again. The main store (oldest open one) always stays online.
 */
const overPlanCache = new Map<string, { at: number; v: boolean }>()
export async function storeOverPlan(storeId: string): Promise<boolean> {
  const hit = overPlanCache.get(storeId)
  if (hit && Date.now() - hit.at < 60_000) return hit.v
  const v = await computeOverPlan(storeId)
  if (overPlanCache.size > 5000) overPlanCache.clear()
  overPlanCache.set(storeId, { at: Date.now(), v })
  return v
}
async function computeOverPlan(storeId: string): Promise<boolean> {
  const owner = await storeOwner(storeId)
  if (!owner || owner.isPlatformAdmin) return false
  const max = (await planForUser(owner)).limits.stores
  if (max === null) return false
  const rows = await db
    .select({ id: stores.id })
    .from(storeMembers)
    .innerJoin(stores, eq(stores.id, storeMembers.storeId))
    .where(and(eq(storeMembers.userId, owner.id), eq(storeMembers.role, 'owner'), isNull(stores.closedAt)))
    .orderBy(stores.createdAt)
  const i = rows.findIndex((r) => r.id === storeId)
  return i >= max
}

const LIMIT_LABEL = { stores: 'boutiques', products: 'produits', members: 'membres d’équipe', ordersPerMonth: 'commandes par mois' } as const

/** Refuse l'action si la limite de la formule est atteinte (402 : passer à une formule supérieure). */
export function assertWithinLimit(plan: EffectivePlan, kind: keyof EffectivePlan['limits'], current: number) {
  const max = plan.limits[kind]
  if (max === null || current < max) return
  const msg =
    plan.reason === 'expired'
      ? 'L’offre gratuite est terminée. Choisis une formule pour continuer.'
      : `Ta formule ${PLANS[plan.plan].name} permet ${max} ${LIMIT_LABEL[kind]}. Passe à une formule supérieure pour en ajouter.`
  throw new HttpError(402, msg, 'plan_limit')
}

export async function assertFeature(plan: EffectivePlan, feature: keyof EffectivePlan['features']) {
  if (!plan.features[feature]) throw new HttpError(402, `Cette fonction n’est pas incluse dans la formule ${PLANS[plan.plan].name}.`, 'plan_feature')
}

export async function countOwnedStores(userId: number) {
  const [r] = await db
    .select({ n: dsql<number>`count(*)::int` })
    .from(storeMembers)
    .innerJoin(stores, eq(stores.id, storeMembers.storeId))
    .where(and(eq(storeMembers.userId, userId), eq(storeMembers.role, 'owner'), isNull(stores.closedAt)))
  return r?.n ?? 0
}

/** Provenance de l'inscription : cookie posé par le site marketing + page d'origine du clic. */
export function readSignupSource(c: Context, method: SignupSource['method'], from?: string | null): SignupSource {
  const out: SignupSource = { method }
  try {
    const raw = getCookie(c, 'zuri_src')
    if (raw) {
      const j = JSON.parse(raw) as Record<string, string>
      const cut = (v?: string, n = 200) => (v ? String(v).slice(0, n) : undefined)
      Object.assign(out, { utmSource: cut(j.s), utmMedium: cut(j.m), utmCampaign: cut(j.c), referrer: cut(j.r), landing: cut(j.l), firstSeen: cut(j.t, 10) })
    }
  } catch {
    /* cookie illisible : ignoré */
  }
  if (from) out.from = from.slice(0, 200)
  // Parrainage : code posé par le lien d'un vendeur (cookie partagé entre zurisell.store et app.zurisell.store).
  const ref = (getCookie(c, 'zuri_ref') ?? '').trim().toUpperCase()
  if (/^[A-Z0-9]{4,12}$/.test(ref)) out.ref = ref
  // Langue préférée du navigateur : la première citée entre français et anglais.
  const accept = (c.req.header('accept-language') ?? '').toLowerCase()
  const fr = accept.search(/\bfr\b/)
  const en = accept.search(/\ben\b/)
  if (en >= 0 && (fr < 0 || en < fr)) out.lang = 'en'
  else if (fr >= 0) out.lang = 'fr'
  for (const k of Object.keys(out) as (keyof SignupSource)[]) if (!out[k]) delete out[k]
  return out
}

export type { PlanId }

/** Paiement en ligne ouvert pour cette boutique (super admin, réglage global ou option du compte du propriétaire). */
export async function storeOnlinePayments(storeId: string): Promise<boolean> {
  const owner = await storeOwner(storeId)
  return Boolean(owner && (await resolveFeatures(owner)).onlinePayments)
}
