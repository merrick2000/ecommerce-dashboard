import { describe, expect, test } from 'bun:test'
import { effectivePlan, intlPriceFor, LAUNCH, periodLabel, priceFor } from '@zuri/shared'

describe('durées d’abonnement', () => {
  test('1 et 6 mois au prix plein, 1 an = 10 mois, 2 ans = 18 mois', () => {
    expect(priceFor('starter', 1)).toBe(4900)
    expect(priceFor('starter', 6)).toBe(29400)
    expect(priceFor('starter', 12)).toBe(49000)
    expect(priceFor('starter', 24)).toBe(88200)
  })
  test('prix internationaux', () => {
    expect(intlPriceFor('starter', 'usd', 1)).toBe(9.99)
    expect(intlPriceFor('starter', 'usd', 6)).toBe(59.94)
    expect(intlPriceFor('starter', 'usd', 12)).toBe(99.99)
    expect(intlPriceFor('starter', 'usd', 24)).toBe(179.99)
    expect(intlPriceFor('business', 'eur', 12)).toBe(369.99)
  })
  test('libellés', () => {
    expect(periodLabel(6)).toBe('6 mois')
    expect(periodLabel(12)).toBe('1 an')
    expect(periodLabel(24, true)).toBe('2 years')
  })
})

describe('calendrier de lancement réglable', () => {
  test('date de passage au payant repoussée : tout redevient gratuit', () => {
    const now = new Date('2026-12-10T12:00:00Z')
    expect(effectivePlan({ createdAt: '2026-12-05T00:00:00Z', now }).reason).not.toBe('launch')
    const launch = { ...LAUNCH, unlimitedUntil: '2026-12-31T23:59:59Z', earlyBirdUntil: '2027-01-31T23:59:59Z', freePlanUntil: '2027-01-25T23:59:59Z' }
    expect(effectivePlan({ createdAt: '2026-12-05T00:00:00Z', now, launch }).reason).toBe('launch')
  })
})
