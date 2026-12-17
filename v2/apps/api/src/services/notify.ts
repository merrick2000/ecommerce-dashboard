import { env } from '../lib/env'
import { HttpError } from '../lib/errors'

/** Appel à l'API Telegram du bot (si configuré). */
export async function telegramApi<T = unknown>(method: string, body: Record<string, unknown>): Promise<T> {
  if (!env.TELEGRAM_BOT_TOKEN) throw new Error('Telegram non configuré')
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  const json = (await res.json().catch(() => null)) as { ok: boolean; result: T; description?: string } | null
  if (!res.ok || !json?.ok) throw new Error(`Telegram ${method} ${res.status}: ${json?.description ?? ''}`)
  return json.result
}

/** Message Telegram vers une conversation précise (HTML simple). */
export async function sendTelegramTo(chatId: string, html: string): Promise<void> {
  await telegramApi('sendMessage', { chat_id: chatId, text: html, parse_mode: 'HTML', disable_web_page_preview: true })
}

export interface EmailOptions {
  /** Nom affiché comme expéditeur (ex. le nom de la boutique). L'adresse reste celle de MAIL_FROM. */
  fromName?: string | null
  /** Adresse où arrivent les réponses du destinataire (ex. l'email de support de la boutique). */
  replyTo?: string | null
  /** Partie avant le @ (ex. « compte ») : remplace celle de MAIL_FROM, même domaine vérifié. */
  localPart?: string
  /** Only this provider, no takeover (test from the super admin). */
  only?: MailProvider
}

