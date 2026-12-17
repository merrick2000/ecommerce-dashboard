/**
 * Campagnes ponctuelles envoyées par le super admin (ex. dernier jour du Black Friday).
 * Rendu pur (testable, prévisualisable) séparé de l'envoi.
 */
import { BILLING_FREE_MONTHS, billingCurrencyFor, effectivePlan, intlPriceFor, PLANS, priceFor, promoActive, promoPrice, promoPriceIntl, type BillingCurrency, type BillingMonths, type BillingPromo, type PlanId } from '@zuri/shared'
import { sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { onboardingEmails } from '../db/schema'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'

export interface LastDayContext {
  lang: 'fr' | 'en'
  cur: BillingCurrency
  name: string
  /** Situation du compte : formule offerte (early), offre gratuite limitée (free), rien (expired). */
  status: { kind: 'early' | 'free' | 'expired' | 'launch'; until: string | null }
  promo: BillingPromo
  appUrl: string
  unsubscribe: string
}

const DURATIONS: BillingMonths[] = [1, 6, 12, 24]

export function money(n: number, cur: BillingCurrency, en: boolean) {
  if (cur === 'xof') return `${new Intl.NumberFormat('fr-FR').format(n).replace(/ /g, ' ')} FCFA`
  return new Intl.NumberFormat(en ? 'en-US' : 'fr-FR', { style: 'currency', currency: cur === 'eur' ? 'EUR' : 'USD', minimumFractionDigits: n % 1 ? 2 : 0 }).format(n).replace(/ /g, ' ')
}

function price(plan: PlanId, months: number, cur: BillingCurrency, promo: BillingPromo, now: number) {
  const full = cur === 'xof' ? priceFor(plan, months) : intlPriceFor(plan, cur, months)
  const sale = cur === 'xof' ? promoPrice(full, promo, now) : promoPriceIntl(full, promo, now)
  const perMonth = cur === 'xof' ? Math.round(sale / months / 5) * 5 : Math.round((sale / months) * 100) / 100
  return { full, sale, perMonth }
}

/** Preuve sociale de la campagne (chiffres confirmés par l'équipe). */
const SOCIAL = { stores: 500, story: { name: 'Sokhna Finds', url: 'https://sokhna-finds.zurisell.store', customers: '1 000' } }

const AMBER = '#f59e0b'
const INK = '#1c1917'
const PAPER = '#fffcf7'
const LOGO = 'https://zurisell.store/brand/zuri-icone-192.png'

/** Heure de clôture (GMT) tirée de la vraie fin de l'offre : 23 h 59 / 11:59 pm. */
export function closing(endsAt: string) {
  const d = new Date(endsAt)
  const H = d.getUTCHours()
  const hh = String(H).padStart(2, '0')
  const mm = String(d.getUTCMinutes()).padStart(2, '0')
  return { hh, mm, fr: `${H} h ${mm}`, en: `${H % 12 || 12}:${mm} ${H < 12 ? 'am' : 'pm'}` }
}

export function lastDayEmail(c: LastDayContext, now = Date.now()) {
  const en = c.lang === 'en'
  const first = escapeHtml(c.name.trim().split(/\s+/)[0] ?? '')
  const pct = c.promo.percent
  const pctTxt = en ? `-${pct}%` : `-${pct} %`
  const label = escapeHtml(c.promo.label)
  const day = (iso: string) => new Date(iso).toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const fmt = (n: number) => money(n, c.cur, en)
  const link = (plan: PlanId, months: number) => `${c.appUrl}/billing?plan=${plan}&months=${months}`
  const SANS = '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'
  const customers = en ? SOCIAL.story.customers.replace(' ', ',') : SOCIAL.story.customers
  const { hh, mm, fr: hFr, en: hEn } = closing(c.promo.endsAt)

  const subject = en ? `${c.promo.label} extension: everything ends tonight at ${hEn}` : `Prolongation ${c.promo.label} : tout s’arrête ce soir à ${hFr}`
  const preheader = en
    ? `We extended ${c.promo.label} for a few days. Last hours: ${pctTxt} on every plan and the launch price, gone at midnight.`
    : `On avait prolongé le ${c.promo.label} de quelques jours. Dernières heures : ${pctTxt} sur toutes les formules et le prix de lancement, fini à minuit.`

  const year = price('pro', 12, c.cur, c.promo, now)
  const saved = year.full - year.sale
  const starter = price('starter', 1, c.cur, c.promo, now)
  const business = price('business', 1, c.cur, c.promo, now)

  const btn = (href: string, text: string, bg: string, fg: string) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" class="zb"><tr><td style="border-radius:999px;background:${bg}"><a href="${href}" style="display:inline-block;padding:16px 30px;font-size:16px;font-weight:800;color:${fg};text-decoration:none;border-radius:999px">${text} &rarr;</a></td></tr></table>`

  // Horloge figée sur l'heure de clôture.
  const clock = [hh[0]!, hh[1]!, ':', mm[0]!, mm[1]!]
    .map((d) =>
      d === ':'
        ? `<td style="padding:0 3px 4px;font-size:26px;font-weight:900;color:${INK}">:</td>`
        : `<td style="padding:0 2px"><div style="width:38px;height:50px;line-height:50px;border-radius:8px;background:${INK};color:${AMBER};font-size:28px;font-weight:900;text-align:center">${d}</div></td>`,
    )
    .join('')

  const rows = ([1, 6, 24] as BillingMonths[]).map((m) => {
    const p = price('pro', m, c.cur, c.promo, now)
    const lbl = m === 1 ? (en ? '1 month' : '1 mois') : m === 6 ? (en ? '6 months' : '6 mois') : en ? '2 years' : '2 ans'
    const per = en ? `${fmt(p.perMonth)}/mo` : `${fmt(p.perMonth)} / mois`
    const note = BILLING_FREE_MONTHS[m] ? `<span style="color:#047857">${en ? `+${BILLING_FREE_MONTHS[m]} months free` : `+${BILLING_FREE_MONTHS[m]} mois offerts`}</span> · ${per}` : m === 1 ? (en ? 'No commitment' : 'Sans engagement') : per
    return `<tr>
<td style="padding:15px 0;border-bottom:1px solid #ebe5da"><a href="${link('pro', m)}" style="text-decoration:none;color:${INK}"><span style="font-size:16px;font-weight:800">Pro, ${lbl}</span><br><span style="font-size:13px;color:#78716c">${note}</span></a></td>
<td align="right" style="padding:15px 0;border-bottom:1px solid #ebe5da;white-space:nowrap"><a href="${link('pro', m)}" style="text-decoration:none;color:${INK}"><span style="font-size:13px;color:#a8a29e;text-decoration:line-through">${fmt(p.full)}</span><br><span style="font-size:17px;font-weight:800">${fmt(p.sale)}</span></a></td>
</tr>`
  }).join('')

  const pay =
    c.cur === 'xof'
      ? en
        ? 'Pay by Mobile Money in one minute: Orange Money, MTN, Moov, Wave depending on your country.'
        : 'Paiement par Mobile Money en une minute : Orange Money, MTN, Moov, Wave selon votre pays.'
      : en
        ? 'Prices shown in your currency. Payment is made by Mobile Money; paying from another country? Reply to this email and we will sort it out with you before tonight.'
        : 'Prix affichés dans votre devise. Le paiement se fait par Mobile Money ; vous payez depuis un autre pays ? Répondez à cet email, on trouve la solution avec vous avant ce soir.'

  const ps =
    c.status.kind === 'early' && c.status.until
      ? en
        ? `Your complimentary Pro plan runs until ${day(c.status.until)}. Choosing today does not cut it short: your paid period starts right after, at the launch price.`
        : `Votre formule Pro offerte court jusqu’au ${day(c.status.until)}. Choisir aujourd’hui ne la raccourcit pas : votre période payée démarre juste après, au prix de lancement.`
      : c.status.kind === 'free' && c.status.until
        ? en
          ? `Your free plan ends on ${day(c.status.until)}, with its limits. Today is the cheapest day to unlock everything.`
          : `Votre offre gratuite se termine le ${day(c.status.until)}, avec ses limites. Aujourd’hui est le jour le moins cher pour tout débloquer.`
        : en
          ? 'You do not have an active plan yet. Starting today is the cheapest it will ever be.'
          : 'Vous n’avez pas encore de formule active. Démarrer aujourd’hui ne sera jamais moins cher.'

  const X = 'padding-left:36px;padding-right:36px'
  const html = `<!doctype html><html lang="${c.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Zuri</title>
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%}
@media (max-width:560px){
.zo{padding:0!important}
.zw{border-radius:0!important}
.zp{padding-left:22px!important;padding-right:22px!important}
.zbig{font-size:96px!important;letter-spacing:-5px!important}
.zh1{font-size:28px!important}
.zcol{display:block!important;width:100%!important;text-align:left!important}
.zclock{padding-top:22px!important}
.zprice{font-size:42px!important}
.zb{width:100%!important}
.zb td{text-align:center!important}
.zb a{display:block!important}
}
</style></head>
<body style="margin:0;background:#efe9df;font-family:${SANS};color:${INK}">
<span style="display:none!important;opacity:0;color:transparent;max-height:0;max-width:0;overflow:hidden;mso-hide:all">${escapeHtml(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zo" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zw" style="max-width:600px;width:100%;background:${PAPER};border-radius:24px;overflow:hidden;text-align:left">

<tr><td class="zp" style="background:${AMBER};${X};padding-top:24px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td><img src="${LOGO}" width="28" height="28" alt="Zuri" style="display:inline-block;vertical-align:middle;border-radius:8px;border:1.5px solid ${INK}"><span style="vertical-align:middle;margin-left:9px;font-size:19px;font-weight:900;letter-spacing:-.4px;color:${INK}">Zuri</span></td>
<td align="right" style="font-size:13px;font-weight:700;color:${INK}">${en ? `${label} extended, last day` : `${label} prolongé, dernier jour`}</td>
</tr></table>
</td></tr>

<tr><td class="zp" style="background:${AMBER};${X};padding-top:30px;padding-bottom:40px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td class="zcol" valign="bottom"><p class="zbig" style="margin:0;font-size:120px;line-height:.9;font-weight:900;letter-spacing:-6px;color:${INK}">${pctTxt}</p></td>
<td class="zcol zclock" valign="bottom" align="right" style="padding-bottom:6px"><p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#451a03">${en ? 'Ends tonight (GMT)' : 'Fin ce soir (GMT)'}</p><table role="presentation" cellpadding="0" cellspacing="0" style="display:inline-table"><tr>${clock}</tr></table></td>
</tr></table>
<p class="zh1" style="margin:26px 0 0;max-width:460px;font-size:32px;line-height:1.1;font-weight:900;letter-spacing:-.8px;color:${INK}">${en ? 'The Zuri launch price disappears tonight.' : 'Le prix de lancement Zuri disparaît ce soir.'}</p>
<p style="margin:14px 0 26px;max-width:440px;font-size:16px;line-height:1.55;color:#451a03">${en ? `We extended the ${label} offer for a few more days. This extension ends tonight, and the launch price goes with it. There will be no other.` : `Nous avions prolongé l’offre ${label} de quelques jours. Cette prolongation se termine ce soir, et notre prix de lancement avec elle. Il n’y en aura pas d’autre.`}</p>
${btn(link('pro', 12), en ? `Get ${pctTxt} now` : `Profiter de ${pctTxt} maintenant`, INK, PAPER)}
</td></tr>

<tr><td class="zp" style="${X};padding-top:40px">
<p style="margin:0;font-size:17px;line-height:1.6">${en ? 'Hi' : 'Bonjour'} ${first},</p>
<p style="margin:14px 0 0;font-size:17px;line-height:1.6">${en ? `More than <strong>${SOCIAL.stores} stores</strong> have already used this offer to grow their business with Zuri.` : `Plus de <strong>${SOCIAL.stores} boutiques</strong> ont déjà profité de cette offre pour faire grandir leur business avec Zuri.`}</p>
<p style="margin:14px 0 0;font-size:17px;line-height:1.6">${en ? `Take <a href="${SOCIAL.story.url}" style="color:${INK};font-weight:800;text-decoration:underline;text-decoration-color:${AMBER};text-decoration-thickness:3px">${SOCIAL.story.name}</a>: from the United States, the store sells across Africa and has already served more than <strong>${customers} customers</strong>, with a Zuri store.` : `Prenez <a href="${SOCIAL.story.url}" style="color:${INK};font-weight:800;text-decoration:underline;text-decoration-color:${AMBER};text-decoration-thickness:3px">${SOCIAL.story.name}</a> : depuis les États-Unis, cette boutique vend partout en Afrique et a déjà servi plus de <strong>${customers} clients</strong>, avec une boutique Zuri.`}</p>
<p style="margin:14px 0 0;font-size:20px;line-height:1.4;font-weight:900;letter-spacing:-.3px">${en ? 'The next one could be you.' : 'La prochaine, ce pourrait être vous.'}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:36px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${INK};border-radius:20px">
<tr><td style="padding:28px 28px 24px">
<p style="margin:0;font-size:14px;font-weight:700;color:${AMBER}">${en ? 'Our best offer' : 'Notre meilleure offre'}</p>
<p style="margin:6px 0 0;font-size:22px;font-weight:900;letter-spacing:-.4px;color:${PAPER}">Zuri ${PLANS.pro.name}, ${en ? '1 year' : '1 an'}</p>
<p style="margin:4px 0 0;font-size:14px;color:#d6d3d1">${en ? '2 months free included' : '2 mois offerts inclus'}</p>
<p style="margin:22px 0 0;font-size:15px;color:#a8a29e;text-decoration:line-through">${fmt(year.full)}</p>
<p class="zprice" style="margin:0;font-size:50px;line-height:1.05;font-weight:900;letter-spacing:-2px;color:${PAPER}">${fmt(year.sale)}</p>
<p style="margin:8px 0 0;font-size:14px;color:#d6d3d1">${en ? `${fmt(year.perMonth)} per month. You keep` : `${fmt(year.perMonth)} par mois. Vous gardez`} <strong style="color:${AMBER}">${fmt(saved)}</strong>${en ? ' in your pocket.' : ' en poche.'}</p>
</td></tr>
<tr><td style="padding:0 28px"><div style="border-top:2px dashed #44403c;font-size:0;line-height:0">&nbsp;</div></td></tr>
<tr><td style="padding:22px 28px 28px">
<p style="margin:0 0 20px;font-size:14px;line-height:1.7;color:#d6d3d1">${en ? '3 stores, unlimited products and orders, 10 team members, Mobile Money on your store, no Zuri badge.' : '3 boutiques, produits et commandes illimités, 10 membres d’équipe, Mobile Money sur votre boutique, sans la mention Zuri.'}</p>
${btn(link('pro', 12), en ? `Lock in ${pctTxt}` : `Bloquer mes ${pctTxt}`, AMBER, INK)}
</td></tr>
</table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:30px">
<p style="margin:0 0 4px;font-size:15px;font-weight:800">${en ? 'Prefer another duration?' : 'Une autre durée ?'}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
<p style="margin:14px 0 0;font-size:14px;line-height:1.6;color:#57534e">${en ? 'Just starting?' : 'Vous démarrez ?'} <a href="${link('starter', 1)}" style="color:${INK};font-weight:800">Starter</a> ${en ? 'at' : 'à'} ${fmt(starter.sale)}${en ? '/mo' : ' / mois'}. ${en ? 'Bigger team?' : 'Grande équipe ?'} <a href="${link('business', 1)}" style="color:${INK};font-weight:800">Business</a> ${en ? 'at' : 'à'} ${fmt(business.sale)}${en ? '/mo' : ' / mois'}.</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:30px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdecea;border-radius:16px"><tr><td style="padding:18px 20px;font-size:15px;line-height:1.55;color:#7f1d1d">
<strong>${en ? 'Tomorrow' : 'Demain'}</strong>, ${en ? `the same year of Pro costs ${fmt(year.full)}. Same plan, same features, ${fmt(saved)} more.` : `la même année de Pro coûte ${fmt(year.full)}. Même formule, mêmes fonctions, ${fmt(saved)} de plus.`}
</td></tr></table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:30px">
<p style="margin:0;font-size:15px;line-height:1.7;color:#44403c">${en ? `<strong style="color:${INK}">Your price is locked</strong> for the whole period. <strong style="color:${INK}">You lose no day</strong>: your paid period starts when the current one ends. <strong style="color:${INK}">No commitment, 0% commission</strong>, nothing is charged automatically.` : `<strong style="color:${INK}">Votre prix est bloqué</strong> pour toute la période. <strong style="color:${INK}">Vous ne perdez aucun jour</strong> : la période payée commence à la fin de celle en cours. <strong style="color:${INK}">Sans engagement, 0 % de commission</strong>, rien n’est prélevé automatiquement.`}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:30px">
<p style="margin:0;font-size:17px;line-height:1.6">${en ? 'See you tonight,' : 'À ce soir,'}<br><strong>${en ? 'The Zuri team' : 'L’équipe Zuri'}</strong></p>
<p style="margin:18px 0 0;font-size:15px;line-height:1.6;color:#44403c"><strong style="color:${INK}">${en ? 'P.S.' : 'PS :'}</strong> ${ps}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:36px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${AMBER};border-radius:20px"><tr><td style="padding:28px">
<p style="margin:0;font-size:24px;line-height:1.15;font-weight:900;letter-spacing:-.5px;color:${INK}">${en ? `${pctTxt} until ${hEn}.<br>Not one minute more.` : `${pctTxt} jusqu’à ${hFr}.<br>Pas une minute de plus.`}</p>
<div style="height:20px;line-height:20px">&nbsp;</div>
${btn(c.appUrl + '/billing', en ? 'Choose my plan' : 'Choisir ma formule', INK, PAPER)}
<p style="margin:16px 0 0;font-size:13px;line-height:1.55;color:#451a03">${pay}</p>
</td></tr></table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:26px;padding-bottom:32px;font-size:12px;line-height:1.6;color:#a8a29e">
${en ? 'You receive this email because you have a Zuri account.' : 'Vous recevez cet email car vous avez un compte Zuri.'} <a href="${c.unsubscribe}" style="color:#78716c">${en ? 'Unsubscribe' : 'Se désinscrire'}</a> · zurisell.store
</td></tr>

</table></td></tr></table></body></html>`
  return { subject, html, preheader }
}


// ─── Envoi ──────────────────────────────────────────────────────────────────

const LASTDAY_KIND = 'bf_lastday'

type Recipient = {
  id: number
  email: string
  name: string
  ui_locale: string | null
  signup_source: { from?: string; landing?: string; lang?: string } | null
  created_at: Date | string
  is_platform_admin: boolean
  features: Record<string, boolean> | null
  country: string | null
  store_country: string | null
  store_locale: string | null
  sub_plan: PlanId | null
  sub_end: Date | string | null
  sub_source: string | null
}

/**
 * Destinataires : comptes actifs, non désinscrits, hors super admins, sans abonnement PAYÉ en cours.
 * Les formules offertes (Pro jusqu'au 31 décembre, offert par l'admin) sont incluses.
 * pending : ceux qui ne l'ont pas encore reçu.
 */
async function recipients(opts: { pending?: boolean; userId?: number } = {}) {
  return db.execute<Recipient>(dsql`
    select u.id, u.email, u.name, u.ui_locale, u.signup_source, u.created_at, u.is_platform_admin, u.features, u.country,
      st.country as store_country, st.locale as store_locale,
      s.plan as sub_plan, s.current_period_end as sub_end, s.source as sub_source
    from users u
    left join subscriptions s on s.user_id = u.id
    left join lateral (select x.country, x.locale from stores x join store_members m on m.store_id = x.id and m.role = 'owner' where m.user_id = u.id order by x.created_at limit 1) st on true
    where ${opts.userId ? dsql`u.id = ${opts.userId}` : dsql`u.disabled_at is null and u.email_opt_out_at is null and u.is_platform_admin = false
      and not coalesce(s.source = 'paid' and s.current_period_end > now(), false)`}
      ${opts.pending ? dsql`and not exists (select 1 from onboarding_emails e where e.user_id = u.id and e.kind = ${LASTDAY_KIND})` : dsql``}
    order by u.id`)
}

async function contextFor(r: Recipient, promo: BillingPromo): Promise<LastDayContext> {
  const { langOf, unsubscribeUrl } = await import('./onboarding')
  const { launchCalendar, planNow } = await import('./platform')
  const sub = r.sub_plan && r.sub_end ? { plan: r.sub_plan, currentPeriodEnd: r.sub_end } : null
  const eff = effectivePlan({ createdAt: r.created_at, subscription: sub, now: planNow(), launch: await launchCalendar() })
  const kind: LastDayContext['status']['kind'] = eff.reason === 'subscription' || eff.reason === 'early' || eff.reason === 'trial' ? 'early' : eff.reason === 'free' ? 'free' : eff.reason === 'launch' ? 'launch' : 'expired'
  return {
    lang: langOf(r.signup_source, r.store_locale, r.ui_locale),
    cur: billingCurrencyFor(r.country ?? r.store_country),
    name: r.name,
    status: { kind, until: eff.until },
    promo,
    appUrl: env.APP_URL.replace(/\/$/, ''),
    unsubscribe: unsubscribeUrl(r.id),
  }
}

async function activePromo() {
  const { billingPromo } = await import('./billing')
  return billingPromo()
}

/** Résumé pour le super admin : promo en cours, destinataires, déjà envoyés, programmation. */
export async function lastDayStatus() {
  const { getSetting } = await import('./platform')
  const promo = await activePromo()
  const pending = (await recipients({ pending: true })).length
  const [{ n } = { n: 0 }] = await db.execute<{ n: number }>(dsql`select count(*)::int as n from onboarding_emails where kind = ${LASTDAY_KIND}`)
  const sched = await getSetting<{ at: string; runAt: string; done?: boolean; sentAt?: string } | null>('campaign.lastday', null)
  const billingOn = await getSetting<boolean>('billing.enabled', false)
  return { promo, pending, sent: n, scheduled: sched, billingOn }
}

/** Envoi d'un exemplaire de test (contexte de mon propre compte), à l'adresse choisie. */
export async function sendLastDayTest(userId: number, to: string) {
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const promo = await activePromo()
  if (!promo) throw new Error('promo')
  const [r] = await recipients({ userId })
  if (!r) throw new Error('user')
  const mail = lastDayEmail(await contextFor(r, promo))
  await sendEmail(to, `[Test] ${mail.subject}`, mail.html, { ...ZURI_FROM })
  return { email: to, subject: mail.subject }
}

/** Programme (ou lance tout de suite) l'envoi. Une nouvelle programmation remplace l'ancienne. */
export async function scheduleLastDay(runAt: Date | null) {
  const { setSetting } = await import('./platform')
  const { enqueue } = await import('../jobs/queue')
  const at = `${Date.now()}`
  const when = runAt && runAt.getTime() > Date.now() ? runAt : new Date()
  await setSetting('campaign.lastday', { at, runAt: when.toISOString() })
  const delay = Math.max(0, Math.round((when.getTime() - Date.now()) / 1000))
  await enqueue('campaign.lastday', { at }, { singletonKey: `campaign-lastday-${at}`, startAfter: delay, expireInSeconds: 3 * 3600 })
  return { runAt: when.toISOString() }
}

export async function cancelLastDay() {
  const { setSetting } = await import('./platform')
  await setSetting('campaign.lastday', null)
}

/** Envoi effectif (worker). Ignoré si la programmation a été annulée ou remplacée. */
export async function runLastDayCampaign(at: string): Promise<{ sent: number; skipped?: string }> {
  const { getSetting, setSetting, resolveFeatures } = await import('./platform')
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const { sendPushToUser } = await import('./notifications')
  const sched = await getSetting<{ at: string; runAt: string; done?: boolean } | null>('campaign.lastday', null)
  if (!sched || sched.at !== at) return { sent: 0, skipped: 'programmation annulée ou remplacée' }
  const promo = await activePromo()
  if (!promo) return { sent: 0, skipped: 'promo terminée' }
  const replyTo = await getSetting<string | null>('contact.email', null)
  const rows = await recipients({ pending: true })
  let sent = 0
  for (const r of rows) {
    if (!promoActive(promo)) break
    if (!(await resolveFeatures({ isPlatformAdmin: r.is_platform_admin, features: r.features as never })).billing) continue
    const claimed = await db.insert(onboardingEmails).values({ userId: r.id, kind: LASTDAY_KIND, step: 1 }).onConflictDoNothing().returning({ id: onboardingEmails.id })
    if (!claimed.length) continue
    const ctx = await contextFor(r, promo)
    const mail = lastDayEmail(ctx)
    await sendEmail(r.email, mail.subject, mail.html, { ...ZURI_FROM, ...(replyTo ? { replyTo } : {}) }).catch(() => undefined)
    const en = ctx.lang === 'en'
    await sendPushToUser(r.id, {
      title: en ? `${promo.label}: last hours` : `${promo.label} : dernières heures`,
      body: en ? `-${promo.percent}% on every plan until ${closing(promo.endsAt).en} GMT. The launch price disappears tonight.` : `-${promo.percent} % sur toutes les formules jusqu’à ${closing(promo.endsAt).fr} GMT. Le prix de lancement disparaît ce soir.`,
      url: `${ctx.appUrl}/billing?plan=pro&months=12`,
      tag: 'bf-lastday',
      event: 'platform',
      sound: 'soft',
    }).catch(() => 0)
    sent++
    // Débit raisonnable pour le fournisseur d'emails.
    await new Promise((res) => setTimeout(res, 550))
  }
  await setSetting('campaign.lastday', { ...sched, done: true, sentAt: new Date().toISOString() })
  return { sent }
}
