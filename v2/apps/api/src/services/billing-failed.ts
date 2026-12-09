/**
 * Refused card for a Zuri plan: the seller is told at once, in their language, why the bank refused and what to do.
 * - First payment of a checkout: email and phone notification, the next generic reminder (1 h) is skipped,
 *   the 24 h one stays.
 * - Monthly renewal: email and notification, with the date the plan stays active until.
 * Sent once per attempt (first payment) or once per month (renewal). The super admin is told too.
 * These are payment messages about the seller's own account: sent even to accounts that unsubscribed from news.
 */
import { periodLabel, PLANS, type PlanId } from '@zuri/shared'
import { eq, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { onboardingEmails, subscriptions, users } from '../db/schema'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'
import { button, formatMoney, layout, small } from './emails'

export type CardFailCause = 'funds' | 'expired' | 'cvc' | 'auth' | 'limit' | 'declined' | 'other'

/** Cause behind the bank's (English) message, as Whop and card networks word it. */
export function cardFailCause(message: string | null | undefined): CardFailCause {
  const m = (message ?? '').toLowerCase()
  if (!m) return 'other'
  if (/insufficient|not enough|nsf|solde|fonds/.test(m)) return 'funds'
  if (/expired|expir/.test(m)) return 'expired'
  if (/cvc|cvv|security code|incorrect (card )?number|invalid (card )?number|expiry|exp_|zip|postal/.test(m)) return 'cvc'
  if (/authenticat|3d ?secure|3ds|verification|sca/.test(m)) return 'auth'
  if (/limit|velocity|too many|frequency/.test(m)) return 'limit'
  if (/declin|refus|do not honor|do_not_honor|not permitted|restricted|blocked|fraud|lost|stolen|pickup|generic/.test(m)) return 'declined'
  return 'other'
}

const CAUSE: Record<CardFailCause, { fr: [string, string]; en: [string, string] }> = {
  funds: {
    fr: ['Solde insuffisant sur la carte.', 'Rechargez votre carte ou utilisez-en une autre, puis réessayez.'],
    en: ['Not enough funds on the card.', 'Top up your card or use another one, then try again.'],
  },
  expired: {
    fr: ['La carte est expirée.', 'Utilisez une autre carte, encore valide.'],
    en: ['The card has expired.', 'Use another card that is still valid.'],
  },
  cvc: {
    fr: ['Une information de la carte ne correspond pas (code de sécurité, date ou numéro).', 'Vérifiez le code à 3 chiffres au dos de la carte et la date d’expiration, puis réessayez.'],
    en: ['A card detail does not match (security code, date or number).', 'Check the 3-digit code on the back of the card and the expiry date, then try again.'],
  },
  auth: {
    fr: ['La validation demandée par votre banque n’a pas été faite.', 'Réessayez, puis validez le paiement dans l’application de votre banque ou avec le code reçu par SMS.'],
    en: ['The check asked by your bank was not completed.', 'Try again, then approve the payment in your bank’s app or with the code sent by text message.'],
  },
  limit: {
    fr: ['Le plafond de la carte est atteint.', 'Augmentez le plafond dans l’application de votre banque, attendez qu’il se renouvelle, ou utilisez une autre carte.'],
    en: ['The card limit has been reached.', 'Raise the limit in your bank’s app, wait until it resets, or use another card.'],
  },
  declined: {
    fr: ['Votre banque a bloqué le paiement.', 'Vérifiez dans l’application de votre banque que les paiements en ligne et à l’étranger sont activés, ou utilisez une autre carte.'],
    en: ['Your bank blocked the payment.', 'Check in your bank’s app that online and international payments are turned on, or use another card.'],
  },
  other: {
    fr: ['Votre banque a refusé le paiement.', 'Réessayez dans quelques minutes ou utilisez une autre carte. Si cela persiste, votre banque vous dira pourquoi.'],
    en: ['Your bank refused the payment.', 'Try again in a few minutes or use another card. If it keeps happening, your bank can tell you why.'],
  },
}

export interface CardFailedMail {
  lang: 'fr' | 'en'
  name: string
  plan: string
  months: number
  amount: number
  currency: string
  cause: CardFailCause
  /** Monthly renewal refused: the plan stays active until this date. */
  renewalUntil?: Date | null
  link: string
  whatsapp?: string | null
}

const price = (amount: number, currency: string) => (currency === 'XOF' ? `${amount.toLocaleString('fr-FR')} FCFA` : formatMoney(amount, currency))

export function cardFailedEmail(c: CardFailedMail) {
  const en = c.lang === 'en'
  const first = escapeHtml(c.name.trim().split(/\s+/)[0] ?? '')
  const [why, todo] = CAUSE[c.cause][c.lang]
  const renewal = Boolean(c.renewalUntil)
  const until = c.renewalUntil ? c.renewalUntil.toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const amount = price(c.amount, c.currency)
  const subject = renewal
    ? en
      ? `Your Zuri ${c.plan} renewal did not go through`
      : `Le renouvellement de Zuri ${c.plan} n’est pas passé`
    : en
      ? `Your card payment for Zuri ${c.plan} did not go through`
      : `Votre paiement par carte pour Zuri ${c.plan} n’est pas passé`
  const intro = renewal
    ? en
      ? `<p>The monthly payment of <strong>Zuri ${c.plan}</strong> (${amount}) was refused by your bank.</p>`
      : `<p>Le paiement mensuel de <strong>Zuri ${c.plan}</strong> (${amount}) a été refusé par votre banque.</p>`
    : en
      ? `<p>You tried to pay <strong>Zuri ${c.plan}</strong> (${periodLabel(c.months, true)}, ${amount}) by card, but your bank refused the payment. Nothing was charged.</p>`
      : `<p>Vous avez essayé de payer <strong>Zuri ${c.plan}</strong> (${periodLabel(c.months, false)}, ${amount}) par carte, mais votre banque a refusé le paiement. Rien n’a été prélevé.</p>`
  const box = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px"><tr><td style="padding:14px 16px;font-size:15px;line-height:1.55;color:#292524">
<p style="margin:0"><strong>${en ? 'Reason' : 'Motif'} :</strong> ${escapeHtml(why)}</p>
<p style="margin:8px 0 0"><strong>${en ? 'What to do' : 'Que faire'} :</strong> ${escapeHtml(todo)}</p>
</td></tr></table>`
  const keep = renewal
    ? en
      ? `<p>Your plan stays active until <strong>${until}</strong>. To keep it without interruption, pay before that date from the Subscription page, by card or Mobile Money.</p>`
      : `<p>Votre formule reste active jusqu’au <strong>${until}</strong>. Pour la garder sans coupure, payez avant cette date depuis la page Abonnement, par carte ou par Mobile Money.</p>`
    : en
      ? '<p>You can also pay with Mobile Money if you have an account.</p>'
      : '<p>Vous pouvez aussi payer par Mobile Money si vous avez un compte.</p>'
  const help = c.whatsapp
    ? en
      ? `<p>Need help? Write to us on WhatsApp (${escapeHtml(c.whatsapp)}) or reply to this email.</p>`
      : `<p>Besoin d’aide ? Écrivez-nous sur WhatsApp (${escapeHtml(c.whatsapp)}) ou répondez à cet email.</p>`
    : en
      ? '<p>Need help? Just reply to this email.</p>'
      : '<p>Besoin d’aide ? Répondez simplement à cet email.</p>'
  const html = layout(
    'Zuri',
    `<p>${en ? 'Hi' : 'Bonjour'} ${first},</p>${intro}${box}${keep}${button(c.link, renewal ? (en ? 'Pay my plan' : 'Payer mon abonnement') : en ? 'Try again' : 'Réessayer le paiement')}${help}${small(en ? 'Sent because a payment for your Zuri account was refused.' : 'Envoyé parce qu’un paiement pour votre compte Zuri a été refusé.')}`,
    '#f59e0b',
    c.lang,
  )
  const push = renewal
    ? en
      ? `${why} Your plan stays active until ${until}: pay before then to keep it.`
      : `${why} Votre formule reste active jusqu’au ${until} : payez avant pour la garder.`
    : `${why} ${todo}`
  return { subject, html, push }
}

/** Month counter used to send one renewal notice per month (kept small for the step column). */
const monthStep = (d: Date) => (d.getUTCFullYear() - 2024) * 12 + d.getUTCMonth() + 1

/**
 * Tells the seller (and the super admin) that a card payment was refused. Returns false when already told.
 * attemptId: the billing row of the checkout (first payment) or the original one (renewal).
 */
export async function notifyCardFailed(input: { userId: number; attemptId: number; plan: string; months: number; amount: number; currency: string; message: string | null; renewal: boolean; now?: Date }): Promise<boolean> {
  const now = input.now ?? new Date()
  const kind = input.renewal ? `renewfail_${input.attemptId}` : `billing_${input.attemptId}`
  const step = input.renewal ? monthStep(now) : 0
  const claimed = await db.insert(onboardingEmails).values({ userId: input.userId, kind, step }).onConflictDoNothing().returning({ id: onboardingEmails.id })
  if (!claimed.length) return false
  // First payment: this notice replaces the generic reminder of 1 h (the one of 24 h stays).
  if (!input.renewal) await db.insert(onboardingEmails).values({ userId: input.userId, kind, step: 1 }).onConflictDoNothing()

  const [u] = await db.select().from(users).where(eq(users.id, input.userId)).limit(1)
  if (!u) return false
  const { langOf } = await import('./onboarding')
  const { getSetting } = await import('./platform')
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const { sendPushToUser } = await import('./notifications')
  const [store] = await db.execute<{ locale: string | null; name: string | null }>(dsql`select s.locale, s.name from stores s join store_members m on m.store_id = s.id and m.role = 'owner' where m.user_id = ${u.id} order by s.created_at limit 1`)
  const lang = langOf(u.signupSource, store?.locale ?? null, u.uiLocale)
  const [sub] = input.renewal ? await db.select({ end: subscriptions.currentPeriodEnd }).from(subscriptions).where(eq(subscriptions.userId, u.id)).limit(1) : []
  const plan = PLANS[input.plan as PlanId]?.name ?? input.plan
  const cause = cardFailCause(input.message)
  const app = env.APP_URL.replace(/\/$/, '')
  const link = input.renewal ? `${app}/billing` : `${app}/billing?plan=${input.plan}&months=${input.months}`
  const mail = cardFailedEmail({
    lang,
    name: u.name,
    plan,
    months: input.months,
    amount: input.amount,
    currency: input.currency,
    cause,
    renewalUntil: input.renewal ? (sub?.end ?? now) : null,
    link,
    whatsapp: await getSetting<string | null>('contact.whatsapp', null),
  })
  const replyTo = await getSetting<string | null>('contact.email', null)
  await sendEmail(u.email, mail.subject, mail.html, { ...ZURI_FROM, ...(replyTo ? { replyTo } : {}) }).catch((e) => console.error('[billing failed] email', e))
  await sendPushToUser(u.id, { title: mail.subject, body: mail.push, url: link, tag: `billing-failed-${input.attemptId}`, event: 'platform', sound: 'soft' }).catch(() => 0)

  const { enqueue } = await import('../jobs/queue')
  await enqueue('admin.notify', {
    title: input.renewal ? 'Renouvellement par carte refusé' : 'Paiement par carte refusé',
    body: `${u.name}${store?.name ? ` (${store.name})` : ''} · ${plan} · ${price(input.amount, input.currency)} · ${CAUSE[cause].fr[0]}`,
    path: `/admin/users/${u.id}`,
    tag: `card-failed-${kind}-${step}`,
  }).catch(() => undefined)
  return true
}
