/**
 * Store site beta opening campaign: sign-ups open for 24 hours, then close for good.
 * Everyone gets an email (with illustrations) and a push; they join from the email or from the dashboard page.
 * Joining opens the beta on the account right away and sends the how-to email (site-beta-notice).
 */
import { createHmac, timingSafeEqual } from 'node:crypto'
import { and, eq, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { onboardingEmails, users } from '../db/schema'
import { env } from '../lib/env'
import { HttpError } from '../lib/errors'
import { escapeHtml } from '../lib/sanitize'

export const SITE_BETA_CONTACT = 'contact@zurisell.store'
const SENT = 'site_beta_camp'
const JOINED = 'site_beta_join'
const SETTING = 'campaign.siteBeta' as const
/** How long sign-ups stay open once the campaign goes out. */
export const SITE_BETA_WINDOW_HOURS = 24

const AMBER = '#f59e0b'
const INK = '#1c1917'
const PAPER = '#fffcf7'
const LOGO = 'https://zurisell.store/brand/zuri-icone-192.png'
const SANS = '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'

type Camp = { at: string; runAt: string; closesAt: string; done?: boolean; sentAt?: string; paused?: string | null; pausedAt?: string } | null
export type BetaState = 'none' | 'scheduled' | 'open' | 'closed'

const appUrl = () => env.APP_URL.replace(/\/$/, '')
const getCamp = async () => (await import('./platform')).getSetting<Camp>(SETTING, null)

/** Where the sign-up window stands. */
export async function betaWindow(now = new Date()): Promise<{ state: BetaState; opensAt: string | null; closesAt: string | null }> {
  const c = await getCamp()
  if (!c) return { state: 'none', opensAt: null, closesAt: null }
  const t = now.getTime()
  const state: BetaState = t < new Date(c.runAt).getTime() ? 'scheduled' : t < new Date(c.closesAt).getTime() ? 'open' : 'closed'
  return { state, opensAt: c.runAt, closesAt: c.closesAt }
}

// ─── Joining ────────────────────────────────────────────────────────────────

const sign = (userId: number) => createHmac('sha256', Buffer.from(env.APP_KEY, 'base64')).update(`site-beta-join:${userId}`).digest('base64url').slice(0, 32)
export const checkJoinToken = (userId: number, token: string) => {
  const a = Buffer.from(sign(userId))
  const b = Buffer.from(token)
  return a.length === b.length && timingSafeEqual(a, b)
}
/** Link of the email: a confirmation page (one click, no login), safe from link scanners that open every link. */
export const joinUrl = (userId: number) => `${appUrl()}/api/v1/site-beta/join?u=${userId}&t=${sign(userId)}`
/** Invisible image of the email: counts opens (approximate: some apps block images, others load them all). */
export const openPixelUrl = (userId: number) => `${appUrl()}/api/v1/site-beta/o.gif?u=${userId}&t=${sign(userId)}`

/** Funnel steps, counted once per account (admins left out). */
export type BetaEvent = 'sb_open' | 'sb_click' | 'sb_view'
export async function trackBetaEvent(userId: number, kind: BetaEvent) {
  const [u] = await db.select({ admin: users.isPlatformAdmin }).from(users).where(eq(users.id, userId)).limit(1)
  if (!u || u.admin) return
  await db.insert(onboardingEmails).values({ userId, kind, step: 1 }).onConflictDoNothing()
}

async function hasAccess(userId: number) {
  const [u] = await db.select({ features: users.features, admin: users.isPlatformAdmin, disabledAt: users.disabledAt }).from(users).where(eq(users.id, userId)).limit(1)
  if (!u || u.disabledAt) throw new HttpError(404, 'Compte introuvable', 'not_found')
  return { features: u.features ?? {}, access: Boolean(u.admin || u.features?.siteBuilder) }
}

/** Seller joins the beta: access right away, then the how-to email. Closed window: 410. */
export async function joinSiteBeta(userId: number, via: 'email' | 'dashboard'): Promise<{ joined: true; already: boolean }> {
  const { features, access } = await hasAccess(userId)
  if (access) return { joined: true, already: true }
  if ((await betaWindow()).state !== 'open') throw new HttpError(410, 'Les inscriptions à la bêta sont fermées.', 'beta_closed')
  await db.update(users).set({ features: { ...features, siteBuilder: true }, updatedAt: new Date() }).where(eq(users.id, userId))
  await db.insert(onboardingEmails).values({ userId, kind: JOINED, step: via === 'email' ? 1 : 2 }).onConflictDoNothing()
  const { notifySiteBetaOpened } = await import('./site-beta-notice')
  await notifySiteBetaOpened(userId).catch((e) => console.error('[site-beta] welcome', (e as Error)?.message))
  return { joined: true, already: false }
}

/** What the dashboard page needs. */
export async function betaStatusFor(userId: number) {
  const w = await betaWindow()
  const { access } = await hasAccess(userId)
  return { ...w, joined: access }
}

// ─── Email ──────────────────────────────────────────────────────────────────

export interface CampaignContext {
  lang: 'fr' | 'en'
  name: string
  closesAt: string
  joinUrl: string
  pageUrl: string
  /** Base of the illustration images (the dashboard host). */
  assets: string
  unsubscribe: string
  /** Open-tracking image, left out of tests and previews. */
  pixel?: string
}

/** Closing time written for people in many time zones: date, hour and GMT. */
export function closingLabel(iso: string, lang: 'fr' | 'en') {
  const d = new Date(iso)
  const day = d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
  const hour = d.toLocaleTimeString(lang === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
  return lang === 'en' ? `${day} at ${hour} GMT` : `${day} à ${hour.replace(':', ' h ')} GMT`
}

export function siteBetaCampaignEmail(c: CampaignContext) {
  const en = c.lang === 'en'
  const L = (fr: string, enText: string) => (en ? enText : fr)
  const first = escapeHtml(c.name.trim().split(/\s+/)[0] ?? '')
  const closes = escapeHtml(closingLabel(c.closesAt, c.lang))
  const subject = L('Bêta privée : créez le site de votre boutique (inscriptions 24 h)', 'Private beta: build your store website (24h sign-up)')
  const preheader = L(
    `Page d’accueil, pages, menu, style, et bientôt les paiements par carte : la bêta du site de boutique ouvre pour 24 heures. Inscriptions jusqu’au ${closingLabel(c.closesAt, 'fr')}.`,
    `Home page, pages, menu, style, and card payments soon: the store website beta opens for 24 hours. Sign up until ${closingLabel(c.closesAt, 'en')}.`,
  )
  const X = 'padding-left:36px;padding-right:36px'
  const p = (html: string, extra = '') => `<p style="margin:14px 0 0;font-size:16px;line-height:1.65;color:#292524${extra}">${html}</p>`
  const img = (name: string, alt: string, w = 528) => `<img src="${c.assets}/${name}.png" width="${w}" alt="${escapeHtml(alt)}" style="display:block;width:100%;max-width:${w}px;height:auto;border:0;border-radius:18px">`
  const button = (label: string, href: string, primary = true) =>
    `<table role="presentation" cellpadding="0" cellspacing="0" class="zb"><tr><td style="border-radius:999px;background:${primary ? INK : '#ffffff'};${primary ? '' : `border:2px solid ${INK};`}"><a href="${href}" style="display:inline-block;padding:15px 28px;font-size:16px;font-weight:800;color:${primary ? PAPER : INK};text-decoration:none;border-radius:999px">${label}${primary ? ' &rarr;' : ''}</a></td></tr></table>`

  const feature = (n: string, image: string, title: string, text: string) => `<tr><td class="zp" style="${X};padding-top:30px">
${img(image, title)}
<p style="margin:18px 0 0;font-size:12px;font-weight:800;letter-spacing:.8px;color:#92400e">${n}</p>
<p style="margin:4px 0 0;font-size:20px;line-height:1.3;font-weight:900;letter-spacing:-.3px;color:${INK}">${title}</p>
${p(text, ';margin-top:8px')}
</td></tr>`

  const soonItem = (title: string, text: string) => `<tr><td valign="top" style="padding:14px 0 0;width:22px"><div style="width:8px;height:8px;margin-top:8px;border-radius:99px;background:${AMBER}"></div></td><td style="padding:14px 0 0"><p style="margin:0;font-size:15px;line-height:1.55;color:#d6d3d1"><strong style="color:#fff">${title}</strong><br>${text}</p></td></tr>`

  const step = (n: number, text: string) => `<tr><td valign="top" style="padding:10px 0 0;width:40px"><div style="width:28px;height:28px;border-radius:99px;background:${AMBER};color:${INK};font-size:14px;font-weight:800;line-height:28px;text-align:center">${n}</div></td><td style="padding:12px 0 0"><p style="margin:0;font-size:15px;line-height:1.6;color:#292524">${text}</p></td></tr>`

  const html = `<!doctype html><html lang="${c.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Zuri</title>
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%}
@media (max-width:560px){
.zo{padding:0!important}
.zw{border-radius:0!important}
.zp{padding-left:20px!important;padding-right:20px!important}
.zh1{font-size:27px!important}
.zb{width:100%!important}
.zb td{text-align:center!important}
.zb a{display:block!important}
}
</style></head>
<body style="margin:0;background:#efe9df;font-family:${SANS};color:${INK}">
<span style="display:none!important;opacity:0;color:transparent;max-height:0;max-width:0;overflow:hidden;mso-hide:all">${escapeHtml(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zo" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zw" style="max-width:600px;width:100%;background:${PAPER};border-radius:24px;overflow:hidden;text-align:left">

<tr><td class="zp" style="background:${INK};${X};padding-top:24px;padding-bottom:30px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td><img src="${LOGO}" width="28" height="28" alt="Zuri" style="display:inline-block;vertical-align:middle;border-radius:8px"><span style="vertical-align:middle;margin-left:9px;font-size:19px;font-weight:900;letter-spacing:-.4px;color:${PAPER}">Zuri</span></td>
<td align="right"><span style="display:inline-block;padding:5px 11px;border-radius:99px;background:${AMBER};font-size:12px;font-weight:800;color:${INK}">${L('Bêta privée · 24 h', 'Private beta · 24h')}</span></td>
</tr></table>
<p class="zh1" style="margin:28px 0 0;max-width:480px;font-size:32px;line-height:1.1;font-weight:900;letter-spacing:-.8px;color:${PAPER}">${L('Votre boutique mérite un vrai site.', 'Your store deserves a real website.')}</p>
<p style="margin:12px 0 0;max-width:470px;font-size:16px;line-height:1.55;color:#d6d3d1">${L('Nous ouvrons la bêta du <strong style="color:#fff">site de boutique</strong> pendant 24 heures seulement. Ensuite, les inscriptions ferment et nous ne prendrons plus personne.', 'We are opening the <strong style="color:#fff">store website</strong> beta for 24 hours only. After that, sign-ups close and we will not take anyone else.')}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px">
${img('hero', L('Aperçu d’un site de boutique sur ordinateur et téléphone', 'Preview of a store website on computer and phone'))}
</td></tr>

<tr><td class="zp" style="${X};padding-top:26px">
<p style="margin:0;font-size:16px;line-height:1.65">${L('Bonjour', 'Hi')} ${first},</p>
${p(L(
  'Aujourd’hui, l’adresse de votre boutique montre la liste de vos produits. Avec le site de boutique, elle devient un <strong>vrai site à votre image</strong> : une page d’accueil qui donne envie, plusieurs pages, un menu, votre style. Le tout sans aucune compétence technique.',
  'Today, your store address shows the list of your products. With the store website, it becomes a <strong>real website that looks like you</strong>: a home page that makes people want to buy, several pages, a menu, your style. No technical skill needed.',
))}
</td></tr>

<tr><td class="zp" style="${X};padding-top:22px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdf3e1;border-radius:16px"><tr><td style="padding:18px 20px">
<p style="margin:0;font-size:14px;font-weight:800;color:#92400e">${L('Inscriptions ouvertes jusqu’au', 'Sign-ups open until')}</p>
<p style="margin:4px 0 0;font-size:18px;font-weight:900;color:${INK}">${closes}</p>
<p style="margin:6px 0 0;font-size:14px;line-height:1.55;color:#57534e">${L('Un clic suffit. L’accès s’ouvre tout de suite.', 'One click is enough. Access opens right away.')}</p>
</td></tr></table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:22px">
${button(L('Je m’inscris à la bêta', 'Join the beta'), c.joinUrl)}
</td></tr>

<tr><td class="zp" style="${X};padding-top:40px">
<p style="margin:0;font-size:13px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:#92400e">${L('Ce que la bêta vous ouvre', 'What the beta opens for you')}</p>
</td></tr>
${feature('01', 'sections', L('Une page d’accueil qui raconte votre marque', 'A home page that tells your brand story'), L('Composez-la avec des sections prêtes à remplir : grand diaporama de photos, vidéo, produits mis en avant, histoire de votre marque, avis de vos clients, questions fréquentes, points forts (livraison, paiement…). Ajoutez, déplacez, retirez : l’aperçu se met à jour à côté.', 'Build it with sections ready to fill: big photo slideshow, video, featured products, your brand story, your customers’ reviews, FAQ, highlights (delivery, payment…). Add, move, remove: the preview updates right next to it.'))}
${feature('02', 'pages', L('Des pages et un menu, comme un vrai site', 'Pages and a menu, like a real website'), L('Les pages Boutique, Catégories, Contact et Panier sont déjà prêtes. Créez les vôtres (À propos, Livraison, Conditions de vente…) et rangez-les dans le menu du haut et le pied de page, avec des sous-menus. Choisissez aussi si la barre de menu reste visible quand on fait défiler la page.', 'The Shop, Categories, Contact and Cart pages are ready. Create your own (About, Delivery, Terms of sale…) and put them in the top menu and footer, with sub-menus. You also choose whether the menu bar stays visible when the page scrolls.'))}
${feature('03', 'style', L('Votre style, partout', 'Your style, everywhere'), L('Votre logo, une police parmi six, la forme des boutons, les couleurs de la barre de menu, un bandeau d’annonce tout en haut (« Livraison offerte », une promotion…). Tout s’applique au site et à vos pages produit.', 'Your logo, one of six fonts, the button shape, the menu bar colors, an announcement bar at the very top (“Free delivery”, a promotion…). Everything applies to the site and your product pages.'))}
${feature('04', 'publish', L('Vous publiez quand vous êtes prêt', 'You publish when you are ready'), L('Tout est enregistré en brouillon. Tant que vous ne cliquez pas sur Publier, vos clients voient votre boutique exactement comme aujourd’hui. Vos liens de produits, paiements et commandes ne changent pas, et vous pouvez revenir en arrière à tout moment.', 'Everything is saved as a draft. Until you click Publish, your customers see your store exactly as today. Your product links, payments and orders do not change, and you can go back at any time.'))}

<tr><td class="zp" style="${X};padding-top:40px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${INK};border-radius:20px"><tr><td style="padding:24px 22px 26px">
<span style="display:inline-block;padding:4px 10px;border-radius:99px;background:${AMBER};font-size:12px;font-weight:800;color:${INK}">${L('Bientôt', 'Coming soon')}</span>
<p style="margin:14px 0 0;font-size:22px;line-height:1.25;font-weight:900;letter-spacing:-.4px;color:${PAPER}">${L('Les paiements par carte et PayPal arrivent', 'Card and PayPal payments are coming')}</p>
<p style="margin:10px 0 0;font-size:15px;line-height:1.6;color:#d6d3d1">${L('En plus du Mobile Money, vos clients pourront bientôt payer par carte bancaire et par PayPal, partout dans le monde.', 'On top of Mobile Money, your customers will soon pay by bank card and PayPal, anywhere in the world.')}</p>
<div style="margin-top:18px">${img('payments', L('Paiement par carte réussi sur téléphone', 'Successful card payment on a phone'))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px">
${soonItem(L('Votre argent, directement chez vous', 'Your money, straight to you'), L('Reliez votre propre compte (Stripe, PayPal…) : les paiements arrivent directement sur votre compte, <strong style="color:#fff">sans commission de Zuri</strong>. Seuls les frais habituels de votre prestataire s’appliquent.', 'Connect your own account (Stripe, PayPal…): payments go straight to your account, <strong style="color:#fff">with no Zuri commission</strong>. Only your provider’s usual fees apply.'))}
${soonItem(L('Ou on encaisse pour vous', 'Or we collect for you'), L('Vous préférez que Zuri encaisse à votre place ? Ce sera possible. Les frais, les conditions et les règles d’utilisation vous seront communiqués avant l’ouverture.', 'Prefer Zuri to collect for you? That will be possible. Fees, conditions and usage rules will be shared with you before it opens.'))}
${soonItem(L('Un tuto pour bien démarrer', 'A tutorial to get started'), L('Vous ne savez pas encore comment recevoir des paiements par carte ? Nous vous enverrons un guide pas à pas pour ouvrir et relier votre compte.', 'Not sure yet how to receive card payments? We will send you a step-by-step guide to open and connect your account.'))}
${soonItem(L('Stripe n’est pas disponible dans votre pays ?', 'Stripe not available in your country?'), L('Pas de souci : nous vous indiquerons des solutions fiables qui fonctionnent chez vous.', 'No problem: we will point you to reliable options that work where you are.'))}
</table>
</td></tr></table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:36px">
<p style="margin:0;font-size:13px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:#92400e">${L('Comment ça se passe', 'How it works')}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${step(1, L('Cliquez sur <strong>Je m’inscris à la bêta</strong>, ici ou depuis votre tableau de bord.', 'Click <strong>Join the beta</strong>, here or from your dashboard.'))}
${step(2, L('L’accès s’ouvre aussitôt et vous recevez un guide pas à pas par email.', 'Access opens immediately and you get a step-by-step guide by email.'))}
${step(3, L('Dans votre tableau de bord, ouvrez <strong>Site (bêta)</strong>, créez votre site et publiez-le quand il vous plaît.', 'In your dashboard, open <strong>Site (beta)</strong>, build your site and publish it when you like it.'))}
</table>
${p(L('L’accès est offert pendant toute la bêta, quelle que soit votre formule. En échange, vos retours nous aident à finir le site avec vous.', 'Access is free for the whole beta, whatever your plan. In return, your feedback helps us finish the site with you.'), ';margin-top:18px')}
</td></tr>

<tr><td class="zp" style="${X};padding-top:26px">
${button(L('Je m’inscris à la bêta', 'Join the beta'), c.joinUrl)}
<p style="margin:14px 0 0;font-size:14px;line-height:1.6;color:#57534e">${L('Envie d’en voir plus avant ?', 'Want to see more first?')} <a href="${c.pageUrl}" style="color:${INK};font-weight:800">${L('Découvrir la bêta en détail', 'Discover the beta in detail')}</a></p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px">
${p(L('Une question ? Répondez simplement à cet email, nous vous répondons.', 'A question? Just reply to this email, we will answer.'), ';margin-top:0')}
<p style="margin:18px 0 0;font-size:16px;line-height:1.6">${L('À très vite,', 'Talk soon,')}<br>${L('L’équipe Zuri', 'The Zuri team')}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px;padding-bottom:32px;font-size:12px;line-height:1.6;color:#a8a29e">
${L('Vous recevez cet email car vous avez un compte Zuri.', 'You receive this email because you have a Zuri account.')} <a href="${c.unsubscribe}" style="color:#78716c">${L('Se désinscrire', 'Unsubscribe')}</a> · zurisell.store
${c.pixel ? `<img src="${c.pixel}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0">` : ''}
</td></tr>

</table></td></tr></table></body></html>`
  return { subject, html, preheader }
}

// ─── Sending ────────────────────────────────────────────────────────────────

type Recipient = {
  id: number
  email: string
  name: string
  ui_locale: string | null
  signup_source: { from?: string; landing?: string; lang?: string } | null
  store_locale: string | null
}

/** Active, not unsubscribed accounts that do not have the beta yet. pending: not received yet. */
async function recipients(opts: { pending?: boolean; userId?: number } = {}) {
  return db.execute<Recipient>(dsql`
    select u.id::int as id, u.email, u.name, u.ui_locale, u.signup_source, st.locale as store_locale
    from users u
    left join lateral (select x.locale from stores x join store_members m on m.store_id = x.id and m.role = 'owner' where m.user_id = u.id order by x.created_at limit 1) st on true
    where ${
      opts.userId
        ? dsql`u.id = ${opts.userId}`
        : dsql`u.disabled_at is null and u.email_opt_out_at is null and not u.is_platform_admin and coalesce((u.features->>'siteBuilder')::boolean, false) = false`
    }
      ${opts.pending ? dsql`and not exists (select 1 from onboarding_emails e where e.user_id = u.id and e.kind = ${SENT})` : dsql``}
    order by u.id`)
}

async function contextFor(r: Recipient, closesAt: string): Promise<CampaignContext> {
  const { langOf, unsubscribeUrl } = await import('./onboarding')
  const lang = langOf(r.signup_source, r.store_locale, r.ui_locale)
  return { lang, name: r.name, closesAt, joinUrl: joinUrl(r.id), pageUrl: `${appUrl()}/beta`, assets: `${appUrl()}/illustrations/site-beta`, unsubscribe: unsubscribeUrl(r.id), pixel: openPixelUrl(r.id) }
}

export async function siteBetaCampaignStatus() {
  const pending = (await recipients({ pending: true })).length
  const [{ sent } = { sent: 0 }] = await db.execute<{ sent: number }>(dsql`select count(*)::int as sent from onboarding_emails where kind = ${SENT}`)
  const joiners = await db.execute<{ id: number; name: string; email: string; at: string; via: number }>(dsql`
    select u.id::int as id, u.name, u.email, e.created_at as at, e.step as via from onboarding_emails e join users u on u.id = e.user_id where e.kind = ${JOINED} order by e.created_at desc limit 200`)
  const counts = await db.execute<{ kind: string; n: number }>(dsql`select kind, count(*)::int as n from onboarding_emails where kind in ('sb_open', 'sb_click', 'sb_view') group by kind`)
  const n = (k: string) => counts.find((c) => c.kind === k)?.n ?? 0
  const list = joiners.map((j) => ({ ...j, via: j.via === 1 ? ('email' as const) : ('dashboard' as const) }))
  const funnel = { sent, opened: n('sb_open'), clicked: n('sb_click'), viewed: n('sb_view'), joined: list.length, joinedByEmail: list.filter((j) => j.via === 'email').length, joinedByDashboard: list.filter((j) => j.via === 'dashboard').length }
  return { pending, sent, scheduled: await getCamp(), window: await betaWindow(), joined: list, funnel }
}

export async function sendSiteBetaCampaignTest(userId: number, to: string) {
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const [r] = await recipients({ userId })
  if (!r) throw new HttpError(404, 'Compte introuvable', 'not_found')
  const camp = await getCamp()
  const closesAt = camp?.closesAt ?? new Date(Date.now() + SITE_BETA_WINDOW_HOURS * 3600_000).toISOString()
  const mail = siteBetaCampaignEmail(await contextFor(r, closesAt))
  await sendEmail(to, `[Test] ${mail.subject}`, mail.html, { ...ZURI_FROM, replyTo: SITE_BETA_CONTACT })
  return { email: to, subject: mail.subject }
}

/** Schedules the sending; sign-ups open at that time and close 24 hours later. */
export async function scheduleSiteBetaCampaign(runAt: Date | null) {
  const { setSetting } = await import('./platform')
  const { enqueue } = await import('../jobs/queue')
  const current = await getCamp()
  if (current && new Date(current.runAt).getTime() <= Date.now()) throw new HttpError(409, 'La campagne est déjà partie : les inscriptions ne s’ouvrent qu’une fois.', 'already_sent')
  const at = `${Date.now()}`
  const when = runAt && runAt.getTime() > Date.now() ? runAt : new Date()
  const closesAt = new Date(when.getTime() + SITE_BETA_WINDOW_HOURS * 3600_000)
  await setSetting(SETTING, { at, runAt: when.toISOString(), closesAt: closesAt.toISOString() })
  const delay = Math.max(0, Math.round((when.getTime() - Date.now()) / 1000))
  await enqueue('campaign.siteBeta', { at }, { singletonKey: `campaign-site-beta-${at}`, startAfter: delay, expireInSeconds: 3 * 3600 })
  return { runAt: when.toISOString(), closesAt: closesAt.toISOString() }
}

/** Cancels a campaign that has not gone out yet. */
export async function cancelSiteBetaCampaign() {
  const { setSetting } = await import('./platform')
  const current = await getCamp()
  if (current && new Date(current.runAt).getTime() <= Date.now()) throw new HttpError(409, 'La campagne est déjà partie.', 'already_sent')
  await setSetting(SETTING, null)
}

/** Sends to the accounts not reached yet (after a pause on the mail quota), while sign-ups are open. */
export async function resumeSiteBetaCampaign() {
  const { setSetting } = await import('./platform')
  const { enqueue } = await import('../jobs/queue')
  const current = await getCamp()
  if (!current) throw new HttpError(404, 'Aucune campagne', 'not_found')
  if ((await betaWindow()).state !== 'open') throw new HttpError(409, 'Les inscriptions ne sont pas ouvertes : rien à reprendre.', 'not_open')
  await setSetting(SETTING, { ...current, done: false, paused: null })
  await enqueue('campaign.siteBeta', { at: current.at }, { singletonKey: `campaign-site-beta-${current.at}-${Date.now()}`, expireInSeconds: 3 * 3600 })
  return { ok: true }
}

/**
 * Repair after a quota pause: accounts marked as sent whose email Resend never accepted go back to « to receive ».
 * The list of emails really sent comes from Resend (subject of this campaign, since it went out).
 */
export async function repairSiteBetaFromResend(): Promise<{ checked: number; delivered: number; requeued: number }> {
  const camp = await getCamp()
  if (!camp) throw new HttpError(404, 'Aucune campagne', 'not_found')

  const subjects = new Set(['fr', 'en'].flatMap((l) => {
    const s = siteBetaCampaignEmail({ lang: l as 'fr' | 'en', name: 'x', closesAt: camp.closesAt, joinUrl: '', pageUrl: '', assets: '', unsubscribe: '' }).subject
    return [s, `[DEV] ${s}`]
  }))
  const since = new Date(camp.runAt).getTime() - 60_000
  const delivered = new Set<string>()
  let after: string | undefined
  let checked = 0
  for (let page = 0; env.RESEND_API_KEY && page < 200; page++) {
    const url = `https://api.resend.com/emails?limit=100${after ? `&after=${after}` : ''}`
    const res = await fetch(url, { headers: { Authorization: `Bearer ${env.RESEND_API_KEY}` }, signal: AbortSignal.timeout(15_000) })
    if (!res.ok) throw new HttpError(502, `Resend ne donne pas la liste des emails (${res.status}). Vérifie dans le tableau de bord Resend.`, 'resend_list')
    const body = (await res.json()) as { has_more?: boolean; data?: { id: string; to: string[] | string; subject: string; created_at: string; last_event?: string }[] }
    const rows = body.data ?? []
    let older = false
    for (const e of rows) {
      checked++
      if (new Date(e.created_at).getTime() < since) {
        older = true
        continue
      }
      if (!subjects.has(e.subject) || e.last_event === 'failed') continue
      for (const to of Array.isArray(e.to) ? e.to : [e.to]) delivered.add(to.toLowerCase())
    }
    if (!body.has_more || older || !rows.length) break
    after = rows[rows.length - 1]!.id
  }
  // Emails carried by any provider (GentleMail included), from Zuri's own log.
  const logged = await db.execute<{ email: string }>(dsql`select distinct lower(to_email) as email from email_deliveries where status = 'sent' and created_at >= ${new Date(since).toISOString()}::timestamptz and subject in (${dsql.join([...subjects].map((x) => dsql`${x}`), dsql`, `)})`)
  for (const r of logged) delivered.add(r.email)
  // Accounts claimed for this campaign whose address is in neither list did not get it.
  const claimed = await db.execute<{ id: number; email: string }>(dsql`select u.id::int as id, lower(u.email) as email from onboarding_emails e join users u on u.id = e.user_id where e.kind = ${SENT}`)
  const missing = claimed.filter((c) => !delivered.has(c.email)).map((c) => c.id)
  if (missing.length) await db.execute(dsql`delete from onboarding_emails where kind = ${SENT} and user_id in (${dsql.join(missing.map((id) => dsql`${id}`), dsql`, `)})`)
  return { checked, delivered: claimed.length - missing.length, requeued: missing.length }
}

/** Closes sign-ups now (before the 24 hours are over). */
export async function closeSiteBetaNow() {
  const { setSetting } = await import('./platform')
  const current = await getCamp()
  if (!current) throw new HttpError(404, 'Aucune campagne', 'not_found')
  await setSetting(SETTING, { ...current, closesAt: new Date().toISOString() })
}

/** Actual sending (worker). Skipped when the schedule was cancelled or replaced. */
export async function runSiteBetaCampaign(at: string): Promise<{ sent: number; skipped?: string }> {
  const { getSetting, setSetting } = await import('./platform')
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const { sendPushToUser } = await import('./notifications')
  const camp = await getCamp()
  if (!camp || camp.at !== at) return { sent: 0, skipped: 'programmation annulée ou remplacée' }
  let sent = 0
  let paused: string | null = null
  for (const r of await recipients({ pending: true })) {
    if ((await getSetting<Camp>(SETTING, null))?.at !== at) break
    if (Date.now() >= new Date(camp.closesAt).getTime()) break
    const claimed = await db.insert(onboardingEmails).values({ userId: r.id, kind: SENT, step: 1 }).onConflictDoNothing().returning({ id: onboardingEmails.id })
    if (!claimed.length) continue
    const ctx = await contextFor(r, camp.closesAt)
    const mail = siteBetaCampaignEmail(ctx)
    try {
      await sendEmail(r.email, mail.subject, mail.html, { ...ZURI_FROM, replyTo: SITE_BETA_CONTACT })
    } catch (e) {
      // Sending quota reached or mail service down: this seller has not received it. Give the claim back and
      // pause, so the admin resumes later without anyone being skipped.
      await db.delete(onboardingEmails).where(and(eq(onboardingEmails.userId, r.id), eq(onboardingEmails.kind, SENT)))
      paused = (e as { code?: string })?.code ?? 'mail_error'
      break
    }
    const en = ctx.lang === 'en'
    await sendPushToUser(r.id, {
      title: en ? 'Store website beta: 24h to join' : 'Bêta du site de boutique : 24 h pour s’inscrire',
      body: en ? 'Build a real website for your store. Sign-ups close in 24 hours.' : 'Créez un vrai site pour votre boutique. Les inscriptions ferment dans 24 heures.',
      url: ctx.pageUrl,
      tag: 'site-beta-campaign',
      event: 'platform',
      sound: 'soft',
    }).catch(() => 0)
    sent++
    await new Promise((res) => setTimeout(res, 550))
  }
  // Re-read: the admin may have closed sign-ups early while emails were going out.
  const latest = await getCamp()
  if (latest?.at === at) {
    if (paused) await setSetting(SETTING, { ...latest, done: false, paused, pausedAt: new Date().toISOString() })
    else await setSetting(SETTING, { ...latest, done: true, paused: null, sentAt: new Date().toISOString() })
  }
  return paused ? { sent, skipped: `en pause (${paused})` } : { sent }
}
