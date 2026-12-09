/**
 * Abonnement payé : confirmation au vendeur (email + notification, dans la langue de son compte)
 * et alerte spéciale aux super admins (notification dorée avec son propre son, Telegram et email).
 * Appelé une seule fois par paiement, juste après le passage à « payé ».
 */
import { PLANS, periodLabel, type PlanId } from '@zuri/shared'
import { and, count, eq, isNull } from 'drizzle-orm'
import { sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { billingPayments, users } from '../db/schema'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'
import { adminSubscriptionEmail, formatMoney, subscriptionPaidEmail } from './emails'
import { sendPushToUser, telegramEnabled } from './notifications'
import { sendEmail, sendTelegramTo, ZURI_FROM } from './notify'
import { langOf } from './onboarding'
import { getSetting } from './platform'
import { billingRef } from '../lib/billing-ref'

type Paid = typeof billingPayments.$inferSelect

const METHOD: Record<string, [string, string]> = {
  whop: ['Carte bancaire', 'Bank card'],
  orchestrator: ['Mobile Money', 'Mobile Money'],
  feexpay: ['Mobile Money', 'Mobile Money'],
  fedapay: ['Mobile Money', 'Mobile Money'],
  paydunya: ['Mobile Money', 'Mobile Money'],
  pawapay: ['Mobile Money', 'Mobile Money'],
}

const day = (d: Date, en: boolean) => d.toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export async function onSubscriptionPaid(bp: Paid, start: Date, end: Date) {
  const [u] = await db.select().from(users).where(eq(users.id, bp.userId)).limit(1)
  if (!u) return
  const [store] = await db.execute<{ name: string; locale: string | null }>(
    dsql`select s.name, s.locale from stores s join store_members m on m.store_id = s.id and m.role = 'owner' where m.user_id = ${u.id} order by s.created_at limit 1`,
  )
  const lang = langOf(u.signupSource as never, store?.locale, u.uiLocale)
  const en = lang === 'en'
  const plan = PLANS[bp.plan as PlanId]?.name ?? bp.plan
  const amount = formatMoney(bp.amount, bp.currency)
  const method = bp.method ?? (METHOD[bp.provider] ?? ['Mobile Money', 'Mobile Money'])[en ? 1 : 0]
  const app = env.APP_URL.replace(/\/$/, '')
  const replyTo = await getSetting<string | null>('contact.email', null)

  // 1. Le vendeur : reçu complet.
  const mail = subscriptionPaidEmail({
    lang,
    name: u.name,
    plan,
    period: periodLabel(bp.months, en),
    amount,
    start: day(start, en),
    end: day(end, en),
    startsLater: start.getTime() > Date.now() + 60_000,
    ref: billingRef(bp.id),
    method,
    link: `${app}/billing`,
  })
  await sendEmail(u.email, mail.subject, mail.html, { ...ZURI_FROM, ...(replyTo ? { replyTo } : {}) }).catch((e) => console.error('[billing-paid] email', e))
  await sendPushToUser(u.id, {
    title: en ? `Zuri ${plan} is active` : `Zuri ${plan} est actif`,
    body: en ? `Payment received (${amount}). Valid until ${day(end, en)}.` : `Paiement reçu (${amount}). Valable jusqu’au ${day(end, en)}.`,
    url: `${app}/billing`,
    tag: `billing-paid-${bp.id}`,
    event: 'platform',
    sound: 'sale',
  }).catch(() => 0)

  // 2. Les super admins : alerte dorée, toujours par email en plus (trace écrite).
  const [{ n } = { n: 0 }] = await db.select({ n: count() }).from(billingPayments).where(eq(billingPayments.status, 'paid'))
  const admins = await db.select({ id: users.id, email: users.email, telegramChatId: users.telegramChatId }).from(users).where(and(eq(users.isPlatformAdmin, true), isNull(users.disabledAt)))
  const link = `${app}/admin/users/${u.id}`
  const title = `${u.name} passe à Zuri ${plan}`
  const body = `${amount} pour ${periodLabel(bp.months, false)}${store?.name ? ` · ${store.name}` : ''}. Abonnement payé n° ${n}.`
  const adminMail = adminSubscriptionEmail({ seller: u.name, email: u.email, store: store?.name ?? null, plan, period: periodLabel(bp.months, false), amount, end: day(end, false), method, total: n, link })
  for (const a of admins) {
    await sendPushToUser(a.id, { title, body, url: link, tag: `admin-sub-${bp.id}`, event: 'platform', sound: 'subscription' }).catch(() => 0)
    if (a.telegramChatId && telegramEnabled()) {
      await sendTelegramTo(
        a.telegramChatId,
        `<b>NOUVEL ABONNEMENT</b>\n\n<b>${escapeHtml(u.name)}</b> passe à <b>Zuri ${escapeHtml(plan)}</b>\n${escapeHtml(amount)} · ${escapeHtml(periodLabel(bp.months, false))}\n${store?.name ? `Boutique : ${escapeHtml(store.name)}\n` : ''}Valable jusqu’au ${escapeHtml(day(end, false))}\nAbonnement payé n° ${n}\n\n<a href="${escapeHtml(link)}">Voir le compte</a>`,
      ).catch(() => undefined)
    }
    await sendEmail(a.email, adminMail.subject, adminMail.html, { ...ZURI_FROM }).catch(() => undefined)
  }
}
