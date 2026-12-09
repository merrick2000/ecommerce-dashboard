import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { and, eq, inArray } from 'drizzle-orm'
import { db } from '../src/db/client'
import { onboardingEmails, users } from '../src/db/schema'
import { env } from '../src/lib/env'
import { setSetting } from '../src/services/platform'
import { repairSiteBetaFromResend, runSiteBetaCampaign, scheduleSiteBetaCampaign, siteBetaCampaignEmail } from '../src/services/site-beta-campaign'

const realFetch = globalThis.fetch
const ids: number[] = []
const sentRows = () => db.select().from(onboardingEmails).where(and(eq(onboardingEmails.kind, 'site_beta_camp'), inArray(onboardingEmails.userId, ids)))

describe('store site beta campaign: mail quota reached', () => {
  beforeAll(async () => {
    const hash = await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' })
    for (const i of [1, 2, 3]) ids.push((await db.insert(users).values({ email: `quota-${i}@test.dev`, name: `Quota ${i}`, passwordHash: hash }).returning({ id: users.id }))[0]!.id)
  })
  afterAll(async () => {
    globalThis.fetch = realFetch
    ;(env as { RESEND_API_KEY?: string }).RESEND_API_KEY = ''
    await setSetting('campaign.siteBeta', null)
  })

  test('the first email passes, then the quota: nobody else is marked as sent, the campaign pauses', async () => {
    ;(env as { RESEND_API_KEY?: string }).RESEND_API_KEY = 're_test'
    let calls = 0
    globalThis.fetch = (async (url: string | URL | Request) => {
      if (String(url).includes('api.resend.com/emails')) {
        calls++
        return calls === 1 ? new Response(JSON.stringify({ id: 'e1' }), { status: 200 }) : new Response('{"message":"You have reached your daily email sending quota"}', { status: 429 })
      }
      return realFetch(url as string)
    }) as typeof fetch
    const { runAt } = await scheduleSiteBetaCampaign(null)
    const at = `${Date.now()}`
    expect(runAt).toBeTruthy()
    const camp = (await (await import('../src/services/platform')).getSetting<{ at: string } | null>('campaign.siteBeta', null))!
    const r = await runSiteBetaCampaign(camp.at)
    expect(r.sent).toBe(1)
    expect(r.skipped).toContain('mail_quota')
    expect((await sentRows()).length).toBe(1)
    const after = (await (await import('../src/services/platform')).getSetting<{ paused?: string; done?: boolean } | null>('campaign.siteBeta', null))!
    expect(after.paused).toBe('mail_quota')
    expect(after.done).toBe(false)
    void at
  })

  test('repair with Resend: an account marked sent but never accepted goes back to « to receive »', async () => {
    const camp = (await (await import('../src/services/platform')).getSetting<{ closesAt: string } | null>('campaign.siteBeta', null))!
    const subject = siteBetaCampaignEmail({ lang: 'fr', name: 'x', closesAt: camp.closesAt, joinUrl: '', pageUrl: '', assets: '', unsubscribe: '' }).subject
    // Simulate the old behaviour: a second account marked as sent although its email failed.
    await db.insert(onboardingEmails).values({ userId: ids[1]!, kind: 'site_beta_camp', step: 1 })
    const first = (await sentRows()).find((x) => x.userId !== ids[1])!
    const [u] = await db.select({ email: users.email }).from(users).where(eq(users.id, first.userId))
    globalThis.fetch = (async () => new Response(JSON.stringify({ has_more: false, data: [{ id: 'e1', to: [u!.email], subject, created_at: new Date().toISOString(), last_event: 'delivered' }] }), { status: 200 })) as unknown as typeof fetch
    const r = await repairSiteBetaFromResend()
    expect(r.requeued).toBeGreaterThanOrEqual(1)
    const left = (await sentRows()).map((x) => x.userId)
    expect(left).toContain(first.userId)
    expect(left).not.toContain(ids[1])
  })
})
