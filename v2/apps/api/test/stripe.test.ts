import { createHmac } from 'node:crypto'
import { PLANS } from '@zuri/shared'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { and, eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { orderEvents, orders, paymentAccounts, paymentTransactions, paymentWebhookEvents } from '../src/db/schema'
import { decryptJson } from '../src/lib/crypto'
import { formEncode, fromStripeAmount, Stripe, STRIPE_EVENTS, stripeKeyMode, toStripeAmount } from '../src/payments/providers/stripe'
import { Client, runWebhookJobs } from './helpers'

/**
 * Fake Stripe API, answering like the real one for the calls Zuri makes. Sessions, charges and disputes are kept
 * in memory and changed by the tests (customer pays, seller refunds, customer disputes).
 */
type Session = { id: string; url: string; status: string; payment_status: string; amount_total: number; currency: string; payment_intent: string | null; form: URLSearchParams }
const fake = {
  sessions: new Map<string, Session>(),
  charges: new Map<string, { id: string; refunded: boolean; disputed: boolean }>(),
  disputes: new Map<string, { status: string }>(),
  endpoints: new Map<string, { url: string; events: string[]; apiVersion: string | null }>(),
  deleted: [] as string[],
  calls: [] as string[],
  seq: 0,
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const realFetch = globalThis.fetch

function stripeApi(url: URL, init: RequestInit): Response {
  const auth = String((init.headers as Record<string, string>)?.Authorization ?? '')
  if (!/^Bearer (sk|rk)_(test|live)_ok/.test(auth)) return json({ error: { type: 'invalid_request_error', message: 'Invalid API Key provided' } }, 401)
  const method = init.method ?? 'GET'
  const path = url.pathname.replace(/^\/v1/, '')
  const form = new URLSearchParams(typeof init.body === 'string' ? init.body : '')
  fake.calls.push(`${method} ${path}`)
  if (path === '/account') return json({ id: 'acct_awa', country: 'FR', default_currency: 'eur', charges_enabled: true, settings: { dashboard: { display_name: 'Boutique Awa' } } })
  if (path === '/webhook_endpoints' && method === 'GET') return json({ data: [...fake.endpoints].map(([id, e]) => ({ id, url: e.url })) })
  if (path === '/webhook_endpoints' && method === 'POST') {
    const id = `we_${++fake.seq}`
    fake.endpoints.set(id, { url: form.get('url')!, events: [...form.entries()].filter(([k]) => k.startsWith('enabled_events')).map(([, v]) => v), apiVersion: form.get('api_version') })
    return json({ id, secret: `whsec_secret_${id}` })
  }
  if (path.startsWith('/webhook_endpoints/') && method === 'DELETE') {
    const id = path.split('/')[2]!
    fake.deleted.push(id)
    return fake.endpoints.delete(id) ? json({ id, deleted: true }) : json({ error: { message: 'No such webhook endpoint' } }, 404)
  }
  if (path === '/checkout/sessions' && method === 'POST') {
    const id = `cs_test_${++fake.seq}`
    const s: Session = { id, url: `https://checkout.stripe.test/c/pay/${id}`, status: 'open', payment_status: 'unpaid', amount_total: Number(form.get('line_items[0][price_data][unit_amount]')), currency: form.get('line_items[0][price_data][currency]')!, payment_intent: null, form }
    fake.sessions.set(id, s)
    return json({ id, url: s.url, status: s.status })
  }
  if (path === '/checkout/sessions' && method === 'GET') {
    const pi = url.searchParams.get('payment_intent')
    return json({ data: [...fake.sessions.values()].filter((s) => s.payment_intent === pi).map((s) => ({ id: s.id })) })
  }
  if (path.startsWith('/checkout/sessions/')) {
    const s = fake.sessions.get(decodeURIComponent(path.split('/')[3]!))
    if (!s) return json({ error: { type: 'invalid_request_error', code: 'resource_missing', message: 'No such checkout.session' } }, 404)
    const charge = s.payment_intent ? fake.charges.get(`ch_${s.payment_intent}`) : null
    const expand = url.searchParams.get('expand[0]') === 'payment_intent.latest_charge'
    return json({ ...s, form: undefined, payment_intent: s.payment_intent && expand ? { id: s.payment_intent, latest_charge: charge ?? null } : s.payment_intent })
  }
  if (path === '/disputes') {
    const d = fake.disputes.get(url.searchParams.get('charge')!)
    return json({ data: d ? [{ id: 'dp_1', ...d }] : [] })
  }
  return json({ error: { message: `unexpected ${method} ${path}` } }, 400)
}

/** The customer pays on the Checkout page. */
function pay(sessionId: string) {
  const s = fake.sessions.get(sessionId)!
  s.status = 'complete'
  s.payment_status = 'paid'
  s.payment_intent = `pi_${sessionId}`
  fake.charges.set(`ch_${s.payment_intent}`, { id: `ch_${s.payment_intent}`, refunded: false, disputed: false })
  return s
}

const signed = (payload: unknown, secret: string) => {
  const raw = JSON.stringify(payload)
  const t = Math.floor(Date.now() / 1000)
  return { raw, signature: `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex')}` }
}

const owner = new Client()
const visitor = new Client()
let storeId = ''
let productId = ''

const put = (body: Record<string, unknown>) => owner.put(`/api/stores/${storeId}/payment-accounts/stripe`, { enabled: true, mode: 'live', ...body })
const stripeRow = async () => (await db.select().from(paymentAccounts).where(and(eq(paymentAccounts.storeId, storeId), eq(paymentAccounts.provider, 'stripe'))))[0]!
const listed = async () => (await owner.get(`/api/stores/${storeId}/payment-accounts`)).body.find((a: any) => a.provider === 'stripe')

async function newOrder() {
  const r = await visitor.post('/api/v1/orders', { storeSlug: 'card-shop', productId, customerName: 'Awa Diallo', customerPhone: '+33612345678', customerEmail: 'awa@test.dev' })
  expect(r.status).toBe(201)
  const token = r.body.order.token as string
  const [o] = await db.select().from(orders).where(eq(orders.accessToken, token))
  return { token, order: o! }
}

async function payByCard(token: string) {
  const r = await visitor.post(`/api/v1/orders/${token}/pay`, { method: 'card' })
  expect(r.status).toBe(200)
  expect(r.body.status).toBe('redirect')
  return fake.sessions.get(String(r.body.redirectUrl).split('/').pop()!)!
}

/** Sends a webhook the way Stripe does (raw JSON body, signature header), then runs the worker job. */
async function webhook(payload: unknown, secret: string | null) {
  const row = await stripeRow()
  const { raw, signature } = signed(payload, secret ?? 'whsec_wrong')
  const { app } = await import('../src/app')
  const res = await app.request(`/api/v1/webhooks/stripe/${row.webhookToken}`, { method: 'POST', headers: { 'content-type': 'application/json', 'stripe-signature': signature, 'cf-connecting-ip': '10.0.0.2' }, body: raw })
  expect(res.status).toBe(200)
  return runWebhookJobs()
}
const secretOf = async () => decryptJson<Record<string, Record<string, string>>>((await stripeRow()).credentialsEnc, {}).sandbox!.webhookSecret!

beforeAll(async () => {
  globalThis.fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url)
    if (url.hostname === 'api.stripe.com') return stripeApi(url, init)
    return realFetch(input, init)
  }) as typeof fetch
  await owner.post('/api/auth/login', { email: 'owner@test.dev', password: 'motdepasse-solide' })
  if (!owner.cookie) await owner.post('/api/auth/register', { name: 'Owner', email: 'owner@test.dev', password: 'motdepasse-solide' })
  storeId = (await owner.post('/api/stores', { name: 'Card Shop', slug: 'card-shop', kind: 'digital' })).body.id
  productId = (await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Formation Excel', isActive: true, price: 6560, delivery: { type: 'external_url', url: 'https://x.test/excel' } })).body.id
})

