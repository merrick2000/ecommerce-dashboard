/**
 * Webhook entrant des plateformes externes (Selar via Zapier/n8n).
 * Même chemin et même en-tête qu'en v1 (/api/v1/webhooks/external + X-Webhook-Secret) :
 * seul le secret change, il est désormais propre à chaque boutique.
 */
import { and, desc, eq, gte, isNotNull, or, sql as dsql } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db/client'
import { orderEvents, orderItems, orders, products, stores } from '../db/schema'
import type { AppEnv } from '../lib/context'
import { decrypt, orderNumber, randomToken, safeEqual } from '../lib/crypto'
import { HttpError } from '../lib/errors'
import { rateLimit } from '../lib/rate-limit'
import { v } from '../lib/validate'
import { markOrderPaid, normalizePhone } from '../services/orders'

const payloadSchema = z.object({
  platform: z.literal('selar'),
  status: z.enum(['paid', 'failed', 'refunded']),
  metadata: z
    .object({
      product_code: z.string().optional(),
      all_product_codes: z.string().optional(),
      buyer_email: z.string().email(),
      buyer_full_name: z.string().optional(),
      buyer_mobile: z.string().optional(),
      total_amount: z.coerce.number().optional(),
      product_amount: z.coerce.number().optional(),
      currency: z.string().max(5).optional(),
      receipt_url: z.string().max(500).optional(),
    })
    .passthrough(),
})

/**
 * Lecture souple d'une vente Selar : Selar ne publie pas le format de ses webhooks, on cherche donc chaque
 * information sous ses noms connus (ceux des ventes réelles de la v1 d'abord), à n'importe quelle profondeur.
 */
export function parseSelarSale(payload: unknown) {
  const v2 = parseSelarEvent(payload)
  if (v2) return v2
  const flat = new Map<string, unknown>()
  const walk = (v: unknown, depth: number) => {
    if (!v || typeof v !== 'object' || depth > 4) return
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      const key = k.toLowerCase()
      if (val && typeof val === 'object' && !Array.isArray(val)) walk(val, depth + 1)
      else if (Array.isArray(val)) val.slice(0, 3).forEach((x) => walk(x, depth + 1))
      else if (!flat.has(key) && val != null && val !== '') flat.set(key, val)
    }
  }
  walk(payload, 0)
  const pick = (...keys: string[]) => {
    for (const k of keys) {
      const v = flat.get(k)
      if (v != null && String(v).trim()) return String(v).trim()
    }
    return null
  }
  const state = (pick('status', 'payment_status', 'transaction_status', 'event', 'event_type', 'type') ?? 'paid').toLowerCase()
  const status = /refund|rembours/.test(state) ? 'refunded' : /abandon/.test(state) ? 'abandoned' : /fail|cancel|declin|échou/.test(state) ? 'failed' : 'paid'
  const amount = Number(String(pick('total_amount', 'amount_paid', 'amount', 'product_amount', 'price', 'total') ?? '').replace(/[^\d.]/g, ''))
  const url = pick('product_url', 'product_link', 'url')
  return {
    status: status as 'paid' | 'refunded' | 'failed' | 'abandoned',
    email: pick('buyer_email', 'customer_email', 'email')?.toLowerCase() ?? null,
    name: pick('buyer_full_name', 'buyer_name', 'customer_name', 'full_name', 'fullname', 'name'),
    phone: pick('buyer_mobile', 'buyer_phone', 'customer_phone', 'phone', 'mobile', 'phone_number'),
    code: pick('product_code', 'all_product_codes', 'product_slug', 'product_id', 'item_code', 'code')?.split(',')[0]?.trim() ?? url?.match(/selar\.(?:com|co)\/([\w-]+)/i)?.[1] ?? null,
    amount: Number.isFinite(amount) && amount > 0 ? amount : null,
    currency: pick('currency', 'currency_code')?.toUpperCase().slice(0, 5) ?? null,
    ref: pick('receipt_url', 'reference', 'transaction_reference', 'transaction_id', 'order_id', 'id')?.slice(0, 255) ?? null,
  }
}

type SelarObj = Record<string, unknown>
const obj = (v: unknown): SelarObj | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as SelarObj) : null)
const str = (v: unknown) => (v == null || v === '' ? null : String(v).trim() || null)

/**
 * Format officiel des webhooks Selar (selar.com/developers/webhooks, version 2026-11-01) :
 * { type: 'order.completed' | 'order.refunded' | 'checkout.abandoned' | …, test, data: { order, customer, items[].product{ id, code } } }.
 */
