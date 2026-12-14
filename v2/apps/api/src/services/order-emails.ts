/**
 * Emails de commande : vendeur (« Génial, une nouvelle vente ! ») et client (confirmation, accès au produit,
 * commande confirmée, colis en route). HTML pensé pour les clients mail : tableaux, styles en ligne,
 * largeur 560 px, lisible sur mobile, sans emoji. Les couleurs reprennent celle de la boutique.
 * Langue : celle de la boutique (réglage Paramètres, Langue), en français ou en anglais.
 */
import { escapeHtml } from '../lib/sanitize'
import { renderTicket, ticketQrImg, type TicketDesign } from '@zuri/shared/ticket'

export interface EmailItem {
  name: string
  variant: string | null
  quantity: number
  total: number
  image: string | null
  role: 'main' | 'bump' | 'upsell' | 'downsell'
  /** Pack : produits inclus. */
  bundle: string[] | null
}

export interface EmailOrder {
  storeName: string
  color: string
  orderNumber: string
  createdAt: string
  customerName: string | null
  customerPhone: string | null
  customerEmail: string | null
  city: string | null
  address: string | null
  note: string | null
  items: EmailItem[]
  subtotal: number
  discount: number
  shippingFee: number
  total: number
  currency: string
  cod: boolean
  digital: boolean
  /** Ex. « MTN Mobile Money », « paiement à la livraison ». */
  paymentLabel: string
  support: { phone: string | null; email: string | null }
  trackUrl: string
  etaLabel: string | null
  /** Manual payment: the store's instructions for the customer's country (empty otherwise). */
  manualMethods?: { name: string; details: string }[]
  /** Langue de la boutique. */
  lang?: 'fr' | 'en'
}

type Lang = 'fr' | 'en'
const L = (o: { lang?: Lang }): Lang => (o.lang === 'en' ? 'en' : 'fr')
/** Texte selon la langue de la boutique. */
const t = (o: { lang?: Lang }, fr: string, en: string) => (L(o) === 'en' ? en : fr)

const money = (n: number, currency: string, lang: Lang = 'fr') => `${new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'fr-FR').format(Math.round(n * 100) / 100)} ${currency === 'XOF' || currency === 'XAF' ? 'FCFA' : currency}`
const e = escapeHtml
const first = (name: string | null) => e((name ?? '').trim().split(/\s+/)[0] ?? '')
const digits = (s: string) => s.replace(/\D/g, '')
const ROLE_LABEL: Record<Lang, Record<EmailItem['role'], string>> = {
  fr: { main: '', bump: 'Ajouté au formulaire', upsell: 'Offre ajoutée après la commande', downsell: 'Offre ajoutée après la commande' },
  en: { main: '', bump: 'Added on the order form', upsell: 'Offer added after the order', downsell: 'Offer added after the order' },
}

/** Couleur lisible sur le fond de la marque (texte noir sur couleur claire, blanc sinon). */
function onColor(hex: string) {
  const m = hex.replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
  if (!m) return '#ffffff'
  const [r, g, b] = [m[1], m[2], m[3]].map((x) => parseInt(x!, 16))
  return 0.299 * r! + 0.587 * g! + 0.114 * b! > 160 ? '#111111' : '#ffffff'
}

function layout(o: { storeName: string; color: string; preheader: string; inner: string; footer?: string; lang?: Lang }) {
  const c = /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : '#f59e0b'
  return `<!doctype html><html lang="${L(o)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light"><title>${e(o.storeName)}</title>
<style>a{word-break:break-word}img{max-width:100%}@media (max-width:560px){.ztl-col{display:block!important;width:100%!important}.ztl-v{display:none!important}.ztl-h{display:block!important}.zo{padding:12px 6px!important}.zc{padding-left:16px!important;padding-right:16px!important}.zb{display:block!important;margin:6px 0!important;text-align:center!important}}</style></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;-webkit-font-smoothing:antialiased">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${e(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zo" style="background:#f3f4f6;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06)">
<tr><td style="height:6px;background:${c};line-height:6px;font-size:0">&nbsp;</td></tr>
<tr><td class="zc" style="padding:22px 28px 0;font-size:15px;font-weight:700;color:#111827">${e(o.storeName)}</td></tr>
<tr><td class="zc" style="padding:8px 28px 28px;font-size:15px;line-height:1.6;word-break:break-word">${o.inner}</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td style="padding:16px 28px;font-size:12px;line-height:1.6;color:#6b7280;text-align:center">${o.footer ?? ''}</td></tr></table>
</td></tr></table></body></html>`
}

