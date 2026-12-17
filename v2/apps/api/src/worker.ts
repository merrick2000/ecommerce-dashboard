/**
 * Process séparé : exécute les tâches de fond (emails, Telegram, CAPI, relances).
 * Une seule planification cron, même avec plusieurs instances (pg-boss verrouille).
 */
import { getBoss, type JobPayloads } from './jobs/queue'
import { handleAccountNotify, handleCapiPurchase, handleLeadCapi, handleLeadsNotifySellers, handleLeadsRemind, handleCustomerStatus, handleOrderCapiLead, handleOrderNotifyNew, handleCodFollowup, handleOrderPaid, handleDigitalEmail } from './jobs/handlers'
import { reconcilePendingPayments } from './payments/service'
import { dispatchNotification } from './services/notifications'
import { runOnboarding } from './services/onboarding'
import { runBillingRecovery } from './services/billing-recovery'
import { sendFirstProductCampaign } from './services/activation'
import { notifyPlatformAdmins } from './services/admin-notify'
import { checkReferralReward } from './services/referrals'
import { pushAnnouncement } from './services/announcements'

const boss = await getBoss()

// Background sends: retried by pg-boss (5 times, growing delay) when the provider fails.
await boss.work<JobPayloads['mail.send']>('mail.send', { batchSize: 5 }, async (jobs) => {
  const { sendEmail } = await import('./services/notify')
  for (const job of jobs) await sendEmail(job.data.to, job.data.subject, job.data.html, job.data.opts ?? {})
})
await boss.work<JobPayloads['auth.password-reset']>('auth.password-reset', async ([job]) => {
  if (!job) return
  const { db } = await import('./db/client')
  const { users } = await import('./db/schema')
  const { eq } = await import('drizzle-orm')
  const [user] = await db.select().from(users).where(eq(users.id, job.data.userId)).limit(1)
  if (user) await (await import('./services/account')).sendPasswordReset(user)
})
await boss.work<JobPayloads['capi.checkout']>('capi.checkout', { batchSize: 10 }, async (jobs) => {
  const { sendCheckoutCapi } = await import('./services/capi-checkout')
  await Promise.all(jobs.map((j) => sendCheckoutCapi(j.data)))
})
await boss.work<JobPayloads['po.expire']>('po.expire', async ([job]) => job && (await import('./services/po')).expireOrderSession(job.data.orderId))
await boss.work('traffic.rollup', async () => (await import('./services/traffic-rollup')).runTrafficRollup())
await boss.work('tickets.remind', async () => (await import('./jobs/handlers')).handleTicketReminders())
await boss.work<JobPayloads['sheets.sync']>('sheets.sync', { batchSize: 1, localConcurrency: 4 }, async ([job]) => {
  if (job) await (await import('./services/sheets/sync')).syncSheet(job.data.storeId, { wait: false })
})
await boss.work('sheets.tick', async () => {
  const [{ db }, { sheetConnections }, { eq }, { enqueue }] = await Promise.all([import('./db/client'), import('./db/schema'), import('drizzle-orm'), import('./jobs/queue')])
  const rows = await db.select({ id: sheetConnections.storeId }).from(sheetConnections).where(eq(sheetConnections.status, 'active'))
  const { autoSyncAllowed } = await import('./services/sheets/sync')
  // Automatic sync: Pro and Business plans (the others sync when the seller asks).
  for (const r of rows) if (await autoSyncAllowed(r.id)) await enqueue('sheets.sync', { storeId: r.id }, { singletonKey: `sheets.sync:${r.id}` })
  // Every 5 minutes, a sheet paused because its file went to the trash or stopped being shared: back in use, the sync resumes.
  if (new Date().getMinutes() % 5 === 0) {
    const { and, isNotNull } = await import('drizzle-orm')
    const { checkPaused } = await import('./services/sheets/sync')
    const paused = await db.select({ id: sheetConnections.storeId, reason: sheetConnections.pauseReason }).from(sheetConnections).where(and(eq(sheetConnections.status, 'paused'), isNotNull(sheetConnections.spreadsheetId)))
    for (const p of paused) if (/corbeille|trash|introuvable|partag|shared|fichier/i.test(p.reason ?? '')) await checkPaused(p.id).catch(() => undefined)
  }
})
await boss.work('traffic.maintain', async () => (await import('./services/traffic-retention')).maintainTraffic())