function parseSelarEvent(payload: unknown) {
  const p = obj(payload)
  const data = obj(p?.data)
  const type = str(p?.type)
  if (!p || !data || !type || !/^[a-z_]+\.[a-z_.]+$/.test(type)) return null
  const order = obj(data.order) ?? obj(data.checkout)
  const customer = obj(data.customer)
  const items = Array.isArray(data.items) ? data.items.map(obj).filter((x): x is SelarObj => !!x) : []
  const product = obj(items[0]?.product)
  const status = type === 'order.completed' || type === 'subscription.started' ? 'paid' : type === 'order.refunded' ? 'refunded' : type === 'checkout.abandoned' ? 'abandoned' : type.includes('fail') ? 'failed' : 'other'
  const amount = Number(order?.total_amount ?? items[0]?.total_amount)
  return {
    status: status as 'paid' | 'refunded' | 'failed' | 'abandoned' | 'other',
    test: p.test === true,
    type,
    email: str(customer?.email)?.toLowerCase() ?? null,
    name: str(customer?.name) ?? ([str(customer?.first_name), str(customer?.last_name)].filter(Boolean).join(' ') || null),
    phone: str(customer?.phone),
    code: str(product?.code)?.toLowerCase() ?? null,
    productId: str(product?.id),
    quantity: Math.max(1, Number(items[0]?.quantity) || 1),
    amount: Number.isFinite(amount) && amount > 0 ? amount : null,
    currency: str(order?.currency)?.toUpperCase().slice(0, 5) ?? null,
    ref: (str(order?.code) ?? str(p.id))?.slice(0, 255) ?? null,
  }
}

/**
 * Vente Selar pour une boutique : produit retrouvé par son code Selar (ou son lien), commande en attente du même
 * client créée sur Zuri dans les 2 heures payée (le client est passé par le formulaire puis par Selar), sinon
 * nouvelle commande. Une même vente n'est comptée qu'une fois (référence Selar).
 */