const btn = (href: string, label: string, color: string, filled = true) => {
  const c = /^#[0-9a-f]{6}$/i.test(color) ? color : '#f59e0b'
  const style = filled ? `background:${c};color:${onColor(c)};border:1px solid ${c}` : `background:#ffffff;color:#111827;border:1px solid #d1d5db`
  return `<a class="zb" href="${e(href)}" style="${style};text-decoration:none;padding:13px 22px;border-radius:10px;font-weight:700;font-size:15px;display:inline-block;margin:4px 6px 4px 0">${e(label)}</a>`
}

const hero = (title: string, text: string) =>
  `<h1 style="margin:14px 0 6px;font-size:24px;line-height:1.25;font-weight:800;color:#111827">${title}</h1><p style="margin:0 0 20px;color:#4b5563">${text}</p>`

/** Tableau des articles avec miniature, variante, contenu d'un pack, origine (bump, upsell). */
function itemsTable(o: EmailOrder, showAmounts: boolean, showRoles = false) {
  const rows = o.items
    .map((i) => {
      const img = i.image
        ? `<img src="${e(i.image)}" width="56" height="56" alt="" style="display:block;width:56px;height:56px;border-radius:10px;object-fit:cover;background:#f3f4f6">`
        : `<div style="width:56px;height:56px;border-radius:10px;background:#f3f4f6"></div>`
      const sub = [i.variant, i.bundle?.length ? `${t(o, 'Contient', 'Includes')} : ${i.bundle.join(', ')}` : null, showRoles ? ROLE_LABEL[L(o)][i.role] || null : null].filter(Boolean).map((x) => e(x!)).join('<br>')
      return `<tr>
<td width="68" valign="top" style="padding:10px 0">${img}</td>
<td valign="top" style="padding:10px 8px;font-size:14px;word-break:break-word;overflow-wrap:anywhere"><strong>${e(i.name)}</strong>${i.quantity > 1 ? ` <span style="color:#6b7280">x${i.quantity}</span>` : ''}${sub ? `<br><span style="font-size:12px;color:#6b7280">${sub}</span>` : ''}</td>
${showAmounts ? `<td valign="top" align="right" style="padding:10px 0;font-size:14px;white-space:nowrap">${money(i.total, o.currency, L(o))}</td>` : ''}
</tr>`
    })
    .join('')
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;margin:8px 0">${rows}</table>`
}

