import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { and, eq } from 'drizzle-orm'
import { app } from '../src/app'
import { db } from '../src/db/client'
import { onboardingEmails, users } from '../src/db/schema'
import { setSetting } from '../src/services/platform'
import { closingLabel, joinUrl, openPixelUrl, runSiteBetaCampaign, siteBetaCampaignEmail } from '../src/services/site-beta-campaign'
import { Client } from './helpers'

const admin = new Client()
const seller = new Client()
const late = new Client()
const hash = () => Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' })
let sellerId = 0
let mailerId = 0
const features = async (id: number) => (await db.select({ f: users.features }).from(users).where(eq(users.id, id)))[0]!.f ?? {}
const rows = (id: number, kind: string) => db.select().from(onboardingEmails).where(and(eq(onboardingEmails.userId, id), eq(onboardingEmails.kind, kind)))

describe('store site beta opening campaign (24-hour sign-up window)', () => {
  beforeAll(async () => {
    await db.insert(users).values({ email: 'camp-admin@test.dev', name: 'Admin', isPlatformAdmin: true, passwordHash: await hash() }).onConflictDoNothing()
    sellerId = (await db.insert(users).values({ email: 'camp-seller@test.dev', name: 'Fatou Ndiaye', passwordHash: await hash() }).returning({ id: users.id }))[0]!.id
    mailerId = (await db.insert(users).values({ email: 'camp-mail@test.dev', name: 'Kwame Mensah', passwordHash: await hash() }).returning({ id: users.id }))[0]!.id
    await db.insert(users).values({ email: 'camp-late@test.dev', name: 'Late', passwordHash: await hash() })
    await admin.post('/api/auth/login', { email: 'camp-admin@test.dev', password: 'motdepasse-solide' })
    await seller.post('/api/auth/login', { email: 'camp-seller@test.dev', password: 'motdepasse-solide' })
    await late.post('/api/auth/login', { email: 'camp-late@test.dev', password: 'motdepasse-solide' })
  })
  afterAll(async () => {
    await setSetting('campaign.siteBeta', null)
  })

  test('before launch: nothing open, joining is refused', async () => {
    const s = await seller.get('/api/site-beta')
    expect(s.body).toMatchObject({ state: 'none', joined: false })
    expect((await seller.post('/api/site-beta/join')).status).toBe(410)
  })

  test('launch: window open for 24 hours, everyone without the beta receives it once', async () => {
    const r = await admin.post('/api/admin/campaigns/site-beta/send', { at: null })
    expect(r.status).toBe(200)
    const hours = (new Date(r.body.closesAt).getTime() - new Date(r.body.runAt).getTime()) / 3_600_000
    expect(hours).toBe(24)
    // Cannot open a second time.
    expect((await admin.post('/api/admin/campaigns/site-beta/send', { at: null })).status).toBe(409)
    const st = await admin.get('/api/admin/campaigns/site-beta')
    expect(st.body.window.state).toBe('open')
    const at = st.body.scheduled.at as string
    const run = await runSiteBetaCampaign(at)
    expect(run.sent).toBeGreaterThanOrEqual(3)
    expect((await rows(sellerId, 'site_beta_camp')).length).toBe(1)
    expect((await runSiteBetaCampaign(at)).sent).toBe(0)
  })

  test('joining from the dashboard opens access and sends the guide', async () => {
    const r = await seller.post('/api/site-beta/join')
    expect(r.status).toBe(200)
    expect(r.body.already).toBe(false)
    expect((await features(sellerId)).siteBuilder).toBe(true)
    expect((await rows(sellerId, 'site_beta')).length).toBe(1)
    expect((await seller.get('/api/site-beta')).body).toMatchObject({ state: 'open', joined: true })
    expect((await seller.post('/api/site-beta/join')).body.already).toBe(true)
  })

  test('joining from the email: confirmation page, then a form post (never on simple open)', async () => {
    const url = new URL(joinUrl(mailerId))
    const path = `${url.pathname}${url.search}`
    const page = await app.request(path)
    expect(page.status).toBe(200)
    expect(await page.text()).toContain('Confirmer mon inscription')
    expect((await features(mailerId)).siteBuilder).toBeUndefined()
    const post = await app.request(path, { method: 'POST' })
    expect(post.status).toBe(303)
    expect(post.headers.get('location')).toContain('/beta?joined=1')
    expect((await features(mailerId)).siteBuilder).toBe(true)
    // A forged token does nothing.
    const bad = await app.request(`/api/v1/site-beta/join?u=${mailerId}&t=forged`, { method: 'POST' })
    expect(bad.status).toBe(400)
  })

  test('funnel: opens, clicks and page views counted once per account, admins left out', async () => {
    const px = new URL(openPixelUrl(mailerId))
    const img = await app.request(`${px.pathname}${px.search}`)
    expect(img.headers.get('content-type')).toBe('image/gif')
    await app.request(`${px.pathname}${px.search}`)
    await app.request(`/api/v1/site-beta/o.gif?u=${sellerId}&t=forged`)
    await seller.post('/api/site-beta/view')
    await seller.post('/api/site-beta/view')
    await admin.post('/api/site-beta/view')
    const f = (await admin.get('/api/admin/campaigns/site-beta')).body.funnel
    expect(f.opened).toBe(1)
    expect(f.clicked).toBe(1)
    expect(f.viewed).toBe(1)
    expect(f.joined).toBe(2)
    expect(f.joinedByEmail).toBe(1)
    expect(f.joinedByDashboard).toBe(1)
  })

  test('closed: no more sign-ups, from anywhere', async () => {
    expect((await admin.post('/api/admin/campaigns/site-beta/close')).status).toBe(200)
    expect((await late.get('/api/site-beta')).body).toMatchObject({ state: 'closed', joined: false })
    expect((await late.post('/api/site-beta/join')).status).toBe(410)
    const st = await admin.get('/api/admin/campaigns/site-beta')
    expect(st.body.joined.map((j: { id: number }) => j.id).sort()).toEqual([sellerId, mailerId].sort())
  })

  test('email: illustrations, closing time in GMT, join link, no long dashes, both languages', () => {
    const closesAt = '2026-12-10T18:00:00.000Z'
    for (const lang of ['fr', 'en'] as const) {
      const m = siteBetaCampaignEmail({ lang, name: 'Fatou Ndiaye', closesAt, joinUrl: 'https://app.test/api/v1/site-beta/join?u=1&t=x', pageUrl: 'https://app.test/beta', assets: 'https://app.test/illustrations/site-beta', unsubscribe: 'https://app.test/u' })
      expect(m.html).toContain('https://app.test/illustrations/site-beta/hero.png')
      expect(m.html).toContain('site-beta/publish.png')
      expect(m.html).toContain('href="https://app.test/api/v1/site-beta/join?u=1&t=x"')
      expect(m.html).toContain('GMT')
      expect(m.html).toContain('site-beta/payments.png')
      expect(m.html).toContain(lang === 'fr' ? 'sans commission de Zuri' : 'no Zuri commission')
      expect(m.html + m.subject).not.toMatch(/[—–]/)
    }
    expect(closingLabel(closesAt, 'fr')).toBe('jeudi 10 décembre à 18 h 00 GMT')
  })
})

describe('store site beta: feedback from the editor', () => {
  test('lands in the admin messages, with the store name; needs a signed-in seller', async () => {
    const { Client } = await import('./helpers')
    const anon = new Client()
    expect((await anon.post('/api/site-beta/feedback', { message: 'Bonjour' })).status).toBe(401)
    const c = new Client()
    await db.insert(users).values({ email: 'beta-avis@test.dev', name: 'Avis', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await c.post('/api/auth/login', { email: 'beta-avis@test.dev', password: 'motdepasse-solide' })
    const storeId = (await c.post('/api/stores', { name: 'Avis Shop', slug: 'avis-shop', currency: 'XOF' })).body.id
    expect((await c.post('/api/site-beta/feedback', { message: 'Le diaporama est top', storeId, page: 'pages' })).status).toBe(200)
    const { contactMessages } = await import('../src/db/schema')
    const [m] = await db.select().from(contactMessages).where(eq(contactMessages.email, 'beta-avis@test.dev'))
    expect(m?.source).toBe('beta')
    expect(m?.page).toContain('Avis Shop')
    expect(m?.message).toBe('Le diaporama est top')
  })
})
