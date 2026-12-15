import { PgBoss } from 'pg-boss'
import type { Tx } from '../db/client'
import { env } from '../lib/env'
import type { AccountNotice } from '../services/account'
import type { NotificationEvent } from '@zuri/shared'
import type { NotifyData } from '../services/notifications'

/** Tâches asynchrones. Les données transportées restent minimales (des IDs), le worker relit la base. */
export interface JobPayloads {
  /** Email sent in the background, retried with backoff (provider down, quota, rate limit). */
  'mail.send': { to: string; subject: string; html: string; opts?: import('../services/notify').EmailOptions }
  /** Password reset link (token created and sent by the worker: the request answers at once). */
  'auth.password-reset': { userId: number }
  /** InitiateCheckout sent to Meta (Conversions API), outside the visitor's request. */
  'capi.checkout': { storeId: string; productId: string; eventId: string; url?: string; ip: string; userAgent: string; fbp?: string; fbc?: string; at: string }
  /** Cancelled order: its Payment Orchestrator session must no longer be payable. */
  'po.expire': { orderId: string }
  /** Hourly: summarize closed days of visits, then a slice of history. */
  'traffic.rollup': Record<string, never>
  /** Nightly: create the coming month partitions, drop months beyond the retention once summarized. */
  'traffic.maintain': Record<string, never>
  'tickets.remind': Record<string, never>
  /** Google Sheets sync of one store (one at a time per store). */
  'sheets.sync': { storeId: string }
  /** Every minute: a sync for every store with an active sheet (reads the sheet only when it changed). */
  'sheets.tick': Record<string, never>
  'order.paid': { orderId: string }
  'order.digital_email': { orderId: string }
  'order.notify-new': { orderId: string }
  'order.cod-followup': { orderId: string }
  /** Email au client : commande confirmée ou colis en route. */
  'order.customer-status': { orderId: string; status: 'confirmed' | 'shipped' }
  'leads.remind': Record<string, never>
  'payments.reconcile': Record<string, never>
  /** Payment provider webhook stored in the inbox, to process (payments/webhooks.ts). */
  'payments.webhook': { eventId: number }
  'account.notify': AccountNotice
  'notify.dispatch': { storeId: string; event: NotificationEvent; data: NotifyData }
  /** Emails d'accompagnement des nouveaux vendeurs (toutes les heures). */
  'onboarding.run': Record<string, never>
  'domains.refresh': Record<string, never>
  /** Alerte aux administrateurs de la plateforme. */
  'admin.notify': import('../services/admin-notify').AdminAlert
  /** Paiement à la livraison : achat déclaré à Meta à la confirmation ou à la livraison (réglage du vendeur). */
  'order.capi-purchase': { orderId: string; stage: 'confirmed' | 'delivered' }
  /** Parrainage : vérifie si la vente déclenche la récompense du filleul et de son parrain. */
  'referral.check': { storeId: string }
  /** Annonce : notification sur le téléphone des vendeurs ciblés. */
  'announcement.push': { id: number }
  /** Paiement en ligne toujours en attente : prospect (Lead) envoyé à Meta. */
  'order.capi-lead': { orderId: string }
  /** Panier abandonné (coordonnées sans commande) : prospect (Lead) envoyé à Meta. */
  'lead.capi': { leadId: number; ip?: string; userAgent?: string; fbp?: string; fbc?: string; url?: string }
  /** Email « Ajoutez votre premier produit » à toutes les boutiques vides (une fois par vendeur). */
  'activation.campaign': Record<string, never>
  /** Campagne « dernier jour du Black Friday » (programmée ou immédiate). at : identifiant de la programmation. */
  'campaign.lastday': { at: string }
  'campaign.wave': { at: string }
  'campaign.cardBilling': { at: string }
  /** Store site beta opening: email and push to everyone, sign-ups open for 24 hours. */
  'campaign.siteBeta': { at: string }
  /** Google Sheets announcement for cash on delivery sellers (launched by the super admin). */
  'campaign.codSheets': { at: string }
}
export type JobName = keyof JobPayloads
export const JOB_NAMES: JobName[] = ['mail.send', 'auth.password-reset', 'capi.checkout', 'po.expire', 'traffic.rollup', 'traffic.maintain', 'tickets.remind', 'sheets.sync', 'sheets.tick', 'order.paid', 'order.digital_email', 'order.notify-new', 'order.cod-followup', 'order.customer-status', 'leads.remind', 'payments.reconcile', 'payments.webhook', 'account.notify', 'notify.dispatch', 'onboarding.run', 'admin.notify', 'order.capi-purchase', 'referral.check', 'announcement.push', 'activation.campaign', 'campaign.lastday', 'campaign.wave', 'campaign.cardBilling', 'campaign.siteBeta', 'campaign.codSheets', 'order.capi-lead', 'lead.capi', 'domains.refresh']

