import { describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { isContactSpam } from '../src/services/contact-spam'
import { contactMessages, onboardingEmails, products, storeMembers, stores, users } from '../src/db/schema'
import { dueStep, langOf, onboardingEmail, runOnboarding, unsubscribeUrl } from '../src/services/onboarding'
import { welcomeEmail } from '../src/services/emails'
import { Client } from './helpers'
import { app } from '../src/app'

/** Site Zuri : page contact, emails d'accompagnement des vendeurs, désinscription, super admin. */
const admin = new Client()
const visitor = new Client()
const HOUR = 3600_000

async function account(email: string, opts: { admin?: boolean; ageHours?: number; from?: string } = {}) {
  const [u] = await db
    .insert(users)
    .values({
      email,
      name: 'Awa Diallo',
      isPlatformAdmin: opts.admin ?? false,
      signupSource: opts.from ? { from: opts.from, method: 'password' } : { method: 'password' },
      passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }),
      createdAt: new Date(Date.now() - (opts.ageHours ?? 0) * HOUR),
    })
    .returning()
  return u!
}

describe('page contact', () => {
  test('message enregistré, robot ignoré, coordonnées publiques', async () => {
    await account('site-admin@test.dev', { admin: true })
    await admin.post('/api/auth/login', { email: 'site-admin@test.dev', password: 'motdepasse-solide' })
    const info = await visitor.get('/api/v1/platform/contact')
    expect(info.body).toMatchObject({ email: 'contact@zurisell.store', whatsapp: null, socials: [] })

    const r = await visitor.post('/api/v1/contact', { name: 'Koffi', email: 'Koffi@Test.dev', message: 'Bonjour, je veux vendre des perruques à Lomé.', page: '/contact', lang: 'fr' })
    expect(r.status).toBe(201)
    const bot = await visitor.post('/api/v1/contact', { name: 'Bot', email: 'bot@test.dev', message: 'Achetez mes liens pas chers', website: 'http://spam.test' })
    expect(bot.body).toEqual({ ok: true })
    expect((await visitor.post('/api/v1/contact', { name: 'K', email: 'pas-un-email', message: 'court' })).status).toBe(422)
    const rows = await db.select().from(contactMessages)
    expect(rows.map((m) => m.email)).toEqual(['koffi@test.dev'])
  })

  test('offres de robots rangées dans les indésirables, sans email', async () => {
    const scam = {
      name: 'Search Index',
      email: 'domains@search-zurisell.store',
      message: 'Register zurisell.store in the Google search index to appear in search results. Submit your site now: https://siteindex.pro/zurisell.store',
      page: '/contact',
    }
    expect(isContactSpam(scam)).toBe(true)
    expect(isContactSpam({ name: 'SEO', email: 'a@b.com', message: 'We offer SEO services and backlinks to get your website traffic. Reply to unsubscribe. https://seo.example' })).toBe(true)
    // Real sellers asking about Google, sharing their store, or mentioning payments stay in the inbox.
    expect(isContactSpam({ name: 'Awa', email: 'awa@gmail.com', message: 'Bonjour, comment référencer ma boutique sur Google ? https://awa.zurisell.store' })).toBe(false)
    expect(isContactSpam({ name: 'Koffi', email: 'koffi@yahoo.fr', message: 'Je vends des perruques à Lomé, mes clients paient à la livraison. Voici ma page https://facebook.com/koffi' })).toBe(false)
    expect(isContactSpam({ name: 'Zuri fan', email: 'moi@zurisell.store', message: 'Mon domaine expire bientôt, comment le renouveler ?' })).toBe(false)

    const before = (await db.select().from(contactMessages)).length
    const r = await visitor.post('/api/v1/contact', scam)
    expect(r.body).toEqual({ ok: true })
    const rows = await db.select().from(contactMessages)
    expect(rows).toHaveLength(before + 1)
    const junk = rows.find((m) => m.email === 'domains@search-zurisell.store')!
    expect(junk.status).toBe('spam')
    // Not counted in "To handle", visible in the Junk box, can be moved back.
    const list = await admin.get('/api/admin/messages?status=spam')
    expect(list.body.data.map((m: { id: number }) => m.id)).toEqual([junk.id])
    expect(list.body.counts.spam).toBe(1)
    expect((await admin.get('/api/admin/messages?status=all')).body.data.some((m: { id: number }) => m.id === junk.id)).toBe(false)
    await admin.patch(`/api/admin/messages/${junk.id}`, { status: 'new' })
    expect((await admin.get('/api/admin/messages')).body.data.some((m: { id: number }) => m.id === junk.id)).toBe(true)
    await admin.patch(`/api/admin/messages/${junk.id}`, { status: 'spam' })
    expect((await admin.get('/api/admin/messages')).body.data.some((m: { id: number }) => m.id === junk.id)).toBe(false)
  })

  test('super admin : réglages de contact, liste des messages, traité', async () => {
    expect((await admin.put('/api/admin/settings', { contactEmail: 'hello@zurisell.store', contactWhatsapp: '+229 01 40 18 81 35' })).status).toBe(200)
    expect((await visitor.get('/api/v1/platform/contact')).body).toMatchObject({ email: 'hello@zurisell.store', whatsapp: '+2290140188135', socials: [] })
    expect((await admin.put('/api/admin/settings', { contactWhatsapp: 'abc' })).status).toBe(422)

    const list = await admin.get('/api/admin/messages')
    expect(list.body.counts).toEqual({ new: 1, done: 0, spam: 1 })
    expect(list.body.data[0]).toMatchObject({ name: 'Koffi', status: 'new' })
    expect(list.body.data[0].ip).toBeUndefined()
    await admin.patch(`/api/admin/messages/${list.body.data[0].id}`, { status: 'done' })
    expect((await admin.get('/api/admin/messages')).body.data).toHaveLength(0)
    expect((await admin.get('/api/admin/messages?status=done')).body.data).toHaveLength(1)
    expect((await admin.get('/api/admin/overview')).body.newMessages).toBe(0)
    // Réponse depuis le super admin : gardée dans la fiche, qui reste traitée.
    const id = list.body.data[0].id
    expect((await admin.post(`/api/admin/messages/${id}/reply`, { body: 'x' })).status).toBe(422)
    expect((await admin.post(`/api/admin/messages/${id}/reply`, { body: 'Bonjour Koffi, bienvenue !' })).status).toBe(200)
    const done = (await admin.get('/api/admin/messages?status=done')).body.data[0]
    expect(done.replies).toHaveLength(1)
    expect(done.replies[0]).toMatchObject({ body: 'Bonjour Koffi, bienvenue !' })
    expect((await admin.post('/api/admin/messages/999999/reply', { body: 'Bonjour' })).status).toBe(404)
    // Chat Tawk.to : identifiant « propriété/widget » validé, exposé avec ses emplacements.
    expect((await admin.put('/api/admin/settings', { livechat: { id: 'pas-bon', site: true, app: true } })).status).toBe(422)
    expect((await admin.put('/api/admin/settings', { livechat: { id: '64a1b2c3d4e5f6a7b8c9d0e1/1h2j3k4l5', site: true, app: false } })).status).toBe(200)
    expect((await visitor.get('/api/v1/platform/contact')).body.livechat).toEqual({ id: '64a1b2c3d4e5f6a7b8c9d0e1/1h2j3k4l5', site: true, app: false })
    await admin.put('/api/admin/settings', { livechat: { id: null, site: true, app: true } })
    expect((await visitor.get('/api/v1/platform/contact')).body.livechat).toBeNull()
    // Réservé au super admin.
    expect((await visitor.get('/api/admin/messages')).status).toBe(401)
    expect((await visitor.post(`/api/admin/messages/${id}/reply`, { body: 'Bonjour' })).status).toBe(401)
  })
})

