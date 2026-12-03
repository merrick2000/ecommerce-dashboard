import { describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { users } from '../src/db/schema'
import { encryptJson } from '../src/lib/crypto'
import { Client } from './helpers'

/** Page Mon compte : profil, email (avec confirmation), mot de passe ; édition par le super admin. */
async function account(email: string, admin = false) {
  const [u] = await db
    .insert(users)
    .values({ email, name: 'Awa Diallo', isPlatformAdmin: admin, passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) })
    .returning()
  return u!
}

describe('profil', () => {
  test('nom, téléphone et pays modifiables, profil renvoyé par /me', async () => {
    await account('profil-1@test.dev')
    const c = new Client()
    await c.post('/api/auth/login', { email: 'profil-1@test.dev', password: 'motdepasse-solide' })
    const r = await c.patch('/api/auth/me', { name: 'Awa Koné', phone: '+229 01 23 45 67', country: 'bj' })
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({ name: 'Awa Koné', phone: '+229 01 23 45 67', country: 'BJ', googleLinked: false, avatarUrl: null })
  })

  test('email : mot de passe exigé, rien ne change avant le lien, puis confirmation', async () => {
    const u = await account('profil-2@test.dev')
    await account('deja-pris@test.dev')
    const c = new Client()
    await c.post('/api/auth/login', { email: 'profil-2@test.dev', password: 'motdepasse-solide' })
    expect((await c.post('/api/auth/me/email', { email: 'nouveau@test.dev', password: 'mauvais' })).status).toBe(400)
    expect((await c.post('/api/auth/me/email', { email: 'deja-pris@test.dev', password: 'motdepasse-solide' })).status).toBe(409)
    expect((await c.post('/api/auth/me/email', { email: 'nouveau@test.dev', password: 'motdepasse-solide' })).status).toBe(200)
    const [still] = await db.select().from(users).where(eq(users.id, u.id))
    expect(still!.email).toBe('profil-2@test.dev')

    const token = encryptJson({ u: u.id, from: 'profil-2@test.dev', to: 'nouveau@test.dev', x: Date.now() + 60_000 })
    const ok = await new Client().post('/api/auth/email/confirm', { token })
    expect(ok.body).toMatchObject({ ok: true, email: 'nouveau@test.dev' })
    // Le même lien ne resservira pas si l'adresse a encore changé ensuite.
    await db.update(users).set({ email: 'autre@test.dev' }).where(eq(users.id, u.id))
    expect((await new Client().post('/api/auth/email/confirm', { token })).status).toBe(400)
    const expired = encryptJson({ u: u.id, from: 'autre@test.dev', to: 'x@test.dev', x: Date.now() - 1 })
    expect((await new Client().post('/api/auth/email/confirm', { token: expired })).status).toBe(400)
  })

  test('mot de passe : ancien exigé, autres sessions déconnectées', async () => {
    await account('profil-3@test.dev')
    const a = new Client()
    const b = new Client()
    await a.post('/api/auth/login', { email: 'profil-3@test.dev', password: 'motdepasse-solide' })
    await b.post('/api/auth/login', { email: 'profil-3@test.dev', password: 'motdepasse-solide' })
    expect((await a.post('/api/auth/me/password', { current: 'faux', password: 'nouveau-mot-de-passe' })).status).toBe(400)
    expect((await a.post('/api/auth/me/password', { current: 'motdepasse-solide', password: 'nouveau-mot-de-passe' })).status).toBe(200)
    expect((await a.get('/api/auth/me')).status).toBe(200)
    expect((await b.get('/api/auth/me')).status).toBe(401)
    expect((await new Client().post('/api/auth/login', { email: 'profil-3@test.dev', password: 'nouveau-mot-de-passe' })).status).toBe(200)
  })

  test('super admin : modifie nom, email et pays d’un compte', async () => {
    await account('profil-admin@test.dev', true)
    const u = await account('profil-4@test.dev')
    const admin = new Client()
    await admin.post('/api/auth/login', { email: 'profil-admin@test.dev', password: 'motdepasse-solide' })
    const r = await admin.patch(`/api/admin/users/${u.id}`, { name: 'Moussa Traoré', email: 'Moussa@Test.dev', country: 'ml' })
    expect(r.status).toBe(200)
    const [x] = await db.select().from(users).where(eq(users.id, u.id))
    expect(x).toMatchObject({ name: 'Moussa Traoré', email: 'moussa@test.dev', country: 'ML' })
    expect((await admin.patch(`/api/admin/users/${u.id}`, { email: 'profil-admin@test.dev' })).status).toBe(409)
    expect((await admin.post(`/api/admin/users/${u.id}/password-link`, {})).body).toMatchObject({ ok: true })
  })
})
