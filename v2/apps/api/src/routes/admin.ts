/**
 * Super admin : vue d'ensemble de la plateforme (comptes, inscriptions, provenance, boutiques, commandes,
 * abonnements) et réglages globaux. Réservé aux comptes isPlatformAdmin.
 */
import { fxFactor, fxFactorToColumn, rateBetween, rates } from '../services/fx'

/** Subscription amount in FCFA: card payments are in dollars or euros. */
async function billingXof(): Promise<SQL> {
  const r = await rates()
  return dsql`(amount * case currency when 'EUR' then ${rateBetween(r, 'EUR', 'XOF')}::float when 'USD' then ${rateBetween(r, 'USD', 'XOF')}::float else 1 end)`
}
import { effectivePlan, PLAN_IDS, type PlanId } from '@zuri/shared'
import { and, desc, eq, ilike, inArray, isNotNull, ne, or, sql as dsql, type SQL, isNull } from 'drizzle-orm'
import { Hono } from 'hono'
import { createMiddleware } from 'hono/factory'
import { z } from 'zod'
import { db } from '../db/client'
import { announcementDismissals, announcements, billingPayments, contactMessages, emailDeliveries, onboardingEmails, sellerReviews, orders, paymentAccounts, sessions, storeMembers, stores, subscriptions, users, withdrawals } from '../db/schema'
import { contactInfo } from './site'
import { audienceSize } from '../services/announcements'
import { resetAccount, resetPreview } from '../services/account-reset'
import { aiAvailable } from '../services/ai-suggest'
import { sendBillingRetry } from '../services/billing-recovery'
import { activationReport } from '../services/activation'
import { accountCountries, accountFeatures, accountFilterSchema, adoption, expiredFor, funnel, funnelSchema, listAccounts, storeFeatureConds, subState } from '../services/admin-insights'
import { cancelLastDay, lastDayStatus, scheduleLastDay, sendLastDayTest } from '../services/campaigns'
import { cancelWave, scheduleWave, sendWaveTest, waveStatus } from '../services/wave-notice'
import { proofUrl, recordManualPayment, sendInvoice } from '../services/billing-manual'
import { DEFAULT_CARD_CONTACT, DEFAULT_PROMO, type BillingPromo, type CardContact } from '@zuri/shared'
import { enqueue } from '../jobs/queue'
import { requireAuth } from '../lib/auth'
import type { AppEnv } from '../lib/context'
import { badRequest, HttpError, notFound } from '../lib/errors'
import { closeWithdrawal, notifyWithdrawal, reviewWithdrawal, saveWalletConfig, walletBalances, walletConfig } from '../services/wallet'
import { v } from '../lib/validate'
import { extendSubscription } from '../services/billing'
import { changeEmail, createPasswordResetLink, emailTaken, RESET_TTL_MIN, sendPasswordReset } from '../services/account'
import { getSetting, launchCalendar, planNow, setSetting } from '../services/platform'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'
import { sendEmail } from '../services/notify'
import { devGate } from '../lib/dev-env'
import { sendApprovedEmail } from '../services/dev-approval'
import { resetFirecrawlKeyCache } from '../services/page-fetch'
import { platformPo, po, PoError } from '../services/po'
import { connectPlatformWhop, disconnectPlatformWhop, platformWhop } from '../services/billing-whop'
import { adminList as subaccountList, approveSubaccount, rejectSubaccount, saveSubaccountSettings, subaccountSettings, suspendSubaccount } from '../services/whop-subaccounts'
import { decrypt, decryptJson, encrypt, encryptJson } from '../lib/crypto'
import { billingIdFromRef, billingRef } from '../lib/billing-ref'

const requirePlatformAdmin = createMiddleware<AppEnv>(async (c, next) => {
  if (!c.get('user').isPlatformAdmin) throw new HttpError(404, 'Route introuvable', 'not_found')
  await next()
})

const page = z.object({ q: z.string().max(100).optional(), page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(200).default(50) })
const like = (q: string) => `%${q.replace(/[%_]/g, '\\$&')}%`
const n = (x: unknown) => Number(x ?? 0)

/** Libellé lisible de la provenance d'une inscription. */
function sourceLabel(s: Record<string, string | undefined> | null | undefined) {
  if (!s) return 'Inconnue'
  if (s.utmSource) return `${s.utmSource}${s.utmMedium ? ` / ${s.utmMedium}` : ''}`
  if (s.referrer) return s.referrer.replace(/^www\./, '')
  if (s.method === 'invite') return 'Invitation d’équipe'
  if (s.ref) return 'Parrainage'
  if (s.landing || s.from) return 'Direct'
  return 'Inconnue'
}

const audienceSchema = z.object({
  stages: z.array(z.enum(['no_store', 'no_product', 'no_order', 'active'])).max(4).optional(),
  langs: z.array(z.enum(['fr', 'en'])).max(2).optional(),
  kinds: z.array(z.enum(['physical', 'digital'])).max(2).optional(),
  countries: z.array(z.string().trim().toUpperCase().length(2)).max(60).optional(),
})
const announcementSchema = z.object({
  title: z.string().trim().min(3, 'Titre trop court').max(120),
  body: z.string().trim().min(5, 'Texte trop court').max(600),
  ctaLabel: z.string().trim().max(40).nullable().optional(),
  ctaUrl: z.string().trim().max(300).regex(/^(\/|https:\/\/)/, 'Lien : un chemin (/billing) ou une adresse https://').nullable().optional().or(z.literal('')),
  tone: z.enum(['info', 'promo', 'warning']).default('info'),
  audience: audienceSchema.default({}),
  startsAt: z.coerce.date().optional(),
  endsAt: z.coerce.date().nullable().optional(),
  active: z.boolean().default(true),
  push: z.boolean().default(false),
})

/** Étape du vendeur dans son démarrage : sans boutique, sans produit, sans vente, ou actif. */
const STAGE = dsql<'no_store' | 'no_product' | 'no_order' | 'active'>`(case
  when not exists (select 1 from store_members m where m.user_id = "users"."id" and m.role = 'owner') then 'no_store'
  when not exists (select 1 from products p join store_members m on m.store_id = p.store_id and m.role = 'owner' where m.user_id = "users"."id") then 'no_product'
  when not exists (select 1 from orders o join store_members m on m.store_id = o.store_id and m.role = 'owner' where m.user_id = "users"."id" and o.source <> 'manual') then 'no_order'
  else 'active' end)`

