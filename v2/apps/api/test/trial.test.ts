import { describe, expect, test } from 'bun:test'
import { dueTrialStep, trialEmail } from '../src/services/trial'

const row = (created: string, extra: Record<string, unknown> = {}) => ({ created_at: created, sub_plan: null, sub_end: null, sub_source: null, sub_created: null, sent: null, ...extra }) as Parameters<typeof dueTrialStep>[0]

describe('Pro trial notices', () => {
  test('the day before the end, then once it has ended, one email each', () => {
    const created = '2027-01-10T08:00:00Z'
    expect(dueTrialStep(row(created), new Date('2027-01-11T08:00:00Z'))).toBeNull()
    expect(dueTrialStep(row(created), new Date('2027-01-12T09:00:00Z'))?.step).toBe(1)
    expect(dueTrialStep(row(created, { sent: [1] }), new Date('2027-01-12T10:00:00Z'))).toBeNull()
    expect(dueTrialStep(row(created, { sent: [1] }), new Date('2027-01-13T09:00:00Z'))?.step).toBe(2)
    expect(dueTrialStep(row(created, { sent: [1, 2] }), new Date('2027-01-13T10:00:00Z'))).toBeNull()
    // Long after the end: no late email.
    expect(dueTrialStep(row(created), new Date('2027-02-20T10:00:00Z'))).toBeNull()
  })

  test('a paying seller gets nothing', () => {
    const paid = { sub_plan: 'pro', sub_end: '2027-03-01T00:00:00Z', sub_source: 'paid', sub_created: '2027-01-11T00:00:00Z' }
    expect(dueTrialStep(row('2027-01-10T08:00:00Z', paid), new Date('2027-01-12T09:00:00Z'))).toBeNull()
    expect(dueTrialStep(row('2027-01-10T08:00:00Z', paid), new Date('2027-01-13T09:00:00Z'))).toBeNull()
  })

  test('the email says nothing is deleted', () => {
    const m = trialEmail(2, { name: 'Awa Diop', lang: 'fr', until: new Date('2027-01-13T08:00:00Z'), appUrl: 'https://app.test' })
    expect(m.subject).toContain('rien n’est perdu')
    expect(m.html).toContain('Rien n’est supprimé')
    expect(m.html).toContain('https://app.test/billing')
    expect(m.html).not.toMatch(/[\u2013\u2014]/)
  })
})