/** « Nom <adresse> » : garde l'adresse de MAIL_FROM, remplace le nom si fourni (nettoyé). */
export function buildFrom(mailFrom: string, fromName?: string | null, localPart?: string): string {
  // MAIL_FROM may lose its angle brackets on the way (env file, panel): « Zuri notifications@x » is read as
  // the name Zuri and the address notifications@x, instead of being sent as is and refused by the providers.
  const raw = mailFrom.trim()
  let address = raw.match(/<([^>]+)>/)?.[1]?.trim() ?? raw.match(/[^\s<>"]+@[^\s<>"]+/)?.[0] ?? raw
  const ownName = raw.replace(/<[^>]*>/, '').replace(address, '').replace(/["<>\r\n\\]/g, '').trim()
  if (localPart && /^[a-z0-9._-]+$/i.test(localPart)) address = `${localPart}@${address.split('@')[1]}`
  const name = (fromName ?? '').replace(/["<>\r\n\\]/g, '').trim().slice(0, 60)
  // Quotes only when the name needs them (a dot, a comma...): « Ma Boutique <a@b> », the plain form every provider takes.
  const display = (n: string) => (/[()[\]:;@,.]/.test(n) ? `"${n}"` : n)
  if (name) return `${display(name)} <${address}>`
  if (localPart) return address
  if (/<[^>]+>/.test(raw)) return raw
  return ownName ? `${display(ownName.slice(0, 60))} <${address}>` : address
}

/** Expéditeur des emails de Zuri aux vendeurs (relances, campagnes, reçus d'abonnement, accompagnement) : pas commandes@. */
export const ZURI_FROM = { fromName: 'Zuri', localPart: 'info' } as const

/** Environnement de test (zurisell.dev) : reconnu à l'adresse de l'application, sans réglage en plus. */
export { IS_DEV_ENV } from '../lib/dev-env'
import { IS_DEV_ENV } from '../lib/dev-env'

const DEV_BANNER = '<div style="background:#7c3aed;color:#fff;font:700 13px/1.4 -apple-system,Segoe UI,Roboto,Arial,sans-serif;text-align:center;padding:10px 12px;letter-spacing:.3px">ENVIRONNEMENT DE TEST (DEV) · cet email ne vient pas de la prod</div>'

/** En dev, chaque email est marqué : « [DEV] » dans l'objet, « DEV » dans l'expéditeur, bandeau violet en haut. */
export function devMark(m: { subject: string; html: string; fromName?: string | null }, dev = IS_DEV_ENV) {
  if (!dev) return { subject: m.subject, html: m.html, fromName: m.fromName ?? undefined }
  const html = /<body[^>]*>/i.test(m.html) ? m.html.replace(/<body[^>]*>/i, (b) => b + DEV_BANNER) : DEV_BANNER + m.html
  return { subject: m.subject.startsWith('[DEV]') ? m.subject : `[DEV] ${m.subject}`, html, fromName: `${m.fromName || 'Zuri'} DEV` }
}

export type MailProvider = 'resend' | 'gentlemail'
export const MAIL_PROVIDERS: MailProvider[] = ['resend', 'gentlemail']

/** Super admin choice (Réglages > Emails): main provider and whether the other one takes over when it fails. */
export type MailRouting = { primary: MailProvider; fallback: boolean }

/** Providers with their keys set on this server. */
export function configuredProviders(): MailProvider[] {
  return MAIL_PROVIDERS.filter((p) => (p === 'resend' ? !!env.RESEND_API_KEY : !!(env.GENTLEMAIL_API_KEY && gentleBase())))
}

const gentleBase = () => (env.GENTLEMAIL_API_URL ?? env.GENTLEMAIL_URL ?? '').replace(/\/+$/, '')

let routingCache: { at: number; value: MailRouting } | null = null
export const forgetMailRouting = () => void (routingCache = null)

export async function mailRouting(): Promise<MailRouting> {
  if (routingCache && Date.now() - routingCache.at < 30_000) return routingCache.value
  const envPrimary = (env.MAIL_PROVIDER === 'gentlemail' ? 'gentlemail' : 'resend') as MailProvider
  let value: MailRouting = { primary: envPrimary, fallback: true }
  try {
    const { getSetting } = await import('./platform')
    const saved = await getSetting<Partial<MailRouting> | null>('mail.routing', null)
    if (saved && MAIL_PROVIDERS.includes(saved.primary as MailProvider)) value = { primary: saved.primary as MailProvider, fallback: saved.fallback !== false }
  } catch {
    // Database unreachable: the server default still sends.
  }
  routingCache = { at: Date.now(), value }
  return value
}

/** Order in which providers are tried for one email. */
export async function providerOrder(): Promise<MailProvider[]> {
  const ready = configuredProviders()
  const { primary, fallback } = await mailRouting()
  const first = ready.includes(primary) ? primary : ready[0]
  if (!first) return []
  return fallback ? [first, ...ready.filter((p) => p !== first)] : [first]
}

/** Why a provider did not take an email. `refused`: the email itself is refused (bad address): no other provider will do better. */
type Failure = { kind: 'quota' | 'rate' | 'unavailable' | 'config' | 'refused'; detail: string; daily?: boolean }
type Attempt = { ok: true; id: string | null } | { ok: false; failure: Failure }

type Outgoing = { from: string; address: string; name: string; to: string; subject: string; html: string; replyTo?: string | null }

async function postWithRetry(url: string, init: RequestInit): Promise<Response | null> {
  // Brief network cuts on the server: three close attempts before giving up.
  for (const wait of [0, 1000, 3000]) {
    if (wait) await Bun.sleep(wait)
    try {
      return await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) })
    } catch {
      // try again
    }
  }
  return null
}

async function viaResend(m: Outgoing): Promise<Attempt> {
  const init: RequestInit = {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: m.from, to: [m.to], subject: m.subject, html: m.html, ...(m.replyTo ? { reply_to: m.replyTo } : {}) }),
  }
  let res = await postWithRetry('https://api.resend.com/emails', init)
  if (!res) return { ok: false, failure: { kind: 'unavailable', detail: 'Resend injoignable' } }
  if (res.status === 429) {
    const why = await res.text()
    if (/quota/i.test(why)) return { ok: false, failure: { kind: 'quota', detail: `Quota Resend : ${why.slice(0, 200)}`, daily: /daily/i.test(why) } }
    // Too many requests in the second (10/s per Resend account): one second, then again.
    await Bun.sleep(Math.min(5, Number(res.headers.get('retry-after')) || 1) * 1000)
    res = await postWithRetry('https://api.resend.com/emails', init)
    if (!res || res.status === 429) return { ok: false, failure: { kind: 'rate', detail: 'Resend : trop d’envois en même temps' } }
  }
  if (res.ok) return { ok: true, id: ((await res.json().catch(() => null)) as { id?: string } | null)?.id ?? null }
  const why = (await res.text()).slice(0, 200)
  if (res.status >= 500) return { ok: false, failure: { kind: 'unavailable', detail: `Resend ${res.status}` } }
  // 422 on the recipient: the address itself is refused. Other 4xx (domain, key): a setting on our side.
  const refused = res.status === 422 && /\bto\b|recipient|email address/i.test(why) && !/from|domain/i.test(why)
  return { ok: false, failure: { kind: refused ? 'refused' : 'config', detail: `Resend ${res.status} : ${why}` } }
}

