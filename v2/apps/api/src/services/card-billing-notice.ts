/**
 * Annonce : le paiement des abonnements Zuri par carte bancaire est ouvert, depuis n'importe quel pays.
 * Email et notification à tous les comptes actifs, dans leur langue. Réponse vers contact@zurisell.store.
 * Limite d'envoi atteinte : pause, le compte n'est pas marqué, l'admin reprend plus tard.
 */
import { and, eq, sql as dsql } from 'drizzle-orm'
import { PLANS } from '@zuri/shared'
import { db } from '../db/client'
import { onboardingEmails } from '../db/schema'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'

export const CARD_CONTACT = 'contact@zurisell.store'
const KIND = 'card_billing_on'
const SETTING = 'campaign.cardBilling' as const

const AMBER = '#f59e0b'
const INK = '#1c1917'
const PAPER = '#fffcf7'
const LOGO = 'https://zurisell.store/brand/zuri-icone-192.png'
const SANS = '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'

export interface CardContext {
  lang: 'fr' | 'en'
  name: string
  appUrl: string
  unsubscribe: string
}

const money = (n: number, cur: 'usd' | 'eur', en: boolean) =>
  cur === 'usd' ? (en ? `$${n.toFixed(2)}` : `${n.toFixed(2).replace('.', ',')} $`) : en ? `€${n.toFixed(2)}` : `${n.toFixed(2).replace('.', ',')} €`

