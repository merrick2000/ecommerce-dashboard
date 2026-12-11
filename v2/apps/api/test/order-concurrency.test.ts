import { describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { productVariants, products, promoCodes, users } from '../src/db/schema'
import { Client } from './helpers'

/**
 * Many buyers ordering the same product at the same moment (big ad campaign, ticket sale):
 * never more sold than the stock, and products without stock tracking are not ordered one at a time.
 */
const owner = new Client()
const visitor = new Client()

describe('concurrent orders on one product', () => {
  test('no overselling, untracked products in parallel', async () => {
    await db.insert(users).values({ email: 'rush@test.dev', name: 'Rush', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'rush@test.dev', password: 'motdepasse-solide' })
    const s = (await owner.post('/api/stores', { name: 'Rush Shop', slug: 'rush-shop', currency: 'XOF' })).body.id
    const zone = (await owner.post(`/api/stores/${s}/zones`, { name: 'Cotonou', country: 'BJ', cities: [], fee: 1000, freeAbove: null, codAllowed: true, etaLabel: null, isActive: true, position: 0 })).body.id
    const base = { type: 'physical', isActive: true, price: 10000 }
    const free = (await owner.post(`/api/stores/${s}/products`, { ...base, name: 'Sans suivi de stock' })).body.id
    const tracked = (await owner.post(`/api/stores/${s}/products`, { ...base, name: 'Stock 25', trackInventory: true, stock: 25 })).body.id
    const withVariants = (await owner.post(`/api/stores/${s}/products`, { ...base, name: 'Tailles', trackInventory: true, stock: null })).body.id
    const [variant] = await db.insert(productVariants).values({ productId: withVariants, name: 'M', stock: 5, isActive: true }).returning()

    let n = 0
    const order = (productId: string, extra: Record<string, unknown> = {}) =>
      visitor.post('/api/v1/orders', { storeSlug: 'rush-shop', productId, customerName: 'Awa', customerPhone: `+229970${String(++n).padStart(5, '0')}`, city: 'Cotonou', deliveryZoneId: zone, ...extra })
    const burst = async (count: number, productId: string, extra?: Record<string, unknown>) => {
      const t = performance.now()
      const res = await Promise.all(Array.from({ length: count }, () => order(productId, extra)))
      return { ms: Math.round(performance.now() - t), ok: res.filter((r) => r.status === 201).length, codes: res.filter((r) => r.status !== 201).map((r) => r.body.code) }
    }

    const a = await burst(60, free)
    expect(a.ok).toBe(60)

    const b = await burst(40, tracked)
    expect(b.ok).toBe(25)
    expect(b.codes.every((c) => c === 'out_of_stock')).toBe(true)
    expect((await db.select().from(products).where(eq(products.id, tracked)))[0]!.stock).toBe(0)

    const c = await burst(12, withVariants, { variantId: variant!.id })
    expect(c.ok).toBe(5)
    expect((await db.select().from(productVariants).where(eq(productVariants.id, variant!.id)))[0]!.stock).toBe(0)

    // Promo code limited to 3 uses: never more, even when many buyers use it at the same moment.
    await owner.post(`/api/stores/${s}/promo-codes`, { code: 'RUSH3', type: 'percentage', value: 10, maxUses: 3 })
    const d = await burst(10, free, { promoCode: 'RUSH3' })
    const used = (await db.select().from(promoCodes).where(eq(promoCodes.code, 'RUSH3')))[0]!.usedCount
    expect(used).toBe(3)
    expect(d.ok).toBeGreaterThanOrEqual(3)

    if (process.env.ORDER_BENCH) console.log(`[bench] 60 orders, untracked: ${a.ms} ms; 40 orders, stock 25: ${b.ms} ms; 12 orders, variant stock 5: ${c.ms} ms`)
  }, 60_000)
})