afterAll(() => {
  globalThis.fetch = realFetch
})

describe('Stripe client', () => {
  test('amounts in the smallest unit: FCFA as is, euro in cents, ISK and UGX with 00', () => {
    expect(toStripeAmount(6560, 'XOF')).toBe(6560)
    expect(toStripeAmount(10, 'EUR')).toBe(1000)
    expect(toStripeAmount(19.99, 'usd')).toBe(1999)
    expect(toStripeAmount(500, 'UGX')).toBe(50000)
    expect(fromStripeAmount(1999, 'USD')).toBe(19.99)
    expect(fromStripeAmount(6560, 'XOF')).toBe(6560)
  })

  test('form encoding of nested objects and arrays', () => {
    const f = formEncode({ a: 1, b: { c: 'x' }, items: [{ q: 1, p: { n: 'Guide' } }], list: ['u', 'v'], skip: undefined, empty: '' })
    expect(f.toString()).toBe('a=1&b%5Bc%5D=x&items%5B0%5D%5Bq%5D=1&items%5B0%5D%5Bp%5D%5Bn%5D=Guide&list%5B0%5D=u&list%5B1%5D=v')
  })

  test('key mode read from its prefix', () => {
    expect(stripeKeyMode('sk_test_abc')).toBe('sandbox')
    expect(stripeKeyMode('rk_live_abc')).toBe('live')
    expect(stripeKeyMode('pk_live_abc')).toBeNull()
  })

  test('webhook signature: right secret accepted, wrong secret or no header refused', async () => {
    const c = new Stripe({ secretKey: 'sk_test_ok', webhookSecret: 'whsec_x' })
    const good = signed({ id: 'evt_1' }, 'whsec_x')
    expect(await c.verifyWebhook(good.raw, (n) => (n === 'stripe-signature' ? good.signature : undefined))).toBe(true)
    const bad = signed({ id: 'evt_1' }, 'whsec_other')
    expect(await c.verifyWebhook(good.raw, (n) => (n === 'stripe-signature' ? bad.signature : undefined))).toBe(false)
    expect(await c.verifyWebhook(good.raw, () => undefined)).toBe(false)
    // Body changed after signing.
    expect(await c.verifyWebhook(good.raw.replace('evt_1', 'evt_2'), (n) => (n === 'stripe-signature' ? good.signature : undefined))).toBe(false)
  })
})

