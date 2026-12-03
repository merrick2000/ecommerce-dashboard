import { describe, expect, test } from 'bun:test'
import { db } from '../src/db/client'
import { users } from '../src/db/schema'
import { roundMoney } from '../src/services/pricing'
import { Client } from './helpers'

/** Nouvelles devises (pays où pawaPay encaisse déjà) : boutique dans la monnaie locale, arrondis justes. */
describe('devises d’Afrique de l’Est et australe', () => {
  test('boutique en shillings tanzaniens, prix sans centimes', async () => {
    const owner = new Client()
    await db.insert(users).values({ email: 'tzs@test.dev', name: 'TZ', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'tzs@test.dev', password: 'motdepasse-solide' })
    const r = await owner.post('/api/stores', { name: 'Dar Shop', slug: 'dar-shop', currency: 'TZS', country: 'TZ' })
    expect(r.status).toBe(201)
    expect(r.body.currency).toBe('TZS')
    expect(roundMoney(12_500.6, 'TZS')).toBe(12_501)
    expect(roundMoney(9_999.4, 'UGX')).toBe(9_999)
    expect(roundMoney(150.255, 'ETB')).toBe(150.26)
    expect((await owner.post('/api/stores', { name: 'Faux', slug: 'faux-zar', currency: 'ZAR' })).status).toBe(422)
  })
})
