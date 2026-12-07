import type { PaymentProvider } from '@zuri/shared'
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { and, eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { orderEvents, orders, paymentAccounts, paymentTransactions, paymentWebhookEvents } from '../src/db/schema'
import { enqueued } from '../src/jobs/queue'
import { expectedCharge, quoteCharge } from '../src/payments/charge'
import { PROVIDER_SPECS } from '../src/payments/registry'
import { mapLimit, reconcilePendingPayments, setClientFactory } from '../src/payments/service'
import type { PaymentProviderClient, PaymentRequest, StatusResult, WebhookEvent } from '../src/payments/types'
import { drainWebhookEvents, processWebhookEvent } from '../src/payments/webhooks'
import { Client, runWebhookJobs } from './helpers'

/** Fake provider driven by the test: last request seen, status to answer, optional refund/dispute webhooks. */
const state: { status: StatusResult; lastReq: PaymentRequest | null; checks: number } = { status: { status: 'pending' }, lastReq: null, checks: 0 }
function fake(name: PaymentProvider): PaymentProviderClient {
  return {
    name,
    async initiate(req) {
      state.lastReq = req
      return { status: 'redirect', ref: `${name}-${req.orderId}`, redirectUrl: `https://${name}.test/pay` }
    },
    async checkStatus() {
      state.checks++
      return state.status
    },
    webhookRef: (p: any) => p?.ref ?? null,
    parseWebhook: (p: any): WebhookEvent | null => (p?.ref ? { kind: p.type ?? 'payment', ref: p.ref } : null),
  }
}

const owner = new Client()
const visitor = new Client()
let storeId = ''
let productId = ''
let hookToken = ''
const originalFedapay = { ...PROVIDER_SPECS.fedapay }

async function newOrder() {
  const r = await visitor.post('/api/v1/orders', { storeSlug: 'found-shop', productId, customerName: 'Awa Diallo', customerPhone: '+22997000000', customerEmail: 'awa@test.dev' })
  expect(r.status).toBe(201)
  const token = r.body.order.token as string
  const [o] = await db.select().from(orders).where(eq(orders.accessToken, token))
  return { token, order: o! }
}

async function payMobile(token: string) {
  const r = await visitor.post(`/api/v1/orders/${token}/pay`, { country: 'BJ', network: 'mtn', phone: '97000000' })
  expect(r.status).toBe(200)
  return r
}

const hook = (body: unknown) => visitor.post(`/api/v1/webhooks/fedapay/${hookToken}`, body)
const orderOf = async (id: string) => (await db.select().from(orders).where(eq(orders.id, id)))[0]!
const txOf = async (orderId: string) => (await db.select().from(paymentTransactions).where(eq(paymentTransactions.orderId, orderId)))[0]!

beforeAll(async () => {
  setClientFactory((provider) => fake(provider))
  await owner.post('/api/auth/login', { email: 'owner@test.dev', password: 'motdepasse-solide' })
  if (!owner.cookie) await owner.post('/api/auth/register', { name: 'Owner', email: 'owner@test.dev', password: 'motdepasse-solide' })
  const s = await owner.post('/api/stores', { name: 'Found Shop', slug: 'found-shop', kind: 'digital' })
  storeId = s.body.id
  await owner.put(`/api/stores/${storeId}/payment-accounts/fedapay`, { enabled: true, mode: 'sandbox', sandbox: { apiKey: 'k' } })
  const prod = await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Guide', isActive: true, price: 6560, delivery: { type: 'external_url', url: 'https://x.test/guide' } })
  productId = prod.body.id
  const [acc] = await db.select().from(paymentAccounts).where(and(eq(paymentAccounts.provider, 'fedapay'), eq(paymentAccounts.storeId, storeId)))
  hookToken = acc!.webhookToken
})

beforeEach(() => {
  Object.assign(PROVIDER_SPECS.fedapay, originalFedapay)
  state.status = { status: 'pending' }
  state.lastReq = null
  state.checks = 0
  enqueued.length = 0
})

afterAll(() => Object.assign(PROVIDER_SPECS.fedapay, originalFedapay))

describe('webhook inbox', () => {
  test('the route stores the delivery and answers without processing it', async () => {
    const { token, order } = await newOrder()
    await payMobile(token)
    state.status = { status: 'paid', amount: 6560 }
    const r = await hook({ ref: `fedapay-${order.id}` })
    expect(r.status).toBe(200)
    // Not processed yet: only queued.
    expect(state.checks).toBe(0)
    expect((await orderOf(order.id)).paymentStatus).toBe('pending')
    expect(enqueued.filter((j) => j.name === 'payments.webhook')).toHaveLength(1)
    expect(await runWebhookJobs()).toEqual(['processed'])
    expect((await orderOf(order.id)).paymentStatus).toBe('paid')
    const [ev] = await db.select().from(paymentWebhookEvents).where(eq(paymentWebhookEvents.accountId, (await db.select().from(paymentAccounts).where(eq(paymentAccounts.webhookToken, hookToken)))[0]!.id))
    expect(ev!.kind).toBe('payment')
    expect(ev!.attempts).toBe(1)
    // Secrets of the request are not stored.
    expect(Object.keys(ev!.headers)).not.toContain('cookie')
  })

  test('the same delivery twice is processed once', async () => {
    const { token, order } = await newOrder()
    await payMobile(token)
    state.status = { status: 'paid', amount: 6560 }
    const body = { ref: `fedapay-${order.id}`, n: 1 }
    await hook(body)
    expect(await runWebhookJobs()).toEqual(['processed'])
    const checks = state.checks
    await hook(body)
    await hook(body)
    expect(await runWebhookJobs()).toEqual([])
    expect(state.checks).toBe(checks)
  })

  test('a delivery that ended pending is processed again when it comes back', async () => {
    const { token, order } = await newOrder()
    await payMobile(token)
    const body = { ref: `fedapay-${order.id}`, n: 2 }
    await hook(body)
    expect(await runWebhookJobs()).toEqual(['pending'])
    state.status = { status: 'paid', amount: 6560 }
    await hook(body)
    expect(await runWebhookJobs()).toEqual(['processed'])
    expect((await orderOf(order.id)).paymentStatus).toBe('paid')
  })

  test('unknown token, unreadable body, no reference: nothing paid', async () => {
    expect((await visitor.post('/api/v1/webhooks/fedapay/inconnu-0000000000000000', { ref: 'x' })).status).toBe(200)
    expect(await runWebhookJobs()).toEqual([])
    await hook({ nothing: true })
    expect(await runWebhookJobs()).toEqual(['ignored'])
  })

  test('the reconciliation drains events whose job was lost, and stale claims', async () => {
    const { token, order } = await newOrder()
    await payMobile(token)
    state.status = { status: 'paid', amount: 6560 }
    await hook({ ref: `fedapay-${order.id}`, lost: true })
    enqueued.length = 0 // queue down: the job never ran
    // Too recent: left to the job queue.
    expect(await drainWebhookEvents()).toBe(0)
    await db.update(paymentWebhookEvents).set({ receivedAt: new Date(Date.now() - 2 * 60_000) }).where(eq(paymentWebhookEvents.status, 'received'))
    expect(await drainWebhookEvents()).toBe(1)
    expect((await orderOf(order.id)).paymentStatus).toBe('paid')

    // A worker died while processing: released after 10 minutes, then processed.
    const second = await newOrder()
    await payMobile(second.token)
    await hook({ ref: `fedapay-${second.order.id}`, crash: true })
    const id = (enqueued.pop()!.data as { eventId: number }).eventId
    await db.update(paymentWebhookEvents).set({ status: 'processing', processedAt: new Date(Date.now() - 11 * 60_000) }).where(eq(paymentWebhookEvents.id, id))
    expect(await processWebhookEvent(id)).toBeNull() // claimed elsewhere: not processed twice
    expect(await drainWebhookEvents()).toBe(1)
    expect((await orderOf(second.order.id)).paymentStatus).toBe('paid')
  })

  test('old pending events expire, old processed ones are deleted', async () => {
    const { token, order } = await newOrder()
    await payMobile(token)
    await hook({ ref: `fedapay-${order.id}`, old: true })
    expect(await runWebhookJobs()).toEqual(['pending'])
    await db.update(paymentWebhookEvents).set({ receivedAt: new Date(Date.now() - 49 * 3600_000) }).where(eq(paymentWebhookEvents.status, 'pending'))
    await drainWebhookEvents()
    expect(await db.select().from(paymentWebhookEvents).where(eq(paymentWebhookEvents.status, 'pending'))).toHaveLength(0)
    const before = (await db.select().from(paymentWebhookEvents)).length
    await db.update(paymentWebhookEvents).set({ receivedAt: new Date(Date.now() - 31 * 86400_000) })
    await drainWebhookEvents()
    expect((await db.select().from(paymentWebhookEvents)).length).toBeLessThan(before)
  })
})

describe('charge currency', () => {
  test('quote: same currency untouched, otherwise converted at the frozen FCFA parity', async () => {
    expect(await quoteCharge(5000, 'XOF', { currencies: null })).toEqual({ amount: 5000, currency: 'XOF', fxRate: null })
    expect(await quoteCharge(5000, 'XOF', { currencies: ['XOF', 'EUR'] })).toEqual({ amount: 5000, currency: 'XOF', fxRate: null })
    const eur = await quoteCharge(6560, 'XOF', { currencies: ['EUR'] })
    expect(eur.currency).toBe('EUR')
    expect(eur.amount).toBe(10)
    expect(eur.fxRate).toBeCloseTo(1 / 655.957, 10)
    // Upsell after the payment started: the due amount follows the order total.
    expect(expectedCharge({ total: 13120, currency: 'XOF' }, { chargeCurrency: 'EUR', fxRate: eur.fxRate })).toEqual({ amount: 20, currency: 'EUR' })
    expect(expectedCharge({ total: 5000, currency: 'XOF' }, { chargeCurrency: null, fxRate: null })).toEqual({ amount: 5000, currency: 'XOF' })
  })

  test('a provider without the order currency is charged in its own, and the amount is checked in it', async () => {
    PROVIDER_SPECS.fedapay.currencies = ['EUR']
    const { token, order } = await newOrder()
    await payMobile(token)
    expect(state.lastReq).toMatchObject({ amount: 10, currency: 'EUR' })
    const tx = await txOf(order.id)
    expect(tx).toMatchObject({ amount: 6560, currency: 'XOF', chargeAmount: 10, chargeCurrency: 'EUR' })

    // 9 EUR paid for 10 due: not delivered.
    state.status = { status: 'paid', amount: 9, currency: 'EUR' }
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).not.toBe('paid')
    expect((await orderOf(order.id)).paymentStatus).toBe('pending')

    const again = await newOrder()
    await payMobile(again.token)
    state.status = { status: 'paid', amount: 10, currency: 'EUR' }
    expect((await visitor.get(`/api/v1/orders/${again.token}/payment-status`)).body.status).toBe('paid')
  })
})

