import { buyerLang, countryOfPhone } from '@zuri/shared/lang'
import { DIGITAL_ACCESS_MINUTES, formatEventDate, manualMethodsFor } from '@zuri/shared'
import { digitalItems, EMAIL_LINK_DAYS } from '../services/digital-access'
import { orderTickets } from '../services/tickets'
import { and, asc, eq, gte, inArray, isNotNull, isNull, lte, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { checkoutSettings, deliveryZones, leads, orderEvents, orderItems, orders, products, promoCodes, stores, users } from '../db/schema'
import { decrypt } from '../lib/crypto'
import { env } from '../lib/env'
import { abandonedCartEmail, formatMoney } from '../services/emails'
import { notifyPlatformAdmins } from '../services/admin-notify'
import { customerDigitalEmail, customerTicketsEmail, customerManualPaymentEmail, customerOrderEmail, customerStatusEmail, type EmailOrder, type SaleEmailData } from '../services/order-emails'
import { publicUrl } from '../services/storage'
import { displayPrice } from '../services/pricing'
import { localMidnight } from '../routes/stats'
import { sendCapiEvent, sendEmail } from '../services/notify'
import { notify } from '../services/notifications'
import { enqueue } from './queue'
import { sendAccountNotice, type AccountNotice } from '../services/account'
import { type StoreAddress, storeLink } from '../lib/store-url'

export const orderUrl = (store: StoreAddress, token: string) => storeLink(store, `/order/${token}`)

export async function loadOrder(orderId: string) {
  const [row] = await db.select({ order: orders, store: stores }).from(orders).innerJoin(stores, eq(stores.id, orders.storeId)).where(eq(orders.id, orderId)).limit(1)
  if (!row) return null
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  const [cfg] = await db.select().from(checkoutSettings).where(eq(checkoutSettings.storeId, row.store.id)).limit(1)
  const lines = items.map((i) => `${i.quantity} × ${i.name}${i.variantName ? ` (${i.variantName})` : ''}`)
  return { ...row, items, lines, cfg }
}
type Loaded = NonNullable<Awaited<ReturnType<typeof loadOrder>>>

/** Données communes aux emails de commande : photos des produits, couleur de la boutique, délai, moyen de paiement réel. */
export async function emailOrder(o: Loaded): Promise<EmailOrder> {
  const ids = [...new Set(o.items.map((i) => i.productId).filter((x): x is string => !!x))]
  const imgs = ids.length ? await db.select({ id: products.id, thumbnail: products.thumbnail, cover: products.coverImage, content: products.content }).from(products).where(inArray(products.id, ids)) : []
  // Contact du client : téléphone de la boutique, sinon WhatsApp réglé sur le produit.
  const waProduct = imgs.map((p) => p.content?.whatsapp).find((w) => w?.enabled && w.phone)?.phone ?? null
  const img = new Map(imgs.map((p) => [p.id, publicUrl(p.thumbnail ?? p.cover)]))
  const [zone] = o.order.deliveryZoneId ? await db.select({ eta: deliveryZones.etaLabel }).from(deliveryZones).where(eq(deliveryZones.id, o.order.deliveryZoneId)).limit(1) : []
  const order = o.order
  // Langue du client (pays de son numéro), pas celle de la boutique : un client nigérian reçoit l'anglais.
  const en = buyerLang({ phone: order.customerPhone, storeCountry: o.store.country, storeLocale: o.store.locale }) === 'en'
  const online = en ? 'Online payment' : 'Paiement en ligne'
  const paymentLabel =
    order.paymentMethod === 'cod'
      ? en
        ? 'Cash on delivery'
        : 'Paiement à la livraison'
      : order.paymentMethod === 'manual'
        ? en
          ? 'Manual payment'
          : 'Paiement manuel'
      : order.poOperator
        ? `${order.poOperator.toUpperCase()} Mobile Money`
        : order.paymentProvider
          ? `${online} (${order.paymentProvider})`
          : online
  return {
    storeName: o.store.name,
    color: o.cfg?.settings.primaryColor ?? '#f59e0b',
    orderNumber: order.orderNumber,
    createdAt: order.createdAt.toISOString(),
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    city: order.city,
    address: order.address,
    note: order.customerNote,
    items: o.items.map((i) => ({ name: i.name, variant: i.variantName, quantity: i.quantity, total: Number(i.total), image: i.productId ? (img.get(i.productId) ?? null) : null, role: i.role, bundle: i.bundle?.map((b) => (b.quantity > 1 ? `${b.quantity} x ${b.name}` : b.name)) ?? null })),
    subtotal: Number(order.subtotal),
    discount: Number(order.discount),
    shippingFee: Number(order.shippingFee),
    total: Number(order.total),
    currency: order.currency,
    cod: order.paymentMethod === 'cod',
    manualMethods: order.paymentMethod === 'manual' ? manualMethodsFor(o.store.manualPayment?.methods ?? [], countryOfPhone(order.customerPhone, o.store.country)).map((x) => ({ name: x.name, details: x.details })) : undefined,
    digital: order.kind === 'digital',
    paymentLabel,
    support: { phone: o.store.supportPhone || waProduct, email: o.store.supportEmail },
    trackUrl: orderUrl(o.store, order.accessToken),
    etaLabel: zone?.eta ?? null,
    lang: en ? 'en' : 'fr',
  }
}

/** Email d'accès digital : tout le contenu livré (texte libre, boutons, téléchargements signés). */
export async function digitalAccessEmail(o: Loaded, opts: { reminder?: boolean } = {}) {
  // Event tickets: the email carries the ticket codes (and the event: date, place).
  const tks = await orderTickets(o.order.id)
  if (tks.length) {
    const eo = await emailOrder(o)
    const ids = [...new Set(tks.map((x) => x.productId).filter((x): x is string => !!x))]
    const evs = ids.length ? await db.select({ id: products.id, name: products.name, event: products.event, cover: products.coverImage }).from(products).where(inArray(products.id, ids)) : []
    const events = evs.flatMap((p) => (p.event ? [{ productId: p.id, name: p.name, when: formatEventDate(p.event, eo.lang, o.store.timezone), venue: p.event.venue, city: p.event.city, address: p.event.address, mapUrl: p.event.mapUrl, info: p.event.info, image: publicUrl(p.cover), design: p.event.ticket ?? null }] : []))
    // Price printed on the ticket (if the organizer shows it): the unit price of its order line.
    const unit = new Map(o.items.map((i) => [i.id, Number(i.unitPrice)]))
    const list = tks.filter((x) => x.status !== 'cancelled').map((x) => ({ ...x, price: x.orderItemId != null ? (unit.get(x.orderItemId) ?? null) : null }))
    return customerTicketsEmail({ ...eo, accessUrl: orderUrl(o.store, o.order.accessToken), tickets: list, events, reminder: opts.reminder })
  }
  return customerDigitalEmail({ ...(await emailOrder(o)), accessUrl: orderUrl(o.store, o.order.accessToken), delivery: await digitalItems(o.order, 'email'), accessMinutes: DIGITAL_ACCESS_MINUTES, linkDays: EMAIL_LINK_DAYS })
}

/** Email client adapté : accès au produit (digital payé) ou confirmation de commande (physique). */
async function customerConfirmation(o: Loaded) {
  if (o.order.paymentMethod === 'manual' && o.order.paymentStatus !== 'paid') return customerManualPaymentEmail(await emailOrder(o))
  return o.order.kind === 'digital' && o.order.paymentStatus === 'paid' ? digitalAccessEmail(o) : customerOrderEmail(await emailOrder(o))
}

/**
 * Events starting in 20 to 30 hours: one reminder email per paid order with valid tickets (codes, date, place).
 * Runs every hour; the claim on the order (metadata.ticketReminder) makes it once per order.
 */
export async function handleTicketReminders() {
  const due = await db.execute<{ order_id: string }>(dsql`
    select distinct t.order_id
    from tickets t
    join products p on p.id = t.product_id
    join orders o on o.id = t.order_id
    where t.status = 'valid'
      and o.payment_status = 'paid'
      and o.customer_email is not null
      and coalesce((p.event->>'reminder')::boolean, true)
      and (p.event->>'startsAt')::timestamptz between now() + interval '20 hours' and now() + interval '30 hours'
      and coalesce((o.metadata->>'ticketReminder')::boolean, false) = false
    limit 500`)
  for (const { order_id } of due) {
    const [claimed] = await db
      .update(orders)
      .set({ metadata: dsql`coalesce(${orders.metadata}, '{}'::jsonb) || '{"ticketReminder": true}'::jsonb` })
      .where(and(eq(orders.id, order_id), dsql`coalesce((${orders.metadata}->>'ticketReminder')::boolean, false) = false`))
      .returning({ id: orders.id })
    if (!claimed) continue
    const o = await loadOrder(order_id)
    if (!o?.order.customerEmail) continue
    try {
      const mail = await digitalAccessEmail(o, { reminder: true })
      await sendEmail(o.order.customerEmail, mail.subject, mail.html, customerMailOpts(o))
    } catch (e) {
      console.warn(`[tickets.remind] ${order_id}`, e)
    }
  }
}

/** Le client redemande son produit depuis la page de commande (accès expiré) : email à l'adresse de la commande. */
export async function handleDigitalEmail({ orderId }: { orderId: string }) {
  const o = await loadOrder(orderId)
  if (!o?.order.customerEmail || o.order.paymentStatus !== 'paid') return
  const mail = await digitalAccessEmail(o)
  await sendEmail(o.order.customerEmail, mail.subject, mail.html, customerMailOpts(o))
  await db.insert(orderEvents).values({ orderId, type: 'access_resent', message: `Produit renvoyé par email à la demande du client (${o.order.customerEmail})` })
}

/** Bilan du jour de la boutique (fuseau de la boutique), pour l'email « nouvelle vente ». */
async function todayStats(storeId: string, tz: string) {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  const start = localMidnight(day, tz)
  const [r] = await db
    .select({ n: dsql<number>`count(*)::int`, revenue: dsql<number>`coalesce(sum(${orders.total}) filter (where ${orders.fulfillmentStatus} not in ('cancelled','returned')), 0)::float` })
    .from(orders)
    .where(and(eq(orders.storeId, storeId), gte(orders.createdAt, start)))
  return { orders: Number(r?.n ?? 0), revenue: Number(r?.revenue ?? 0) }
}

/**
 * Événement déclaré à Meta pour une commande qui vient d'arriver : Purchase, sauf en paiement à la livraison
 * quand le vendeur a choisi de ne déclarer l'achat qu'à la confirmation ou à la livraison (alors Lead).
 */
export const arrivalEvent = (o: { paymentMethod: string }, codPurchaseOn: string | null | undefined): 'Purchase' | 'Lead' =>
  // Manual payment: not paid yet at arrival, the Purchase goes out once the seller marks it paid.
  o.paymentMethod === 'manual' || (o.paymentMethod === 'cod' && (codPurchaseOn ?? 'delivered') !== 'created') ? 'Lead' : 'Purchase'

async function capiPurchase(o: Loaded, eventName: 'Purchase' | 'Lead' = 'Purchase', eventTime: Date = o.order.createdAt) {
  const pixelId = o.cfg?.facebookPixelId
  const tokenEnc = o.cfg?.facebookAccessTokenEnc
  if (!pixelId || !tokenEnc) return
  const products = o.items.filter((i) => i.productId)
  await sendCapiEvent({
    storeId: o.store.id,
    pixelId,
    accessToken: decrypt(tokenEnc),
    testEventCode: o.cfg?.facebookTestEventCode,
    eventName,
    eventId: o.order.eventId,
    eventTime,
    sourceUrl: o.items[0]?.productId ? storeLink(o.store, `/p/${o.items[0].productId}`) : undefined,
    value: o.order.total,
    currency: o.order.currency,
    user: {
      email: o.order.customerEmail,
      phone: o.order.customerPhone,
      name: o.order.customerName,
      city: o.order.city,
      country: o.store.country,
      ...o.order.trackingContext,
    },
    contentIds: [...new Set(products.map((i) => String(i.productId)))],
    contents: products.map((i) => ({ id: String(i.productId), quantity: i.quantity, item_price: Number(i.unitPrice) })),
    contentName: o.items.map((i) => i.name).join(', ').slice(0, 200),
    orderId: o.order.orderNumber,
  })
}

/** Emails au client : expéditeur = nom de la boutique, réponses vers l'email de support. */
export const customerMailOpts = (o: Loaded) => ({ fromName: o.store.name, replyTo: o.store.supportEmail })
/**
 * Prévient l'équipe (push / email / Telegram selon les réglages de chacun),
 * uniquement les membres qui ont accès aux produits de la commande.
 */
async function notifyTeam(o: Loaded, event: 'order.new' | 'order.paid') {
  const method = o.order.paymentMethod === 'cod' ? 'à la livraison' : (o.order.paymentProvider ?? 'en ligne')
  const methodEn = o.order.paymentMethod === 'cod' ? 'cash on delivery' : (o.order.paymentProvider ?? 'online')
  const who = [o.order.customerName, o.order.city].filter(Boolean).join(', ')
  const what = o.lines.join(', ')
  const base = `${who} · ${what}`
  // Reserved while out of stock: said upfront so the seller knows to call back once it is restocked.
  const backorder = Boolean(o.order.metadata?.backorder)
  const sale: SaleEmailData = { ...(await emailOrder(o)), backorder, dashboardUrl: `${env.APP_URL.replace(/\/$/, '')}/stores/${o.store.id}/orders/${o.order.id}`, today: await todayStats(o.store.id, o.store.timezone) }
  await notify(o.store.id, event, {
    title: event === 'order.new' ? `${backorder ? 'Réservation (rupture de stock)' : 'Nouvelle commande'} ${o.order.orderNumber}` : `Nouvelle vente : paiement reçu ${o.order.orderNumber}`,
    sale,
    body: base,
    bodyWithAmount: `${base} · ${formatMoney(o.order.total, o.order.currency)} (${method})`,
    en: {
      title: event === 'order.new' ? `${backorder ? 'Reservation (out of stock)' : 'New order'} ${o.order.orderNumber}` : `New sale: payment received ${o.order.orderNumber}`,
      body: base,
      bodyWithAmount: `${base} · ${formatMoney(o.order.total, o.order.currency)} (${methodEn})`,
    },
    path: `/stores/${o.store.id}/orders/${o.order.id}`,
    productIds: [...new Set(o.items.map((i) => i.productId).filter((x): x is string => !!x))],
    tag: `order-${o.order.id}`,
    sound: 'sale',
  })
}

/** Commande payée (en ligne, ou COD livrée). Exécuté au plus une fois par commande. */
export async function handleOrderPaid({ orderId }: { orderId: string }) {
  // Verrou d'idempotence : seul le premier passage obtient la ligne.
  const [claimed] = await db
    .update(orders)
    .set({ fulfilledEffectsAt: new Date() })
    .where(and(eq(orders.id, orderId), isNull(orders.fulfilledEffectsAt)))
    .returning({ id: orders.id })
  if (!claimed) return
  const o = await loadOrder(orderId)
  if (!o) return
  const tasks: Promise<unknown>[] = []

  if (o.order.paymentMethod !== 'cod') {
    // Les commandes COD ont déjà été notifiées et envoyées à la CAPI à leur création.
    tasks.push(capiPurchase(o), notifyTeam(o, 'order.paid'))
    if (o.order.customerEmail) {
      const mail = await customerConfirmation(o)
      tasks.push(sendEmail(o.order.customerEmail, mail.subject, mail.html, customerMailOpts(o)))
    }
  }
  const results = await Promise.allSettled(tasks)
  const failed = results.filter((r) => r.status === 'rejected')
  if (failed.length) {
    // On libère le verrou pour que pg-boss réessaie (les envois réussis peuvent être répétés : acceptable).
    await db.update(orders).set({ fulfilledEffectsAt: null }).where(eq(orders.id, orderId))
    throw new Error(`order.paid: ${failed.length} envoi(s) en échec, ${failed.map((f) => (f as PromiseRejectedResult).reason).join('; ')}`)
  }
}

/** Nouvelle commande COD : notifier vendeur + client, CAPI Purchase (optimisation des pubs). */
export async function handleOrderNotifyNew({ orderId }: { orderId: string }) {
  // Une seule notification par commande : la fin du tunnel et le filet de sécurité (5 min) peuvent tous deux arriver.
  const [claimed] = await db
    .update(orders)
    .set({ metadata: dsql`coalesce(${orders.metadata}, '{}'::jsonb) || '{"notified": true}'::jsonb` })
    .where(and(eq(orders.id, orderId), dsql`coalesce((${orders.metadata}->>'notified')::boolean, false) = false`))
    .returning({ id: orders.id })
  if (!claimed) return
  const o = await loadOrder(orderId)
  if (!o) return
  const tasks: Promise<unknown>[] = [notifyTeam(o, 'order.new'), capiPurchase(o, arrivalEvent(o.order, o.cfg?.codPurchaseOn))]
  // 10 minutes sans appel, message WhatsApp ni changement de statut : on relance l'équipe.
  if (o.order.paymentMethod === 'cod') tasks.push(enqueue('order.cod-followup', { orderId }, { startAfter: COD_FOLLOWUP_MIN * 60 }))
  if (o.order.customerEmail) {
    const mail = await customerConfirmation(o)
    tasks.push(sendEmail(o.order.customerEmail, mail.subject, mail.html, customerMailOpts(o)))
  }
  const failed = (await Promise.allSettled(tasks)).filter((r) => r.status === 'rejected')
  if (failed.length) console.warn(`[order.notify-new] ${failed.length} envoi(s) en échec`, failed)
}

export const COD_FOLLOWUP_MIN = 10

/**
 * Commande COD toujours « nouvelle » 10 minutes après son arrivée, sans aucune action d'un membre
 * (appel, WhatsApp, note, statut, prise en charge) : on prévient l'équipe d'appeler vite le client.
 * Une seule relance par commande ; rien n'est envoyé dès qu'un membre a agi.
 */
export async function handleCodFollowup({ orderId }: { orderId: string }) {
  const o = await loadOrder(orderId)
  if (!o || o.order.paymentMethod !== 'cod' || o.order.fulfillmentStatus !== 'new' || o.order.archivedAt) return
  const [acted] = await db.select({ id: orderEvents.id }).from(orderEvents).where(and(eq(orderEvents.orderId, orderId), isNotNull(orderEvents.userId))).limit(1)
  if (acted) return
  const [claimed] = await db
    .update(orders)
    .set({ metadata: dsql`coalesce(${orders.metadata}, '{}'::jsonb) || '{"followedUp": true}'::jsonb` })
    .where(and(eq(orders.id, orderId), dsql`coalesce((${orders.metadata}->>'followedUp')::boolean, false) = false`))
    .returning({ id: orders.id })
  if (!claimed) return
  const who = o.order.customerName || 'Le client'
  const whoEn = o.order.customerName || 'The customer'
  const amount = formatMoney(o.order.total, o.order.currency)
  await notify(o.store.id, 'order.followup', {
    title: `Commande ${o.order.orderNumber} : appelez vite ${who}`,
    body: `${who} attend votre appel depuis ${COD_FOLLOWUP_MIN} minutes. Confirmez la commande maintenant, tant que le client est disponible : c'est ce qui la transforme en vente encaissée.`,
    bodyWithAmount: `${who} attend votre appel depuis ${COD_FOLLOWUP_MIN} minutes. Confirmez maintenant pour encaisser ${amount} : un client appelé vite confirme beaucoup plus souvent.`,
    cta: 'Appeler ou écrire au client',
    en: {
      title: `Order ${o.order.orderNumber}: call ${whoEn} now`,
      body: `${whoEn} has been waiting for your call for ${COD_FOLLOWUP_MIN} minutes. Confirm the order now while the customer is available: that is what turns it into a collected sale.`,
      bodyWithAmount: `${whoEn} has been waiting for your call for ${COD_FOLLOWUP_MIN} minutes. Confirm now to collect ${amount}: customers called quickly confirm far more often.`,
      cta: 'Call or message the customer',
    },
    path: `/stores/${o.store.id}/orders/${o.order.id}`,
    productIds: [...new Set(o.items.map((i) => i.productId).filter((x): x is string => !!x))],
    tag: `order-followup-${o.order.id}`,
    sound: 'sale',
  })
}

const REMINDER_DELAYS_H = [1, 24, 72]

/**
 * Relances panier abandonné : traite les leads arrivés à échéance, par ordre
 * d'échéance (plus de famine comme avec l'ancien `limit(50)` non trié).
 */
export async function handleLeadsRemind() {
  const due = await db
    .select({ lead: leads, store: stores, productName: products.name, cfg: checkoutSettings.settings })
    .from(leads)
    .innerJoin(stores, eq(stores.id, leads.storeId))
    .innerJoin(products, eq(products.id, leads.productId))
    .leftJoin(checkoutSettings, eq(checkoutSettings.storeId, leads.storeId))
    .where(and(isNull(leads.convertedAt), isNull(leads.ignoredAt), lte(leads.nextReminderAt, new Date()), dsql`${leads.email} is not null`))
    .orderBy(asc(leads.nextReminderAt))
    .limit(200)

  for (const { lead, store, productName, cfg } of due) {
    if (!cfg?.abandonedCart.enabled) {
      await db.update(leads).set({ nextReminderAt: null }).where(eq(leads.id, lead.id))
      continue
    }
    // A-t-il commandé entre-temps ?
    const [bought] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(eq(orders.storeId, store.id), eq(orders.customerEmail, lead.email!), dsql`(${orders.paymentStatus} = 'paid' or ${orders.paymentMethod} = 'cod')`, dsql`${orders.createdAt} >= ${lead.createdAt}`))
      .limit(1)
    if (bought) {
      await db.update(leads).set({ convertedAt: new Date(), convertedOrderId: bought.id, nextReminderAt: null }).where(eq(leads.id, lead.id))
      continue
    }
    const step = lead.reminderCount + 1
    let promo: { code: string; label: string } | undefined
    if (step >= 2 && cfg.abandonedCart.promoCodeId) {
      const [code] = await db.select().from(promoCodes).where(and(eq(promoCodes.id, cfg.abandonedCart.promoCodeId), eq(promoCodes.storeId, store.id), eq(promoCodes.isActive, true))).limit(1)
      if (code) promo = { code: code.code, label: code.type === 'percentage' ? `-${code.value}%` : `-${formatMoney(code.value, store.currency)}` }
    }
    const url = storeLink(store, `/p/${lead.productId}${promo ? `?promo=${encodeURIComponent(promo.code)}` : ''}`)
    const mail = abandonedCartEmail({ step, storeName: store.name, name: lead.name, product: productName, url, promo, lang: buyerLang({ phone: lead.phone, country: lead.country, storeCountry: store.country, storeLocale: store.locale }) })
    await sendEmail(lead.email!, mail.subject, mail.html, { fromName: store.name, replyTo: store.supportEmail })
    const nextDelay = REMINDER_DELAYS_H[step]
    await db
      .update(leads)
      .set({
        reminderCount: step,
        lastRemindedAt: new Date(),
        nextReminderAt: nextDelay ? new Date(lead.createdAt.getTime() + nextDelay * 3600_000) : null,
        reminderHistory: [...lead.reminderHistory, { step, channel: 'email', at: new Date().toISOString(), promoCode: promo?.code }],
      })
      .where(eq(leads.id, lead.id))
  }
  return { processed: due.length }
}

