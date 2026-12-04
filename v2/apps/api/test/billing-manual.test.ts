import { describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { billingPayments, subscriptions, users } from '../src/db/schema'
import { invoiceEmail, recordManualPayment } from '../src/services/billing-manual'

/** Paiement d'abonnement hors prestataire (ex. dépôt direct Wave), saisi par le super admin. */
describe('paiement manuel d’abonnement', () => {
  test('tracé comme payé, abonnement prolongé de la durée, note et moyen enregistrés', async () => {
    const [admin] = await db.insert(users).values({ email: 'manuel-admin@test.dev', name: 'Admin', passwordHash: 'x', isPlatformAdmin: true } as typeof users.$inferInsert).returning()
    const [u] = await db.insert(users).values({ email: 'manuel-awa@test.dev', name: 'Awa Diop', passwordHash: 'x' } as typeof users.$inferInsert).returning()
    const r = await recordManualPayment(admin!.id, u!.id, { plan: 'pro', months: 12, amount: 69300, method: 'Wave Sénégal (dépôt direct)', note: 'Wave en panne', notify: true }, null)
    const [bp] = await db.select().from(billingPayments).where(eq(billingPayments.id, r.id))
    expect(bp!.status).toBe('paid')
    expect(String(bp!.provider)).toBe('manual')
    expect(bp!.amount).toBe(69300)
    expect(bp!.method).toBe('Wave Sénégal (dépôt direct)')
    expect(bp!.recordedBy).toBe(admin!.id)
    expect(bp!.listAmount).toBeGreaterThan(69300)
    const [s] = await db.select().from(subscriptions).where(eq(subscriptions.userId, u!.id))
    expect(s!.plan).toBe('pro')
    expect(s!.source).toBe('paid')
    const months = (s!.currentPeriodEnd.getTime() - new Date(r.start).getTime()) / (30.4 * 86400_000)
    expect(Math.round(months)).toBe(12)
    expect(s!.note).toContain('Wave Sénégal')
  })

  test('facture : remise, total payé, langue', () => {
    const base = { number: 'ZURI-7', issued: new Date('2026-12-04'), paidAt: new Date('2026-12-03'), customer: { name: 'Awa Diop', email: 'a@x.sn', store: 'Awa Shop', country: 'Sénégal' }, plan: 'Pro', months: 12, amount: 69300, listAmount: 99000, currency: 'XOF', method: 'Wave Sénégal (dépôt direct)', start: new Date('2027-01-01'), end: new Date('2028-01-01'), contact: 'contact@zurisell.store', link: 'https://app.zurisell.store/billing' }
    const fr = invoiceEmail({ ...base, lang: 'fr' })
    expect(fr.subject).toBe('Votre facture Zuri ZURI-7')
    expect(fr.html).toContain('Remise (-30 %)')
    expect(fr.html).toMatch(/69.300 FCFA/)
    expect(fr.html).toContain('dont 2 mois offerts')
    const en = invoiceEmail({ ...base, lang: 'en' })
    expect(en.subject).toBe('Your Zuri invoice ZURI-7')
    expect(en.html).toContain('Discount (-30%)')
    expect(fr.html).not.toMatch(/[—–]/)
  })
})

describe('emails du dev', () => {
  test('marqués [DEV] dans l’objet, l’expéditeur et un bandeau ; rien en prod', async () => {
    const { devMark } = await import('../src/services/notify')
    const m = devMark({ subject: 'Bonjour', html: '<html><body style="x"><p>Salut</p></body></html>', fromName: 'Zuri' }, true)
    expect(m.subject).toBe('[DEV] Bonjour')
    expect(m.fromName).toBe('Zuri DEV')
    expect(m.html).toContain('<body style="x"><div')
    expect(m.html).toContain('ENVIRONNEMENT DE TEST (DEV)')
    expect(devMark({ subject: 'Bonjour', html: '<p>x</p>' }, false)).toEqual({ subject: 'Bonjour', html: '<p>x</p>', fromName: undefined })
  })
})
