/**
 * Store site (beta): the home page a seller builds from sections, plus the logo.
 * The seller edits a draft; customers only see the published copy. A store without a published
 * site, or whose owner lost access to the beta, keeps its classic home page.
 */
import { and, eq } from 'drizzle-orm'
import { categorySlug, defaultStoreSite, storeSiteSchema, type SiteSection, type StoreSite } from '@zuri/shared'
import { db } from '../db/client'
import { products, storeSites } from '../db/schema'
import { sanitizeHtml } from '../lib/sanitize'
import { checkPreviewToken, previewToken } from './preview'
import { publicUrl } from './storage'
import { storeSiteAllowed } from './platform'

/** Preview tokens are signed per store; the prefix keeps them apart from product preview tokens. */
const previewScope = (storeId: string) => `site:${storeId}`
export const sitePreviewToken = (storeId: string) => previewToken(previewScope(storeId))
export const checkSitePreview = (storeId: string, token: string | null | undefined) => checkPreviewToken(previewScope(storeId), token)

/** Only images served over https (our storage or a public address) are kept. */
const cleanImage = (url: string | null) => (url && /^https:\/\/[^\s"'<>]+$/i.test(url) ? url : null)

/** Safe HTML and images in one section. */
function cleanSection(s: SiteSection, id: string): SiteSection {
  switch (s.type) {
    case 'slideshow':
      return { ...s, id, slides: s.slides.map((sl) => ({ ...sl, image: cleanImage(sl.image), imageMobile: cleanImage(sl.imageMobile) })) }
    case 'video':
      return { ...s, id, cover: cleanImage(s.cover), url: /^https:\/\//i.test(s.url) ? s.url : '' }
    case 'categories':
      return { ...s, id, items: s.items.map((it) => ({ ...it, image: cleanImage(it.image) })) }
    case 'imageText':
      return { ...s, id, image: cleanImage(s.image), html: sanitizeHtml(s.html) }
    case 'richText':
      return { ...s, id, html: sanitizeHtml(s.html) }
    default:
      return { ...s, id }
  }
}

/** Unique ids inside one page, then cleanup of every section. */
function cleanSections(list: SiteSection[]): SiteSection[] {
  const seen = new Set<string>()
  return list.map((s, i) => {
    const id = seen.has(s.id) ? `${s.id}-${i}` : s.id
    seen.add(id)
    return cleanSection(s, id)
  })
}

/** Every section of a site, wherever it sits (home, system pages, the seller's pages). */
export const allSections = (site: StoreSite): SiteSection[] => [...site.home.sections, ...site.system.shop.sections, ...site.system.contact.sections, ...site.pages.flatMap((p) => p.sections)]

/** Server-side cleanup of what the editor sends: safe HTML, safe images, unique section ids. */
export function cleanSite(input: unknown): StoreSite {
  const site = storeSiteSchema.parse(input)
  return {
    ...site,
    logo: cleanImage(site.logo),
    home: { sections: cleanSections(site.home.sections) },
    system: {
      ...site.system,
      shop: { ...site.system.shop, sections: cleanSections(site.system.shop.sections) },
      contact: { ...site.system.contact, sections: cleanSections(site.system.contact.sections) },
    },
    collections: site.collections.map((c) => ({ ...c, image: cleanImage(c.image) })),
    pages: site.pages.map((p) => ({ ...p, sections: cleanSections(p.sections) })),
  }
}

export async function getSite(storeId: string) {
  const [row] = await db.select().from(storeSites).where(eq(storeSites.storeId, storeId)).limit(1)
  return {
    draft: row ? storeSiteSchema.parse(row.draft) : defaultStoreSite(),
    published: row?.published ? storeSiteSchema.parse(row.published) : null,
    publishedAt: row?.publishedAt?.toISOString() ?? null,
    updatedAt: row?.updatedAt.toISOString() ?? null,
  }
}

export async function saveDraft(storeId: string, input: unknown) {
  const draft = cleanSite(input)
  await db
    .insert(storeSites)
    .values({ storeId, draft })
    .onConflictDoUpdate({ target: storeSites.storeId, set: { draft, updatedAt: new Date() } })
  return getSite(storeId)
}

/** Customers now see the draft. */
export async function publishSite(storeId: string) {
  const { draft } = await getSite(storeId)
  const now = new Date()
  await db
    .insert(storeSites)
    .values({ storeId, draft, published: draft, publishedAt: now })
    .onConflictDoUpdate({ target: storeSites.storeId, set: { published: draft, publishedAt: now, updatedAt: now } })
  return getSite(storeId)
}

/** Back to the classic home page; the draft is kept for later. */
export async function unpublishSite(storeId: string) {
  await db.update(storeSites).set({ published: null, publishedAt: null, updatedAt: new Date() }).where(eq(storeSites.storeId, storeId))
  return getSite(storeId)
}

/** Drops unpublished changes: the draft becomes the published copy again (or the starting point). */
export async function discardDraft(storeId: string) {
  const { published } = await getSite(storeId)
  const draft = published ?? defaultStoreSite()
  await db.update(storeSites).set({ draft, updatedAt: new Date() }).where(eq(storeSites.storeId, storeId))
  return getSite(storeId)
}

export interface PublicTestimonial {
  name: string
  city: string | null
  rating: number
  text: string
  productId: string
  productName: string
}

/**
 * What the storefront renders on the home page: the published site (or the draft with a valid preview
 * token), with the reviews gathered from the store's active products. null: classic home page.
 */
export async function publicSite(storeId: string, previewTokenValue?: string | null): Promise<{ site: StoreSite; testimonials: PublicTestimonial[]; preview: boolean } | null> {
  const preview = checkSitePreview(storeId, previewTokenValue)
  if (!(await storeSiteAllowed(storeId))) return null
  const { draft, published } = await getSite(storeId)
  const site = preview ? draft : published
  if (!site) return null
  const wantsReviews = allSections(site).some((s) => s.type === 'testimonials' && s.visible)
  let testimonials: PublicTestimonial[] = []
  if (wantsReviews) {
    const rows = await db.select({ id: products.id, name: products.name, content: products.content }).from(products).where(and(eq(products.storeId, storeId), eq(products.isActive, true)))
    testimonials = rows
      .flatMap((p) => (p.content?.testimonials ?? []).map((r) => ({ name: r.name, city: r.city ?? null, rating: r.rating, text: r.text, productId: p.id, productName: p.name })))
      .filter((r) => r.text.trim() && r.rating >= 4)
      .slice(0, 12)
  }
  return { site: { ...site, logo: site.logo ? publicUrl(site.logo) : null }, testimonials, preview }
}

/** Public pages of a published site, for the store sitemap (the cart page is left out: nothing to index). */
export async function sitePagePaths(storeId: string, categories: string[]): Promise<{ paths: string[]; publishedAt: string | null }> {
  if (!(await storeSiteAllowed(storeId))) return { paths: [], publishedAt: null }
  const { published, publishedAt } = await getSite(storeId)
  if (!published) return { paths: [], publishedAt: null }
  const sys = published.system
  const paths = [`/${sys.shop.slug}`, `/${sys.contact.slug}`, ...published.pages.filter((p) => p.id !== published.homePageId).map((p) => `/pages/${p.slug}`), ...[...new Set(categories)].map((c) => `/${sys.collections.slug}/${categorySlug(c)}`)]
  return { paths, publishedAt }
}

/**
 * Header of a published site for product pages: logo, theme, menus and page addresses (no sections).
 * null: no published site, beta closed, or the seller keeps product pages without the menu.
 */
export async function productSiteHeader(storeId: string) {
  if (!(await storeSiteAllowed(storeId))) return null
  const { published } = await getSite(storeId)
  if (!published || !published.theme.productHeader) return null
  return {
    logo: published.logo ? publicUrl(published.logo) : null,
    logoHeight: published.logoHeight,
    theme: published.theme,
    header: published.header,
    nav: published.nav,
    system: { ...published.system, shop: { ...published.system.shop, sections: [] }, contact: { ...published.system.contact, sections: [] }, cart: { ...published.system.cart, sections: [] } },
    pages: published.pages.map((p) => ({ ...p, sections: [] })),
    homePageId: published.homePageId,
  }
}
