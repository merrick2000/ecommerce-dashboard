import { describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { orderItems, orders, products, users } from '../src/db/schema'
import { Client } from './helpers'

/** Out of stock: blocked by default (order and cart); reservations only when the seller allows them. */
const owner = new Client()
const visitor = new Client()

describe('out of stock and reservations', () => {
  test('blocked by default, reservation when allowed, stock untouched, cart closed', async () => {
    await db.insert(users).values({ email: 'rupture@test.dev', name: 'Rupture', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }), features: { cart: true } }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'rupture@test.dev', password: 'motdepasse-solide' })
    const s = (await owner.post('/api/stores', { name: 'Rupture Shop', slug: 'rupture-shop', currency: 'XOF' })).body.id
    const zone = (await owner.post(`/api/stores/${s}/zones`, { name: 'Cotonou', country: 'BJ', cities: [], fee: 1000, freeAbove: null, codAllowed: true, etaLabel: null, isActive: true, position: 0 })).body.id
    await owner.put(`/api/stores/${s}/checkout-settings`, { cart: { enabled: true } })
    const base = { type: 'physical', isActive: true, price: 10000, trackInventory: true, stock: 0 }
    const blocked = (await owner.post(`/api/stores/${s}/products`, { ...base, name: 'Perruque épuisée' })).body.id
    const reservable = (await owner.post(`/api/stores/${s}/products`, { ...base, name: 'Perruque réservable', allowBackorder: true })).body.id
    const other = (await owner.post(`/api/stores/${s}/products`, { ...base, name: 'Bonnet', stock: 5 })).body.id
    const order = (productId: string, extra: Record<string, unknown> = {}) =>
      visitor.post('/api/v1/orders', { storeSlug: 'rupture-shop', productId, customerName: 'Awa', customerPhone: '+22997000031', city: 'Cotonou', deliveryZoneId: zone, ...extra })

    // Catalog: no "add to cart" for sold-out products; the reservable one says so.
    const cat = (await visitor.get('/api/v1/stores/rupture-shop')).body.products as { id: string; inStock: boolean; backorder: boolean }[]
    expect(cat.find((p) => p.id === blocked)).toMatchObject({ inStock: false, backorder: false })
    expect(cat.find((p) => p.id === reservable)).toMatchObject({ inStock: false, backorder: true })
    expect(cat.find((p) => p.id === other)).toMatchObject({ inStock: true, backorder: false })

    // Cart: sold-out lines cannot be bought.
    const lines = (await visitor.post('/api/v1/cart/lines', { storeSlug: 'rupture-shop', items: [{ productId: blocked }, { productId: reservable }, { productId: other }] })).body
    expect(lines.map((l: { available: boolean; outOfStock?: boolean }) => [l.available, l.outOfStock])).toEqual([[false, true], [false, true], [true, false]])

    // Default: refused.
    expect((await order(blocked)).body.code).toBe('out_of_stock')
    expect((await visitor.get(`/api/v1/checkout/rupture-shop/${blocked}`)).body.product.allowBackorder).toBe(false)

    // Allowed: reservation, alone, stock left at 0.
    expect((await visitor.get(`/api/v1/checkout/rupture-shop/${reservable}`)).body.product.allowBackorder).toBe(true)
    expect((await order(reservable, { extraItems: [{ productId: other }] })).body.code).toBe('backorder_alone')
    const r = await order(reservable)
    expect(r.status).toBe(201)
    expect(r.body.order.backorder).toBe(true)
    const [o] = await db.select().from(orders).where(eq(orders.accessToken, r.body.order.token))
    expect(o!.metadata).toMatchObject({ backorder: true })
    const [item] = await db.select().from(orderItems).where(eq(orderItems.orderId, o!.id))
    expect(item!.backorder).toBe(true)
    const stockOf = async (id: string) => (await db.select().from(products).where(eq(products.id, id)))[0]!.stock
    expect(await stockOf(reservable)).toBe(0)

    // Cancelling a reservation gives nothing back (nothing was taken).
    expect((await owner.post(`/api/stores/${s}/orders/${o!.id}/status`, { fulfillmentStatus: 'cancelled' })).status).toBe(200)
    expect(await stockOf(reservable)).toBe(0)

    // In stock: a normal order, stock goes down.
    const normal = await order(other)
    expect(normal.body.order.backorder).toBe(false)
    expect(await stockOf(other)).toBe(4)
  })
})
