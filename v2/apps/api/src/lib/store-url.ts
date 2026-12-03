/**
 * Adresse publique d'une boutique pour les liens envoyés aux clients (emails, retours de paiement, relances) :
 * son domaine personnel vérifié, sinon son sous-domaine (boutique.zurisell.store). Jamais zurisell.store/boutique.
 */
import { env } from './env'

export interface StoreAddress {
  slug: string
  subdomain?: string | null
  customDomain?: string | null
  customDomainVerifiedAt?: Date | string | null
}

export const storeHost = (s: StoreAddress) => (s.customDomain && s.customDomainVerifiedAt ? s.customDomain : `${s.subdomain || s.slug}.${env.BASE_DOMAIN}`)

/** Lien vers une page de la boutique, chemin sans le slug : storeLink(s, '/order/abc') → https://boutique.zurisell.store/order/abc */
export function storeLink(s: StoreAddress, path = '') {
  // En local (pas de sous-domaines), l'adresse plateforme avec le slug.
  if (/localhost|127\.0\.0\.1/.test(env.STOREFRONT_URL)) return `${env.STOREFRONT_URL.replace(/\/$/, '')}/${s.slug}${path}`
  return `https://${storeHost(s)}${path}`
}