export const adminRoutes = new Hono<AppEnv>()
  .use(requireAuth)
  .use(requirePlatformAdmin)
  .get('/overview', async (c) => {
    const fxr = await rates()
    const [u] = await db.select({ total: dsql`count(*)`, d7: dsql`count(*) filter (where created_at > now() - interval '7 days')`, d30: dsql`count(*) filter (where created_at > now() - interval '30 days')`, today: dsql`count(*) filter (where created_at::date = now()::date)`, active7: dsql`count(*) filter (where last_login_at > now() - interval '7 days')` }).from(users)
    const [s] = await db.select({ total: dsql`count(*)`, active: dsql`count(*) filter (where status = 'active')`, paused: dsql`count(*) filter (where status = 'paused')`, closed: dsql`count(*) filter (where status = 'closed')` }).from(stores)
    const [o] = await db
      .select({
        total: dsql`count(*)`,
        d30: dsql`count(*) filter (where created_at > now() - interval '30 days')`,
        today: dsql`count(*) filter (where created_at::date = now()::date)`,
        delivered30: dsql`coalesce(sum(total * ${fxFactor('"orders"', 'XOF', fxr, { snapshot: false })}) filter (where fulfillment_status = 'delivered' and created_at > now() - interval '30 days'), 0)`,
        storesWithOrders: dsql`count(distinct store_id)`,
      })
      .from(orders)
    const signups = await db.execute(dsql`select to_char(d, 'YYYY-MM-DD') as day, coalesce(c, 0)::int as count from generate_series(now()::date - 29, now()::date, '1 day') d left join (select created_at::date as day, count(*) c from users group by 1) x on x.day = d order by d`)
    const ordersDaily = await db.execute(dsql`select to_char(d, 'YYYY-MM-DD') as day, coalesce(c, 0)::int as count from generate_series(now()::date - 29, now()::date, '1 day') d left join (select created_at::date as day, count(*) c from orders group by 1) x on x.day = d order by d`)
    const srcRows = await db.select({ s: users.signupSource }).from(users)
    const sources = new Map<string, number>()
    const landings = new Map<string, number>()
    for (const r of srcRows) {
      const k = sourceLabel(r.s as never)
      sources.set(k, (sources.get(k) ?? 0) + 1)
      const l = (r.s as { from?: string; landing?: string } | null)?.from ?? (r.s as { landing?: string } | null)?.landing
      if (l) landings.set(l, (landings.get(l) ?? 0) + 1)
    }
    const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([label, count]) => ({ label, count }))
    const xof = await billingXof()
    const [b] = await db.select({ paid: dsql`coalesce(round(sum(${xof}) filter (where status = 'paid')), 0)`, count: dsql`count(*) filter (where status = 'paid')` }).from(billingPayments)
    const subs = await db.select({ plan: subscriptions.plan, n: dsql<number>`count(*)::int` }).from(subscriptions).where(dsql`${subscriptions.currentPeriodEnd} > now()`).groupBy(subscriptions.plan)
    // Parcours des inscrits des 30 derniers jours (hors invitations d'équipe) : où ils s'arrêtent.
    const funnelRows = await db.select({ stage: STAGE, n: dsql<number>`count(*)::int` }).from(users).where(dsql`${users.createdAt} > now() - interval '30 days' and ${users.isPlatformAdmin} = false and coalesce(${users.signupSource}->>'method', '') <> 'invite'`).groupBy(STAGE)
    const fc = Object.fromEntries(funnelRows.map((r) => [r.stage, r.n])) as Record<string, number>
    const signed = (fc.no_store ?? 0) + (fc.no_product ?? 0) + (fc.no_order ?? 0) + (fc.active ?? 0)
    const [msg] = await db.select({ n: dsql<number>`count(*)::int` }).from(contactMessages).where(eq(contactMessages.status, 'new'))
    const [rev] = await db.select({ n: dsql<number>`count(*)::int` }).from(sellerReviews).where(eq(sellerReviews.status, 'pending'))
    const [ob] = await db.select({ n: dsql<number>`count(*)::int` }).from(onboardingEmails).where(dsql`${onboardingEmails.createdAt} > now() - interval '30 days'`)
    return c.json({
      users: { total: n(u?.total), today: n(u?.today), d7: n(u?.d7), d30: n(u?.d30), active7: n(u?.active7) },
      stores: { total: n(s?.total), active: n(s?.active), paused: n(s?.paused), closed: n(s?.closed), withOrders: n(o?.storesWithOrders) },
      orders: { total: n(o?.total), today: n(o?.today), d30: n(o?.d30), delivered30: n(o?.delivered30) },
      billing: { revenue: n(b?.paid), payments: n(b?.count), subscriptions: subs },
      signups: signups as unknown as { day: string; count: number }[],
      ordersDaily: ordersDaily as unknown as { day: string; count: number }[],
      sources: top(sources),
      landings: top(landings),
      umamiUrl: 'https://cloud.umami.is',
      funnel: { signed, store: signed - (fc.no_store ?? 0), product: (fc.no_order ?? 0) + (fc.active ?? 0), order: fc.active ?? 0 },
      onboardingSent30: ob?.n ?? 0,
      newMessages: msg?.n ?? 0,
      pendingReviews: rev?.n ?? 0,
    })
  })
  /** Accounts, with combinable filters (subscription, activity, orders, features...), sorting and pagination. */
  .get('/users', v('query', accountFilterSchema), async (c) => {
    const f = c.req.valid('query')
    const { rows, total } = await listAccounts(f)
    const ids = rows.map((r) => r.id)
    const feats = await accountFeatures(ids)
    const nudges = ids.length ? await db.select({ id: onboardingEmails.userId, n: dsql<number>`count(*)::int` }).from(onboardingEmails).where(inArray(onboardingEmails.userId, ids)).groupBy(onboardingEmails.userId) : []
    const nudgeBy = new Map(nudges.map((r) => [r.id, r.n]))
    const launch = await launchCalendar()
    const data = await Promise.all(
      rows.map(async (x) => ({
        id: x.id,
        email: x.email,
        name: x.name,
        phone: x.phone,
        country: x.country,
        isPlatformAdmin: x.is_platform_admin,
        createdAt: x.created_at,
        lastLoginAt: x.last_login_at,
        disabled: Boolean(x.disabled_at),
        features: x.features ?? {},
        signupSource: x.signup_source,
        sourceLabel: sourceLabel(x.signup_source as never),
        stores: x.stores,
        products: x.products,
        orders: x.orders,
        orders30: x.orders30,
        revenue: Math.round(x.revenue),
        lastOrderAt: x.last_order_at,
        stage: x.stage,
        nudges: nudgeBy.get(x.id) ?? 0,
        emailOptOut: Boolean(x.email_opt_out_at),
        subState: subState(x, await expiredFor(x.created_at)),
        uses: feats.get(x.id)?.features ?? [],
        providers: feats.get(x.id)?.providers ?? [],
        plan: effectivePlan({ createdAt: x.created_at, subscription: x.sub_plan && x.sub_end ? { plan: x.sub_plan as PlanId, currentPeriodEnd: x.sub_end } : null, now: planNow(), launch }),
      })),
    )
    return c.json({ total, page: f.page, pageSize: f.pageSize, data })
  })
  /** Same filters, as a spreadsheet (up to 10,000 accounts). */
  .get('/users/export.csv', v('query', accountFilterSchema), async (c) => {
    const f = c.req.valid('query')
    const { rows } = await listAccounts(f, { limit: 10_000, offset: 0 })
    const feats = await accountFeatures(rows.map((r) => r.id))
    const esc = (v: unknown) => {
      const s = v == null ? '' : String(v)
      const safe = /^[=+\-@]/.test(s) ? `'${s}` : s
      return /[",;\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
    }
    const d = (v: string | null) => (v ? new Date(v).toISOString().slice(0, 10) : '')
    const header = ['id', 'name', 'email', 'phone', 'country', 'signed_up', 'last_login', 'subscription', 'plan', 'plan_end', 'stage', 'stores', 'products', 'orders', 'orders_30d', 'delivered_revenue_xof', 'last_order', 'payment_providers', 'features', 'source']
    const lines = await Promise.all(
      rows.map(async (r) =>
        [r.id, r.name, r.email, r.phone, r.country, d(r.created_at), d(r.last_login_at), subState(r, await expiredFor(r.created_at)), r.sub_plan ?? '', d(r.sub_end), r.stage, r.stores, r.products, r.orders, r.orders30, Math.round(r.revenue), d(r.last_order_at), (feats.get(r.id)?.providers ?? []).join(' '), (feats.get(r.id)?.features ?? []).join(' '), sourceLabel(r.signup_source as never)]
          .map(esc)
          .join(';'),
      ),
    )
    c.header('Content-Type', 'text/csv; charset=utf-8')
    c.header('Content-Disposition', `attachment; filename="zuri-accounts-${new Date().toISOString().slice(0, 10)}.csv"`)
    return c.body(`\ufeff${[header.join(';'), ...lines].join('\n')}`)
  })
  /** Feature adoption: stores and accounts using each feature, and account segments (paying, at risk...). */
  .get('/insights/adoption', async (c) => c.json(await adoption()))
  /** Activation funnel of the accounts that signed up in a period. */
  .get('/insights/funnel', v('query', funnelSchema), async (c) => c.json(await funnel(c.req.valid('query'))))
  .get('/insights/countries', async (c) => c.json(await accountCountries()))
  .get('/users/:id', v('param', z.object({ id: z.coerce.number().int() })), async (c) => {
    const id = c.req.valid('param').id
    const [x] = await db.select().from(users).where(eq(users.id, id)).limit(1)
    if (!x) throw new HttpError(404, 'Compte introuvable', 'not_found')
    const ownStores = await db.select({ id: stores.id, name: stores.name, slug: stores.slug, status: stores.status, role: storeMembers.role, createdAt: stores.createdAt }).from(storeMembers).innerJoin(stores, eq(stores.id, storeMembers.storeId)).where(eq(storeMembers.userId, id))
    const payments = await db.select().from(billingPayments).where(eq(billingPayments.userId, id)).orderBy(desc(billingPayments.createdAt)).limit(20)
    const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.userId, id)).limit(1)
    const nudges = await db.select({ kind: onboardingEmails.kind, step: onboardingEmails.step, at: onboardingEmails.createdAt }).from(onboardingEmails).where(eq(onboardingEmails.userId, id)).orderBy(desc(onboardingEmails.createdAt))
    const [{ stage } = { stage: 'no_store' as const }] = await db.select({ stage: STAGE }).from(users).where(eq(users.id, id))
    const [parent] = x.referredBy ? await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.id, x.referredBy)).limit(1) : []
    const [{ referred } = { referred: 0 }] = await db.select({ referred: dsql<number>`count(*)::int` }).from(users).where(eq(users.referredBy, id))
    const { passwordHash, ...safe } = x
    const launch = await launchCalendar()
    return c.json({ user: safe, stores: ownStores, payments, subscription: sub ?? null, plan: effectivePlan({ createdAt: x.createdAt, subscription: sub ?? null, now: planNow(), launch }), stage, nudges, referral: { parent: parent ?? null, referred } })
  })
  .patch('/users/:id', v('param', z.object({ id: z.coerce.number().int() })), v('json', z.object({ disabled: z.boolean().optional(), features: z.record(z.string(), z.boolean()).optional(), name: z.string().trim().min(2, 'Nom : 2 caractères minimum').max(120).optional(), email: z.string().trim().toLowerCase().email('Adresse email invalide').max(255).optional(), phone: z.string().trim().regex(/^\+?[0-9 ().-]{6,30}$/, 'Numéro invalide').nullable().optional(), country: z.string().length(2).toUpperCase().nullable().optional(), notifyEmail: z.boolean().optional() })), async (c) => {
    const id = c.req.valid('param').id
    const body = c.req.valid('json')
    if (id === c.get('user').id && body.disabled) throw new HttpError(400, 'Tu ne peux pas suspendre ton propre compte', 'self')
    const patch: Partial<typeof users.$inferInsert> = {}
    if (body.disabled !== undefined) patch.disabledAt = body.disabled ? new Date() : null
    if (body.features) patch.features = body.features
    if (body.name !== undefined) patch.name = body.name
    if (body.phone !== undefined) patch.phone = body.phone || null
    if (body.country !== undefined) patch.country = body.country || null
    if (body.email !== undefined) {
      const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1)
      if (!target) throw new HttpError(404, 'Compte introuvable', 'not_found')
      if (body.email !== target.email) {
        if (body.notifyEmail === false) {
          if (await emailTaken(body.email, id)) throw new HttpError(409, 'Cette adresse est déjà utilisée par un autre compte.', 'email_taken')
          patch.email = body.email
        } else await changeEmail(target, body.email, true)
      }
    }
    const [before] = body.disabled === false || body.features?.siteBuilder ? await db.select().from(users).where(eq(users.id, id)).limit(1) : []
    if (Object.keys(patch).length) await db.update(users).set({ ...patch, updatedAt: new Date() }).where(eq(users.id, id))
    if (body.disabled) await db.delete(sessions).where(eq(sessions.userId, id))
    // Dev : réactiver un compte en attente, c'est le valider ; le vendeur est prévenu.
    if (body.disabled === false && before?.disabledAt && devGate.manualApproval) await sendApprovedEmail(before)
    // Store site beta just opened on this account: the seller gets the how-to email, once.
    if (body.features?.siteBuilder && before && !before.features?.siteBuilder) {
      const { notifySiteBetaOpened } = await import('../services/site-beta-notice')
      await notifySiteBetaOpened(id).catch((e) => console.error('[site-beta]', (e as Error)?.message))
    }
    return c.json({ ok: true })
  })
  /** Offrir ou retirer une formule à un compte. */
  .post('/users/:id/subscription', v('param', z.object({ id: z.coerce.number().int() })), v('json', z.object({ plan: z.enum(PLAN_IDS), months: z.number().int().min(1).max(36), note: z.string().max(300).optional() })), async (c) => {
    const { plan, months, note } = c.req.valid('json')
    const end = await extendSubscription(c.req.valid('param').id, plan as PlanId, months, 'offered', note ?? 'Offert par l’administration')
    return c.json({ currentPeriodEnd: end })
  })
  /** Paiement reçu hors prestataire (dépôt direct, virement…) : abonnement activé, confirmation et facture au vendeur. */
  .post('/users/:id/manual-payment', v('param', z.object({ id: z.coerce.number().int() })), async (c) => {
    const form = await c.req.formData()
    const str = (k: string) => {
      const x = form.get(k)
      return typeof x === 'string' ? x : undefined
    }
    const parsed = z
      .object({
        plan: z.enum(PLAN_IDS).refine((p) => p !== 'free', 'Formule invalide'),
        months: z.coerce.number().int().min(1, 'Durée : 1 mois minimum').max(36, 'Durée : 36 mois maximum'),
        amount: z.coerce.number().int().min(1, 'Montant reçu invalide').max(50_000_000),
        listAmount: z.coerce.number().int().min(0).max(50_000_000).nullish(),
        method: z.string().trim().min(2, 'Indiquez le moyen de paiement').max(80),
        paidAt: z.string().datetime({ offset: true, message: 'Date de paiement invalide' }).nullish(),
        note: z.string().trim().max(250).nullish(),
        notify: z.enum(['true', 'false']).default('true'),
      })
      .safeParse({ plan: str('plan'), months: str('months'), amount: str('amount'), listAmount: str('listAmount') || null, method: str('method'), paidAt: str('paidAt') || null, note: str('note') || null, notify: str('notify') })
    if (!parsed.success) throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Données invalides', 'bad_request')
    const file = form.get('proof')
    const d = parsed.data
    const r = await recordManualPayment(c.get('user').id, c.req.valid('param').id, { ...d, plan: d.plan as Exclude<PlanId, 'free'>, notify: d.notify === 'true' }, file instanceof File && file.size ? file : null)
    return c.json(r)
  })
  .get('/billing-payments/:id/proof', v('param', z.object({ id: z.coerce.number().int() })), async (c) => c.json({ url: await proofUrl(c.req.valid('param').id) }))
  .post('/billing-payments/:id/invoice', v('param', z.object({ id: z.coerce.number().int() })), async (c) => c.json(await sendInvoice(c.req.valid('param').id)))
  /** Relance à la main : « vous avez essayé de payer, c'est réglé, réessayez » (avec l'offre en cours). */
  .post('/users/:id/billing-retry', v('param', z.object({ id: z.coerce.number().int() })), v('json', z.object({ email: z.string().trim().toLowerCase().email().max(255).nullish() }).default({})), async (c) =>
  {
    const id = c.req.valid('param').id
    const sent = await sendBillingRetry(id, c.req.valid('json').email)
    // Trace de la relance manuelle (nombre et date affichés dans la page Abonnements).
    const [{ n } = { n: 0 }] = await db.execute<{ n: number }>(dsql`select count(*)::int as n from onboarding_emails where user_id = ${id} and kind = 'billing_manual'`)
    await db.insert(onboardingEmails).values({ userId: id, kind: 'billing_manual', step: Math.min(n + 1, 32000) }).onConflictDoNothing()
    return c.json(sent)
  },
  )
  /** Envoie au compte un lien pour choisir un nouveau mot de passe (le super admin ne voit jamais le mot de passe). */
  .post('/users/:id/password-link', v('param', z.object({ id: z.coerce.number().int() })), async (c) => {
    const [target] = await db.select().from(users).where(eq(users.id, c.req.valid('param').id)).limit(1)
    if (!target) throw new HttpError(404, 'Compte introuvable', 'not_found')
    // Sent now (not queued) so the super admin sees the real outcome; never silently skipped.
    if (!(await sendPasswordReset(target, { force: true })))
      throw new HttpError(502, 'Le service d’envoi refuse cette adresse (email rejeté auparavant). Copie le lien et envoie-le au vendeur par WhatsApp.', 'mail_refused')
    return c.json({ ok: true, email: target.email })
  })
  /** Same link, shown to the super admin to send by WhatsApp when the email does not arrive. Single use, short-lived. */
  .post('/users/:id/password-link/copy', v('param', z.object({ id: z.coerce.number().int() })), async (c) => {
    const [target] = await db.select().from(users).where(eq(users.id, c.req.valid('param').id)).limit(1)
    if (!target) throw new HttpError(404, 'Compte introuvable', 'not_found')
    console.info(`[admin] password link created for user ${target.id} by user ${c.get('user').id}`)
    return c.json({ url: await createPasswordResetLink(target), minutes: RESET_TTL_MIN })
  })
  /** Last emails sent to the account's address (to check whether a password email left, or why it failed). */
  .get('/users/:id/emails', v('param', z.object({ id: z.coerce.number().int() })), async (c) => {
    const [target] = await db.select({ email: users.email }).from(users).where(eq(users.id, c.req.valid('param').id)).limit(1)
    if (!target) throw new HttpError(404, 'Compte introuvable', 'not_found')
    const rows = await db
      .select({ id: emailDeliveries.id, subject: emailDeliveries.subject, status: emailDeliveries.status, error: emailDeliveries.error, createdAt: emailDeliveries.createdAt })
      .from(emailDeliveries)
      .where(eq(emailDeliveries.toEmail, target.email))
      .orderBy(desc(emailDeliveries.createdAt))
      .limit(8)
    return c.json({ items: rows })
  })
  .delete('/users/:id/subscription', v('param', z.object({ id: z.coerce.number().int() })), async (c) => {
    await db.delete(subscriptions).where(eq(subscriptions.userId, c.req.valid('param').id))
    return c.json({ ok: true })
  })
  .get('/stores', v('query', page.extend({ status: z.enum(['active', 'paused', 'closed', 'open']).optional(), has: accountFilterSchema.shape.has, lacks: accountFilterSchema.shape.lacks })), async (c) => {
    const fxr = await rates()
    const q = c.req.valid('query')
    const conds: SQL[] = []
    if (q.q) conds.push(or(ilike(stores.name, like(q.q)), ilike(stores.slug, like(q.q)))!)
    if (q.status) conds.push(q.status === 'open' ? ne(stores.status, 'closed') : eq(stores.status, q.status))
    conds.push(...storeFeatureConds(q.has, q.lacks, '"stores"'))
    const where = conds.length ? and(...conds) : undefined
    const [{ total } = { total: 0 }] = await db.select({ total: dsql<number>`count(*)::int` }).from(stores).where(where)
    const rows = await db
      .select({
        store: { id: stores.id, name: stores.name, slug: stores.slug, status: stores.status, country: stores.country, currency: stores.currency, createdAt: stores.createdAt, kind: stores.kind, walletEnabled: stores.walletEnabled, walletCommissionPct: stores.walletCommissionPct },
        owner: dsql<string>`(select u.email from ${storeMembers} m join ${users} u on u.id = m.user_id where m.store_id = "stores"."id" and m.role = 'owner' limit 1)`,
        orders: dsql<number>`(select count(*)::int from ${orders} o where o.store_id = "stores"."id")`,
        orders30: dsql<number>`(select count(*)::int from ${orders} o where o.store_id = "stores"."id" and o.created_at > now() - interval '30 days')`,
        delivered: dsql<number>`(select coalesce(sum(o.total * ${fxFactorToColumn('o', '"stores".currency', fxr)}), 0)::float from ${orders} o where o.store_id = "stores"."id" and o.fulfillment_status = 'delivered')`,
        lastOrderAt: dsql<string>`(select max(o.created_at) from ${orders} o where o.store_id = "stores"."id")`,
        products: dsql<number>`(select count(*)::int from products p where p.store_id = "stores"."id")`,
        payments: dsql<string>`(select string_agg(pa.provider, ', ') from ${paymentAccounts} pa where pa.store_id = "stores"."id" and pa.enabled)`,
      })
      .from(stores)
      .where(where)
      .orderBy(desc(stores.createdAt))
      .limit(q.pageSize)
      .offset((q.page - 1) * q.pageSize)
    return c.json({ total, page: q.page, pageSize: q.pageSize, data: rows.map((r) => ({ ...r.store, owner: r.owner, orders: r.orders, orders30: r.orders30, delivered: Number(r.delivered), lastOrderAt: r.lastOrderAt, products: r.products, payments: r.payments })) })
  })
  /** Portefeuille d'une boutique : ouverture (produits digitaux) et commission propre (null = celle de la formule). */
  .patch('/stores/:id/wallet', v('param', z.object({ id: z.string().max(40) })), v('json', z.object({ enabled: z.boolean().optional(), commissionPct: z.number().min(0).max(50).nullable().optional() })), async (c) => {
    const { id } = c.req.valid('param')
    const body = c.req.valid('json')
    const [st] = await db.select({ kind: stores.kind }).from(stores).where(eq(stores.id, id)).limit(1)
    if (!st) throw notFound('Boutique')
    if (body.enabled && st.kind !== 'digital') throw badRequest('Le portefeuille est réservé aux boutiques de produits digitaux', 'wallet_digital_only')
    const [row] = await db
      .update(stores)
      .set({ ...(body.enabled !== undefined ? { walletEnabled: body.enabled } : {}), ...(body.commissionPct !== undefined ? { walletCommissionPct: body.commissionPct } : {}) })
      .where(eq(stores.id, id))
      .returning({ id: stores.id, walletEnabled: stores.walletEnabled, walletCommissionPct: stores.walletCommissionPct })
    return c.json(row)
  })
  /** Réglages du portefeuille : délai avant retrait, retrait minimum, commission par formule. */
  .get('/wallet/config', async (c) => c.json(await walletConfig()))
  .put('/wallet/config', v('json', z.object({ holdDays: z.number().int().min(0).max(60), minWithdrawal: z.number().min(0).max(10_000_000), commission: z.object({ free: z.number().min(0).max(50), starter: z.number().min(0).max(50), pro: z.number().min(0).max(50), business: z.number().min(0).max(50) }) })), async (c) => {
    await saveWalletConfig(c.req.valid('json'))
    return c.json(await walletConfig())
  })
  /** Retraits de toutes les boutiques, avec le solde de chacune (pour vérifier avant de verser). */
  .get('/withdrawals', v('query', page.extend({ status: z.enum(['open', 'pending', 'approved', 'paid', 'rejected', 'failed', 'cancelled', 'all']).default('open'), pageSize: z.coerce.number().int().min(1).max(100).default(30) })), async (c) => {
    const { status, page: pg, pageSize } = c.req.valid('query')
    const where = status === 'all' ? undefined : status === 'open' ? dsql`${withdrawals.status} in ('pending', 'approved', 'processing')` : eq(withdrawals.status, status)
    const rows = await db
      .select({ w: withdrawals, storeName: stores.name, storeSlug: stores.slug, owner: dsql<string>`(select u.email from ${storeMembers} m join ${users} u on u.id = m.user_id where m.store_id = ${withdrawals.storeId} and m.role = 'owner' limit 1)` })
      .from(withdrawals)
      .innerJoin(stores, eq(stores.id, withdrawals.storeId))
      .where(where)
      .orderBy(desc(withdrawals.createdAt), desc(withdrawals.id))
      .limit(pageSize)
      .offset((pg - 1) * pageSize)
    const [{ total } = { total: 0 }] = await db.select({ total: dsql<number>`count(*)::int` }).from(withdrawals).where(where)
    // Balances only for the stores of this page.
    const balances = new Map(await Promise.all([...new Set(rows.map((r) => r.w.storeId))].map(async (id) => [id, await walletBalances(id)] as const)))
    const out = rows.map((r) => ({ ...r.w, storeName: r.storeName, storeSlug: r.storeSlug, owner: r.owner, balance: balances.get(r.w.storeId) }))
    return c.json({ data: out, total, page: pg, pageSize })
  })
  .post('/withdrawals/:wid/:action', v('param', z.object({ wid: z.coerce.number().int().positive(), action: z.enum(['approve', 'paid', 'reject', 'failed']) })), v('json', z.object({ reference: z.string().max(120).optional(), reason: z.string().max(255).optional() })), async (c) => {
    const { wid, action } = c.req.valid('param')
    const { reference, reason } = c.req.valid('json')
    const uid = c.get('user').id
    const w = action === 'reject' || action === 'failed' ? await closeWithdrawal(wid, action === 'reject' ? 'rejected' : 'failed', { userId: uid, reason }) : await reviewWithdrawal(wid, action, uid, reference)
    if (w.status === 'paid' || w.status === 'rejected' || w.status === 'failed') await notifyWithdrawal(w).catch(() => undefined)
    return c.json(w)
  })
  .post('/stores/:id/status', v('param', z.object({ id: z.string().max(40) })), v('json', z.object({ status: z.enum(['active', 'paused', 'closed']) })), async (c) => {
    const { status } = c.req.valid('json')
    const now = new Date()
    await db
      .update(stores)
      .set({ status, pausedAt: status === 'paused' ? now : null, closedAt: status === 'closed' ? now : null })
      .where(eq(stores.id, c.req.valid('param').id))
    return c.json({ ok: true })
  })
  /**
   * Page Abonnements du super admin : chiffres, tentatives de paiement à relancer (la dernière tentative
   * du compte n'a pas abouti et rien n'a été payé depuis) et historique.
   */
  .get('/subscriptions', async (c) => {
    const relaunch = await db.execute<{ user_id: number; name: string; email: string; phone: string | null; attempt_id: number; plan: string; months: number; amount: number; status: string; error: string | null; created_at: string; attempts: number; auto_sent: number; manual_count: number; manual_at: string | null; opt_out: boolean }>(dsql`
      select distinct on (u.id) u.id as user_id, u.name, u.email, u.phone, b.id as attempt_id, b.plan, b.months, b.amount, b.status, b.error, b.created_at,
        (select count(*)::int from billing_payments x where x.user_id = u.id and x.status <> 'paid') as attempts,
        (select count(*)::int from onboarding_emails e where e.user_id = u.id and e.kind = 'billing_' || b.id) as auto_sent,
        (select count(*)::int from onboarding_emails e where e.user_id = u.id and e.kind = 'billing_manual') as manual_count,
        (select max(e.created_at) from onboarding_emails e where e.user_id = u.id and e.kind = 'billing_manual') as manual_at,
        (u.email_opt_out_at is not null) as opt_out
      from billing_payments b join users u on u.id = b.user_id
      where b.status in ('pending', 'failed') and u.is_platform_admin = false and u.disabled_at is null
        and not exists (select 1 from billing_payments p where p.user_id = u.id and p.status = 'paid' and p.created_at >= b.created_at)
      order by u.id, b.created_at desc`)
    const xof = await billingXof()
    const [stats] = await db.execute<{ total: number; last30: number; paid_count: number; active: number }>(dsql`
      select coalesce(sum(${xof}) filter (where status = 'paid'), 0)::bigint as total,
        coalesce(sum(${xof}) filter (where status = 'paid' and paid_at >= now() - interval '30 days'), 0)::bigint as last30,
        count(*) filter (where status = 'paid')::int as paid_count,
        (select count(*)::int from subscriptions where source = 'paid' and current_period_end > now()) as active
      from billing_payments`)
    return c.json({
      stats: { total: Number(stats?.total ?? 0), last30: Number(stats?.last30 ?? 0), paidCount: stats?.paid_count ?? 0, active: stats?.active ?? 0, toRelaunch: relaunch.length },
      relaunch: [...relaunch].sort((x, y) => Date.parse(y.created_at) - Date.parse(x.created_at)).map((r) => ({ userId: r.user_id, name: r.name, email: r.email, phone: r.phone, attemptId: r.attempt_id, plan: r.plan, months: r.months, amount: r.amount, status: r.status, error: r.error, createdAt: r.created_at, attempts: r.attempts, autoSent: r.auto_sent, manualCount: r.manual_count, manualAt: r.manual_at, optOut: r.opt_out })),
    })
  })
  /** Subscription payments history, one page at a time (all, or paid only). */
  .get('/billing-payments', v('query', page.extend({ status: z.enum(['all', 'paid']).default('all'), pageSize: z.coerce.number().int().min(1).max(100).default(30) })), async (c) => {
    const { status, page: pg, pageSize, q } = c.req.valid('query')
    const refId = q && /^zuri/i.test(q.trim()) ? billingIdFromRef(q) : null
    const where = and(status === 'paid' ? eq(billingPayments.status, 'paid') : undefined, refId ? eq(billingPayments.id, refId) : q ? or(ilike(users.email, like(q)), ilike(users.name, like(q))) : undefined)
    const rows = await db.select({ p: billingPayments, email: users.email, name: users.name }).from(billingPayments).innerJoin(users, eq(users.id, billingPayments.userId)).where(where).orderBy(desc(billingPayments.createdAt), desc(billingPayments.id)).limit(pageSize).offset((pg - 1) * pageSize)
    const [{ total } = { total: 0 }] = await db.select({ total: dsql<number>`count(*)::int` }).from(billingPayments).innerJoin(users, eq(users.id, billingPayments.userId)).where(where)
    return c.json({ data: rows.map((r) => ({ ...r.p, ref: billingRef(r.p.id), email: r.email, name: r.name })), total, page: pg, pageSize })
  })
  .get('/settings', async (c) => {
    const me = c.get('user')
    const myStores = await db.select({ id: stores.id, name: stores.name }).from(storeMembers).innerJoin(stores, eq(stores.id, storeMembers.storeId)).where(and(eq(storeMembers.userId, me.id), eq(storeMembers.role, 'owner')))
    const accounts = myStores.length ? await db.select({ storeId: paymentAccounts.storeId, provider: paymentAccounts.provider, enabled: paymentAccounts.enabled, mode: paymentAccounts.mode }).from(paymentAccounts).where(inArray(paymentAccounts.storeId, myStores.map((s) => s.id))) : []
    return c.json({
      paymentsOnline: await getSetting('payments.online', false),
      billingEnabled: await getSetting('billing.enabled', false),
      urlImport: await getSetting('import.url', false),
      cartEnabled: await getSetting('cart.enabled', false),
      siteEnabled: await getSetting('site.enabled', false),
      cartEnv: env.CART_ENABLED === 'true',
      contact: await contactInfo(),
      po: await (async () => {
        const stored = decryptJson<{ secretKey?: string; webhookSecret?: string } | null>(await getSetting<string | null>('po.platform', null), null)
        const acc = await platformPo()
        return {
          configured: Boolean(acc),
          source: stored?.secretKey ? 'admin' : acc ? 'env' : null,
          hint: acc ? `${acc.secretKey.slice(0, 8)}…${acc.secretKey.slice(-4)}` : null,
          livemode: acc?.livemode ?? null,
          webhookSecretSet: Boolean(acc?.webhookSecret),
          webhookUrl: `${env.APP_URL.replace(/\/$/, '')}/api/v1/webhooks/payment-orchestrator`,
        }
      })(),
      whop: await (async () => {
        const w = await platformWhop()
        return w ? { configured: true, mode: w.mode, companyId: w.companyId, name: w.name, hint: `${w.apiKey.slice(0, 6)}…${w.apiKey.slice(-4)}`, connectedAt: w.connectedAt } : { configured: false as const }
      })(),
      ai: { configured: aiAvailable() },
      billingPromo: await getSetting<BillingPromo>('billing.promo', DEFAULT_PROMO),
      launch: await launchCalendar(),
      cardContact: { ...DEFAULT_CARD_CONTACT, ...((await getSetting<Partial<CardContact> | null>('billing.cardContact', null)) ?? {}) },
      firecrawl: await (async () => {
        const stored = await getSetting<string | null>('firecrawl.key', null)
        const key = stored ? decrypt(stored) : (env.FIRECRAWL_API_KEY ?? null)
        return { configured: Boolean(key), source: stored ? 'admin' : key ? 'env' : null, hint: key ? `${key.slice(0, 5)}…${key.slice(-4)}` : null }
      })(),
      myStores: myStores.map((s) => ({ ...s, accounts: accounts.filter((a) => a.storeId === s.id && ['fedapay', 'feexpay', 'pawapay'].includes(a.provider)) })),
    })
  })
  .put('/settings', v('json', z.object({ cardContact: z.object({ channel: z.enum(['whatsapp', 'email']), email: z.string().trim().toLowerCase().email('Email invalide').max(255), whatsapp: z.string().trim().regex(/^\+?[0-9 ]{8,20}$/, 'Numéro WhatsApp invalide').nullable() }).optional(), launch: z.object({ unlimitedUntil: z.string().datetime({ offset: true, message: 'Date de passage au payant invalide' }), earlyBirdUntil: z.string().datetime({ offset: true, message: 'Date de fin du mois offert invalide' }), freePlanUntil: z.string().datetime({ offset: true, message: 'Date de fin de l’offre gratuite invalide' }) }).nullable().optional(), billingPromo: z.object({ active: z.boolean(), label: z.string().trim().min(2).max(40), percent: z.number().int().min(5, 'Réduction : 5 % minimum').max(90, 'Réduction : 90 % maximum'), endsAt: z.string().datetime({ offset: true, message: 'Date de fin invalide' }) }).optional(), paymentsOnline: z.boolean().optional(), billingEnabled: z.boolean().optional(), urlImport: z.boolean().optional(), cartEnabled: z.boolean().optional(), siteEnabled: z.boolean().optional(), poSecretKey: z.string().trim().regex(/^sk_(test|live)_[A-Za-z0-9_-]{8,200}$/, 'Clé secrète invalide (sk_test_… ou sk_live_…)').nullable().optional(), poWebhookSecret: z.string().trim().regex(/^whsec_[A-Za-z0-9_-]{8,200}$/, 'Secret de webhook invalide (whsec_…)').nullable().optional(), firecrawlKey: z.string().trim().regex(/^fc-[A-Za-z0-9]{16,80}$/, 'Clé Firecrawl invalide (fc-…)').nullable().optional(), contactEmail: z.string().trim().toLowerCase().email('Email invalide').max(255).nullable().optional(), contactWhatsapp: z.string().trim().regex(/^\+?[0-9 ]{8,20}$/, 'Numéro WhatsApp invalide (ex. +229 01 23 45 67)').nullable().optional(), socialLinks: z.array(z.string().trim().url('Lien invalide (https://…)').max(300)).max(10).optional(), claritySite: z.string().trim().toLowerCase().regex(/^[a-z0-9]{6,20}$/, 'Identifiant Clarity invalide').nullable().optional(), clarityApp: z.string().trim().toLowerCase().regex(/^[a-z0-9]{6,20}$/, 'Identifiant Clarity invalide').nullable().optional(), livechat: z.object({ id: z.string().trim().regex(/^[0-9a-f]{24}\/[A-Za-z0-9]{4,30}$/i, 'Identifiant Tawk.to invalide (format propriété/widget)').nullable(), site: z.boolean(), app: z.boolean() }).optional() })), async (c) => {
    const body = c.req.valid('json')
    if (body.urlImport !== undefined) await setSetting('import.url', body.urlImport)
    if (body.cartEnabled !== undefined) await setSetting('cart.enabled', body.cartEnabled)
    if (body.siteEnabled !== undefined) await setSetting('site.enabled', body.siteEnabled)
    if (body.billingPromo !== undefined) await setSetting('billing.promo', body.billingPromo)
    if (body.launch !== undefined) await setSetting('billing.launch', body.launch)
    if (body.cardContact !== undefined) await setSetting('billing.cardContact', { ...body.cardContact, whatsapp: body.cardContact.whatsapp ? `+${body.cardContact.whatsapp.replace(/\D/g, '')}` : null })
    if (body.contactEmail !== undefined) await setSetting('contact.email', body.contactEmail || null)
    if (body.socialLinks !== undefined) await setSetting('social.links', body.socialLinks.length ? body.socialLinks : null)
    if (body.claritySite !== undefined) await setSetting('clarity.site', body.claritySite || null)
    if (body.clarityApp !== undefined) await setSetting('clarity.app', body.clarityApp || null)
    if (body.livechat !== undefined) await setSetting('livechat', body.livechat.id ? body.livechat : null)
    if (body.contactWhatsapp !== undefined) await setSetting('contact.whatsapp', body.contactWhatsapp ? `+${body.contactWhatsapp.replace(/\D/g, '')}` : null)
    if (body.poSecretKey !== undefined || body.poWebhookSecret !== undefined) {
      const cur = decryptJson<{ secretKey?: string; webhookSecret?: string } | null>(await getSetting<string | null>('po.platform', null), null) ?? {}
      const next = { ...cur, ...(body.poSecretKey !== undefined ? { secretKey: body.poSecretKey ?? undefined } : {}), ...(body.poWebhookSecret !== undefined ? { webhookSecret: body.poWebhookSecret ?? undefined } : {}) }
      await setSetting('po.platform', next.secretKey || next.webhookSecret ? encryptJson(next) : null)
    }
    if (body.firecrawlKey !== undefined) {
      await setSetting('firecrawl.key', body.firecrawlKey ? encrypt(body.firecrawlKey) : null)
      resetFirecrawlKeyCache()
    }
    if (body.paymentsOnline !== undefined) await setSetting('payments.online', body.paymentsOnline)
    if (body.billingEnabled !== undefined) await setSetting('billing.enabled', body.billingEnabled)
    return c.json({ ok: true })
  })
  /** Remise à zéro de MON compte (super admin connecté) : boutiques, contenu et fichiers effacés, compte gardé. */
  .get('/me/reset', async (c) => c.json(await resetPreview(c.get('user').id)))
  .post('/me/reset', v('json', z.object({ confirm: z.literal('EFFACER', { message: 'Tapez EFFACER pour confirmer' }) })), async (c) => c.json(await resetAccount(c.get('user').id)))
  /** Démarrage : boutiques sans produit, étapes suivies, ce qui bloque, email de relance. */
  .get('/activation', async (c) => c.json(await activationReport()))
  .post('/activation/campaign', async (c) => {
    await enqueue('activation.campaign', {}, { singletonKey: 'activation-campaign' })
    return c.json({ queued: true })
  })
  /** Campagne « dernier jour du Black Friday » : état, test, envoi immédiat ou programmé, annulation. */
  .get('/campaigns/lastday', async (c) => c.json(await lastDayStatus()))
  .post('/campaigns/lastday/test', v('json', z.object({ email: z.string().trim().toLowerCase().email().max(255) })), async (c) => {
    try {
      return c.json(await sendLastDayTest(c.get('user').id, c.req.valid('json').email))
    } catch (e) {
      if ((e as Error).message === 'promo') throw new HttpError(400, 'Le Black Friday n’est pas actif : réglez sa fin dans Réglages.', 'promo_inactive')
      throw e
    }
  })
  .post('/campaigns/lastday/send', v('json', z.object({ at: z.string().datetime({ offset: true }).nullish() })), async (c) => {
    const st = await lastDayStatus()
    if (!st.promo) throw new HttpError(400, 'Le Black Friday n’est pas actif : réglez sa fin dans Réglages.', 'promo_inactive')
    const at = c.req.valid('json').at
    if (at && Date.parse(at) >= Date.parse(st.promo.endsAt)) throw new HttpError(400, 'Cette heure est après la fin du Black Friday.', 'too_late')
    return c.json(await scheduleLastDay(at ? new Date(at) : null))
  })
  .delete('/campaigns/lastday', async (c) => {
    await cancelLastDay()
    return c.json({ ok: true })
  })
  /** Store site beta opening: 24-hour sign-up window, email and push to everyone. */
  .get('/campaigns/site-beta', async (c) => c.json(await (await import('../services/site-beta-campaign')).siteBetaCampaignStatus()))
  .post('/campaigns/site-beta/test', v('json', z.object({ email: z.string().trim().toLowerCase().email().max(255) })), async (c) => c.json(await (await import('../services/site-beta-campaign')).sendSiteBetaCampaignTest(c.get('user').id, c.req.valid('json').email)))
  .post('/campaigns/site-beta/send', v('json', z.object({ at: z.string().datetime({ offset: true }).nullish() })), async (c) => {
    const at = c.req.valid('json').at
    return c.json(await (await import('../services/site-beta-campaign')).scheduleSiteBetaCampaign(at ? new Date(at) : null))
  })
  .get('/emails', async (c) => c.json(await (await import('../services/mail-log')).mailOverview()))
  /** System health: request speed per route, database connections and size, background queues. */
  .get('/system', async (c) => c.json(await (await import('../services/system-health')).systemHealth()))
  .put('/system/retention', v('json', z.object({ days: z.number().int().min(30).max(3650) })), async (c) => {
    await setSetting('traffic.retentionDays', c.req.valid('json').days)
    return c.json({ ok: true })
  })
  .get('/emails/log', async (c) => {
    const { listDeliveries } = await import('../services/mail-log')
    return c.json(await listDeliveries({ search: c.req.query('q'), provider: c.req.query('provider'), status: c.req.query('status'), page: Number(c.req.query('page')) || 1 }))
  })
  .put('/emails/routing', async (c) => {
    const body = z.object({ primary: z.enum(['resend', 'gentlemail']), fallback: z.boolean() }).parse(await c.req.json())
    return c.json(await (await import('../services/mail-log')).saveMailRouting(body))
  })
  .post('/emails/test', async (c) => {
    const { provider } = z.object({ provider: z.enum(['resend', 'gentlemail']) }).parse(await c.req.json())
    const me = c.get('user')
    return c.json(await (await import('../services/mail-log')).sendMailTest(provider, me.email))
  })
  .post('/campaigns/site-beta/repair', async (c) => c.json(await (await import('../services/site-beta-campaign')).repairSiteBetaFromResend()))
  .post('/campaigns/site-beta/resume', async (c) => c.json(await (await import('../services/site-beta-campaign')).resumeSiteBetaCampaign()))
  .post('/campaigns/site-beta/close', async (c) => {
    await (await import('../services/site-beta-campaign')).closeSiteBetaNow()
    return c.json({ ok: true })
  })
  .delete('/campaigns/site-beta', async (c) => {
    await (await import('../services/site-beta-campaign')).cancelSiteBetaCampaign()
    return c.json({ ok: true })
  })
  /** Campagne d'information « Wave Sénégal indisponible ». */
  .get('/campaigns/wave', async (c) => c.json(await waveStatus()))
  .post('/campaigns/wave/test', v('json', z.object({ email: z.string().trim().toLowerCase().email().max(255) })), async (c) => c.json(await sendWaveTest(c.get('user').id, c.req.valid('json').email)))
  .post('/campaigns/wave/send', v('json', z.object({ at: z.string().datetime({ offset: true }).nullish() })), async (c) => {
    const at = c.req.valid('json').at
    return c.json(await scheduleWave(at ? new Date(at) : null))
  })
  .delete('/campaigns/wave', async (c) => {
    await cancelWave()
    return c.json({ ok: true })
  })
  .get('/campaigns/cod-sheets', async (c) => c.json(await (await import('../services/cod-sheets-campaign')).codSheetsStatus()))
  .get('/campaigns/cod-sheets/preview', v('query', z.object({ variant: z.enum(['offer', 'plain']).default('offer'), lang: z.enum(['fr', 'en']).default('fr'), kind: z.enum(['cod', 'general']).default('cod') })), async (c) => {
    const q = c.req.valid('query')
    return c.json(await (await import('../services/cod-sheets-campaign')).codSheetsPreview(q.variant, q.lang, c.get('user').id, q.kind))
  })
  .post('/campaigns/cod-sheets/test', v('json', z.object({ email: z.string().trim().toLowerCase().email().max(255), variant: z.enum(['offer', 'plain']).default('offer'), kind: z.enum(['cod', 'general']).default('cod') })), async (c) => {
    const b = c.req.valid('json')
    return c.json(await (await import('../services/cod-sheets-campaign')).sendCodSheetsTest(c.get('user').id, b.email, b.variant, b.kind))
  })
  .post('/campaigns/cod-sheets/send', async (c) => c.json(await (await import('../services/cod-sheets-campaign')).scheduleCodSheets()))
  .get('/campaigns/card-billing', async (c) => c.json(await (await import('../services/card-billing-notice')).cardBillingStatus()))
  .post('/campaigns/card-billing/test', v('json', z.object({ email: z.string().trim().toLowerCase().email().max(255) })), async (c) => c.json(await (await import('../services/card-billing-notice')).sendCardBillingTest(c.get('user').id, c.req.valid('json').email)))
  .post('/campaigns/card-billing/send', v('json', z.object({ at: z.string().datetime({ offset: true }).nullish() })), async (c) => {
    const at = c.req.valid('json').at
    return c.json(await (await import('../services/card-billing-notice')).scheduleCardBilling(at ? new Date(at) : null))
  })
  .delete('/campaigns/card-billing', async (c) => {
    await (await import('../services/card-billing-notice')).cancelCardBilling()
    return c.json({ ok: true })
  })
  /** Annonces aux vendeurs : bandeau du tableau de bord, notification en option, ciblage. */
  .get('/announcements', async (c) => {
    const rows = await db
      .select({ a: announcements, dismissed: dsql<number>`(select count(*)::int from ${announcementDismissals} d where d.announcement_id = ${announcements.id})` })
      .from(announcements)
      .orderBy(desc(announcements.createdAt))
      .limit(100)
    return c.json(await Promise.all(rows.map(async (r) => ({ ...r.a, dismissed: r.dismissed, audienceSize: await audienceSize(r.a.audience) }))))
  })
  .post('/announcements/audience', v('json', z.object({ audience: audienceSchema })), async (c) => c.json({ size: await audienceSize(c.req.valid('json').audience) }))
  .post('/announcements', v('json', announcementSchema), async (c) => {
    const b = c.req.valid('json')
    const [row] = await db.insert(announcements).values({ ...b, ctaLabel: b.ctaLabel || null, ctaUrl: b.ctaUrl || null }).returning()
    if (row!.push && row!.active && row!.startsAt <= new Date()) await enqueue('announcement.push', { id: row!.id })
    return c.json(row, 201)
  })
  .patch('/announcements/:id', v('param', z.object({ id: z.coerce.number().int() })), v('json', announcementSchema.partial()), async (c) => {
    const b = c.req.valid('json')
    const [row] = await db.update(announcements).set({ ...b, ...(b.ctaLabel !== undefined ? { ctaLabel: b.ctaLabel || null } : {}), ...(b.ctaUrl !== undefined ? { ctaUrl: b.ctaUrl || null } : {}) }).where(eq(announcements.id, c.req.valid('param').id)).returning()
    if (!row) throw new HttpError(404, 'Annonce introuvable', 'not_found')
    if (row.push && row.active && !row.pushedAt && row.startsAt <= new Date()) await enqueue('announcement.push', { id: row.id })
    return c.json(row)
  })
  .delete('/announcements/:id', v('param', z.object({ id: z.coerce.number().int() })), async (c) => {
    await db.delete(announcements).where(eq(announcements.id, c.req.valid('param').id))
    return c.json({ ok: true })
  })
  /** Avis des vendeurs : notes, témoignages à valider avant publication sur le site. */
  .get('/reviews', v('query', page.extend({ status: z.enum(['pending', 'approved', 'rejected', 'private', 'all']).default('all'), pageSize: z.coerce.number().int().min(1).max(100).default(30) })), async (c) => {
    const { status, page: pg, pageSize } = c.req.valid('query')
    const reviewWhere = status === 'all' ? dsql`${sellerReviews.status} <> 'dismissed'` : eq(sellerReviews.status, status)
    const [{ total } = { total: 0 }] = await db.select({ total: dsql<number>`count(*)::int` }).from(sellerReviews).where(reviewWhere)
    const rows = await db
      .select({ review: sellerReviews, name: users.name, email: users.email })
      .from(sellerReviews)
      .innerJoin(users, eq(users.id, sellerReviews.userId))
      .where(reviewWhere)
      .orderBy(desc(sellerReviews.updatedAt), desc(sellerReviews.id))
      .limit(pageSize)
      .offset((pg - 1) * pageSize)
    const [stats] = await db
      .select({
        answers: dsql<number>`count(*) filter (where ${sellerReviews.score} is not null)::int`,
        promoters: dsql<number>`count(*) filter (where ${sellerReviews.score} >= 9)::int`,
        detractors: dsql<number>`count(*) filter (where ${sellerReviews.score} <= 6)::int`,
        pending: dsql<number>`count(*) filter (where ${sellerReviews.status} = 'pending')::int`,
      })
      .from(sellerReviews)
    const answers = stats?.answers ?? 0
    return c.json({
      // Score de recommandation : % de promoteurs (9-10) moins % de détracteurs (0-6).
      nps: answers ? Math.round(((stats!.promoters - stats!.detractors) / answers) * 100) : null,
      answers,
      pending: stats?.pending ?? 0,
      total,
      page: pg,
      pageSize,
      data: rows.map((r) => ({ ...r.review, name: r.name, email: r.email })),
    })
  })
  .patch('/reviews/:id', v('param', z.object({ id: z.coerce.number().int() })), v('json', z.object({ status: z.enum(['approved', 'rejected', 'pending']), publishName: z.string().trim().max(80).optional(), publishRole: z.string().trim().max(120).optional(), comment: z.string().trim().max(1000).optional() })), async (c) => {
    const { status, ...edits } = c.req.valid('json')
    const [r] = await db.select().from(sellerReviews).where(eq(sellerReviews.id, c.req.valid('param').id)).limit(1)
    if (!r) throw new HttpError(404, 'Avis introuvable', 'not_found')
    if (status === 'approved' && !r.consent) throw new HttpError(400, 'Ce vendeur n’a pas donné son accord pour publier.', 'no_consent')
    await db.update(sellerReviews).set({ status, ...edits, updatedAt: new Date() }).where(eq(sellerReviews.id, r.id))
    return c.json({ ok: true })
  })
  /** Messages reçus par la page contact du site. */
  .get('/messages', v('query', page.extend({ status: z.enum(['new', 'done', 'spam', 'all']).default('new'), box: z.string().max(60).optional() })), async (c) => {
    const q = c.req.valid('query')
    const { MAIL_DOMAIN, mailBoxes, rootSendingOk, withLinks } = await import('../services/mailbox')
    const conds: SQL[] = []
    if (q.status !== 'all') conds.push(eq(contactMessages.status, q.status))
    else conds.push(ne(contactMessages.status, 'spam'))
    // Boîte : contact@ regroupe aussi le formulaire du site et les anciens messages sans boîte.
    if (q.box) conds.push(q.box === 'contact' ? or(eq(contactMessages.mailbox, `contact@${MAIL_DOMAIN}`), isNull(contactMessages.mailbox))! : eq(contactMessages.mailbox, `${q.box}@${MAIL_DOMAIN}`))
    if (q.q) conds.push(or(ilike(contactMessages.email, like(q.q)), ilike(contactMessages.name, like(q.q)), ilike(contactMessages.message, like(q.q)), ilike(contactMessages.subject, like(q.q)))!)
    const where = conds.length ? and(...conds) : undefined
    const [{ total } = { total: 0 }] = await db.select({ total: dsql<number>`count(*)::int` }).from(contactMessages).where(where)
    const [counts] = await db.select({ new: dsql<number>`count(*) filter (where status = 'new')::int`, done: dsql<number>`count(*) filter (where status = 'done')::int`, spam: dsql<number>`count(*) filter (where status = 'spam')::int` }).from(contactMessages)
    const data = await db.select().from(contactMessages).where(where).orderBy(desc(contactMessages.lastAt)).limit(q.pageSize).offset((q.page - 1) * q.pageSize)
    // Le compte Zuri lié à l'email, s'il existe (pour ouvrir sa fiche).
    const emails = [...new Set(data.map((m) => m.email))]
    const accounts = emails.length ? await db.select({ id: users.id, email: users.email }).from(users).where(inArray(users.email, emails)) : []
    const byEmail = new Map(accounts.map((a) => [a.email, a.id]))
    return c.json({
      total,
      page: q.page,
      pageSize: q.pageSize,
      counts: counts ?? { new: 0, done: 0, spam: 0 },
      mailboxUrl: env.GENTLEMAIL_URL ?? null,
      /** Boîtes de zurisell.store, et envoi depuis le domaine principal accepté par Resend. */
      boxes: await mailBoxes(),
      domain: MAIL_DOMAIN,
      rootSending: rootSendingOk(),
      data: data.map(({ ip: _ip, ...m }) => ({ ...m, attachments: withLinks(m.attachments), replies: m.replies.map((r) => ({ ...r, attachments: withLinks(r.attachments) })), userId: byEmail.get(m.email) ?? null })),
    })
  })
  .patch('/messages/:id', v('param', z.object({ id: z.coerce.number().int() })), v('json', z.object({ status: z.enum(['new', 'done', 'spam']) })), async (c) => {
    const { status } = c.req.valid('json')
    await db.update(contactMessages).set({ status, handledAt: status === 'new' ? null : new Date() }).where(eq(contactMessages.id, c.req.valid('param').id))
    return c.json({ ok: true })
  })
  /**
   * Réponse à un message depuis le super admin : envoyée par Resend au nom de l'adresse de contact
   * (contact@zurisell.store), le message d'origine cité en dessous. Les réponses du client reviennent sur
   * cette adresse. La réponse est gardée dans la fiche, qui passe en « traité ».
   */
  .post('/messages/:id/reply', v('param', z.object({ id: z.coerce.number().int() })), v('json', z.object({ body: z.string().trim().min(2, 'Réponse trop courte').max(10_000) })), async (c) => {
    const [m] = await db.select().from(contactMessages).where(eq(contactMessages.id, c.req.valid('param').id)).limit(1)
    if (!m) throw new HttpError(404, 'Message introuvable', 'not_found')
    const { body } = c.req.valid('json')
    const { sendFromBox } = await import('../services/mailbox')
    const en = m.lang === 'en'
    // Dernier message du correspondant cité en dessous.
    const lastIn = [...m.replies].reverse().find((r) => r.dir === 'in')
    const quoted = lastIn ? { at: lastIn.at, body: lastIn.body } : { at: m.createdAt.toISOString(), body: m.message }
    const quote = `<p style="margin-top:24px;color:#71717a;font-size:13px">${en ? `On ${quoted.at.slice(0, 10)}, you wrote:` : `Le ${quoted.at.slice(0, 10)}, vous avez écrit :`}</p>
<blockquote style="margin:0;padding:8px 12px;border-left:3px solid #e4e4e7;color:#52525b;white-space:pre-wrap">${escapeHtml(quoted.body.slice(0, 4000))}</blockquote>`
    const box = (m.mailbox ?? 'contact@').split('@')[0] || 'contact'
    const subject = m.subject ? (/^\s*re\s*:/i.test(m.subject) ? m.subject : `Re: ${m.subject}`) : en ? 'Re: your message to Zuri' : 'Re: votre message à Zuri'
    const sent = await sendFromBox({ box, to: m.email, subject, text: body, threadId: m.id, quoteHtml: quote })
    if (!sent.ok) throw new HttpError(502, 'L’email n’a pas pu partir (adresse du correspondant refusée). Réessaie ou réponds par WhatsApp.', 'send_failed')
    const by = c.get('user').name || c.get('user').email
    await db
      .update(contactMessages)
      .set({ replies: dsql`${contactMessages.replies} || ${JSON.stringify([{ at: new Date().toISOString(), body, by, dir: 'out', from: sent.from }])}::jsonb`, status: 'done', handledAt: new Date(), lastAt: new Date() })
      .where(eq(contactMessages.id, m.id))
    return c.json({ ok: true, from: sent.from })
  })
  /** Nouvel email écrit depuis le super admin, au nom d'une boîte : la réponse revient dans la même conversation. */
  .post(
    '/messages/compose',
    v('json', z.object({ box: z.string().trim().toLowerCase().max(40), to: z.string().trim().toLowerCase().email('Adresse invalide').max(255), subject: z.string().trim().min(1, 'Objet requis').max(300), body: z.string().trim().min(2, 'Message trop court').max(10_000) })),
    async (c) => {
      const input = c.req.valid('json')
      const { MAIL_DOMAIN, mailBoxes, sendFromBox } = await import('../services/mailbox')
      if (!(await mailBoxes()).includes(input.box)) throw new HttpError(400, 'Boîte inconnue : ajoute-la dans les réglages de la boîte mail', 'unknown_box')
      const by = c.get('user').name || c.get('user').email
      const [row] = await db
        .insert(contactMessages)
        .values({ name: input.to, email: input.to, message: input.body, subject: input.subject, mailbox: `${input.box}@${MAIL_DOMAIN}`, page: `envoyé : ${input.box}@${MAIL_DOMAIN}`, source: 'sent', status: 'done', handledAt: new Date(), replies: [] })
        .returning()
      const sent = await sendFromBox({ box: input.box, to: input.to, subject: input.subject, text: input.body, threadId: row!.id })
      if (!sent.ok) {
        await db.delete(contactMessages).where(eq(contactMessages.id, row!.id))
        throw new HttpError(502, 'L’email n’a pas pu partir (adresse refusée).', 'send_failed')
      }
      await db.update(contactMessages).set({ page: `envoyé par ${by} : ${sent.from.replace(/^.*</, '').replace('>', '')}`.slice(0, 200) }).where(eq(contactMessages.id, row!.id))
      return c.json({ ok: true, id: row!.id, from: sent.from }, 201)
    },
  )
  /** Boîtes de la boîte mail (partie avant @zurisell.store). */
  .put('/messages/boxes', v('json', z.object({ boxes: z.array(z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9._-]{0,40}$/, 'Adresse invalide (lettres, chiffres, point, tiret)')).max(20) })), async (c) => {
    await setSetting('mail.boxes', [...new Set(c.req.valid('json').boxes)])
    const { mailBoxes } = await import('../services/mailbox')
    return c.json({ boxes: await mailBoxes() })
  })
  /** Payment Orchestrator de la plateforme : test de la clé (GET /ping). */
  /** Zuri's Whop account (subscriptions paid by card): key checked, webhook created by Zuri. */
  .put('/whop', v('json', z.object({ mode: z.enum(['sandbox', 'live']), apiKey: z.string().trim().min(10, 'Clé API Whop trop courte').max(300), companyId: z.string().trim().regex(/^biz_[A-Za-z0-9]{6,40}$/, 'L’identifiant commence par biz_ (dans l’adresse de ton tableau de bord Whop)') })), async (c) => {
    const w = await connectPlatformWhop(c.req.valid('json'))
    return c.json({ ok: true, name: w.name, mode: w.mode })
  })
  .delete('/whop', async (c) => {
    await disconnectPlatformWhop()
    return c.json({ ok: true })
  })
  /** Level 3: Whop subaccounts of Zuri (requests, approval, fee for new requests). */
  .get('/whop-subaccounts', async (c) => c.json({ settings: await subaccountSettings(), platform: Boolean(await platformWhop()), items: await subaccountList() }))
  .put('/whop-subaccounts/settings', v('json', z.object({ enabled: z.boolean(), feePercent: z.number().min(0).max(30), feeFixedCents: z.number().int().min(0).max(1000), minPriceCents: z.number().int().min(100, 'Prix minimum : 1 $ au moins').max(100_000) })), async (c) => {
    await saveSubaccountSettings(c.req.valid('json'))
    return c.json({ ok: true })
  })
  .post('/whop-subaccounts/:id/approve', v('param', z.object({ id: z.coerce.number().int() })), async (c) => c.json(await approveSubaccount(c.req.valid('param').id, c.get('user').id)))
  .post('/whop-subaccounts/:id/reject', v('param', z.object({ id: z.coerce.number().int() })), v('json', z.object({ reason: z.string().trim().min(5, 'Explique le motif en quelques mots').max(500) })), async (c) => c.json(await rejectSubaccount(c.req.valid('param').id, c.get('user').id, c.req.valid('json').reason)))
  .post('/whop-subaccounts/:id/suspend', v('param', z.object({ id: z.coerce.number().int() })), v('json', z.object({ suspended: z.boolean(), reason: z.string().trim().max(500).default('') })), async (c) => {
    const b = c.req.valid('json')
    if (b.suspended && b.reason.length < 5) throw badRequest('Explique le motif en quelques mots')
    return c.json(await suspendSubaccount(c.req.valid('param').id, c.get('user').id, b.reason, b.suspended))
  })
  .post('/po/test', async (c) => {
    const acc = await platformPo()
    if (!acc) return c.json({ ok: false, error: 'Aucune clé enregistrée' })
    try {
      const r = await po<{ merchant: { name: string }; livemode: boolean }>(acc.secretKey, '/ping')
      return c.json({ ok: true, merchant: r.merchant, livemode: r.livemode })
    } catch (e) {
      return c.json({ ok: false, error: e instanceof PoError ? (e.code === 'invalid_api_key' ? 'Clé invalide ou révoquée' : e.message) : 'Service injoignable' })
    }
  })

export { isNotNull }
