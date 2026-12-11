/**
 * Emails et sécurité du compte : appareils connus (alerte de nouvelle connexion),
 * liens « mot de passe oublié », bienvenue.
 */
import { timezoneForCountry } from '@zuri/shared'
import { and, eq, gt, isNull, ne } from 'drizzle-orm'
import type { Context } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'
import { db } from '../db/client'
import { passwordResets, users, userDevices, type User } from '../db/schema'
import { decryptJson, encryptJson, randomToken, sha256 } from '../lib/crypto'
import { HttpError } from '../lib/errors'
import { env, isProd } from '../lib/env'
import { clientIp } from '../lib/rate-limit'
import { enqueue } from '../jobs/queue'
import { emailChangeCodeEmail, emailChangeConfirmEmail, emailChangedEmail, newLoginEmail, passwordChangedEmail, passwordResetEmail, welcomeEmail } from './emails'
import { langOf } from './onboarding'
import { sendEmail } from './notify'

export const DEVICE_COOKIE = isProd ? '__Host-zuri_device' : 'zuri_device'
const DEVICE_MAX_AGE_S = 400 * 24 * 3600
export const RESET_TTL_MIN = 30

/** Les emails de compte partent de « Zuri <compte@domaine> ». */
const ACCOUNT_MAIL = { fromName: 'Zuri', localPart: 'compte' } as const

export type LoginMethod = 'password' | 'google' | 'reset'

export interface LoginContext {
  userAgent: string | null
  ip: string
  country: string | null
}

export function loginContext(c: Context): LoginContext {
  const country = c.req.header('cf-ipcountry')
  return {
    userAgent: c.req.header('user-agent')?.slice(0, 512) ?? null,
    ip: clientIp((n) => c.req.header(n)),
    country: country && /^[A-Z]{2}$/.test(country) && country !== 'XX' ? country : null,
  }
}

/**
 * Note l'appareil de cette connexion (cookie longue durée, haché en base).
 * Alerte par email si l'appareil est inconnu ET que le compte en a déjà d'autres :
 * le premier appareil (inscription, ou première connexion après mise en place) sert de référence.
 */
export async function recordLogin(c: Context, user: User, method: LoginMethod, opts: { isNewAccount?: boolean } = {}) {
  let token = getCookie(c, DEVICE_COOKIE)
  if (!token || token.length < 20 || token.length > 100) token = randomToken(24)
  setCookie(c, DEVICE_COOKIE, token, { httpOnly: true, secure: isProd, sameSite: 'Lax', path: '/', maxAge: DEVICE_MAX_AGE_S })
  const deviceHash = sha256(token)
  const ctx = loginContext(c)

  const [known] = await db
    .select({ userId: userDevices.userId })
    .from(userDevices)
    .where(and(eq(userDevices.userId, user.id), eq(userDevices.deviceHash, deviceHash)))
    .limit(1)
  if (known) {
    await db.update(userDevices).set({ lastSeenAt: new Date(), userAgent: ctx.userAgent }).where(and(eq(userDevices.userId, user.id), eq(userDevices.deviceHash, deviceHash)))
    return
  }
  const [other] = await db
    .select({ userId: userDevices.userId })
    .from(userDevices)
    .where(and(eq(userDevices.userId, user.id), ne(userDevices.deviceHash, deviceHash)))
    .limit(1)
  await db.insert(userDevices).values({ userId: user.id, deviceHash, userAgent: ctx.userAgent }).onConflictDoNothing()

  // Après une réinitialisation, l'email « mot de passe modifié » suffit.
  if (other && !opts.isNewAccount && method !== 'reset') {
    await enqueue('account.notify', { userId: user.id, kind: 'new-login', method, ...ctx, at: new Date().toISOString() })
  }
}

/** Crée un lien de réinitialisation et l'envoie. Le jeton brut ne quitte jamais ce processus (pas de file d'attente). */
/** New single-use reset link (only the latest one is valid: older unused links stop working). */
export async function createPasswordResetLink(user: User): Promise<string> {
  await db.delete(passwordResets).where(and(eq(passwordResets.userId, user.id), isNull(passwordResets.usedAt)))
  const token = randomToken(32)
  await db.insert(passwordResets).values({ id: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + RESET_TTL_MIN * 60_000) })
  return `${env.APP_URL}/reset-password?token=${encodeURIComponent(token)}`
}

/**
 * Emails a reset link. Returns false when the sending service refused the address (bounced or blocked before);
 * other failures throw. `force` (super admin): skips the one-link-per-minute limit.
 */
export async function sendPasswordReset(user: User, opts: { force?: boolean } = {}): Promise<boolean> {
  if (!opts.force) {
    // Anti-spam : un seul lien par minute et par compte.
    const [recent] = await db
      .select({ id: passwordResets.id })
      .from(passwordResets)
      .where(and(eq(passwordResets.userId, user.id), isNull(passwordResets.usedAt), gt(passwordResets.createdAt, new Date(Date.now() - 60_000))))
      .limit(1)
    if (recent) return true
  }
  const mail = passwordResetEmail({ name: user.name, resetUrl: await createPasswordResetLink(user), minutes: RESET_TTL_MIN })
  const sent = await sendEmail(user.email, mail.subject, mail.html, ACCOUNT_MAIL)
  if (!sent) console.error(`[password-reset] sending service refused ${user.email}`)
  return sent
}

