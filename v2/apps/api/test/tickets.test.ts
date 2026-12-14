import { describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { orders, productVariants, products, storeMembers, tickets, users } from '../src/db/schema'
import { normalizeTicketCode } from '../src/services/tickets'
import { handleTicketReminders } from '../src/jobs/handlers'
import { Client } from './helpers'
import { permissionsFor } from '@zuri/shared'

/** Event tickets: places checked at order time and taken at payment, one code per ticket, check-in once, refund. */
const owner = new Client()
const visitor = new Client()
let storeId = ''
let productId = ''
let vip = 0
let standard = 0
const in30Days = new Date(Date.now() + 30 * 86400_000).toISOString()

let n = 0
const order = (extra: Record<string, unknown>) =>
  visitor.post('/api/v1/orders', { storeSlug: 'tickets-shop', productId, customerName: 'Awa Kone', customerPhone: `+2296100${String(++n).padStart(4, '0')}`, customerEmail: `buyer${n}@test.dev`, ...extra })
const orderId = async (r: { body: any }) => (await db.select().from(orders).where(eq(orders.accessToken, r.body.order.token)))[0]!.id
const pay = (id: string) => owner.post(`/api/stores/${storeId}/orders/${id}/payment`, { paymentStatus: 'paid' })

describe('event tickets', () => {
  test('setup: event product with two ticket types', async () => {
    await db.insert(users).values({ email: 'tickets-owner@test.dev', name: 'Organisateur', features: { onlinePayments: true, ticketing: true }, passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'tickets-owner@test.dev', password: 'motdepasse-solide' })
    const created = (await owner.post('/api/stores', { name: 'Concerts', slug: 'tickets-shop', currency: 'XOF', ticketing: true })).body
    expect(created).toMatchObject({ kind: 'digital', ticketing: true })
    storeId = created.id
    await owner.put(`/api/stores/${storeId}/payment-accounts/feexpay`, { enabled: true, mode: 'sandbox', sandbox: { apiKey: 'k', shopId: 's' } })
    // Events store: every product is an event.
    expect((await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Ebook', price: 1000 })).body.code).toBe('event_required')
    const r = await owner.post(`/api/stores/${storeId}/products`, {
      type: 'digital',
      name: 'Concert de Noël',
      isActive: true,
      price: 5000,
      trackInventory: true,
      event: { startsAt: in30Days, venue: 'Palais des congrès', city: 'Cotonou', maxPerOrder: 4 },
      variants: [
        { name: 'Standard', price: 5000, stock: 3, isActive: true },
        { name: 'VIP', price: 20000, stock: 1, isActive: true },
      ],
    })
    expect(r.status).toBe(201)
    productId = r.body.id
    const vs = await db.select().from(productVariants).where(eq(productVariants.productId, productId))
    standard = vs.find((v) => v.name === 'Standard')!.id
    vip = vs.find((v) => v.name === 'VIP')!.id

    const page = await visitor.get(`/api/v1/checkout/tickets-shop/${productId}`)
    expect(page.body.product.event.venue).toBe('Palais des congrès')
    expect(page.body.product.event.when).toBeTruthy()
  })

  test('order: quantity kept, places checked but not taken before payment', async () => {
    expect((await order({ variantId: standard, quantity: 5 })).body.code).toBe('too_many_tickets')
    expect((await order({ variantId: vip, quantity: 2 })).body.code).toBe('out_of_stock')
    const r = await order({ variantId: standard, quantity: 2 })
    expect(r.status).toBe(201)
    const id = await orderId(r)
    const [o] = await db.select().from(orders).where(eq(orders.id, id))
    expect(Number(o!.total)).toBe(10000)
    expect((await db.select().from(productVariants).where(eq(productVariants.id, standard)))[0]!.stock).toBe(3)
    expect(await db.select().from(tickets).where(eq(tickets.orderId, id))).toHaveLength(0)

    await pay(id)
    const issued = await db.select().from(tickets).where(eq(tickets.orderId, id))
    expect(issued).toHaveLength(2)
    expect(issued.every((t) => /^[2-9A-HJKMNP-Z]{5}-[2-9A-HJKMNP-Z]{5}$/.test(t.code))).toBe(true)
    expect(issued[0]!.typeName).toBe('Standard')
    expect((await db.select().from(productVariants).where(eq(productVariants.id, standard)))[0]!.stock).toBe(1)

    // Paying twice (webhook + manual) never issues more tickets.
    await pay(id)
    expect(await db.select().from(tickets).where(eq(tickets.orderId, id))).toHaveLength(2)

    // Order page shows the tickets and the event.
    const page = await visitor.get(`/api/v1/orders/${r.body.order.token}`)
    expect(page.body.tickets).toHaveLength(2)
    expect(page.body.events[0].venue).toBe('Palais des congrès')
  })

  test('check-in: once, any spelling, wrong code refused, undo', async () => {
    const [t] = await db.select().from(tickets).where(eq(tickets.productId, productId)).limit(1)
    const typed = t!.code.toLowerCase().replace('-', ' ')
    expect(normalizeTicketCode(typed)).toBe(t!.code)

    const both = await Promise.all([0, 1].map(() => owner.post(`/api/stores/${storeId}/tickets/check-in`, { code: typed, productId })))
    expect(both.filter((r) => r.body.ok)).toHaveLength(1)
    expect(both.find((r) => !r.body.ok)!.body.reason).toBe('used')

    expect((await owner.post(`/api/stores/${storeId}/tickets/check-in`, { code: 'AAAAA-BBBBB', productId })).body).toMatchObject({ ok: false, reason: 'not_found' })

    const ev = await owner.get(`/api/stores/${storeId}/tickets/events/${productId}`)
    expect(ev.body.event).toMatchObject({ sold: 2, checkedIn: 1 })
    expect(ev.body.tickets).toHaveLength(2)
    expect((await owner.get(`/api/stores/${storeId}/tickets/events/${productId}?q=${encodeURIComponent(t!.code)}`)).body.tickets).toHaveLength(1)

    expect((await owner.post(`/api/stores/${storeId}/tickets/${t!.id}/undo`, {})).status).toBe(200)
    expect((await owner.post(`/api/stores/${storeId}/tickets/check-in`, { code: t!.code, productId })).body.ok).toBe(true)
  })

  test('refund: valid tickets cancelled and places given back, used ones stay used', async () => {
    const r = await order({ variantId: vip, quantity: 1 })
    const id = await orderId(r)
    await pay(id)
    expect((await db.select().from(productVariants).where(eq(productVariants.id, vip)))[0]!.stock).toBe(0)
    expect((await order({ variantId: vip, quantity: 1 })).body.code).toBe('out_of_stock')

    await owner.post(`/api/stores/${storeId}/orders/${id}/payment`, { paymentStatus: 'refunded' })
    const [tk] = await db.select().from(tickets).where(eq(tickets.orderId, id))
    expect(tk!.status).toBe('cancelled')
    expect((await db.select().from(productVariants).where(eq(productVariants.id, vip)))[0]!.stock).toBe(1)
    expect((await owner.post(`/api/stores/${storeId}/tickets/check-in`, { code: tk!.code, productId })).body.reason).toBe('cancelled')
  })

  test('max per person: counts the tickets the same buyer already holds', async () => {
    const p2 = (await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Soirée', isActive: true, price: 2000, event: { startsAt: in30Days, venue: 'Club', maxPerOrder: 3 } })).body.id
    const buy = (quantity: number, phone = '+22997001122') => visitor.post('/api/v1/orders', { storeSlug: 'tickets-shop', productId: p2, customerName: 'Koffi', customerPhone: phone, customerEmail: 'koffi@test.dev', quantity })
    const first = await buy(2)
    await pay(await orderId(first))
    const refused = await buy(2)
    expect(refused.body.code).toBe('too_many_tickets')
    expect(refused.body.error).toContain('encore 1')
    expect((await buy(1)).status).toBe(201)
    // Same email with another phone: still the same person.
    expect((await buy(2, '+22997009999')).body.code).toBe('too_many_tickets')
  })

  test('sales window, one name per ticket, tickets added by hand, reminder the day before', async () => {
    const soon = new Date(Date.now() + 24 * 3600_000).toISOString()
    const later = new Date(Date.now() + 3600_000).toISOString()
    const r = await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name: 'Gala', isActive: true, price: 3000, event: { startsAt: soon, venue: 'Hôtel', namedTickets: true, salesStartAt: later } })
    const gala = r.body.id
    const buy = (extra: Record<string, unknown>) => visitor.post('/api/v1/orders', { storeSlug: 'tickets-shop', productId: gala, customerName: 'Awa', customerPhone: '+22996554433', customerEmail: 'awa-gala@test.dev', ...extra })
    expect((await buy({ quantity: 1 })).body.code).toBe('sales_not_open')
    const [p] = await db.select().from(products).where(eq(products.id, gala))
    await db.update(products).set({ event: { ...p!.event!, salesStartAt: null } }).where(eq(products.id, gala))

    const o = await buy({ quantity: 2, attendees: ['Awa Diallo', 'Moussa Diallo'] })
    expect(o.status).toBe(201)
    const id = await orderId(o)
    await pay(id)
    const named = await db.select().from(tickets).where(eq(tickets.orderId, id))
    expect(named.map((x) => x.holderName).sort()).toEqual(['Awa Diallo', 'Moussa Diallo'])

    // Invitations: free, issued at once, counted in seats sold.
    const inv = await owner.post(`/api/stores/${storeId}/tickets/events/${gala}/manual`, { quantity: 3, kind: 'invite', name: 'Partenaire', phone: '+22990000001', email: 'partner@test.dev' })
    expect(inv.status).toBe(201)
    const [io] = await db.select().from(orders).where(eq(orders.id, inv.body.orderId))
    expect(io).toMatchObject({ paymentStatus: 'paid', source: 'manual' })
    expect(Number(io!.total)).toBe(0)
    expect(await db.select().from(tickets).where(eq(tickets.orderId, inv.body.orderId))).toHaveLength(3)

    // Reminder: once per order, for events in about 24 h.
    await handleTicketReminders()
    await handleTicketReminders()
    const reminded = await db.select().from(orders).where(eq(orders.id, id))
    expect((reminded[0]!.metadata as any).ticketReminder).toBe(true)
  })

  test('QR code: PNG of the ticket code, only for well-formed codes', async () => {
    const { app } = await import('../src/app')
    const ok = await app.request('/api/v1/qr/ABCDE-23456.png')
    expect(ok.status).toBe(200)
    expect(ok.headers.get('content-type')).toBe('image/png')
    const { PNG } = await import('pngjs')
    const img = PNG.sync.read(Buffer.from(await ok.arrayBuffer()))
    const jsQR = (await import('jsqr')).default
    expect(jsQR(new Uint8ClampedArray(img.data), img.width, img.height)?.data).toBe('ABCDE-23456')
    expect((await app.request('/api/v1/qr/hello-world.png')).status).toBe(404)
  })

  test('ticketing is reserved: accounts without it cannot create an events store nor sell tickets', async () => {
    const other = new Client()
    await db.insert(users).values({ email: 'no-tickets@test.dev', name: 'Autre', features: { onlinePayments: true }, passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await other.post('/api/auth/login', { email: 'no-tickets@test.dev', password: 'motdepasse-solide' })
    expect((await other.post('/api/stores', { name: 'Pas de billets', slug: 'no-tickets', currency: 'XOF', ticketing: true })).body.code).toBe('ticketing_disabled')
    const s2 = (await other.post('/api/stores', { name: 'Digital', slug: 'plain-digital', currency: 'XOF', kind: 'digital' })).body.id
    const p = await other.post(`/api/stores/${s2}/products`, { type: 'digital', name: 'Faux concert', price: 1000, delivery: { type: 'external_url', url: 'https://x.test/e' }, event: { startsAt: in30Days, venue: 'Salle' } })
    expect(p.body.code).toBe('event_not_allowed')
    expect((await other.get(`/api/stores/${s2}/tickets/events`)).status).toBe(404)
  })

  test('finished event: no more orders', async () => {
    const past = new Date(Date.now() - 86400_000).toISOString()
    const [p] = await db.select().from(products).where(eq(products.id, productId))
    await db.update(products).set({ event: { ...p!.event!, startsAt: past, endsAt: null } }).where(eq(products.id, productId))
    expect((await order({ variantId: standard, quantity: 1 })).body.code).toBe('event_over')
  })

  test('door staff: scan only by default, participants and on-site tickets as options, no buyer contact', async () => {
    expect(permissionsFor('door')).toEqual(['tickets.checkin'])
    expect(permissionsFor('door', { viewAttendees: true, addTickets: true }).sort()).toEqual(['tickets.add', 'tickets.checkin', 'tickets.view'])
    expect(permissionsFor('closer', { viewAttendees: true, addTickets: true })).not.toContain('tickets.add')

    await db.insert(users).values({ email: 'door@test.dev', name: 'Porte', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    const [u] = await db.select().from(users).where(eq(users.email, 'door@test.dev'))
    await db.insert(storeMembers).values({ storeId, userId: u!.id, role: 'door', options: { viewRevenue: false, exportData: false, viewAttendees: false, addTickets: false } })
    const door = new Client()
    await door.post('/api/auth/login', { email: 'door@test.dev', password: 'motdepasse-solide' })
    expect((await door.get(`/api/stores/${storeId}/tickets/events`)).status).toBe(200)
    expect((await door.get(`/api/stores/${storeId}/tickets/events/${productId}`)).status).toBe(403)
    expect((await door.post(`/api/stores/${storeId}/tickets/events/${productId}/manual`, { quantity: 1, kind: 'invite', name: 'Invité', phone: '+22961000999' })).status).toBe(403)
    expect((await door.get(`/api/stores/${storeId}/orders`)).status).toBe(403)

    await db.update(storeMembers).set({ options: { viewRevenue: false, exportData: false, viewAttendees: true, addTickets: true } }).where(eq(storeMembers.userId, u!.id))
    const list = await door.get(`/api/stores/${storeId}/tickets/events/${productId}`)
    expect(list.status).toBe(200)
    expect(list.body.tickets.length).toBeGreaterThan(0)
    expect(list.body.tickets.every((x: { customerPhone: unknown; customerEmail: unknown; orderNumber: unknown; holderName: unknown }) => x.customerPhone === null && x.customerEmail === null && x.orderNumber === null)).toBe(true)
    expect((await door.post(`/api/stores/${storeId}/tickets/events/${productId}/manual`, { quantity: 1, kind: 'invite', name: 'Invité VIP', phone: '+22961000999' })).status).toBe(201)
    expect((await door.get(`/api/stores/${storeId}/orders`)).status).toBe(403)
  })
})