describe('emails d’accompagnement', () => {
  test('étape due : délais, ordre des étapes, un email tous les deux jours au plus', () => {
    const now = Date.now()
    const iso = (h: number) => new Date(now - h * HOUR).toISOString()
    const base = { first_store_at: null, first_product_at: null, orders: 0, sent: null }
    expect(dueStep({ ...base, created_at: iso(5) }, now)).toBeNull()
    expect(dueStep({ ...base, created_at: iso(25) }, now)).toEqual({ kind: 'no_store', step: 1 })
    // Compte de 5 jours sans rien reçu : d'abord l'étape 1, pas les deux d'un coup.
    expect(dueStep({ ...base, created_at: iso(120) }, now)).toEqual({ kind: 'no_store', step: 1 })
    expect(dueStep({ ...base, created_at: iso(120), sent: [{ kind: 'no_store', step: 1, at: iso(10) }] }, now)).toBeNull()
    expect(dueStep({ ...base, created_at: iso(120), sent: [{ kind: 'no_store', step: 1, at: iso(48) }] }, now)).toEqual({ kind: 'no_store', step: 2 })
    // Boutique créée : on passe à l'étape suivante du parcours.
    expect(dueStep({ ...base, created_at: iso(120), first_store_at: iso(30), sent: [{ kind: 'no_store', step: 1, at: iso(48) }] }, now)).toEqual({ kind: 'no_product', step: 1 })
    expect(dueStep({ ...base, created_at: iso(200), first_store_at: iso(150), first_product_at: iso(80), sent: [] }, now)).toEqual({ kind: 'no_order', step: 1 })
    expect(dueStep({ ...base, created_at: iso(200), first_store_at: iso(150), first_product_at: iso(80), orders: 1, sent: [] }, now)).toBeNull()
  })

  test('langue de la page d’inscription, contenu sans emoji ni tiret long, mobile', () => {
    expect(langOf({ from: '/en/countries/sell-online-tanzania' })).toBe('en')
    expect(langOf({ from: '/pays/vendre-en-ligne-benin' })).toBe('fr')
    expect(langOf(null)).toBe('fr')
    const en = onboardingEmail('no_product', 1, { name: 'Tracee Sangawe', lang: 'en', appUrl: 'https://app.zurisell.store', storeName: 'Tracee Shop', unsubscribe: 'https://x/u', whatsapp: '+2290140188135' })
    expect(en.subject).toBe('Add your first product to Tracee Shop')
    expect(en.html).toContain('Hi Tracee')
    expect(en.html).toContain('https://wa.me/2290140188135')
    expect(en.html).toContain('Stop these emails')
    for (const [kind, step] of [['no_store', 1], ['no_store', 2], ['no_product', 2], ['no_order', 1], ['no_order', 2]] as const) {
      for (const lang of ['fr', 'en'] as const) {
        const m = onboardingEmail(kind, step, { name: 'Awa', lang, appUrl: 'https://app', unsubscribe: 'https://x/u' })
        expect(m.html).not.toMatch(/[—–]|\p{Extended_Pictographic}/u)
        expect(m.html).toContain('name="viewport"')
      }
    }
    expect(welcomeEmail({ name: 'Tracee', appUrl: 'https://app', lang: 'en' }).subject).toBe('Welcome to Zuri')
  })

  test('envoi réel : une fois par étape, en journée seulement, désinscription respectée', async () => {
    const noStore = await account('onb-nostore@test.dev', { ageHours: 30, from: '/en/countries/sell-online-tanzania' })
    const noProduct = await account('onb-noproduct@test.dev', { ageHours: 60 })
    const fresh = await account('onb-fresh@test.dev', { ageHours: 2 })
    const [s] = await db.insert(stores).values({ name: 'Boutique Awa', slug: 'onb-awa', currency: 'XOF', createdAt: new Date(Date.now() - 50 * HOUR) } as typeof stores.$inferInsert).returning()
    await db.insert(storeMembers).values({ storeId: s!.id, userId: noProduct.id, role: 'owner' } as typeof storeMembers.$inferInsert)

    const night = new Date()
    night.setUTCHours(2)
    expect(await runOnboarding(night)).toBe(0)
    // Prochaine heure de journée à partir de maintenant (jamais dans le passé : les âges des comptes restent justes à toute heure).
    const day = new Date()
    while (day.getUTCHours() < 7 || day.getUTCHours() >= 19) day.setTime(day.getTime() + HOUR)
    expect(await runOnboarding(day)).toBeGreaterThanOrEqual(2)
    const sent = await db.select().from(onboardingEmails)
    expect(sent.find((e) => e.userId === noStore.id)).toMatchObject({ kind: 'no_store', step: 1 })
    expect(sent.find((e) => e.userId === noProduct.id)).toMatchObject({ kind: 'no_product', step: 1 })
    expect(sent.find((e) => e.userId === fresh.id)).toBeUndefined()
    // Relancer tout de suite n'envoie rien de plus.
    const before = sent.length
    await runOnboarding(day)
    expect((await db.select().from(onboardingEmails)).length).toBe(before)

    // Désinscription par le lien de l'email.
    const url = new URL(unsubscribeUrl(noStore.id))
    const bad = await visitor.req('GET', `/api/v1/unsubscribe?u=${noStore.id}&t=faux`)
    expect(bad.status).toBe(400)
    const ok = await visitor.req('GET', `/api/v1/unsubscribe${url.search}`)
    expect(ok.status).toBe(200)
    const [u] = await db.select().from(users).where(eq(users.id, noStore.id))
    expect(u!.emailOptOutAt).not.toBeNull()

    // Super admin : étape et relances visibles sur le compte, parcours dans la vue d'ensemble.
    const detail = await admin.get(`/api/admin/users/${noProduct.id}`)
    expect(detail.body.stage).toBe('no_product')
    expect(detail.body.nudges).toHaveLength(1)
    const list = await admin.get('/api/admin/users?q=onb-noproduct')
    expect(list.body.data[0]).toMatchObject({ stage: 'no_product', nudges: 1 })
    await db.insert(products).values({ storeId: s!.id, name: 'Perruque', price: 15000, content: {}, payment: { method: 'cod', integration: null } } as typeof products.$inferInsert)
    expect((await admin.get(`/api/admin/users/${noProduct.id}`)).body.stage).toBe('no_order')
    const ov = await admin.get('/api/admin/overview')
    expect(ov.body.funnel.signed).toBeGreaterThanOrEqual(3)
    expect(ov.body.funnel.product).toBeGreaterThanOrEqual(1)
  })
})