function totals(o: EmailOrder, label?: string) {
  const line = (k: string, v: string, strong = false) =>
    `<tr><td style="padding:3px 0;font-size:${strong ? 16 : 14}px;${strong ? 'font-weight:800' : 'color:#4b5563'}">${k}</td><td align="right" style="padding:3px 0;font-size:${strong ? 16 : 14}px;${strong ? 'font-weight:800' : ''};white-space:nowrap">${v}</td></tr>`
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px">
${line(t(o, 'Sous-total', 'Subtotal'), money(o.subtotal, o.currency, L(o)))}
${o.discount > 0 ? line(t(o, 'Réduction', 'Discount'), `- ${money(o.discount, o.currency, L(o))}`) : ''}
${!o.digital ? line(t(o, 'Livraison', 'Delivery'), o.shippingFee > 0 ? money(o.shippingFee, o.currency, L(o)) : t(o, 'Offerte', 'Free')) : ''}
${line(label ?? 'Total', money(o.total, o.currency, L(o)), true)}
</table>`
}

const box = (inner: string, bg = '#f9fafb') => `<div style="background:${bg};border-radius:12px;padding:14px 16px;margin:0 0 18px;font-size:14px;line-height:1.6">${inner}</div>`

function steps(list: [string, string][], color: string) {
  return list
    .map(
      ([title, text], i) =>
        `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 10px"><tr>
<td valign="top" width="30"><div style="width:24px;height:24px;border-radius:12px;background:${color};color:${onColor(color)};font-size:13px;font-weight:700;text-align:center;line-height:24px">${i + 1}</div></td>
<td valign="top" style="font-size:14px;padding-left:6px"><strong>${title}</strong><br><span style="color:#4b5563">${text}</span></td></tr></table>`,
    )
    .join('')
}

function supportFooter(o: EmailOrder) {
  const parts = [o.support.phone ? `${t(o, 'Téléphone / WhatsApp', 'Phone / WhatsApp')} : <a href="tel:${digits(o.support.phone)}" style="color:#374151">${e(o.support.phone)}</a>` : null, o.support.email ? `Email : <a href="mailto:${e(o.support.email)}" style="color:#374151">${e(o.support.email)}</a>` : null].filter(Boolean)
  return `${parts.length ? `${t(o, 'Une question ?', 'A question?')} ${parts.join(' · ')}<br>` : `${t(o, 'Une question ? Répondez simplement à cet email.', 'A question? Just reply to this email.')}<br>`}${t(o, 'Commande', 'Order')} ${e(o.orderNumber)} · ${e(o.storeName)}`
}

// ─── Vendeur ─────────────────────────────────────────────────────────────────

export interface SaleEmailData extends EmailOrder {
  /** Reserved while out of stock: the seller contacts the customer once it is back. */
  backorder?: boolean
  dashboardUrl: string
  /** Bilan du jour (commandes et chiffre du jour, fuseau de la boutique). */
  today: { orders: number; revenue: number }
}

/** « Génial, une nouvelle vente ! » : tout ce qu'il faut pour agir vite, depuis le téléphone. */
export function sellerSaleEmail(d: SaleEmailData, opts: { event: 'order.new' | 'order.paid'; showAmounts: boolean }) {
  const lang = L(d)
  const m = (n: number) => money(n, d.currency, lang)
  const paid = opts.event === 'order.paid'
  const who = d.customerName ? e(d.customerName) : t(d, 'Un client', 'A customer')
  const where = d.city ? ` (${e(d.city)})` : ''
  const upsold = d.items.filter((i) => i.role !== 'main')
  const title = paid ? t(d, 'Génial, une nouvelle vente !', 'Great, a new sale!') : t(d, 'Génial, une nouvelle commande !', 'Great, a new order!')
  const text = paid
    ? t(
        d,
        `${who}${where} vient de payer${opts.showAmounts ? ` <strong>${m(d.total)}</strong>` : ''}. ${d.digital ? 'Son accès au produit est déjà envoyé.' : 'Il ne reste qu’à préparer la livraison.'}`,
        `${who}${where} just paid${opts.showAmounts ? ` <strong>${m(d.total)}</strong>` : ''}. ${d.digital ? 'Their access to the product has already been sent.' : 'All that is left is to prepare the delivery.'}`,
      )
    : t(
        d,
        `${who}${where} vient de commander${opts.showAmounts ? ` pour <strong>${m(d.total)}</strong>` : ''}, à payer à la livraison. Appelle vite pour confirmer : plus l’appel est rapide, plus la commande a de chances d’être livrée.`,
        `${who}${where} just ordered${opts.showAmounts ? ` for <strong>${m(d.total)}</strong>` : ''}, to pay on delivery. Call quickly to confirm: the faster the call, the more likely the order gets delivered.`,
      )
  const phone = d.customerPhone ? digits(d.customerPhone) : null
  const actions = [
    !paid && phone ? btn(`tel:+${phone}`, t(d, 'Appeler le client', 'Call the customer'), d.color) : null,
    phone ? btn(`https://wa.me/${phone}`, 'WhatsApp', d.color, paid) : null,
    btn(d.dashboardUrl, t(d, 'Voir la commande', 'View the order'), d.color, !(!paid && phone)),
  ].filter(Boolean)
  const customer = [
    `<strong>${who}</strong>`,
    d.customerPhone ? e(d.customerPhone) : null,
    d.customerEmail ? e(d.customerEmail) : null,
    [d.address, d.city].filter(Boolean).map((x) => e(x!)).join(', ') || null,
    d.note ? `<em>${t(d, 'Note', 'Note')} : ${e(d.note)}</em>` : null,
  ].filter(Boolean)
  const today =
    d.today.orders > 1
      ? t(
          d,
          `C’est ta <strong>${d.today.orders}e commande</strong> aujourd’hui${opts.showAmounts && d.today.revenue > 0 ? `, pour ${m(d.today.revenue)} au total` : ''}. Continue comme ça.`,
          `That is your <strong>order number ${d.today.orders}</strong> today${opts.showAmounts && d.today.revenue > 0 ? `, for ${m(d.today.revenue)} in total` : ''}. Keep it up.`,
        )
      : t(d, 'Ta première commande de la journée. Bonne journée de ventes.', 'Your first order of the day. Have a great day of sales.')
  const amount = opts.showAmounts ? ` : ${m(d.total)}` : ''
  const subject = paid
    ? `${t(d, 'Nouvelle vente', 'New sale')}${amount} · ${d.customerName ?? d.orderNumber}`
    : d.backorder
      ? `${t(d, 'Réservation (rupture de stock)', 'Reservation (out of stock)')}${amount} · ${d.customerName ?? d.orderNumber}`
      : `${t(d, 'Nouvelle commande à confirmer', 'New order to confirm')}${amount} · ${d.customerName ?? d.orderNumber}`
  return {
    subject,
    html: layout({
      lang,
      storeName: d.storeName,
      color: d.color,
      preheader: `${d.customerName ?? t(d, 'Un client', 'A customer')}${d.city ? `, ${d.city}` : ''} · ${d.items.map((i) => i.name).join(', ')}`,
      inner: `${hero(title, text)}
<div style="margin:0 0 18px">${actions.join('')}</div>
${itemsTable(d, opts.showAmounts, true)}
${opts.showAmounts ? totals(d, paid ? t(d, 'Encaissé', 'Collected') : t(d, 'À encaisser à la livraison', 'To collect on delivery')) : ''}
${upsold.length ? box(t(d, `Ton tunnel a travaillé : <strong>${upsold.length} offre${upsold.length > 1 ? 's' : ''} ajoutée${upsold.length > 1 ? 's' : ''}</strong> à cette commande.`, `Your funnel worked: <strong>${upsold.length} offer${upsold.length > 1 ? 's' : ''} added</strong> to this order.`), '#ecfdf5') : ''}
${box(`<span style="font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#6b7280">${t(d, 'Client', 'Customer')}</span><br>${customer.join('<br>')}`)}
${box(today, '#fffbeb')}
<p style="font-size:13px;color:#6b7280;margin:0">${t(d, 'Commande', 'Order')} ${e(d.orderNumber)} · ${e(d.paymentLabel)}</p>`,
      footer: t(d, 'Tu reçois cet email selon tes réglages de notifications dans Zuri (menu Notifications).', 'You receive this email based on your notification settings in Zuri (Notifications menu).'),
    }),
  }
}

