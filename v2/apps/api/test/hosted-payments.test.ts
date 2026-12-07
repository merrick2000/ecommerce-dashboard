import type { PaymentProvider } from '@zuri/shared'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createHmac, generateKeyPairSync, sign } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { orderEvents, orders, paymentAccounts, paymentTransactions, users } from '../src/db/schema'
import { Chariow } from '../src/payments/providers/chariow'
import { canonicalJson, Maketou, setSigningKey, signingKey } from '../src/payments/providers/maketou'
import { reconcilePendingPayments, setClientFactory } from '../src/payments/service'
import type { PaymentProviderClient, PaymentRequest, StatusResult } from '../src/payments/types'
import { Client, runWebhookJobs } from './helpers'

/**
 * Chariow et Maketou : formats réels de leurs documentations (Pulse successful.sale de Chariow, panier
 * Maketou), paiement validé en retard, signature des notifications.
 */
const realFetch = globalThis.fetch
let sent: { url: string; body: any }[] = []
function mockFetch(reply: (url: string, body: any) => unknown) {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    sent.push({ url, body })
    const r = reply(url, body) as { status?: number; json: unknown }
    return Response.json(r.json, { status: r.status ?? 200 })
  }) as typeof fetch
}
afterAll(() => {
  globalThis.fetch = realFetch
})

const req = (over: Partial<PaymentRequest> = {}): PaymentRequest => ({
  orderId: 'ord_1',
  orderNumber: 'Z-1',
  amount: 5000,
  currency: 'XOF',
  phone: '+22997000000',
  country: 'BJ',
  network: 'mtn',
  customerName: 'Awa',
  customerEmail: 'awa@test.dev',
  returnUrl: 'https://zurisell.store/s/order/t',
  webhookUrl: 'https://app.zurisell.store/api/v1/webhooks/maketou/tok',
  chariowProductId: 'prd_def456',
  maketouProductId: '7b63442b-200f-445c-89c6-cd4b3b001bf7',
  ...over,
})

