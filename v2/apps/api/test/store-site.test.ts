import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { app } from '../src/app'
import { db } from '../src/db/client'
import { users } from '../src/db/schema'
import { setSetting } from '../src/services/platform'
import { Client } from './helpers'

const owner = new Client()
const visitor = new Client()
let storeId = ''
let productId = ''
const base = () => `/api/stores/${storeId}/site`
const home = () => visitor.get('/api/v1/stores/site-kofi')

const draft = (sections: unknown[], extra: Record<string, unknown> = {}) => ({ logo: 'https://cdn.test/logo.webp', home: { sections }, ...extra })

describe('store site (beta): home page in sections', () => {
  beforeAll(async () => {
    await db.insert(users).values({ email: 'site@test.dev', name: 'Kofi Site', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'site@test.dev', password: 'motdepasse-solide' })
    storeId = (await owner.post('/api/stores', { name: 'Site Kofi', slug: 'site-kofi', kind: 'digital' })).body.id
    const p = await owner.post(`/api/stores/${storeId}/products`, {
      type: 'digital',
      name: 'Ebook Excel',
      isActive: true,
      price: 6560,
      delivery: { type: 'external_url', url: 'https://x.test/ebook' },
      content: { testimonials: [{ name: 'Awa', city: 'Lomé', rating: 5, text: 'Très clair, merci' }, { name: 'Koffi', rating: 2, text: 'Bof' }] },
    })
    productId = p.body.id
  })
  afterAll(async () => {
    await setSetting('site.enabled', null)
  })

  test('closed by default: the editor answers 403, the home page stays classic', async () => {
    const r = await owner.get(base())
    expect(r.status).toBe(403)
    expect(r.body.code).toBe('site_beta_closed')
    expect((await home()).body.site).toBeNull()
  })

  test('opened for the account: the draft starts with the full catalog, as today', async () => {
    await db.update(users).set({ features: { siteBuilder: true } }).where(eq(users.email, 'site@test.dev'))
    const r = await owner.get(base())
    expect(r.status).toBe(200)
    expect(r.body.published).toBeNull()
    expect(r.body.draft.home.sections).toEqual([expect.objectContaining({ id: 'catalog', type: 'products', source: 'all', layout: 'grid' })])
    expect(r.body.preview.token).toMatch(/^\d+\.[\w-]+$/)
    expect((await owner.get('/api/auth/me')).body.features.siteBuilder).toBe(true)
  })

  test('draft saved and cleaned: scripts removed, unsafe images and links refused, duplicate ids fixed', async () => {
    const bad = await owner.put(base(), draft([{ id: 'a', type: 'slideshow', slides: [{ image: 'https://cdn.test/1.webp', button: { label: 'Voir', link: 'javascript:alert(1)' } }] }]))
    expect(bad.status).toBe(422)

    const r = await owner.put(
      base(),
      draft([
        { id: 'hero', type: 'slideshow', slides: [{ image: 'https://cdn.test/1.webp', imageMobile: 'http://insecure.test/2.webp', title: 'Nouvelle collection', button: { label: 'Découvrir', link: '/p/abc' } }] },
        { id: 'story', type: 'imageText', title: 'Notre histoire', html: '<p>Née à Niamey</p><script>alert(1)</script><img src="x" onerror="alert(1)">', image: 'https://cdn.test/me.webp' },
        { id: 'story', type: 'faq', items: [{ q: 'Livraison ?', a: 'Partout' }] },
        { id: 'reviews', type: 'testimonials' },
        { id: 'catalog', type: 'products' },
      ]),
    )
    expect(r.status).toBe(200)
    const [hero, story, faq] = r.body.draft.home.sections
    expect(hero.slides[0]).toMatchObject({ image: 'https://cdn.test/1.webp', imageMobile: null, button: { label: 'Découvrir', link: '/p/abc' } })
    expect(story.html).toContain('<p>Née à Niamey</p>')
    expect(story.html).not.toContain('script')
    expect(story.html).not.toContain('onerror')
    expect(faq.id).not.toBe('story')
    expect(r.body.published).toBeNull()
  })

  test('customers do not see the draft; the preview link does, never cached', async () => {
    expect((await home()).body.site).toBeNull()
    const token = (await owner.get(base())).body.preview.token
    const res = await app.request(`/api/v1/stores/site-kofi?site_preview=${encodeURIComponent(token)}`)
    expect(res.headers.get('cache-control')).toBe('no-store')
    const body = (await res.json()) as any
    expect(body.site.preview).toBe(true)
    expect(body.site.site.home.sections.map((s: any) => s.type)).toEqual(['slideshow', 'imageText', 'faq', 'testimonials', 'products'])
    // A forged token shows the classic page.
    expect((await visitor.get('/api/v1/stores/site-kofi?site_preview=9999999999.forged')).body.site).toBeNull()
  })

  test('published: customers see it, with reviews gathered from products (good ratings only)', async () => {
    const r = await owner.post(`${base()}/publish`)
    expect(r.status).toBe(200)
    expect(r.body.publishedAt).not.toBeNull()
    const pub = (await home()).body.site
    expect(pub.preview).toBe(false)
    expect(pub.site.logo).toBe('https://cdn.test/logo.webp')
    expect(pub.site.home.sections).toHaveLength(5)
    expect(pub.testimonials).toEqual([{ name: 'Awa', city: 'Lomé', rating: 5, text: 'Très clair, merci', productId, productName: 'Ebook Excel' }])
  })

  test('new draft changes stay hidden until published; discard brings back the published copy', async () => {
    await owner.put(base(), draft([{ id: 'only', type: 'richText', html: '<p>Brouillon</p>' }]))
    expect((await home()).body.site.site.home.sections).toHaveLength(5)
    const d = await owner.post(`${base()}/discard`)
    expect(d.body.draft.home.sections).toHaveLength(5)
  })

  test('back to the classic page; closing the beta for the account also hides the site', async () => {
    await owner.post(`${base()}/publish`)
    expect((await owner.post(`${base()}/unpublish`)).body.published).toBeNull()
    expect((await home()).body.site).toBeNull()

    await owner.post(`${base()}/publish`)
    await db.update(users).set({ features: {} }).where(eq(users.email, 'site@test.dev'))
    expect((await home()).body.site).toBeNull()
    expect((await owner.get(base())).status).toBe(403)

    // Opened for everyone by the super admin.
    await setSetting('site.enabled', true)
    expect((await home()).body.site.site.home.sections).toHaveLength(5)
  })
})