// ─── Client ──────────────────────────────────────────────────────────────────

/** Commande reçue (paiement à la livraison) ou payée (produit physique payé en ligne). */
export function customerOrderEmail(o: EmailOrder) {
  const lang = L(o)
  const m = (n: number) => money(n, o.currency, lang)
  const name = first(o.customerName)
  const title = o.cod ? t(o, `Merci ${name} ! Votre commande est bien reçue`, `Thank you ${name}! Your order is confirmed`) : t(o, `Merci ${name} ! Votre paiement est confirmé`, `Thank you ${name}! Your payment is confirmed`)
  const text = o.cod
    ? t(
        o,
        `Nous préparons votre commande <strong>${e(o.orderNumber)}</strong>. Vous ne payez rien maintenant : vous réglez <strong>${m(o.total)}</strong> à la livraison, après avoir vu votre colis.`,
        `We are preparing your order <strong>${e(o.orderNumber)}</strong>. You pay nothing now: you pay <strong>${m(o.total)}</strong> on delivery, after seeing your parcel.`,
      )
    : t(o, `Votre commande <strong>${e(o.orderNumber)}</strong> de <strong>${m(o.total)}</strong> est payée. Nous préparons votre colis.`, `Your order <strong>${e(o.orderNumber)}</strong> of <strong>${m(o.total)}</strong> is paid. We are preparing your parcel.`)
  const delivery = [o.address, o.city].filter(Boolean).map((x) => e(x!)).join(', ')
  const eta = o.etaLabel ? e(o.etaLabel) : null
  return {
    subject: o.cod ? t(o, `Commande ${o.orderNumber} bien reçue · ${o.storeName}`, `Order ${o.orderNumber} received · ${o.storeName}`) : t(o, `Paiement confirmé · commande ${o.orderNumber}`, `Payment confirmed · order ${o.orderNumber}`),
    html: layout({
      lang,
      storeName: o.storeName,
      color: o.color,
      preheader: o.cod ? t(o, `Vous payez ${m(o.total)} à la livraison. Nous vous appelons pour confirmer.`, `You pay ${m(o.total)} on delivery. We will call you to confirm.`) : t(o, `Paiement de ${m(o.total)} confirmé.`, `Payment of ${m(o.total)} confirmed.`),
      inner: `${hero(title, text)}
${itemsTable(o, true)}
${totals(o, o.cod ? t(o, 'À payer à la livraison', 'To pay on delivery') : t(o, 'Payé', 'Paid'))}
${delivery ? box(`<span style="font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#6b7280">${t(o, 'Livraison', 'Delivery')}</span><br>${delivery}${o.customerPhone ? `<br>${e(o.customerPhone)}` : ''}${eta ? `<br>${t(o, 'Délai', 'Delivery time')} : ${eta}` : ''}`) : ''}
<p style="margin:0 0 10px;font-weight:700">${t(o, 'La suite', 'What happens next')}</p>
${steps(
  o.cod
    ? lang === 'en'
      ? [
          ['We call you', 'to confirm your order and address. Keep your phone close.'],
          ['Delivery', eta ? `The courier brings your parcel. Expected delivery time: ${eta}.` : 'The courier brings your parcel.'],
          ['You pay on receipt', `${m(o.total)}, in cash or Mobile Money depending on the courier.`],
        ]
      : [
          ['Nous vous appelons', 'pour confirmer votre commande et l’adresse. Gardez votre téléphone à portée de main.'],
          ['Livraison', eta ? `Le livreur vous apporte votre colis. Délai annoncé : ${eta}.` : 'Le livreur vous apporte votre colis.'],
          ['Vous payez à la réception', `${m(o.total)}, en espèces ou Mobile Money selon le livreur.`],
        ]
    : lang === 'en'
      ? [
          ['Preparation', 'We are preparing your parcel.'],
          ['Delivery', eta ? `The courier contacts you before coming. Expected delivery time: ${eta}.` : 'The courier contacts you before coming.'],
        ]
      : [
          ['Préparation', 'Nous préparons votre colis.'],
          ['Livraison', eta ? `Le livreur vous contacte avant de passer. Délai annoncé : ${eta}.` : 'Le livreur vous contacte avant de passer.'],
        ],
  o.color,
)}
<div style="margin:18px 0 0">${btn(o.trackUrl, t(o, 'Suivre ma commande', 'Track my order'), o.color)}</div>`,
      footer: supportFooter(o),
    }),
  }
}

