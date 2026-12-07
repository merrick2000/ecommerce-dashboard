import { describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { orders, users } from '../src/db/schema'
import { Client } from './helpers'

/** Manual payment: the seller's instructions per country, shown after ordering until marked paid. */
const owner = new Client()
const visitor = new Client()

describe('manual payment', () => {
  test('settings, checkout, order with methods of the phone country, marked paid', async () => {
    await db.insert(users).values({ email: 'manuel@test.dev', name: 'Manuel', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'manuel@test.dev', password: 'motdepasse-solide' })
    const s = (await owner.post('/api/stores', { name: 'Manuel Shop', slug: 'manuel-shop', currency: 'XOF' })).body.id
    const zone = (await owner.post(`/api/stores/${s}/zones`, { name: 'Niamey', country: 'NE', cities: [], fee: 0, freeAbove: null, codAllowed: true, etaLabel: null, isActive: true, position: 0 })).body.id
    const product = (await owner.post(`/api/stores/${s}/products`, { type: 'physical', name: 'Pagne', isActive: true, price: 10000, payment: { method: 'manual', integration: null } })).body.id
    const order = () => visitor.post('/api/v1/orders', { storeSlug: 'manuel-shop', productId: product, customerName: 'Aïcha', customerPhone: '+22790000001', city: 'Niamey', deliveryZoneId: zone })

    // No method yet: the order is refused with a clear message.
    expect((await owner.get(`/api/stores/${s}/manual-payment`)).body).toEqual({ methods: [] })
    expect((await order()).body.code).toBe('manual_not_configured')

    // Settings: validated, saved.
    expect((await owner.put(`/api/stores/${s}/manual-payment`, { methods: [{ id: 'a', name: '', details: 'x', countries: [] }] })).status).toBe(422)
    const methods = [
      { id: 'nita', name: 'Nita', details: 'Envoyez au +227 90 00 00 00', countries: ['NE'] },
      { id: 'wave', name: 'Wave', details: 'Wave au +221 77 000 00 00', countries: ['SN', 'CI'] },
      { id: 'paypal', name: 'PayPal', details: 'paypal.me/boutique', countries: [] },
    ]
    const put = await owner.put(`/api/stores/${s}/manual-payment`, { methods })
    expect(put.status).toBe(200)
    expect(put.body.methods).toHaveLength(3)

    // Checkout page carries every method (the form filters by phone country).
    const co = (await visitor.get(`/api/v1/checkout/manuel-shop/${product}`)).body
    expect(co.product.payment.method).toBe('manual')
    expect(co.product.manualPayment.methods.map((m: { name: string }) => m.name)).toEqual(['Nita', 'Wave', 'PayPal'])

    // Order: pending, manual; the order page shows the methods of Niger then the ones for everyone.
    const r = await order()
    expect(r.status).toBe(201)
    expect(r.body.order).toMatchObject({ paymentMethod: 'manual', paymentStatus: 'pending' })
    const view = (await visitor.get(`/api/v1/orders/${r.body.order.token}`)).body
    expect(view.manualMethods.map((m: { name: string }) => m.name)).toEqual(['Nita', 'PayPal'])

    // No online payment on a manual order.
    expect((await visitor.post(`/api/v1/orders/${r.body.order.token}/pay`, { country: 'NE', network: 'web' })).status).toBeGreaterThanOrEqual(400)

    // Seller marks it paid: instructions disappear.
    const [o] = await db.select().from(orders).where(eq(orders.accessToken, r.body.order.token))
    expect((await owner.post(`/api/stores/${s}/orders/${o!.id}/payment`, { paymentStatus: 'paid' })).status).toBe(200)
    expect((await visitor.get(`/api/v1/orders/${r.body.order.token}`)).body.manualMethods).toBeNull()
  })
})