async function recordSelarSale(store: typeof stores.$inferSelect, payload: unknown): Promise<{ result: string; orderId: string | null }> {
  const sale = parseSelarSale(payload)
  if ('test' in sale && sale.test) return { result: `Message de test reçu de Selar (${sale.type}) : la connexion fonctionne. Aucune commande créée.`, orderId: null }
  if (sale.status === 'other') return { result: `Événement Selar « ${'type' in sale ? sale.type : ''} » : rien à faire pour Zuri`, orderId: null }
  if (sale.status === 'abandoned') return { result: 'Panier abandonné sur Selar : ignoré', orderId: null }
  const list = await db.select().from(products).where(eq(products.storeId, store.id))
  const selarProducts = list.filter((p) => p.externalProductId || (p.payment.method === 'integration' && p.payment.integration?.platform === 'selar'))
  const code = sale.code?.toLowerCase()
  const product =
    (code && selarProducts.find((p) => p.externalProductId?.toLowerCase() === code || p.payment.integration?.url?.toLowerCase().replace(/\/+$/, '').replace(/\?.*$/, '').endsWith(`/${code}`))) ||
    ('productId' in sale && sale.productId ? selarProducts.find((p) => p.externalProductId === sale.productId) : undefined) ||
    (selarProducts.length === 1 ? selarProducts[0] : undefined)
  if (!product) return { result: `Produit introuvable (code Selar « ${sale.code ?? 'absent'} ») : renseignez ce code dans l’onglet Paiement du produit`, orderId: null }

  // Déjà reçue : remboursement ou confirmation de paiement seulement.
  const [existing] = sale.ref ? await db.select().from(orders).where(and(eq(orders.storeId, store.id), eq(orders.paymentRef, sale.ref))).limit(1) : []
  if (existing) {
    if (sale.status === 'refunded' && existing.paymentStatus !== 'refunded') {
      await db.update(orders).set({ paymentStatus: 'refunded', fulfillmentStatus: 'returned', returnedAt: new Date() }).where(eq(orders.id, existing.id))
      await db.insert(orderEvents).values({ orderId: existing.id, type: 'payment_refunded', message: 'Remboursée sur Selar' })
      return { result: `Commande ${existing.orderNumber} remboursée`, orderId: existing.id }
    }
    if (sale.status === 'paid') await markOrderPaid(existing.id, { provider: 'selar', ref: sale.ref })
    return { result: `Vente déjà reçue (commande ${existing.orderNumber})`, orderId: existing.id }
  }
  if (sale.status !== 'paid') return { result: sale.status === 'refunded' ? 'Remboursement d’une vente inconnue : ignoré' : 'Paiement échoué sur Selar : ignoré', orderId: null }

  // Commande en attente créée sur Zuri par ce client (formulaire puis redirection vers Selar).
  const phone = sale.phone ? normalizePhone(sale.phone).slice(0, 30) : null
  const who = [sale.email ? eq(orders.customerEmail, sale.email) : null, phone ? eq(orders.customerPhone, phone) : null].filter((x): x is NonNullable<typeof x> => !!x)
  if (who.length) {
    const [pending] = await db
      .select({ id: orders.id, orderNumber: orders.orderNumber })
      .from(orders)
      .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
      .where(and(eq(orders.storeId, store.id), eq(orderItems.productId, product.id), eq(orders.paymentStatus, 'pending'), gte(orders.createdAt, new Date(Date.now() - 2 * 3600_000)), or(...who)))
      .orderBy(desc(orders.createdAt))
      .limit(1)
    if (pending) {
      await db.update(orders).set({ paymentProvider: 'selar', paymentRef: sale.ref, ...(sale.amount ? { metadata: dsql`coalesce(${orders.metadata}, '{}'::jsonb) || ${JSON.stringify({ selar: { amount: sale.amount, currency: sale.currency } })}::jsonb` } : {}) }).where(eq(orders.id, pending.id))
      await markOrderPaid(pending.id, { provider: 'selar', ref: sale.ref })
      return { result: `Commande ${pending.orderNumber} payée sur Selar`, orderId: pending.id }
    }
  }

  const amount = sale.amount ?? product.price
  const [order] = await db
    .insert(orders)
    .values({
      storeId: store.id,
      orderNumber: orderNumber(),
      accessToken: randomToken(24),
      customerName: sale.name?.slice(0, 255) ?? null,
      customerEmail: sale.email?.slice(0, 255) ?? null,
      customerPhone: phone,
      kind: product.type,
      subtotal: amount,
      total: amount,
      currency: sale.currency ?? store.currency,
      paymentMethod: 'external',
      paymentProvider: 'selar',
      paymentRef: sale.ref,
      paymentStatus: 'pending',
      source: 'selar',
      eventId: randomToken(16),
      metadata: { selar: payload } as Record<string, unknown>,
    })
    .returning()
  if (!order) throw new Error('Création commande échouée')
  const qty = 'quantity' in sale ? sale.quantity : 1
  await db.insert(orderItems).values({ orderId: order.id, productId: product.id, productType: product.type, name: product.name, quantity: qty, unitPrice: Math.round((amount / qty) * 100) / 100, total: amount })
  await db.insert(orderEvents).values({ orderId: order.id, type: 'created', message: 'Vente reçue depuis Selar' })
  await markOrderPaid(order.id, { provider: 'selar', ref: sale.ref })
  return { result: `Nouvelle commande ${order.orderNumber} (vente faite directement sur Selar)`, orderId: order.id }
}

