import { beforeAll, describe, expect, test } from 'bun:test'
import { db } from '../src/db/client'
import { billingPayments, checkoutSettings, orders, paymentAccounts, products, sheetConnections, storeMembers, stores, storeSites, subscriptions, users } from '../src/db/schema'
import { setSetting } from '../src/services/platform'
import { Client } from './helpers'

/**
 * Super admin insights: feature adoption counts, combinable account filters, CSV export, activation funnel.
 * A few sellers with different features are seeded directly; the base is emptied before the suite.
 */
const admin = new Client()
const seller = new Client()
const tag = Date.now().toString(36)
const DAY = 86400_000
// Tests compute plans as of ZURI_PLAN_NOW (see test/setup.ts).
const planNow = new Date(process.env.ZURI_PLAN_NOW ?? Date.now()).getTime()
const ids: Record<string, number> = {}
const storeIds: Record<string, string> = {}
const hash = Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' })

async function account(key: string, opts: Partial<typeof users.$inferInsert> = {}) {
  const [u] = await db
    .insert(users)
    .values({ email: `ins-${key}-${tag}@test.dev`, name: `Insight ${key.toUpperCase()}`, passwordHash: await hash, lastLoginAt: new Date(), ...opts })
    .returning()
  ids[key] = u!.id
  return u!
}
async function store(key: string, owner: string, opts: Partial<typeof stores.$inferInsert> = {}) {
  const [s] = await db.insert(stores).values({ name: `Shop ${key}`, slug: `ins-${key}-${tag}`, ...opts }).returning()
  await db.insert(storeMembers).values({ storeId: s!.id, userId: ids[owner]!, role: 'owner' })
  storeIds[key] = s!.id
  return s!
}
async function product(storeKey: string, method: 'cod' | 'native' = 'cod') {
  const [p] = await db.insert(products).values({ storeId: storeIds[storeKey]!, name: 'Produit', price: 1000, type: 'physical', content: {} as never, payment: { method, integration: null } }).returning()
  return p!
}
let orderSeq = 0
async function order(storeKey: string, opts: Partial<typeof orders.$inferInsert> = {}) {
  orderSeq++
  await db.insert(orders).values({ storeId: storeIds[storeKey]!, orderNumber: `INS${tag}${orderSeq}`.slice(0, 20), accessToken: `tok-${tag}-${orderSeq}`, kind: 'physical', subtotal: 1000, total: 1000, currency: 'XOF', paymentMethod: 'cod', eventId: `ev-${tag}-${orderSeq}`, ...opts })
}
const cs = (storeKey: string, extra: Partial<typeof checkoutSettings.$inferInsert> = {}, settings: Record<string, unknown> = {}) => db.insert(checkoutSettings).values({ storeId: storeIds[storeKey]!, settings: settings as never, ...extra })
const emails = (r: { body: { data: { email: string }[] } }) => r.body.data.map((x) => x.email.split('-')[1]).sort()