await boss.work<JobPayloads['order.paid']>('order.paid', async ([job]) => job && handleOrderPaid(job.data))
await boss.work<JobPayloads['order.digital_email']>('order.digital_email', async ([job]) => job && handleDigitalEmail(job.data))
await boss.work<JobPayloads['order.notify-new']>('order.notify-new', async ([job]) => job && handleOrderNotifyNew(job.data))
await boss.work<JobPayloads['order.cod-followup']>('order.cod-followup', async ([job]) => job && handleCodFollowup(job.data))
await boss.work<JobPayloads['order.customer-status']>('order.customer-status', async ([job]) => job && handleCustomerStatus(job.data))
await boss.work<JobPayloads['account.notify']>('account.notify', async ([job]) => job && handleAccountNotify(job.data))
await boss.work<JobPayloads['notify.dispatch']>('notify.dispatch', async ([job]) => job && dispatchNotification(job.data))
await boss.work('leads.remind', async () => {
  await handleLeadsRemind()
  await handleLeadsNotifySellers()
})

await boss.work('payments.reconcile', async () => {
  const r = await reconcilePendingPayments()
  if (r.paid || r.unfinished || r.webhooks) console.log(`[paiements] ${r.checked} vérifié(s), ${r.paid} payé(s), ${r.unfinished} reporté(s), ${r.webhooks} webhook(s) rattrapé(s)`)
})
// Webhooks: several at a time, a failure is retried by the queue (backoff), then by the reconciliation.
await boss.work<JobPayloads['payments.webhook']>('payments.webhook', { batchSize: 10 }, async (jobs) => {
  const { processWebhookEvent } = await import('./payments/webhooks')
  const states = await Promise.all(jobs.map((j) => processWebhookEvent(j.data.eventId)))
  if (states.includes('failed')) throw new Error('webhook processing failed, retrying')
})
await boss.work<JobPayloads['order.capi-purchase']>('order.capi-purchase', async ([job]) => job && handleCapiPurchase(job.data))
await boss.work<JobPayloads['announcement.push']>('announcement.push', async ([job]) => job && pushAnnouncement(job.data.id))
await boss.work<JobPayloads['referral.check']>('referral.check', async ([job]) => job && checkReferralReward(job.data.storeId))
await boss.work<JobPayloads['admin.notify']>('admin.notify', async ([job]) => job && notifyPlatformAdmins(job.data))
await boss.work<JobPayloads['order.capi-lead']>('order.capi-lead', async ([job]) => job && handleOrderCapiLead(job.data))
await boss.work<JobPayloads['lead.capi']>('lead.capi', async ([job]) => job && handleLeadCapi(job.data))
await boss.work('activation.campaign', async () => {
  const n = await sendFirstProductCampaign()
  console.log(`[démarrage] ${n} email(s) « premier produit » envoyé(s)`)
})
await boss.work<JobPayloads['campaign.lastday']>('campaign.lastday', async ([job]) => {
  if (!job) return
  const { runLastDayCampaign } = await import('./services/campaigns')
  const r = await runLastDayCampaign(job.data.at)
  console.log(`[campagne] dernier jour : ${r.sent} email(s) envoyé(s)${r.skipped ? ` (${r.skipped})` : ''}`)
})
await boss.work<JobPayloads['campaign.wave']>('campaign.wave', async ([job]) => {
  if (!job) return
  const { runWaveCampaign } = await import('./services/wave-notice')
  const r = await runWaveCampaign(job.data.at)
  console.log(`[campagne] Wave Sénégal : ${r.sent} email(s) envoyé(s)${r.skipped ? ` (${r.skipped})` : ''}`)
})
await boss.work<JobPayloads['campaign.codSheets']>('campaign.codSheets', async ([job]) => {
  if (!job) return
  const { runCodSheetsCampaign } = await import('./services/cod-sheets-campaign')
  const r = await runCodSheetsCampaign(job.data.at)
  console.log(`[campagne] Google Sheets COD : ${r.sent} email(s) envoyé(s), ${r.withOffer} avec l'offre${r.skipped ? ` (${r.skipped})` : ''}`)
})
await boss.work<JobPayloads['campaign.cardBilling']>('campaign.cardBilling', async ([job]) => {
  if (!job) return
  const { runCardBillingCampaign } = await import('./services/card-billing-notice')
  const r = await runCardBillingCampaign(job.data.at)
  console.log(`[campagne] carte : ${r.sent} email(s) envoyé(s)${r.skipped ? ` (${r.skipped})` : ''}`)
})
await boss.work<JobPayloads['campaign.siteBeta']>('campaign.siteBeta', async ([job]) => {
  if (!job) return
  const { runSiteBetaCampaign } = await import('./services/site-beta-campaign')
  const r = await runSiteBetaCampaign(job.data.at)
  console.log(`[campagne] bêta site : ${r.sent} email(s) envoyé(s)${r.skipped ? ` (${r.skipped})` : ''}`)
})
await boss.work('onboarding.run', async () => {
  const n = await runOnboarding()
  if (n) console.log(`[onboarding] ${n} email(s) envoyé(s)`)
  const tr = await (await import('./services/trial')).runTrialNotices()
  if (tr) console.log(`[essai] ${tr} email(s) de fin d’essai Pro`)
  const b = await runBillingRecovery()
  if (b) console.log(`[abonnements] ${b} relance(s) de paiement abandonné`)
  // Email log kept 180 days.
  await (await import('./services/mail-log')).pruneDeliveries().catch((e) => console.warn('[mail] journal', (e as Error).message))
})