let boss: PgBoss | null = null
let starting: Promise<PgBoss> | null = null

export async function getBoss(): Promise<PgBoss> {
  if (boss) return boss
  starting ??= (async () => {
    const b = new PgBoss({ connectionString: env.DATABASE_URL, schema: 'pgboss', max: env.PGBOSS_POOL_MAX })
    b.on('error', (err) => console.error('[pg-boss]', err))
    await b.start()
    for (const name of JOB_NAMES) await b.createQueue(name, { retryLimit: 5, retryDelay: 30, retryBackoff: true })
    boss = b
    return b
  })()
  return starting
}

/**
 * En test, on n'écrit pas dans la file : les tâches sont collectées pour assertion.
 */
export const enqueued: { name: JobName; data: unknown }[] = []

/** Test mode only: these jobs run right away so the tests can check their effect. */
const INLINE_IN_TESTS: { [N in JobName]?: (d: JobPayloads[N]) => Promise<unknown> } = {
  'mail.send': async (d) => (await import('../services/notify')).sendEmail(d.to, d.subject, d.html, d.opts ?? {}),
  'auth.password-reset': async (d) => {
    const { db } = await import('../db/client')
    const { users } = await import('../db/schema')
    const { eq } = await import('drizzle-orm')
    const [user] = await db.select().from(users).where(eq(users.id, d.userId)).limit(1)
    if (user) await (await import('../services/account')).sendPasswordReset(user)
  },
  'capi.checkout': async (d) => (await import('../services/capi-checkout')).sendCheckoutCapi(d),
  'po.expire': async (d) => (await import('../services/po')).expireOrderSession(d.orderId),
}

/**
 * pg-boss writes the job through the caller's transaction: the job exists if and only if the transaction
 * commits (a crash between "order paid" and "send the product" can no longer lose the delivery).
 */
function txExecutor(tx: Tx) {
  const client = (tx as unknown as { session: { client: { unsafe: (q: string, v?: unknown[]) => Promise<unknown[]> } } }).session.client
  return { executeSql: async (text: string, values?: unknown[]) => ({ rows: (await client.unsafe(text, (values ?? []) as never[])) as never[] }) }
}

export async function enqueue<N extends JobName>(name: N, data: JobPayloads[N], opts: { singletonKey?: string; startAfter?: number; expireInSeconds?: number; tx?: Tx } = {}) {
  if (env.NODE_ENV === 'test') {
    enqueued.push({ name, data })
    // Sends that used to happen inside the request still run in tests (not awaited, like the worker).
    const run = INLINE_IN_TESTS[name as keyof typeof INLINE_IN_TESTS] as ((d: unknown) => Promise<unknown>) | undefined
    if (run) void run(data).catch(() => undefined)
    return
  }
  const b = await getBoss()
  // singletonKey par défaut : une seule tâche « order.paid » par commande, même si on l'empile deux fois.
  const singletonKey = opts.singletonKey ?? ('orderId' in data ? `${name}:${(data as { orderId: string }).orderId}` : undefined)
  await b.send(name, data, { singletonKey, startAfter: opts.startAfter, ...(opts.expireInSeconds ? { expireInSeconds: opts.expireInSeconds } : {}), ...(opts.tx ? { db: txExecutor(opts.tx) } : {}) })
}

/** Email sent by the worker, retried with backoff: the request never waits for the mail provider. */
export const enqueueEmail = (to: string, subject: string, html: string, opts?: JobPayloads['mail.send']['opts']) => enqueue('mail.send', { to, subject, html, opts })
