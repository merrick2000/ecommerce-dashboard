/**
 * Event tickets.
 *
 * - Places: an event product with stock tracking has a quota (product stock, or one per ticket type = variant).
 *   The order only checks that places are left; the places are taken when the order is PAID, so an abandoned
 *   payment never holds seats.
 * - Issue: when the order is paid, each unit of each event line becomes one ticket with its own random code,
 *   in the same transaction as the payment (both or neither). Idempotent: (order line, seq) is unique.
 * - Check-in: one atomic statement "valid -> used", so two doors scanning the same code at once: only one wins.
 * - Refund: the tickets of the order are cancelled and their places given back.
 */
import { randomInt } from 'node:crypto'
import { and, asc, desc, eq, ilike, inArray, isNotNull, or, sql as dsql } from 'drizzle-orm'
import { db, type Tx } from '../db/client'
import { orderItems, orders, productVariants, products, tickets, users, type Ticket } from '../db/schema'
import { conflict, notFound } from '../lib/errors'

/** No 0/O, 1/I/L: a code read aloud or typed from a screenshot is never ambiguous. */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

/** 10 random characters shown as XXXXX-XXXXX (31^10, about 8 * 10^14: not guessable). */
export function newTicketCode(): string {
  let s = ''
  for (let i = 0; i < 10; i++) s += ALPHABET[randomInt(ALPHABET.length)]
  return `${s.slice(0, 5)}-${s.slice(5)}`
}

/** What the door staff types: spaces, dashes and case do not matter. */
export function normalizeTicketCode(raw: string): string | null {
  const s = raw.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
  return s.length === 10 && [...s].every((ch) => ALPHABET.includes(ch)) ? `${s.slice(0, 5)}-${s.slice(5)}` : null
}

type ProductRow = typeof products.$inferSelect
type VariantRow = typeof productVariants.$inferSelect

/** Places left for an event line (null = no limit). */
export function placesLeft(product: Pick<ProductRow, 'trackInventory' | 'stock'>, variant: Pick<VariantRow, 'stock'> | null): number | null {
  if (!product.trackInventory) return null
  if (variant && variant.stock != null) return variant.stock
  return product.stock
}

/** Order time: refuses when not enough places are left or when the order asks too many tickets. Nothing is taken here. */
export function checkPlaces(product: ProductRow, variant: VariantRow | null, quantity: number) {
  const ev = product.event
  const now = Date.now()
  if (ev && new Date(ev.endsAt ?? ev.startsAt).getTime() < now) throw conflict('Cet événement est terminé', 'event_over')
  if (ev?.salesStartAt && new Date(ev.salesStartAt).getTime() > now) throw conflict('La vente des billets n’a pas encore commencé', 'sales_not_open')
  if (ev?.salesEndAt && new Date(ev.salesEndAt).getTime() < now) throw conflict('La vente des billets est terminée', 'sales_closed')
  const max = ev?.maxPerOrder ?? 10
  if (quantity > max) throw conflict(`${max} billet${max > 1 ? 's' : ''} maximum par personne`, 'too_many_tickets')
  const left = placesLeft(product, variant)
  if (left != null && left < quantity) throw conflict(left <= 0 ? 'Complet : plus aucune place' : `Il ne reste que ${left} place${left > 1 ? 's' : ''}`, 'out_of_stock')
}

/** Max tickets per person: the tickets this buyer (phone or email) already holds for the event count too. */
export async function checkPerPerson(tx: Tx, product: ProductRow, quantity: number, phone: string, email: string | null) {
  const max = product.event?.maxPerOrder ?? 10
  const who = email ? or(eq(orders.customerPhone, phone), eq(orders.customerEmail, email)) : eq(orders.customerPhone, phone)
  const [r] = await tx
    .select({ n: dsql<number>`count(*)::int` })
    .from(tickets)
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .where(and(eq(tickets.productId, product.id), dsql`${tickets.status} <> 'cancelled'`, who))
  const have = Number(r?.n ?? 0)
  if (have + quantity > max) {
    const left = Math.max(max - have, 0)
    throw conflict(left ? `Vous avez déjà ${have} billet${have > 1 ? 's' : ''} : encore ${left} possible${left > 1 ? 's' : ''} (${max} maximum par personne)` : `Vous avez déjà ${have} billet${have > 1 ? 's' : ''} pour cet événement (${max} maximum par personne)`, 'too_many_tickets')
  }
}

/**
 * Payment confirmed: one ticket per unit of each event line, and the places taken.
 * Runs inside the payment transaction. Paid tickets are always issued, even if the last places were taken
 * by another payment in the meantime (the stock can then go below zero: the seller sees the overbooking).
 */