describe('langue et alertes du super admin', () => {
  test('inscription : langue du navigateur retenue, puis celle de la boutique fait foi', async () => {
    const c = new Client()
    c.headers['accept-language'] = 'en-US,en;q=0.9,fr;q=0.8'
    const { env } = await import('../src/lib/env')
    const previous = env.REGISTRATION_OPEN
    env.REGISTRATION_OPEN = 'true'
    const r = await c.post('/api/auth/register', { name: 'Tracee', email: 'lang-en@test.dev', password: 'motdepasse-solide' }).finally(() => (env.REGISTRATION_OPEN = previous))
    expect(r.status).toBe(201)
    const [u] = await db.select().from(users).where(eq(users.email, 'lang-en@test.dev'))
    expect(u!.signupSource?.lang).toBe('en')
    expect(langOf(u!.signupSource)).toBe('en')
    // La boutique est réglée en français : les emails passent en français.
    expect(langOf(u!.signupSource, 'fr')).toBe('fr')
    expect(langOf({ lang: 'fr' }, 'en')).toBe('en')
    // Nouvel inscrit : le super admin est alerté (tâche en file d'attente ou envoi direct par le worker).
    const { enqueued } = await import('../src/jobs/queue')
    expect(enqueued.some((j) => j.name === 'account.notify' && (j.data as { kind: string }).kind === 'welcome')).toBe(true)
  })

  test('message de contact : alerte au super admin', async () => {
    const { enqueued } = await import('../src/jobs/queue')
    await new Client().post('/api/v1/contact', { name: 'Moussa', email: 'moussa@test.dev', message: 'Je veux une démo pour mon équipe de closers.' })
    expect(enqueued.some((j) => j.name === 'admin.notify' && (j.data as { path: string }).path === '/admin/messages')).toBe(true)
  })

  test('alerte : chaque admin actif est prévenu (email à défaut de téléphone ou Telegram)', async () => {
    const { notifyPlatformAdmins } = await import('../src/services/admin-notify')
    const n = await notifyPlatformAdmins({ title: 'Nouvel inscrit sur Zuri', body: 'Tracee (lang-en@test.dev)', path: '/admin/users/1' })
    expect(n).toBeGreaterThanOrEqual(1)
  })

  test('emails de commande et de panier dans la langue de la boutique', async () => {
    const { customerOrderEmail, customerDigitalEmail } = await import('../src/services/order-emails')
    const { abandonedCartEmail } = await import('../src/services/emails')
    const base = { storeName: 'Tracee Shop', color: '#f59e0b', orderNumber: 'ZR-1', createdAt: new Date().toISOString(), customerName: 'Amina Juma', customerPhone: '+255712345678', customerEmail: 'a@test.dev', city: 'Dar es Salaam', address: null, note: null, items: [{ name: 'Wig', variant: null, quantity: 1, total: 50000, image: null, role: 'main' as const, bundle: null }], subtotal: 50000, discount: 0, shippingFee: 0, total: 50000, currency: 'TZS', cod: true, digital: false, paymentLabel: 'Cash on delivery', support: { phone: null, email: null }, trackUrl: 'https://x/t', etaLabel: null }
    const en = customerOrderEmail({ ...base, lang: 'en' })
    expect(en.subject).toBe('Order ZR-1 received · Tracee Shop')
    expect(en.html).toContain('Thank you Amina! Your order is confirmed')
    expect(en.html).toContain('lang="en"')
    expect(en.html).not.toMatch(/Livraison|Commande|Merci/)
    expect(customerOrderEmail(base).subject).toBe('Commande ZR-1 bien reçue · Tracee Shop')
    expect(customerDigitalEmail({ ...base, lang: 'en', digital: true, cod: false, accessUrl: 'https://x/a' }).subject).toBe('Your access is ready · Wig')
    expect(abandonedCartEmail({ step: 1, storeName: 'Tracee Shop', name: 'Amina', product: 'Wig', url: 'https://x', lang: 'en' }).subject).toBe('Did you forget something?')
  })
})

