/** Store site (beta): addresses of its pages and links of its menus. */
import { categorySlug, type SiteLinkTarget, type StoreSite } from '@zuri/shared'
export { categorySlug }
import type { Dict } from './i18n'
import type { CatalogData } from './types'
import { storeUrl } from './urls'

/** What links need from a site: page addresses and titles (product pages get only this, without sections). */
export type SiteLinks = Pick<StoreSite, 'system' | 'pages'>

/** Store path of a link target, or the web address for an outside link. null: the page no longer exists. */
export function targetPath(site: SiteLinks, target: SiteLinkTarget): string | null {
  switch (target.kind) {
    case 'home':
      return '/'
    case 'shop':
      return `/${site.system.shop.slug}`
    case 'cart':
      return `/${site.system.cart.slug}`
    case 'contact':
      return `/${site.system.contact.slug}`
    case 'collection':
      return target.ref ? `/${site.system.collections.slug}/${categorySlug(target.ref)}` : null
    case 'page': {
      const page = site.pages.find((p) => p.id === target.ref)
      return page ? `/pages/${page.slug}` : null
    }
    case 'product':
      return target.ref ? `/p/${target.ref}` : null
    case 'url':
      return target.ref || null
  }
}

/** Label shown for a menu entry: the seller's text, or the page name in the store language. */
export function targetLabel(site: SiteLinks, target: SiteLinkTarget, label: string, t: Dict, products: CatalogData['products']): string {
  if (label.trim()) return label.trim()
  switch (target.kind) {
    case 'home':
      return t.site.home
    case 'shop':
      return site.system.shop.title || t.site.shop
    case 'cart':
      return site.system.cart.title || t.site.cart
    case 'contact':
      return site.system.contact.title || t.site.contact
    case 'collection':
      return target.ref
    case 'page':
      return site.pages.find((p) => p.id === target.ref)?.title ?? ''
    case 'product':
      return products.find((p) => p.id === target.ref)?.name ?? ''
    case 'url':
      return target.ref
  }
}

/**
 * Final href of a store path or an outside address. While the seller previews a draft, store links keep
 * the preview token so every page of the draft can be browsed.
 */
export function siteHref(locals: App.Locals, path: string, preview: string | null): { href: string; external: boolean } {
  if (!path.startsWith('/')) return { href: path, external: /^https?:/i.test(path) }
  let href = storeUrl(locals, path)
  if (preview) {
    const [base, hash = ''] = href.split('#')
    href = `${base}${base!.includes('?') ? '&' : '?'}site_preview=${encodeURIComponent(preview)}${hash ? `#${hash}` : ''}`
  }
  return { href, external: false }
}