/** Manual payment: order received, how to pay (the store's instructions for the customer's country). */
export function customerManualPaymentEmail(o: EmailOrder) {
  const lang = L(o)
  const m = (n: number) => money(n, o.currency, lang)
  const name = first(o.customerName)
  const methods = o.manualMethods ?? []
  const how = methods
    .map((x) => box(`<strong>${e(x.name)}</strong><br><span style="white-space:pre-line">${e(x.details)}</span>`))
    .join('\n')
  const proof = o.support.phone
    ? t(o, `Une fois le paiement fait, envoyez la capture sur WhatsApp au <strong>${e(o.support.phone)}</strong> en indiquant le numéro de commande <strong>${e(o.orderNumber)}</strong>.`, `Once paid, send the screenshot on WhatsApp to <strong>${e(o.support.phone)}</strong> with the order number <strong>${e(o.orderNumber)}</strong>.`)
    : t(o, `Une fois le paiement fait, gardez la capture : la boutique vous contactera pour la vérifier (commande <strong>${e(o.orderNumber)}</strong>).`, `Once paid, keep the screenshot: the store will contact you to check it (order <strong>${e(o.orderNumber)}</strong>).`)
  return {
    subject: t(o, `Commande ${o.orderNumber} reçue : paiement à effectuer · ${o.storeName}`, `Order ${o.orderNumber} received: payment to make · ${o.storeName}`),
    html: layout({
      lang,
      storeName: o.storeName,
      color: o.color,
      preheader: t(o, `Pour finaliser, payez ${m(o.total)} selon les instructions.`, `To complete it, pay ${m(o.total)} following the instructions.`),
      inner: `${hero(t(o, `Merci ${name} ! Votre commande est bien reçue`, `Thank you ${name}! Your order is received`), t(o, `Pour la finaliser, payez <strong>${m(o.total)}</strong> avec l’un de ces moyens :`, `To complete it, pay <strong>${m(o.total)}</strong> with one of these methods:`))}
${how}
<p style="margin:0 0 18px;font-size:14px;line-height:1.6">${proof}</p>
${itemsTable(o, true)}
${totals(o, t(o, 'À payer', 'To pay'))}
<div style="margin:18px 0 0">${btn(o.trackUrl, t(o, 'Suivre ma commande', 'Track my order'), o.color)}</div>`,
      footer: supportFooter(o),
    }),
  }
}

/** Produit digital payé : accès immédiat, reçu détaillé. */
/** Produit digital livré par email : texte libre du vendeur, boutons, téléchargements. */
export interface DigitalEmailItem {
  name: string
  url: string | null
  external: boolean
  content: string | null
}

/**
 * Texte libre du vendeur (HTML déjà nettoyé à l'enregistrement) adapté aux messageries : les boutons
 * (liens de classe dl-btn, posés depuis l'éditeur) reçoivent un style en ligne, seul compris par les emails.
 */
function emailContent(html: string, color: string): string {
  const c = /^#[0-9a-f]{6}$/i.test(color) ? color : '#f59e0b'
  const tone = (cls: string) => (/dl-btn-wa/.test(cls) ? '#16a34a' : /dl-btn-dark/.test(cls) ? '#111827' : c)
  return html
    .replace(/<a ([^>]*class="[^"]*dl-btn[^"]*"[^>]*)>/g, (_m, attrs: string) => {
      const cls = /class="([^"]*)"/.exec(attrs)?.[1] ?? ''
      const bg = tone(cls)
      return `<a ${attrs.replace(/\sstyle="[^"]*"/, '')} style="background:${bg};color:${onColor(bg)};text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:700;font-size:15px;display:inline-block;margin:4px 0">`
    })
    .replace(/<img /g, '<img style="max-width:100%;height:auto;border-radius:8px" ')
}

