import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createHmac } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { billingPayments, orders, paymentAccounts, subscriptions, users } from '../src/db/schema'
import { decryptJson } from '../src/lib/crypto'
import { verifyWhopSignature, WHOP_EVENTS } from '../src/payments/providers/whop'
import { cardPrice, platformWhop } from '../src/services/billing-whop'
import { setSetting } from '../src/services/platform'
import { Client, runWebhookJobs } from './helpers'

/**
 * Fake Whop REST API (sandbox and live hosts) for the calls Zuri makes. Checkouts, payments, webhooks and
 * memberships are kept in memory; the tests add payments as if the buyer paid on Whop's page.
 */
type Checkout = { id: string; variantId: string; body: any; host: string }
type Payment = Record<string, any>
const fake = {
  checkouts: new Map<string, Checkout>(),
  payments: new Map<string, Payment>(),
  webhooks: new Map<string, { url: string; events: string[]; secret: string; host: string }>(),
  cancels: [] as { id: string; atPeriodEnd: boolean }[],
  patches: [] as { id: string; body: any }[],
  calls: [] as string[],
  seq: 0,
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const realFetch = globalThis.fetch

function whopApi(url: URL, init: RequestInit): Response {
  const headers = (init.headers ?? {}) as Record<string, string>
  const method = init.method ?? 'GET'
  const path = url.pathname.replace(/^\/api\/v1/, '')
  fake.calls.push(`${method} ${url.hostname}${path}`)
  if (!String(headers.Authorization).startsWith('Bearer whop_ok')) return json({ error: { type: 'unauthorized', message: 'Invalid API key' } }, 401)
  if (headers['Api-Version-Date'] !== '2026-12-08-1') return json({ error: { type: 'bad_request', message: 'version' } }, 400)
  const body = typeof init.body === 'string' && init.body ? JSON.parse(init.body) : null
  if (path.startsWith('/companies/')) return json({ id: path.split('/').pop(), title: 'ZuriSell' })
  if (path === '/webhooks' && method === 'GET') return json({ data: [...fake.webhooks].map(([id, w]) => ({ id, url: w.url })) })
  if (path === '/webhooks' && method === 'POST') {
    const id = `hook_${++fake.seq}`
    const secret = `ws_${Buffer.from(`secret-${id}-0123456789`).toString('base64')}`
    fake.webhooks.set(id, { url: body.url, events: body.events, secret, host: url.hostname })
    return json({ id, url: body.url, events: body.events, webhook_secret: secret, enabled: true }, 201)
  }
  if (path.startsWith('/webhooks/') && method === 'DELETE') return fake.webhooks.delete(path.split('/').pop()!) ? json({}) : json({ error: { type: 'not_found', message: 'nope' } }, 404)
  if (path === '/checkout_configurations' && method === 'POST') {
    const id = `ch_${++fake.seq}`
    const variantId = `plan_${fake.seq}`
    fake.checkouts.set(id, { id, variantId, body, host: url.hostname })
    return json({ id, metadata: body.metadata, purchase_url: `https://whop.com/checkout/${variantId}/?session=${id}`, variant: { id: variantId, billing_type: body.variant.billing_type } })
  }
  if (path === '/payments' && method === 'GET') {
    const v = url.searchParams.get('variant_id')
    return json({ data: [...fake.payments.values()].filter((p) => p.line_items[0].variant_id === v).reverse(), page_info: { has_next_page: false } })
  }
  if (path.startsWith('/payments/')) {
    const p = fake.payments.get(path.split('/').pop()!)
    return p ? json(p) : json({ error: { type: 'not_found', message: 'nope' } }, 404)
  }
  const cancel = path.match(/^\/memberships\/([^/]+)\/cancel$/)
  if (cancel && method === 'POST') {
    fake.cancels.push({ id: cancel[1]!, atPeriodEnd: Boolean(body?.cancel_at_period_end) })
    return json({ id: cancel[1], status: body?.cancel_at_period_end ? 'active' : 'canceled', cancel_at_period_end: Boolean(body?.cancel_at_period_end) })
  }
  const mem = path.match(/^\/memberships\/([^/]+)$/)
  if (mem && method === 'PATCH') {
    fake.patches.push({ id: mem[1]!, body })
    return json({ id: mem[1], cancel_at_period_end: body.cancel_at_period_end })
  }
  return json({ error: { type: 'unexpected', message: `${method} ${path}` } }, 400)
}

/** The buyer paid a checkout on Whop's page: the payment exists at Whop (the webhook comes separately). */
function pay(checkout: Checkout, over: Partial<Payment> = {}): Payment {
  const id = `pay_${++fake.seq}`
  const v = checkout.body.variant
  const p = {
    id,
    status: 'paid',
    substatus: 'succeeded',
    currency: v.currency,
    subtotal: { amount: String(v.initial_price), currency: v.currency },
    metadata: checkout.body.metadata,
    membership_id: over.membership_id ?? null,
    checkout_configuration_id: checkout.id,
    billing_reason: 'one_time',
    paid_at: new Date().toISOString(),
    line_items: [{ variant_id: checkout.variantId }],
    ...over,
  }
  fake.payments.set(id, p)
  return p
}

/** Standard Webhooks signature, keyed the way Whop's guide describes (the ws_ secret as is) or decoded. */
function sign(secret: string, raw: string, opts: { decoded?: boolean; ts?: number } = {}) {
  const id = `msg_${++fake.seq}`
  const ts = String(opts.ts ?? Math.floor(Date.now() / 1000))
  const key = opts.decoded ? Buffer.from(secret.replace(/^ws_/, ''), 'base64') : Buffer.from(secret)
  return { 'webhook-id': id, 'webhook-timestamp': ts, 'webhook-signature': `v1,${createHmac('sha256', key).update(`${id}.${ts}.${raw}`).digest('base64')}` }
}

const admin = new Client()
const seller = new Client()
const visitor = new Client()
let sellerId = 0
let storeId = ''
let productId = ''

const lastCheckout = () => [...fake.checkouts.values()].at(-1)!
const billingRow = async (id: number) => (await db.select().from(billingPayments).where(eq(billingPayments.id, id)))[0]!
const subOf = async () => (await db.select().from(subscriptions).where(eq(subscriptions.userId, sellerId)))[0]

async function billingHook(event: unknown, opts: { secret?: string; decoded?: boolean; token?: string; ts?: number } = {}) {
  const cfg = (await platformWhop())!
  const raw = JSON.stringify(event)
  const { app } = await import('../src/app')
  return app.request(`/api/v1/webhooks/whop-billing/${opts.token ?? cfg.token}`, { method: 'POST', headers: { 'content-type': 'application/json', ...sign(opts.secret ?? cfg.webhookSecret, raw, opts) }, body: raw })
}
const succeeded = (p: Payment) => ({ id: `msg_${p.id}`, type: 'payment.succeeded', api_version: 'v1', timestamp: new Date().toISOString(), data: p })

beforeAll(async () => {
  globalThis.fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url)
    if (url.hostname === 'api.whop.com' || url.hostname === 'sandbox-api.whop.com') return whopApi(url, init)
    return realFetch(input, init)
  }) as typeof fetch
  await db.insert(users).values({ email: 'whop-admin@test.dev', name: 'Admin', isPlatformAdmin: true, passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
  await admin.post('/api/auth/login', { email: 'whop-admin@test.dev', password: 'motdepasse-solide' })
  await db.insert(users).values({ email: 'whop-seller@test.dev', name: 'Awa Seller', features: { onlinePayments: true }, passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
  await seller.post('/api/auth/login', { email: 'whop-seller@test.dev', password: 'motdepasse-solide' })
  sellerId = (await db.select().from(users).where(eq(users.email, 'whop-seller@test.dev')))[0]!.id
  await setSetting('billing.enabled', true)
  storeId = (await seller.post('/api/stores', { name: 'Whop Shop', slug: 'whop-shop', kind: 'digital' })).body.id
  productId = (await seller.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Formation Excel', isActive: true, price: 6560, delivery: { type: 'external_url', url: 'https://x.test/excel' } })).body.id
})

afterAll(async () => {
  globalThis.fetch = realFetch
  await setSetting('billing.enabled', null)
  await setSetting('whop.platform', null)
})

describe('Whop signature', () => {
  const secret = `ws_${Buffer.from('a-secret-of-thirty-two-bytes-long').toString('base64')}`
  const raw = '{"type":"payment.succeeded"}'
  const get = (h: Record<string, string>) => (n: string) => h[n]
  test('the ws_ secret as key, or its decoded part: both accepted', () => {
    expect(verifyWhopSignature(raw, get(sign(secret, raw)), secret)).toBe(true)
    expect(verifyWhopSignature(raw, get(sign(secret, raw, { decoded: true })), secret)).toBe(true)
  })
  test('wrong secret, changed body or old timestamp: refused', () => {
    expect(verifyWhopSignature(raw, get(sign('ws_other', raw)), secret)).toBe(false)
    expect(verifyWhopSignature(`${raw} `, get(sign(secret, raw)), secret)).toBe(false)
    const old = sign(secret, raw, { ts: Math.floor(Date.now() / 1000) - 3600 })
    expect(verifyWhopSignature(raw, get(old), secret)).toBe(false)
    expect(verifyWhopSignature(raw, get(old), secret, null)).toBe(true)
  })
})

describe('subscriptions by card (Zuri Whop account)', () => {
  test('not connected: the Subscription page offers no card', async () => {
    expect((await seller.get('/api/billing')).body.card).toBeNull()
  })

  test('super admin: bad key refused, good key connected with a webhook made by Zuri', async () => {
    expect((await admin.put('/api/admin/whop', { mode: 'sandbox', apiKey: 'nope-key-123', companyId: 'biz_zuri12345' })).body.code).toBe('whop_key_invalid')
    expect((await admin.put('/api/admin/whop', { mode: 'sandbox', apiKey: 'whop_ok_platform', companyId: 'zuri' })).status).toBe(422)
    const r = await admin.put('/api/admin/whop', { mode: 'sandbox', apiKey: 'whop_ok_platform', companyId: 'biz_zuri12345' })
    expect(r.status).toBe(200)
    expect(r.body.name).toBe('ZuriSell')
    const cfg = (await platformWhop())!
    const hook = fake.webhooks.get(cfg.webhookId)!
    expect(hook.host).toBe('sandbox-api.whop.com')
    expect(hook.url.endsWith(`/api/v1/webhooks/whop-billing/${cfg.token}`)).toBe(true)
    expect(hook.events).toEqual([...WHOP_EVENTS])
    const s = await admin.get('/api/admin/settings')
    expect(s.body.whop).toMatchObject({ configured: true, mode: 'sandbox', companyId: 'biz_zuri12345', name: 'ZuriSell' })
    expect(JSON.stringify(s.body)).not.toContain('whop_ok_platform')
    expect(JSON.stringify(s.body)).not.toContain(cfg.webhookSecret)
    expect((await seller.get('/api/billing')).body.card).toEqual({ test: true, currencies: ['usd', 'eur'] })
  })

  let monthlyId = 0
  test('1 month: a monthly renewal checkout in dollars, our metadata attached', async () => {
    const r = await seller.post('/api/billing/checkout', { plan: 'pro', months: 1, method: 'card', currency: 'usd' })
    expect(r.status).toBe(200)
    expect(r.body.status).toBe('redirect')
    const c = lastCheckout()
    expect(r.body.redirectUrl).toBe(`https://whop.com/checkout/${c.variantId}/?session=${c.id}`)
    const { amount } = await cardPrice('pro', 1, 'usd')
    expect(c.body.variant).toMatchObject({ billing_type: 'renewal', billing_period: 30, initial_price: amount, renewal_price: amount, currency: 'usd' })
    expect(c.body.metadata).toMatchObject({ kind: 'billing', billing_payment_id: String(r.body.id), plan: 'pro', months: '1' })
    const row = await billingRow(r.body.id)
    expect(row).toMatchObject({ provider: 'whop', currency: 'USD', amount, status: 'pending', providerRef: c.variantId })
    monthlyId = r.body.id
  })

  test('webhook with a bad signature or token: refused, nothing activated', async () => {
    const p = pay(lastCheckout(), { membership_id: 'mem_1' })
    expect((await billingHook(succeeded(p), { secret: 'ws_forged' })).status).toBe(401)
    expect((await billingHook(succeeded(p), { token: 'not-the-token-000000000000' })).status).toBe(401)
    expect((await billingRow(monthlyId)).status).toBe('pending')
    fake.payments.delete(p.id)
  })

  test('signed payment.succeeded: paid, Pro for 30 days, renewal remembered; replay changes nothing', async () => {
    const p = pay(lastCheckout(), { membership_id: 'mem_1' })
    expect((await billingHook(succeeded(p))).status).toBe(200)
    const row = await billingRow(monthlyId)
    expect(row.status).toBe('paid')
    expect(row.note).toBe(p.id)
    const sub = (await subOf())!
    expect(sub).toMatchObject({ plan: 'pro', source: 'paid', renewalProvider: 'whop', renewalRef: 'mem_1', renewalCanceled: false })
    const end = sub.currentPeriodEnd.getTime()
    expect(end).toBeGreaterThan(Date.now() + 29 * 86_400_000)
    expect((await billingHook(succeeded(p), { decoded: true })).status).toBe(200)
    expect((await subOf())!.currentPeriodEnd.getTime()).toBe(end)
    expect((await db.select().from(billingPayments).where(eq(billingPayments.userId, sellerId))).filter((b) => b.status === 'paid')).toHaveLength(1)
    const b = (await seller.get('/api/billing')).body
    expect(b.renewal).toEqual({ canceled: false, until: sub.currentPeriodEnd.toISOString() })
    expect(b.payments[0]).toMatchObject({ currency: 'USD', status: 'paid' })
  })

  test('next month: the renewal payment adds 30 days, once', async () => {
    const before = (await subOf())!.currentPeriodEnd.getTime()
    const p = pay(lastCheckout(), { membership_id: 'mem_1', billing_reason: 'subscription_cycle' })
    expect((await billingHook(succeeded(p))).status).toBe(200)
    expect((await billingHook(succeeded(p))).status).toBe(200)
    expect((await subOf())!.currentPeriodEnd.getTime()).toBe(before + 30 * 86_400_000)
    const rows = await db.select().from(billingPayments).where(and(eq(billingPayments.provider, 'whop'), eq(billingPayments.providerRef, p.id)))
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ status: 'paid', months: 1, plan: 'pro', currency: 'USD' })
  })

  test('the seller stops the renewal (end of period), then resumes it', async () => {
    expect((await seller.post('/api/billing/renewal', { canceled: true })).status).toBe(200)
    expect(fake.cancels.at(-1)).toEqual({ id: 'mem_1', atPeriodEnd: true })
    expect((await seller.get('/api/billing')).body.renewal.canceled).toBe(true)
    expect((await seller.post('/api/billing/renewal', { canceled: false })).status).toBe(200)
    expect(fake.patches.at(-1)).toEqual({ id: 'mem_1', body: { cancel_at_period_end: false } })
    expect((await seller.get('/api/billing')).body.renewal.canceled).toBe(false)
  })

  test('cancellation made in Whop is reflected; membership ended clears the renewal', async () => {
    expect((await billingHook({ type: 'membership.cancel_at_period_end_changed', data: { id: 'mem_1', cancel_at_period_end: true } })).status).toBe(200)
    expect((await subOf())!.renewalCanceled).toBe(true)
    expect((await billingHook({ type: 'membership.deactivated', data: { id: 'mem_1' } })).status).toBe(200)
    expect((await subOf())!.renewalRef).toBeNull()
    expect((await seller.get('/api/billing')).body.renewal).toBeNull()
  })

  test('paid less than the price: not activated', async () => {
    const r = await seller.post('/api/billing/checkout', { plan: 'business', months: 6, method: 'card', currency: 'eur' })
    const c = lastCheckout()
    expect(c.body.variant).toMatchObject({ billing_type: 'one_time', currency: 'eur' })
    expect(c.body.variant.billing_period).toBeUndefined()
    const p = pay(c, { subtotal: { amount: '1.00', currency: 'eur' } })
    expect((await billingHook(succeeded(p))).status).toBe(200)
    expect((await billingRow(r.body.id)).status).toBe('pending')
  })

  test('12 months, back from Whop without webhook: the return page finds the payment; a monthly renewal is stopped', async () => {
    // A running monthly renewal on another membership.
    await db.update(subscriptions).set({ renewalProvider: 'whop', renewalRef: 'mem_old', renewalCanceled: false }).where(eq(subscriptions.userId, sellerId))
    const r = await seller.post('/api/billing/checkout', { plan: 'starter', months: 12, method: 'card', currency: 'eur' })
    pay(lastCheckout())
    expect((await seller.get(`/api/billing/payments/${r.body.id}`)).body.status).toBe('paid')
    expect((await billingRow(r.body.id)).status).toBe('paid')
    await Bun.sleep(50)
    expect(fake.cancels.at(-1)).toEqual({ id: 'mem_old', atPeriodEnd: false })
    expect((await subOf())!).toMatchObject({ plan: 'starter', renewalRef: null })
  })

  test('refused card: the attempt shows failed, a later success with another card still activates', async () => {
    const r = await seller.post('/api/billing/checkout', { plan: 'pro', months: 6, method: 'card', currency: 'usd' })
    const c = lastCheckout()
    expect((await billingHook({ type: 'payment.failed', data: { id: 'pay_x', status: 'open', substatus: 'failed', failure_message: 'Insufficient funds', metadata: c.body.metadata, line_items: [{ variant_id: c.variantId }] } })).status).toBe(200)
    expect(await billingRow(r.body.id)).toMatchObject({ status: 'failed', error: 'Carte refusée : Insufficient funds' })
    const p = pay(c)
    expect((await billingHook(succeeded(p))).status).toBe(200)
    expect((await billingRow(r.body.id)).status).toBe('paid')
  })

  test('the card amount is part of the revenue in FCFA', async () => {
    const r = await admin.get('/api/admin/subscriptions')
    expect(r.status).toBe(200)
    expect(r.body.stats.total).toBeGreaterThan(10_000)
  })
})

describe('Whop for sellers (their own account)', () => {
  const put = (body: Record<string, unknown>) => seller.put(`/api/stores/${storeId}/payment-accounts/whop`, { enabled: true, mode: 'sandbox', ...body })
  const row = async () => (await db.select().from(paymentAccounts).where(and(eq(paymentAccounts.storeId, storeId), eq(paymentAccounts.provider, 'whop'))))[0]!
  const listed = async () => (await seller.get(`/api/stores/${storeId}/payment-accounts`)).body.find((a: any) => a.provider === 'whop')

  test('bad company id or key refused, missing credentials refused', async () => {
    expect((await put({ sandbox: { apiKey: 'whop_ok_seller', companyId: 'shop' } })).body.code).toBe('whop_company_format')
    expect((await put({ sandbox: { apiKey: 'bad-key', companyId: 'biz_seller123' } })).body.code).toBe('whop_key_invalid')
    expect((await put({})).body.code).toBe('whop_credentials_missing')
  })

  test('credentials checked, webhook created in the seller account, secrets never shown', async () => {
    const r = await put({ sandbox: { apiKey: 'whop_ok_seller', companyId: 'biz_seller123' } })
    expect(r.status).toBe(200)
    const acc = await row()
    const creds = decryptJson<Record<string, Record<string, string>>>(acc.credentialsEnc, {})
    const hook = fake.webhooks.get(creds.sandbox!.webhookId!)!
    expect(hook.url.endsWith(`/api/v1/webhooks/whop/${acc.webhookToken}`)).toBe(true)
    expect(creds.sandbox!.webhookSecret).toBe(hook.secret)
    const a = await listed()
    expect(a.fields).toEqual(['apiKey', 'companyId'])
    expect(a.connection.sandbox).toMatchObject({ companyId: 'biz_seller123', name: 'ZuriSell', webhook: true })
    expect(JSON.stringify(a)).not.toContain(hook.secret)
    expect(JSON.stringify(a)).not.toContain('whop_ok_seller')
  })

  test('checkout offers the card through Whop, charged in euros for an FCFA order', async () => {
    const o = (await visitor.get('/api/v1/stores/whop-shop/payment-options')).body
    expect(o.card).toEqual({ provider: 'whop', test: true, currencies: ['EUR', 'USD', 'GBP', 'CAD', 'AUD', 'CHF'] })
  })

  test('paid on Whop: the order is paid; refunded in Whop: the order is refunded', async () => {
    const created = await visitor.post('/api/v1/orders', { storeSlug: 'whop-shop', productId, customerName: 'Awa Diallo', customerPhone: '+33612345678', customerEmail: 'awa@test.dev' })
    expect(created.status).toBe(201)
    const token = created.body.order.token as string
    const r = await visitor.post(`/api/v1/orders/${token}/pay`, { method: 'card', provider: 'whop' })
    expect(r.status).toBe(200)
    expect(r.body.status).toBe('redirect')
    const c = lastCheckout()
    expect(c.body.variant).toMatchObject({ billing_type: 'one_time', currency: 'eur', initial_price: 10 })
    expect(c.body.account_id).toBe('biz_seller123')
    const p = pay(c)
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('paid')
    const [order] = await db.select().from(orders).where(eq(orders.accessToken, token))
    p.substatus = 'refunded'
    const acc = await row()
    const secret = decryptJson<Record<string, Record<string, string>>>(acc.credentialsEnc, {}).sandbox!.webhookSecret!
    const raw = JSON.stringify({ type: 'refund.created', data: { id: 'rf_1', payment: { id: p.id } } })
    const { app } = await import('../src/app')
    const res = await app.request(`/api/v1/webhooks/whop/${acc.webhookToken}`, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.0.0.3', ...sign(secret, raw) }, body: raw })
    expect(res.status).toBe(200)
    await runWebhookJobs()
    expect((await db.select().from(orders).where(eq(orders.id, order!.id)))[0]!.paymentStatus).toBe('refunded')
  })
})
