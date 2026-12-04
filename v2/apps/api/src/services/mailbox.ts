/**
 * Boîte mail de Zuri dans le super admin (contact@, sena@… sur zurisell.store), sans Gmail ni service à part.
 *
 * Réception : Cloudflare reçoit les emails du domaine et les passe au worker `apps/mail`, qui les envoie ici
 * (corps signé avec le secret partagé des workers). Chaque email ouvre une conversation, ou s'ajoute à la
 * sienne quand c'est une réponse.
 *
 * Envoi : par Resend, au nom de la boîte (« Zuri <contact@zurisell.store> »). Si le domaine principal n'est pas
 * encore validé chez Resend, l'email part du domaine d'envoi déjà validé (ex. contact@send.zurisell.store) :
 * il arrive quand même, et la réponse revient dans la même conversation.
 *
 * Rattachement des réponses : l'adresse de réponse porte le numéro de la conversation, signé
 * (contact+t12.ab12cd34@zurisell.store). À défaut (client qui répond à une autre adresse), même correspondant et
 * même objet dans les 30 derniers jours.
 */
import { createHmac, randomUUID } from 'node:crypto'
import { and, desc, eq, gte, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { contactMessages, type MailAttachment, type MailReply } from '../db/schema'
import { enqueue } from '../jobs/queue'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'
import { getSetting } from './platform'
import { putObject, signedUrl } from './storage'

export const MAIL_DOMAIN = env.BASE_DOMAIN.toLowerCase()
const MAX_HTML = 300_000
const MAX_TEXT = 50_000
const MAX_ATTACH = 15 * 1024 * 1024

const LOCAL = /^[a-z0-9][a-z0-9._-]{0,40}$/

/** Boîtes réglées dans le super admin (partie avant le @), contact@ toujours présente. */
export async function mailBoxes(): Promise<string[]> {
  const saved = await getSetting<string[] | null>('mail.boxes', null)
  return [...new Set(['contact', ...(saved ?? [])].filter((b) => LOCAL.test(b)))]
}

const sign = (id: number) => createHmac('sha256', Buffer.from(env.APP_KEY, 'base64')).update(`mail-thread:${id}`).digest('hex').slice(0, 10)

/** Adresse de réponse d'une conversation : la réponse du client revient dans cette conversation. */
export const threadAddress = (local: string, id: number) => `${local}+t${id}.${sign(id)}@${MAIL_DOMAIN}`

/** Boîte et conversation d'une adresse de destination (« contact+t12.sig@zurisell.store »). */
export function parseAddress(address: string): { local: string; thread: number | null } | null {
  const m = address.trim().toLowerCase().match(/^([a-z0-9._-]+)(?:\+([a-z0-9._-]+))?@([a-z0-9.-]+)$/)
  if (!m || m[3] !== MAIL_DOMAIN) return null
  const tag = m[2]?.match(/^t(\d{1,10})\.([0-9a-f]{10})$/)
  const thread = tag && sign(Number(tag[1])) === tag[2] ? Number(tag[1]) : null
  return { local: m[1]!, thread }
}

const cleanSubject = (s: string | null | undefined) =>
  (s ?? '')
    .replace(/^\s*((re|tr|fw|fwd|réf|ref|aw|sv)\s*(\[\d+\])?\s*:\s*)+/i, '')
    .trim()
    .toLowerCase()

export interface InboundMail {
  from: { address: string; name?: string | null }
  to: string[]
  cc?: string[]
  subject?: string | null
  text?: string | null
  html?: string | null
  messageId?: string | null
  inReplyTo?: string | null
  attachments?: { filename?: string | null; mimeType?: string | null; content: string }[]
}

async function storeAttachments(list: InboundMail['attachments']): Promise<MailAttachment[]> {
  const out: MailAttachment[] = []
  let total = 0
  for (const a of list ?? []) {
    const buf = Buffer.from(a.content, 'base64')
    total += buf.length
    if (!buf.length || total > MAX_ATTACH) continue
    const name = (a.filename || 'piece-jointe').replace(/[^\w.\- ()]/g, '_').slice(0, 120)
    const type = (a.mimeType || 'application/octet-stream').slice(0, 100)
    const key = `mail/${randomUUID()}/${name}`
    // Stockage indisponible : l'email est gardé quand même, la pièce jointe est seulement signalée.
    const stored = await putObject(key, buf, type, 'private').then(
      () => true,
      (e) => (console.warn('[mail] pièce jointe non stockée', (e as Error).message), false),
    )
    out.push({ name, type, size: buf.length, key: stored ? key : '' })
  }
  return out
}

/**
 * Email reçu par le worker : nouvelle conversation, ou réponse ajoutée à la sienne.
 * Renvoie l'identifiant de la conversation (null si ignoré : envoi de Zuri lui-même, doublon).
 */
export async function receiveMail(mail: InboundMail): Promise<number | null> {
  const fromAddr = mail.from.address.trim().toLowerCase()
  if (!fromAddr.includes('@')) return null
  // Nos propres envois (alertes, copies) ne reviennent pas dans la boîte.
  const ownDomain = (env.MAIL_FROM.match(/<([^>]+)>/)?.[1] ?? env.MAIL_FROM).split('@')[1]?.trim().toLowerCase()
  const fromDomain = fromAddr.split('@')[1]
  if (fromDomain === MAIL_DOMAIN || (ownDomain && fromDomain === ownDomain)) return null

  const ours = [...mail.to, ...(mail.cc ?? [])].map(parseAddress).filter((x): x is NonNullable<typeof x> => !!x)
  const box = ours[0]?.local ?? 'contact'
  const mailbox = `${box}@${MAIL_DOMAIN}`
  const mid = mail.messageId?.slice(0, 300) ?? null
  const text = (mail.text ?? '').trim().slice(0, MAX_TEXT)
  const html = mail.html ? mail.html.slice(0, MAX_HTML) : null
  const body = text || (html ? html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT) : '') || '(message vide)'
  const name = (mail.from.name || fromAddr).slice(0, 120)

  // Conversation existante : adresse signée, sinon même correspondant et même objet (30 jours).
  let threadId = ours.find((o) => o.thread)?.thread ?? null
  if (!threadId && cleanSubject(mail.subject)) {
    const recent = await db
      .select({ id: contactMessages.id, subject: contactMessages.subject })
      .from(contactMessages)
      .where(and(eq(contactMessages.email, fromAddr), gte(contactMessages.lastAt, new Date(Date.now() - 30 * 86400_000))))
      .orderBy(desc(contactMessages.lastAt))
      .limit(10)
    threadId = recent.find((r) => cleanSubject(r.subject) === cleanSubject(mail.subject))?.id ?? null
  }
  if (threadId) {
    const [t] = await db.select().from(contactMessages).where(eq(contactMessages.id, threadId)).limit(1)
    if (t) {
      if (mid && (t.externalId === mid || t.replies.some((r) => r.mid === mid))) return null
      const reply: MailReply = { at: new Date().toISOString(), body, by: name, dir: 'in', html, attachments: await storeAttachments(mail.attachments), mid, from: fromAddr }
      await db
        .update(contactMessages)
        .set({ replies: dsql`${contactMessages.replies} || ${JSON.stringify([reply])}::jsonb`, status: 'new', handledAt: null, lastAt: new Date() })
        .where(eq(contactMessages.id, t.id))
      await enqueue('admin.notify', { title: `Réponse de ${name}`, body: (mail.subject || body).slice(0, 140), path: '/admin/messages', tag: 'contact' })
      return t.id
    }
  }

  const inserted = await db
    .insert(contactMessages)
    .values({ name, email: fromAddr.slice(0, 255), message: body, subject: mail.subject?.slice(0, 300) ?? null, html, mailbox, page: `email : ${mailbox}`, source: 'email', externalId: mid?.slice(0, 80) ?? null, attachments: await storeAttachments(mail.attachments) })
    .onConflictDoNothing()
    .returning({ id: contactMessages.id })
  if (!inserted.length) return null
  await enqueue('admin.notify', { title: `Email de ${name} (${box}@)`, body: (mail.subject || body).slice(0, 140), path: '/admin/messages', tag: 'contact' })
  return inserted[0]!.id
}

