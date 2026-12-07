/**
 * Payment provider webhooks, built for volume:
 * 1. the route stores the event (inbox) and answers at once, whatever the provider's speed;
 * 2. a worker job processes it: signature, reading, then a check with the provider's API (a webhook is never trusted);
 * 3. the same delivery twice (same body) is processed once; an event left pending is processed again when it comes back;
 * 4. the 5-minute reconciliation picks up any event a job missed, and cleans the inbox.
 */
import { createHash } from 'node:crypto'
import type { PaymentProvider } from '@zuri/shared'
import { and, asc, eq, inArray, isNull, lt, or, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { orders, paymentAccounts, paymentTransactions, paymentWebhookEvents, type WebhookEventStatus } from '../db/schema'
import { enqueue } from '../jobs/queue'
import { refreshBillingByRef } from '../services/billing'
import { loadAccounts, mapLimit, refreshOrderPayment, syncSettledPayment } from './service'
import type { HeaderGetter, WebhookEvent } from './types'

/** Larger bodies are not payment notifications. */
const MAX_BODY = 256 * 1024
/** Attempts before an event is left aside (each one already retried by the job queue). */
export const MAX_EVENT_ATTEMPTS = 8
/** Refund or dispute not visible yet at the provider: checked again during that long. */
const PENDING_TTL_MS = 48 * 3600_000
/** Processed events are kept that long for support, then deleted. */
const RETENTION_MS = 30 * 86400_000
const DRAIN_CONCURRENCY = 8
const SKIPPED_HEADERS = new Set(['cookie', 'authorization', 'proxy-authorization'])

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')

/**
 * Webhook route: stores the delivery and queues its processing. Returns the event id, or null when there is
 * nothing to do (unknown URL token, oversized body, delivery already processed).
 */
export async function ingestWebhook(provider: PaymentProvider, webhookToken: string, raw: string, headers: Record<string, string>): Promise<number | null> {
  if (raw.length > MAX_BODY) return null
  const [account] = await db
    .select({ id: paymentAccounts.id })
    .from(paymentAccounts)
    .where(and(eq(paymentAccounts.provider, provider), eq(paymentAccounts.webhookToken, webhookToken)))
    .limit(1)
  if (!account) return null
  const kept: Record<string, string> = {}
  for (const [k, v] of Object.entries(headers).slice(0, 60)) if (!SKIPPED_HEADERS.has(k.toLowerCase())) kept[k.toLowerCase()] = String(v).slice(0, 2000)
  const [row] = await db
    .insert(paymentWebhookEvents)
    .values({ accountId: account.id, provider, dedupeKey: sha256(raw), raw, headers: kept })
    .onConflictDoUpdate({
      target: [paymentWebhookEvents.accountId, paymentWebhookEvents.dedupeKey],
      set: { status: 'received', receivedAt: new Date() },
      // Already processed or ignored: the repeat is dropped. Still pending or failed: processed again.
      setWhere: inArray(paymentWebhookEvents.status, ['pending', 'failed']),
    })
    .returning({ id: paymentWebhookEvents.id })
  if (!row) return null
  // If the queue is down, the reconciliation drains the inbox anyway.
  await enqueue('payments.webhook', { eventId: row.id }, { singletonKey: `payments.webhook:${row.id}` }).catch((e) => console.warn('[webhook] enqueue', e instanceof Error ? e.message : e))
  return row.id
}

function readPayload(raw: string, headers: Record<string, string>): unknown {
  const type = headers['content-type'] ?? ''
  try {
    if (type.includes('application/json') || /^\s*[[{]/.test(raw)) return JSON.parse(raw)
    return Object.fromEntries(new URLSearchParams(raw).entries())
  } catch {
    return null
  }
}

type Result = { status: Exclude<WebhookEventStatus, 'received' | 'processing'>; outcome: string; kind?: WebhookEvent['kind'] }

async function handle(event: typeof paymentWebhookEvents.$inferSelect): Promise<Result> {
  const [account] = await db.select({ storeId: paymentAccounts.storeId }).from(paymentAccounts).where(eq(paymentAccounts.id, event.accountId)).limit(1)
  const client = account ? (await loadAccounts(account.storeId, false)).find((a) => a.id === event.accountId)?.client : undefined
  if (!account || !client) return { status: 'ignored', outcome: 'account without usable keys' }
  const header: HeaderGetter = (n) => event.headers[n.toLowerCase()]
  const payload = readPayload(event.raw, event.headers)
  if (payload == null) return { status: 'ignored', outcome: 'unreadable body' }
  if (client.verifyWebhook && !(await client.verifyWebhook(event.raw, header, payload))) {
    console.warn(`[webhook ${event.provider}] signature invalide, ignoré`)
    return { status: 'ignored', outcome: 'invalid signature' }
  }
  const ref = client.webhookRef(payload)
  const parsed: WebhookEvent | null = client.parseWebhook ? await client.parseWebhook(payload, header) : ref ? { kind: 'payment', ref } : null
  if (!parsed) return { status: 'ignored', outcome: 'no payment reference' }
  const { kind } = parsed

  const [tx] = await db
    .select({ id: paymentTransactions.id, orderId: paymentTransactions.orderId, status: paymentTransactions.status })
    .from(paymentTransactions)
    .innerJoin(orders, eq(orders.id, paymentTransactions.orderId))
    .where(and(eq(paymentTransactions.provider, event.provider), eq(paymentTransactions.providerRef, parsed.ref), eq(orders.storeId, account.storeId)))
    .limit(1)
  if (!tx) {
    // Paiement d'abonnement (encaissé sur le compte de la plateforme) ?
    await refreshBillingByRef(event.provider as PaymentProvider, parsed.ref)
    return { status: 'processed', outcome: 'no order payment: billing checked', kind }
  }
  await db.update(paymentTransactions).set({ webhookPayload: payload as object }).where(eq(paymentTransactions.id, tx.id))

  if (kind === 'payment') {
    if (['paid', 'refunded', 'disputed'].includes(tx.status)) return { status: 'processed', outcome: `payment already ${tx.status}`, kind }
    const state = await refreshOrderPayment(tx.orderId)
    // Still pending: the reconciliation follows the payment; a new delivery of this event is processed again.
    return { status: state === 'pending' ? 'pending' : 'processed', outcome: `order ${state}`, kind }
  }
  const r = await syncSettledPayment(tx.id)
  return { status: r === 'unchanged' ? 'pending' : 'processed', outcome: `${kind}: ${r}`, kind }
}

/** Processes one inbox event. Returns its final status (failed: the job queue retries it). */
export async function processWebhookEvent(id: number): Promise<WebhookEventStatus | null> {
  const [event] = await db
    .update(paymentWebhookEvents)
    .set({ status: 'processing', attempts: dsql`${paymentWebhookEvents.attempts} + 1`, processedAt: new Date() })
    .where(and(eq(paymentWebhookEvents.id, id), inArray(paymentWebhookEvents.status, ['received', 'pending', 'failed'])))
    .returning()
  if (!event) return null
  let result: Result
  try {
    result = await handle(event)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error(`[webhook ${event.provider}] event ${id}`, msg)
    result = { status: 'failed', outcome: `error: ${msg}` }
  }
  await db
    .update(paymentWebhookEvents)
    .set({ status: result.status, outcome: result.outcome.slice(0, 255), processedAt: new Date(), ...(result.kind ? { kind: result.kind } : {}) })
    .where(eq(paymentWebhookEvents.id, id))
  return result.status
}

/**
 * Safety net, run by the reconciliation: events no job processed (queue down, crash), failed ones not yet at the
 * attempts limit, refunds and disputes still pending. Also expires old pending events and deletes old ones.
 */
export async function drainWebhookEvents(deadline = Date.now() + 60_000) {
  const now = Date.now()
  await db
    .update(paymentWebhookEvents)
    .set({ status: 'ignored', outcome: 'expired: still pending after 48 h' })
    .where(and(eq(paymentWebhookEvents.status, 'pending'), lt(paymentWebhookEvents.receivedAt, new Date(now - PENDING_TTL_MS))))
  await db.delete(paymentWebhookEvents).where(
    and(
      lt(paymentWebhookEvents.receivedAt, new Date(now - RETENTION_MS)),
      or(inArray(paymentWebhookEvents.status, ['processed', 'ignored']), and(eq(paymentWebhookEvents.status, 'failed'), dsql`${paymentWebhookEvents.attempts} >= ${MAX_EVENT_ATTEMPTS}`)),
    ),
  )
  const minuteAgo = new Date(now - 60_000)
  const rows = await db
    .select({ id: paymentWebhookEvents.id })
    .from(paymentWebhookEvents)
    .where(
      or(
        and(eq(paymentWebhookEvents.status, 'received'), lt(paymentWebhookEvents.receivedAt, minuteAgo)),
        and(eq(paymentWebhookEvents.status, 'failed'), dsql`${paymentWebhookEvents.attempts} < ${MAX_EVENT_ATTEMPTS}`, lt(paymentWebhookEvents.processedAt, minuteAgo)),
        // Pending payments are followed by the reconciliation itself; only refunds and disputes are checked again.
        and(eq(paymentWebhookEvents.status, 'pending'), inArray(paymentWebhookEvents.kind, ['refund', 'dispute']), lt(paymentWebhookEvents.processedAt, new Date(now - 4 * 60_000))),
        // Claimed by a worker that never finished (crash, deploy).
        and(eq(paymentWebhookEvents.status, 'processing'), or(isNull(paymentWebhookEvents.processedAt), lt(paymentWebhookEvents.processedAt, new Date(now - 10 * 60_000)))),
      ),
    )
    .orderBy(asc(paymentWebhookEvents.receivedAt))
    .limit(1000)
  // A stale "processing" event is released before being processed again.
  const ids = rows.map((r) => r.id)
  if (ids.length) await db.update(paymentWebhookEvents).set({ status: 'failed' }).where(and(inArray(paymentWebhookEvents.id, ids), eq(paymentWebhookEvents.status, 'processing')))
  const done = await mapLimit(ids, DRAIN_CONCURRENCY, processWebhookEvent, deadline)
  return done.filter(Boolean).length
}
