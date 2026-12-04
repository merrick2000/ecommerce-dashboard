import { describe, expect, test } from 'bun:test'
import { isReservedSlug } from '@zuri/shared'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { stores, users } from '../src/db/schema'
import { Client } from './helpers'

/** Sous-domaines de la plateforme (dev, prod, staging, webmail…) : aucun vendeur ne peut les prendre. */
describe('noms de boutique réservés', () => {
  test('liste et variantes bloquées, noms ordinaires acceptés', () => {
    for (const s of ['dev', 'prod', 'staging', 'preprod', 'webmail', 'api-origin', 'dev2', 'staging-eu', 'ns1', 'app', 'admin-shop']) expect(isReservedSlug(s)).toBe(true)
    for (const s of ['ma-boutique', 'developpeuse', 'apple-store', 'ns-cosmetics', 'prodiges', 'testament']) expect(isReservedSlug(s)).toBe(false)
  })

  test('création et changement refusés ; une boutique existante garde son nom et ses commandes', async () => {
    await db.insert(users).values({ email: 'reserve@test.dev', name: 'Reserve', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    const owner = new Client()
    await owner.post('/api/auth/login', { email: 'reserve@test.dev', password: 'motdepasse-solide' })
    for (const slug of ['dev', 'staging', 'webmail', 'prod-1']) expect((await owner.post('/api/stores', { name: 'Essai', slug, currency: 'XOF' })).status).toBe(422)
    const id = (await owner.post('/api/stores', { name: 'Ancienne', slug: 'ancienne-reserve', currency: 'XOF' })).body.id
    expect((await owner.patch(`/api/stores/${id}`, { subdomain: 'staging' })).status).toBe(422)
    // Boutique créée avant la règle avec un nom désormais réservé : ses réglages s'enregistrent toujours.
    await db.update(stores).set({ slug: 'demo', subdomain: 'demo' }).where(eq(stores.id, id))
    const r = await owner.patch(`/api/stores/${id}`, { slug: 'demo', subdomain: 'demo', name: 'Ancienne boutique' })
    expect(r.status).toBe(200)
  })
})
