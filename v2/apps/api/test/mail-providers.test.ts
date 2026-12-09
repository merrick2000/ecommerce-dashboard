import { afterAll, beforeEach, describe, expect, test } from 'bun:test'
import { desc, eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { emailDeliveries } from '../src/db/schema'
import { env } from '../src/lib/env'
import { forgetMailRouting, sendEmail } from '../src/services/notify'
import { setSetting } from '../src/services/platform'

const e = env as Record<string, unknown>
const realFetch = globalThis.fetch
type Reply = { status: number; body: unknown }
let gentle: Reply
let resend: Reply
let calls: string[] = []
let lastGentleBody: Record<string, unknown> | null = null

const last = async (to: string) => (await db.select().from(emailDeliveries).where(eq(emailDeliveries.toEmail, to)).orderBy(desc(emailDeliveries.id)).limit(1))[0]

describe('email providers: main, takeover, log', () => {
  beforeEach(async () => {
    e.RESEND_API_KEY = 're_test'
    e.GENTLEMAIL_API_KEY = 'gm_test'
    e.GENTLEMAIL_API_URL = 'https://mail.example.test'
    calls = []
    gentle = { status: 201, body: { id: 'gm-1', status: 'sent' } }
    resend = { status: 200, body: { id: 're-1' } }
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      const u = String(url)
      if (u.startsWith('https://mail.example.test/api/v1/send')) {
        calls.push('gentlemail')
        lastGentleBody = JSON.parse(String(init?.body))
        return new Response(JSON.stringify(gentle.body), { status: gentle.status })
      }
      if (u.startsWith('https://api.resend.com/emails')) {
        calls.push('resend')
        return new Response(typeof resend.body === 'string' ? resend.body : JSON.stringify(resend.body), { status: resend.status })
      }
      return realFetch(url as string, init)
    }) as typeof fetch
    await setSetting('mail.routing', { primary: 'gentlemail', fallback: true })
    forgetMailRouting()
  })
  afterAll(async () => {
    globalThis.fetch = realFetch
    e.RESEND_API_KEY = ''
    e.GENTLEMAIL_API_KEY = undefined
    e.GENTLEMAIL_API_URL = undefined
    await setSetting('mail.routing', null)
    forgetMailRouting()
  })

  test('the main provider sends: logged with its name, sender name and reply-to passed on', async () => {
    expect(await sendEmail('a@test.dev', 'Hello', '<p>x</p>', { fromName: 'Zuri', localPart: 'info', replyTo: 'contact@zurisell.store' })).toBe(true)
    expect(calls).toEqual(['gentlemail'])
    expect(lastGentleBody?.from).toMatch(/^info@/)
    expect(lastGentleBody?.reply_to).toBe('contact@zurisell.store')
    expect(lastGentleBody?.save_copy).toBe(false)
    const row = await last('a@test.dev')
    expect(row?.provider).toBe('gentlemail')
    expect(row?.status).toBe('sent')
    expect(row?.providerId).toBe('gm-1')
    expect(row?.fallbackFrom).toBeNull()
  })

  test('daily limit at GentleMail: Resend takes over, the log says so', async () => {
    gentle = { status: 422, body: { error: { code: 'E_DAILY_LIMIT_EXCEEDED', message: 'Daily sending quota reached' } } }
    expect(await sendEmail('b@test.dev', 'Hello', '<p>x</p>')).toBe(true)
    expect(calls).toEqual(['gentlemail', 'resend'])
    const row = await last('b@test.dev')
    expect(row?.provider).toBe('resend')
    expect(row?.fallbackFrom).toBe('gentlemail')
    expect(row?.error).toContain('E_DAILY_LIMIT_EXCEEDED')
  })

  test('an invalid address is not retried elsewhere', async () => {
    gentle = { status: 422, body: { error: { code: 'invalid_recipient', message: 'bad' } } }
    expect(await sendEmail('c@test.dev', 'Hello', '<p>x</p>')).toBe(false)
    expect(calls).toEqual(['gentlemail'])
    expect((await last('c@test.dev'))?.status).toBe('failed')
  })

  test('takeover turned off: only the main provider is tried', async () => {
    await setSetting('mail.routing', { primary: 'gentlemail', fallback: false })
    forgetMailRouting()
    gentle = { status: 422, body: { error: { code: 'E_DAILY_LIMIT_EXCEEDED' } } }
    await expect(sendEmail('d@test.dev', 'Hello', '<p>x</p>')).rejects.toMatchObject({ code: 'mail_quota' })
    expect(calls).toEqual(['gentlemail'])
  })

  test('both at their limit: mail_quota, so campaigns pause; logged as failed', async () => {
    gentle = { status: 422, body: { error: { code: 'E_DAILY_LIMIT_EXCEEDED' } } }
    resend = { status: 429, body: '{"message":"You have reached your daily email sending quota"}' }
    await expect(sendEmail('e@test.dev', 'Hello', '<p>x</p>')).rejects.toMatchObject({ code: 'mail_quota' })
    const row = await last('e@test.dev')
    expect(row?.status).toBe('failed')
    expect(row?.fallbackFrom).toBe('gentlemail')
  })

  test('Resend as main when GentleMail has no key', async () => {
    e.GENTLEMAIL_API_KEY = undefined
    expect(await sendEmail('f@test.dev', 'Hello', '<p>x</p>')).toBe(true)
    expect(calls).toEqual(['resend'])
  })
})
