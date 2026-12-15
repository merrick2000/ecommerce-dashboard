import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { and, eq, inArray, sql as dsql } from 'drizzle-orm'
import { db } from '../src/db/client'
import { customers, onboardingEmails, orders, products, storeMembers, stores, subscriptions, users } from '../src/db/schema'
import { env } from '../src/lib/env'
import { getSetting, setSetting } from '../src/services/platform'
import { codSheetsEmail, codSheetsRecipients, runCodSheetsCampaign, scheduleCodSheets, type CodSheetsContext } from '../src/services/cod-sheets-campaign'
import { Client } from './helpers'

const realFetch = globalThis.fetch
const admin = new Client()
const hash = () => Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' })
const ids: Record<string, number> = {}
const storeOf: Record<string, string> = {}
type Mail = { to: string; subject: string; html: string }
let outbox: Mail[] = []
let quotaAfter = Infinity

/** Fake mail service (Resend API answered here): records the emails, or answers « quota reached ». */
function fakeMailer() {
  ;(env as { RESEND_API_KEY?: string }).RESEND_API_KEY = 're_test'
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    if (String(url).includes('api.resend.com/emails')) {
      if (outbox.length >= quotaAfter) return new Response('{"message":"You have reached your daily email sending quota"}', { status: 429 })
      const b = JSON.parse(String(init?.body)) as { to: string[]; subject: string; html: string }
      outbox.push({ to: b.to[0]!, subject: b.subject, html: b.html })
      return new Response(JSON.stringify({ id: `e${outbox.length}` }), { status: 200 })
    }
    return realFetch(url as string, init)
  }) as typeof fetch
}

async function seller(key: string, opts: { kind?: 'physical' | 'digital'; cod?: 'product' | 'order' | null; status?: 'active' | 'closed'; lang?: 'fr' | 'en'; paid?: boolean; optOut?: boolean; linked?: boolean } = {}) {
  const [u] = await db
    .insert(users)
    .values({ email: `cs-${key}@test.dev`, name: `${key} Seller`, passwordHash: await hash(), uiLocale: opts.lang ?? null, emailOptOutAt: opts.optOut ? new Date() : null } as typeof users.$inferInsert)
    .returning({ id: users.id })
  ids[key] = u!.id
  const [s] = await db.insert(stores).values({ name: `Boutique ${key}`, slug: `cs-${key}`, currency: 'XOF', kind: opts.kind ?? 'physical', status: opts.status ?? 'active' } as typeof stores.$inferInsert).returning({ id: stores.id })
  storeOf[key] = s!.id
  await db.insert(storeMembers).values({ storeId: s!.id, userId: u!.id, role: 'owner' } as typeof storeMembers.$inferInsert)
  const method = opts.cod === 'product' ? 'cod' : 'native'
  await db.insert(products).values({ storeId: s!.id, type: opts.kind ?? 'physical', name: 'Produit', price: 5000, content: {}, payment: { method, integration: null } } as never)
  if (opts.cod === 'order') {
    const [cu] = await db.insert(customers).values({ storeId: s!.id, phone: '+22990000000' }).returning()
    await db.insert(orders).values({ storeId: s!.id, orderNumber: `cs-${key}-1`, customerId: cu!.id, kind: 'physical', subtotal: 5000, total: 5000, currency: 'XOF', paymentMethod: 'cod', accessToken: crypto.randomUUID().replace(/-/g, ''), eventId: crypto.randomUUID() } as never)
  }
  if (opts.paid) await db.insert(subscriptions).values({ userId: u!.id, plan: 'pro', currentPeriodEnd: new Date(Date.now() + 30 * 86400_000), source: 'paid' } as typeof subscriptions.$inferInsert)
  if (opts.linked) await db.execute(dsql`insert into sheet_connections (store_id, refresh_token_enc, spreadsheet_id) values (${s!.id}, 'x', 'sheet-1')`)
  return u!.id
}

