import { describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { orders, users } from '../src/db/schema'
import { parseSelarSale } from '../src/routes/integrations'
import { Client } from './helpers'

/** Ventes Selar reçues directement (webhook Selar, sans n8n ni Zapier). */
const owner = new Client()
const visitor = new Client()
let storeId = ''
let productId = ''
let hook = ''

describe('Selar', () => {
  test('lecture souple des champs, à n’importe quelle profondeur', () => {
    expect(parseSelarSale({ event: 'sale.successful', data: { buyer: { email: 'A@B.com', name: 'Awa' }, product: { product_url: 'https://selar.com/abc123' }, amount: '5,000.00', currency: 'ngn', reference: 'R1' } })).toMatchObject({
      status: 'paid',
      email: 'a@b.com',
      code: 'abc123',
      amount: 5000,
      currency: 'NGN',
      ref: 'R1',
    })
    expect(parseSelarSale({ status: 'refunded', metadata: { product_code: 'x' } }).status).toBe('refunded')
    expect(parseSelarSale({ event: 'cart.abandoned' }).status).toBe('abandoned')
  })

  test('mise en place : produit vendu sur Selar, adresse du webhook', async () => {
    await db.insert(users).values({ email: 'selar@test.dev', name: 'Selar', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'selar@test.dev', password: 'motdepasse-solide' })
    storeId = (await owner.post('/api/stores', { name: 'Selar Shop', slug: 'selar-shop', currency: 'XOF', kind: 'digital' })).body.id
    const p = await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Ebook', isActive: true, price: 5000, payment: { method: 'integration', integration: { platform: 'selar', url: 'https://selar.com/abc123' } } })
    expect(p.status).toBe(201)
    productId = p.body.id
    expect((await owner.get(`/api/stores/${storeId}/integrations`)).body.selarUrl).toBeNull()
    await owner.post(`/api/stores/${storeId}/integrations/secret`)
    const url = (await owner.get(`/api/stores/${storeId}/integrations`)).body.selarUrl as string
    hook = url.replace(/^https?:\/\/[^/]+/, '')
    expect(hook).toContain(`/api/v1/webhooks/selar/${storeId}/whsec_`)
  })

  test('mauvais secret refusé', async () => {
    expect((await visitor.post(`/api/v1/webhooks/selar/${storeId}/whsec_faux`, { status: 'paid' })).status).toBe(401)
  })

  test('client passé par Zuri puis Selar : sa commande en attente devient payée', async () => {
    const o = await visitor.post('/api/v1/orders', { storeSlug: 'selar-shop', productId, customerName: 'Awa', customerPhone: '+22990000001', customerEmail: 'awa@client.com' })
    expect(o.status).toBe(201)
    const r = await visitor.post(hook, { event: 'sale', buyer_email: 'Awa@client.com', product_code: 'abc123', total_amount: 5000, receipt_url: 'https://selar.com/r/1' })
    expect(r.status).toBe(200)
    const [row] = await db.select().from(orders).where(eq(orders.accessToken, o.body.order.token))
    expect(row).toMatchObject({ paymentStatus: 'paid', paymentProvider: 'selar', paymentRef: 'https://selar.com/r/1' })
    // Même vente renvoyée : rien de plus.
    await visitor.post(hook, { event: 'sale', buyer_email: 'awa@client.com', product_code: 'abc123', receipt_url: 'https://selar.com/r/1' })
    expect((await db.select().from(orders).where(eq(orders.storeId, storeId))).length).toBe(1)
    const last = (await owner.get(`/api/stores/${storeId}/integrations`)).body.selarLastEvent
    expect(last.result).toContain('déjà reçue')
  })

  test('vente faite directement sur Selar : nouvelle commande payée, puis remboursement', async () => {
    const r = await visitor.post(hook, { data: { buyer_email: 'koffi@client.com', buyer_full_name: 'Koffi', product_url: 'https://selar.com/abc123', amount: 5000, reference: 'R2' } })
    expect(r.body.result).toContain('Nouvelle commande')
    const [row] = await db.select().from(orders).where(eq(orders.paymentRef, 'R2'))
    expect(row).toMatchObject({ paymentStatus: 'paid', customerEmail: 'koffi@client.com', source: 'selar' })
    await visitor.post(hook, { status: 'refunded', reference: 'R2', product_code: 'abc123' })
    expect((await db.select().from(orders).where(eq(orders.paymentRef, 'R2')))[0]!.paymentStatus).toBe('refunded')
  })

  test('produit inconnu : rien créé, raison visible pour le vendeur', async () => {
    await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Autre', isActive: true, price: 3000, payment: { method: 'integration', integration: { platform: 'selar', url: 'https://selar.com/zzz999' } } })
    await visitor.post(hook, { buyer_email: 'x@client.com', product_code: 'inconnu', reference: 'R3' })
    expect((await owner.get(`/api/stores/${storeId}/integrations`)).body.selarLastEvent.result).toContain('introuvable')
    expect((await db.select().from(orders).where(eq(orders.paymentRef, 'R3'))).length).toBe(0)
  })
})