export function cardBillingEmail(c: CardContext) {
  const en = c.lang === 'en'
  const first = escapeHtml(c.name.trim().split(/\s+/)[0] ?? '')
  const subject = en ? 'Pay your Zuri plan by card, from anywhere in the world' : 'Payez votre abonnement Zuri par carte, depuis n’importe quel pays'
  const preheader = en
    ? 'Visa and Mastercard are now accepted, in dollars or euros. Mobile Money stays available.'
    : 'Visa et Mastercard sont maintenant acceptées, en dollars ou en euros. Le Mobile Money reste disponible.'
  const billing = `${c.appUrl}/billing`
  const X = 'padding-left:36px;padding-right:36px'
  const p = (html: string, extra = '') => `<p style="margin:14px 0 0;font-size:16px;line-height:1.65;color:#292524${extra}">${html}</p>`
  const row = (id: 'starter' | 'pro' | 'business', last = false) => {
    const pl = PLANS[id]
    return `<tr><td style="padding:12px 0;${last ? '' : 'border-bottom:1px solid #f1e6d3;'}font-size:15px;font-weight:800;color:${INK}">${pl.name}</td><td align="right" style="padding:12px 0;${last ? '' : 'border-bottom:1px solid #f1e6d3;'}font-size:15px;color:#292524"><strong>${money(pl.intl.usd, 'usd', en)}</strong> <span style="color:#a8a29e">${en ? 'or' : 'ou'}</span> <strong>${money(pl.intl.eur, 'eur', en)}</strong><span style="color:#78716c"> / ${en ? 'month' : 'mois'}</span></td></tr>`
  }
  const step = (n: number, html: string) =>
    `<tr><td valign="top" style="width:34px;padding:7px 0"><span style="display:inline-block;width:26px;height:26px;border-radius:999px;background:${AMBER};color:${INK};font-size:13px;font-weight:900;line-height:26px;text-align:center">${n}</span></td><td style="padding:7px 0;font-size:15px;line-height:1.55;color:#292524">${html}</td></tr>`
  const check = (html: string) =>
    `<tr><td valign="top" style="width:26px;padding:6px 0;color:#15803d;font-size:16px;font-weight:900">&#10003;</td><td style="padding:6px 0;font-size:15px;line-height:1.55;color:#292524">${html}</td></tr>`

  const html = `<!doctype html><html lang="${c.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Zuri</title>
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%}
@media (max-width:560px){
.zo{padding:0!important}
.zw{border-radius:0!important}
.zp{padding-left:22px!important;padding-right:22px!important}
.zh1{font-size:26px!important}
.zb{width:100%!important}
.zb td{text-align:center!important}
.zb a{display:block!important}
.zprice td{display:block!important;width:100%!important;text-align:left!important}
.zprice td:first-child{border-bottom:0!important;padding-bottom:2px!important}
.zprice td+td{padding-top:0!important}
}
</style></head>
<body style="margin:0;background:#efe9df;font-family:${SANS};color:${INK}">
<span style="display:none!important;opacity:0;color:transparent;max-height:0;max-width:0;overflow:hidden;mso-hide:all">${escapeHtml(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zo" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zw" style="max-width:600px;width:100%;background:${PAPER};border-radius:24px;overflow:hidden;text-align:left">

<tr><td class="zp" style="background:${INK};${X};padding-top:24px;padding-bottom:34px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td><img src="${LOGO}" width="28" height="28" alt="Zuri" style="display:inline-block;vertical-align:middle;border-radius:8px"><span style="vertical-align:middle;margin-left:9px;font-size:19px;font-weight:900;letter-spacing:-.4px;color:${PAPER}">Zuri</span></td>
<td align="right"><span style="display:inline-block;padding:5px 12px;border-radius:999px;background:${AMBER};font-size:12px;font-weight:800;color:${INK}">${en ? 'New' : 'Nouveau'}</span></td>
</tr></table>
<p class="zh1" style="margin:30px 0 0;max-width:480px;font-size:30px;line-height:1.12;font-weight:900;letter-spacing:-.7px;color:${PAPER}">${en ? 'Pay your plan by card, from any country.' : 'Payez votre abonnement par carte, depuis n’importe quel pays.'}</p>
<p style="margin:12px 0 0;max-width:460px;font-size:16px;line-height:1.55;color:#d6d3d1">${en ? 'Visa and Mastercard, in dollars or euros. Your plan is active as soon as you pay.' : 'Visa et Mastercard, en dollars ou en euros. Votre formule est active dès le paiement.'}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:34px">
<p style="margin:0;font-size:16px;line-height:1.65">${en ? 'Hi' : 'Bonjour'} ${first},</p>
${p(en ? 'Many of you asked for it: <strong>you can now pay your Zuri plan by bank card</strong>, wherever you live. In Africa, Europe, America or anywhere else.' : 'Vous êtes nombreux à nous l’avoir demandé : <strong>vous pouvez maintenant payer votre abonnement Zuri par carte bancaire</strong>, où que vous viviez. En Afrique, en Europe, en Amérique ou ailleurs.')}
${p(en ? 'Mobile Money stays available, as before. You choose what suits you best.' : 'Le Mobile Money reste disponible, comme avant. Vous choisissez ce qui vous arrange.')}
</td></tr>

<tr><td class="zp" style="${X};padding-top:26px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdf3e1;border-radius:16px"><tr><td style="padding:18px 22px 10px">
<p style="margin:0 0 4px;font-size:14px;font-weight:800;color:#92400e">${en ? 'Monthly prices by card' : 'Prix par mois, par carte'}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zprice">${row('starter')}${row('pro')}${row('business', true)}</table>
</td></tr></table>
<p style="margin:10px 0 0;font-size:13px;line-height:1.55;color:#78716c">${en ? 'Paying for 6, 12 or 24 months costs less per month.' : 'En payant 6, 12 ou 24 mois, le mois vous revient moins cher.'}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px">
<p style="margin:0;font-size:18px;font-weight:900;letter-spacing:-.3px">${en ? 'How to pay by card' : 'Comment payer par carte'}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px">
${step(1, en ? 'Open the <strong>Subscription</strong> page of your dashboard.' : 'Ouvrez la page <strong>Abonnement</strong> de votre tableau de bord.')}
${step(2, en ? 'Pick your plan and how long: 1, 6, 12 or 24 months.' : 'Choisissez votre formule et la durée : 1, 6, 12 ou 24 mois.')}
${step(3, en ? 'Choose <strong>Bank card</strong>, then pay on the secure payment page.' : 'Choisissez <strong>Carte bancaire</strong>, puis payez sur la page de paiement sécurisée.')}
${step(4, en ? 'Back on Zuri, <strong>your plan is already active</strong>.' : 'De retour sur Zuri, <strong>votre formule est déjà active</strong>.')}
</table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:22px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${check(en ? '<strong>Monthly:</strong> renewed automatically each month. You stop it whenever you want from the Subscription page, in one click.' : '<strong>Au mois :</strong> renouvelé automatiquement chaque mois. Vous l’arrêtez quand vous voulez depuis la page Abonnement, en un clic.')}
${check(en ? '<strong>6, 12 or 24 months:</strong> paid once, nothing is charged afterwards.' : '<strong>6, 12 ou 24 mois :</strong> payé une seule fois, rien n’est prélevé ensuite.')}
${check(en ? 'Your card details are entered on the payment page of our secure partner, never on Zuri.' : 'Votre carte est saisie sur la page de paiement de notre partenaire sécurisé, jamais sur Zuri.')}
</table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:26px">
<table role="presentation" cellpadding="0" cellspacing="0" class="zb"><tr><td style="border-radius:999px;background:${INK}"><a href="${billing}" style="display:inline-block;padding:15px 28px;font-size:16px;font-weight:800;color:${PAPER};text-decoration:none;border-radius:999px">${en ? 'Pay my plan by card' : 'Payer mon abonnement par carte'} &rarr;</a></td></tr></table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px">
${p(en ? 'A question? Simply reply to this email, we answer quickly.' : 'Une question ? Répondez simplement à cet email, nous répondons vite.', ';margin-top:0')}
<p style="margin:18px 0 0;font-size:16px;line-height:1.6">${en ? 'The Zuri team' : 'L’équipe Zuri'}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px;padding-bottom:32px;font-size:12px;line-height:1.6;color:#a8a29e">
${en ? 'You receive this email because you have a Zuri account.' : 'Vous recevez cet email car vous avez un compte Zuri.'} <a href="${c.unsubscribe}" style="color:#78716c">${en ? 'Unsubscribe' : 'Se désinscrire'}</a> · zurisell.store
</td></tr>

</table></td></tr></table></body></html>`
  return { subject, html, preheader }
}