const promo = () => ({ active: true, label: 'Offre de Noël', percent: 20, endsAt: new Date(Date.now() + 7 * 86400_000).toISOString() })
const sentRows = (who: number[]) => db.select().from(onboardingEmails).where(and(eq(onboardingEmails.kind, 'cod_sheets'), inArray(onboardingEmails.userId, who)))
const mine = (rows: { id: number }[]) => rows.map((r) => r.id).filter((id) => Object.values(ids).includes(id)).sort((a, b) => a - b)

function ctx(over: Partial<CodSheetsContext> = {}): CodSheetsContext {
  return { lang: 'fr', name: 'Fatou Ndiaye', appUrl: 'https://app.test', sheetsUrl: 'https://app.test/stores/shp_1/api?tab=integrations', unsubscribe: 'https://app.test/u', cod: true, offer: null, ...over }
}

describe('Google Sheets announcement for cash on delivery sellers', () => {
  beforeAll(async () => {
    await db.insert(users).values({ email: 'cs-admin@test.dev', name: 'Admin', isPlatformAdmin: true, passwordHash: await hash() }).onConflictDoNothing()
    await admin.post('/api/auth/login', { email: 'cs-admin@test.dev', password: 'motdepasse-solide' })
    await seller('prod', { cod: 'product', lang: 'fr' }) // COD product, no plan: Sheets + offer
    await seller('order', { cod: 'order', lang: 'en', paid: true }) // COD order only, paid plan: Sheets only
    await seller('digital', { kind: 'digital' }) // not COD: general version
    await seller('online', { cod: null }) // physical store but paid online only: general version
    await seller('linked', { cod: 'product', linked: true }) // already uses Google Sheets: left out
    await seller('optout', { cod: 'product', optOut: true }) // unsubscribed: left out
    await seller('closed', { cod: 'product', status: 'closed' }) // closed store: left out
    await setSetting('billing.promo', { ...promo(), active: false })
  })
  afterAll(async () => {
    globalThis.fetch = realFetch
    ;(env as { RESEND_API_KEY?: string }).RESEND_API_KEY = ''
    await setSetting('campaign.codSheets', null)
    await setSetting('billing.promo', { ...promo(), active: false })
  })

  test('rendering: Sheets message always, offer block only with an active offer, no long dashes nor emoji', () => {
    const now = Date.now()
    const plain = codSheetsEmail(ctx(), now)
    expect(plain.withOffer).toBe(false)
    expect(plain.subject).toBe('Vos commandes à la livraison, directement dans Google Sheets')
    expect(plain.html).toContain('Relier mon Google Sheets')
    expect(plain.html).toContain('https://app.test/stores/shp_1/api?tab=integrations')
    expect(plain.html).toContain('Utiliser un sheet existant')
    expect(plain.html).not.toContain('Profiter de l’offre')

    const p = promo()
    const withOffer = codSheetsEmail(ctx({ offer: { promo: p, cur: 'xof' } }), now)
    expect(withOffer.withOffer).toBe(true)
    expect(withOffer.html).toContain('Votre offre Offre de Noël vous attend encore')
    expect(withOffer.html).toContain('-20 %')
    expect(withOffer.html).toContain(new Date(p.endsAt).getUTCFullYear().toString())
    expect(withOffer.html).toContain('ne sera plus disponible')
    expect(withOffer.html).toContain('https://app.test/billing')

    // The offer is over: the block disappears by itself.
    const expired = codSheetsEmail(ctx({ offer: { promo: { ...p, endsAt: new Date(now - 1000).toISOString() }, cur: 'xof' } }), now)
    expect(expired.withOffer).toBe(false)
    expect(expired.html).not.toContain('Offre de Noël')

    const en = codSheetsEmail(ctx({ lang: 'en', offer: { promo: p, cur: 'usd' } }), now)
    expect(en.subject).toBe('Your cash on delivery orders, straight into Google Sheets')
    expect(en.html).toContain('Link my Google Sheet')
    expect(en.html).toContain('-20%')
    expect(en.html).toContain('$')

    const general = codSheetsEmail(ctx({ cod: false }), now)
    expect(general.subject).toBe('Vos commandes, directement dans Google Sheets')
    expect(general.html).not.toContain('closer')
    expect(general.html).toContain('personnes qui travaillent avec vous')
    const generalEn = codSheetsEmail(ctx({ cod: false, lang: 'en' }), now)
    expect(generalEn.subject).toBe('Your orders, straight into Google Sheets')
    for (const m of [plain, withOffer, en, general, generalEn]) {
      expect(`${m.subject}${m.html}`).not.toMatch(/[\u2013\u2014]/)
      expect(`${m.subject}${m.html}`).not.toMatch(/\p{Extended_Pictographic}/u)
    }
  })

  test('audience: every active seller without a linked sheet, COD ones flagged, without unsubscribed, closed or already linked', async () => {
    const r = await codSheetsRecipients()
    expect(mine(r)).toEqual([ids.prod!, ids.order!, ids.digital!, ids.online!].sort((a, b) => a - b))
    const prod = r.find((x) => x.id === ids.prod)!
    const order = r.find((x) => x.id === ids.order)!
    expect(prod.cod_store).toBe(storeOf.prod!)
    expect(r.find((x) => x.id === ids.digital)!.cod_store).toBeNull()
    expect(r.find((x) => x.id === ids.digital)!.sheet_store).toBe(storeOf.digital!)
    expect(r.find((x) => x.id === ids.online)!.cod_store).toBeNull()
    expect(prod.non_subscriber).toBe(true)
    expect(order.non_subscriber).toBe(false)
  })

  test('admin page: counts, preview without an active offer says there is no offer block', async () => {
    expect((await new Client().get('/api/admin/campaigns/cod-sheets')).status).toBe(401)
    const st = await admin.get('/api/admin/campaigns/cod-sheets')
    expect(st.status).toBe(200)
    expect(st.body.promo).toBeNull()
    expect(st.body.audience.cod).toBeGreaterThanOrEqual(2)
    expect(st.body.audience.general).toBeGreaterThanOrEqual(2)
    expect(st.body.audience.recipients).toBe(st.body.audience.cod + st.body.audience.general)
    expect(st.body.audience.linked).toBeGreaterThanOrEqual(1)
    expect(st.body.audience.withOffer).toBe(0)
    const gen = await admin.get('/api/admin/campaigns/cod-sheets/preview?variant=plain&lang=fr&kind=general')
    expect(gen.body.subject).toBe('Vos commandes, directement dans Google Sheets')
    expect(gen.body.html).not.toContain('agence de livraison')
    const pv = await admin.get('/api/admin/campaigns/cod-sheets/preview?variant=offer&lang=fr')
    expect(pv.status).toBe(200)
    expect(pv.body.withOffer).toBe(false)
    expect(pv.body.html).toContain('Google Sheets')

    await setSetting('billing.promo', promo())
    const pv2 = await admin.get('/api/admin/campaigns/cod-sheets/preview?variant=offer&lang=en')
    expect(pv2.body.withOffer).toBe(true)
    expect(pv2.body.html).toContain('Offre de Noël')
    const plain = await admin.get('/api/admin/campaigns/cod-sheets/preview?variant=plain&lang=fr')
    expect(plain.body.withOffer).toBe(false)
    expect((await admin.get('/api/admin/campaigns/cod-sheets')).body.audience.withOffer).toBeGreaterThanOrEqual(1)
  })

  test('test email goes only to the chosen address', async () => {
    fakeMailer()
    outbox = []
    const r = await admin.post('/api/admin/campaigns/cod-sheets/test', { email: 'me@test.dev', variant: 'offer' })
    expect(r.status).toBe(200)
    expect(outbox.map((m) => m.to)).toEqual(['me@test.dev'])
    expect(outbox[0]!.subject).toContain('[Test]')
    expect(await sentRows(Object.values(ids))).toHaveLength(0)
  })

  test('sending runs in the job queue, each variant to the right seller, never twice', async () => {
    fakeMailer()
    outbox = []
    quotaAfter = Infinity
    const { enqueued } = await import('../src/jobs/queue')
    const before = enqueued.length
    const send = await admin.post('/api/admin/campaigns/cod-sheets/send')
    expect(send.status).toBe(200)
    expect(enqueued.slice(before).map((j) => j.name)).toContain('campaign.codSheets')
    // Second click while it runs: refused.
    expect((await admin.post('/api/admin/campaigns/cod-sheets/send')).status).toBe(409)
    const at = (await getSetting<{ at: string } | null>('campaign.codSheets', null))!.at
    const r = await runCodSheetsCampaign(at)
    expect(r.skipped).toBeUndefined()
    const toProd = outbox.find((m) => m.to === 'cs-prod@test.dev')!
    const toOrder = outbox.find((m) => m.to === 'cs-order@test.dev')!
    expect(toProd.html).toContain('Offre de Noël')
    expect(toProd.html).toContain(`/stores/${storeOf.prod}/api?tab=integrations`)
    expect(toProd.subject).toContain('Vos commandes à la livraison')
    expect(toOrder.html).not.toContain('Offre de Noël')
    expect(toOrder.subject).toContain('Your cash on delivery orders')
    const toDigital = outbox.find((m) => m.to === 'cs-digital@test.dev')!
    expect(toDigital.subject).toBe('Vos commandes, directement dans Google Sheets')
    expect(toDigital.html).toContain(`/stores/${storeOf.digital}/api?tab=integrations`)
    expect(toDigital.html).toContain('Offre de Noël')
    expect(outbox.find((m) => m.to === 'cs-online@test.dev')!.subject).toBe('Vos commandes, directement dans Google Sheets')
    for (const k of ['linked', 'optout', 'closed']) expect(outbox.some((m) => m.to === `cs-${k}@test.dev`)).toBe(false)
    expect(await sentRows([ids.prod!, ids.order!, ids.digital!, ids.online!])).toHaveLength(4)

    // Run again (job retried, or a new launch): nobody gets it twice.
    outbox = []
    expect((await runCodSheetsCampaign(at)).sent).toBe(0)
    await scheduleCodSheets()
    const at2 = (await getSetting<{ at: string } | null>('campaign.codSheets', null))!.at
    expect((await runCodSheetsCampaign(at2)).sent).toBe(0)
    expect(outbox).toHaveLength(0)
    // An old job after a newer launch does nothing.
    expect((await runCodSheetsCampaign(at)).skipped).toBeDefined()
  })

  test('mail quota reached: pause without marking the seller, resume later sends to the rest', async () => {
    const a = await seller('q1', { cod: 'product' })
    const b = await seller('q2', { cod: 'order' })
    fakeMailer()
    outbox = []
    quotaAfter = 1
    await scheduleCodSheets()
    const at = (await getSetting<{ at: string } | null>('campaign.codSheets', null))!.at
    const r = await runCodSheetsCampaign(at)
    expect(r.sent).toBe(1)
    expect(r.skipped).toContain('mail_quota')
    expect(await sentRows([a, b])).toHaveLength(1)
    const st = (await admin.get('/api/admin/campaigns/cod-sheets')).body
    expect(st.scheduled.paused).toBe('mail_quota')
    expect(st.pending).toBeGreaterThanOrEqual(1)

    quotaAfter = Infinity
    const resume = await admin.post('/api/admin/campaigns/cod-sheets/send')
    expect(resume.status).toBe(200)
    const at2 = (await getSetting<{ at: string } | null>('campaign.codSheets', null))!.at
    const r2 = await runCodSheetsCampaign(at2)
    expect(r2.skipped).toBeUndefined()
    expect(await sentRows([a, b])).toHaveLength(2)
    expect(outbox.filter((m) => m.to === 'cs-q1@test.dev' || m.to === 'cs-q2@test.dev')).toHaveLength(2)
  })
})