await boss.work('domains.refresh', async () => {
  const { refreshPendingDomains, syncDomainRoutes } = await import('./services/custom-domains')
  const r = await syncDomainRoutes().catch((e) => (console.warn('[domaines] routes', (e as Error).message), 0))
  if (r) console.log(`[domaines] ${r} route(s) de domaine recréée(s)`)
  const n = await refreshPendingDomains()
  if (n) console.log(`[domaines] ${n} domaine(s) personnalisé(s) actif(s)`)
})
await boss.schedule('leads.remind', '*/5 * * * *')
await boss.schedule('domains.refresh', '*/5 * * * *')
await boss.schedule('payments.reconcile', '*/5 * * * *')
// Toutes les heures (envoi seulement en journée, heure d'Afrique), jamais deux fois le même email.
await boss.schedule('onboarding.run', '10 * * * *')
// Visits: closed days summarized every hour; partitions created ahead and old months dropped at night (UTC).
await boss.schedule('traffic.rollup', '25 * * * *')
// Events: reminder email to ticket holders about a day before (each order once).
await boss.schedule('tickets.remind', '40 * * * *')
// Google Sheets: changes made in the sheet come back within about a minute.
await boss.schedule('sheets.tick', '* * * * *')
await boss.schedule('traffic.maintain', '20 3 * * *')
// Partitions of the coming months also checked at start (a missed night must not send visits to the default one).
void import('./services/traffic-retention').then((m) => m.ensureTrafficPartitions()).catch((e) => console.warn('[traffic]', (e as Error).message))

console.log('👷 Worker démarré')

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, async () => {
    await boss.stop({ graceful: true, timeout: 20_000 })
    process.exit(0)
  })
}
