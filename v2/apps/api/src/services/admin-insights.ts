/**
 * Super admin insights: which features sellers use (adoption), a filterable list of accounts, and the
 * activation funnel. Everything is aggregated in Postgres: per-owner facts are computed in one grouped pass
 * over orders and products (no query per account), feature checks are EXISTS lookups on indexed store ids.
 */
import { PAYMENT_PROVIDERS, PRICING_FROM, PROVIDER_FAMILY, TRIAL_DAYS, trialEnd, type PaymentProvider } from '@zuri/shared'
import { sql as dsql, type SQL } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '../db/client'
import { fxFactor, rates } from './fx'
import { launchCalendar, planNow } from './platform'

// ─── Features ───────────────────────────────────────────────────────────────

/** A store-level feature: SQL predicate on a store alias (constant SQL, never user input). */
type StorePred = (s: string) => string
const cs = (s: string, cond: string) => `exists (select 1 from checkout_settings cs where cs.store_id = ${s}.id and ${cond})`
const pa = (s: string, cond: string) => `exists (select 1 from payment_accounts pa where pa.store_id = ${s}.id and pa.enabled and ${cond})`
const providers = (list: readonly string[]) => `pa.provider in (${list.map((p) => `'${p.replace(/[^a-z_]/g, '')}'`).join(', ')})`
const domainFailed = (s: string) =>
  `(coalesce(${s}.custom_domain_state->>'status', '') in ('moved', 'deleted', 'blocked', 'pending_blocked', 'pending_deletion') or coalesce(${s}.custom_domain_state->>'ssl', '') in ('expired', 'validation_timed_out', 'issuance_timed_out', 'deleted') or coalesce(${s}.custom_domain_state->'errors', '[]'::jsonb) not in ('[]'::jsonb, 'null'::jsonb))`
const family = (f: string) => PAYMENT_PROVIDERS.filter((p) => PROVIDER_FAMILY[p] === f)

export const STORE_FEATURES = {
  domain_any: (s) => `${s}.custom_domain is not null`,
  domain_active: (s) => `${s}.custom_domain is not null and ${s}.custom_domain_verified_at is not null`,
  domain_pending: (s) => `${s}.custom_domain is not null and ${s}.custom_domain_verified_at is null and not ${domainFailed(s)}`,
  domain_failed: (s) => `${s}.custom_domain is not null and ${s}.custom_domain_verified_at is null and ${domainFailed(s)}`,
  sheets_any: (s) => `exists (select 1 from sheet_connections sc where sc.store_id = ${s}.id)`,
  sheets_active: (s) => `exists (select 1 from sheet_connections sc where sc.store_id = ${s}.id and sc.status = 'active')`,
  sheets_paused: (s) => `exists (select 1 from sheet_connections sc where sc.store_id = ${s}.id and sc.status = 'paused')`,
  sheets_setup: (s) => `exists (select 1 from sheet_connections sc where sc.store_id = ${s}.id and sc.status = 'setup')`,
  pay_online: (s) => pa(s, 'true'),
  pay_mobile_money: (s) => pa(s, providers(family('mobile_money'))),
  pay_card: (s) => pa(s, providers(family('card'))),
  ...(Object.fromEntries(PAYMENT_PROVIDERS.map((p) => [`pay_${p}`, (s: string) => pa(s, providers([p]))])) as Record<`pay_${PaymentProvider}`, StorePred>),
  cod: (s) => `exists (select 1 from products p where p.store_id = ${s}.id and p.payment->>'method' = 'cod')`,
  manual_payment: (s) => `coalesce(${s}.manual_payment->'methods', '[]'::jsonb) not in ('[]'::jsonb, 'null'::jsonb)`,
  wallet: (s) => `${s}.wallet_enabled`,
  meta_pixel: (s) => cs(s, `coalesce(cs.facebook_pixel_id, '') <> ''`),
  meta_capi: (s) => cs(s, `cs.facebook_access_token_enc is not null and cs.capi_paused_at is null`),
  capi_paused: (s) => cs(s, `cs.facebook_access_token_enc is not null and cs.capi_paused_at is not null`),
  tiktok_pixel: (s) => cs(s, `coalesce(cs.tiktok_pixel_id, '') <> ''`),
  clarity: (s) => cs(s, `coalesce(cs.clarity_project_id, '') <> ''`),
  cart: (s) => cs(s, `cs.settings->'cart'->>'enabled' = 'true'`),
  abandoned_cart: (s) => cs(s, `cs.settings->'abandonedCart'->>'enabled' = 'true'`),
  sales_popup: (s) => cs(s, `cs.settings->'salesPopup'->>'enabled' = 'true'`),
  marketing_popups: (s) => cs(s, `coalesce(cs.settings->'marketingPopups', '[]'::jsonb) not in ('[]'::jsonb, 'null'::jsonb)`),
  promo_codes: (s) => `exists (select 1 from promo_codes pc where pc.store_id = ${s}.id)`,
  upsell: (s) => `exists (select 1 from products p where p.store_id = ${s}.id and p.funnel is not null and p.funnel <> 'null'::jsonb)`,
  bundles: (s) => `exists (select 1 from products p where p.store_id = ${s}.id and p.bundle is not null and p.bundle <> 'null'::jsonb)`,
  delivery_zones: (s) => `exists (select 1 from delivery_zones dz where dz.store_id = ${s}.id)`,
  site_published: (s) => `exists (select 1 from store_sites ss where ss.store_id = ${s}.id and ss.published is not null and ss.published <> 'null'::jsonb)`,
  site_draft: (s) => `exists (select 1 from store_sites ss where ss.store_id = ${s}.id and (ss.published is null or ss.published = 'null'::jsonb))`,
  events: (s) => `${s}.ticketing`,
  team: (s) => `(exists (select 1 from store_members tm where tm.store_id = ${s}.id and tm.role <> 'owner') or exists (select 1 from store_invitations si where si.store_id = ${s}.id and si.accepted_at is null and si.expires_at > now()))`,
  auto_currency: (s) => `${s}.auto_currency`,
  hide_branding: (s) => `${s}.hide_branding`,
  paused: (s) => `${s}.status = 'paused'`,
} satisfies Record<string, StorePred>