/** Emails de compte (bienvenue, nouvelle connexion, mot de passe modifié). */
export async function handleAccountNotify(notice: AccountNotice) {
  const [user] = await db.select().from(users).where(eq(users.id, notice.userId)).limit(1)
  if (!user) return
  await sendAccountNotice(user, notice)
  // Nouvel inscrit : le super admin est prévenu (provenance et page d'origine pour savoir ce qui marche).
  if (notice.kind === 'welcome' && user.signupSource?.method !== 'invite') {
    const src = user.signupSource
    const origin = src?.utmSource ?? src?.referrer?.replace(/^www\./, '') ?? (src?.landing || src?.from ? 'accès direct' : 'provenance inconnue')
    await notifyPlatformAdmins({
      title: 'Nouvel inscrit sur Zuri',
      body: `${user.name} (${user.email}) · ${origin}${src?.from ? `, depuis ${src.from}` : ''}`,
      path: `/admin/users/${user.id}`,
      tag: `signup-${user.id}`,
    })
  }
}

/**
 * Paniers abandonnés : prévient l'équipe (closers compris, s'ils ont le produit)
 * 20 minutes après le début d'une commande non terminée, une seule fois par panier.
 */
export async function handleLeadsNotifySellers() {
  const now = Date.now()
  const due = await db
    .select({ lead: leads, productName: products.name })
    .from(leads)
    .innerJoin(products, eq(products.id, leads.productId))
    .where(and(isNull(leads.convertedAt), isNull(leads.ignoredAt), isNull(leads.sellerNotifiedAt), lte(leads.createdAt, new Date(now - 20 * 60_000)), gte(leads.createdAt, new Date(now - 24 * 3600_000))))
    .orderBy(asc(leads.createdAt))
    .limit(100)
  for (const { lead, productName } of due) {
    const [claimed] = await db.update(leads).set({ sellerNotifiedAt: new Date() }).where(and(eq(leads.id, lead.id), isNull(leads.sellerNotifiedAt))).returning({ id: leads.id })
    if (!claimed) continue
    const who = [lead.name ?? 'Un client', lead.phone].filter(Boolean).join(' · ')
    await notify(lead.storeId, 'lead.abandoned', {
      title: 'Panier abandonné',
      body: `${who} a commencé une commande « ${productName} » sans la terminer. Un appel peut la sauver.`,
      path: `/stores/${lead.storeId}/products/${lead.productId}`,
      productIds: lead.productId ? [lead.productId] : null,
      tag: `lead-${lead.id}`,
      sound: 'soft',
    })
  }
}