// ─── Envoi ──────────────────────────────────────────────────────────────────

type Recipient = {
  id: number
  email: string
  name: string
  ui_locale: string | null
  signup_source: { from?: string; landing?: string; lang?: string } | null
  is_platform_admin: boolean
  features: Record<string, boolean> | null
  store_locale: string | null
}

/** Tous les comptes actifs et non désinscrits, super admins compris. pending : pas encore reçu. */
async function recipients(opts: { pending?: boolean; userId?: number } = {}) {
  return db.execute<Recipient>(dsql`
    select u.id, u.email, u.name, u.ui_locale, u.signup_source, u.is_platform_admin, u.features, st.locale as store_locale
    from users u
    left join lateral (select x.locale from stores x join store_members m on m.store_id = x.id and m.role = 'owner' where m.user_id = u.id order by x.created_at limit 1) st on true
    where ${opts.userId ? dsql`u.id = ${opts.userId}` : dsql`u.disabled_at is null and u.email_opt_out_at is null`}
      ${opts.pending ? dsql`and not exists (select 1 from onboarding_emails e where e.user_id = u.id and e.kind = ${KIND})` : dsql``}
    order by u.id`)
}

async function contextFor(r: Recipient): Promise<CardContext> {
  const { langOf, unsubscribeUrl } = await import('./onboarding')
  return { lang: langOf(r.signup_source, r.store_locale, r.ui_locale), name: r.name, appUrl: env.APP_URL.replace(/\/$/, ''), unsubscribe: unsubscribeUrl(r.id) }
}

type Sched = { at: string; runAt: string; done?: boolean; sentAt?: string; paused?: string | null } | null

