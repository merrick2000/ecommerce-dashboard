import { escapeHtml } from '../lib/sanitize'

const fmt = (n: number, currency: string) => `${new Intl.NumberFormat('fr-FR').format(n)} ${currency === 'XOF' || currency === 'XAF' ? 'FCFA' : currency}`

/**
 * Gabarit commun des emails : lisible sur téléphone (viewport, marges réduites, bouton pleine largeur),
 * tables pour les vieux clients mail, aucune image ni police externe.
 */
export function layout(storeName: string, inner: string, color = '#f59e0b', lang: 'fr' | 'en' = 'fr') {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light"><title>${escapeHtml(storeName)}</title>
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%}
a{word-break:break-word}
img{max-width:100%;height:auto}
@media (max-width:560px){
.zo{padding:12px 6px!important}
.zc{padding:20px 16px!important;font-size:16px!important}
.zh{padding:16px!important}
.zb{display:block!important;width:100%!important;box-sizing:border-box!important;text-align:center!important}
}
</style></head><body style="margin:0;background:#f4f4f5;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#18181b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zo" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;background:#fff;border-radius:12px;overflow:hidden">
<tr><td class="zh" style="background:${color};padding:18px 24px;color:#fff;font-weight:700;font-size:18px">${escapeHtml(storeName)}</td></tr>
<tr><td class="zc" style="padding:24px;font-size:15px;line-height:1.6;word-break:break-word">${inner}</td></tr>
</table></td></tr></table></body></html>`
}

export const button = (href: string, label: string, color = '#f59e0b') =>
  `<p style="text-align:center;margin:24px 0"><a class="zb" href="${escapeHtml(href)}" style="background:${color};color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:700;display:inline-block">${escapeHtml(label)}</a></p>`

const REMINDERS = {
  fr: [
    { subject: 'Vous avez oublié quelque chose ?', body: 'Vous étiez sur le point de commander <strong>{product}</strong>. Votre commande vous attend toujours.' },
    { subject: 'Toujours intéressé(e) par {product} ?', body: 'Beaucoup de clients ont déjà franchi le pas. Il ne vous reste qu’un clic pour finaliser votre commande de <strong>{product}</strong>.' },
    { subject: 'Dernier rappel : une remise vous attend', body: 'C’est notre dernier message au sujet de <strong>{product}</strong>.' },
  ],
  en: [
    { subject: 'Did you forget something?', body: 'You were about to order <strong>{product}</strong>. Your order is still waiting for you.' },
    { subject: 'Still interested in {product}?', body: 'Many customers have already taken the plunge. Only one click left to complete your order of <strong>{product}</strong>.' },
    { subject: 'Last reminder: a discount is waiting for you', body: 'This is our last message about <strong>{product}</strong>.' },
  ],
}

export function abandonedCartEmail(p: { step: number; storeName: string; name: string | null; product: string; url: string; promo?: { code: string; label: string }; lang?: 'fr' | 'en' }) {
  const en = p.lang === 'en'
  const tpl = REMINDERS[en ? 'en' : 'fr'][Math.min(p.step, 3) - 1]!
  const product = escapeHtml(p.product)
  const promo = p.promo
    ? en
      ? `Code <strong>${escapeHtml(p.promo.code)}</strong>: ${escapeHtml(p.promo.label)}, applied automatically with the button below.`
      : `Code <strong>${escapeHtml(p.promo.code)}</strong> : ${escapeHtml(p.promo.label)}, appliqué automatiquement via le bouton ci-dessous.`
    : ''
  return {
    subject: tpl.subject.replace('{product}', p.product),
    html: layout(
      p.storeName,
      `<p>${en ? 'Hello' : 'Bonjour'} ${escapeHtml(p.name?.split(' ')[0] ?? '')},</p>
