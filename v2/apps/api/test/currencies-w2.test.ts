import { describe, expect, test } from 'bun:test'
import { COUNTRY_CURRENCY, timezoneForCountry } from '@zuri/shared'
import { db } from '../src/db/client'
import { users } from '../src/db/schema'
import { roundMoney } from '../src/services/pricing'
import { Client } from './helpers'

/** Un vendeur par boutique (la limite de boutiques par formule ne doit pas gêner le test). */
async function seller(email: string) {
  const owner = new Client()
  await db.insert(users).values({ email, name: 'W2', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
  await owner.post('/api/auth/login', { email, password: 'motdepasse-solide' })
  return owner
}

/** Vague 2 (grands marchés du paiement à la livraison) : boutique dans la monnaie locale, arrondis justes. */
describe('devises de la vague 2', () => {
  test('boutiques en dirhams, en pesos colombiens et en roupies indonésiennes', async () => {
    const owner = await seller('w2-ae@test.dev')
    const dubai = await owner.post('/api/stores', { name: 'Dubai Shop', slug: 'dubai-shop', currency: 'AED', country: 'AE' })
    expect(dubai.status).toBe(201)
    expect(dubai.body.currency).toBe('AED')
    expect(dubai.body.timezone).toBe('Asia/Dubai')

    const bogota = await (await seller('w2-co@test.dev')).post('/api/stores', { name: 'Bogota Shop', slug: 'bogota-shop', currency: 'COP', country: 'CO' })
    expect(bogota.status).toBe(201)
    expect(bogota.body.currency).toBe('COP')

    const jakarta = await (await seller('w2-id@test.dev')).post('/api/stores', { name: 'Jakarta Shop', slug: 'jakarta-shop', currency: 'IDR', country: 'ID' })
    expect(jakarta.status).toBe(201)
    expect(jakarta.body.timezone).toBe('Asia/Jakarta')

    // Sans centimes : peso colombien et chilien, roupie indonésienne, dong, forint.
    expect(roundMoney(89_900.4, 'COP')).toBe(89_900)
    expect(roundMoney(149_999.6, 'IDR')).toBe(150_000)
    expect(roundMoney(19_990.5, 'CLP')).toBe(19_991)
    expect(roundMoney(250_000.2, 'VND')).toBe(250_000)
    expect(roundMoney(4_990.7, 'HUF')).toBe(4_991)
    // Au centime : dirham, peso mexicain ; 2 décimales aussi pour le dinar koweïtien (montants en numeric(12,2)).
    expect(roundMoney(99.999, 'AED')).toBe(100)
    expect(roundMoney(349.555, 'MXN')).toBe(349.56)
    expect(roundMoney(12.3456, 'KWD')).toBe(12.35)

    // Devise proposée selon le pays : euro en Bulgarie (depuis 2026), dollar en Équateur.
    expect(COUNTRY_CURRENCY.BG).toBe('EUR')
    expect(COUNTRY_CURRENCY.EC).toBe('USD')
    expect(COUNTRY_CURRENCY.SA).toBe('SAR')
    expect(timezoneForCountry('mx')).toBe('America/Mexico_City')

    // Devise toujours refusée hors liste.
    expect((await owner.post('/api/stores', { name: 'Faux', slug: 'faux-try', currency: 'TRY' })).status).toBe(422)
  })
})
