import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createHmac } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { billingPayments, onboardingEmails, orders, paymentAccounts, products, stores, subscriptions, users } from '../src/db/schema'
import { decryptJson } from '../src/lib/crypto'
import { verifyWhopSignature, WHOP_EVENTS, WHOP_PLATFORM_EVENTS } from '../src/payments/providers/whop'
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
  webhooks: new Map<string, { url: string; events: string[]; secret: string; host: string; child: boolean }>(),
  accounts: new Map<string, { id: string; body: any; kyc: string }>(),
  links: [] as any[],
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
  if (path === '/accounts' && method === 'POST') {
    const found = [...fake.accounts.values()].find((a) => a.body.external_id === body.external_id)
    if (found) return json({ id: found.id, email: found.body.email })
    const id = `biz_sub${++fake.seq}`
    fake.accounts.set(id, { id, body, kyc: 'not_started' })
    return json({ id, email: body.email, title: body.title, external_id: body.external_id, verification: { individual: null, business: null } }, 201)
  }
  if (path.startsWith('/accounts/') && method === 'GET') {
    const a = fake.accounts.get(path.split('/').pop()!)
    return a ? json({ id: a.id, verification: { individual: { status: a.kyc }, business: null }, capabilities: { standard_payout: a.kyc === 'approved' ? 'active' : 'inactive' } }) : json({ error: { type: 'not_found', message: 'nope' } }, 404)
  }
  if (path === '/account_links' && method === 'POST') {
    fake.links.push(body)
    return json({ url: `https://whop.com/onboarding/${body.account_id}?use=${body.use_case}`, expires_at: new Date(Date.now() + 600_000).toISOString() })
  }
  // Real Whop answers 400 "account_id is required" without it (sandbox, 2026-12-08).
  if (path === '/webhooks' && method === 'GET' && !url.searchParams.get('account_id')) return json({ error: { type: 'bad_request', message: 'account_id is required' } }, 400)
  if (path === '/webhooks' && method === 'GET') return json({ data: [...fake.webhooks].map(([id, w]) => ({ id, url: w.url })) })
  if (path === '/webhooks' && method === 'POST') {
    const id = `hook_${++fake.seq}`
    const secret = `ws_${Buffer.from(`secret-${id}-0123456789`).toString('base64')}`
    fake.webhooks.set(id, { url: body.url, events: body.events, secret, host: url.hostname, child: Boolean(body.child_resource_events) })
    return json({ id, url: body.url, events: body.events, webhook_secret: secret, enabled: true }, 201)
  }
  if (path.startsWith('/webhooks/') && method === 'DELETE') return fake.webhooks.delete(path.split('/').pop()!) ? json({}) : json({ error: { type: 'not_found', message: 'nope' } }, 404)
  if (path === '/checkout_configurations' && method === 'POST') {
    // Real Whop refuses an inline renewal plan without product details (sandbox, 2026-12-08).
    // Real Whop adds initial_price on top of the first renewal: a monthly plan must not set both.
    if (body.variant?.billing_type === 'renewal' && body.variant.initial_price) return json({ error: { type: 'bad_request', message: 'test: initial_price would double the first charge' } }, 400)
    if (body.variant?.billing_type === 'renewal' && !body.variant.product?.title) return json({ error: { type: 'bad_request', message: 'Failed to create dynamic plan: In order to create a renewal plan, you must pass in product details.' } }, 400)
    const id = `ch_${++fake.seq}`
    const variantId = `plan_${fake.seq}`
    fake.checkouts.set(id, { id, variantId, body, host: url.hostname })
    return json({ id, metadata: body.metadata, purchase_url: `https://whop.com/checkout/${variantId}/?session=${id}`, variant: { id: variantId, billing_type: body.variant.billing_type } })
  }
  if (path === '/payments' && method === 'GET') {
    const v = url.searchParams.get('variant_id')
    const acc = url.searchParams.get('account_id')
    return json({ data: [...fake.payments.values()].filter((p) => p.line_items[0].variant_id === v && (!p.account_id || p.account_id === acc)).reverse(), page_info: { has_next_page: false } })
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
    subtotal: { amount: String(v.billing_type === 'renewal' ? v.initial_price + v.renewal_price : v.initial_price), currency: v.currency },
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
  await setSetting('whop.subaccounts', null)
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
    expect(hook.events).toEqual([...WHOP_PLATFORM_EVENTS])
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
    expect(c.body.variant).toMatchObject({ billing_type: 'renewal', billing_period: 30, initial_price: 0, renewal_price: amount, currency: 'usd' })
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

  test('a refused renewal: the seller is told once this month, the plan is not touched', async () => {
    const before = (await subOf())!.currentPeriodEnd.getTime()
    const p = pay(lastCheckout(), { membership_id: 'mem_1', billing_reason: 'subscription_cycle' })
    fake.payments.delete(p.id)
    const failed = { type: 'payment.failed', data: { ...p, status: 'open', substatus: 'failed', failure_message: 'Your card has insufficient funds.' } }
    expect((await billingHook(failed)).status).toBe(200)
    expect((await billingHook({ ...failed, data: { ...failed.data, id: `${p.id}_retry` } })).status).toBe(200)
    const told = await db.select().from(onboardingEmails).where(and(eq(onboardingEmails.userId, sellerId), eq(onboardingEmails.kind, `renewfail_${monthlyId}`)))
    expect(told).toHaveLength(1)
    expect((await subOf())!.currentPeriodEnd.getTime()).toBe(before)
    expect((await billingRow(monthlyId)).status).toBe('paid')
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
    // Told at once; the generic reminder of 1 h is skipped (step 1 taken), the one of 24 h stays.
    const told = await db.select().from(onboardingEmails).where(and(eq(onboardingEmails.userId, sellerId), eq(onboardingEmails.kind, `billing_${r.body.id}`)))
    expect(told.map((x) => x.step).sort()).toEqual([0, 1])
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

describe('card through a Zuri subaccount (level 3)', () => {
  const owner2 = new Client()
  let store2 = ''
  let digital2 = ''
  const base = () => `/api/stores/${store2}/payment-accounts`
  const view = async () => (await owner2.get(`${base()}/whop-subaccount`)).body
  const apply = (body: Record<string, unknown> = {}) => owner2.post(`${base()}/whop-subaccount`, { productUrl: 'https://zuri.test/p/ebook', socialUrl: 'https://instagram.com/awa', termsAccepted: true, ...body })
  /** A store older than store kinds can hold both: the kind is switched only to create the physical product. */
  async function addPhysical(storeId: string, name: string) {
    await db.update(stores).set({ kind: 'physical' }).where(eq(stores.id, storeId))
    const r = await owner2.post(`/api/stores/${storeId}/products`, { type: 'physical', name, isActive: true, price: 6560 })
    await db.update(stores).set({ kind: 'digital' }).where(eq(stores.id, storeId))
    expect(r.status).toBe(201)
    return r.body.id as string
  }
  const requestId = async () => (await admin.get('/api/admin/whop-subaccounts')).body.items.find((i: any) => i.storeId === store2).id as number

  beforeAll(async () => {
    await db.insert(users).values({ email: 'whop-digital@test.dev', name: 'Kofi Digital', features: { onlinePayments: true }, passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner2.post('/api/auth/login', { email: 'whop-digital@test.dev', password: 'motdepasse-solide' })
    store2 = (await owner2.post('/api/stores', { name: 'Ebooks Kofi', slug: 'ebooks-kofi', kind: 'digital' })).body.id
    digital2 = (await owner2.post(`/api/stores/${store2}/products`, { type: 'digital', name: 'Ebook Excel', isActive: true, price: 6560, delivery: { type: 'external_url', url: 'https://x.test/ebook' } })).body.id
  })

  test('closed by default: hidden from sellers', async () => {
    expect((await view()).available).toBe(false)
    expect((await apply()).body.code).toBe('subaccount_unavailable')
  })

  test('opened by the super admin: Zuri webhook also hears subaccounts; the seller sees the offer and the fee', async () => {
    expect((await admin.put('/api/admin/whop-subaccounts/settings', { enabled: true, feePercent: 2, feeFixedCents: 20, minPriceCents: 500 })).status).toBe(200)
    const cfg = (await platformWhop())!
    expect(fake.webhooks.get(cfg.webhookId)!.child).toBe(true)
    expect(fake.webhooks.get(cfg.webhookId)!.events).toContain('account.updated')
    const v = await view()
    expect(v).toMatchObject({ available: true, eligible: true, request: null, fee: { percent: 2, fixedCents: 20, minPriceCents: 500 } })
  })

  test('terms must be accepted; the request keeps date, IP and fee; a second request waits', async () => {
    expect((await apply({ termsAccepted: false })).status).toBe(422)
    const r = await apply()
    expect(r.status).toBe(201)
    expect(r.body.request).toMatchObject({ status: 'pending', fee: { percent: 2, fixedCents: 20, minPriceCents: 500 } })
    expect((await apply()).body.code).toBe('subaccount_exists')
    const item = (await admin.get('/api/admin/whop-subaccounts')).body.items.find((i: any) => i.storeId === store2)
    expect(item).toMatchObject({ status: 'pending', productUrl: 'https://zuri.test/p/ebook', termsAcceptedIp: '10.0.0.1', owner: { email: 'whop-digital@test.dev' }, products: { digital: 1, physical: 0 } })
  })

  test('rejected with a reason, then applied again', async () => {
    expect((await admin.post(`/api/admin/whop-subaccounts/${await requestId()}/reject`, { reason: 'Lien du produit introuvable' })).status).toBe(200)
    expect((await view()).request).toMatchObject({ status: 'rejected', rejectionReason: 'Lien du produit introuvable' })
    expect((await apply({ productUrl: 'https://zuri.test/p/ebook-2' })).status).toBe(201)
  })

  test('approved: Zuri creates the subaccount and the card is offered; sellers never type its keys', async () => {
    const r = await admin.post(`/api/admin/whop-subaccounts/${await requestId()}/approve`)
    expect(r.status).toBe(200)
    const acc = [...fake.accounts.values()].find((a) => a.body.external_id === store2)!
    expect(acc.body).toMatchObject({ email: 'whop-digital@test.dev', title: 'Ebooks Kofi' })
    expect(r.body).toMatchObject({ status: 'approved', accountId: acc.id, mode: 'sandbox' })
    expect((await view()).request).toMatchObject({ status: 'approved', kycStatus: 'not_started' })
    const listed = (await owner2.get(base())).body.map((a: any) => a.provider)
    expect(listed).not.toContain('whop_platform')
    expect((await owner2.put(`${base()}/whop_platform`, { enabled: true, mode: 'sandbox' })).body.code).toBe('subaccount_managed')
    expect((await visitor.get('/api/v1/stores/ebooks-kofi/payment-options')).body.card).toMatchObject({ provider: 'whop_platform', test: true })
  })

  test('paid on the subaccount with Zuri fee; the payment heard on Zuri webhook marks the order paid', async () => {
    const created = await visitor.post('/api/v1/orders', { storeSlug: 'ebooks-kofi', productId: digital2, customerName: 'Ama', customerPhone: '+33612345679', customerEmail: 'ama@test.dev' })
    const token = created.body.order.token as string
    const r = await visitor.post(`/api/v1/orders/${token}/pay`, { method: 'card', provider: 'whop_platform' })
    expect(r.status).toBe(200)
    const c = lastCheckout()
    const child = [...fake.accounts.values()].find((a) => a.body.external_id === store2)!.id
    expect(c.body.account_id).toBe(child)
    expect(c.body.variant).toMatchObject({ currency: 'eur', initial_price: 10 })
    // 2 % of 10 € plus 0.20 $ in euros.
    expect(c.body.variant.application_fee_amount).toBeGreaterThan(0.3)
    expect(c.body.variant.application_fee_amount).toBeLessThan(0.45)
    const p = pay(c, { account_id: child })
    expect((await billingHook({ type: 'payment.succeeded', account_id: child, data: p })).status).toBe(200)
    const [order] = await db.select().from(orders).where(eq(orders.accessToken, token))
    expect(order!.paymentStatus).toBe('paid')
    expect(order!.paymentProvider).toBe('whop_platform')
  })

  test('identity check on Whop: link opened by the seller, status updated by the account webhook', async () => {
    const r = await owner2.post(`${base()}/whop-subaccount/link`, { useCase: 'account_onboarding' })
    const child = [...fake.accounts.values()].find((a) => a.body.external_id === store2)!
    expect(r.body.url).toBe(`https://whop.com/onboarding/${child.id}?use=account_onboarding`)
    expect(fake.links.at(-1)).toMatchObject({ account_id: child.id, use_case: 'account_onboarding' })
    expect(fake.links.at(-1).return_url).toContain(`/stores/${store2}/settings?tab=payments`)
    child.kyc = 'approved'
    expect((await billingHook({ type: 'account.updated', data: { id: child.id } })).status).toBe(200)
    expect((await view()).request).toMatchObject({ kycStatus: 'approved', payoutsActive: true })
  })

  test('a physical product goes online: the card through Zuri stops, and a physical order is never charged on it', async () => {
    const physical = await addPhysical(store2, 'Livre papier')
    expect((await view()).blockedByPhysical).toBe(true)
    expect((await visitor.get('/api/v1/stores/ebooks-kofi/payment-options')).body.card).toBeNull()
    const created = await visitor.post('/api/v1/orders', { storeSlug: 'ebooks-kofi', productId: physical, customerName: 'Ama', customerPhone: '+33612345679', customerEmail: 'ama@test.dev', address: 'Rue 12', city: 'Lomé' })
    if (created.status === 201) {
      const r = await visitor.post(`/api/v1/orders/${created.body.order.token}/pay`, { method: 'card', provider: 'whop_platform' })
      // A physical order is either cash on delivery or refused for this provider: never charged on the subaccount.
      expect(['method_unavailable', 'cod_order']).toContain(r.body.code)
    }
    await db.update(products).set({ isActive: false }).where(eq(products.id, physical))
    expect((await view()).blockedByPhysical).toBe(false)
  })

  test('suspended by the super admin: no more card; reactivated', async () => {
    const id = await requestId()
    expect((await admin.post(`/api/admin/whop-subaccounts/${id}/suspend`, { suspended: true, reason: 'Produit interdit' })).status).toBe(200)
    expect((await visitor.get('/api/v1/stores/ebooks-kofi/payment-options')).body.card).toBeNull()
    expect((await view()).request).toMatchObject({ status: 'suspended', rejectionReason: 'Produit interdit' })
    expect((await admin.post(`/api/admin/whop-subaccounts/${id}/suspend`, { suspended: false })).status).toBe(200)
    expect((await visitor.get('/api/v1/stores/ebooks-kofi/payment-options')).body.card).toMatchObject({ provider: 'whop_platform' })
  })

  test('a store with physical products cannot apply', async () => {
    const s3 = (await owner2.post('/api/stores', { name: 'Mixte', slug: 'mixte-kofi', kind: 'digital' })).body.id
    await owner2.post(`/api/stores/${s3}/products`, { type: 'digital', name: 'Guide', isActive: true, price: 6560, delivery: { type: 'external_url', url: 'https://x.test/g' } })
    await addPhysical(s3, 'Tasse')
    const v = (await owner2.get(`/api/stores/${s3}/payment-accounts/whop-subaccount`)).body
    expect(v.eligible).toBe(false)
    const r = await owner2.post(`/api/stores/${s3}/payment-accounts/whop-subaccount`, { productUrl: 'https://zuri.test/p/g', socialUrl: 'https://instagram.com/awa', termsAccepted: true })
    expect(r.body.code).toBe('physical_products')
  })
})