<p>${tpl.body.replace('{product}', product)}</p>
${promo ? `<p style="background:#fef3c7;border-radius:8px;padding:12px;text-align:center">${promo}</p>` : ''}
${button(p.url, en ? 'Complete my order' : 'Finaliser ma commande')}`,
      '#f59e0b',
      en ? 'en' : 'fr',
    ),
  }
}

export { fmt as formatMoney }

// ─── Emails de compte (signés Zuri, sans rapport avec une boutique) ─────────

const firstName = (name: string) => escapeHtml(name.trim().split(/\s+/)[0] ?? '')
export const small = (text: string) => `<p style="font-size:13px;color:#71717a;margin-top:24px">${text}</p>`
const detailRows = (rows: [string, string][]) =>
  `<table cellpadding="0" cellspacing="0" style="width:100%;background:#f4f4f5;border-radius:8px;padding:12px 16px;font-size:14px;margin:16px 0">${rows
    .map(([k, v]) => `<tr><td style="color:#71717a;padding:4px 12px 4px 0;white-space:nowrap;vertical-align:top">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`)
    .join('')}</table>`

export function welcomeEmail(p: { name: string; appUrl: string; lang?: 'fr' | 'en' }) {
  if (p.lang === 'en')
    return {
      subject: 'Welcome to Zuri',
      html: layout(
        'Zuri',
        `<p>Hi ${firstName(p.name)},</p>
<p>Your Zuri account is ready. Three steps to your first order:</p>
<ol style="padding-left:20px">
<li style="margin-bottom:8px"><strong>Create your store</strong>: name, currency and country.</li>
<li style="margin-bottom:8px"><strong>Add a product</strong>: photos, price, and how customers pay (online, through an integration, or cash on delivery).</li>
<li style="margin-bottom:8px"><strong>Share the link</strong> of your sales page in your ads, your bio or on WhatsApp.</li>
</ol>
<p>For physical products, also set up your <strong>delivery zones</strong>.</p>
${button(p.appUrl, 'Open my dashboard')}
${small('You receive this email because a Zuri account was just created with this address.')}`,
        '#f59e0b',
        'en',
      ),
    }
  return {
    subject: 'Bienvenue sur Zuri',
    html: layout(
      'Zuri',
      `<p>Bonjour ${firstName(p.name)},</p>
<p>Votre compte Zuri est prêt. Voici les trois étapes pour encaisser votre première commande :</p>
<ol style="padding-left:20px">
<li style="margin-bottom:8px"><strong>Créez votre boutique</strong> : nom, devise et pays.</li>
<li style="margin-bottom:8px"><strong>Ajoutez un produit</strong> : photos, prix, et le mode de paiement (en ligne, via une intégration, ou à la livraison).</li>
<li style="margin-bottom:8px"><strong>Partagez le lien</strong> de la page de vente dans vos pubs, votre bio ou sur WhatsApp.</li>
</ol>
<p>Pour un produit physique, pensez aussi à configurer vos <strong>zones de livraison</strong>.</p>
${button(p.appUrl, 'Ouvrir mon espace')}
${small('Vous recevez cet email parce qu’un compte Zuri vient d’être créé avec cette adresse.')}`,
    ),
  }
}

export function passwordResetEmail(p: { name: string; resetUrl: string; minutes: number }) {
  return {
    subject: 'Réinitialiser votre mot de passe Zuri',
    html: layout(
      'Zuri',
      `<p>Bonjour ${firstName(p.name)},</p>
<p>Vous avez demandé à changer le mot de passe de votre compte Zuri. Cliquez sur le bouton pour en choisir un nouveau :</p>
${button(p.resetUrl, 'Choisir un nouveau mot de passe')}
<p>Ce lien est valable <strong>${p.minutes} minutes</strong> et ne fonctionne qu’une seule fois.</p>
${small('Vous n’êtes pas à l’origine de cette demande ? Ignorez cet email : votre mot de passe actuel reste valable et personne ne peut l’utiliser sans ce lien.')}`,
    ),
  }
}

export function passwordChangedEmail(p: { name: string; when: string; device: string; forgotUrl: string }) {
  return {
    subject: 'Votre mot de passe Zuri a été modifié',
    html: layout(
      'Zuri',
      `<p>Bonjour ${firstName(p.name)},</p>
