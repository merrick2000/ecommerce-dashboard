/**
 * One-off campaign launched by the super admin: every seller can now link a Google Sheet to Zuri. Never sent
 * automatically.
 *
 * Who receives it (see `codSheetsRecipients`): every active seller (not disabled, not unsubscribed, not super admin,
 * owner of a store that is not closed) who has not linked a Google Sheet to any of their stores yet.
 *  - Cash on delivery sellers (a physical store with at least one cash on delivery product or order) get the
 *    delivery version: share the file with the delivery or confirmation agency, closers, statuses.
 *  - The others get the general version: all their orders in a file kept up to date, shared with their team.
 *  - Accounts without a running PAID subscription (offered plans included, as in the « last day » campaign) also
 *    get a block about the current subscription offer, only while one is active (setting billing.promo, see
 *    billingPromo()). No active offer: the block is simply not there.
 *
 * Pure rendering (testable, previewable) is separate from sending. Sending runs in the worker (pg-boss job
 * campaign.codSheets), once per account (onboarding_emails kind cod_sheets), and pauses on the mail quota.
 */
import { billingCurrencyFor, intlPriceFor, PLANS, priceFor, promoActive, promoPrice, promoPriceIntl, type BillingCurrency, type BillingPromo, type PlanId } from '@zuri/shared'
import { and, eq, sql as dsql, type SQL } from 'drizzle-orm'
import { db } from '../db/client'
import { onboardingEmails } from '../db/schema'
import { env } from '../lib/env'
import { HttpError } from '../lib/errors'
import { escapeHtml } from '../lib/sanitize'
import { closing, money } from './campaigns'

export const COD_SHEETS_CONTACT = 'contact@zurisell.store'
export const COD_SHEETS_KIND = 'cod_sheets'
const SETTING = 'campaign.codSheets' as const

const AMBER = '#f59e0b'
const INK = '#1c1917'
const PAPER = '#fffcf7'
const GREEN = '#15803d'
const LOGO = 'https://zurisell.store/brand/zuri-icone-192.png'
const SANS = '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'

export interface CodSheetsContext {
  lang: 'fr' | 'en'
  name: string
  appUrl: string
  /** Integrations tab of the seller's cash on delivery store (where Google Sheets is linked). */
  sheetsUrl: string
  unsubscribe: string
  /** Sells with cash on delivery: delivery version (agency, closers). Otherwise the general version. */
  cod: boolean
  /** Current subscription offer, only for accounts without a paid subscription and while it is active. */
  offer: { promo: BillingPromo; cur: BillingCurrency } | null
}

/** Monthly price of a plan, full and with the offer, in the seller's billing currency. */
function monthly(plan: PlanId, cur: BillingCurrency, promo: BillingPromo, now: number) {
  const full = cur === 'xof' ? priceFor(plan, 1) : intlPriceFor(plan, cur, 1)
  const sale = cur === 'xof' ? promoPrice(full, promo, now) : promoPriceIntl(full, promo, now)
  return { full, sale }
}