export function customerDigitalEmail(o: EmailOrder & { accessUrl: string; delivery?: DigitalEmailItem[]; accessMinutes?: number; linkDays?: number }) {
  const lang = L(o)
  const m = (n: number) => money(n, o.currency, lang)
  const name = first(o.customerName)
  const products = o.items.flatMap((i) => (i.bundle?.length ? i.bundle : [i.name]))
  const many = products.length > 1
  const items = o.delivery ?? []
  const blocks = items
    .map((it) => {
      const action = it.url
        ? btn(it.url, it.external ? t(o, 'Ouvrir mon accès', 'Open my access') : t(o, 'Télécharger', 'Download'), o.color)
        : ''
      return `<div style="border:1px solid #e5e7eb;border-radius:12px;padding:16px 18px;margin:0 0 16px">
${items.length > 1 ? `<p style="margin:0 0 8px;font-weight:700;color:#111827">${e(it.name)}</p>` : ''}
${it.content ? `<div style="font-size:15px;line-height:1.6;color:#374151">${emailContent(it.content, o.color)}</div>` : ''}
${action ? `<div style="margin:10px 0 0">${action}</div>` : ''}
</div>`
    })
    .join('')
  const days = o.linkDays ?? 30
  return {
    subject: `${t(o, 'Votre accès est prêt', 'Your access is ready')} · ${o.items[0]?.name ?? o.orderNumber}`,
    html: layout({
      lang,
      storeName: o.storeName,
      color: o.color,
      preheader: t(o, `Paiement confirmé. ${many ? 'Vos produits sont' : 'Votre produit est'} dans cet email.`, `Payment confirmed. Your ${many ? 'products are' : 'product is'} in this email.`),
      inner: `${hero(
        t(o, `Merci ${name} ! Votre accès est prêt`, `Thank you ${name}! Your access is ready`),
        t(
          o,
          `Votre paiement de <strong>${m(o.total)}</strong> est confirmé. ${many ? 'Vos produits sont' : 'Votre produit est'} juste en dessous.`,
          `Your payment of <strong>${m(o.total)}</strong> is confirmed. Your ${many ? 'products are' : 'product is'} right below.`,
        ),
      )}
${blocks || `<div style="margin:0 0 20px">${btn(o.accessUrl, many ? t(o, 'Accéder à mes produits', 'Access my products') : t(o, 'Accéder à mon produit', 'Access my product'), o.color)}</div>`}
${itemsTable(o, true)}
${totals(o, t(o, 'Payé', 'Paid'))}
${box(
  t(
    o,
    `Gardez cet email : il contient ${many ? 'vos produits' : 'votre produit'}. Les boutons de téléchargement restent valables ${days} jours.${o.accessMinutes ? ` La page de votre commande, elle, ne reste ouverte que ${o.accessMinutes} minutes après le premier accès.` : ''}<br><span style="color:#6b7280">Paiement : ${e(o.paymentLabel)}</span>`,
    `Keep this email: it contains your ${many ? 'products' : 'product'}. Download buttons stay valid for ${days} days.${o.accessMinutes ? ` Your order page only stays open for ${o.accessMinutes} minutes after the first access.` : ''}<br><span style="color:#6b7280">Payment: ${e(o.paymentLabel)}</span>`,
  ),
)}`,
      footer: supportFooter(o),
    }),
  }
}

/** Suivi : commande confirmée par la boutique, ou colis remis au livreur. */
export function customerStatusEmail(o: EmailOrder & { status: 'confirmed' | 'shipped'; courier?: string | null; trackingNumber?: string | null }) {
  const lang = L(o)
  const m = (n: number) => money(n, o.currency, lang)
  const name = first(o.customerName)
  const shipped = o.status === 'shipped'
  const title = shipped ? t(o, `${name}, votre commande est en route`, `${name}, your order is on its way`) : t(o, `${name}, votre commande est confirmée`, `${name}, your order is confirmed`)
  const courier = o.courier ? ` (${e(o.courier)})` : ''
  const text = shipped
    ? t(
        o,
        `Votre colis <strong>${e(o.orderNumber)}</strong> est chez le livreur${courier}. Il vous appelle avant de passer.${o.cod ? ` Préparez <strong>${m(o.total)}</strong> pour le paiement à la livraison.` : ''}`,
        `Your parcel <strong>${e(o.orderNumber)}</strong> is with the courier${courier}. They will call you before coming.${o.cod ? ` Please have <strong>${m(o.total)}</strong> ready to pay on delivery.` : ''}`,
      )
    : t(
        o,
        `Merci d’avoir confirmé. Votre commande <strong>${e(o.orderNumber)}</strong> part bientôt en livraison${o.etaLabel ? ` (délai annoncé : ${e(o.etaLabel)})` : ''}.${o.cod ? ` Vous payerez <strong>${m(o.total)}</strong> à la réception.` : ''}`,
        `Thank you for confirming. Your order <strong>${e(o.orderNumber)}</strong> will soon be out for delivery${o.etaLabel ? ` (expected: ${e(o.etaLabel)})` : ''}.${o.cod ? ` You will pay <strong>${m(o.total)}</strong> on receipt.` : ''}`,
      )
  return {
    subject: shipped ? t(o, `Votre commande ${o.orderNumber} est en route`, `Your order ${o.orderNumber} is on its way`) : t(o, `Commande ${o.orderNumber} confirmée`, `Order ${o.orderNumber} confirmed`),
    html: layout({
      lang,
      storeName: o.storeName,
      color: o.color,
      preheader: shipped ? t(o, 'Votre colis est chez le livreur.', 'Your parcel is with the courier.') : t(o, 'Votre commande part bientôt en livraison.', 'Your order will soon be out for delivery.'),
      inner: `${hero(title, text)}
${o.trackingNumber ? box(`${t(o, 'Numéro de suivi', 'Tracking number')} : <strong>${e(o.trackingNumber)}</strong>`) : ''}
${itemsTable(o, true)}
${totals(o, o.cod ? t(o, 'À payer à la livraison', 'To pay on delivery') : t(o, 'Payé', 'Paid'))}
<div style="margin:6px 0 0">${btn(o.trackUrl, t(o, 'Suivre ma commande', 'Track my order'), o.color)}</div>`,
      footer: supportFooter(o),
    }),
  }
}

