/**
 * Meta Conversions API paused per store when Meta refuses the access token (invalid, expired, revoked):
 * no more calls (they would all fail), one alert to the seller, and the pause ends as soon as a working token
 * is saved or a send succeeds again (test button).
 */
import { and, eq, isNotNull, isNull } from 'drizzle-orm'
import { db } from '../db/client'
import { checkoutSettings, storeMembers, stores, users } from '../db/schema'

export async function capiPaused(storeId: string): Promise<boolean> {
  const [row] = await db.select({ at: checkoutSettings.capiPausedAt }).from(checkoutSettings).where(eq(checkoutSettings.storeId, storeId)).limit(1)
  return Boolean(row?.at)
}

export async function pauseCapi(storeId: string, reason: string) {
  const [paused] = await db
    .update(checkoutSettings)
    .set({ capiPausedAt: new Date(), capiPauseReason: reason.slice(0, 300) })
    .where(and(eq(checkoutSettings.storeId, storeId), isNull(checkoutSettings.capiPausedAt)))
    .returning({ storeId: checkoutSettings.storeId })
  if (!paused) return
  console.warn(`[capi] boutique ${storeId} : jeton Meta refusé, envoi en pause (${reason})`)
  await alertSeller(storeId, reason).catch((err) => console.warn('[capi] alert', err))
}

export async function resumeCapi(storeId: string) {
  await db.update(checkoutSettings).set({ capiPausedAt: null, capiPauseReason: null }).where(and(eq(checkoutSettings.storeId, storeId), isNotNull(checkoutSettings.capiPausedAt)))
}

async function alertSeller(storeId: string, reason: string) {
  const [row] = await db
    .select({ name: stores.name, email: users.email })
    .from(stores)
    .innerJoin(storeMembers, and(eq(storeMembers.storeId, stores.id), eq(storeMembers.role, 'owner')))
    .innerJoin(users, eq(users.id, storeMembers.userId))
    .where(eq(stores.id, storeId))
    .limit(1)
  if (!row?.email) return
  const { sendEmail } = await import('./notify')
  const { env } = await import('../lib/env')
  const link = `${env.APP_URL.replace(/\/$/, '')}/stores/${storeId}/marketing?tab=pixels`
  const e = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  await sendEmail(
    row.email,
    `${row.name} : votre jeton Meta ne fonctionne plus`,
    `<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;font-size:15px;line-height:1.6;color:#111827;max-width:520px">
<p>Bonjour,</p>
<p>Meta refuse le jeton de l’API Conversions enregistré pour <strong>${e(row.name)}</strong>. Vos ventes et prospects ne lui sont donc plus envoyés côté serveur, et nous avons mis cet envoi en pause.</p>
<p style="color:#6b7280;font-size:13px">Réponse de Meta : ${e(reason)}</p>
<p><strong>Pour reprendre</strong> : dans le Gestionnaire d’événements Meta, ouvrez votre pixel, Paramètres, « Générer un jeton d’accès », puis collez-le dans Zuri, Paramètres, Suivi. L’envoi reprend tout seul.</p>
<p><a href="${e(link)}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:700">Recoller mon jeton</a></p>
<p style="color:#6b7280;font-size:13px">Vos commandes ne sont pas touchées : seul le suivi Meta côté serveur est en pause.</p>
</div>`,
  )
}