async function viaGentleMail(m: Outgoing): Promise<Attempt> {
  const res = await postWithRetry(`${gentleBase()}/api/v1/send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GENTLEMAIL_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: m.address, from_name: m.name || undefined, to: [m.to], subject: m.subject, html: m.html, ...(m.replyTo ? { reply_to: m.replyTo } : {}), save_copy: false }),
  })
  if (!res) return { ok: false, failure: { kind: 'unavailable', detail: 'GentleMail injoignable' } }
  const body = (await res.json().catch(() => null)) as { id?: string; error?: { code?: string; message?: string } | string; code?: string; message?: string } | null
  if (res.ok) return { ok: true, id: body?.id ?? null }
  const err = typeof body?.error === 'object' ? body.error : { code: body?.code ?? (typeof body?.error === 'string' ? body.error : undefined), message: body?.message }
  const code = String(err?.code ?? '')
  const detail = `GentleMail ${res.status} : ${code} ${err?.message ?? ''}`.trim().slice(0, 200)
  if (code === 'E_DAILY_LIMIT_EXCEEDED') return { ok: false, failure: { kind: 'quota', detail, daily: true } }
  if (code === 'E_RATE_LIMIT_EXCEEDED' || res.status === 429) return { ok: false, failure: { kind: 'rate', detail } }
  if (res.status >= 500) return { ok: false, failure: { kind: 'unavailable', detail } }
  if (code === 'invalid_recipient' || code === 'E_RECIPIENT_INVALID' || code === 'E_RECIPIENT_SUPPRESSED') return { ok: false, failure: { kind: 'refused', detail } }
  return { ok: false, failure: { kind: 'config', detail } }
}

const LABEL: Record<MailProvider, string> = { resend: 'Resend', gentlemail: 'GentleMail' }

async function logDelivery(row: { to: string; subject: string; sender: string; provider: string; status: 'sent' | 'failed'; providerId?: string | null; error?: string | null; fallbackFrom?: string | null }) {
  try {
    const { db } = await import('../db/client')
    const { emailDeliveries } = await import('../db/schema')
    await db.insert(emailDeliveries).values({
      toEmail: row.to.slice(0, 320),
      subject: row.subject.slice(0, 300),
      sender: row.sender.slice(0, 320),
      provider: row.provider,
      status: row.status,
      providerId: row.providerId?.slice(0, 200) ?? null,
      error: row.error?.slice(0, 300) ?? null,
      fallbackFrom: row.fallbackFrom ?? null,
    })
  } catch (e) {
    console.error('[mail] journal', (e as Error)?.message)
  }
}

/**
 * Sends one email through the main provider, and when it cannot take it (quota, service down, setting), through
 * the other one. Every attempt ends in the email log. Returns false when the address itself is refused.
 */
export async function sendEmail(to: string, subject0: string, html0: string, opts: EmailOptions = {}): Promise<boolean> {
  const { subject, html, fromName } = devMark({ subject: subject0, html: html0, fromName: opts.fromName })
  const from = buildFrom(env.MAIL_FROM, fromName, opts.localPart)
  const address = from.match(/<([^>]+)>/)?.[1] ?? from.trim()
  const name = from.match(/^"?([^"<]*)"?\s*</)?.[1]?.trim() ?? ''
  const order = opts.only ? configuredProviders().filter((p) => p === opts.only) : await providerOrder()
  if (opts.only && !order.length) throw new HttpError(400, `${LABEL[opts.only]} n’est pas configuré sur ce serveur.`, 'mail_config')
  if (!order.length) {
    console.info(`[mail:dev] ${from} → ${to} | ${subject}`)
    if (env.NODE_ENV !== 'test') await logDelivery({ to, subject, sender: address, provider: 'none', status: 'sent' })
    return true
  }
  const m: Outgoing = { from, address, name, to, subject, html, replyTo: opts.replyTo }
  let firstFailed: MailProvider | null = null
  let firstWhy: string | null = null
  let last: Failure | null = null
  for (const provider of order) {
    const r = provider === 'resend' ? await viaResend(m) : await viaGentleMail(m)
    if (r.ok) {
      await logDelivery({ to, subject, sender: address, provider, status: 'sent', providerId: r.id, fallbackFrom: firstFailed, error: firstWhy })
      return true
    }
    last = r.failure
    console.error(`[mail] ${LABEL[provider]} : ${r.failure.detail}`)
    if (r.failure.kind === 'refused') {
      await logDelivery({ to, subject, sender: address, provider, status: 'failed', error: r.failure.detail, fallbackFrom: firstFailed })
      return false
    }
    if (!firstFailed) {
      firstFailed = provider
      firstWhy = r.failure.detail
    }
  }
  await logDelivery({ to, subject, sender: address, provider: order[order.length - 1]!, status: 'failed', error: last?.detail ?? null, fallbackFrom: order.length > 1 ? firstFailed : null })
  // Same errors as before for the callers (campaigns pause on mail_quota, pg-boss retries on the others).
  if (last?.kind === 'quota')
    throw new HttpError(503, last.daily ? 'Limite d’emails du jour atteinte chez le service d’envoi. Les envois reprennent demain, ou augmentez la limite.' : 'Limite d’emails du mois atteinte chez le service d’envoi : passez à une formule supérieure.', 'mail_quota')
  if (last?.kind === 'rate') throw new HttpError(503, 'Trop d’emails envoyés en même temps : réessayez dans un instant.', 'mail_rate_limited')
  if (last?.kind === 'config') throw new HttpError(503, `L’email n’a pas pu partir : ${last.detail}`, 'mail_config')
  throw new HttpError(503, 'L’email n’a pas pu partir : le service d’envoi est momentanément injoignable. Réessayez dans quelques minutes.', 'mail_unreachable')
}

export interface CapiEvent {
  /** Boutique : sert à journaliser la réponse de Meta (Paramètres, Suivi). */
  storeId?: string
  /** Test button: sent even while sending is paused (a success lifts the pause). */
  force?: boolean
  /** errors : ne journaliser que les échecs (événements fréquents comme InitiateCheckout). */
  logMode?: 'all' | 'errors'
  pixelId: string
  accessToken: string
  testEventCode?: string | null
  eventName: 'Purchase' | 'Lead' | 'InitiateCheckout' | 'PageView'
  eventId: string
  eventTime: Date
  sourceUrl?: string
  value: number
  currency: string
  user: { email?: string | null; phone?: string | null; name?: string | null; firstName?: string | null; city?: string | null; country?: string | null; ip?: string; userAgent?: string; fbp?: string; fbc?: string }
  contentIds: string[]
  /** Détail des articles (contents), nom du produit, numéro de commande. */
  contents?: { id: string; quantity: number; item_price?: number }[]
  contentName?: string
  orderId?: string
}

export interface CapiResult {
  ok: boolean
  status: number | null
  eventsReceived: number | null
  fbtraceId: string | null
  error: string | null
}

const norm = (s: string) => s.trim().toLowerCase()
const hash = (s: string | null | undefined) => (s && s.trim() ? new Bun.CryptoHasher('sha256').update(norm(s)).digest('hex') : undefined)

/** Indicatifs téléphoniques : table partagée (langue du client, Meta, WhatsApp). */
export { DIAL } from '@zuri/shared/lang'
import { DIAL } from '@zuri/shared/lang'
/** Jamaïque et Trinité-et-Tobago (plan nord-américain) : indicatif régional ajouté à un numéro local à 7 chiffres. */
/** Longueur maximale d'un numéro national qui peut commencer par les chiffres de l'indicatif. */
const NATIONAL_MAX: Record<string, number> = { IT: 10, BR: 11, KZ: 10 }
const NANP_AREA: Record<string, string> = { JM: '876', TT: '868' }
/** Pays où le 0 initial du numéro national disparaît dans le format international (ex. 0803… au Nigeria → 234803…). */
const TRUNK_ZERO = new Set(['NG', 'GH', 'KE', 'UG', 'TZ', 'ZA', 'MA', 'TN', 'DZ', 'EG', 'FR', 'BE', 'CH', 'RW', 'ZM', 'ZW', 'MW', 'MZ', 'ET', 'SD', 'SL', 'LR', 'GB',
  'AE', 'SA', 'JO', 'RO', 'BG', 'HR', 'RS', 'EC', 'PH', 'ID', 'MY', 'VN', 'TH', 'IN', 'PK', 'BD',
  'DE', 'NL', 'AT', 'IE', 'SE', 'FI', 'SK', 'SI', 'LT', 'AL', 'MK', 'BA', 'ME', 'MD', 'TR', 'GE', 'AM', 'AZ', 'IL', 'LB', 'IQ', 'BR', 'AR', 'UY', 'PY',
  'JP', 'KR', 'TW', 'AU', 'NZ', 'NP', 'LK', 'KH', 'LA'])

/** Numéro au format international sans + ni espaces (ex. 22997000000), à partir du numéro saisi et du pays. */
export function phoneForMeta(phone: string | null | undefined, country: string | null | undefined): string | undefined {
  if (!phone) return undefined
  const raw = phone.trim()
  let digits = raw.replace(/\D/g, '')
  if (!digits) return undefined
  if (raw.startsWith('+')) return digits
  if (digits.startsWith('00')) return digits.slice(2)
  const cc = (country ?? '').toUpperCase()
  const dial = DIAL[cc]
  // Plan nord-américain : 10 chiffres (indicatif régional compris), 7 en Jamaïque et à Trinité-et-Tobago.
  if (dial === '1' && digits.length === 10) return `1${digits}`
  if (NANP_AREA[cc] && digits.length === 7) return `1${NANP_AREA[cc]}${digits}`
  // Numéro national qui peut commencer comme l'indicatif (mobile italien 393…, indicatif régional brésilien 55, mobile kazakh 7…) :
  // jusqu'à cette longueur, c'est un numéro national (sans préfixe 0 ou 8).
  const natMax = NATIONAL_MAX[cc]
  if (natMax && digits.length <= natMax && !digits.startsWith('0') && !(cc === 'KZ' && digits.startsWith('8'))) return `${dial}${digits}`
  // Kazakhstan : préfixe national 8 (8 701 … donne 7701…).
  if (cc === 'KZ' && digits.length === 11 && digits.startsWith('8')) return `7${digits.slice(1)}`
  if (!dial || digits.startsWith(dial)) return digits
  if (TRUNK_ZERO.has(cc) && digits.startsWith('0')) digits = digits.slice(1)
  else if (cc === 'HU' && digits.startsWith('06')) digits = digits.slice(2)
  return dial + digits
}

/** Prénom et nom séparés (fn, ln) depuis le nom saisi. */
export function splitName(name: string | null | undefined): { fn?: string; ln?: string } {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return {}
  return { fn: parts[0], ln: parts.length > 1 ? parts.slice(1).join(' ') : undefined }
}

const clean = <T extends Record<string, unknown>>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '')) as T

export function capiPayload(e: CapiEvent) {
  const { fn, ln } = splitName(e.user.name ?? e.user.firstName)
  const ph = phoneForMeta(e.user.phone, e.user.country)
  return {
    data: [
      clean({
        event_name: e.eventName,
        event_time: Math.floor(e.eventTime.getTime() / 1000),
        event_id: e.eventId,
        action_source: 'website',
        event_source_url: e.sourceUrl,
        user_data: clean({
          em: hash(e.user.email),
          ph: hash(ph),
          fn: hash(fn),
          ln: hash(ln),
          ct: hash(e.user.city?.replace(/\s+/g, '')),
          country: hash(e.user.country),
          // Identifiant stable du client (téléphone haché) : améliore la correspondance entre ses achats.
          external_id: hash(ph),
          // IP et navigateur du CLIENT (mémorisés à la commande), jamais ceux du serveur du prestataire.
          client_ip_address: e.user.ip,
          client_user_agent: e.user.userAgent,
          fbp: e.user.fbp,
          fbc: e.user.fbc,
        }),
        custom_data: clean({
          value: e.value,
          currency: e.currency,
          content_ids: e.contentIds.length ? e.contentIds : undefined,
          content_type: 'product',
          content_name: e.contentName,
          contents: e.contents?.length ? e.contents : undefined,
          num_items: e.contents?.reduce((s, c) => s + c.quantity, 0) || undefined,
          order_id: e.orderId,
        }),
      }),
    ],
    ...(e.testEventCode ? { test_event_code: e.testEventCode } : {}),
  }
}

/**
 * Facebook Conversions API. L'event_id est celui de la commande, partagé avec le pixel
 * navigateur : Meta déduplique et l'achat n'est compté qu'une fois.
 * Coupure réseau, 429 ou 5xx : 3 essais espacés, puis une erreur (la tâche est relancée plus tard).
 * Refus de Meta (4xx : jeton invalide…) : journalisé avec son message, pas de nouvel essai.
 */
export async function sendCapiEvent(e: CapiEvent): Promise<CapiResult> {
  // Token refused earlier: nothing is sent until the seller saves a working one (no useless calls, no log noise).
  if (e.storeId && !e.force && (await (await import('./capi-pause')).capiPaused(e.storeId))) return { ok: false, status: null, eventsReceived: null, fbtraceId: null, error: 'paused' }
  // Conversions API: Starter and above (the browser pixel keeps working on the free plan).
  if (e.storeId && !e.force && !(await (await import('./platform')).planForStore(e.storeId)).features.capi) return { ok: false, status: null, eventsReceived: null, fbtraceId: null, error: 'plan' }
  const body = JSON.stringify(capiPayload(e))
  let last: CapiResult = { ok: false, status: null, eventsReceived: null, fbtraceId: null, error: 'Envoi impossible' }
  let tokenRefused = false
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await Bun.sleep(attempt * 1500)
    try {
      const res = await fetch(`https://graph.facebook.com/v21.0/${e.pixelId}/events?access_token=${encodeURIComponent(e.accessToken)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(10_000),
      })
      const json = (await res.json().catch(() => ({}))) as { events_received?: number; fbtrace_id?: string; error?: { message?: string; fbtrace_id?: string; error_user_msg?: string; code?: number } }
      tokenRefused = !res.ok && (json.error?.code === 190 || /access token/i.test(json.error?.message ?? ''))
      last = {
        ok: res.ok,
        status: res.status,
        eventsReceived: json.events_received ?? null,
        fbtraceId: json.fbtrace_id ?? json.error?.fbtrace_id ?? null,
        error: res.ok ? null : (json.error?.error_user_msg || json.error?.message || `HTTP ${res.status}`).slice(0, 300),
      }
      if (res.ok || (res.status < 500 && res.status !== 429)) break
    } catch (err) {
      last = { ok: false, status: null, eventsReceived: null, fbtraceId: null, error: `Réseau : ${(err as Error).message}`.slice(0, 300) }
    }
  }
  if (e.storeId && (e.logMode !== 'errors' || !last.ok)) await (await import('./capi-log')).recordCapi(e.storeId, { event: e.eventName, ref: e.orderId ?? null, test: Boolean(e.testEventCode), ...last })
  if (e.storeId) {
    const pause = await import('./capi-pause')
    // Invalid token: pause and tell the seller once. A success (test button or new token) lifts the pause.
    if (tokenRefused) {
      await pause.pauseCapi(e.storeId, last.error ?? 'Jeton refusé')
      return last
    }
    if (last.ok) await pause.resumeCapi(e.storeId)
  }
  if (!last.ok) {
    console.warn(`[capi] ${e.eventName} ${e.orderId || 'panier abandonné'} (boutique ${e.storeId ?? '?'}) refusé : ${last.error} (fbtrace ${last.fbtraceId ?? '-'})`)
    if (last.status === null || last.status >= 500 || last.status === 429) throw new Error(`CAPI ${last.status ?? 'réseau'} : ${last.error}`)
  }
  return last
}