/** Paiement en attente ou refusé : lien pour finaliser, envoyé par le vendeur depuis Zuri. */
/**
 * Relance d'une commande pas encore payée. Le moyen de paiement est celui de la commande : Mobile Money,
 * ou la plateforme du vendeur (Selar, Chariow…), jamais un moyen que le client ne verra pas sur la page.
 */
export function customerPaymentReminderEmail(o: EmailOrder & { payUrl: string; platform?: string | null }) {
  const lang = L(o)
  const m = (n: number) => money(n, o.currency, lang)
  const name = first(o.customerName)
  const what = o.items.length === 1 ? `<strong>${escapeHtml(o.items[0]!.name)}</strong>` : t(o, `vos ${o.items.length} articles`, `your ${o.items.length} items`)
  const via = o.platform
    ? t(o, 'Le paiement se fait en ligne, sur une page sécurisée.', 'Payment is made online, on a secure page.')
    : t(o, 'Vous payez avec votre Mobile Money, directement depuis votre téléphone.', 'You pay with your Mobile Money, right from your phone.')
  // WhatsApp de la boutique (si renseigné), avec un message prêt à envoyer.
  const wa = o.support.phone && digits(o.support.phone).length >= 8 ? `https://wa.me/${digits(o.support.phone)}?text=${encodeURIComponent(t(o, `Bonjour, j’ai besoin d’aide pour finaliser le paiement de ma commande ${o.orderNumber}.`, `Hello, I need help completing the payment for my order ${o.orderNumber}.`))}` : null
  const next = o.digital
    ? t(o, 'Dès que le paiement est confirmé, vous recevez votre accès par email.', 'As soon as payment is confirmed, you receive your access by email.')
    : t(o, 'Dès que le paiement est confirmé, la boutique prépare votre commande.', 'As soon as payment is confirmed, the store prepares your order.')
  return {
    subject: t(o, `${name}, votre commande ${o.orderNumber} vous attend`, `${name}, your order ${o.orderNumber} is waiting`),
    html: layout({
      lang,
      storeName: o.storeName,
      color: o.color,
      preheader: t(o, `Il ne manque que le paiement de ${m(o.total)} pour finaliser votre commande.`, `Only the ${m(o.total)} payment is missing to complete your order.`),
      inner: `${hero(
        t(o, `${name}, il ne reste qu’une étape`, `${name}, just one step left`),
        t(o, `Votre commande de ${what} est bien enregistrée. Il ne manque que le paiement de <strong>${m(o.total)}</strong>.`, `Your order for ${what} is saved. Only the <strong>${m(o.total)}</strong> payment is missing.`) + `<br>${via}`,
      )}
<div style="margin:0 0 12px">${btn(o.payUrl, t(o, 'Finaliser mon paiement', 'Complete my payment'), o.color)}${wa ? btn(wa, t(o, 'Écrire à la boutique sur WhatsApp', 'Message the store on WhatsApp'), '#25d366') : ''}</div>
<p style="margin:0 0 20px;font-size:13px;color:#6b7280">${next}</p>
${itemsTable(o, true)}
${totals(o, t(o, 'À payer', 'To pay'))}`,
      footer: supportFooter(o),
    }),
  }
}

export interface EmailTicket {
  code: string
  typeName: string | null
  eventName: string
  holderName: string | null
  productId?: string | null
  price?: number | null
}
export interface EmailEvent {
  productId?: string
  name: string
  when: string
  venue: string
  city: string | null
  address: string | null
  mapUrl: string | null
  info: string | null
  image?: string | null
  design?: Partial<TicketDesign> | null
}