describe('Stripe settings', () => {
  test('publishable key refused with a clear message', async () => {
    const r = await put({ live: { secretKey: 'pk_live_ok123' } })
    expect(r.status).toBe(422)
    expect(r.body.code).toBe('stripe_key_format')
  })

  test('key refused by Stripe: nothing saved', async () => {
    const r = await put({ live: { secretKey: 'sk_live_bad' } })
    expect(r.status).toBe(422)
    expect(r.body.code).toBe('stripe_key_invalid')
    expect((await listed()).enabled).toBe(false)
  })

  test('one key is enough: mode from the prefix, account checked, notifications set up by Zuri', async () => {
    // Test key pasted while "live" is selected: it is stored as a test key and the test mode is used.
    const r = await put({ live: { secretKey: 'sk_test_ok_first' } })
    expect(r.status).toBe(200)
    const row = await stripeRow()
    expect(row.mode).toBe('sandbox')
    expect(row.enabled).toBe(true)
    const creds = decryptJson<Record<string, Record<string, string>>>(row.credentialsEnc, {})
    expect(creds.sandbox!.secretKey).toBe('sk_test_ok_first')
    expect(creds.sandbox!.webhookSecret).toMatch(/^whsec_secret_/)
    expect(creds.live ?? {}).toEqual({})
    const [endpoint] = [...fake.endpoints.values()]
    expect(endpoint!.url.endsWith(`/api/v1/webhooks/stripe/${row.webhookToken}`)).toBe(true)
    expect(endpoint!.events).toEqual([...STRIPE_EVENTS])
    expect(endpoint!.apiVersion).toBe('2024-06-20')
    const a = await listed()
    expect(a.fields).toEqual(['secretKey'])
    expect(a.sandbox.secretKey).toMatch(/^sk_••••rst$/)
    expect(a.connection.sandbox).toMatchObject({ accountId: 'acct_awa', name: 'Boutique Awa', country: 'FR', currency: 'EUR', webhook: true })
    expect(a.locked).toBeNull()
    // Secrets never leave the server.
    expect(JSON.stringify(a)).not.toContain('whsec_')
  })

  test('saving again without a new key does not touch Stripe', async () => {
    const before = fake.calls.length
    expect((await put({ mode: 'sandbox' })).status).toBe(200)
    expect(fake.calls.length).toBe(before)
  })

  test('replacing the key replaces the notifications (no duplicate endpoint left)', async () => {
    const [oldId] = [...fake.endpoints.keys()]
    expect((await put({ mode: 'sandbox', sandbox: { secretKey: 'sk_test_ok_second' } })).status).toBe(200)
    expect(fake.deleted).toContain(oldId!)
    expect(fake.endpoints.size).toBe(1)
  })
})