describe('payment families', () => {
  test('card and wallet: no phone nor network, the family decides the provider', async () => {
    const { token } = await newOrder()
    const none = await visitor.post(`/api/v1/orders/${token}/pay`, { method: 'card' })
    expect(none.status).toBe(400)
    expect(none.body.code).toBe('method_unavailable')

    PROVIDER_SPECS.fedapay.family = 'card'
    PROVIDER_SPECS.fedapay.routed = false
    const { token: t2, order } = await newOrder()
    // A card provider is not offered on a Mobile Money network.
    expect((await visitor.post(`/api/v1/orders/${t2}/pay`, { country: 'BJ', network: 'mtn', phone: '97000000' })).body.code).toBe('network_unavailable')
    const r = await visitor.post(`/api/v1/orders/${t2}/pay`, { method: 'card', provider: 'fedapay' })
    expect(r.status).toBe(200)
    expect(r.body).toEqual({ status: 'redirect', redirectUrl: 'https://fedapay.test/pay' })
    const tx = await txOf(order.id)
    expect(tx).toMatchObject({ provider: 'fedapay', phone: null, network: null, status: 'redirect' })
    const [ev] = await db.select().from(orderEvents).where(and(eq(orderEvents.orderId, order.id), eq(orderEvents.type, 'payment_started')))
    expect(ev!.data).toMatchObject({ method: 'card' })
  })

  test('an unknown method is refused before reaching any provider', async () => {
    const bad = await visitor.post(`/api/v1/orders/${(await newOrder()).token}/pay`, { method: 'cash' })
    expect(bad.status).toBe(422)
    expect(state.lastReq).toBeNull()
  })
})