describe('Chariow', () => {
  test('client avec un seul nom : le nom de famille reprend le prénom (champ obligatoire)', async () => {
    sent = []
    mockFetch(() => ({ json: { data: { step: 'payment', purchase: { id: 'sal_xyz789abc' }, payment: { checkout_url: 'https://chariow.test/pay' } } } }))
    const r = await new Chariow({ apiKey: 'k' }).initiate(req())
    expect(r).toEqual({ status: 'redirect', ref: 'sal_xyz789abc', redirectUrl: 'https://chariow.test/pay' })
    expect(sent[0]!.body).toMatchObject({ first_name: 'Awa', last_name: 'Awa', custom_metadata: { order_id: 'ord_1' } })
  })

  test('statut : montant payé renvoyé pour le contrôle', async () => {
    mockFetch(() => ({ json: { data: { id: 'sal_1', status: 'completed', amount: { value: 79.2, currency: 'USD' }, payment: { amount: { value: 5000, currency: 'XOF' } } } } }))
    expect(await new Chariow({ apiKey: 'k' }).checkStatus('sal_1')).toMatchObject({ status: 'paid', amount: 5000, currency: 'XOF' })
    mockFetch(() => ({ json: { data: { id: 'sal_1', status: 'abandoned' } } }))
    expect((await new Chariow({ apiKey: 'k' }).checkStatus('sal_1')).status).toBe('failed')
  })

  test('Pulse successful.sale : référence lue dans sale.id, signature HMAC du corps brut', async () => {
    const pulse = { event: 'successful.sale', sale: { id: 'sal_xyz789abc', status: 'completed', amount: { value: 99, currency: 'USD' }, custom_metadata: { order_id: 'ord_1' } }, product: { id: 'prd_def456' }, customer: { id: 'cus_abc123' } }
    const raw = JSON.stringify(pulse).replace(/\//g, '\\/')
    const c = new Chariow({ apiKey: 'k', webhookSecret: 'whsec_test123' })
    expect(c.webhookRef(pulse)).toBe('sal_xyz789abc')
    const sig = `sha256=${createHmac('sha256', 'whsec_test123').update(raw).digest('hex')}`
    expect(await c.verifyWebhook(raw, (n) => (n === 'x-chariow-signature' ? sig : undefined))).toBe(true)
    expect(await c.verifyWebhook(raw, () => 'sha256=00')).toBe(false)
    expect(await c.verifyWebhook(`${raw} `, (n) => (n === 'x-chariow-signature' ? sig : undefined))).toBe(false)
    // Sans secret enregistré : accepté (la vente est de toute façon revérifiée par l'API).
    expect(await new Chariow({ apiKey: 'k' }).verifyWebhook(raw, () => undefined)).toBe(true)
  })
})

describe('Maketou', () => {
  test('adresse de notification transmise, prix imposé seulement en Prix libre', async () => {
    sent = []
    mockFetch(() => ({ status: 201, json: { cart: { id: 'fd2d91d7-20d2-4b86-b067-d474fb0d1e60' }, redirectUrl: 'https://maketou.test/pay' } }))
    const m = new Maketou({ apiKey: 'k' })
    expect(await m.initiate(req())).toEqual({ status: 'redirect', ref: 'fd2d91d7-20d2-4b86-b067-d474fb0d1e60', redirectUrl: 'https://maketou.test/pay' })
    expect(sent[0]!.body.webhookUrl).toBe('https://app.zurisell.store/api/v1/webhooks/maketou/tok')
    expect(sent[0]!.body.customerPrice).toBeUndefined()
    expect(sent[0]!.body.lastName).toBe('Awa')
    await m.initiate(req({ maketouFreePrice: true }))
    expect(sent[1]!.body.customerPrice).toBe(5000)
    mockFetch(() => ({ status: 422, json: { code: 'CUSTOMER_PRICE_BELOW_MINIMUM' } }))
    expect(await m.initiate(req({ maketouFreePrice: true }))).toMatchObject({ status: 'failed', error: expect.stringContaining('prix minimum') })
  })

  test('notification signée en Ed25519 sur « t.JSON canonique »', async () => {
    const { publicKey, privateKey } = generateKeyPairSync('ed25519')
    const pem = publicKey.export({ type: 'spki', format: 'pem' }).toString()
    const prev = signingKey
    setSigningKey(async () => pem)
    try {
      const cart = { id: 'fd2d91d7-20d2-4b86-b067-d474fb0d1e60', createdAt: '2025-11-28T14:27:00.805Z', updatedAt: '2025-11-28T14:29:12.341Z', paymentId: '4d729bf5', status: 'completed', customerInfo: { lang: 'fr-FR', email: 'customer@example.com', phone: '+33612345678', lastName: 'Doe', firstName: 'John' }, meta: { order_id: 'ord_1' } }
      expect(canonicalJson({ b: 1, a: { d: [1, { z: 1, y: 2 }], c: 'x' } })).toBe('{"a":{"c":"x","d":[1,{"y":2,"z":1}]},"b":1}')
      const t = Math.floor(Date.now() / 1000)
      const v1 = sign(null, Buffer.from(`${t}.${canonicalJson(cart)}`), privateKey).toString('base64')
      const m = new Maketou({ apiKey: 'k' })
      const h = (sig: string) => (n: string) => (n === 'x-cart-signature' ? sig : undefined)
      expect(m.webhookRef(cart)).toBe(cart.id)
      expect(await m.verifyWebhook('', h(`t=${t},v1=${v1}`), cart)).toBe(true)
      expect(await m.verifyWebhook('', h(`t=${t},v1=${v1}`), { ...cart, status: 'payment_failed' })).toBe(false)
      expect(await m.verifyWebhook('', h(`t=${t - 600},v1=${v1}`), cart)).toBe(false)
      expect(await m.verifyWebhook('', () => undefined, cart)).toBe(false)
    } finally {
      setSigningKey(prev)
    }
  })
})

/** Plateforme simulée côté service : réponses pilotées par le test. */
let status: StatusResult = { status: 'pending' }
function fake(name: PaymentProvider): PaymentProviderClient {
  return {
    name,
    initiate: async (r) => ({ status: 'redirect', ref: `${name}-${r.orderId}`, redirectUrl: `https://${name}.test/pay` }),
    checkStatus: async () => status,
    webhookRef: (p: any) => p?.sale?.id ?? null,
  }
}

describe('paiement validé en retard (Chariow, Maketou)', () => {
  const owner = new Client()
  const visitor = new Client()
  let storeId = ''
  let productId = ''
  beforeAll(async () => {
    globalThis.fetch = realFetch
    setClientFactory((p) => fake(p))
    // Compte créé en base (l'inscription par l'API est limitée par adresse IP sur toute la suite).
    await db.insert(users).values({ email: 'hosted@test.dev', name: 'Hosted', features: { onlinePayments: true }, passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'hosted@test.dev', password: 'motdepasse-solide' })
    const s = await owner.post('/api/stores', { name: 'Hosted Shop', slug: 'hosted-shop', kind: 'digital' })
    expect(s.status).toBe(201)
    storeId = s.body.id
    const acc = await owner.put(`/api/stores/${storeId}/payment-accounts/chariow`, { enabled: true, mode: 'live', live: { apiKey: 'k' } })
    expect(acc.status).toBe(200)
    productId = (await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Formation', isActive: true, price: 5000, delivery: { type: 'external_url', url: 'https://x.test/f' }, payment: { method: 'integration', integration: { platform: 'chariow', productId: 'prd_def456' } } })).body.id
  })

  async function payOrder() {
    const o = await visitor.post('/api/v1/orders', { storeSlug: 'hosted-shop', productId, customerName: 'Awa', customerPhone: '+22997000000', customerEmail: 'awa@test.dev' })
    expect(o.status).toBe(201)
    const token = o.body.order.token as string
    const p = await visitor.post(`/api/v1/orders/${token}/pay`, { country: 'BJ', network: 'mtn', phone: '97000000' })
    expect(p.body.status).toBe('redirect')
    const [row] = await db.select().from(orders).where(eq(orders.accessToken, token))
    return { token, order: row! }
  }

  test('vente d’abord abandonnée puis payée : livrée par la réconciliation', async () => {
    const { token, order } = await payOrder()
    status = { status: 'failed' }
    expect((await visitor.get(`/api/v1/orders/${token}/payment-status`)).body.status).toBe('failed')
    const [tx] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.orderId, order.id))
    expect(tx!.status).toBe('failed')
    await db.update(paymentTransactions).set({ createdAt: new Date(Date.now() - 3600_000) }).where(eq(paymentTransactions.orderId, order.id))
    status = { status: 'paid', amount: 5000, currency: 'XOF' }
    await reconcilePendingPayments()
    const [after] = await db.select().from(orders).where(eq(orders.id, order.id))
    expect(after!.paymentStatus).toBe('paid')
  })

  test('au-delà de 48 heures, une vente échouée n’est plus revérifiée', async () => {
    const { order } = await payOrder()
    await db.update(paymentTransactions).set({ status: 'failed', createdAt: new Date(Date.now() - 49 * 3600_000) }).where(eq(paymentTransactions.orderId, order.id))
    status = { status: 'paid' }
    await reconcilePendingPayments()
    const [after] = await db.select().from(orders).where(eq(orders.id, order.id))
    expect(after!.paymentStatus).toBe('pending')
  })

  test('webhook Pulse : la vente est livrée, et un montant plus bas est signalé sans bloquer', async () => {
    const { order } = await payOrder()
    const [acc] = await db.select().from(paymentAccounts).where(and(eq(paymentAccounts.provider, 'chariow'), eq(paymentAccounts.storeId, storeId)))
    status = { status: 'paid', amount: 4000, currency: 'XOF' }
    const r = await visitor.post(`/api/v1/webhooks/chariow/${acc!.webhookToken}`, { event: 'successful.sale', sale: { id: `chariow-${order.id}`, status: 'completed' } })
    expect(r.status).toBe(200)
    expect(await runWebhookJobs()).toEqual(['processed'])
    const [after] = await db.select().from(orders).where(eq(orders.id, order.id))
    expect(after!.paymentStatus).toBe('paid')
    const events = await db.select().from(orderEvents).where(eq(orderEvents.orderId, order.id))
    expect(events.some((e) => e.type === 'payment_amount_mismatch')).toBe(true)
  })
})