export async function cardBillingStatus() {
  const { getSetting } = await import('./platform')
  const pending = (await recipients({ pending: true })).length
  const [{ n } = { n: 0 }] = await db.execute<{ n: number }>(dsql`select count(*)::int as n from onboarding_emails where kind = ${KIND}`)
  return { pending, sent: n, scheduled: await getSetting<Sched>(SETTING, null) }
}

export async function sendCardBillingTest(userId: number, to: string) {
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const [r] = await recipients({ userId })
  if (!r) throw new Error('user')
  const mail = cardBillingEmail(await contextFor(r))
  await sendEmail(to, `[Test] ${mail.subject}`, mail.html, { ...ZURI_FROM, replyTo: CARD_CONTACT })
  return { email: to, subject: mail.subject }
}

export async function scheduleCardBilling(runAt: Date | null) {
  const { setSetting } = await import('./platform')
  const { enqueue } = await import('../jobs/queue')
  const at = `${Date.now()}`
  const when = runAt && runAt.getTime() > Date.now() ? runAt : new Date()
  await setSetting(SETTING, { at, runAt: when.toISOString() })
  const delay = Math.max(0, Math.round((when.getTime() - Date.now()) / 1000))
  await enqueue('campaign.cardBilling', { at }, { singletonKey: `campaign-card-billing-${at}`, startAfter: delay, expireInSeconds: 3 * 3600 })
  return { runAt: when.toISOString() }
}

export async function cancelCardBilling() {
  const { setSetting } = await import('./platform')
  await setSetting(SETTING, null)
}

/** Envoi effectif (worker). Ignoré si la programmation a été annulée ou remplacée. */
export async function runCardBillingCampaign(at: string): Promise<{ sent: number; skipped?: string }> {
  const { getSetting, setSetting } = await import('./platform')
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const { sendPushToUser } = await import('./notifications')
  const sched = await getSetting<Sched>(SETTING, null)
  if (!sched || sched.at !== at) return { sent: 0, skipped: 'programmation annulée ou remplacée' }
  let sent = 0
  let paused: string | null = null
  for (const r of await recipients({ pending: true })) {
    // Annulation en cours de route.
    if ((await getSetting<Sched>(SETTING, null))?.at !== at) break
    const claimed = await db.insert(onboardingEmails).values({ userId: r.id, kind: KIND, step: 1 }).onConflictDoNothing().returning({ id: onboardingEmails.id })
    if (!claimed.length) continue
    const ctx = await contextFor(r)
    const mail = cardBillingEmail(ctx)
    try {
      await sendEmail(r.email, mail.subject, mail.html, { ...ZURI_FROM, replyTo: CARD_CONTACT })
    } catch (e) {
      // Limit reached or mail service down: this account did not get it. Give the claim back and pause.
      await db.delete(onboardingEmails).where(and(eq(onboardingEmails.userId, r.id), eq(onboardingEmails.kind, KIND)))
      paused = (e as { code?: string })?.code ?? 'mail_error'
      break
    }
    const en = ctx.lang === 'en'
    await sendPushToUser(r.id, {
      title: en ? 'Card payment is here' : 'Le paiement par carte est arrivé',
      body: en ? 'Pay your Zuri plan by Visa or Mastercard, from any country.' : 'Payez votre abonnement Zuri par Visa ou Mastercard, depuis n’importe quel pays.',
      url: `${ctx.appUrl}/billing`,
      tag: 'card-billing',
      event: 'platform',
      sound: 'soft',
    }).catch(() => 0)
    sent++
    await new Promise((res) => setTimeout(res, 550))
  }
  const latest = await getSetting<Sched>(SETTING, null)
  if (latest?.at === at) await setSetting(SETTING, paused ? { ...latest, done: false, paused } : { ...latest, done: true, paused: null, sentAt: new Date().toISOString() })
  return paused ? { sent, skipped: `en pause (${paused})` } : { sent }
}
