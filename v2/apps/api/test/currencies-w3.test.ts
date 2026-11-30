import { describe, expect, test } from 'bun:test'
import { COUNTRY_CURRENCY, timezoneForCountry } from '@zuri/shared'
import { db } from '../src/db/client'
import { users } from '../src/db/schema'
import { phoneForMeta } from '../src/services/notify'
import { roundMoney } from '../src/services/pricing'
import { Client } from './helpers'

/** Un vendeur par boutique (la limite de boutiques par formule ne doit pas gêner le test). */
async function seller(email: string) {
  const owner = new Client()
  await db.insert(users).values({ email, name: 'W3', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
  await owner.post('/api/auth/login', { email, password: 'motdepasse-solide' })
  return owner
}

/** Vague 3 (reste des marchés du commerce en ligne) : boutique dans la monnaie locale, arrondis justes, numéros au format Meta. */
describe('devises de la vague 3', () => {
  test('boutiques en yens, en réals brésiliens et en livres turques', async () => {
    const tokyo = await (await seller('w3-jp@test.dev')).post('/api/stores', { name: 'Tokyo Shop', slug: 'tokyo-shop', currency: 'JPY', country: 'JP' })
    expect(tokyo.status).toBe(201)
    expect(tokyo.body.currency).toBe('JPY')
    expect(tokyo.body.timezone).toBe('Asia/Tokyo')

    const sp = await (await seller('w3-br@test.dev')).post('/api/stores', { name: 'Sao Paulo Shop', slug: 'sao-paulo-shop', currency: 'BRL', country: 'BR' })
    expect(sp.status).toBe(201)
    expect(sp.body.timezone).toBe('America/Sao_Paulo')

    const owner = await seller('w3-tr@test.dev')
    const ist = await owner.post('/api/stores', { name: 'Istanbul Shop', slug: 'istanbul-shop', currency: 'TRY', country: 'TR' })
    expect(ist.status).toBe(201)
    expect(ist.body.currency).toBe('TRY')

    // Sans centimes : yen, won, couronne islandaise, guarani, sum.
    expect(roundMoney(2_980.4, 'JPY')).toBe(2_980)
    expect(roundMoney(39_900.6, 'KRW')).toBe(39_901)
    expect(roundMoney(4_990.5, 'ISK')).toBe(4_991)
    expect(roundMoney(149_000.2, 'PYG')).toBe(149_000)
    expect(roundMoney(259_000.7, 'UZS')).toBe(259_001)
    // Au centime : réal, livre turque, livre sterling, franc suisse.
    expect(roundMoney(129.904, 'BRL')).toBe(129.9)
    expect(roundMoney(499.996, 'TRY')).toBe(500)
    expect(roundMoney(19.994, 'GBP')).toBe(19.99)
    expect(roundMoney(49.956, 'CHF')).toBe(49.96)

    // Devise proposée selon le pays : euro au Monténégro, dollar au Salvador, au Panama et au Liban.
    expect(COUNTRY_CURRENCY.ME).toBe('EUR')
    expect(COUNTRY_CURRENCY.SV).toBe('USD')
    expect(COUNTRY_CURRENCY.PA).toBe('USD')
    expect(COUNTRY_CURRENCY.LB).toBe('USD')
    expect(COUNTRY_CURRENCY.GB).toBe('GBP')
    expect(timezoneForCountry('nz')).toBe('Pacific/Auckland')

    // Numéros nationaux au format international attendu par Meta.
    expect(phoneForMeta('090 1234 5678', 'JP')).toBe('819012345678')
    expect(phoneForMeta('(11) 91234-5678', 'BR')).toBe('5511912345678')
    expect(phoneForMeta('393 123 4567', 'IT')).toBe('393931234567')
    expect(phoneForMeta('8 701 123 4567', 'KZ')).toBe('77011234567')
    expect(phoneForMeta('555 1234', 'JM')).toBe('18765551234')
    expect(phoneForMeta('(212) 555-1234', 'US')).toBe('12125551234')

    // Devise toujours refusée hors liste (pays exclus).
    expect((await owner.post('/api/stores', { name: 'Faux', slug: 'faux-irr', currency: 'IRR' })).status).toBe(422)
  })
})