/** Account-level features: predicate on the users alias. */
export const USER_FEATURES = {
  telegram: (u: string) => `${u}.telegram_chat_id is not null`,
  api_keys: (u: string) => `exists (select 1 from api_keys ak where ak.user_id = ${u}.id)`,
  referred: (u: string) => `${u}.referred_by is not null`,
  referrer: (u: string) => `exists (select 1 from users ru where ru.referred_by = ${u}.id)`,
} satisfies Record<string, (u: string) => string>

export type StoreFeature = keyof typeof STORE_FEATURES
export type UserFeature = keyof typeof USER_FEATURES
export type Feature = StoreFeature | UserFeature
export const FEATURE_KEYS = [...Object.keys(STORE_FEATURES), ...Object.keys(USER_FEATURES)] as Feature[]
const isStoreFeature = (k: string): k is StoreFeature => k in STORE_FEATURES

/** Account has the feature: on the account itself, or on at least one of its stores that is not closed. */
function accountHas(k: Feature, u = 'u'): string {
  if (!isStoreFeature(k)) return USER_FEATURES[k](u)
  return `exists (select 1 from store_members fm join stores fs on fs.id = fm.store_id where fm.user_id = ${u}.id and fm.role = 'owner' and fs.status <> 'closed' and ${STORE_FEATURES[k]('fs')})`
}

/** Store filter (has / lacks), for the stores list. */
export function storeFeatureConds(has: Feature[], lacks: Feature[], s: string): SQL[] {
  const out: SQL[] = []
  const owner = (pred: string) => `exists (select 1 from store_members om join users ou on ou.id = om.user_id where om.store_id = ${s}.id and om.role = 'owner' and ${pred})`
  for (const k of has) out.push(dsql.raw(`(${isStoreFeature(k) ? STORE_FEATURES[k](s) : owner(USER_FEATURES[k]('ou'))})`))
  for (const k of lacks) out.push(dsql.raw(`not (${isStoreFeature(k) ? STORE_FEATURES[k](s) : owner(USER_FEATURES[k]('ou'))})`))
  return out
}

// ─── Account filters ───────────────────────────────────────────────────────

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date attendue au format AAAA-MM-JJ')
const featureList = z
  .string()
  .max(1000)
  .optional()
  .transform((v) => (v ? [...new Set(v.split(',').map((x) => x.trim()))].filter((x): x is Feature => (FEATURE_KEYS as string[]).includes(x)) : []))