export async function issueTickets(tx: Tx, order: { id: string; storeId: string; customerName: string | null; metadata?: Record<string, unknown> | null }) {
  // Names typed at checkout (events with one name per ticket), used in ticket order across the event lines.
  const names = Array.isArray(order.metadata?.attendees) ? (order.metadata.attendees as unknown[]).filter((x): x is string => typeof x === 'string') : []
  let offset = 0
  const lines = await tx
    .select({ item: orderItems, product: products })
    .from(orderItems)
    .innerJoin(products, eq(products.id, orderItems.productId))
    .where(and(eq(orderItems.orderId, order.id), isNotNull(products.event)))
    .orderBy(asc(orderItems.id))
  for (const { item, product } of lines) {
    const lineOffset = offset
    offset += item.quantity
    const already = await tx.select({ seq: tickets.seq }).from(tickets).where(eq(tickets.orderItemId, item.id))
    const have = new Set(already.map((t) => t.seq))
    const missing = Array.from({ length: item.quantity }, (_, i) => i + 1).filter((seq) => !have.has(seq))
    if (!missing.length) continue
    // A code collision is astronomically rare: the row is skipped by ON CONFLICT and retried with a new code.
    for (let attempt = 0; attempt < 5 && missing.length; attempt++) {
      const rows = missing.map((seq) => ({
        holderName: (product.event?.namedTickets ? names[lineOffset + seq - 1] : null) || order.customerName,
        storeId: order.storeId,
        orderId: order.id,
        orderItemId: item.id,
        seq,
        productId: product.id,
        variantId: item.variantId,
        typeName: item.variantName,
        eventName: product.name,
        code: newTicketCode(),
      }))
      const inserted = await tx.insert(tickets).values(rows).onConflictDoNothing().returning({ seq: tickets.seq })
      const done = new Set(inserted.map((r) => r.seq))
      missing.splice(0, missing.length, ...missing.filter((seq) => !done.has(seq)))
    }
    if (missing.length) throw new Error(`tickets: could not issue ${missing.length} ticket(s) for order ${order.id}`)
    if (product.trackInventory) await takePlaces(tx, product, item.variantId, item.quantity - have.size)
  }
}

/** Takes n places (negative n gives them back). */
async function takePlaces(tx: Tx, product: ProductRow, variantId: number | null, n: number) {
  if (n === 0) return
  if (variantId) {
    const [v] = await tx
      .update(productVariants)
      .set({ stock: dsql`${productVariants.stock} - ${n}` })
      .where(and(eq(productVariants.id, variantId), isNotNull(productVariants.stock)))
      .returning({ id: productVariants.id })
    if (v) return
  }
  await tx
    .update(products)
    .set({ stock: dsql`${products.stock} - ${n}` })
    .where(and(eq(products.id, product.id), isNotNull(products.stock)))
}

/** Refund: tickets cancelled (a used ticket stays used: the person already came in), unused places given back. */
export async function cancelOrderTickets(tx: Tx, orderId: string) {
  const cancelled = await tx
    .update(tickets)
    .set({ status: 'cancelled' })
    .where(and(eq(tickets.orderId, orderId), eq(tickets.status, 'valid')))
    .returning({ productId: tickets.productId, variantId: tickets.variantId })
  if (!cancelled.length) return 0
  const ids = [...new Set(cancelled.map((t) => t.productId).filter((x): x is string => !!x))]
  const tracked = ids.length ? await tx.select().from(products).where(and(inArray(products.id, ids), eq(products.trackInventory, true))) : []
  for (const p of tracked) {
    const mine = cancelled.filter((t) => t.productId === p.id)
    const byVariant = new Map<number | null, number>()
    for (const t of mine) byVariant.set(t.variantId, (byVariant.get(t.variantId) ?? 0) + 1)
    for (const [variantId, n] of byVariant) await takePlaces(tx, p, variantId, -n)
  }
  return cancelled.length
}

export type CheckInResult =
  | { ok: true; ticket: Ticket; orderNumber: string }
  | { ok: false; reason: 'not_found' | 'used' | 'cancelled' | 'unpaid'; ticket?: Ticket; orderNumber?: string; usedByName?: string | null }