beforeAll(async () => {
  await db.insert(users).values({ email: `ins-admin-${tag}@test.dev`, name: 'Admin', isPlatformAdmin: true, passwordHash: await hash })
  expect((await admin.post('/api/auth/login', { email: `ins-admin-${tag}@test.dev`, password: 'motdepasse-solide' })).status).toBe(200)

  // A: paying seller, physical store, active custom domain, Sheets, FedaPay, COD, Meta pixel + CAPI, cart. No order for 40 days.
  await account('a', { country: 'SN' })
  await store('a1', 'a', { country: 'SN', customDomain: `a-${tag}.example.com`, customDomainVerifiedAt: new Date(), customDomainState: { status: 'active', ssl: 'active', errors: [], txt: null, checkedAt: new Date().toISOString() } })
  await product('a1', 'cod')
  await db.insert(sheetConnections).values({ storeId: storeIds.a1!, refreshTokenEnc: 'x', status: 'active' })
  await db.insert(paymentAccounts).values({ storeId: storeIds.a1!, provider: 'fedapay', enabled: true, webhookToken: `wh-a-${tag}` })
  await cs('a1', { facebookPixelId: '123456', facebookAccessTokenEnc: 'enc' }, { cart: { enabled: true } })
  await order('a1', { total: 150_000, fulfillmentStatus: 'delivered', createdAt: new Date(Date.now() - 40 * DAY) })
  await db.insert(subscriptions).values({ userId: ids.a!, plan: 'pro', currentPeriodEnd: new Date(planNow + 20 * DAY), source: 'paid' })
  await db.insert(billingPayments).values({ userId: ids.a!, plan: 'pro', months: 1, amount: 9900, currency: 'XOF', provider: 'fedapay', status: 'paid', paidAt: new Date() })

  // B: never paid, digital store selling a lot (35 orders this month), pending domain, Stripe, TikTok pixel, published site.
  await account('b', { country: 'BJ' })
  await store('b1', 'b', { kind: 'digital', customDomain: `b-${tag}.example.com`, customDomainState: { status: 'pending', ssl: 'pending_validation', errors: [], txt: null, checkedAt: new Date().toISOString() } })
  await product('b1', 'native')
  await db.insert(paymentAccounts).values({ storeId: storeIds.b1!, provider: 'stripe', enabled: true, webhookToken: `wh-b-${tag}` })
  await db.insert(paymentAccounts).values({ storeId: storeIds.b1!, provider: 'pawapay', enabled: false, webhookToken: `wh-b2-${tag}` })
  await cs('b1', { tiktokPixelId: 'TT123' })
  await db.insert(storeSites).values({ storeId: storeIds.b1!, draft: {} as never, published: {} as never, publishedAt: new Date() })
  for (let i = 0; i < 35; i++) await order('b1', { kind: 'digital', paymentMethod: 'mobile_money' })

  // C: events store, failed domain, paused Sheets, no product yet, one team member (D).
  await account('c', { country: 'CI' })
  await store('c1', 'c', { kind: 'digital', ticketing: true, country: 'CI', customDomain: `c-${tag}.example.com`, customDomainState: { status: 'pending', ssl: 'pending_validation', errors: ['CNAME record not found'], txt: null, checkedAt: new Date().toISOString() } })
  await db.insert(sheetConnections).values({ storeId: storeIds.c1!, refreshTokenEnc: 'x', status: 'paused' })
  // D: joined C's store by invitation, owns nothing.
  await account('d', { signupSource: { method: 'invite' } })
  await db.insert(storeMembers).values({ storeId: storeIds.c1!, userId: ids.d!, role: 'order_manager' })

  // E: signed up 60 days ago, never came back, no store.
  await account('e', { createdAt: new Date(Date.now() - 60 * DAY), lastLoginAt: null })

  // F: paid once, subscription over (churned). Only an order typed by hand.
  await account('f', { country: 'SN' })
  await store('f1', 'f', { country: 'SN' })
  await product('f1')
  await order('f1', { source: 'manual' })
  await db.insert(subscriptions).values({ userId: ids.f!, plan: 'starter', currentPeriodEnd: new Date(planNow - 10 * DAY), source: 'paid' })
  await db.insert(billingPayments).values({ userId: ids.f!, plan: 'starter', months: 1, amount: 5000, currency: 'XOF', provider: 'fedapay', status: 'paid', paidAt: new Date(Date.now() - 40 * DAY) })

  // A closed store is left out of the adoption counts.
  await store('z1', 'f', { status: 'closed', customDomain: `z-${tag}.example.com`, customDomainVerifiedAt: new Date() })

  expect((await seller.post('/api/auth/login', { email: `ins-a-${tag}@test.dev`, password: 'motdepasse-solide' })).status).toBe(200)
}, 60_000)

