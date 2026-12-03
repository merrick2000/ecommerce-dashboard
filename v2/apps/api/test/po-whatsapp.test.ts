import { describe, expect, test } from 'bun:test'
import { sellerWhatsapp } from '../src/services/po'

describe('WhatsApp du vendeur envoyé à Payment Orchestrator', () => {
  test('format international, indicatif ajouté, doute = rien', () => {
    expect(sellerWhatsapp('+229 01 97 00 00 00', 'BJ')).toBe('2290197000000')
    expect(sellerWhatsapp('01 97 00 00 00', 'BJ')).toBe('2290197000000')
    expect(sellerWhatsapp('0803 123 4567', 'NG')).toBe('2348031234567')
    expect(sellerWhatsapp('0724800513', 'KE')).toBe('254724800513')
    expect(sellerWhatsapp('077123456', 'GA')).toBe('24177123456')
    expect(sellerWhatsapp('06 123 45 67', 'CG')).toBe('242061234567')
    expect(sellerWhatsapp('05 12 34 56', 'BF')).toBe('22605123456')
    expect(sellerWhatsapp('0612345678', 'FR')).toBeNull()
    expect(sellerWhatsapp('8031234567', 'NG')).toBe('2348031234567')
    expect(sellerWhatsapp('2348031234567', 'NG')).toBe('2348031234567')
    expect(sellerWhatsapp('07 07 00 00 00', 'CI')).toBe('2250707000000')
    expect(sellerWhatsapp('0033612345678', 'BJ')).toBe('33612345678')
    expect(sellerWhatsapp(null, 'BJ')).toBeNull()
    expect(sellerWhatsapp('+12', 'BJ')).toBeNull()
  })
})
