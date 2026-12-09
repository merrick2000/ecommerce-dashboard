/** Loads a store for a page of its site (beta): catalog, published site (or the draft being previewed). */
import type { AstroGlobal } from 'astro'
import { ApiError, apiGet } from './api'
import { dict, type Dict } from './i18n'
import type { CatalogData, ProductPage } from './types'
import { canonicalRedirect } from './urls'
import { currencyQuery } from './visitor-currency'

export interface SiteContext {
  d: CatalogData
  site: NonNullable<CatalogData['site']>
  preview: string | null
  t: Dict
}

/** The store data, or a Response to return as is (404, canonical redirect). `path`: the page path inside the store. */
export async function loadSite(Astro: AstroGlobal, slug: string, path: string, opts: { lite?: boolean } = {}): Promise<SiteContext | Response> {
  const preview = Astro.url.searchParams.get('site_preview')
  const q = currencyQuery(Astro.request)
  const params = new URLSearchParams(q.replace(/^\?/, ''))
  if (preview) params.set('site_preview', preview)
  // lite: no product list (the page asks the API for one page of products instead).
  if (opts.lite) params.set('lite', '1')
  const pq = params.size ? `?${params}` : ''
  let d: CatalogData
  try {
    d = await apiGet<CatalogData>(`/stores/${encodeURIComponent(slug)}${pq}`)
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 410)) return Astro.rewrite('/404')
    throw e
  }
  // Pages of a site exist only while the site is published (or previewed by the seller).
  if (!d.site) return Astro.rewrite('/404')
  const redirectTo = canonicalRedirect(Astro.locals, d.store, path, Astro.url.search)
  if (redirectTo) return Astro.redirect(redirectTo, 301)
  const cache = d.site.preview ? 'no-store' : 'public, s-maxage=30, stale-while-revalidate=300'
  Astro.response.headers.set('Cache-Control', cache)
  Astro.response.headers.set('Cloudflare-CDN-Cache-Control', cache)
  return { d, site: d.site, preview: d.site.preview ? preview : null, t: dict(d.store.locale) }
}

/** One page of products, newest first, optionally of one category, in the visitor's currency. */
export async function loadProductPage(Astro: AstroGlobal, slug: string, category: string | null): Promise<ProductPage> {
  const params = new URLSearchParams(currencyQuery(Astro.request).replace(/^\?/, ''))
  params.set('page', String(Math.max(1, Number(Astro.url.searchParams.get('page')) || 1)))
  params.set('pageSize', '24')
  if (category) params.set('category', category)
  return apiGet<ProductPage>(`/stores/${encodeURIComponent(slug)}/products?${params}`)
}