describe('Stripe checkout', () => {
  test('checkout offers the card (test mode) and the sales page takes online orders', async () => {
    const o = await visitor.get('/api/v1/stores/card-shop/payment-options')
    expect(o.body).toEqual({ networks: [], card: { provider: 'stripe', test: true, currencies: [] }, paypal: null })
    const page = await visitor.get(`/api/v1/checkout/card-shop/${productId}`)
    expect(page.body.onlinePaymentEnabled).toBe(true)
  })

  test('card payment: Checkout page in the order currency, no phone asked, back to the order page', async () => {
    const { token, order } = await newOrder()
    const s = await payByCard(token)
    expect(s.currency).toBe('xof')
    expect(s.amount_total).toBe(6560)
    expect(s.form.get('mode')).toBe('payment')
    expect(s.form.get('line_items[0][price_data][product_data][name]')).toBe('Formation Excel')
    expect(s.form.get('success_url')).toContain(`/order/${token}`)
    expect(s.form.get('cancel_url')).toContain(`/order/${token}`)
    expect(s.form.get('client_reference_id')).toBe(order.id)
    expect(s.form.get('customer_email')).toBe('awa@test.dev')
    expect(s.form.get('payment_intent_data[metadata][order_id]')).toBe(order.id)
    const [tx] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.orderId, order.id))
    expect(tx).toMatchObject({ provider: 'stripe', providerRef: s.id, status: 'redirect', phone: null, network: null, chargeCurrency: null })
    const [ev] = await db.select().from(orderEvents).where(and(eq(orderEvents.orderId, order.id), eq(orderEvents.type, 'payment_started')))
    expect((ev!.data as { method: string }).method).toBe('card')

    // Back on the order page before paying: still pending.
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('pending')
    pay(s.id)
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('paid')
    expect((await db.select().from(orders).where(eq(orders.id, order.id)))[0]!.paymentStatus).toBe('paid')
  })

  test('amount paid lower than the order: not delivered', async () => {
    const { token, order } = await newOrder()
    const s = await payByCard(token)
    pay(s.id).amount_total = 100
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).not.toBe('paid')
    const events = await db.select().from(orderEvents).where(eq(orderEvents.orderId, order.id))
    expect(events.some((e) => e.type === 'payment_amount_mismatch')).toBe(true)
  })

  test('Checkout page expired: the payment is closed as failed', async () => {
    const { token } = await newOrder()
    const s = await payByCard(token)
    s.status = 'expired'
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('failed')
  })

  test('signed webhook confirms the payment; a forged one is ignored', async () => {
    const { token, order } = await newOrder()
    const s = await payByCard(token)
    pay(s.id)
    const event = { id: 'evt_paid', type: 'checkout.session.completed', data: { object: { id: s.id, payment_status: 'paid' } } }
    expect(await webhook(event, 'whsec_forged')).toEqual(['ignored'])
    expect((await db.select().from(orders).where(eq(orders.id, order.id)))[0]!.paymentStatus).toBe('pending')
    expect(await webhook({ ...event, id: 'evt_paid_2' }, await secretOf())).toEqual(['processed'])
    expect((await db.select().from(orders).where(eq(orders.id, order.id)))[0]!.paymentStatus).toBe('paid')
  })

  test('refund made in Stripe: the order is marked refunded', async () => {
    const { token, order } = await newOrder()
    const s = pay((await payByCard(token)).id)
    await visitor.get(`/api/v1/orders/${token}/payment-status`)
    fake.charges.get(`ch_${s.payment_intent}`)!.refunded = true
    const out = await webhook({ id: 'evt_refund', type: 'charge.refunded', data: { object: { id: `ch_${s.payment_intent}`, payment_intent: s.payment_intent, refunded: true } } }, await secretOf())
    expect(out).toEqual(['processed'])
    expect((await db.select().from(orders).where(eq(orders.id, order.id)))[0]!.paymentStatus).toBe('refunded')
    const [ev] = await db.select().from(paymentWebhookEvents).where(eq(paymentWebhookEvents.outcome, 'refund: refunded'))
    expect(ev?.kind).toBe('refund')
  })

  test('dispute: flagged on the order, then won', async () => {
    const { token, order } = await newOrder()
    const s = pay((await payByCard(token)).id)
    await visitor.get(`/api/v1/orders/${token}/payment-status`)
    const chargeId = `ch_${s.payment_intent}`
    fake.charges.get(chargeId)!.disputed = true
    fake.disputes.set(chargeId, { status: 'needs_response' })
    const dispute = (id: string, status: string) => ({ id, type: status === 'won' ? 'charge.dispute.closed' : 'charge.dispute.created', data: { object: { id: 'dp_1', charge: chargeId, payment_intent: s.payment_intent, status } } })
    expect(await webhook(dispute('evt_dp_1', 'needs_response'), await secretOf())).toEqual(['processed'])
    const tx = async () => (await db.select().from(paymentTransactions).where(eq(paymentTransactions.orderId, order.id)))[0]!
    expect((await tx()).status).toBe('disputed')
    fake.disputes.set(chargeId, { status: 'won' })
    expect(await webhook(dispute('evt_dp_2', 'won'), await secretOf())).toEqual(['processed'])
    expect((await tx()).status).toBe('paid')
    const types = (await db.select().from(orderEvents).where(eq(orderEvents.orderId, order.id))).map((e) => e.type)
    expect(types).toContain('payment_disputed')
    expect(types).toContain('payment_dispute_won')
  })

  test('lost dispute: the order is refunded', async () => {
    const { token, order } = await newOrder()
    const s = pay((await payByCard(token)).id)
    await visitor.get(`/api/v1/orders/${token}/payment-status`)
    const chargeId = `ch_${s.payment_intent}`
    fake.charges.get(chargeId)!.disputed = true
    fake.disputes.set(chargeId, { status: 'lost' })
    expect(await webhook({ id: 'evt_dp_lost', type: 'charge.dispute.closed', data: { object: { id: 'dp_1', charge: chargeId, payment_intent: s.payment_intent, status: 'lost' } } }, await secretOf())).toEqual(['processed'])
    expect((await db.select().from(orders).where(eq(orders.id, order.id)))[0]!.paymentStatus).toBe('refunded')
  })

  test('event about a payment Zuri does not know: ignored', async () => {
    expect(await webhook({ id: 'evt_other', type: 'charge.refunded', data: { object: { id: 'ch_x', payment_intent: 'pi_unknown' } } }, await secretOf())).toEqual(['ignored'])
  })
})