export function codSheetsEmail(c: CodSheetsContext, now = Date.now()) {
  const en = c.lang === 'en'
  const first = escapeHtml(c.name.trim().split(/\s+/)[0] ?? '')
  const offer = c.offer && promoActive(c.offer.promo, now) ? c.offer : null
  const cod = c.cod
  const subject = cod
    ? en
      ? 'Your cash on delivery orders, straight into Google Sheets'
      : 'Vos commandes à la livraison, directement dans Google Sheets'
    : en
      ? 'Your orders, straight into Google Sheets'
      : 'Vos commandes, directement dans Google Sheets'
  const preheader = cod
    ? en
      ? 'Link a Google Sheet to Zuri and share it with your agency: new orders land in it, statuses come back.'
      : 'Reliez un Google Sheets à Zuri et partagez-le avec votre agence : les nouvelles commandes y arrivent, les statuts reviennent.'
    : en
      ? 'Link a Google Sheet to Zuri: new orders land in it by themselves, and what your team changes there comes back.'
      : 'Reliez un Google Sheets à Zuri : les nouvelles commandes y arrivent toutes seules, et ce que votre équipe y change revient.'
  const X = 'padding-left:36px;padding-right:36px'
  const p = (html: string, extra = '') => `<p style="margin:14px 0 0;font-size:16px;line-height:1.65;color:#292524${extra}">${html}</p>`
  const step = (n: number, html: string) =>
    `<tr><td valign="top" style="width:34px;padding:7px 0"><span style="display:inline-block;width:26px;height:26px;border-radius:999px;background:${AMBER};color:${INK};font-size:13px;font-weight:900;line-height:26px;text-align:center">${n}</span></td><td style="padding:7px 0;font-size:15px;line-height:1.55;color:#292524">${html}</td></tr>`
  const check = (html: string) =>
    `<tr><td valign="top" style="width:26px;padding:6px 0;color:${GREEN};font-size:16px;font-weight:900">&#10003;</td><td style="padding:6px 0;font-size:15px;line-height:1.55;color:#292524">${html}</td></tr>`
  const button = (href: string, label: string, bg = INK, fg = PAPER) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" class="zb"><tr><td style="border-radius:999px;background:${bg}"><a href="${href}" style="display:inline-block;padding:15px 28px;font-size:16px;font-weight:800;color:${fg};text-decoration:none;border-radius:999px">${label} &rarr;</a></td></tr></table>`

  let offerHtml = ''
  if (offer) {
    const { promo, cur } = offer
    const label = escapeHtml(promo.label)
    const pct = en ? `-${promo.percent}%` : `-${promo.percent} %`
    const day = new Date(promo.endsAt).toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    const h = closing(promo.endsAt)
    const until = en ? `${day} at ${h.en} (GMT)` : `${day} à ${h.fr} (GMT)`
    const row = (id: PlanId, last = false) => {
      const m = monthly(id, cur, promo, now)
      const line = last ? '' : 'border-bottom:1px solid #f1e6d3;'
      const old = m.sale < m.full ? `<span style="color:#a8a29e;text-decoration:line-through">${money(m.full, cur, en)}</span> ` : ''
      return `<tr><td style="padding:11px 0;${line}font-size:15px;font-weight:800;color:${INK}">${PLANS[id].name}</td><td align="right" style="padding:11px 0;${line}font-size:15px;color:#292524">${old}<strong>${money(m.sale, cur, en)}</strong><span style="color:#78716c"> / ${en ? 'month' : 'mois'}</span></td></tr>`
    }
    offerHtml = `
<tr><td class="zp" style="${X};padding-top:30px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdf3e1;border-radius:16px"><tr><td style="padding:20px 22px 18px">
<p style="margin:0;font-size:13px;font-weight:800;letter-spacing:.3px;text-transform:uppercase;color:#92400e">${en ? 'Also for you' : 'Aussi pour vous'}</p>
<p style="margin:6px 0 0;font-size:19px;line-height:1.3;font-weight:900;color:${INK}">${en ? `Your ${label} offer is still waiting for you` : `Votre offre ${label} vous attend encore`}</p>
<p style="margin:8px 0 0;font-size:15px;line-height:1.6;color:#292524">${en ? `You do not have a paid plan yet. Until <strong>${until}</strong>, every plan is <strong>${pct}</strong>. After that date, this offer will no longer be available.` : `Vous n’avez pas encore de formule payante. Jusqu’au <strong>${until}</strong>, toutes les formules sont à <strong>${pct}</strong>. Après cette date, cette offre ne sera plus disponible.`}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zprice" style="margin-top:8px">${row('starter')}${row('pro')}${row('business', true)}</table>
<div style="margin-top:16px">${button(`${c.appUrl}/billing`, en ? 'Get the offer' : 'Profiter de l’offre', AMBER, INK)}</div>
</td></tr></table>
</td></tr>`
  }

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
<p class="zh1" style="margin:30px 0 0;max-width:480px;font-size:30px;line-height:1.12;font-weight:900;letter-spacing:-.7px;color:${PAPER}">${en ? 'Your orders in Google Sheets, with no copy and paste.' : 'Vos commandes dans Google Sheets, sans copier-coller.'}</p>
<p style="margin:12px 0 0;max-width:460px;font-size:16px;line-height:1.55;color:#d6d3d1">${cod ? (en ? 'Share the file with your delivery or confirmation agency. Zuri keeps it up to date.' : 'Partagez le fichier avec votre agence de livraison ou de confirmation. Zuri le tient à jour.') : en ? 'Share the file with your team or your accountant. Zuri keeps it up to date.' : 'Partagez le fichier avec votre équipe ou votre comptable. Zuri le tient à jour.'}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:34px">
<p style="margin:0;font-size:16px;line-height:1.65">${en ? 'Hi' : 'Bonjour'} ${first},</p>
${p(
  cod
    ? en
      ? 'You sell with cash on delivery and work with an agency for delivery or confirmation calls? <strong>You can now link a Google Sheet to your Zuri store</strong>, right from your dashboard. Zuri can also create the file for you.'
      : 'Vous vendez avec le paiement à la livraison et vous travaillez avec une agence pour la livraison ou les appels de confirmation ? <strong>Vous pouvez maintenant relier un Google Sheets à votre boutique Zuri</strong>, directement depuis votre tableau de bord. Zuri peut aussi créer le fichier pour vous.'
    : en
      ? 'You follow your orders in a spreadsheet, or you would like to? <strong>You can now link a Google Sheet to your Zuri store</strong>, right from your dashboard. Zuri can also create the file for you.'
      : 'Vous suivez vos commandes dans un tableau, ou vous aimeriez le faire ? <strong>Vous pouvez maintenant relier un Google Sheets à votre boutique Zuri</strong>, directement depuis votre tableau de bord. Zuri peut aussi créer le fichier pour vous.',
)}
</td></tr>

<tr><td class="zp" style="${X};padding-top:22px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${check(en ? '<strong>No more copy and paste:</strong> your orders are written in the file for you, with the customer, phone, address and products.' : '<strong>Fini le copier-coller :</strong> vos commandes s’écrivent dans le fichier pour vous, avec le client, le téléphone, l’adresse et les produits.')}
${check(
  cod
    ? en
      ? '<strong>Statuses come back to Zuri:</strong> when a closer picks Confirmed or Delivered in the file, the order changes in Zuri too, with the customer emails and the sale reported to Facebook. Your team is notified.'
      : '<strong>Les statuts reviennent dans Zuri :</strong> quand un closer choisit Confirmée ou Livrée dans le fichier, la commande change aussi dans Zuri, avec les emails au client et la vente déclarée à Facebook. Votre équipe est prévenue.'
    : en
      ? '<strong>Changes come back to Zuri:</strong> when someone in your team changes a status or adds a note in the file, the order changes in Zuri too, with the customer emails. Your team is notified.'
      : '<strong>Les changements reviennent dans Zuri :</strong> quand quelqu’un de votre équipe change un statut ou ajoute une note dans le fichier, la commande change aussi dans Zuri, avec les emails au client. Votre équipe est prévenue.',
)}
${check(en ? '<strong>A file that is easy to work in:</strong> each row takes the colour of its status, filters on every column, amounts in the order’s currency, and one click on the phone number opens WhatsApp.' : '<strong>Un fichier agréable à traiter :</strong> chaque ligne prend la couleur de son statut, des filtres sur chaque colonne, les montants dans la devise de la commande, et un clic sur le téléphone ouvre WhatsApp.')}
${check(en ? '<strong>Automatic on Pro and Business:</strong> new orders arrive by themselves and changes come back within about a minute. On Free and Starter, a <strong>Sync</strong> button sends and fetches everything when you want.' : '<strong>Automatique avec Pro et Business :</strong> les nouvelles commandes arrivent toutes seules et les changements reviennent en une minute environ. Avec Gratuit et Starter, un bouton <strong>Synchroniser</strong> envoie et récupère tout quand vous le voulez.')}
${check(en ? '<strong>Keep your own file:</strong> your current sheet and its column names stay. You just tell Zuri which column is which.' : '<strong>Gardez votre fichier :</strong> votre sheet actuel et ses noms de colonnes restent. Vous indiquez simplement à Zuri quelle colonne correspond à quoi.')}
${check(en ? '<strong>Your own status words:</strong> if your team writes “OK” or “Done”, you tell Zuri once and it understands them.' : '<strong>Vos propres mots pour les statuts :</strong> si votre équipe écrit « OK » ou « Livré », vous l’indiquez une fois à Zuri et il les comprend.')}
</table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px">
<p style="margin:0;font-size:18px;font-weight:900;letter-spacing:-.3px">${en ? 'How to do it, in 3 steps' : 'Comment faire, en 3 étapes'}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px">
${step(1, en ? 'In Zuri, open <strong>Settings, then Connections</strong>, <strong>Integrations</strong> tab, and click <strong>Connect my Google account</strong>.' : 'Dans Zuri, ouvrez <strong>Réglages, puis Connexions</strong>, onglet <strong>Intégrations</strong>, et cliquez sur <strong>Connecter mon compte Google</strong>.')}
${step(2, en ? 'Click <strong>Create the sheet</strong> and Zuri prepares the file, or <strong>Use an existing sheet</strong> to keep yours and match its columns.' : 'Cliquez sur <strong>Créer le sheet</strong> et Zuri prépare le fichier, ou sur <strong>Utiliser un sheet existant</strong> pour garder le vôtre et associer ses colonnes.')}
${step(
  3,
  cod
    ? en
      ? 'Still in Zuri, under <strong>People with access</strong>, add the email address of your agency: Google sends them the link. That is all.'
      : 'Toujours dans Zuri, dans <strong>Personnes qui ont accès</strong>, ajoutez l’adresse email de votre agence : Google lui envoie le lien. C’est tout.'
    : en
      ? 'Still in Zuri, under <strong>People with access</strong>, add the email address of the people who work with you: Google sends them the link. That is all.'
      : 'Toujours dans Zuri, dans <strong>Personnes qui ont accès</strong>, ajoutez l’adresse email des personnes qui travaillent avec vous : Google leur envoie le lien. C’est tout.',
)}
</table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:24px">
${button(c.sheetsUrl, en ? 'Link my Google Sheet' : 'Relier mon Google Sheets')}
<p style="margin:12px 0 0;font-size:13px;line-height:1.55;color:#78716c">${en ? 'Zuri only sees the file it creates or the one you pick, nothing else in your Google Drive.' : 'Zuri ne voit que le fichier qu’il crée ou celui que vous choisissez, rien d’autre dans votre Google Drive.'}</p>
<p style="margin:8px 0 0;font-size:13px;line-height:1.55;color:#78716c">${en ? 'Google Sheets is included in the Pro and Business plans.' : 'Google Sheets est inclus dans les formules Pro et Business.'}</p>
</td></tr>
${offerHtml}
<tr><td class="zp" style="${X};padding-top:28px">
${p(en ? 'A question? Simply reply to this email, we answer quickly.' : 'Une question ? Répondez simplement à cet email, nous répondons vite.', ';margin-top:0')}
<p style="margin:18px 0 0;font-size:16px;line-height:1.6">${en ? 'The Zuri team' : 'L’équipe Zuri'}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px;padding-bottom:32px;font-size:12px;line-height:1.6;color:#a8a29e">
${en ? 'You receive this email because you have a Zuri account.' : 'Vous recevez cet email car vous avez un compte Zuri.'} <a href="${c.unsubscribe}" style="color:#78716c">${en ? 'Unsubscribe' : 'Se désinscrire'}</a> · zurisell.store
</td></tr>

</table></td></tr></table></body></html>`
  return { subject, html, preheader, withOffer: Boolean(offer) }
}

// ─── Audience ───────────────────────────────────────────────────────────────

type Recipient = {
  id: number
  email: string
  name: string
  ui_locale: string | null
  signup_source: { from?: string; landing?: string; lang?: string } | null
  country: string | null
  store_country: string | null
  store_locale: string | null
  /** First cash on delivery store without a linked sheet (null when the seller is not a COD seller). */
  cod_store: string | null
  /** First store without a linked sheet, any kind (where a non COD seller links one). */
  sheet_store: string | null
  /** A Google Sheet is already linked to one of the seller's stores: they know the feature, no email. */
  has_sheet: boolean
  /** No running paid subscription (offered plans count as not paid). */
  non_subscriber: boolean
}

/** Active sellers: not disabled, not unsubscribed, not super admin, owner of a store that is not closed. */
const SELLER = dsql`u.disabled_at is null and u.email_opt_out_at is null and u.is_platform_admin = false
  and exists (select 1 from store_members m join stores x on x.id = m.store_id where m.user_id = u.id and m.role = 'owner' and x.status <> 'closed')`

/** One row per account with its cash on delivery store (if any) and its subscription situation. */
function audience(where: SQL, pending: boolean) {
  return db.execute<Recipient>(dsql`
    select * from (
      select u.id::int as id, u.email, u.name, u.ui_locale, u.signup_source, u.country,
        st.country as store_country, st.locale as store_locale,
        (select x.id from stores x join store_members m on m.store_id = x.id and m.role = 'owner'
          where m.user_id = u.id and x.status <> 'closed' and x.kind = 'physical'
            and not exists (select 1 from sheet_connections sc where sc.store_id = x.id and sc.spreadsheet_id is not null)
            and (exists (select 1 from products pr where pr.store_id = x.id and pr.type = 'physical' and pr.payment->>'method' = 'cod')
              or exists (select 1 from orders o where o.store_id = x.id and o.payment_method = 'cod'))
          order by x.created_at limit 1) as cod_store,
        (select x.id from stores x join store_members m on m.store_id = x.id and m.role = 'owner'
          where m.user_id = u.id and x.status <> 'closed'
            and not exists (select 1 from sheet_connections sc where sc.store_id = x.id and sc.spreadsheet_id is not null)
          order by x.created_at limit 1) as sheet_store,
        exists (select 1 from sheet_connections sc join store_members m on m.store_id = sc.store_id and m.role = 'owner'
          where m.user_id = u.id and sc.spreadsheet_id is not null) as has_sheet,
        not exists (select 1 from subscriptions s where s.user_id = u.id and s.source = 'paid' and s.current_period_end > now()) as non_subscriber
      from users u
      left join lateral (select x.country, x.locale from stores x join store_members m on m.store_id = x.id and m.role = 'owner' where m.user_id = u.id order by x.created_at limit 1) st on true
      where ${where}
        ${pending ? dsql`and not exists (select 1 from onboarding_emails e where e.user_id = u.id and e.kind = ${COD_SHEETS_KIND})` : dsql``}
    ) a
    order by a.id`)
}

/** Who gets the campaign: every active seller without a linked sheet (see the file header). pending: not received yet. */
export async function codSheetsRecipients(opts: { pending?: boolean } = {}) {
  return (await audience(SELLER, Boolean(opts.pending))).filter((r) => !r.has_sheet && (r.cod_store || r.sheet_store))
}

async function activePromo() {
  const { billingPromo } = await import('./billing')
  return billingPromo()
}

const appUrl = () => env.APP_URL.replace(/\/$/, '')

async function contextFor(r: Recipient, promo: BillingPromo | null, force?: { offer: boolean }): Promise<CodSheetsContext> {
  const { langOf, unsubscribeUrl } = await import('./onboarding')
  const withOffer = force ? force.offer : r.non_subscriber
  return {
    lang: langOf(r.signup_source, r.store_locale, r.ui_locale),
    name: r.name,
    appUrl: appUrl(),
    sheetsUrl: (r.cod_store ?? r.sheet_store) ? `${appUrl()}/stores/${r.cod_store ?? r.sheet_store}/api?tab=integrations` : `${appUrl()}/`,
    unsubscribe: unsubscribeUrl(r.id),
    cod: Boolean(r.cod_store),
    offer: withOffer && promo ? { promo, cur: billingCurrencyFor(r.country ?? r.store_country) } : null,
  }
}

type Sched = { at: string; runAt: string; done?: boolean; sentAt?: string; paused?: string | null; pausedAt?: string } | null
const getSched = async () => (await import('./platform')).getSetting<Sched>(SETTING, null)

/** Summary for the super admin: audience sizes, current offer, progress. */
export async function codSheetsStatus() {
  const all = await audience(SELLER, false)
  const recipients = all.filter((r) => !r.has_sheet && (r.cod_store || r.sheet_store))
  const cod = recipients.filter((r) => r.cod_store)
  const pending = (await codSheetsRecipients({ pending: true })).length
  const promo = await activePromo()
  const [{ n } = { n: 0 }] = await db.execute<{ n: number }>(dsql`select count(*)::int as n from onboarding_emails where kind = ${COD_SHEETS_KIND}`)
  return {
    audience: {
      sellers: all.length,
      /** Already a Google Sheet linked: no email. */
      linked: all.filter((r) => r.has_sheet).length,
      recipients: recipients.length,
      cod: cod.length,
      general: recipients.length - cod.length,
      withOffer: promo ? recipients.filter((r) => r.non_subscriber).length : 0,
    },
    promo,
    pending,
    sent: n,
    scheduled: await getSched(),
  }
}

export type CodSheetsVariant = 'offer' | 'plain'
/** Delivery version (cash on delivery sellers) or general version (the others). */
export type CodSheetsKind = 'cod' | 'general'

/** Preview of a variant with a sample seller (offer variant without active offer: no block, and the page says so). */
export async function codSheetsPreview(variant: CodSheetsVariant, lang: 'fr' | 'en', userId: number, kind: CodSheetsKind = 'cod') {
  const promo = await activePromo()
  const { unsubscribeUrl } = await import('./onboarding')
  const [me] = await db.execute<{ country: string | null; store: string | null }>(dsql`
    select u.country, (select x.id from stores x join store_members m on m.store_id = x.id and m.role = 'owner' where m.user_id = u.id order by x.created_at limit 1) as store
    from users u where u.id = ${userId}`)
  const ctx: CodSheetsContext = {
    lang,
    name: lang === 'en' ? 'Kwame Mensah' : 'Fatou Ndiaye',
    appUrl: appUrl(),
    sheetsUrl: me?.store ? `${appUrl()}/stores/${me.store}/api?tab=integrations` : `${appUrl()}/`,
    unsubscribe: unsubscribeUrl(userId),
    cod: kind === 'cod',
    offer: variant === 'offer' && promo ? { promo, cur: billingCurrencyFor(me?.country ?? null) } : null,
  }
  const mail = codSheetsEmail(ctx)
  return { subject: mail.subject, html: mail.html, withOffer: mail.withOffer, promo }
}

/** Test copy to the chosen address, with the admin's own account (language, currency) and the chosen variant. */
export async function sendCodSheetsTest(userId: number, to: string, variant: CodSheetsVariant = 'offer', kind: CodSheetsKind = 'cod') {
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const [r] = await audience(dsql`u.id = ${userId}`, false)
  if (!r) throw new HttpError(404, 'Compte introuvable', 'not_found')
  const mail = codSheetsEmail({ ...(await contextFor(r, await activePromo(), { offer: variant === 'offer' })), cod: kind === 'cod' })
  await sendEmail(to, `[Test] ${mail.subject}`, mail.html, { ...ZURI_FROM, replyTo: COD_SHEETS_CONTACT })
  return { email: to, subject: mail.subject, withOffer: mail.withOffer }
}

/** Starts the sending now (also resumes after a pause: only the accounts not reached yet get it). */
export async function scheduleCodSheets() {
  const { setSetting } = await import('./platform')
  const { enqueue } = await import('../jobs/queue')
  const current = await getSched()
  if (current && !current.done && !current.paused && Date.now() - Number(current.at) < 3 * 3600_000) throw new HttpError(409, 'L’envoi est déjà en cours.', 'already_running')
  const at = `${Date.now()}`
  const runAt = new Date().toISOString()
  await setSetting(SETTING, { at, runAt })
  await enqueue('campaign.codSheets', { at }, { singletonKey: `campaign-cod-sheets-${at}`, expireInSeconds: 3 * 3600 })
  return { runAt }
}

/** Actual sending (worker). Skipped when replaced by a newer launch. */
export async function runCodSheetsCampaign(at: string): Promise<{ sent: number; withOffer: number; skipped?: string }> {
  const { setSetting } = await import('./platform')
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const sched = await getSched()
  if (!sched || sched.at !== at) return { sent: 0, withOffer: 0, skipped: 'programmation annulée ou remplacée' }
  const promo = await activePromo()
  let sent = 0
  let withOffer = 0
  let paused: string | null = null
  for (const r of await codSheetsRecipients({ pending: true })) {
    if ((await getSched())?.at !== at) break
    const claimed = await db.insert(onboardingEmails).values({ userId: r.id, kind: COD_SHEETS_KIND, step: 1 }).onConflictDoNothing().returning({ id: onboardingEmails.id })
    if (!claimed.length) continue
    // The offer may end while emails go out: codSheetsEmail drops the block as soon as it is over.
    const mail = codSheetsEmail(await contextFor(r, promo))
    try {
      await sendEmail(r.email, mail.subject, mail.html, { ...ZURI_FROM, replyTo: COD_SHEETS_CONTACT })
    } catch (e) {
      // Sending quota reached or mail service down: this seller has not received it. Give the claim back and
      // pause, so the admin resumes later without anyone being skipped.
      await db.delete(onboardingEmails).where(and(eq(onboardingEmails.userId, r.id), eq(onboardingEmails.kind, COD_SHEETS_KIND)))
      paused = (e as { code?: string })?.code ?? 'mail_error'
      break
    }
    sent++
    if (mail.withOffer) withOffer++
    if (env.NODE_ENV !== 'test') await new Promise((res) => setTimeout(res, 550))
  }
  const latest = await getSched()
  if (latest?.at === at) {
    if (paused) await setSetting(SETTING, { ...latest, done: false, paused, pausedAt: new Date().toISOString() })
    else await setSetting(SETTING, { ...latest, done: true, paused: null, sentAt: new Date().toISOString() })
  }
  return paused ? { sent, withOffer, skipped: `en pause (${paused})` } : { sent, withOffer }
}
