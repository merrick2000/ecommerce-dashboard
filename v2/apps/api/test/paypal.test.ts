import { PLANS } from '@zuri/shared'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { and, eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { orderEvents, orders, paymentAccounts, paymentTransactions } from '../src/db/schema'
import { decryptJson } from '../src/lib/crypto'
import { clearPaypalTokens, PAYPAL_EVENTS, paypalValue } from '../src/payments/providers/paypal'
import { Client, runWebhookJobs } from './helpers'

/**
 * Fake PayPal REST API (sandbox and live hosts), answering like the real one for the calls Zuri makes. Orders,
 * captures and disputes are kept in memory and changed by the tests (customer approves, seller refunds...).
 */
type Order = { id: string; status: string; value: string; currency: string; capture: { id: string; status: string } | null; body: any }
const fake = {
  orders: new Map<string, Order>(),
  webhooks: new Map<string, { url: string; events: string[]; host: string }>(),
  disputes: new Map<string, { dispute_id: string; status: string; outcome?: string }>(),
  deleted: [] as string[],
  calls: [] as string[],
  tokens: 0,
  captures: 0,
  seq: 0,
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const realFetch = globalThis.fetch

const representation = (o: Order) => ({
  id: o.id,
  status: o.status,
  purchase_units: [{ reference_id: o.body.purchase_units[0].reference_id, payments: o.capture ? { captures: [{ id: o.capture.id, status: o.capture.status, amount: { currency_code: o.currency, value: o.value } }] } : undefined }],
})

function paypalApi(url: URL, init: RequestInit): Response {
  const sandbox = url.hostname === 'api-m.sandbox.paypal.com'
  const headers = (init.headers ?? {}) as Record<string, string>
  const method = init.method ?? 'GET'
  const path = url.pathname
  fake.calls.push(`${method} ${path}`)
  if (path === '/v1/oauth2/token') {
    const [id] = Buffer.from(String(headers.Authorization).replace('Basic ', ''), 'base64').toString().split(':')
    if (!id?.startsWith(sandbox ? 'sb_ok' : 'live_ok')) return json({ error: 'invalid_client', error_description: 'Client Authentication failed' }, 401)
    fake.tokens++
    return json({ access_token: `A21.${sandbox ? 'sb' : 'live'}`, expires_in: 32400 })
  }
  if (!String(headers.Authorization).startsWith('Bearer A21.')) return json({ name: 'AUTHENTICATION_FAILURE' }, 401)
  const body = typeof init.body === 'string' && init.body ? JSON.parse(init.body) : null
  if (path === '/v1/notifications/webhooks' && method === 'GET') return json({ webhooks: [...fake.webhooks].map(([id, w]) => ({ id, url: w.url })) })
  if (path === '/v1/notifications/webhooks' && method === 'POST') {
    const id = `WH-${++fake.seq}`
    fake.webhooks.set(id, { url: body.url, events: body.event_types.map((e: any) => e.name), host: url.hostname })
    return json({ id }, 201)
  }
  if (path.startsWith('/v1/notifications/webhooks/') && method === 'DELETE') {
    const id = path.split('/').pop()!
    fake.deleted.push(id)
    return fake.webhooks.delete(id) ? new Response(null, { status: 204 }) : json({ name: 'RESOURCE_NOT_FOUND' }, 404)
  }
  if (path === '/v1/notifications/verify-webhook-signature') return json({ verification_status: body.transmission_sig === 'good-sig' && fake.webhooks.has(body.webhook_id) ? 'SUCCESS' : 'FAILURE' })
  if (path === '/v2/checkout/orders' && method === 'POST') {
    const id = `PO${++fake.seq}`
    const amount = body.purchase_units[0].amount
    fake.orders.set(id, { id, status: 'PAYER_ACTION_REQUIRED', value: amount.value, currency: amount.currency_code, capture: null, body })
    return json({ id, status: 'PAYER_ACTION_REQUIRED', links: [{ rel: 'self', href: `https://${url.hostname}/v2/checkout/orders/${id}` }, { rel: 'payer-action', href: `https://www.sandbox.paypal.com/checkoutnow?token=${id}` }] })
  }
  const m = path.match(/^\/v2\/checkout\/orders\/([^/]+)(\/capture)?$/)
  if (m) {
    const o = fake.orders.get(m[1]!)
    if (!o) return json({ name: 'RESOURCE_NOT_FOUND', details: [{ issue: 'INVALID_RESOURCE_ID' }] }, 404)
    if (m[2]) {
      if (o.status === 'COMPLETED') return json({ name: 'UNPROCESSABLE_ENTITY', details: [{ issue: 'ORDER_ALREADY_CAPTURED' }] }, 422)
      if (o.status !== 'APPROVED') return json({ name: 'UNPROCESSABLE_ENTITY', details: [{ issue: 'ORDER_NOT_APPROVED' }] }, 422)
      fake.captures++
      o.status = 'COMPLETED'
      o.capture = { id: `CAP-${o.id}`, status: 'COMPLETED' }
    }
    return json(representation(o))
  }
  const c = path.match(/^\/v2\/payments\/captures\/CAP-(.+)$/)
  if (c) return fake.orders.has(c[1]!) ? json({ id: `CAP-${c[1]}`, supplementary_data: { related_ids: { order_id: c[1] } } }) : json({ name: 'RESOURCE_NOT_FOUND' }, 404)
  if (path === '/v1/customer/disputes') {
    const d = fake.disputes.get(url.searchParams.get('disputed_transaction_id')!)
    return json({ items: d ? [{ dispute_id: d.dispute_id, status: d.status }] : [] })
  }
  if (path.startsWith('/v1/customer/disputes/')) {
    const d = [...fake.disputes.values()].find((x) => x.dispute_id === path.split('/').pop())
    return d ? json({ dispute_id: d.dispute_id, status: d.status, dispute_outcome: d.outcome ? { outcome_code: d.outcome } : undefined }) : json({}, 404)
  }
  return json({ name: 'UNEXPECTED', message: `${method} ${path}` }, 400)
}

const owner = new Client()
const visitor = new Client()
let storeId = ''
let productId = ''

const put = (body: Record<string, unknown>) => owner.put(`/api/stores/${storeId}/payment-accounts/paypal`, { enabled: true, mode: 'sandbox', ...body })
const paypalRow = async () => (await db.select().from(paymentAccounts).where(and(eq(paymentAccounts.storeId, storeId), eq(paymentAccounts.provider, 'paypal'))))[0]!
const listed = async () => (await owner.get(`/api/stores/${storeId}/payment-accounts`)).body.find((a: any) => a.provider === 'paypal')
const orderOf = async (id: string) => (await db.select().from(orders).where(eq(orders.id, id)))[0]!
const txOf = async (orderId: string) => (await db.select().from(paymentTransactions).where(eq(paymentTransactions.orderId, orderId)))[0]!

async function newOrder() {
  const r = await visitor.post('/api/v1/orders', { storeSlug: 'paypal-shop', productId, customerName: 'Awa Diallo', customerPhone: '+33612345678', customerEmail: 'awa@test.dev' })
  expect(r.status).toBe(201)
  const token = r.body.order.token as string
  const [o] = await db.select().from(orders).where(eq(orders.accessToken, token))
  return { token, order: o! }
}

async function payWithPaypal(token: string) {
  const r = await visitor.post(`/api/v1/orders/${token}/pay`, { method: 'wallet', provider: 'paypal' })
  expect(r.status).toBe(200)
  expect(r.body.status).toBe('redirect')
  return fake.orders.get(new URL(r.body.redirectUrl).searchParams.get('token')!)!
}

/** The customer approves on PayPal, then Zuri sees the order (return page). */
async function approveAndReturn(token: string) {
  const o = await payWithPaypal(token)
  o.status = 'APPROVED'
  expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('paid')
  return o
}

async function webhook(event: unknown, sig = 'good-sig') {
  const row = await paypalRow()
  const { app } = await import('../src/app')
  const res = await app.request(`/api/v1/webhooks/paypal/${row.webhookToken}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'paypal-transmission-id': 't1', 'paypal-transmission-time': new Date().toISOString(), 'paypal-transmission-sig': sig, 'paypal-cert-url': 'https://api.paypal.com/cert', 'paypal-auth-algo': 'SHA256withRSA', 'cf-connecting-ip': '10.0.0.3' },
    body: JSON.stringify(event),
  })
  expect(res.status).toBe(200)
  return runWebhookJobs()
}

beforeAll(async () => {
  clearPaypalTokens()
  globalThis.fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url)
    if (url.hostname.endsWith('paypal.com')) return paypalApi(url, init)
    return realFetch(input, init)
  }) as typeof fetch
  await owner.post('/api/auth/login', { email: 'owner@test.dev', password: 'motdepasse-solide' })
  if (!owner.cookie) await owner.post('/api/auth/register', { name: 'Owner', email: 'owner@test.dev', password: 'motdepasse-solide' })
  storeId = (await owner.post('/api/stores', { name: 'PayPal Shop', slug: 'paypal-shop', kind: 'digital' })).body.id
  productId = (await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Formation Excel', isActive: true, price: 6560, delivery: { type: 'external_url', url: 'https://x.test/excel' } })).body.id
})

afterAll(() => {
  globalThis.fetch = realFetch
})

describe('PayPal client', () => {
  test('amounts as PayPal writes them', () => {
    expect(paypalValue(10, 'EUR')).toBe('10.00')
    expect(paypalValue(19.9, 'USD')).toBe('19.90')
    expect(paypalValue(1500.4, 'JPY')).toBe('1500')
  })
})

describe('PayPal settings', () => {
  test('wrong credentials refused, nothing saved', async () => {
    const r = await put({ sandbox: { clientId: 'nope', clientSecret: 'x' } })
    expect(r.status).toBe(422)
    expect(r.body.code).toBe('paypal_credentials_invalid')
    expect((await listed()).enabled).toBe(false)
  })

  test('live credentials pasted as test ones: told which mode they belong to', async () => {
    const r = await put({ sandbox: { clientId: 'live_ok_app', clientSecret: 'secret' } })
    expect(r.status).toBe(422)
    expect(r.body.code).toBe('paypal_wrong_mode')
  })

  test('turned on without credentials: refused', async () => {
    expect((await put({})).body.code).toBe('paypal_credentials_missing')
  })

  test('credentials checked, notifications set up by Zuri in the seller app', async () => {
    const r = await put({ sandbox: { clientId: 'sb_ok_app1', clientSecret: 'secret1' } })
    expect(r.status).toBe(200)
    const row = await paypalRow()
    const creds = decryptJson<Record<string, Record<string, string>>>(row.credentialsEnc, {})
    const [id, hook] = [...fake.webhooks][0]!
    expect(creds.sandbox).toEqual({ clientId: 'sb_ok_app1', clientSecret: 'secret1', webhookId: id })
    expect(hook!.host).toBe('api-m.sandbox.paypal.com')
    expect(hook!.url.endsWith(`/api/v1/webhooks/paypal/${row.webhookToken}`)).toBe(true)
    expect(hook!.events).toEqual([...PAYPAL_EVENTS])
    const a = await listed()
    expect(a.fields).toEqual(['clientId', 'clientSecret'])
    expect(a.connection.sandbox.webhook).toBe(true)
    expect(a.locked).toBeNull()
    expect(JSON.stringify(a)).not.toContain('secret1')
    expect(JSON.stringify(a)).not.toContain(id!)
  })

  test('saving again without new credentials does not call PayPal', async () => {
    const before = fake.calls.length
    expect((await put({})).status).toBe(200)
    expect(fake.calls.length).toBe(before)
  })

  test('secret renewed in the same app: the same webhook is kept', async () => {
    const [id] = [...fake.webhooks.keys()]
    expect((await put({ sandbox: { clientSecret: 'secret2' } })).status).toBe(200)
    expect([...fake.webhooks.keys()]).toEqual([id!])
    expect(fake.deleted).toEqual([])
  })
})

describe('PayPal checkout', () => {
  test('checkout offers PayPal (test mode) and the sales page takes online orders', async () => {
    const o = (await visitor.get('/api/v1/stores/paypal-shop/payment-options')).body
    expect(o.card).toBeNull()
    expect(o.paypal).toMatchObject({ provider: 'paypal', test: true })
    expect(o.paypal.currencies[0]).toBe('EUR')
    expect((await visitor.get(`/api/v1/checkout/paypal-shop/${productId}`)).body.onlinePaymentEnabled).toBe(true)
  })

  test('FCFA order charged in euros at the fixed parity, back to the order page', async () => {
    const { token, order } = await newOrder()
    const o = await payWithPaypal(token)
    expect(o.currency).toBe('EUR')
    expect(o.value).toBe('10.00')
    const ctx = o.body.payment_source.paypal.experience_context
    expect(ctx.return_url).toContain(`/order/${token}`)
    expect(ctx.cancel_url).toContain(`/order/${token}`)
    expect(o.body.purchase_units[0].custom_id).toBe(order.id)
    expect(o.body.purchase_units[0].description).toBe('Formation Excel')
    const tx = await txOf(order.id)
    expect(tx).toMatchObject({ provider: 'paypal', providerRef: o.id, status: 'redirect', phone: null, chargeCurrency: 'EUR' })
    expect(Number(tx.chargeAmount)).toBe(10)
    expect(Number(tx.fxRate)).toBeCloseTo(1 / 655.957, 10)
  })

  test('not approved yet: pending; approved: captured once, order paid', async () => {
    const { token, order } = await newOrder()
    const o = await payWithPaypal(token)
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('pending')
    const captures = fake.captures
    o.status = 'APPROVED'
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('paid')
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('paid')
    expect(fake.captures).toBe(captures + 1)
    expect((await orderOf(order.id)).paymentStatus).toBe('paid')
    const [ev] = await db.select().from(orderEvents).where(and(eq(orderEvents.orderId, order.id), eq(orderEvents.type, 'payment_started')))
    expect((ev!.data as { method: string }).method).toBe('wallet')
  })

  test('one OAuth token for many calls', () => {
    expect(fake.tokens).toBeLessThanOrEqual(4)
  })

  test('customer closed the page after approving: the webhook captures and confirms; a forged one is ignored', async () => {
    const { token, order } = await newOrder()
    const o = await payWithPaypal(token)
    o.status = 'APPROVED'
    const event = { id: 'WH-EVT-1', event_type: 'CHECKOUT.ORDER.APPROVED', resource: { id: o.id, status: 'APPROVED' } }
    expect(await webhook(event, 'forged')).toEqual(['ignored'])
    expect((await orderOf(order.id)).paymentStatus).toBe('pending')
    expect(await webhook({ ...event, id: 'WH-EVT-2' })).toEqual(['processed'])
    expect((await orderOf(order.id)).paymentStatus).toBe('paid')
  })

  test('order left unapproved until PayPal drops it: failed', async () => {
    const { token } = await newOrder()
    const o = await payWithPaypal(token)
    fake.orders.delete(o.id)
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('failed')
  })

  test('refund made in PayPal: the order is marked refunded', async () => {
    const { token, order } = await newOrder()
    const o = await approveAndReturn(token)
    o.capture!.status = 'REFUNDED'
    const out = await webhook({ id: 'WH-EVT-R', event_type: 'PAYMENT.CAPTURE.REFUNDED', resource: { id: 'REF-1', status: 'COMPLETED', links: [{ rel: 'self', href: 'https://api-m.sandbox.paypal.com/v2/payments/refunds/REF-1' }, { rel: 'up', href: `https://api-m.sandbox.paypal.com/v2/payments/captures/${o.capture!.id}` }] } })
    expect(out).toEqual(['processed'])
    expect((await orderOf(order.id)).paymentStatus).toBe('refunded')
  })

  test('dispute: flagged, then resolved for the seller', async () => {
    const { token, order } = await newOrder()
    const o = await approveAndReturn(token)
    const capture = o.capture!.id
    fake.disputes.set(capture, { dispute_id: 'PP-D-1', status: 'WAITING_FOR_SELLER_RESPONSE' })
    const dispute = (id: string, type: string) => ({ id, event_type: type, resource: { dispute_id: 'PP-D-1', disputed_transactions: [{ seller_transaction_id: capture }] } })
    expect(await webhook(dispute('WH-D-1', 'CUSTOMER.DISPUTE.CREATED'))).toEqual(['processed'])
    expect((await txOf(order.id)).status).toBe('disputed')
    fake.disputes.set(capture, { dispute_id: 'PP-D-1', status: 'RESOLVED', outcome: 'RESOLVED_SELLER_FAVOUR' })
    expect(await webhook(dispute('WH-D-2', 'CUSTOMER.DISPUTE.RESOLVED'))).toEqual(['processed'])
    expect((await txOf(order.id)).status).toBe('paid')
  })

  test('dispute lost: the order is refunded', async () => {
    const { token, order } = await newOrder()
    const o = await approveAndReturn(token)
    fake.disputes.set(o.capture!.id, { dispute_id: 'PP-D-2', status: 'RESOLVED', outcome: 'RESOLVED_BUYER_FAVOUR' })
    expect(await webhook({ id: 'WH-D-3', event_type: 'CUSTOMER.DISPUTE.RESOLVED', resource: { dispute_id: 'PP-D-2', disputed_transactions: [{ seller_transaction_id: o.capture!.id }] } })).toEqual(['processed'])
    expect((await orderOf(order.id)).paymentStatus).toBe('refunded')
  })
})

describe('PayPal and plans', () => {
  test('plan without card and PayPal: not offered, cannot be turned on, can be turned off', async () => {
    const { token } = await newOrder()
    const flags = [PLANS.business.features, PLANS.pro.features]
    for (const f of flags) f.cardPayments = false
    try {
      expect((await listed()).locked).toBe('plan')
      expect((await visitor.get('/api/v1/stores/paypal-shop/payment-options')).body.paypal).toBeNull()
      expect((await visitor.post(`/api/v1/orders/${token}/pay`, { method: 'wallet' })).body.code).toBe('method_unavailable')
      expect((await put({})).status).toBe(402)
      expect((await put({ enabled: false })).status).toBe(200)
    } finally {
      for (const f of flags) f.cardPayments = true
    }
  })

  test('removing the credentials removes the notifications', async () => {
    const [id] = [...fake.webhooks.keys()]
    expect((await put({ enabled: false, sandbox: { clientId: null, clientSecret: null } })).status).toBe(200)
    expect(fake.deleted).toContain(id!)
    expect(fake.webhooks.size).toBe(0)
    expect((await listed()).connection).toEqual({})
  })
})