describe('Stripe and plans', () => {
  test('plan without the card: offered no more, cannot be turned on, can still be turned off', async () => {
    const { token } = await newOrder()
    const flags = [PLANS.business.features, PLANS.pro.features]
    for (const f of flags) f.cardPayments = false
    try {
      expect((await listed()).locked).toBe('plan')
      expect((await visitor.get('/api/v1/stores/card-shop/payment-options')).body.card).toBeNull()
      expect((await visitor.get(`/api/v1/checkout/card-shop/${productId}`)).body.onlinePaymentEnabled).toBe(false)
      expect((await visitor.post(`/api/v1/orders/${token}/pay`, { method: 'card' })).body.code).toBe('method_unavailable')
      const on = await put({ mode: 'sandbox' })
      expect(on.status).toBe(402)
      expect(on.body.code).toBe('plan_feature')
      expect((await put({ enabled: false, mode: 'sandbox' })).status).toBe(200)
    } finally {
      for (const f of flags) f.cardPayments = true
    }
  })

  test('the card is part of Pro and Business only', () => {
    expect([PLANS.free, PLANS.starter, PLANS.pro, PLANS.business].map((p) => p.features.cardPayments)).toEqual([false, false, true, true])
  })

  test('removing the key removes the notifications from the seller account', async () => {
    const [id] = [...fake.endpoints.keys()]
    expect((await put({ enabled: false, mode: 'sandbox', sandbox: { secretKey: null } })).status).toBe(200)
    expect(fake.deleted).toContain(id!)
    expect(fake.endpoints.size).toBe(0)
    expect((await listed()).connection).toEqual({})
  })
})
