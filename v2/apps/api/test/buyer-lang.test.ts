import { describe, expect, test } from 'bun:test'
import { buyerLang } from '@zuri/shared/lang'

describe('langue des messages au client', () => {
  test('pays du numéro, sinon de la visite, sinon langue de la boutique', () => {
    expect(buyerLang({ phone: '+2348031234567', storeCountry: 'BJ', storeLocale: 'fr' })).toBe('en')
    expect(buyerLang({ phone: '+22997000001', storeCountry: 'NG', storeLocale: 'en' })).toBe('fr')
    expect(buyerLang({ phone: '+254724800513', storeLocale: 'fr' })).toBe('en')
    expect(buyerLang({ phone: '+237690000000', storeLocale: 'en' })).toBe('fr')
    expect(buyerLang({ phone: null, country: 'GH', storeLocale: 'fr' })).toBe('en')
    expect(buyerLang({ phone: null, country: 'SN', storeLocale: 'en' })).toBe('fr')
    expect(buyerLang({ phone: null, country: 'XX', storeLocale: 'en' })).toBe('en')
    expect(buyerLang({ phone: '97000001', storeLocale: 'fr' })).toBe('fr')
  })
})