<p>Le mot de passe de votre compte Zuri vient d’être modifié. Par sécurité, toutes vos autres sessions ont été déconnectées.</p>
${detailRows([
  ['Date', p.when],
  ['Appareil', p.device],
])}
<p><strong>Ce n’est pas vous ?</strong> Réinitialisez immédiatement votre mot de passe :</p>
${button(p.forgotUrl, 'Sécuriser mon compte', '#dc2626')}`,
    ),
  }
}

export function emailChangeConfirmEmail(p: { name: string; newEmail: string; confirmUrl: string; hours: number }) {
  return {
    subject: 'Confirmez votre nouvelle adresse email Zuri',
    html: layout(
      'Zuri',
      `<p>Bonjour ${firstName(p.name)},</p>
<p>Vous avez demandé à utiliser <strong>${escapeHtml(p.newEmail)}</strong> pour vous connecter à Zuri. Confirmez ce changement en cliquant sur le bouton :</p>
${button(p.confirmUrl, 'Confirmer ma nouvelle adresse')}
<p>Ce lien est valable <strong>${p.hours} heures</strong>. Tant qu’il n’est pas confirmé, votre ancienne adresse reste active.</p>
${small('Vous n’êtes pas à l’origine de cette demande ? Ignorez cet email, rien ne changera.')}`,
    ),
  }
}

/** Code à 6 chiffres pour confirmer une nouvelle adresse email, dans la langue du compte. */
export function emailChangeCodeEmail(p: { name: string; newEmail: string; code: string; minutes: number; lang: 'fr' | 'en' }) {
  const en = p.lang === 'en'
  const codeBox = `<p style="margin:20px 0;text-align:center"><span style="display:inline-block;padding:14px 22px;border-radius:12px;background:#fff7ed;border:1px solid #fed7aa;font:700 30px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:8px;color:#1c1917">${escapeHtml(p.code)}</span></p>`
  return {
    subject: en ? `${p.code} is your Zuri confirmation code` : `${p.code} est votre code de confirmation Zuri`,
    html: layout(
      'Zuri',
      en
        ? `<p>Hi ${firstName(p.name)},</p>
<p>You asked to use <strong>${escapeHtml(p.newEmail)}</strong> to sign in to Zuri. Enter this code on your account page to confirm:</p>
${codeBox}
<p>This code is valid for <strong>${p.minutes} minutes</strong>. Until you confirm, your current address stays active.</p>
${small('Did not ask for this? Ignore this email, nothing will change.')}`
        : `<p>Bonjour ${firstName(p.name)},</p>
<p>Vous avez demandé à utiliser <strong>${escapeHtml(p.newEmail)}</strong> pour vous connecter à Zuri. Saisissez ce code sur la page Mon compte pour confirmer :</p>
${codeBox}
<p>Ce code est valable <strong>${p.minutes} minutes</strong>. Tant qu’il n’est pas confirmé, votre adresse actuelle reste active.</p>
${small('Vous n’êtes pas à l’origine de cette demande ? Ignorez cet email, rien ne changera.')}`,
      '#f59e0b',
      p.lang,
    ),
  }
}

export function emailChangedEmail(p: { name: string; newEmail: string; when: string; forgotUrl: string; byAdmin?: boolean; lang?: 'fr' | 'en' }) {
  if (p.lang === 'en')
    return {
      subject: 'The email address of your Zuri account has changed',
      html: layout(
        'Zuri',
        `<p>Hi ${firstName(p.name)},</p>