describe('super admin insights', () => {
  test('reserved to the super admin', async () => {
    expect((await seller.get('/api/admin/insights/adoption')).status).toBe(404)
    expect((await seller.get('/api/admin/users?has=domain_active')).status).toBe(404)
    expect((await seller.get('/api/admin/users/export.csv')).status).toBe(404)
  })

  test('feature adoption counts stores and accounts', async () => {
    const r = await admin.get('/api/admin/insights/adoption')
    expect(r.status).toBe(200)
    expect(r.body.totals).toEqual({ accounts: 5, owners: 4, stores: 4 })
    const f = Object.fromEntries(r.body.features.map((x: { key: string; stores: number; accounts: number }) => [x.key, x]))
    expect(f.domain_any.stores).toBe(3)
    expect(f.domain_active).toMatchObject({ stores: 1, accounts: 1 })
    expect(f.domain_pending.stores).toBe(1)
    expect(f.domain_failed.stores).toBe(1)
    expect(f.sheets_any.stores).toBe(2)
    expect(f.sheets_active.stores).toBe(1)
    expect(f.sheets_paused.stores).toBe(1)
    expect(f.pay_online.stores).toBe(2)
    expect(f.pay_fedapay.stores).toBe(1)
    expect(f.pay_stripe.stores).toBe(1)
    expect(f.pay_pawapay.stores).toBe(0)
    expect(f.pay_mobile_money.stores).toBe(1)
    expect(f.pay_card.stores).toBe(1)
    expect(f.cod.stores).toBe(2)
    expect(f.meta_pixel.stores).toBe(1)
    expect(f.meta_capi.stores).toBe(1)
    expect(f.tiktok_pixel.stores).toBe(1)
    expect(f.cart.stores).toBe(1)
    expect(f.site_published.stores).toBe(1)
    expect(f.events.stores).toBe(1)
    expect(f.team.stores).toBe(1)
    const seg = Object.fromEntries(r.body.segments.map((x: { key: string; count: number }) => [x.key, x.count]))
    expect(seg).toMatchObject({ paid: 1, churned: 1, selling: 2, inactive30: 1, at_risk: 1, never_paid_selling: 1, selling_many: 1, dormant: 1, no_store: 1, no_product: 1, no_order: 1, active: 2 })
    expect(seg.trial + seg.expired).toBe(3)
  })

  test('each adoption number opens the matching list', async () => {
    expect(emails(await admin.get('/api/admin/users?has=domain_active'))).toEqual(['a'])
    expect(emails(await admin.get('/api/admin/users?has=domain_any&lacks=domain_active'))).toEqual(['b', 'c'])
    expect(emails(await admin.get('/api/admin/users?has=pay_card'))).toEqual(['b'])
    expect(emails(await admin.get('/api/admin/users?has=sheets_any,cod'))).toEqual(['a'])
    const st = await admin.get('/api/admin/stores?has=domain_failed')
    expect(st.body.data.map((s: { id: string }) => s.id)).toEqual([storeIds.c1])
  })

  test('account filters combine', async () => {
    expect(emails(await admin.get('/api/admin/users?sub=paid&orders30=none'))).toEqual(['a'])
    expect(emails(await admin.get('/api/admin/users?sub=churned'))).toEqual(['f'])
    expect(emails(await admin.get('/api/admin/users?sub=never_paid&type=sellers'))).toEqual(['b', 'c', 'e'])
    expect(emails(await admin.get('/api/admin/users?orders30=many'))).toEqual(['b'])
    expect(emails(await admin.get('/api/admin/users?type=team'))).toEqual(['d'])
    expect(emails(await admin.get('/api/admin/users?kind=events'))).toEqual(['c'])
    expect(emails(await admin.get('/api/admin/users?kind=digital'))).toEqual(['b'])
    expect(emails(await admin.get('/api/admin/users?revenue=mid'))).toEqual(['a'])
    expect(emails(await admin.get('/api/admin/users?country=SN&type=sellers'))).toEqual(['a', 'f'])
    expect(emails(await admin.get('/api/admin/users?stage=no_product'))).toEqual(['c'])
    expect(emails(await admin.get('/api/admin/users?stage=no_order'))).toEqual(['f'])
    expect(emails(await admin.get('/api/admin/users?login=never&type=sellers'))).toEqual(['e'])
    expect(emails(await admin.get(`/api/admin/users?type=sellers&to=${new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10)}`))).toEqual(['e'])
    expect(emails(await admin.get('/api/admin/users?q=Shop%20b1'))).toEqual(['b'])
    // Unknown feature keys are ignored, bad values are refused.
    expect((await admin.get('/api/admin/users?has=nope&type=team')).body.total).toBe(1)
    expect((await admin.get('/api/admin/users?sub=rich')).status).toBe(422)
  })

  test('after the launch, unpaid accounts are in their Pro trial (it starts with the new grid)', async () => {
    const past = new Date(planNow - 5 * DAY).toISOString()
    await setSetting('billing.launch', { unlimitedUntil: past, earlyBirdUntil: past, freePlanUntil: past })
    try {
      expect(emails(await admin.get('/api/admin/users?sub=trial&type=sellers'))).toEqual(['b', 'c', 'e'])
      expect((await admin.get('/api/admin/users?sub=expired&type=sellers')).body.total).toBe(0)
      const row = (await admin.get('/api/admin/users?q=ins-b-')).body.data[0]
      expect(row.subState).toBe('trial')
    } finally {
      await setSetting('billing.launch', null)
    }
  })

  test('rows carry counts and features, sorted and paginated', async () => {
    const r = await admin.get('/api/admin/users?type=sellers&sort=orders30&pageSize=2')
    expect(r.body.total).toBe(5)
    expect(r.body.data).toHaveLength(2)
    const b = r.body.data[0]
    expect(b.email).toContain('ins-b-')
    expect(b).toMatchObject({ orders: 35, orders30: 35, stores: 1, products: 1, stage: 'active', subState: expect.any(String) })
    expect(b.uses).toEqual(expect.arrayContaining(['domain_pending', 'pay_stripe', 'tiktok_pixel', 'site_published']))
    expect(b.providers).toEqual(['stripe'])
    const last = await admin.get('/api/admin/users?type=sellers&sort=orders30&pageSize=2&page=3')
    expect(last.body.data).toHaveLength(1)
    expect(last.body.total).toBe(5)
    const empty = await admin.get('/api/admin/users?type=sellers&pageSize=2&page=9')
    expect(empty.body).toMatchObject({ total: 5, data: [] })
    const a = (await admin.get('/api/admin/users?sort=revenue&type=sellers')).body.data[0]
    expect(a).toMatchObject({ revenue: 150_000, subState: 'paid', orders30: 0 })
  })

  test('the filtered list exports as CSV', async () => {
    const r = await admin.get('/api/admin/users/export.csv?has=domain_any&sort=name')
    expect(r.status).toBe(200)
    const lines = String(r.body).replace(/^﻿/, '').trim().split('\n')
    expect(lines[0]).toStartWith('id;name;email')
    expect(lines).toHaveLength(4)
    expect(lines[1]).toContain(`ins-a-${tag}@test.dev`)
    expect(lines[1]).toContain('domain_active')
  })

  test('activation funnel of a signup period', async () => {
    const r = await admin.get('/api/admin/insights/funnel')
    expect(r.status).toBe(200)
    const s = Object.fromEntries(r.body.steps.map((x: { key: string; count: number }) => [x.key, x.count]))
    // A, B, C, F signed up in the last 30 days (E is older, D was invited).
    expect(s).toEqual({ signed: 4, store: 4, product: 3, order: 2, paid: 2 })
    expect(r.body.soldNotPaid).toBe(1)
    const all = await admin.get(`/api/admin/insights/funnel?from=${new Date(Date.now() - 90 * DAY).toISOString().slice(0, 10)}`)
    expect(all.body.steps[0].count).toBe(5)
    expect((await admin.get('/api/admin/insights/funnel?from=hier')).status).toBe(422)
  })

  test('countries of the sellers', async () => {
    const r = await admin.get('/api/admin/insights/countries')
    expect(r.body[0]).toEqual({ code: 'SN', n: 2 })
  })
})
