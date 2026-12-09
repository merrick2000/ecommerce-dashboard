import { beforeAll, describe, expect, test } from 'bun:test'
import { db } from '../src/db/client'
import { billingPayments, sellerReviews, users } from '../src/db/schema'
import { Client } from './helpers'

/** Long lists come one page at a time, with totals computed over everything (not only the page). */
const owner = new Client()
const admin = new Client()
let storeId = ''
let ownerId = 0

const hash = () => Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' })

describe('pagination of long lists', () => {
  beforeAll(async () => {
    const [u] = await db.insert(users).values({ email: 'pages@test.dev', name: 'Pages Owner', passwordHash: await hash() }).returning()
    ownerId = u!.id
    await db.insert(users).values({ email: 'pages-admin@test.dev', name: 'Admin', isPlatformAdmin: true, passwordHash: await hash() })
    await owner.post('/api/auth/login', { email: 'pages@test.dev', password: 'motdepasse-solide' })
    await admin.post('/api/auth/login', { email: 'pages-admin@test.dev', password: 'motdepasse-solide' })
    storeId = (await owner.post('/api/stores', { name: 'Pages Shop', slug: 'pages-shop', kind: 'digital' })).body.id
    for (const name of ['Ebook A', 'Ebook B', 'Formation C', 'Ebook D']) {
      const r = await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name, isActive: true, price: 5000, delivery: { type: 'external_url', url: 'https://x.test/f' } })
      expect(r.status).toBe(201)
    }
  })

  test('products: a page with its total and a server-side search; the full list stays for pickers', async () => {
    const p1 = (await owner.get(`/api/stores/${storeId}/products?page=1&pageSize=3`)).body
    expect(p1).toMatchObject({ total: 4, page: 1, pageSize: 3 })
    expect(p1.data.map((p: any) => p.name)).toEqual(['Ebook D', 'Formation C', 'Ebook B'])
    const p2 = (await owner.get(`/api/stores/${storeId}/products?page=2&pageSize=3`)).body
    expect(p2.data.map((p: any) => p.name)).toEqual(['Ebook A'])
    const found = (await owner.get(`/api/stores/${storeId}/products?page=1&q=ebook`)).body
    expect(found.total).toBe(3)
    // A % in the search is a plain character, not a wildcard.
    expect((await owner.get(`/api/stores/${storeId}/products?page=1&q=%25`)).body.total).toBe(0)
    const all = (await owner.get(`/api/stores/${storeId}/products`)).body
    expect(Array.isArray(all)).toBe(true)
    expect(all).toHaveLength(4)
  })

  test('expenses: one page of rows, totals and categories over the whole period', async () => {
    const today = new Date().toISOString().slice(0, 10)
    for (const [category, amount] of [['ads', 1000], ['ads', 2000], ['delivery', 500]] as const) {
      expect((await owner.post(`/api/stores/${storeId}/expenses`, { spentOn: today, category, amount })).status).toBe(201)
    }
    const r = (await owner.get(`/api/stores/${storeId}/expenses?pageSize=2&page=1`)).body
    expect(r.data).toHaveLength(2)
    expect(r).toMatchObject({ total: 3500, count: 3, page: 1, pageSize: 2 })
    expect(r.byCategory).toEqual([expect.objectContaining({ category: 'ads', amount: 3000 }), expect.objectContaining({ category: 'delivery', amount: 500 })])
    expect((await owner.get(`/api/stores/${storeId}/expenses?pageSize=2&page=2`)).body.data).toHaveLength(1)
  })

  test('super admin: subscription payments and reviews one page at a time', async () => {
    for (let i = 0; i < 3; i++) await db.insert(billingPayments).values({ userId: ownerId, plan: 'pro', months: 1, amount: 9900, currency: 'XOF', provider: 'orchestrator', status: i === 0 ? 'paid' : 'failed' })
    const pay = (await admin.get('/api/admin/billing-payments?pageSize=2')).body
    expect(pay).toMatchObject({ total: 3, page: 1, pageSize: 2 })
    expect(pay.data).toHaveLength(2)
    expect((await admin.get('/api/admin/billing-payments?status=paid')).body.total).toBe(1)
    expect((await admin.get('/api/admin/billing-payments?q=pages@test')).body.total).toBe(3)
    expect((await admin.get('/api/admin/subscriptions')).body.payments).toBeUndefined()

    await db.insert(sellerReviews).values({ userId: ownerId, score: 9, comment: 'Top', status: 'pending' })
    const rv = (await admin.get('/api/admin/reviews?pageSize=1')).body
    expect(rv).toMatchObject({ total: 1, page: 1, pageSize: 1, pending: 1 })
    expect(rv.data).toHaveLength(1)
  })

  test('referrals: the signed count is the real total, the list is paged', async () => {
    for (let i = 0; i < 3; i++) await db.insert(users).values({ email: `filleul${i}@test.dev`, name: `Filleul ${i}`, referredBy: ownerId, passwordHash: 'x' })
    const r = (await owner.get('/api/referrals')).body
    expect(r.stats.signed).toBe(3)
    expect(r).toMatchObject({ page: 1, pageSize: 50 })
    expect(r.referrals).toHaveLength(3)
  })
})