export const SUB_FILTERS = ['paid', 'offered', 'trial', 'expired', 'churned', 'ever_paid', 'never_paid'] as const
export const SORTS = ['recent', 'oldest', 'login', 'orders', 'orders30', 'revenue', 'last_order', 'name'] as const

export const accountFilterSchema = z.object({
  q: z.string().trim().max(100).optional(),
  /** sellers: own a store or signed up themselves; team: only a member of others' stores; admins. */
  type: z.enum(['sellers', 'team', 'admins']).optional(),
  sub: z.enum(SUB_FILTERS).optional(),
  plan: z.enum(['starter', 'pro', 'business']).optional(),
  from: day.optional(),
  to: day.optional(),
  login: z.enum(['d7', 'd30', 'over30', 'over90', 'never']).optional(),
  country: z.string().trim().toUpperCase().length(2).optional(),
  kind: z.enum(['physical', 'digital', 'events']).optional(),
  orders: z.enum(['none', 'any']).optional(),
  orders30: z.enum(['none', 'any', 'some', 'many']).optional(),
  revenue: z.enum(['none', 'low', 'mid', 'high']).optional(),
  stage: z.enum(['no_store', 'no_product', 'no_order', 'active']).optional(),
  has: featureList,
  lacks: featureList,
  sort: z.enum(SORTS).default('recent'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(50),
})
export type AccountFilter = z.infer<typeof accountFilterSchema>
type FilterInput = Partial<Omit<AccountFilter, 'has' | 'lacks'>> & { has?: Feature[]; lacks?: Feature[] }

/** Thresholds of the buckets (revenue in FCFA, delivered orders, all time). */
export const BUCKETS = { manyOrders30: 30, revenueMid: 100_000, revenueHigh: 1_000_000 } as const

/** Per-owner facts in one grouped pass: stores, products, orders, delivered revenue in FCFA, first dates. */
async function factsCte(): Promise<SQL> {
  const fx = fxFactor('o', 'XOF', await rates(), { snapshot: false })
  return dsql`own as (select m.user_id, m.store_id from store_members m where m.role = 'owner'),
    st as (select own.user_id, count(*)::int as stores, min(s.created_at) as first_store_at,
      (array_agg(s.country order by s.created_at))[1] as store_country from own join stores s on s.id = own.store_id group by 1),
    pr as (select own.user_id, count(*)::int as products, min(p.created_at) as first_product_at from products p join own on own.store_id = p.store_id group by 1),
    od as (select own.user_id, count(*)::int as orders,
      count(*) filter (where o.source <> 'manual')::int as real_orders,
      count(*) filter (where o.created_at > now() - interval '30 days')::int as orders30,
      coalesce(sum(o.total * ${fx}) filter (where o.fulfillment_status = 'delivered'), 0)::float as revenue,
      max(o.created_at) as last_order_at,
      min(o.created_at) filter (where o.source <> 'manual') as first_order_at
      from orders o join own on own.store_id = o.store_id group by 1)`
}
const FROM = dsql`from users u left join st on st.user_id = u.id left join pr on pr.user_id = u.id left join od on od.user_id = u.id left join subscriptions sub on sub.user_id = u.id`
const STAGE = dsql`(case when coalesce(st.stores, 0) = 0 then 'no_store' when coalesce(pr.products, 0) = 0 then 'no_product' when coalesce(od.real_orders, 0) = 0 then 'no_order' else 'active' end)`
const COUNTRY = dsql`coalesce(u.country, st.store_country)`
const EVER_PAID = `exists (select 1 from billing_payments bp where bp.user_id = u.id and bp.status = 'paid')`
const OWNS = `coalesce(st.stores, 0) > 0`
const SELLERS = `(not u.is_platform_admin and (${OWNS} or coalesce(u.signup_source->>'method', '') <> 'invite'))`

/** Conditions of a filter (on the FROM above). */
async function accountConds(f: FilterInput): Promise<SQL[]> {
  const c: SQL[] = []
  const now = planNow()
  const active = dsql`(sub.current_period_end is not null and sub.current_period_end > ${now.toISOString()}::timestamptz)`
  if (f.q) {
    const like = `%${f.q.replace(/[%_\\]/g, '\\$&')}%`
    c.push(dsql`(u.email ilike ${like} or u.name ilike ${like} or u.phone ilike ${like} or exists (select 1 from store_members qm join stores qs on qs.id = qm.store_id where qm.user_id = u.id and (qs.name ilike ${like} or qs.slug ilike ${like} or qs.custom_domain ilike ${like})))`)
  }
  if (f.type === 'sellers') c.push(dsql.raw(SELLERS))
  if (f.type === 'admins') c.push(dsql`u.is_platform_admin`)
  if (f.type === 'team') c.push(dsql.raw(`(not u.is_platform_admin and not ${OWNS} and exists (select 1 from store_members tm where tm.user_id = u.id))`))
  if (f.sub) {
    if (f.sub === 'paid') c.push(dsql`${active} and sub.source = 'paid'`)
    if (f.sub === 'offered') c.push(dsql`${active} and sub.source <> 'paid'`)
    if (f.sub === 'trial' || f.sub === 'expired') {
      const exp = await expiredCond(now)
      // Accounts that paid before are counted as churned, not as trial or expired.
      c.push(dsql`not ${active} and not ${dsql.raw(EVER_PAID)} and ${f.sub === 'expired' ? exp : dsql`not ${exp}`}`)
    }
    if (f.sub === 'churned') c.push(dsql`not ${active} and ${dsql.raw(EVER_PAID)}`)
    if (f.sub === 'ever_paid') c.push(dsql.raw(EVER_PAID))
    if (f.sub === 'never_paid') c.push(dsql.raw(`not ${EVER_PAID}`))
  }
  if (f.plan) c.push(dsql`${active} and sub.plan = ${f.plan}`)
  if (f.from) c.push(dsql`u.created_at >= ${f.from}::date`)
  if (f.to) c.push(dsql`u.created_at < ${f.to}::date + 1`)
  if (f.login === 'd7') c.push(dsql`u.last_login_at > now() - interval '7 days'`)
  if (f.login === 'd30') c.push(dsql`u.last_login_at > now() - interval '30 days'`)
  if (f.login === 'over30') c.push(dsql`coalesce(u.last_login_at, u.created_at) <= now() - interval '30 days'`)
  if (f.login === 'over90') c.push(dsql`coalesce(u.last_login_at, u.created_at) <= now() - interval '90 days'`)
  if (f.login === 'never') c.push(dsql`u.last_login_at is null`)
  if (f.country) c.push(dsql`${COUNTRY} = ${f.country}`)
  if (f.kind) {
    const pred = f.kind === 'events' ? 'ks.ticketing' : `ks.kind = '${f.kind}' and not ks.ticketing`
    c.push(dsql.raw(`exists (select 1 from store_members km join stores ks on ks.id = km.store_id where km.user_id = u.id and km.role = 'owner' and ks.status <> 'closed' and ${pred})`))
  }
  if (f.orders === 'none') c.push(dsql`coalesce(od.orders, 0) = 0`)
  if (f.orders === 'any') c.push(dsql`coalesce(od.orders, 0) > 0`)
  if (f.orders30 === 'none') c.push(dsql`coalesce(od.orders30, 0) = 0`)
  if (f.orders30 === 'any') c.push(dsql`od.orders30 > 0`)
  if (f.orders30 === 'some') c.push(dsql`od.orders30 between 1 and ${BUCKETS.manyOrders30 - 1}`)
  if (f.orders30 === 'many') c.push(dsql`od.orders30 >= ${BUCKETS.manyOrders30}`)
  if (f.revenue === 'none') c.push(dsql`coalesce(od.revenue, 0) = 0`)
  if (f.revenue === 'low') c.push(dsql`od.revenue > 0 and od.revenue < ${BUCKETS.revenueMid}`)
  if (f.revenue === 'mid') c.push(dsql`od.revenue >= ${BUCKETS.revenueMid} and od.revenue < ${BUCKETS.revenueHigh}`)
  if (f.revenue === 'high') c.push(dsql`od.revenue >= ${BUCKETS.revenueHigh}`)
  if (f.stage) c.push(dsql`${STAGE} = ${f.stage}`)
  for (const k of f.has ?? []) c.push(dsql.raw(accountHas(k)))
  for (const k of f.lacks ?? []) c.push(dsql.raw(`not ${accountHas(k)}`))
  return c
}

/**
 * Same rule as effectivePlan (@zuri/shared) for an account without an active subscription: its Pro trial is
 * over, so the account is on the free plan (shown as expired here).
 */
async function expiredCond(now: Date): Promise<SQL> {
  const cal = await launchCalendar()
  const t = now.getTime()
  const unlimited = Date.parse(cal.unlimitedUntil)
  if (t <= unlimited) return dsql`false`
  // Pro trial over (3 days after sign up, or after the new grid for older accounts).
  const trialOver = dsql`(greatest(u.created_at, ${PRICING_FROM}::timestamptz) + make_interval(days => ${TRIAL_DAYS}) <= ${now.toISOString()}::timestamptz)`
  if (t <= Date.parse(cal.earlyBirdUntil)) return dsql`(u.created_at > ${new Date(unlimited).toISOString()}::timestamptz and ${trialOver})`
  return trialOver
}

const where = (c: SQL[]) => (c.length ? dsql`where ${dsql.join(c, dsql` and `)}` : dsql``)

const ORDER: Record<(typeof SORTS)[number], SQL> = {
  recent: dsql`u.created_at desc`,
  oldest: dsql`u.created_at asc`,
  login: dsql`u.last_login_at desc nulls last`,
  orders: dsql`coalesce(od.orders, 0) desc`,
  orders30: dsql`coalesce(od.orders30, 0) desc`,
  revenue: dsql`coalesce(od.revenue, 0) desc`,
  last_order: dsql`od.last_order_at desc nulls last`,
  name: dsql`lower(u.name) asc`,
}

export type AccountRow = {
  id: number
  email: string
  name: string
  phone: string | null
  country: string | null
  is_platform_admin: boolean
  created_at: string
  last_login_at: string | null
  disabled_at: string | null
  features: Record<string, boolean> | null
  signup_source: Record<string, string> | null
  email_opt_out_at: string | null
  sub_plan: string | null
  sub_end: string | null
  sub_source: string | null
  stores: number
  products: number
  orders: number
  orders30: number
  revenue: number
  last_order_at: string | null
  stage: 'no_store' | 'no_product' | 'no_order' | 'active'
  ever_paid: boolean
  total: number
}

/** One page of accounts (or up to `limit` rows for the export), filtered and sorted in Postgres. */
export async function listAccounts(f: AccountFilter, opts: { limit?: number; offset?: number } = {}) {
  const facts = await factsCte()
  const conds = await accountConds(f)
  const limit = opts.limit ?? f.pageSize
  const offset = opts.offset ?? (f.page - 1) * f.pageSize
  const rows = (await db.execute(dsql`with ${facts}
    select u.id, u.email, u.name, u.phone, ${COUNTRY} as country, u.is_platform_admin, u.created_at, u.last_login_at, u.disabled_at, u.features, u.signup_source, u.email_opt_out_at,
      sub.plan as sub_plan, sub.current_period_end as sub_end, sub.source as sub_source,
      coalesce(st.stores, 0) as stores, coalesce(pr.products, 0) as products, coalesce(od.orders, 0) as orders, coalesce(od.orders30, 0) as orders30,
      coalesce(od.revenue, 0)::float as revenue, od.last_order_at, ${STAGE} as stage, ${dsql.raw(EVER_PAID)} as ever_paid,
      count(*) over()::int as total
    ${FROM} ${where(conds)}
    order by ${ORDER[f.sort]}, u.id desc
    limit ${limit} offset ${offset}`)) as unknown as AccountRow[]
  // bigint ids come back as strings from a raw query.
  for (const r of rows) r.id = Number(r.id)
  let total = rows[0]?.total ?? 0
  if (!rows.length && offset > 0) {
    const [r] = (await db.execute(dsql`with ${facts} select count(*)::int as n ${FROM} ${where(conds)}`)) as unknown as { n: number }[]
    total = r?.n ?? 0
  }
  return { rows, total }
}

/** Features used by each account (keys), and enabled payment providers, for a set of accounts. */
export async function accountFeatures(ids: number[]): Promise<Map<number, { features: Feature[]; providers: string[] }>> {
  const out = new Map<number, { features: Feature[]; providers: string[] }>()
  for (const id of ids) out.set(id, { features: [], providers: [] })
  const storeKeys = Object.keys(STORE_FEATURES) as StoreFeature[]
  const userKeys = Object.keys(USER_FEATURES) as UserFeature[]
  for (let i = 0; i < ids.length; i += 1000) {
    const chunk = ids.slice(i, i + 1000)
    const sRows = (await db.execute(dsql`select m.user_id as id, ${dsql.raw(storeKeys.map((k, j) => `bool_or(${STORE_FEATURES[k]('s')}) as f${j}`).join(', '))},
        (select coalesce(array_agg(distinct pa.provider), '{}') from payment_accounts pa join store_members pm on pm.store_id = pa.store_id and pm.role = 'owner' join stores ps on ps.id = pa.store_id where pm.user_id = m.user_id and pa.enabled and ps.status <> 'closed') as providers
      from store_members m join stores s on s.id = m.store_id
      where m.role = 'owner' and s.status <> 'closed' and m.user_id in ${chunk}
      group by m.user_id`)) as unknown as Record<string, unknown>[]
    for (const r of sRows) {
      const e = out.get(Number(r.id))
      if (!e) continue
      storeKeys.forEach((k, j) => r[`f${j}`] && e.features.push(k))
      e.providers = (r.providers as string[]) ?? []
    }
    const uRows = (await db.execute(dsql`select u.id, ${dsql.raw(userKeys.map((k, j) => `(${USER_FEATURES[k]('u')}) as f${j}`).join(', '))} from users u where u.id in ${chunk}`)) as unknown as Record<string, unknown>[]
    for (const r of uRows) {
      const e = out.get(Number(r.id))
      if (e) userKeys.forEach((k, j) => r[`f${j}`] && e.features.push(k))
    }
  }
  return out
}

/** Subscription state of a row, in the words of the filter. */
export function subState(r: Pick<AccountRow, 'sub_end' | 'sub_source' | 'ever_paid'>, expired: boolean): (typeof SUB_FILTERS)[number] {
  const active = r.sub_end && new Date(r.sub_end).getTime() > planNow().getTime()
  if (active) return r.sub_source === 'paid' ? 'paid' : 'offered'
  if (r.ever_paid) return 'churned'
  return expired ? 'expired' : 'trial'
}

// ─── Adoption ───────────────────────────────────────────────────────────────

/** Account segments shown on the adoption page, each one a filter of the accounts list. */
export const SEGMENTS: Record<string, FilterInput> = {
  paid: { sub: 'paid' },
  offered: { sub: 'offered' },
  trial: { sub: 'trial' },
  expired: { sub: 'expired' },
  churned: { sub: 'churned' },
  never_paid_selling: { sub: 'never_paid', orders30: 'any' },
  at_risk: { sub: 'paid', orders30: 'none' },
  dormant: { orders: 'any', orders30: 'none' },
  selling: { orders30: 'any' },
  selling_many: { orders30: 'many' },
  inactive30: { login: 'over30' },
  no_store: { stage: 'no_store' },
  no_product: { stage: 'no_product' },
  no_order: { stage: 'no_order' },
  active: { stage: 'active' },
}

/** How many stores and accounts use each feature, and the size of each account segment. Sellers only (no admins). */
export async function adoption() {
  const storeKeys = Object.keys(STORE_FEATURES) as StoreFeature[]
  const userKeys = Object.keys(USER_FEATURES) as UserFeature[]
  const [s] = (await db.execute(dsql`select count(*)::int as stores, count(distinct o.user_id)::int as owners,
      ${dsql.raw(storeKeys.map((k, j) => `count(*) filter (where ${STORE_FEATURES[k]('s')})::int as s${j}, count(distinct o.user_id) filter (where ${STORE_FEATURES[k]('s')})::int as a${j}`).join(',\n'))}
    from stores s join store_members o on o.store_id = s.id and o.role = 'owner' join users u on u.id = o.user_id
    where s.status <> 'closed' and not u.is_platform_admin`)) as unknown as Record<string, number>[]
  const facts = await factsCte()
  const segKeys = Object.keys(SEGMENTS)
  const segConds = await Promise.all(segKeys.map(async (k) => dsql.join(await accountConds(SEGMENTS[k]!), dsql` and `)))
  const [a] = (await db.execute(dsql`with ${facts} select count(*)::int as accounts,
      count(*) filter (where ${dsql.raw(OWNS)})::int as owners,
      ${dsql.join(segConds.map((c, j) => dsql`count(*) filter (where ${c})::int as ${dsql.raw(`g${j}`)}`), dsql`, `)},
      ${dsql.raw(userKeys.map((k, j) => `count(*) filter (where ${USER_FEATURES[k]('u')})::int as u${j}`).join(', '))}
    ${FROM} where ${dsql.raw(SELLERS)}`)) as unknown as Record<string, number>[]
  const features: { key: Feature; stores: number | null; accounts: number }[] = [
    ...storeKeys.map((key, j) => ({ key, stores: Number(s?.[`s${j}`] ?? 0), accounts: Number(s?.[`a${j}`] ?? 0) })),
    ...userKeys.map((key, j) => ({ key, stores: null, accounts: Number(a?.[`u${j}`] ?? 0) })),
  ]
  return {
    totals: { accounts: Number(a?.accounts ?? 0), owners: Number(a?.owners ?? 0), stores: Number(s?.stores ?? 0) },
    features,
    segments: segKeys.map((key, j) => ({ key, count: Number(a?.[`g${j}`] ?? 0), filter: SEGMENTS[key]! })),
  }
}

// ─── Funnel ────────────────────────────────────────────────────────────────

export const funnelSchema = z.object({ from: day.optional(), to: day.optional() })

/**
 * Activation funnel of the sellers who signed up in the period (team invites and admins left out), and what
 * they did since: store, first product, first real order (not typed by hand), first paid subscription.
 * Median days from signup to each step.
 */
export async function funnel(input: z.infer<typeof funnelSchema>) {
  const to = input.to ?? new Date().toISOString().slice(0, 10)
  const from = input.from ?? new Date(Date.parse(to) - 29 * 86400_000).toISOString().slice(0, 10)
  const facts = await factsCte()
  const med = (col: string) => dsql.raw(`percentile_cont(0.5) within group (order by greatest(0, extract(epoch from ${col} - created_at) / 86400)) filter (where ${col} is not null)`)
  const [r] = (await db.execute(dsql`with ${facts}, base as (
      select u.created_at, st.first_store_at, pr.first_product_at, od.first_order_at, coalesce(od.orders30, 0) as orders30,
        (select min(coalesce(bp.paid_at, bp.created_at)) from billing_payments bp where bp.user_id = u.id and bp.status = 'paid') as first_paid_at
      ${FROM}
      where ${dsql.raw(SELLERS)} and u.created_at >= ${from}::date and u.created_at < ${to}::date + 1)
    select count(*)::int as signed, count(first_store_at)::int as store, count(first_product_at)::int as product, count(first_order_at)::int as ord, count(first_paid_at)::int as paid,
      count(*) filter (where first_order_at is not null and first_paid_at is null)::int as sold_not_paid,
      count(*) filter (where orders30 > 0)::int as selling30,
      ${med('first_store_at')} as store_days, ${med('first_product_at')} as product_days, ${med('first_order_at')} as order_days, ${med('first_paid_at')} as paid_days
    from base`)) as unknown as Record<string, number | null>[]
  const days = (v: unknown) => (v == null ? null : Math.round(Number(v) * 10) / 10)
  return {
    from,
    to,
    steps: [
      { key: 'signed', count: Number(r?.signed ?? 0), medianDays: null },
      { key: 'store', count: Number(r?.store ?? 0), medianDays: days(r?.store_days) },
      { key: 'product', count: Number(r?.product ?? 0), medianDays: days(r?.product_days) },
      { key: 'order', count: Number(r?.ord ?? 0), medianDays: days(r?.order_days) },
      { key: 'paid', count: Number(r?.paid ?? 0), medianDays: days(r?.paid_days) },
    ],
    soldNotPaid: Number(r?.sold_not_paid ?? 0),
    selling30: Number(r?.selling30 ?? 0),
  }
}

/** Countries of the sellers (for the filter), most frequent first. */
export async function accountCountries() {
  const rows = (await db.execute(dsql`with own as (select m.user_id, m.store_id from store_members m where m.role = 'owner'),
    st as (select own.user_id, count(*)::int as stores, (array_agg(s.country order by s.created_at))[1] as store_country from own join stores s on s.id = own.store_id group by 1)
    select ${COUNTRY} as code, count(*)::int as n from users u left join st on st.user_id = u.id
    where ${dsql.raw(SELLERS)} and ${COUNTRY} is not null group by 1 order by 2 desc limit 80`)) as unknown as { code: string; n: number }[]
  return rows
}

/** Whether the free period is over for accounts without an active subscription (to label rows). */
export async function expiredFor(createdAt: Date | string): Promise<boolean> {
  const cal = await launchCalendar()
  const t = planNow().getTime()
  const unlimited = Date.parse(cal.unlimitedUntil)
  if (t <= unlimited) return false
  const over = t >= trialEnd(createdAt)
  if (t <= Date.parse(cal.earlyBirdUntil)) return new Date(createdAt).getTime() > unlimited && over
  return over
}
