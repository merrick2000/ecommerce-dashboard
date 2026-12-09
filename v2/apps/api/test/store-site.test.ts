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

  test('pages: own pages under /pages, system addresses renamable, reserved or duplicate addresses refused', async () => {
    const page = { id: 'about', slug: 'a-propos', title: 'À propos', sections: [{ id: 'r', type: 'testimonials' }, { id: 't', type: 'richText', html: '<p>Bonjour</p><script>x()</script>' }] }
    const ok = await owner.put(base(), {
      ...draft([{ id: 'catalog', type: 'products' }]),
      homePageId: 'about',
      system: { shop: { slug: 'boutique' }, cart: { slug: 'panier' }, contact: { slug: 'contact' }, collections: { slug: 'collections' } },
      pages: [page],
      nav: { header: [{ id: 'a', label: 'Notre histoire', target: { kind: 'page', ref: 'about' }, children: [{ id: 'b', label: 'Robes', target: { kind: 'collection', ref: 'Robes' } }] }], footer: { columns: [{ id: 'c', title: 'Infos', links: [{ id: 'd', label: 'Contact', target: { kind: 'contact' } }] }], text: 'Fait main à Niamey' } },
    })
    expect(ok.status).toBe(200)
    expect(ok.body.draft.system.shop.slug).toBe('boutique')
    expect(ok.body.draft.pages[0].sections[1].html).not.toContain('script')
    expect(ok.body.draft.nav.header[0].children[0].target).toEqual({ kind: 'collection', ref: 'Robes' })

    const reserved = await owner.put(base(), { ...ok.body.draft, system: { ...ok.body.draft.system, shop: { slug: 'order' } } })
    expect(reserved.status).toBe(422)
    const twice = await owner.put(base(), { ...ok.body.draft, system: { ...ok.body.draft.system, cart: { slug: 'boutique' } } })
    expect(twice.status).toBe(422)
    const samePage = await owner.put(base(), { ...ok.body.draft, pages: [page, { ...page, id: 'other' }] })
    expect(samePage.status).toBe(422)
    const lostHome = await owner.put(base(), { ...ok.body.draft, homePageId: 'gone' })
    expect(lostHome.status).toBe(422)

    // Reviews are gathered when a page (not only the home) shows them.
    const token = (await owner.get(base())).body.preview.token
    const pv = (await visitor.get(`/api/v1/stores/site-kofi?site_preview=${encodeURIComponent(token)}`)).body.site
    expect(pv.site.homePageId).toBe('about')
    expect(pv.testimonials).toHaveLength(1)
  })

  test('a site saved before pages existed still loads, with the default menu', async () => {
    const r = await owner.put(base(), draft([{ id: 'catalog', type: 'products' }]))
    expect(r.body.draft.nav.header.map((n: any) => n.target.kind)).toEqual(['home', 'shop', 'contact'])
    expect(r.body.draft.system).toMatchObject({ shop: { slug: 'shop' }, cart: { slug: 'cart' }, contact: { slug: 'contact' }, collections: { slug: 'collections' } })
    expect(r.body.draft.pages).toEqual([])
    await owner.post(`${base()}/discard`)
  })

  test('products one page at a time, by category; lite store data without the product list', async () => {
    for (const [name, category] of [['Robe A', 'Robes'], ['Robe B', 'Robes'], ['Sac C', 'Sacs']]) {
      const r = await owner.post(`/api/stores/${storeId}/products`, { type: 'digital', name, category, isActive: true, price: 5000, delivery: { type: 'external_url', url: 'https://x.test/f' } })
      expect(r.status).toBe(201)
    }
    const p1 = (await visitor.get('/api/v1/stores/site-kofi/products?pageSize=2&page=1')).body
    expect(p1).toMatchObject({ total: 4, page: 1, pageSize: 2, pages: 2, categories: ['Robes', 'Sacs'] })
    expect(p1.items.map((i: any) => i.name)).toEqual(['Sac C', 'Robe B'])
    const p2 = (await visitor.get('/api/v1/stores/site-kofi/products?pageSize=2&page=2')).body
    expect(p2.items.map((i: any) => i.name)).toEqual(['Robe A', 'Ebook Excel'])
    const robes = (await visitor.get('/api/v1/stores/site-kofi/products?category=Robes')).body
    expect(robes).toMatchObject({ total: 2, pages: 1 })
    expect((await visitor.get('/api/v1/stores/site-kofi/products?pageSize=500')).status).toBe(422)
    const lite = (await visitor.get('/api/v1/stores/site-kofi?lite=1')).body
    expect(lite.products).toEqual([])
    expect(lite.store.name).toBe('Site Kofi')
  })

  test('product pages get the published site header (logo, theme, menu, no sections), unless the seller turns it off', async () => {
    const pp = (await visitor.get(`/api/v1/checkout/site-kofi/${productId}`)).body
    expect(pp.site).toMatchObject({ logo: 'https://cdn.test/logo.webp', theme: { font: 'system', buttons: 'rounded', productHeader: true } })
    expect(pp.site.nav.header.length).toBeGreaterThan(0)
    expect(pp.site.home).toBeUndefined()
    expect(pp.site.pages.every((p: any) => p.sections.length === 0)).toBe(true)

    const d = (await owner.get(base())).body.draft
    expect((await owner.put(base(), { ...d, theme: { font: 'playfair', buttons: 'pill', productHeader: false } })).status).toBe(200)
    expect((await owner.put(base(), { ...d, theme: { font: 'comic-sans' } })).status).toBe(422)
    await owner.post(`${base()}/publish`)
    expect((await visitor.get(`/api/v1/checkout/site-kofi/${productId}`)).body.site).toBeNull()
    expect((await home()).body.site.site.theme).toEqual({ font: 'playfair', buttons: 'pill', productHeader: false })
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

describe('store site (beta): header bar settings', () => {
  test('defaults for old sites, valid settings saved, bad colours refused', async () => {
    const { storeSiteSchema } = await import('@zuri/shared')
    const old = storeSiteSchema.parse({ home: { sections: [] } })
    expect(old.header).toMatchObject({ sticky: 'always', layout: 'classic', colors: 'light', transparent: false, shrink: true })
    expect(old.header.announcement.text).toBe('')
    const ok = storeSiteSchema.safeParse({ header: { sticky: 'reveal', layout: 'center', colors: 'custom', background: '#112233', foreground: '#ffffff', announcement: { text: 'Livraison offerte', link: { kind: 'shop', ref: '' } } } })
    expect(ok.success).toBe(true)
    expect(storeSiteSchema.safeParse({ header: { colors: 'custom', background: 'red' } }).success).toBe(false)
    expect(storeSiteSchema.safeParse({ header: { sticky: 'floating' } }).success).toBe(false)
  })
})
