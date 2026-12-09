import { and, desc, eq, ilike, sql as dsql, type SQL } from 'drizzle-orm'
import { db } from '../db/client'
import { emailDeliveries } from '../db/schema'
import { env } from '../lib/env'
import { HttpError } from '../lib/errors'
import { configuredProviders, forgetMailRouting, mailRouting, MAIL_PROVIDERS, sendEmail, type MailProvider, type MailRouting, ZURI_FROM } from './notify'
import { setSetting } from './platform'

/** Super admin > Emails: providers, routing, numbers per provider and the log. */
export async function mailOverview() {
  const saved = await mailRouting()
  const ready = configuredProviders()
  // The one really used: the saved choice when its key is set, otherwise the provider that is.
  const routing = { ...saved, primary: ready.includes(saved.primary) ? saved.primary : (ready[0] ?? saved.primary) }
  const rows = await db.execute<{ provider: string; status: string; fallback: boolean; day: boolean; n: number }>(dsql`
    select provider, status, fallback_from is not null as fallback, created_at >= now() - interval '1 day' as day, count(*)::int as n
    from email_deliveries where created_at >= now() - interval '7 days'
    group by 1, 2, 3, 4`)
  const stats = MAIL_PROVIDERS.map((p) => {
    const mine = rows.filter((r) => r.provider === p)
    const sum = (f: (r: (typeof rows)[number]) => boolean) => mine.filter(f).reduce((a, r) => a + r.n, 0)
    return {
      provider: p,
      sentToday: sum((r) => r.day && r.status === 'sent'),
      failedToday: sum((r) => r.day && r.status === 'failed'),
      sentWeek: sum((r) => r.status === 'sent'),
      failedWeek: sum((r) => r.status === 'failed'),
      tookOverWeek: sum((r) => r.status === 'sent' && r.fallback),
    }
  })
  return {
    routing,
    providers: MAIL_PROVIDERS.map((p) => ({ id: p, configured: ready.includes(p), address: p === 'gentlemail' ? (env.GENTLEMAIL_API_URL ?? env.GENTLEMAIL_URL ?? null) : null })),
    stats,
  }
}

export async function saveMailRouting(r: MailRouting) {
  if (!configuredProviders().includes(r.primary)) throw new HttpError(422, 'Ce service n’est pas configuré sur le serveur : il ne peut pas être le principal.', 'not_configured')
  await setSetting('mail.routing', r)
  forgetMailRouting()
  return mailRouting()
}

export async function listDeliveries(q: { search?: string; provider?: string; status?: string; page?: number }) {
  const where: SQL[] = []
  if (q.search?.trim()) where.push(ilike(emailDeliveries.toEmail, `%${q.search.trim()}%`))
  if (q.provider && [...MAIL_PROVIDERS, 'none'].includes(q.provider)) where.push(eq(emailDeliveries.provider, q.provider))
  if (q.status === 'sent' || q.status === 'failed') where.push(eq(emailDeliveries.status, q.status))
  if (q.status === 'fallback') where.push(dsql`${emailDeliveries.fallbackFrom} is not null`)
  const page = Math.max(1, q.page ?? 1)
  const size = 50
  const cond = where.length ? and(...where) : undefined
  const [items, [{ total }]] = await Promise.all([
    db.select().from(emailDeliveries).where(cond).orderBy(desc(emailDeliveries.createdAt), desc(emailDeliveries.id)).limit(size).offset((page - 1) * size),
    db.select({ total: dsql<number>`count(*)::int` }).from(emailDeliveries).where(cond) as unknown as Promise<[{ total: number }]>,
  ])
  return { items, total, page, pages: Math.max(1, Math.ceil(total / size)) }
}

/** Test email through one provider only, to the admin's own address. */
export async function sendMailTest(provider: MailProvider, to: string) {
  const html = `<div style="font:15px/1.6 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1c1917;max-width:520px;margin:0 auto;padding:24px">
    <p style="font-size:18px;font-weight:700;margin:0 0 8px">Test d’envoi</p>
    <p style="margin:0">Cet email est parti par <b>${provider === 'resend' ? 'Resend' : 'GentleMail'}</b>, depuis info@. Si vous le lisez, ce service d’envoi fonctionne.</p></div>`
  await sendEmail(to, `Test d’envoi par ${provider === 'resend' ? 'Resend' : 'GentleMail'}`, html, { ...ZURI_FROM, only: provider, replyTo: null })
  return { ok: true }
}

/** Keeps the log for 180 days. */
export async function pruneDeliveries() {
  await db.execute(dsql`delete from email_deliveries where created_at < now() - interval '180 days'`)
}