export const integrationRoutes = new Hono<AppEnv>()
  /**
   * Webhook direct de Selar (Selar, Integrations, Webhooks) : l'adresse porte la boutique et son secret (Selar
   * signe aussi ses envois au format Standard Webhooks, avec un secret propre à Selar que Zuri n'a pas). Le dernier message reçu est gardé pour l'écran de vérification du vendeur.
   */
  .post('/webhooks/selar/:storeId/:secret', rateLimit({ key: 'selar-hook', limit: 120, windowSec: 60 }), async (c) => {
    const { storeId, secret } = c.req.param()
    const [store] = await db.select().from(stores).where(eq(stores.id, storeId.slice(0, 40))).limit(1)
    if (!store?.integrationSecretEnc || !safeEqual(decrypt(store.integrationSecretEnc), secret)) {
      // Boutique reconnue mais ancien code (adresse régénérée ou mal copiée) : visible dans l'écran du vendeur.
      if (store) await db.update(stores).set({ selarLastEvent: { at: new Date().toISOString(), payload: null, result: 'Message refusé : l’adresse collée dans Selar n’est plus la bonne. Recopiez l’adresse affichée ici dans Selar.', orderId: null } }).where(eq(stores.id, store.id))
      throw new HttpError(401, 'Non autorisé', 'unauthorized')
    }
    const type = c.req.header('content-type') ?? ''
    let payload: unknown
    try {
      payload = type.includes('application/json') ? await c.req.json() : Object.fromEntries(Object.entries(await c.req.parseBody()).map(([k, v]) => [k, typeof v === 'string' ? v : '[fichier]']))
    } catch {
      payload = { raw: (await c.req.text().catch(() => '')).slice(0, 5000) }
    }
    let outcome: { result: string; orderId: string | null }
    try {
      outcome = await recordSelarSale(store, payload)
    } catch (e) {
      outcome = { result: `Erreur : ${(e as Error).message}`.slice(0, 300), orderId: null }
    }
    const kept = JSON.stringify(payload).slice(0, 20_000)
    await db.update(stores).set({ selarLastEvent: { at: new Date().toISOString(), payload: kept.length < 20_000 ? payload : { tronque: kept }, result: outcome.result, orderId: outcome.orderId } }).where(eq(stores.id, store.id))
    return c.json({ ok: true, result: outcome.result })
  })
  .post('/webhooks/external', rateLimit({ key: 'ext-hook', limit: 120, windowSec: 60 }), v('json', payloadSchema), async (c) => {
  const provided = c.req.header('x-webhook-secret') ?? ''
  const { platform, status, metadata: m } = c.req.valid('json')
  const code = m.product_code ?? m.all_product_codes?.split(',')[0]?.trim()
  if (!code) throw new HttpError(422, 'Code produit manquant', 'missing_product_code')

  // Le code produit peut exister dans plusieurs boutiques : c'est le secret qui désigne la bonne.
  const candidates = await db
    .select({ product: products, store: stores })
    .from(products)
    .innerJoin(stores, eq(stores.id, products.storeId))
    .where(and(eq(products.externalProductId, code), isNotNull(stores.integrationSecretEnc)))
  const match = candidates.find(({ store }) => provided.length > 0 && safeEqual(decrypt(store.integrationSecretEnc!), provided))
  if (!match) throw new HttpError(401, 'Non autorisé', 'unauthorized')
  const { product, store } = match
  const receipt = m.receipt_url ?? null

  const existing = receipt
    ? (await db.select().from(orders).where(and(eq(orders.storeId, store.id), eq(orders.paymentRef, receipt))).limit(1))[0]
    : undefined

  if (existing) {
    if (status === 'refunded' && existing.paymentStatus !== 'refunded') {
      await db.update(orders).set({ paymentStatus: 'refunded', fulfillmentStatus: 'returned', returnedAt: new Date() }).where(eq(orders.id, existing.id))
      await db.insert(orderEvents).values({ orderId: existing.id, type: 'payment_refunded', message: `Remboursée sur ${platform}` })
    } else if (status === 'paid') {
      await markOrderPaid(existing.id, { provider: platform, ref: receipt })
    }
    return c.json({ success: true, orderId: existing.id, duplicate: true })
  }

  const amount = m.total_amount ?? m.product_amount ?? product.price
  const [order] = await db
    .insert(orders)
    .values({
      storeId: store.id,
      orderNumber: orderNumber(),
      accessToken: randomToken(24),
      customerName: m.buyer_full_name ?? null,
      customerEmail: m.buyer_email.toLowerCase(),
      customerPhone: m.buyer_mobile ? normalizePhone(m.buyer_mobile).slice(0, 30) : null,
      kind: product.type,
      subtotal: amount,
      total: amount,
      currency: (m.currency ?? store.currency).toUpperCase(),
      paymentMethod: 'external',
      paymentProvider: platform,
      paymentRef: receipt,
      paymentStatus: status === 'failed' ? 'failed' : 'pending',
      source: platform,
      eventId: randomToken(16),
      metadata: m as Record<string, unknown>,
    })
    .returning()
  if (!order) throw new Error('Création commande échouée')
  await db.insert(orderItems).values({ orderId: order.id, productId: product.id, productType: product.type, name: product.name, quantity: 1, unitPrice: amount, total: amount })
  await db.insert(orderEvents).values({ orderId: order.id, type: 'created', message: `Vente reçue depuis ${platform}` })
  if (status === 'paid') await markOrderPaid(order.id, { provider: platform, ref: receipt })
  return c.json({ success: true, orderId: order.id, status })
  })

/** Côté dashboard : génère (ou régénère) le secret d'intégration, affiché une seule fois. */
export async function rotateIntegrationSecret(storeId: string) {
  const secret = `whsec_${randomToken(24)}`
  const { encrypt } = await import('../lib/crypto')
  await db.update(stores).set({ integrationSecretEnc: encrypt(secret) }).where(eq(stores.id, storeId))
  return secret
}
