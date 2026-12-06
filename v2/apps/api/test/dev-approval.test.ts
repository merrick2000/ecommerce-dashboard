import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { users } from '../src/db/schema'
import { devGate, IS_DEV_ENV } from '../src/lib/dev-env'
import { env } from '../src/lib/env'
import { Client } from './helpers'

/** Environnement de test (zurisell.dev) : un nouveau compte attend la validation d'un administrateur. */
describe('validation manuelle des inscriptions (dev uniquement)', () => {
  const previous = env.REGISTRATION_OPEN
  beforeAll(() => {
    devGate.manualApproval = true
    env.REGISTRATION_OPEN = 'true'
  })
  afterAll(() => {
    devGate.manualApproval = IS_DEV_ENV
    env.REGISTRATION_OPEN = previous
  })

  test('jamais active hors zurisell.dev', () => {
    expect(IS_DEV_ENV).toBe(false)
  })

  test('inscription en attente, connexion refusée, puis validée par un administrateur', async () => {
    await db.insert(users).values({ email: `admin-val-${Date.now()}@test.dev`, name: 'Admin', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }), isPlatformAdmin: true }).onConflictDoNothing()
    const email = `attente-${Date.now()}@test.dev`
    const seller = new Client()
    const r = await seller.post('/api/auth/register', { name: 'Vendeur En Attente', email, password: 'motdepasse-solide' })
    expect(r.status).toBe(403)
    expect(r.body.code).toBe('account_pending')
    expect((await seller.get('/api/auth/me')).status).toBe(401)
    const login = await new Client().post('/api/auth/login', { email, password: 'motdepasse-solide' })
    expect(login.status).toBe(403)
    expect(login.body.code).toBe('account_pending')

    // Validation : le compte est réactivé, la connexion passe.
    await db.update(users).set({ disabledAt: null }).where(eq(users.email, email))
    expect((await new Client().post('/api/auth/login', { email, password: 'motdepasse-solide' })).status).toBe(200)
  })
})
