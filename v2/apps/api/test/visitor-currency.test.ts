import { describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { orders, users } from '../src/db/schema'
import { currencyEligible, productFactor } from '../src/services/visitor-currency'
import { Client } from './helpers'

const owner = new Client()
const visitor = new Client()
let storeId = ''
let fixedId = ''
let plainId = ''
let zoneId = 0

// EUR et FCFA sont liés par une parité fixe (655,957) : les montants attendus ne dépendent d'aucun flux de taux.
const PEG = 655.957

describe('prix dans la devise du visiteur', () => {
  test('mise en place : boutique en FCFA, un produit avec un prix fixé en EUR, un sans', async () => {
    await db.insert(users).values({ email: 'devise@test.dev', name: 'Devise', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'devise@test.dev', password: 'motdepasse-solide' })
    storeId = (await owner.post('/api/stores', { name: 'Devise Shop', slug: 'devise-shop', currency: 'XOF' })).body.id
    const fixed = await owner.post(`/api/stores/${storeId}/products`, { type: 'physical', name: 'Montre', isActive: true, price: 13000, currencyPrices: [{ currency: 'EUR', price: 19.9 }], offers: [{ id: 'x2', quantity: 2, price: 24000, label: '2 montres' }] })
    expect(fixed.status).toBe(201)
    fixedId = fixed.body.id
    plainId = (await owner.post(`/api/stores/${storeId}/products`, { type: 'physical', name: 'Sac', isActive: true, price: 13000 })).body.id
    zoneId = (await owner.post(`/api/stores/${storeId}/zones`, { name: 'Paris', country: 'FR', cities: [], fee: 2000, freeAbove: null, codAllowed: true, etaLabel: null, isActive: true, position: 0 })).body.id
  })

  test('prix fixé par le vendeur : affiché tel quel, offres et livraison suivent', async () => {
    const r = await visitor.get(`/api/v1/checkout/devise-shop/${fixedId}?cur=EUR&vcur=EUR`)
    expect(r.body.currency).toEqual({ current: 'EUR', store: 'XOF', options: ['XOF', 'EUR'], converted: false })
    expect(r.body.product.price).toMatchObject({ currency: 'EUR', effective: 19.9 })
    expect(r.body.product.offers[0].price).toBeCloseTo((24000 * 19.9) / 13000, 2)
    expect(r.body.zones[0].fee).toBeCloseTo(2000 / PEG, 2)
    // Sans demande : devise de la boutique, l'euro reste proposé au choix.
    const def = await visitor.get(`/api/v1/checkout/devise-shop/${fixedId}`)
    expect(def.body.currency.current).toBe('XOF')
    expect(def.body.currency.options).toEqual(['XOF', 'EUR'])
    expect(def.body.product.price.effective).toBe(13000)
  })

  test('conversion automatique décochée : pas de prix fixé, devise de la boutique', async () => {
    const r = await visitor.get(`/api/v1/checkout/devise-shop/${plainId}?cur=EUR&vcur=EUR`)
    expect(r.body.currency).toEqual({ current: 'XOF', store: 'XOF', options: ['XOF'], converted: false })
    expect(r.body.product.price.effective).toBe(13000)
  })

  test('conversion automatique cochée : taux du jour, signalé comme converti', async () => {
    expect((await owner.patch(`/api/stores/${storeId}`, { autoCurrency: true })).body.autoCurrency).toBe(true)
    const r = await visitor.get(`/api/v1/checkout/devise-shop/${plainId}?cur=EUR&vcur=EUR`)
    expect(r.body.currency).toMatchObject({ current: 'EUR', options: ['XOF', 'EUR'], converted: true })
    expect(r.body.product.price.effective).toBeCloseTo(13000 / PEG, 2)
    // Le prix fixé passe toujours avant la conversion.
    expect((await visitor.get(`/api/v1/checkout/devise-shop/${fixedId}?cur=EUR`)).body.product.price.effective).toBe(19.9)
    // Catalogue : chaque produit dans la devise du visiteur.
    const cat = await visitor.get('/api/v1/stores/devise-shop?cur=EUR&vcur=EUR')
    const prices = Object.fromEntries((cat.body.products as { id: string; price: { effective: number; currency: string } }[]).map((p) => [p.id, p.price]))
    expect(prices[fixedId]).toMatchObject({ currency: 'EUR', effective: 19.9 })
    expect(prices[plainId]!.currency).toBe('EUR')
  })

  test('commande en EUR : montants recalculés par le serveur, taux figé vers le FCFA', async () => {
    const r = await visitor.post('/api/v1/orders', { storeSlug: 'devise-shop', productId: fixedId, quantity: 1, currency: 'EUR', deliveryZoneId: zoneId, customerName: 'Awa', customerPhone: '+33612345678', city: 'Paris', address: 'Rue 1' })
    expect(r.status).toBe(201)
    expect(r.body.order.currency).toBe('EUR')
    expect(r.body.order.total).toBeCloseTo(19.9 + Math.round((2000 / PEG) * 100) / 100, 2)
    const [o] = await db.select().from(orders).where(eq(orders.accessToken, r.body.order.token))
    expect(Number(o!.fxRate)).toBeCloseTo(PEG, 2)
    // Offre par quantité : même rapport que le prix fixé.
    const two = await visitor.post('/api/v1/orders', { storeSlug: 'devise-shop', productId: fixedId, offerId: 'x2', quantity: 2, currency: 'EUR', customerName: 'Awa', customerPhone: '+33612345678', city: 'Paris', address: 'Rue 1' })
    expect(two.body.order.total).toBeCloseTo((24000 * 19.9) / 13000, 2)
  })

  test('devise demandée indisponible : commande dans la devise de la boutique', async () => {
    await owner.patch(`/api/stores/${storeId}`, { autoCurrency: false })
    const r = await visitor.post('/api/v1/orders', { storeSlug: 'devise-shop', productId: plainId, quantity: 1, currency: 'EUR', customerName: 'Awa', customerPhone: '+22990000000', city: 'Cotonou', address: 'Rue 1' })
    expect(r.status).toBe(201)
    expect(r.body.order).toMatchObject({ currency: 'XOF', total: 13000 })
  })

  test('code promo en montant fixe converti dans la devise du client', async () => {
    await owner.post(`/api/stores/${storeId}/promo-codes`, { code: 'moins1000', type: 'fixed', value: 1000 })
    const r = await visitor.post('/api/v1/promo/check', { storeSlug: 'devise-shop', productId: fixedId, code: 'MOINS1000', subtotal: 19.9, currency: 'EUR' })
    expect(r.body.ok).toBe(true)
    expect(r.body.discount).toBeCloseTo(1000 / PEG, 2)
  })

  test('seuls les paiements qui acceptent une autre devise en profitent', () => {
    const p = (method: string, platform?: string) => ({ payment: { method, integration: platform ? { platform } : null } }) as Parameters<typeof currencyEligible>[0]
    expect(currencyEligible(p('cod'), false)).toBe(true)
    expect(currencyEligible(p('native'), true)).toBe(true) // Payment Orchestrator
    expect(currencyEligible(p('native'), false)).toBe(false) // FeexPay, FedaPay… : devise locale
    expect(currencyEligible(p('integration', 'chariow'), true)).toBe(false) // prix fixé chez Chariow
    expect(currencyEligible(p('integration', 'selar'), true)).toBe(true)
    const prod = { price: 13000, baseCurrency: 'XOF', currencyPrices: [{ currency: 'EUR', price: 19.9 }] }
    expect(productFactor(prod, 'EUR', {}, false)! * 13000).toBeCloseTo(19.9, 6)
    // Taux inconnu : jamais un faux taux de 1.
    expect(productFactor(prod, 'GHS', { XOF: 600 }, true)).toBeNull()
  })
})

describe('menu des devises du site et devise choisie par le client', () => {
  const o = new Client()
  const guest = new Client()
  let sid = ''
  let plain = ''
  test('mise en place : boutique en FCFA, prix fixé en EUR sur un produit', async () => {
    await db.insert(users).values({ email: 'menu-devise@test.dev', name: 'Menu', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await o.post('/api/auth/login', { email: 'menu-devise@test.dev', password: 'motdepasse-solide' })
    sid = (await o.post('/api/stores', { name: 'Menu Devise', slug: 'menu-devise', currency: 'XOF' })).body.id
    await o.post(`/api/stores/${sid}/products`, { type: 'physical', name: 'Brume', isActive: true, price: 8900, currencyPrices: [{ currency: 'EUR', price: 13.8 }] })
    plain = (await o.post(`/api/stores/${sid}/products`, { type: 'physical', name: 'Savon', isActive: true, price: 6500 })).body.id
  })

  test('sans conversion automatique : le menu propose la boutique et les devises fixées', async () => {
    const r = await guest.get('/api/v1/stores/menu-devise?cur=XOF&vcur=XOF')
    expect(r.body.currencyMenu).toEqual({ list: ['XOF', 'EUR'], current: 'XOF', auto: 'XOF' })
    // Un visiteur en France : l'euro par défaut.
    expect((await guest.get('/api/v1/stores/menu-devise?cur=EUR&vcur=EUR')).body.currencyMenu).toMatchObject({ current: 'EUR', auto: 'EUR' })
  })

  test('avec conversion automatique : une devise choisie hors de son pays est appliquée partout', async () => {
    await o.patch(`/api/stores/${sid}`, { autoCurrency: true })
    // Visiteur au Bénin (FCFA) qui choisit l'euro dans le menu.
    const cat = await guest.get('/api/v1/stores/menu-devise?cur=EUR&vcur=XOF')
    expect(cat.body.currencyMenu.current).toBe('EUR')
    expect(cat.body.currencyMenu.auto).toBe('XOF')
    expect(cat.body.currencyMenu.list).toContain('EUR')
    expect(cat.body.currencyMenu.list[0]).toBe('XOF')
    for (const p of cat.body.products as { price: { currency: string } }[]) expect(p.price.currency).toBe('EUR')
    const page = await guest.get(`/api/v1/checkout/menu-devise/${plain}?cur=EUR&vcur=XOF`)
    expect(page.body.currency.current).toBe('EUR')
    expect(page.body.currencyMenu.current).toBe('EUR')
    // Le panier suit la même devise.
    const cart = await guest.post('/api/v1/cart/lines', { storeSlug: 'menu-devise', currency: 'EUR', items: [{ productId: plain, quantity: 1 }] })
    expect(cart.body[0].currency).toBe('EUR')
  })

  test('une devise inconnue ou fantaisiste retombe sur la devise du pays', async () => {
    const r = await guest.get('/api/v1/stores/menu-devise?cur=ZZZ&vcur=EUR')
    expect(r.body.currencyMenu.current).toBe('EUR')
    const p = await guest.get(`/api/v1/checkout/menu-devise/${plain}?cur=ZZZ&vcur=EUR`)
    expect(p.body.currency.current).toBe('XOF')
  })
})