<p>${p.byAdmin ? 'At your request, the Zuri team replaced' : 'You replaced'} the email address of your Zuri account. You now sign in with <strong>${escapeHtml(p.newEmail)}</strong>.</p>
${detailRows([['Date', p.when]])}
<p><strong>Was this not you?</strong> Reply to this email or contact us right away.</p>
${button(p.forgotUrl, 'Secure my account', '#dc2626')}`,
        '#f59e0b',
        'en',
      ),
    }
  return {
    subject: 'L’adresse email de votre compte Zuri a changé',
    html: layout(
      'Zuri',
      `<p>Bonjour ${firstName(p.name)},</p>
<p>${p.byAdmin ? 'À votre demande, l’équipe Zuri a remplacé' : 'Vous avez remplacé'} l’adresse email de votre compte Zuri. Vous vous connectez désormais avec <strong>${escapeHtml(p.newEmail)}</strong>.</p>
${detailRows([['Date', p.when]])}
<p><strong>Ce n’est pas vous ?</strong> Répondez à cet email ou contactez-nous immédiatement.</p>
${button(p.forgotUrl, 'Sécuriser mon compte', '#dc2626')}`,
    ),
  }
}

export function newLoginEmail(p: { name: string; when: string; device: string; location: string; method: string; forgotUrl: string }) {
  return {
    subject: 'Nouvelle connexion à votre compte Zuri',
    html: layout(
      'Zuri',
      `<p>Bonjour ${firstName(p.name)},</p>
<p>Votre compte Zuri vient d’être utilisé depuis un appareil que nous ne connaissions pas :</p>
${detailRows([
  ['Date', p.when],
  ['Appareil', p.device],
  ['Lieu', p.location],
  ['Méthode', p.method],
])}
<p>Si c’est vous, il n’y a rien à faire.</p>
<p><strong>Ce n’est pas vous ?</strong> Changez votre mot de passe tout de suite :</p>
${button(p.forgotUrl, 'Sécuriser mon compte', '#dc2626')}`,
    ),
  }
}

export function teamInviteEmail(p: { storeName: string; inviterName: string; roleLabel: string; roleDescription: string; acceptUrl: string; days: number }) {
  return {
    subject: `${p.inviterName} vous invite à rejoindre ${p.storeName} sur Zuri`,
    html: layout(
      'Zuri',
      `<p>Bonjour,</p>
<p><strong>${escapeHtml(p.inviterName)}</strong> vous invite à rejoindre l’équipe de la boutique <strong>${escapeHtml(p.storeName)}</strong> en tant que <strong>${escapeHtml(p.roleLabel)}</strong>.</p>
<p style="color:#52525b">${escapeHtml(p.roleDescription)}</p>
${button(p.acceptUrl, 'Rejoindre l’équipe')}
<p>Cette invitation est valable <strong>${p.days} jours</strong>. Vous pourrez vous connecter avec Google ou créer un mot de passe.</p>
${small('Vous ne connaissez pas cette personne ? Ignorez cet email, rien ne sera créé.')}`,
    ),
  }
}

/** Notification d'équipe par email (nouvelle commande, paiement, attribution…). */
export function notificationEmail(p: { title: string; body: string; url: string; storeName: string; lang?: 'fr' | 'en'; cta?: string }) {
  const en = p.lang === 'en'
  return {
    subject: p.title,
    html: layout(
      p.storeName,
      `<p style="font-size:17px;font-weight:700;margin:0 0 8px">${escapeHtml(p.title)}</p>
<p>${escapeHtml(p.body)}</p>
${button(p.url, p.cta ?? (en ? 'Open in Zuri' : 'Ouvrir dans Zuri'))}
${small(en ? 'You get this email based on your notification settings in Zuri (Notifications menu).' : 'Vous recevez cet email selon vos réglages de notifications dans Zuri (menu Notifications).')}`,
      undefined,
      en ? 'en' : 'fr',
    ),
  }
}

// ─── Abonnement payé ────────────────────────────────────────────────────────

/** Confirmation envoyée au vendeur qui vient de payer son abonnement, dans la langue de son compte. */
export function subscriptionPaidEmail(p: { lang: 'fr' | 'en'; name: string; plan: string; period: string; amount: string; start: string; end: string; startsLater: boolean; ref: string; method: string; link: string }) {
  const en = p.lang === 'en'
  const hero = `<div style="margin:18px 0;padding:18px 20px;border-radius:14px;background:linear-gradient(135deg,#1c1917,#292524);color:#fff">