/** Door check-in. The update only succeeds on a valid ticket of a paid order: a code is never accepted twice. */
export async function checkIn(storeId: string, rawCode: string, userId: number, productId?: string | null): Promise<CheckInResult> {
  const code = normalizeTicketCode(rawCode)
  if (!code) return { ok: false, reason: 'not_found' }
  const scope = [eq(tickets.storeId, storeId), eq(tickets.code, code), ...(productId ? [eq(tickets.productId, productId)] : [])]
  const [used] = await db
    .update(tickets)
    .set({ status: 'used', usedAt: new Date(), usedBy: userId })
    .where(and(...scope, eq(tickets.status, 'valid'), dsql`exists (select 1 from orders o where o.id = "tickets"."order_id" and o.payment_status = 'paid')`))
    .returning()
  if (used) {
    const [o] = await db.select({ n: orders.orderNumber }).from(orders).where(eq(orders.id, used.orderId)).limit(1)
    return { ok: true, ticket: used, orderNumber: o?.n ?? '' }
  }
  const [row] = await db
    .select({ ticket: tickets, orderNumber: orders.orderNumber, paymentStatus: orders.paymentStatus, usedByName: users.name })
    .from(tickets)
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .leftJoin(users, eq(users.id, tickets.usedBy))
    .where(and(...scope))
    .limit(1)
  if (!row) return { ok: false, reason: 'not_found' }
  const reason = row.ticket.status === 'used' ? 'used' : row.ticket.status === 'cancelled' ? 'cancelled' : 'unpaid'
  return { ok: false, reason, ticket: row.ticket, orderNumber: row.orderNumber, usedByName: row.usedByName }
}

/** Undo a check-in made by mistake. */
export async function undoCheckIn(storeId: string, ticketId: number, productIds: readonly string[] | null) {
  const [t] = await db
    .update(tickets)
    .set({ status: 'valid', usedAt: null, usedBy: null })
    .where(and(eq(tickets.id, ticketId), eq(tickets.storeId, storeId), eq(tickets.status, 'used'), productIds ? inArray(tickets.productId, [...productIds, '']) : undefined))
    .returning()
  if (!t) throw notFound('Billet')
  return t
}

/** Events of the store with their counters (sold, checked in). */
export async function listEvents(storeId: string) {
  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      event: products.event,
      isActive: products.isActive,
      stock: products.stock,
      trackInventory: products.trackInventory,
      sold: dsql<number>`(select count(*)::int from tickets t where t.product_id = "products"."id" and t.status <> 'cancelled')`,
      checkedIn: dsql<number>`(select count(*)::int from tickets t where t.product_id = "products"."id" and t.status = 'used')`,
      /** Places left (null = no limit): sum of the ticket types' places, or the event's own. */
      placesLeft: dsql<number | null>`case when "products"."track_inventory" then coalesce((select sum(v.stock)::int from product_variants v where v.product_id = "products"."id" and v.stock is not null), "products"."stock") end`,
    })
    .from(products)
    .where(and(eq(products.storeId, storeId), isNotNull(products.event)))
    .orderBy(desc(dsql`${products.event}->>'startsAt'`))
  return rows.map((r) => ({ ...r, sold: Number(r.sold), checkedIn: Number(r.checkedIn), placesLeft: r.placesLeft == null ? null : Number(r.placesLeft), event: r.event! }))
}

/** Per ticket type (variant): price, sold, entered, places left. */
export async function eventTypes(productId: string) {
  const rows = await db
    .select({
      id: productVariants.id,
      name: productVariants.name,
      price: productVariants.price,
      stock: productVariants.stock,
      isActive: productVariants.isActive,
      sold: dsql<number>`(select count(*)::int from tickets t where t.variant_id = "product_variants"."id" and t.status <> 'cancelled')`,
      checkedIn: dsql<number>`(select count(*)::int from tickets t where t.variant_id = "product_variants"."id" and t.status = 'used')`,
    })
    .from(productVariants)
    .where(eq(productVariants.productId, productId))
    .orderBy(asc(productVariants.position))
  return rows.map((r) => ({ ...r, sold: Number(r.sold), checkedIn: Number(r.checkedIn) }))
}

/** Participants of an event (search by code, name, phone, email or order number). */
export async function listTickets(storeId: string, productId: string, q?: string) {
  const s = q?.trim()
  const like = s ? `%${s.replace(/[%_\\]/g, (m) => `\\${m}`)}%` : null
  return db
    .select({
      id: tickets.id,
      code: tickets.code,
      typeName: tickets.typeName,
      holderName: tickets.holderName,
      status: tickets.status,
      usedAt: tickets.usedAt,
      usedByName: users.name,
      createdAt: tickets.createdAt,
      orderId: tickets.orderId,
      orderNumber: orders.orderNumber,
      customerPhone: orders.customerPhone,
      customerEmail: orders.customerEmail,
    })
    .from(tickets)
    .innerJoin(orders, eq(orders.id, tickets.orderId))
    .leftJoin(users, eq(users.id, tickets.usedBy))
    .where(
      and(
        eq(tickets.storeId, storeId),
        eq(tickets.productId, productId),
        like ? or(ilike(tickets.code, like), ilike(tickets.holderName, like), ilike(orders.customerPhone, like), ilike(orders.customerEmail, like), ilike(orders.orderNumber, like)) : undefined,
      ),
    )
    .orderBy(asc(tickets.holderName), asc(tickets.id))
    .limit(5000)
}

