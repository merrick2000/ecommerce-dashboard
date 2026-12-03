/**
 * Adresses du storefront vues depuis le dashboard.
 * Production : sous-domaine de la boutique (https://<slug>.zurisell.store).
 * Développement : VITE_STOREFRONT_URL (ex. http://localhost:4321), adresses « plateforme » /<slug>/….
 */
const DEV_BASE = (import.meta.env.VITE_STOREFRONT_URL as string | undefined)?.replace(/\/$/, '')

/** Domaine des boutiques : zurisell.dev pour le tableau de bord de dev (app.zurisell.dev), sinon zurisell.store. */
export const STORE_DOMAIN = typeof location !== 'undefined' && location.hostname.endsWith('zurisell.dev') ? 'zurisell.dev' : 'zurisell.store'

export function storefrontProductUrl(storeSlug: string, productId: string): string {
  if (DEV_BASE) return `${DEV_BASE}/${storeSlug}/p/${productId}`
  return `https://${storeSlug}.${STORE_DOMAIN}/p/${productId}`
}

/** Page d'aperçu du formulaire de commande (affichable seulement dans le dashboard). */
/** Aperçu d'un produit (actif ou non), avec le jeton signé fourni par l'API : jamais compté dans les stats. */
export const productPreviewUrl = (storeSlug: string, productId: string, token: string) => `${storefrontProductUrl(storeSlug, productId)}/preview?t=${encodeURIComponent(token)}&notrack`

export const formPreviewUrl = (storeSlug: string, productId: string) => `${storefrontProductUrl(storeSlug, productId)}/apercu?notrack`

/** Page d'accueil (catalogue) d'une boutique. */
export const storefrontUrl = (storeSlug: string) => (DEV_BASE ? `${DEV_BASE}/${storeSlug}` : `https://${storeSlug}.${STORE_DOMAIN}`)

/**
 * Lien public d'un produit, à partager avec les clients (sans « notrack » : leurs visites sont comptées).
 * Même adresse officielle que la boutique : domaine personnalisé actif, sinon sous-domaine.
 */
export function publicProductUrl(store: { slug: string; subdomain?: string | null; customDomain?: string | null; customDomainVerifiedAt?: string | null }, productId: string): string {
  if (DEV_BASE) return `${DEV_BASE}/${store.slug}/p/${productId}`
  const host = store.customDomain && store.customDomainVerifiedAt ? store.customDomain : `${store.subdomain || store.slug}.${STORE_DOMAIN}`
  return `https://${host}/p/${productId}`
}