/** Liens de téléchargement (30 minutes) des pièces jointes, pour l'affichage. */
export const withLinks = (list: MailAttachment[] | undefined) => (list ?? []).map((a) => ({ name: a.name, type: a.type, size: a.size, url: a.key ? signedUrl(a.key, 1800) : null }))

// Domaine principal refusé par Resend (pas encore validé) : on s'en souvient une heure.
let rootRefusedUntil = 0
export const rootSendingOk = () => Date.now() > rootRefusedUntil

/**
 * Envoi au nom d'une boîte : « Zuri <contact@zurisell.store> », sinon depuis le domaine d'envoi validé.
 * La réponse du correspondant revient dans la conversation (adresse de réponse signée).
 */
export async function sendFromBox(o: { box: string; to: string; subject: string; text: string; threadId: number; quoteHtml?: string; fromName?: string }): Promise<{ ok: boolean; from: string }> {
  const { devMark } = await import('./notify')
  const name = (devMark({ subject: '', html: '', fromName: o.fromName ?? 'Zuri' }).fromName ?? 'Zuri').replace(/["<>\r\n\\]/g, '').slice(0, 60)
  const sendDomain = (env.MAIL_FROM.match(/<([^>]+)>/)?.[1] ?? env.MAIL_FROM).split('@')[1]?.trim().toLowerCase() ?? MAIL_DOMAIN
  const { layout } = await import('./emails')
  const marked = devMark({ subject: o.subject, html: layout(name, `<div style="white-space:pre-wrap">${escapeHtml(o.text)}</div>${o.quoteHtml ?? ''}`) })
  const html = marked.html
  const subject = marked.subject
  const replyTo = threadAddress(o.box, o.threadId)
  const attempt = async (domain: string) => {
    const from = `"${name}" <${o.box}@${domain}>`
    if (!env.RESEND_API_KEY) {
      console.info(`[mail:dev] ${from} → ${o.to} | ${o.subject}`)
      return { ok: true, status: 200, from, error: '' }
    }
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [o.to], subject, html, text: o.text, reply_to: replyTo }),
      signal: AbortSignal.timeout(10_000),
    })
    return { ok: res.ok, status: res.status, from, error: res.ok ? '' : await res.text() }
  }
  if (sendDomain !== MAIL_DOMAIN && rootSendingOk()) {
    const r = await attempt(MAIL_DOMAIN)
    if (r.ok) return { ok: true, from: r.from }
    // Domaine non validé chez Resend : repli sur le domaine d'envoi, sans bloquer.
    if (r.status === 403 || /domain|verif/i.test(r.error)) rootRefusedUntil = Date.now() + 3600_000
    else {
      console.warn(`[mail] refusé ${r.status}: ${r.error}`)
      return { ok: false, from: r.from }
    }
  }
  const r = await attempt(sendDomain)
  if (!r.ok) console.warn(`[mail] refusé ${r.status}: ${r.error}`)
  return { ok: r.ok, from: r.from }
}
