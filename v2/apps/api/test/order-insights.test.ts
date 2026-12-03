import { describe, expect, test } from 'bun:test'
import { parseUserAgent, phoneCountry } from '../src/services/order-insights'

describe('origine du client', () => {
  test('pays du numéro', () => {
    expect(phoneCountry('+22997000001')).toBe('BJ')
    expect(phoneCountry('+2250707000000')).toBe('CI')
    expect(phoneCountry('+33612345678')).toBe('FR')
    // Indicatif partagé (+1) : le pays de la boutique s'il correspond.
    expect(phoneCountry('+14155550123', 'CA')).toBe('CA')
    expect(phoneCountry('97000001')).toBeNull()
  })
  test('appareil et navigateur', () => {
    expect(parseUserAgent('Mozilla/5.0 (Linux; Android 13; SM-A135F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 [FBAN/EMA;FBLC/fr_FR;FBAV/400.0]')).toEqual({ os: 'Android 13', browser: 'Facebook (navigateur intégré)' })
    expect(parseUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')).toEqual({ os: 'iOS', browser: 'Safari' })
    expect(parseUserAgent(null)).toEqual({ os: null, browser: null })
  })
})
