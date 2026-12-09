import { describe, expect, test } from 'bun:test'
import { cardFailCause, cardFailedEmail } from '../src/services/billing-failed'

describe('refused card notice', () => {
  test('bank messages are sorted into causes', () => {
    expect(cardFailCause('Your card has insufficient funds.')).toBe('funds')
    expect(cardFailCause('Your card has expired.')).toBe('expired')
    expect(cardFailCause("Your card's security code is incorrect.")).toBe('cvc')
    expect(cardFailCause('This payment requires authentication (3D Secure).')).toBe('auth')
    expect(cardFailCause('The card has exceeded its withdrawal limit.')).toBe('limit')
    expect(cardFailCause('Your card was declined.')).toBe('declined')
    expect(cardFailCause('do_not_honor')).toBe('declined')
    expect(cardFailCause(null)).toBe('other')
    expect(cardFailCause('something odd')).toBe('other')
  })

  test('first payment: reason, what to do, retry link, nothing charged; in French and English', () => {
    const base = { name: 'Awa Diallo', plan: 'Pro', months: 1, amount: 16.99, currency: 'USD', cause: 'funds' as const, link: 'https://app.test/billing?plan=pro&months=1' }
    const fr = cardFailedEmail({ ...base, lang: 'fr' })
    expect(fr.subject).toBe('Votre paiement par carte pour Zuri Pro n’est pas passé')
    expect(fr.html).toContain('Solde insuffisant sur la carte.')
    expect(fr.html).toContain('Rien n’a été prélevé')
    expect(fr.html).toContain('Réessayer le paiement')
    expect(fr.html).toContain('Bonjour Awa')
    const en = cardFailedEmail({ ...base, lang: 'en' })
    expect(en.subject).toBe('Your card payment for Zuri Pro did not go through')
    expect(en.html).toContain('Not enough funds on the card.')
    for (const m of [fr, en]) expect(m.html + m.subject + m.push).not.toMatch(/[—–]/)
  })

  test('renewal: the date the plan stays active until', () => {
    const m = cardFailedEmail({ name: 'Awa', plan: 'Pro', months: 1, amount: 15.99, currency: 'EUR', cause: 'declined', link: 'x', lang: 'fr', renewalUntil: new Date('2027-01-15T12:00:00Z') })
    expect(m.subject).toBe('Le renouvellement de Zuri Pro n’est pas passé')
    expect(m.html).toContain('15 janvier 2027')
    expect(m.push).toContain('15 janvier 2027')
  })
})