// ─── Changement d'adresse email ─────────────────────────────────────────────

const EMAIL_CHANGE_TTL_H = 24
interface EmailChangeToken { u: number; from: string; to: string; x: number }

/** Langue des emails de compte : celle du tableau de bord, sinon celle de l'inscription. */
export const accountLang = (user: User) => langOf(user.signupSource as never, null, user.uiLocale)

// Code à 6 chiffres envoyé à la nouvelle adresse : valable 15 minutes, 5 essais au plus.
const EMAIL_OTP_TTL_MIN = 15
const EMAIL_OTP_TRIES = 5
interface EmailOtpTicket { u: number; from: string; to: string; h: string; x: number }
const otpFails = new Map<string, number>()
const otpHash = (code: string, t: { u: number; to: string }) => sha256(`${t.u}:${t.to}:${code}`)

/** Envoie le code à la nouvelle adresse ; renvoie un ticket chiffré que la page garde jusqu'à la saisie du code. */
export async function startEmailChange(user: User, newEmail: string): Promise<string> {
  if (newEmail === user.email) throw new HttpError(400, 'C’est déjà votre adresse actuelle.', 'same_email')
  if (await emailTaken(newEmail, user.id)) throw new HttpError(409, 'Cette adresse est déjà utilisée par un autre compte.', 'email_taken')
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000).padStart(6, '0')
  const ticket = encryptJson({ u: user.id, from: user.email, to: newEmail, h: otpHash(code, { u: user.id, to: newEmail }), x: Date.now() + EMAIL_OTP_TTL_MIN * 60_000 } satisfies EmailOtpTicket)
  const mail = emailChangeCodeEmail({ name: user.name, newEmail, code, minutes: EMAIL_OTP_TTL_MIN, lang: accountLang(user) })
  await sendEmail(newEmail, mail.subject, mail.html, ACCOUNT_MAIL)
  return ticket
}

/** Vérifie le code saisi puis remplace l'adresse (l'ancienne est prévenue). */
export async function verifyEmailChange(user: User, ticket: string, code: string): Promise<User> {
  let t: EmailOtpTicket
  try {
    t = decryptJson<EmailOtpTicket>(ticket, null as never)
  } catch {
    throw new HttpError(400, 'Demande introuvable : renvoyez un code.', 'email_otp_invalid')
  }
  if (!t || t.u !== user.id || typeof t.h !== 'string') throw new HttpError(400, 'Demande introuvable : renvoyez un code.', 'email_otp_invalid')
  if (t.x < Date.now()) throw new HttpError(400, 'Ce code a expiré : renvoyez-en un nouveau.', 'email_otp_expired')
  if (user.email !== t.from) throw new HttpError(400, 'L’adresse du compte a changé entre-temps : refaites la demande.', 'email_otp_invalid')
  const key = sha256(ticket)
  const fails = otpFails.get(key) ?? 0
  if (fails >= EMAIL_OTP_TRIES) throw new HttpError(400, 'Trop d’essais : renvoyez un nouveau code.', 'email_otp_locked')
  if (otpHash(code.trim(), t) !== t.h) {
    otpFails.set(key, fails + 1)
    if (otpFails.size > 10_000) otpFails.clear()
    throw new HttpError(400, 'Code incorrect.', 'email_otp_wrong')
  }
  otpFails.delete(key)
  return changeEmail(user, t.to, false)
}

export async function emailTaken(email: string, exceptUserId?: number) {
  const [row] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
  return Boolean(row && row.id !== exceptUserId)
}

/**
 * Lien de confirmation envoyé à la nouvelle adresse : jeton chiffré (APP_KEY) qui contient l'ancienne
 * et la nouvelle adresse. Il ne sert qu'une fois : après le changement, l'ancienne adresse ne correspond plus.
 */
export async function requestEmailChange(user: User, newEmail: string) {
  if (newEmail === user.email) throw new HttpError(400, 'C’est déjà votre adresse actuelle.', 'same_email')
  if (await emailTaken(newEmail, user.id)) throw new HttpError(409, 'Cette adresse est déjà utilisée par un autre compte.', 'email_taken')
  const token = encryptJson({ u: user.id, from: user.email, to: newEmail, x: Date.now() + EMAIL_CHANGE_TTL_H * 3600_000 } satisfies EmailChangeToken)
  const mail = emailChangeConfirmEmail({ name: user.name, newEmail, confirmUrl: `${env.APP_URL}/confirm-email?token=${encodeURIComponent(token)}`, hours: EMAIL_CHANGE_TTL_H })
  await sendEmail(newEmail, mail.subject, mail.html, ACCOUNT_MAIL)
}

