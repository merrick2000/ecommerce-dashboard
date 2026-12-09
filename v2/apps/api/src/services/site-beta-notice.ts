/**
 * Store site beta: the email (and push) a seller receives when the platform admin opens the beta on their account.
 * Sent once per account, ever: the claim lives in onboarding_emails (kind site_beta).
 */
import { and, eq, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { onboardingEmails } from '../db/schema'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'

export const SITE_BETA_CONTACT = 'contact@zurisell.store'
const KIND = 'site_beta'

const AMBER = '#f59e0b'
const INK = '#1c1917'
const PAPER = '#fffcf7'
const LOGO = 'https://zurisell.store/brand/zuri-icone-192.png'
const SANS = '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'

export interface SiteBetaContext {
  lang: 'fr' | 'en'
  name: string
  storeName: string | null
  appUrl: string
}

export function siteBetaEmail(c: SiteBetaContext) {
  const en = c.lang === 'en'
  const L = (fr: string, enText: string) => (en ? enText : fr)
  const first = escapeHtml(c.name.trim().split(/\s+/)[0] ?? '')
  const store = c.storeName ? escapeHtml(c.storeName) : null
  const editor = `${c.appUrl}/site`
  const subject = L('Votre accès au site de boutique est ouvert', 'Your store website access is open')
  const preheader = L(
    'Page d’accueil, pages, menu et style : voici comment créer le site de votre boutique, étape par étape.',
    'Home page, pages, menu and style: here is how to build your store website, step by step.',
  )
  const X = 'padding-left:36px;padding-right:36px'
  const p = (html: string, extra = '') => `<p style="margin:14px 0 0;font-size:16px;line-height:1.65;color:#292524${extra}">${html}</p>`

  const feature = (title: string, text: string) => `<tr><td valign="top" style="padding:12px 0 0;width:22px"><div style="width:8px;height:8px;margin-top:8px;border-radius:99px;background:${AMBER}"></div></td>
<td style="padding:12px 0 0"><p style="margin:0;font-size:15px;line-height:1.55;color:#292524"><strong>${title}</strong><br>${text}</p></td></tr>`

  const step = (n: number, title: string, text: string) => `<tr><td style="padding:0 0 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #ece4d6;border-radius:16px"><tr>
<td valign="top" style="padding:18px 0 18px 18px;width:44px"><div style="width:32px;height:32px;border-radius:99px;background:${INK};color:${PAPER};font-size:15px;font-weight:800;line-height:32px;text-align:center">${n}</div></td>
<td style="padding:18px 18px 18px 14px"><p style="margin:0;font-size:16px;font-weight:800;line-height:1.35;color:${INK}">${title}</p><p style="margin:6px 0 0;font-size:15px;line-height:1.6;color:#44403c">${text}</p></td>
</tr></table></td></tr>`

  const button = (label: string) => `<table role="presentation" cellpadding="0" cellspacing="0" class="zb"><tr><td style="border-radius:999px;background:${INK}"><a href="${editor}" style="display:inline-block;padding:15px 28px;font-size:16px;font-weight:800;color:${PAPER};text-decoration:none;border-radius:999px">${label} &rarr;</a></td></tr></table>`

  const html = `<!doctype html><html lang="${c.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Zuri</title>
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%}
@media (max-width:560px){
.zo{padding:0!important}
.zw{border-radius:0!important}
.zp{padding-left:20px!important;padding-right:20px!important}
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
<td align="right"><span style="display:inline-block;padding:5px 11px;border-radius:99px;background:${AMBER};font-size:12px;font-weight:800;color:${INK}">${L('Accès bêta', 'Beta access')}</span></td>
</tr></table>
<p class="zh1" style="margin:30px 0 0;max-width:480px;font-size:30px;line-height:1.12;font-weight:900;letter-spacing:-.7px;color:${PAPER}">${store ? L(`${store} peut maintenant avoir son propre site.`, `${store} can now have its own website.`) : L('Votre boutique peut maintenant avoir son propre site.', 'Your store can now have its own website.')}</p>
<p style="margin:12px 0 0;max-width:460px;font-size:16px;line-height:1.55;color:#d6d3d1">${L('Vous faites partie des premiers vendeurs à l’essayer. Voici tout ce qu’il faut savoir pour le créer.', 'You are among the first sellers to try it. Here is everything you need to build it.')}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:34px">
<p style="margin:0;font-size:16px;line-height:1.65">${L('Bonjour', 'Hi')} ${first},</p>
${p(L(
  'Jusqu’ici, l’adresse de votre boutique affichait la liste de vos produits. Avec le <strong>site de boutique</strong>, elle devient un vrai site : une page d’accueil qui raconte votre marque, plusieurs pages et un menu pour passer de l’une à l’autre.',
  'Until now, your store address showed the list of your products. With the <strong>store website</strong>, it becomes a real website: a home page that tells your brand story, several pages and a menu to move between them.',
))}
${p(L('Aucune compétence technique n’est nécessaire : tout se fait en choisissant et en remplissant des blocs.', 'No technical skill needed: you just pick blocks and fill them in.'))}
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px">
<p style="margin:0;font-size:13px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:#92400e">${L('Ce que vous pouvez faire', 'What you can do')}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${feature(L('Une page d’accueil en sections', 'A home page in sections'), L('Diaporama de grandes photos, vidéo, produits mis en avant, histoire de votre marque, avis clients, questions fréquentes, points forts.', 'Large photo slideshow, video, featured products, your brand story, customer reviews, FAQ, highlights.'))}
${feature(L('Des pages prêtes à l’emploi', 'Ready-made pages'), L('Boutique, Catégories, Contact et Panier existent déjà. Ajoutez les vôtres : À propos, Livraison, Conditions de vente…', 'Shop, Categories, Contact and Cart already exist. Add your own: About, Delivery, Terms of sale…'))}
${feature(L('Un menu à votre goût', 'A menu your way'), L('Choisissez les liens du menu du haut et les colonnes du pied de page.', 'Choose the links in the top menu and the footer columns.'))}
${feature(L('Votre style', 'Your style'), L('Votre logo, une police et une forme de boutons qui ressemblent à votre marque.', 'Your logo, a font and a button shape that match your brand.'))}
</table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:30px">
<p style="margin:0 0 14px;font-size:13px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:#92400e">${L('Créer votre site en 4 étapes', 'Build your site in 4 steps')}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${step(1, L('Ouvrez l’éditeur', 'Open the editor'), L('Dans votre tableau de bord Zuri, cliquez sur <strong>Site (bêta)</strong> dans le menu, ou sur le bouton en bas de cet email.', 'In your Zuri dashboard, click <strong>Site (beta)</strong> in the menu, or the button at the bottom of this email.'))}
${step(2, L('Composez votre page d’accueil', 'Build your home page'), L('Dans l’onglet <strong>Pages</strong>, choisissez <strong>Accueil</strong>, ajoutez des sections et remplissez-les. L’aperçu à côté montre le résultat au fur et à mesure.', 'In the <strong>Pages</strong> tab, choose <strong>Home</strong>, add sections and fill them in. The preview next to it shows the result as you go.'))}
${step(3, L('Réglez le menu et l’apparence', 'Set the menu and the look'), L('L’onglet <strong>Menu</strong> sert à choisir les liens. L’onglet <strong>Apparence</strong> sert à ajouter votre logo, choisir la police et la forme des boutons.', 'The <strong>Menu</strong> tab is where you choose the links. The <strong>Look</strong> tab is where you add your logo and choose the font and button shape.'))}
${step(4, L('Publiez', 'Publish'), L('Quand tout vous plaît, cliquez sur <strong>Publier</strong>. Votre site est en ligne pour vos clients en une minute environ.', 'When you are happy with it, click <strong>Publish</strong>. Your site is live for your customers in about a minute.'))}
</table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdf3e1;border-radius:16px"><tr><td style="padding:20px 22px">
<p style="margin:0;font-size:15px;font-weight:800;color:#92400e">${L('Rien ne change pour vos clients sans votre accord', 'Nothing changes for your customers without your say')}</p>
<p style="margin:10px 0 0;font-size:15px;line-height:1.6;color:#292524">${L('Vos changements sont enregistrés tout seuls en <strong>brouillon</strong>. Tant que vous ne publiez pas, vos clients voient votre boutique exactement comme aujourd’hui.', 'Your changes are saved automatically as a <strong>draft</strong>. Until you publish, your customers see your store exactly as it is today.')}</p>
<p style="margin:8px 0 0;font-size:15px;line-height:1.6;color:#292524">${L('Vos liens de produits, vos paiements et vos commandes restent les mêmes. Et vous pouvez revenir à l’ancienne page à tout moment.', 'Your product links, payments and orders stay the same. And you can go back to the previous page at any time.')}</p>
</td></tr></table>
</td></tr>

<tr><td class="zp" style="${X};padding-top:26px">
${button(L('Créer mon site', 'Build my site'))}
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px">
<p style="margin:0;font-size:16px;font-weight:800;line-height:1.4;color:${INK}">${L('C’est une bêta : votre avis compte', 'It is a beta: your feedback matters')}</p>
${p(L('Une question, un souci, une idée de section qui vous manque ? <strong>Répondez simplement à cet email</strong>, nous lisons tout et nous améliorons le site avec vous.', 'A question, an issue, a section you miss? <strong>Just reply to this email</strong>: we read everything and improve the site with you.'), ';margin-top:8px')}
<p style="margin:18px 0 0;font-size:16px;line-height:1.6">${L('À très vite,', 'Talk soon,')}<br>${L('L’équipe Zuri', 'The Zuri team')}</p>
</td></tr>

<tr><td class="zp" style="${X};padding-top:28px;padding-bottom:32px;font-size:12px;line-height:1.6;color:#a8a29e">
${L('Vous recevez cet email car l’accès bêta au site de boutique a été ouvert sur votre compte Zuri.', 'You receive this email because store website beta access was opened on your Zuri account.')} · zurisell.store
</td></tr>

</table></td></tr></table></body></html>`
  return { subject, html, preheader }
}

type Recipient = {
  id: number
  email: string
  name: string
  ui_locale: string | null
  signup_source: { from?: string; landing?: string; lang?: string } | null
  store_name: string | null
  store_locale: string | null
}

async function recipient(userId: number) {
  const [r] = await db.execute<Recipient>(dsql`
    select u.id::int as id, u.email, u.name, u.ui_locale, u.signup_source, st.name as store_name, st.locale as store_locale
    from users u
    left join lateral (select x.name, x.locale from stores x join store_members m on m.store_id = x.id and m.role = 'owner' where m.user_id = u.id order by x.created_at limit 1) st on true
    where u.id = ${userId} and u.disabled_at is null`)
  return r ?? null
}

async function contextFor(r: Recipient): Promise<SiteBetaContext> {
  const { langOf } = await import('./onboarding')
  return { lang: langOf(r.signup_source, r.store_locale, r.ui_locale), name: r.name, storeName: r.store_name, appUrl: env.APP_URL.replace(/\/$/, '') }
}

/** Beta just opened on this account: email and push, once per account. Returns false when already sent or not sendable. */
export async function notifySiteBetaOpened(userId: number): Promise<boolean> {
  const r = await recipient(userId)
  if (!r) return false
  const claimed = await db.insert(onboardingEmails).values({ userId, kind: KIND, step: 1 }).onConflictDoNothing().returning({ id: onboardingEmails.id })
  if (!claimed.length) return false
  const { sendEmail, ZURI_FROM } = await import('./notify')
  const { sendPushToUser } = await import('./notifications')
  const ctx = await contextFor(r)
  const mail = siteBetaEmail(ctx)
  try {
    await sendEmail(r.email, mail.subject, mail.html, { ...ZURI_FROM, replyTo: SITE_BETA_CONTACT })
  } catch (e) {
    // Quota or mail service down: forget the claim so opening the beta again (or a later retry) sends it.
    console.error('[site-beta] email', (e as Error)?.message)
    await db.delete(onboardingEmails).where(and(eq(onboardingEmails.userId, userId), eq(onboardingEmails.kind, KIND)))
  }
  const en = ctx.lang === 'en'
  await sendPushToUser(userId, {
    title: en ? 'Your store website is open' : 'Le site de votre boutique est ouvert',
    body: en ? 'You can now build a real website for your store. Open the editor to start.' : 'Vous pouvez maintenant créer un vrai site pour votre boutique. Ouvrez l’éditeur pour commencer.',
    url: `${ctx.appUrl}/site`,
    tag: 'site-beta',
    event: 'platform',
    sound: 'soft',
  }).catch(() => 0)
  return true
}
