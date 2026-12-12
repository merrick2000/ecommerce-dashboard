/** Google account connected for a store's Sheets sync (end of the Google consent). */
import { and, eq } from 'drizzle-orm'
import { db } from '../../db/client'
import { sheetConnections, storeMembers, users } from '../../db/schema'
import { can, loadAccess } from '../../lib/auth'
import { encrypt } from '../../lib/crypto'
import { accessToken, googleEmail } from './google'
import { forgetActiveSheets } from './sync'

/** Saves the Google access if the user may still manage this store's integrations. Keeps the sheet and columns already chosen. */
export async function finishSheetsConnect(storeId: string, userId: number, refreshToken: string): Promise<boolean> {
  const [member] = await db.select().from(storeMembers).where(and(eq(storeMembers.storeId, storeId), eq(storeMembers.userId, userId))).limit(1)
  const [user] = await db.select({ isPlatformAdmin: users.isPlatformAdmin, disabledAt: users.disabledAt }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user || user.disabledAt) return false
  const access = await loadAccess(storeId, userId, member ?? null, user.isPlatformAdmin)
  if (!access || !can(access, 'integrations.manage')) return false
  const email = await googleEmail(await accessToken(refreshToken)).catch(() => null)
  const values = { refreshTokenEnc: encrypt(refreshToken), googleEmail: email, status: 'active' as const, pauseReason: null, createdBy: userId }
  const [row] = await db
    .insert(sheetConnections)
    .values({ storeId, ...values })
    .onConflictDoUpdate({ target: sheetConnections.storeId, set: values })
    .returning({ spreadsheetId: sheetConnections.spreadsheetId })
  forgetActiveSheets()
  // Reconnection after a pause: the sync resumes where it stopped.
  if (row?.spreadsheetId) {
    const { enqueue } = await import('../../jobs/queue')
    await enqueue('sheets.sync', { storeId }, { singletonKey: `sheets.sync:${storeId}` })
  }
  return true
}