/** Tickets of an order (order page, email, dashboard order detail). */
export async function orderTickets(orderId: string) {
  return db
    .select({ id: tickets.id, code: tickets.code, typeName: tickets.typeName, eventName: tickets.eventName, holderName: tickets.holderName, status: tickets.status, usedAt: tickets.usedAt, productId: tickets.productId, orderItemId: tickets.orderItemId })
    .from(tickets)
    .where(eq(tickets.orderId, orderId))
    .orderBy(asc(tickets.orderItemId), asc(tickets.seq))
}

/**
 * Tickets added by the seller (paid in cash, or free invitations): a manual order, paid at once, so the tickets
 * are issued and emailed exactly like an online sale. The sales window does not apply; seats still count.
 */
export async function addManualTickets(
  store: { id: string; currency: string },
  userId: number,
  input: { productId: string; variantId: number | null; quantity: number; kind: 'cash' | 'invite'; name: string; phone: string; email: string | null; names?: string[] },
) {
  const { normalizePhone } = await import('./orders')
  const { orderNumber, randomToken } = await import('../lib/crypto')
  const { customers, orderEvents } = await import('../db/schema')
  const [product] = await db.select().from(products).where(and(eq(products.id, input.productId), eq(products.storeId, store.id), isNotNull(products.event))).limit(1)
  if (!product) throw notFound('Événement')
  const [variant] = input.variantId ? await db.select().from(productVariants).where(and(eq(productVariants.id, input.variantId), eq(productVariants.productId, product.id))).limit(1) : []
  if (input.variantId && !variant) throw notFound('Type de billet')
  const left = placesLeft(product, variant ?? null)
  if (left != null && left < input.quantity) throw conflict(left <= 0 ? 'Complet : plus aucune place' : `Il ne reste que ${left} place${left > 1 ? 's' : ''}`, 'out_of_stock')
  const unit = input.kind === 'invite' ? 0 : Number(variant?.price ?? product.price)
  const total = Math.round(unit * input.quantity * 100) / 100
  const phone = normalizePhone(input.phone)
  const names = (input.names ?? []).map((n) => n.trim()).filter(Boolean)
  const orderId = await db.transaction(async (tx) => {
    const [customer] = await tx
      .insert(customers)
      .values({ storeId: store.id, phone, name: input.name, email: input.email, ordersCount: 1 })
      .onConflictDoUpdate({ target: [customers.storeId, customers.phone], set: { name: input.name, email: dsql`coalesce(excluded.email, ${customers.email})`, ordersCount: dsql`${customers.ordersCount} + 1`, updatedAt: new Date() } })
      .returning()
    const [o] = await tx
      .insert(orders)
      .values({
        storeId: store.id,
        orderNumber: orderNumber(),
        accessToken: randomToken(24),
        customerId: customer?.id,
        customerName: input.name,
        customerPhone: phone,
        customerEmail: input.email,
        kind: 'digital',
        subtotal: total,
        total,
        currency: store.currency,
        paymentMethod: 'manual',
        source: 'manual',
        eventId: randomToken(16),
        metadata: { ticketsAdded: input.kind, ...(names.length ? { attendees: names } : {}) },
      })
      .returning()
    if (!o) throw new Error('manual tickets: order insert failed')
    await tx.insert(orderItems).values({ orderId: o.id, productId: product.id, variantId: variant?.id ?? null, productType: 'digital', name: product.name, variantName: variant?.name ?? null, quantity: input.quantity, unitPrice: unit, unitCost: 0, total })
    await tx.insert(orderEvents).values({ orderId: o.id, type: 'created', message: input.kind === 'invite' ? 'Invitations ajoutées à la main' : 'Billets vendus en espèces, ajoutés à la main', userId })
    return o.id
  })
  const { markOrderPaid } = await import('./orders')
  await markOrderPaid(orderId, { provider: input.kind === 'invite' ? 'invitation' : 'cash', userId, note: input.kind === 'invite' ? 'Invitation (gratuite)' : 'Payé en espèces' })
  return orderId
}
