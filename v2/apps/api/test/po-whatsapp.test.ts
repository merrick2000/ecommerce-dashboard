import { describe, expect, test } from 'bun:test'
import { sellerWhatsapp } from '../src/services/po'

describe('WhatsApp du vendeur envoyé à Payment Orchestrator', () => {
  test('format international, indicatif ajouté, doute = rien', () => {
    expect(sellerWhatsapp('+229 01 97 00 00 00', 'BJ')).toBe('2290197000000')
    expect(sellerWhatsapp('01 97 00 00 00', 'BJ')).toBe('2290197000000')
    expect(sellerWhatsapp('0803 123 4567', 'NG')).toBeNull()
    expect(sellerWhatsapp('8031234567', 'NG')).toBe('2348031234567')
    expect(sellerWhatsapp('2348031234567', 'NG')).toBe('2348031234567')
    expect(sellerWhatsapp('07 07 00 00 00', 'CI')).toBe('2250707000000')
    expect(sellerWhatsapp('0033612345678', 'BJ')).toBe('33612345678')
    expect(sellerWhatsapp(null, 'BJ')).toBeNull()
    expect(sellerWhatsapp('+12', 'BJ')).toBeNull()
  })
})
