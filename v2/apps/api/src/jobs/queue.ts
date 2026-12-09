import { PgBoss } from 'pg-boss'
import { env } from '../lib/env'
import type { AccountNotice } from '../services/account'
import type { NotificationEvent } from '@zuri/shared'
import type { NotifyData } from '../services/notifications'

/** Tâches asynchrones. Les données transportées restent minimales (des IDs), le worker relit la base. */
export interface JobPayloads {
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
}
export type JobName = keyof JobPayloads
export const JOB_NAMES: JobName[] = ['order.paid', 'order.digital_email', 'order.notify-new', 'order.cod-followup', 'order.customer-status', 'leads.remind', 'payments.reconcile', 'payments.webhook', 'account.notify', 'notify.dispatch', 'onboarding.run', 'admin.notify', 'order.capi-purchase', 'referral.check', 'announcement.push', 'activation.campaign', 'campaign.lastday', 'campaign.wave', 'campaign.cardBilling', 'campaign.siteBeta', 'order.capi-lead', 'lead.capi', 'domains.refresh']

let boss: PgBoss | null = null
let starting: Promise<PgBoss> | null = null

export async function getBoss(): Promise<PgBoss> {
  if (boss) return boss
  starting ??= (async () => {
    const b = new PgBoss({ connectionString: env.DATABASE_URL, schema: 'pgboss' })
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

export async function enqueue<N extends JobName>(name: N, data: JobPayloads[N], opts: { singletonKey?: string; startAfter?: number; expireInSeconds?: number } = {}) {
  if (env.NODE_ENV === 'test') {
    enqueued.push({ name, data })
    return
  }
  const b = await getBoss()
  // singletonKey par défaut : une seule tâche « order.paid » par commande, même si on l'empile deux fois.
  const singletonKey = opts.singletonKey ?? ('orderId' in data ? `${name}:${(data as { orderId: string }).orderId}` : undefined)
  await b.send(name, data, { singletonKey, startAfter: opts.startAfter, ...(opts.expireInSeconds ? { expireInSeconds: opts.expireInSeconds } : {}) })
}