/** Suivi client : commande confirmée par la boutique, colis remis au livreur (si le client a donné un email). */
export async function handleCustomerStatus({ orderId, status }: { orderId: string; status: 'confirmed' | 'shipped' }) {
  const o = await loadOrder(orderId)
  if (!o?.order.customerEmail || o.order.kind === 'digital') return
  const mail = customerStatusEmail({ ...(await emailOrder(o)), status, courier: o.order.courier, trackingNumber: o.order.trackingNumber })
  await sendEmail(o.order.customerEmail, mail.subject, mail.html, customerMailOpts(o))
}

/**
 * Paiement à la livraison : l'achat est déclaré à Meta au moment choisi par le vendeur (confirmation ou livraison),
 * une seule fois par commande, avec l'identifiant de la commande (déduplication avec le pixel).
 */
export async function handleCapiPurchase({ orderId, stage }: { orderId: string; stage: 'confirmed' | 'delivered' }) {
  const o = await loadOrder(orderId)
  if (!o || o.order.paymentMethod !== 'cod') return
  // Achat déclaré au moment choisi (livraison par défaut : argent encaissé) ; une commande livrée sans passer par
  // « confirmée » déclenche aussi l'achat. Jamais deux fois (repère capiPurchase ci-dessous).
  const when = o.cfg?.codPurchaseOn ?? 'delivered'
  if (when === 'created' || !(when === stage || (when === 'confirmed' && stage === 'delivered'))) return
  const [claimed] = await db
    .update(orders)
    .set({ metadata: dsql`coalesce(${orders.metadata}, '{}'::jsonb) || '{"capiPurchase": true}'::jsonb` })
    .where(and(eq(orders.id, orderId), dsql`coalesce((${orders.metadata}->>'capiPurchase')::boolean, false) = false`))
    .returning({ id: orders.id })
  if (!claimed) return
  try {
    await capiPurchase(o, 'Purchase', new Date())
  } catch (e) {
    // Échec réseau : on libère pour que la tâche soit retentée.
    await db.update(orders).set({ metadata: dsql`coalesce(${orders.metadata}, '{}'::jsonb) - 'capiPurchase'` }).where(eq(orders.id, orderId))
    throw e
  }
}