describe('refunds and disputes', () => {
  async function paidOrder() {
    const { token, order } = await newOrder()
    await payMobile(token)
    state.status = { status: 'paid', amount: 6560 }
    await hook({ ref: `fedapay-${order.id}`, paid: order.id })
    expect(await runWebhookJobs()).toEqual(['processed'])
    expect((await orderOf(order.id)).paymentStatus).toBe('paid')
    return order
  }

  test('a dispute is flagged, then a won dispute keeps the sale', async () => {
    const order = await paidOrder()
    // The webhook claims a dispute, the provider does not confirm it yet: nothing changes, checked again later.
    await hook({ ref: `fedapay-${order.id}`, type: 'dispute', n: 1 })
    expect(await runWebhookJobs()).toEqual(['pending'])
    expect((await txOf(order.id)).status).toBe('paid')

    state.status = { status: 'disputed' }
    await hook({ ref: `fedapay-${order.id}`, type: 'dispute', n: 2 })
    expect(await runWebhookJobs()).toEqual(['processed'])
    expect((await txOf(order.id)).status).toBe('disputed')
    expect((await orderOf(order.id)).paymentStatus).toBe('paid')
    const detail = await owner.get(`/api/stores/${storeId}/orders/${order.id}`)
    expect(detail.body.events.some((e: any) => e.type === 'payment_disputed')).toBe(true)

    state.status = { status: 'paid', amount: 6560 }
    await hook({ ref: `fedapay-${order.id}`, type: 'dispute', n: 3 })
    expect(await runWebhookJobs()).toEqual(['processed'])
    expect((await txOf(order.id)).status).toBe('paid')
    const after = await owner.get(`/api/stores/${storeId}/orders/${order.id}`)
    expect(after.body.events.some((e: any) => e.type === 'payment_dispute_won')).toBe(true)
  })

  test('a refund confirmed by the provider refunds the order, once', async () => {
    const order = await paidOrder()
    state.status = { status: 'refunded' }
    await hook({ ref: `fedapay-${order.id}`, type: 'refund' })
    expect(await runWebhookJobs()).toEqual(['processed'])
    expect((await txOf(order.id)).status).toBe('refunded')
    expect((await orderOf(order.id)).paymentStatus).toBe('refunded')
    await hook({ ref: `fedapay-${order.id}`, type: 'refund', again: true })
    expect(await runWebhookJobs()).toEqual(['pending'])
    const events = await db.select().from(orderEvents).where(and(eq(orderEvents.orderId, order.id), eq(orderEvents.type, 'payment_refunded')))
    expect(events).toHaveLength(1)
  })

  test('a "payment" webhook on a paid order does not query the provider again', async () => {
    const order = await paidOrder()
    const checks = state.checks
    await hook({ ref: `fedapay-${order.id}`, late: true })
    expect(await runWebhookJobs()).toEqual(['processed'])
    expect(state.checks).toBe(checks)
  })
})

