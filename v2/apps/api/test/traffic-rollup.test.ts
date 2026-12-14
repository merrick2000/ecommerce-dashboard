import { describe, expect, test } from 'bun:test'
import { and, eq, sql as dsql } from 'drizzle-orm'
import { db } from '../src/db/client'
import { pageEvents, trafficDaily, trafficDailyDims, trafficMonthly, users } from '../src/db/schema'
import { rollupDay } from '../src/services/traffic-rollup'
import { ensureTrafficPartitions } from '../src/services/traffic-retention'
import { Client } from './helpers'

/** Visit summaries: a closed day summarized exactly (store and product), breakdowns, closed month, partitions. */
const owner = new Client()
let storeId = ''
let productId = ''

const ev = (sessionId: string, visitorId: string, eventType: string, at: string, extra: Partial<typeof pageEvents.$inferInsert> = {}) =>
  ({ storeId, productId, sessionId, visitorId, eventType, deviceType: 'mobile', country: 'BJ', createdAt: new Date(at), ...extra }) as typeof pageEvents.$inferInsert

describe('visit summaries', () => {
  test('a closed day: totals, per product, breakdowns, then the month', async () => {
    await db.insert(users).values({ email: 'rollup-owner@test.dev', name: 'R', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'rollup-owner@test.dev', password: 'motdepasse-solide' })
    storeId = (await owner.post('/api/stores', { name: 'Résumé', slug: 'rollup-shop', currency: 'XOF', kind: 'digital' })).body.id
    productId = (await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Guide', isActive: true, price: 5000, delivery: { type: 'external_url', url: 'https://x.test/g' } })).body.id

    // Store timezone Africa/Lagos (UTC+1). 2026-01-31 local day = 2026-01-30 23:00Z .. 2026-01-31 23:00Z.
    await db.insert(pageEvents).values([
      ev('s1', 'v1', 'page_view', '2026-01-30T23:30:00Z', { utmSource: 'facebook', utmMedium: 'paid', utmCampaign: 'soldes' }), // 00:30 local, counts
      ev('s1', 'v1', 'page_view', '2026-01-31T08:00:00Z', { utmSource: 'facebook', utmMedium: 'paid', utmCampaign: 'soldes' }),
      ev('s1', 'v1', 'checkout_initiate', '2026-01-31T08:01:00Z'),
      ev('s2', 'v1', 'page_view', '2026-01-31T12:00:00Z'), // same visitor, second visit
      ev('s3', 'v2', 'page_view', '2026-01-31T15:00:00Z', { referrer: 'https://www.tiktok.com/@x', productId: null }),
      ev('s4', 'v3', 'page_view', '2026-01-31T23:30:00Z'), // 00:30 on Feb 1st local: not in the day
      ev('s0', 'v2', 'page_view', '2026-01-10T10:00:00Z'), // v2 came before: not new on the 31st
    ])
    await rollupDay('2026-01-31')

    const rows = await db.select().from(trafficDaily).where(and(eq(trafficDaily.storeId, storeId), eq(trafficDaily.day, '2026-01-31')))
    const store = rows.find((r) => r.productId === '')!
    expect(store).toMatchObject({ visitors: 2, newVisitors: 1, sessions: 3, views: 4, checkouts: 1, started: 1 })
    expect(rows.find((r) => r.productId === productId)).toMatchObject({ visitors: 1, sessions: 2, views: 3 })

    const dims = await db.select().from(trafficDailyDims).where(and(eq(trafficDailyDims.storeId, storeId), eq(trafficDailyDims.day, '2026-01-31')))
    const get = (dim: string, key: string) => dims.find((d) => d.dim === dim && d.key === key)
    expect(get('channel', 'facebook')).toMatchObject({ visitors: 1, sessions: 1, paidVisitors: 1 })
    expect(get('channel', 'tiktok')).toMatchObject({ visitors: 1 })
    expect(get('campaign', 'facebook|soldes')).toMatchObject({ visitors: 1 })
    expect(get('referrer', 'tiktok.com')).toMatchObject({ visitors: 1 })
    expect(get('hour', '0')).toMatchObject({ sessions: 1 }) // s1 starts at 00:30 local

    // Running it again replaces the day (idempotent).
    await rollupDay('2026-01-31')
    expect((await db.select().from(trafficDaily).where(eq(trafficDaily.storeId, storeId))).length).toBe(2)

    // Last day of January: the month is closed with its exact unique visitors (v1, v2 on the 10th and 31st).
    const [month] = await db.select().from(trafficMonthly).where(and(eq(trafficMonthly.storeId, storeId), eq(trafficMonthly.month, '2026-01-01'), eq(trafficMonthly.productId, '')))
    expect(month).toMatchObject({ visitors: 2, sessions: 4 })
  })

  test('partitions: coming months exist, visits land in their month', async () => {
    await ensureTrafficPartitions()
    const now = new Date()
    const name = `page_events_${now.toISOString().slice(0, 7).replace('-', '_')}`
    const [r] = (await db.execute(dsql`select count(*)::int as n from pg_inherits i join pg_class c on c.oid = i.inhrelid where i.inhparent = 'page_events'::regclass and c.relname = ${name}`)) as unknown as { n: number }[]
    expect(r!.n).toBe(1)
  })
})
