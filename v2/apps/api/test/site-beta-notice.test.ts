import { describe, expect, test, beforeAll } from 'bun:test'
import { and, eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { onboardingEmails, users } from '../src/db/schema'
import { siteBetaEmail } from '../src/services/site-beta-notice'
import { Client } from './helpers'

const admin = new Client()
const hash = () => Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' })
let sellerId = 0
const claims = () => db.select().from(onboardingEmails).where(and(eq(onboardingEmails.userId, sellerId), eq(onboardingEmails.kind, 'site_beta')))

describe('store site beta: welcome email when the admin opens it', () => {
  beforeAll(async () => {
    await db.insert(users).values({ email: 'beta-admin@test.dev', name: 'Admin', isPlatformAdmin: true, passwordHash: await hash() }).onConflictDoNothing()
    const [s] = await db.insert(users).values({ email: 'beta-seller@test.dev', name: 'Aïcha Diallo', passwordHash: await hash() }).returning({ id: users.id })
    sellerId = s!.id
    await admin.post('/api/auth/login', { email: 'beta-admin@test.dev', password: 'motdepasse-solide' })
  })

  test('another feature does not send it', async () => {
    expect((await admin.patch(`/api/admin/users/${sellerId}`, { features: { cart: true } })).status).toBe(200)
    expect((await claims()).length).toBe(0)
  })

  test('opening the beta sends it once, even if toggled again', async () => {
    expect((await admin.patch(`/api/admin/users/${sellerId}`, { features: { cart: true, siteBuilder: true } })).status).toBe(200)
    expect((await claims()).length).toBe(1)
    await admin.patch(`/api/admin/users/${sellerId}`, { features: { siteBuilder: false } })
    await admin.patch(`/api/admin/users/${sellerId}`, { features: { siteBuilder: true } })
    expect((await claims()).length).toBe(1)
  })

  test('content: first name, store name escaped, link to the editor, both languages', () => {
    const fr = siteBetaEmail({ lang: 'fr', name: 'Aïcha Diallo', storeName: 'Maison <b>Aïcha</b>', appUrl: 'https://app.test' })
    expect(fr.subject).toContain('site de boutique')
    expect(fr.html).toContain('Bonjour Aïcha,')
    expect(fr.html).toContain('Maison &lt;b&gt;Aïcha&lt;/b&gt;')
    expect(fr.html).toContain('href="https://app.test/site"')
    expect(fr.html).not.toMatch(/[—–]/)
    const en = siteBetaEmail({ lang: 'en', name: 'Ama', storeName: null, appUrl: 'https://app.test' })
    expect(en.html).toContain('Your store can now have its own website.')
    expect(en.html).not.toMatch(/[—–]/)
  })
})