/**
 * Event tickets: a short message, then each ticket as a real ticket (organizer's design, QR, code),
 * the same one the buyer sees on the order page and prints. One column, readable on a phone.
 */
export function customerTicketsEmail(o: EmailOrder & { accessUrl: string; tickets: EmailTicket[]; events: EmailEvent[]; reminder?: boolean }) {
  const name = first(o.customerName)
  const many = o.tickets.length > 1
  const c = /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : '#f59e0b'
  const lang = L(o)
  // QR images served through the store's own domain (relay to the API), like the order page link.
  const qrBase = (() => {
    try {
      return new URL(o.accessUrl).origin
    } catch {
      return ''
    }
  })()
  const evOf = (tk: EmailTicket) => o.events.find((ev) => ev.productId && ev.productId === tk.productId) ?? o.events.find((ev) => ev.name === tk.eventName) ?? o.events[0]
  const tickets = o.tickets
    .map((tk, i) => {
      const ev = evOf(tk)
      return renderTicket(
        { code: tk.code, eventName: tk.eventName, typeName: tk.typeName, holderName: tk.holderName, when: ev?.when ?? '', venue: ev?.venue ?? null, city: ev?.city ?? null, price: tk.price != null ? money(tk.price, o.currency, lang) : null, orderNumber: o.orderNumber, index: i + 1, total: o.tickets.length, image: ev?.image ?? null, storeName: o.storeName },
        ev?.design,
        { accent: c, qr: ticketQrImg(qrBase, tk.code, 150), lang, page: '#eeedea' },
      )
    })
    .join('')
  // Practical info (map link, details) once per event, under the tickets.
  const info = o.events
    .filter((ev) => ev.mapUrl || ev.info || ev.address)
    .map((ev) => {
      const place = [ev.venue, ev.address, ev.city].filter(Boolean).map((x) => e(x!)).join(', ')
      return box(`<strong style="color:#111827">${e(ev.name)}</strong><br>${place}${ev.mapUrl ? `<br><a href="${e(ev.mapUrl)}" style="color:${c};font-weight:700">${t(o, 'Voir sur la carte', 'See on the map')}</a>` : ''}${ev.info ? `<br><span style="color:#4b5563">${e(ev.info).replace(/\n/g, '<br>')}</span>` : ''}`)
    })
    .join('')
  const evName = o.events[0]?.name ?? o.items[0]?.name ?? o.orderNumber
  return {
    subject: o.reminder ? `${t(o, 'C’est demain', 'It’s tomorrow')} · ${evName}` : `${many ? t(o, 'Vos billets', 'Your tickets') : t(o, 'Votre billet', 'Your ticket')} · ${evName}`,
    html: layout({
      lang,
      storeName: o.storeName,
      color: o.color,
      preheader: t(o, `${many ? 'Vos billets sont' : 'Votre billet est'} dans cet email. Présentez le QR code à l'entrée.`, `Your ${many ? 'tickets are' : 'ticket is'} in this email. Show the QR code at the entrance.`),
      inner: `${
        o.reminder
          ? hero(t(o, `${name}, on vous attend demain`, `${name}, see you tomorrow`), t(o, `Présentez ${many ? 'vos billets' : 'votre billet'} à l'entrée : le QR code suffit.`, `Show your ${many ? 'tickets' : 'ticket'} at the entrance: the QR code is enough.`))
          : hero(t(o, `Merci ${name} !`, `Thank you ${name}!`), t(o, `Paiement de <strong>${money(o.total, o.currency, lang)}</strong> confirmé. ${many ? 'Vos billets' : 'Votre billet'} ci-dessous : présentez le QR code à l'entrée.`, `Payment of <strong>${money(o.total, o.currency, lang)}</strong> confirmed. Your ${many ? 'tickets' : 'ticket'} below: show the QR code at the entrance.`))
      }
<div style="background:#eeedea;border-radius:16px;padding:16px 10px 1px;margin:0 0 16px">${tickets}</div>
<div style="margin:4px 0 18px;text-align:center">${btn(o.accessUrl, t(o, 'Ouvrir et télécharger en PDF', 'Open and download as PDF'), o.color)}</div>
${info}
${box(t(o, `Chaque billet ne sert qu'une fois : ne le partagez pas.<br><span style="color:#6b7280">Paiement : ${e(o.paymentLabel)} · Commande ${e(o.orderNumber)}</span>`, `Each ticket works only once: do not share it.<br><span style="color:#6b7280">Payment: ${e(o.paymentLabel)} · Order ${e(o.orderNumber)}</span>`))}`,
      footer: supportFooter(o),
    }),
  }
}
