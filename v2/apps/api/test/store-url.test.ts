import { describe, expect, test } from 'bun:test'
import { storeHost } from '../src/lib/store-url'

describe('adresse publique des boutiques dans les liens clients', () => {
  test('domaine perso vérifié, sinon sous-domaine, jamais zurisell.store/boutique', () => {
    expect(storeHost({ slug: 'all-secrets-shop' })).toBe('all-secrets-shop.zurisell.store')
    expect(storeHost({ slug: 'shop', subdomain: 'maboutique' })).toBe('maboutique.zurisell.store')
    expect(storeHost({ slug: 'shop', customDomain: 'boutique.com', customDomainVerifiedAt: null })).toBe('shop.zurisell.store')
    expect(storeHost({ slug: 'shop', customDomain: 'boutique.com', customDomainVerifiedAt: new Date() })).toBe('boutique.com')
  })
})