describe('export des clients et réseaux sociaux', () => {
  test('réseaux sociaux enregistrés par le super admin, lien invalide refusé', async () => {
    expect((await admin.put('/api/admin/settings', { socialLinks: ['https://www.facebook.com/zurisell', 'https://www.linkedin.com/company/zurisell'] })).status).toBe(200)
    expect((await new Client().get('/api/v1/platform/contact')).body.socials).toEqual(['https://www.facebook.com/zurisell', 'https://www.linkedin.com/company/zurisell'])
    expect((await admin.put('/api/admin/settings', { socialLinks: ['pas un lien'] })).status).toBe(422)
  })

  test('export CSV des clients : en-têtes, données, injection de formule neutralisée', async () => {
    const owner = new Client()
    await db.insert(users).values({ email: 'csv-clients@test.dev', name: 'Csv', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'csv-clients@test.dev', password: 'motdepasse-solide' })
    const s = (await owner.post('/api/stores', { name: 'Csv Clients', slug: 'csv-clients', currency: 'XOF' })).body.id
    const p = await owner.post(`/api/stores/${s}/products`, { type: 'physical', name: 'Sac', isActive: true, price: 8000 })
    await new Client().post('/api/v1/orders', { storeSlug: 'csv-clients', productId: p.body.id, customerName: '=HYPERLINK("x")', customerPhone: '+22997000001', city: 'Cotonou' })
    const r = await owner.req('GET', `/api/stores/${s}/customers/export.csv`)
    expect(r.status).toBe(200)
    const csv = String(r.body)
    expect(csv).toContain('Nom;Téléphone;Email;Ville')
    expect(csv).toContain("'=HYPERLINK")
    expect(csv).toContain('Cotonou')
  })
})