export async function confirmEmailChange(token: string): Promise<User> {
  let t: EmailChangeToken
  try {
    t = decryptJson<EmailChangeToken>(token, null as never)
  } catch {
    throw new HttpError(400, 'Ce lien n’est pas valable.', 'email_change_invalid')
  }
  if (!t || typeof t.u !== 'number' || t.x < Date.now()) throw new HttpError(400, 'Ce lien a expiré. Refaites la demande depuis votre compte.', 'email_change_expired')
  const [user] = await db.select().from(users).where(eq(users.id, t.u)).limit(1)
  if (!user) throw new HttpError(400, 'Ce lien n’est pas valable.', 'email_change_invalid')
  if (user.email === t.to) return user
  if (user.email !== t.from) throw new HttpError(400, 'Ce lien n’est plus valable : l’adresse du compte a changé entre-temps.', 'email_change_invalid')
  return changeEmail(user, t.to, false)
}

/** Remplace l'adresse (après confirmation, ou par le super admin) et prévient l'ancienne adresse. */
export async function changeEmail(user: User, newEmail: string, byAdmin: boolean): Promise<User> {
  if (await emailTaken(newEmail, user.id)) throw new HttpError(409, 'Cette adresse est déjà utilisée par un autre compte.', 'email_taken')
  const [updated] = await db.update(users).set({ email: newEmail, updatedAt: new Date() }).where(eq(users.id, user.id)).returning()
  if (!updated) throw new HttpError(404, 'Compte introuvable', 'not_found')
  const mail = emailChangedEmail({ name: user.name, newEmail, when: formatWhen(new Date(), user.country), forgotUrl: `${env.APP_URL}/forgot-password`, byAdmin, lang: accountLang(user) })
  await (await import('../jobs/queue')).enqueue('mail.send', { to: user.email, subject: mail.subject, html: mail.html, opts: ACCOUNT_MAIL })
  return updated
}

// ─── Rendu des emails envoyés par le worker ─────────────────────────────────

/** « Chrome sur Windows », « Safari sur iPhone »… Volontairement simple. */
export function describeDevice(ua: string | null | undefined): string {
  if (!ua) return 'Appareil inconnu'
  const os = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
      ? 'iPad'
      : /Android/.test(ua)
        ? 'Android'
        : /Windows/.test(ua)
          ? 'Windows'
          : /Mac OS X|Macintosh/.test(ua)
            ? 'Mac'
            : /CrOS/.test(ua)
              ? 'Chromebook'
              : /Linux/.test(ua)
                ? 'Linux'
                : null
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\/|Opera/.test(ua)
      ? 'Opera'
      : /SamsungBrowser/.test(ua)
        ? 'Samsung Internet'
        : /Firefox\/|FxiOS/.test(ua)
          ? 'Firefox'
          : /Chrome\/|CriOS/.test(ua)
            ? 'Chrome'
            : /Safari\//.test(ua)
              ? 'Safari'
              : null
  if (browser && os) return `${browser} sur ${os}`
  return browser ?? os ?? 'Appareil inconnu'
}

const countryName = (code: string | null | undefined) => {
  if (!code) return null
  try {
    return new Intl.DisplayNames(['fr'], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

export function formatWhen(date: Date, country: string | null | undefined): string {
  const timeZone = timezoneForCountry(country ?? '')
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short', timeZone }).format(date)
}

const METHOD_LABEL: Record<LoginMethod, string> = { password: 'Email et mot de passe', google: 'Google', reset: 'Lien de réinitialisation' }

export type AccountNotice =
  | { userId: number; kind: 'welcome' }
  | ({ userId: number; kind: 'new-login'; method: LoginMethod; at?: string } & LoginContext)
  | { userId: number; kind: 'password-changed'; userAgent: string | null; at?: string }

export async function sendAccountNotice(user: User, notice: AccountNotice): Promise<void> {
  const forgotUrl = `${env.APP_URL}/forgot-password`
  const at = 'at' in notice && notice.at ? new Date(notice.at) : new Date()
  let mail: { subject: string; html: string }
  if (notice.kind === 'welcome') {
    mail = welcomeEmail({ name: user.name, appUrl: env.APP_URL, lang: langOf(user.signupSource) })
  } else if (notice.kind === 'new-login') {
    const where = countryName(notice.country)
    mail = newLoginEmail({
      name: user.name,
      when: formatWhen(at, user.country),
      device: describeDevice(notice.userAgent),
      location: where ? `${where} (IP ${notice.ip})` : `IP ${notice.ip}`,
      method: METHOD_LABEL[notice.method],
      forgotUrl,
    })
  } else {
    mail = passwordChangedEmail({ name: user.name, when: formatWhen(at, user.country), device: describeDevice(notice.userAgent), forgotUrl })
  }
  await sendEmail(user.email, mail.subject, mail.html, ACCOUNT_MAIL)
}
