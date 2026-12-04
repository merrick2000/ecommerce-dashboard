/**
 * Campagne d'information : Wave Sénégal indisponible.
 * Email et notification à tous les comptes actifs, dans leur langue. Réponse vers contact@zurisell.store.
 */
import { sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { onboardingEmails } from '../db/schema'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'

export const WAVE_CONTACT = 'contact@zurisell.store'
const KIND = 'wave_sn_down'
const SETTING = 'campaign.wave' as const

const AMBER = '#f59e0b'
const INK = '#1c1917'
const PAPER = '#fffcf7'
const LOGO = 'https://zurisell.store/brand/zuri-icone-192.png'
const SANS = '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'

export interface WaveContext {
  lang: 'fr' | 'en'
  name: string
  appUrl: string
  unsubscribe: string
}

export function waveEmail(c: WaveContext) {
  const en = c.lang === 'en'
  const first = escapeHtml(c.name.trim().split(/\s+/)[0] ?? '')
  const subject = en ? 'Wave Senegal is currently unavailable: how to pay your Zuri plan' : 'Wave Sénégal est indisponible : comment payer votre abonnement Zuri'
  const preheader = en
    ? 'Wave payments in Senegal may fail right now. Write to us and we will help you pay another way.'
    : 'Les paiements Wave au Sénégal peuvent échouer en ce moment. Écrivez-nous, on vous aide à payer autrement.'
  const mailto = `mailto:${WAVE_CONTACT}?subject=${encodeURIComponent(en ? 'Paying my plan (Wave Senegal)' : 'Payer mon abonnement (Wave Sénégal)')}`
  const X = 'padding-left:36px;padding-right:36px'
  const p = (html: string, extra = '') => `<p style="margin:14px 0 0;font-size:16px;line-height:1.65;color:#292524${extra}">${html}</p>`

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
}
</style></head>
<body style="margin:0;background:#efe9df;font-family:${SANS};color:${INK}">
<span style="display:none!important;opacity:0;color:transparent;max-height:0;max-width:0;overflow:hidden;mso-hide:all">${escapeHtml(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zo" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zw" style="max-width:600px;width:100%;background:${PAPER};border-radius:24px;overflow:hidden;text-align:left">

<tr><td class="zp" style="background:${INK};${X};padding-top:24px;padding-bottom:34px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td><img src="${LOGO}" width="28" height="28" alt="Zuri" style="display:inline-block;vertical-align:middle;border-radius:8px"><span style="vertical-align:middle;margin-left:9px;font-size:19px;font-weight:900;letter-spacing:-.4px;color:${PAPER}">Zuri</span></td>
<td align="right" style="font-size:13px;font-weight:700;color:${AMBER}">${en ? 'Service information' : 'Information de service'}</td>
</tr></table>
<p class="zh1" style="margin:30px 0 0;max-width:470px;font-size:30px;line-height:1.12;font-weight:900;letter-spacing:-.7px;color:${PAPER}">${en ? 'Wave Senegal is currently unavailable.' : 'Wave Sénégal est actuellement indisponible.'}</p>
<p style="margin:12px 0 0;max-width:450px;font-size:16px;line-height:1.55;color:#d6d3d1">${en ? 'Want to pay your Zuri plan with Wave? Write to us, we will help you.' : 'Vous voulez payer votre abonnement Zuri par Wave ? Écrivez-nous, on vous aide.'}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:34px">
<p style="margin:0;font-size:16px;line-height:1.65">${en ? 'Hi' : 'Bonjour'} ${first},</p>
${p(en ? 'The <strong>Wave network in Senegal is unstable</strong> at the moment: a Wave payment may fail or stay pending. This outage comes from Wave and <strong>does not depend on us</strong>.' : 'Le <strong>réseau Wave au Sénégal est instable</strong> en ce moment : un paiement par Wave peut échouer ou rester en attente. Cette panne vient de Wave et <strong>ne dépend pas de nous</strong>.')}
${p(en ? 'If you want to pay your subscription with Wave, <strong>contact us directly</strong> before trying again. We will tell you how to pay without losing any time.' : 'Si vous souhaitez payer votre abonnement par Wave, <strong>contactez-nous directement</strong> avant de réessayer. Nous vous indiquerons comment régler sans perdre de temps.')}
</td></tr>

<tr><td class="zp" style="${X};padding-top:26px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdf3e1;border-radius:16px"><tr><td style="padding:20px 22px">
<p style="margin:0;font-size:14px;font-weight:800;color:#92400e">${en ? 'Two ways to reach us' : 'Deux façons de nous joindre'}</p>
<p style="margin:10px 0 0;font-size:15px;line-height:1.6;color:#292524"><strong>1.</strong> ${en ? 'Simply <strong>reply to this email</strong>.' : 'Répondez simplement <strong>à cet email</strong>.'}</p>
<p style="margin:6px 0 0;font-size:15px;line-height:1.6;color:#292524"><strong>2.</strong> ${en ? 'Write to' : 'Écrivez à'} <a href="${mailto}" style="color:${INK};font-weight:800">${WAVE_CONTACT}</a></p>
</td></tr></table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:26px">
<table role="presentation" cellpadding="0" cellspacing="0" class="zb"><tr><td style="border-radius:999px;background:${INK}"><a href="${mailto}" style="display:inline-block;padding:15px 28px;font-size:16px;font-weight:800;color:${PAPER};text-decoration:none;border-radius:999px">${en ? 'Write to Zuri' : 'Écrire à Zuri'} &rarr;</a></td></tr></table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px">
${p(en ? 'Thank you for your patience. We are sorry for the inconvenience.' : 'Merci pour votre patience, et désolés pour la gêne.', ';margin-top:0')}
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

/** Tous les comptes actifs, non désinscrits, hors super admins. pending : pas encore reçu. */
async function recipients(opts: { pending?: boolean; userId?: number } = {}) {
  return db.execute<Recipient>(dsql`
    select u.id, u.email, u.name, u.ui_locale, u.signup_source, u.is_platform_admin, u.features, st.locale as store_locale
    from users u
    left join lateral (select x.locale from stores x join store_members m on m.store_id = x.id and m.role = 'owner' where m.user_id = u.id order by x.created_at limit 1) st on true
    where ${opts.userId ? dsql`u.id = ${opts.userId}` : dsql`u.disabled_at is null and u.email_opt_out_at is null and u.is_platform_admin = false`}
      ${opts.pending ? dsql`and not exists (select 1 from onboarding_emails e where e.user_id = u.id and e.kind = ${KIND})` : dsql``}
    order by u.id`)
}

async function contextFor(r: Recipient): Promise<WaveContext> {
  const { langOf, unsubscribeUrl } = await import('./onboarding')
  return { lang: langOf(r.signup_source, r.store_locale, r.ui_locale), name: r.name, appUrl: env.APP_URL.replace(/\/$/, ''), unsubscribe: unsubscribeUrl(r.id) }
}

type Sched = { at: string; runAt: string; done?: boolean; sentAt?: string } | null

export async function waveStatus() {
  const { getSetting } = await import('./platform')
  const pending = (await recipients({ pending: true })).length
  const [{ n } = { n: 0 }] = await db.execute<{ n: number }>(dsql`select count(*)::int as n from onboarding_emails where kind = ${KIND}`)
  return { pending, sent: n, scheduled: await getSetting<Sched>(SETTING, null) }
}

export async function sendWaveTest(userId: number, to: string) {
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const [r] = await recipients({ userId })
  if (!r) throw new Error('user')
  const mail = waveEmail(await contextFor(r))
  await sendEmail(to, `[Test] ${mail.subject}`, mail.html, { ...ZURI_FROM, replyTo: WAVE_CONTACT })
  return { email: to, subject: mail.subject }
}

export async function scheduleWave(runAt: Date | null) {
  const { setSetting } = await import('./platform')
  const { enqueue } = await import('../jobs/queue')
  const at = `${Date.now()}`
  const when = runAt && runAt.getTime() > Date.now() ? runAt : new Date()
  await setSetting(SETTING, { at, runAt: when.toISOString() })
  const delay = Math.max(0, Math.round((when.getTime() - Date.now()) / 1000))
  await enqueue('campaign.wave', { at }, { singletonKey: `campaign-wave-${at}`, startAfter: delay, expireInSeconds: 3 * 3600 })
  return { runAt: when.toISOString() }
}

export async function cancelWave() {
  const { setSetting } = await import('./platform')
  await setSetting(SETTING, null)
}

/** Envoi effectif (worker). Ignoré si la programmation a été annulée ou remplacée. */
export async function runWaveCampaign(at: string): Promise<{ sent: number; skipped?: string }> {
  const { getSetting, setSetting } = await import('./platform')
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const { sendPushToUser } = await import('./notifications')
  const sched = await getSetting<Sched>(SETTING, null)
  if (!sched || sched.at !== at) return { sent: 0, skipped: 'programmation annulée ou remplacée' }
  let sent = 0
  for (const r of await recipients({ pending: true })) {
    // Annulation en cours de route.
    if ((await getSetting<Sched>(SETTING, null))?.at !== at) break
    const claimed = await db.insert(onboardingEmails).values({ userId: r.id, kind: KIND, step: 1 }).onConflictDoNothing().returning({ id: onboardingEmails.id })
    if (!claimed.length) continue
    const ctx = await contextFor(r)
    const mail = waveEmail(ctx)
    await sendEmail(r.email, mail.subject, mail.html, { ...ZURI_FROM, replyTo: WAVE_CONTACT }).catch(() => undefined)
    const en = ctx.lang === 'en'
    await sendPushToUser(r.id, {
      title: en ? 'Wave Senegal unavailable' : 'Wave Sénégal indisponible',
      body: en ? `Paying your plan with Wave? Write to ${WAVE_CONTACT}, we will help you.` : `Vous payez votre abonnement par Wave ? Écrivez à ${WAVE_CONTACT}, on vous aide.`,
      url: `${ctx.appUrl}/billing`,
      tag: 'wave-sn',
      event: 'platform',
      sound: 'soft',
    }).catch(() => 0)
    sent++
    await new Promise((res) => setTimeout(res, 550))
  }
  await setSetting(SETTING, { ...sched, done: true, sentAt: new Date().toISOString() })
  return { sent }
}