describe('avis des vendeurs', () => {
  test('posé après une vente, alerte si note basse, publication seulement avec accord et validation', async () => {
    const seller = new Client()
    await db.insert(users).values({ email: 'avis-vendeur@test.dev', name: 'Awa Koné', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await seller.post('/api/auth/login', { email: 'avis-vendeur@test.dev', password: 'motdepasse-solide' })
    const s = (await seller.post('/api/stores', { name: 'Avis Shop', slug: 'avis-shop', currency: 'XOF' })).body.id
    // Pas encore de vente : la question n'est pas posée.
    expect((await seller.get('/api/reviews')).body.ask).toBe(false)
    const p = await seller.post(`/api/stores/${s}/products`, { type: 'physical', name: 'Perruque', isActive: true, price: 15000 })
    const o = await new Client().post('/api/v1/orders', { storeSlug: 'avis-shop', productId: p.body.id, customerName: 'Client', customerPhone: '+22997000009', city: 'Cotonou' })
    const { orders: ordersTable } = await import('../src/db/schema')
    await db.update(ordersTable).set({ fulfillmentStatus: 'delivered' }).where(eq(ordersTable.accessToken, o.body.order.token))
    expect((await seller.get('/api/reviews')).body.ask).toBe(true)

    const { enqueued } = await import('../src/jobs/queue')
    const r = await seller.post('/api/reviews', { score: 10, comment: 'Mes commandes arrivent sur mon téléphone, mon équipe confirme tout de suite.', consent: true, publishRole: 'Perruques, Abidjan' })
    expect(r.body.status).toBe('pending')
    expect(enqueued.some((j) => j.name === 'admin.notify' && (j.data as { path: string }).path === '/admin/reviews')).toBe(true)
    expect((await seller.get('/api/reviews')).body.ask).toBe(false)
    // Rien de public avant validation.
    expect((await new Client().get('/api/v1/platform/testimonials')).body).toEqual([])

    const list = await admin.get('/api/admin/reviews?status=pending')
    expect(list.body.data[0]).toMatchObject({ name: 'Awa Koné', score: 10, consent: true, publishName: 'Awa', storeUrl: 'https://avis-shop.zurisell.store' })
    expect(list.body.nps).toBe(100)
    await admin.patch(`/api/admin/reviews/${list.body.data[0].id}`, { status: 'approved' })
    const pub = await new Client().get('/api/v1/platform/testimonials')
    expect(pub.body[0]).toMatchObject({ name: 'Awa', role: 'Perruques, Abidjan', score: 10 })

    // Note basse : alerte au super admin, jamais publiable.
    const r2 = await seller.post('/api/reviews', { score: 4, comment: 'La livraison est compliquée à configurer.', consent: true })
    expect(r2.body.status).toBe('private')
    expect(enqueued.some((j) => j.name === 'admin.notify' && (j.data as { title: string }).title.startsWith('Avis à 4/10'))).toBe(true)
    expect((await new Client().get('/api/v1/platform/testimonials')).body).toEqual([])
    // Sans accord : impossible de publier.
    const id = (await admin.get('/api/admin/reviews')).body.data.find((x: { name: string }) => x.name === 'Awa Koné').id
    await seller.post('/api/reviews', { score: 9, comment: 'Très bon outil pour mon équipe de closers.', consent: false })
    expect((await admin.patch(`/api/admin/reviews/${id}`, { status: 'approved' })).status).toBe(400)
    // Accord donné sans texte : un mot est proposé une seule fois, puis passe en validation.
    await seller.post('/api/reviews', { score: 10, consent: true })
    expect((await seller.get('/api/reviews')).body.addWord).toBe(true)
    expect((await seller.post('/api/reviews/word', { comment: 'Je vends plus depuis que mes clients paient à la livraison.' })).body.status).toBe('pending')
    expect((await seller.get('/api/reviews')).body.addWord).toBe(false)
    // « Non merci » : on ne redemande plus.
    await seller.post('/api/reviews', { score: 9, consent: true })
    await seller.post('/api/reviews/word', { comment: '' })
    expect((await seller.get('/api/reviews')).body.addWord).toBe(false)
  })
})

describe('emails reçus via GentleMail', () => {
  test('signature vérifiée, message dans Messages une seule fois, nos envois ignorés', async () => {
    const { env } = await import('../src/lib/env')
    const { createHmac } = await import('node:crypto')
    const send = (payload: unknown, opts: { secret?: string; ts?: number } = {}) => {
      const raw = JSON.stringify(payload)
      const ts = String(opts.ts ?? Math.floor(Date.now() / 1000))
      const sig = createHmac('sha256', opts.secret ?? 'whsec_test').update(`${ts}.${raw}`).digest('hex')
      return app.request('/api/v1/webhooks/gentlemail', { method: 'POST', headers: { 'content-type': 'application/json', 'x-gentlemail-timestamp': ts, 'x-gentlemail-signature': `v1=${sig}`, 'x-gentlemail-event': 'message.received' }, body: raw })
    }
    const mail = (id: string, from: string) => ({ id: `dl_${id}`, event: 'message.received', created_at: new Date().toISOString(), data: { id, mailbox: { id: 'mb_1', address: 'contact@zurisell.store' }, from: { name: 'Moussa Diop', address: from }, to: [], subject: 'Question sur les tarifs', text: 'Bonjour, la formule Pro inclut-elle 3 boutiques ?' } })
    expect((await send(mail('m1', 'moussa@test.dev'))).status).toBe(404)
    ;(env as { GENTLEMAIL_WEBHOOK_SECRET?: string }).GENTLEMAIL_WEBHOOK_SECRET = 'whsec_test'
    try {
      expect((await send(mail('m1', 'moussa@test.dev'), { secret: 'mauvais' })).status).toBe(401)
      expect((await send(mail('m1', 'moussa@test.dev'), { ts: Math.floor(Date.now() / 1000) - 3600 })).status).toBe(401)
      expect((await send(mail('m1', 'moussa@test.dev'))).status).toBe(200)
      expect((await send(mail('m1', 'moussa@test.dev'))).status).toBe(200)
      const own = (env.MAIL_FROM.match(/<([^>]+)>/)?.[1] ?? env.MAIL_FROM).trim()
      await send(mail('m2', own))
      const rows = await db.select().from(contactMessages).where(eq(contactMessages.source, 'email'))
      expect(rows).toHaveLength(1)
      expect(rows[0]).toMatchObject({ name: 'Moussa Diop', email: 'moussa@test.dev', page: 'email : contact@zurisell.store', status: 'new' })
      expect(rows[0]!.message).toContain('Objet : Question sur les tarifs')
    } finally {
      delete (env as { GENTLEMAIL_WEBHOOK_SECRET?: string }).GENTLEMAIL_WEBHOOK_SECRET
    }
  })
})