<p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#fcd34d">${en ? 'Plan activated' : 'Formule activée'}</p>
<p style="margin:6px 0 0;font-size:22px;font-weight:700">Zuri ${escapeHtml(p.plan)}</p>
<p style="margin:4px 0 0;font-size:14px;color:#d6d3d1">${escapeHtml(p.period)} · ${escapeHtml(p.amount)}</p></div>`
  const rows: [string, string][] = en
    ? [['Plan', `Zuri ${p.plan}`], ['Duration', p.period], ['Amount paid', p.amount], ['Payment', p.method], ['Starts', p.start], ['Valid until', p.end], ['Reference', p.ref]]
    : [['Formule', `Zuri ${p.plan}`], ['Durée', p.period], ['Montant payé', p.amount], ['Paiement', p.method], ['Début', p.start], ['Valable jusqu’au', p.end], ['Référence', p.ref]]
  const later = p.startsLater
    ? en
      ? `<p>You paid during the free launch offer: your paid period starts on <strong>${escapeHtml(p.start)}</strong>, when the offer ends. You lose nothing.</p>`
      : `<p>Vous avez payé pendant l’offre de lancement gratuite : votre période payée commence le <strong>${escapeHtml(p.start)}</strong>, à la fin de l’offre. Vous ne perdez rien.</p>`
    : ''
  return {
    subject: en ? `Payment received: Zuri ${p.plan} is active until ${p.end}` : `Paiement reçu : Zuri ${p.plan} est actif jusqu’au ${p.end}`,
    html: layout(
      'Zuri',
      `<p>${en ? 'Hi' : 'Bonjour'} ${firstName(p.name)},</p>
<p>${en ? 'Thank you! We received your payment. Your plan is active and every feature is ready to use.' : 'Merci ! Nous avons bien reçu votre paiement. Votre formule est active et toutes ses fonctions sont prêtes.'}</p>
${hero}
${detailRows(rows.map(([k, v]) => [k, escapeHtml(v)]))}
${later}
${button(p.link, en ? 'See my plan' : 'Voir mon abonnement')}
${small(en ? 'Keep this email as your payment receipt. A question? Just reply to this email.' : 'Gardez cet email comme reçu de paiement. Une question ? Répondez simplement à cet email.')}`,
      '#f59e0b',
      p.lang,
    ),
  }
}

/** Alerte spéciale pour le super admin : un vendeur vient de payer un abonnement. */
export function adminSubscriptionEmail(p: { seller: string; email: string; store: string | null; plan: string; period: string; amount: string; end: string; method: string; total: number; link: string }) {
  return {
    subject: `Nouvel abonnement : ${p.seller}, Zuri ${p.plan} (${p.amount})`,
    html: layout(
      'Zuri admin',
      `<div style="padding:22px;border-radius:16px;background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;text-align:center">
<p style="margin:0;font-size:12px;letter-spacing:3px;text-transform:uppercase;opacity:.9">Nouvel abonnement</p>
<p style="margin:8px 0 2px;font-size:30px;font-weight:800">${escapeHtml(p.amount)}</p>
<p style="margin:0;font-size:15px">Zuri ${escapeHtml(p.plan)} · ${escapeHtml(p.period)}</p></div>
${detailRows([
  ['Vendeur', escapeHtml(p.seller)],
  ['Email', escapeHtml(p.email)],
  ['Boutique', escapeHtml(p.store ?? 'Aucune')],
  ['Paiement', escapeHtml(p.method)],
  ['Valable jusqu’au', escapeHtml(p.end)],
  ['Abonnements payés', String(p.total)],
])}
${button(p.link, 'Voir le compte')}`,
    ),
  }
}