/** Paiement en ligne commencé mais toujours impayé (10 min après la commande) : prospect pour Meta. */
export async function handleOrderCapiLead({ orderId }: { orderId: string }) {
  const o = await loadOrder(orderId)
  if (!o || o.order.paymentMethod === 'cod' || o.order.paymentStatus === 'paid') return
  await capiPurchase(o, 'Lead', o.order.createdAt)
}

/** Panier abandonné : coordonnées laissées sans commande 15 min plus tard, prospect pour Meta (une fois par panier). */
export async function handleLeadCapi(d: { leadId: number; ip?: string; userAgent?: string; fbp?: string; fbc?: string; url?: string }) {
  const [lead] = await db.select().from(leads).where(eq(leads.id, d.leadId)).limit(1)
  if (!lead || lead.convertedAt || !lead.productId) return
  const [cfg] = await db.select().from(checkoutSettings).where(eq(checkoutSettings.storeId, lead.storeId)).limit(1)
  if (!cfg?.facebookPixelId || !cfg.facebookAccessTokenEnc) return
  const [row] = await db.select({ p: products, s: stores }).from(products).innerJoin(stores, eq(stores.id, products.storeId)).where(eq(products.id, lead.productId!)).limit(1)
  if (!row) return
  const price = displayPrice(row.p, row.s.currency)
  await sendCapiEvent({
    storeId: lead.storeId,
    pixelId: cfg.facebookPixelId,
    accessToken: decrypt(cfg.facebookAccessTokenEnc),
    testEventCode: cfg.facebookTestEventCode,
    eventName: 'Lead',
    eventId: `lead_${lead.id}`,
    eventTime: lead.createdAt,
    sourceUrl: d.url,
    value: price.effective,
    currency: price.currency,
    user: { email: lead.email, phone: lead.phone, name: lead.name, country: row.s.country, ip: d.ip, userAgent: d.userAgent, fbp: d.fbp, fbc: d.fbc },
    contentIds: [row.p.id],
    contentName: row.p.name,
  })
}