describe('reconciliation at volume', () => {
  test('mapLimit: bounded concurrency, errors isolated, deadline respected', async () => {
    let running = 0
    let peak = 0
    const out = await mapLimit(Array.from({ length: 30 }, (_, i) => i), 4, async (i) => {
      running++
      peak = Math.max(peak, running)
      await Bun.sleep(2)
      running--
      if (i === 5) throw new Error('boom')
      return i
    })
    expect(peak).toBe(4)
    expect(out).toHaveLength(29)
    expect(await mapLimit([1, 2, 3], 2, async (i) => i, Date.now() - 1)).toEqual([])
  })

  test('many pending payments are all caught up in one run, oldest first', async () => {
    const made: string[] = []
    for (let i = 0; i < 12; i++) {
      const { token, order } = await newOrder()
      await payMobile(token)
      made.push(order.id)
    }
    for (const id of made) await db.update(paymentTransactions).set({ createdAt: new Date(Date.now() - 10 * 60_000) }).where(eq(paymentTransactions.orderId, id))
    state.status = { status: 'paid', amount: 6560 }
    const res = await reconcilePendingPayments()
    expect(res.paid).toBeGreaterThanOrEqual(12)
    expect(res.unfinished).toBe(0)
    for (const id of made) expect((await orderOf(id)).paymentStatus).toBe('paid')
  })
})
