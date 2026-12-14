/**
 * Google Sheets sync of a store's orders: connect a Google account, create or pick a sheet,
 * choose the columns, sync now, disconnect. Owner (integrations.manage) only.
 */
import { eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { guessSheetField, sheetColumns, sheetSettingsSchema, type SheetColumn } from '@zuri/shared/sheets'
import { db } from '../db/client'
import { sheetConnections, sheetRows } from '../db/schema'
import { requirePermission } from '../lib/auth'
import type { AppEnv } from '../lib/context'
import { decrypt } from '../lib/crypto'
import { env } from '../lib/env'
import { HttpError } from '../lib/errors'
import { rateLimit } from '../lib/rate-limit'
import { v } from '../lib/validate'
import { googleEnabled, sheetsConnectUrl } from './google'
import { GoogleAccessLost, GoogleApiError, accessToken, createSpreadsheet, readValues, spreadsheetInfo } from '../services/sheets/google'
import { forgetActiveSheets, pauseSheet, prepareSheet, syncSheet } from '../services/sheets/sync'

const tabSchema = z.string().trim().min(1).max(100).regex(/^[^'[\]*?/\\:]+$/, 'Nom d’onglet invalide')

async function connection(storeId: string) {
  const [conn] = await db.select().from(sheetConnections).where(eq(sheetConnections.storeId, storeId)).limit(1)
  return conn ?? null
}

/** Google errors as clear messages; a lost access pauses the sync. */
async function google<T>(storeId: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (e) {
    if (e instanceof GoogleAccessLost) {
      await pauseSheet(storeId, e.message)
      throw new HttpError(409, `Zuri n’a plus accès à votre compte Google : reconnectez-le. (Google : ${e.message})`, 'sheets_access_lost')
    }
    if (e instanceof GoogleApiError) throw new HttpError(502, `Google Sheets : ${e.message}`, 'sheets_google_error')
    throw e
  }
}

/** Header, dropdown and protections, then every order in scope rewritten (edits pending in the sheet are taken first). */
async function applyLayout(storeId: string, opts: { pullFirst: boolean; previous?: SheetColumn[] }) {
  if (opts.pullFirst) await syncSheet(storeId)
  await prepareSheet(storeId, opts.previous)
  await syncSheet(storeId, { full: true, skipPull: true })
}

export const sheetRoutes = new Hono<AppEnv>()
  .use(requirePermission('integrations.manage'))
  .get('/', async (c) => {
    const store = c.get('store')
    const conn = await connection(store.id)
    const lang = store.locale === 'en' ? 'en' : 'fr'
    return c.json({
      available: googleEnabled(),
      /** Google Picker (choose an existing sheet): needs a browser API key; without it, only "create a sheet". */
      picker: env.GOOGLE_PICKER_API_KEY && env.GOOGLE_CLIENT_ID ? { apiKey: env.GOOGLE_PICKER_API_KEY, appId: env.GOOGLE_CLIENT_ID.split('-')[0]! } : null,
      connected: Boolean(conn),
      googleEmail: conn?.googleEmail ?? null,
      status: conn?.status ?? null,
      pauseReason: conn?.pauseReason ?? null,
      spreadsheetId: conn?.spreadsheetId ?? null,
      spreadsheetName: conn?.spreadsheetName ?? null,
      spreadsheetUrl: conn?.spreadsheetId ? `https://docs.google.com/spreadsheets/d/${conn.spreadsheetId}/edit` : null,
      tab: conn?.tab ?? 'Commandes Zuri',
      settings: { codOnly: conn?.settings?.codOnly ?? true, since: conn?.settings?.since ?? null, layout: conn?.settings?.layout ?? 'zuri', statusLabels: conn?.settings?.statusLabels ?? {}, columns: sheetColumns(conn?.settings?.columns, lang, conn?.settings?.layout) },
      lastSyncAt: conn?.lastSyncAt?.toISOString() ?? null,
      lastErrors: conn?.lastErrors ?? [],
    })
  })
  /** Google consent: the dashboard sends the browser to this address. */
  .post('/connect', rateLimit({ key: 'sheets-connect', limit: 20, windowSec: 600 }), (c) => {
    if (!googleEnabled()) throw new HttpError(503, 'Connexion Google indisponible', 'google_disabled')
    return c.json({ url: sheetsConnectUrl(c, c.get('store').id, c.get('user').id) })
  })
  /** Access token for the Google Picker (choosing an existing sheet grants Zuri access to that file only). */
  .post('/picker-token', async (c) => {
    const conn = await connection(c.get('store').id)
    if (!conn) throw new HttpError(409, 'Connectez d’abord votre compte Google', 'sheets_not_connected')
    return c.json({ token: await google(conn.storeId, () => accessToken(decrypt(conn.refreshTokenEnc))) })
  })
  .post('/create', rateLimit({ key: 'sheets-create', limit: 10, windowSec: 600 }), v('json', z.object({ name: z.string().trim().min(1).max(200), tab: tabSchema.default('Commandes Zuri') })), async (c) => {
    const store = c.get('store')
    const body = c.req.valid('json')
    const conn = await connection(store.id)
    if (!conn) throw new HttpError(409, 'Connectez d’abord votre compte Google', 'sheets_not_connected')
    const sheet = await google(store.id, async () => createSpreadsheet(await accessToken(decrypt(conn.refreshTokenEnc)), body.name, body.tab))
    // A new file is laid out by Zuri (the columns matched to a seller's previous sheet no longer apply).
    const settings = conn.settings?.layout === 'sheet' ? { ...conn.settings, layout: 'zuri' as const, columns: sheetColumns(undefined, store.locale === 'en' ? 'en' : 'fr') } : conn.settings
    await db.update(sheetConnections).set({ spreadsheetId: sheet.spreadsheetId, spreadsheetName: body.name, tab: body.tab, settings, sheetModifiedAt: null, pushedAt: null, status: 'active', pauseReason: null }).where(eq(sheetConnections.storeId, store.id))
    await db.delete(sheetRows).where(eq(sheetRows.storeId, store.id))
    forgetActiveSheets()
    await google(store.id, () => applyLayout(store.id, { pullFirst: false }))
    return c.json({ ok: true, spreadsheetUrl: sheet.spreadsheetUrl })
  })
  /**
   * Sheet picked in the Google Picker. Nothing is written yet: the seller first says which tab holds the orders
   * and what each of its columns means (GET /headers, then PUT /settings starts the sync).
   */
  .post('/use', v('json', z.object({ spreadsheetId: z.string().trim().regex(/^[\w-]{20,120}$/) })), async (c) => {
    const store = c.get('store')
    const body = c.req.valid('json')
    const conn = await connection(store.id)
    if (!conn) throw new HttpError(409, 'Connectez d’abord votre compte Google', 'sheets_not_connected')
    const info = await google(store.id, async () => spreadsheetInfo(await accessToken(decrypt(conn.refreshTokenEnc)), body.spreadsheetId))
    if (conn.spreadsheetId !== body.spreadsheetId) await db.delete(sheetRows).where(eq(sheetRows.storeId, store.id))
    const tabs = info.sheets.map((x) => x.properties.title)
    await db
      .update(sheetConnections)
      .set({ spreadsheetId: body.spreadsheetId, spreadsheetName: info.properties.title, tab: tabs[0] ?? 'Commandes Zuri', sheetModifiedAt: null, pushedAt: null, status: 'setup', pauseReason: null })
      .where(eq(sheetConnections.storeId, store.id))
    forgetActiveSheets()
    return c.json({ ok: true, tabs })
  })
  /** Columns of a tab of the linked sheet, with a few values each and the Zuri field each one most likely means. */
  .get('/headers', v('query', z.object({ tab: tabSchema.optional() })), async (c) => {
    const store = c.get('store')
    const conn = await connection(store.id)
    if (!conn?.spreadsheetId) throw new HttpError(409, 'Aucun sheet relié', 'sheets_no_sheet')
    const lang = store.locale === 'en' ? 'en' : 'fr'
    const { tab } = c.req.valid('query')
    const res = await google(store.id, async () => {
      const token = await accessToken(decrypt(conn.refreshTokenEnc))
      const info = await spreadsheetInfo(token, conn.spreadsheetId!)
      const tabs = info.sheets.map((x) => x.properties.title)
      const chosen = tab && tabs.includes(tab) ? tab : conn.tab && tabs.includes(conn.tab) ? conn.tab : tabs[0]!
      const values = await readValues(token, conn.spreadsheetId!, chosen)
      return { tabs, tab: chosen, values }
    })
    const header = res.values[0] ?? []
    const rows = res.values.slice(1, 400)
    const columns = header.map((h, i) => {
      const distinct = [...new Set(rows.map((r) => (r[i] ?? '').trim()).filter(Boolean))]
      return { index: i, header: h.trim(), guess: guessSheetField(h, lang), samples: distinct.slice(0, 3), distinct: distinct.length <= 15 ? distinct : null }
    })
    return c.json({ tabs: res.tabs, tab: res.tab, rows: Math.max(0, res.values.length - 1), columns })
  })
  .put('/settings', v('json', sheetSettingsSchema.extend({ tab: tabSchema.optional() })), async (c) => {
    const store = c.get('store')
    const conn = await connection(store.id)
    if (!conn) throw new HttpError(409, 'Connectez d’abord votre compte Google', 'sheets_not_connected')
    const { tab, ...body } = c.req.valid('json')
    const lang = store.locale === 'en' ? 'en' : 'fr'
    const columns = sheetColumns(body.columns, lang, body.layout)
    const headers = columns.filter((x) => x.on).map((x) => x.header.trim().toLowerCase())
    if (new Set(headers).size !== headers.length) throw new HttpError(422, 'Deux colonnes portent le même nom : renommez l’une d’elles.', 'sheets_duplicate_header')
    const words = Object.values(body.statusLabels ?? {}).map((w) => w!.trim().toLowerCase())
    if (new Set(words).size !== words.length) throw new HttpError(422, 'Deux statuts portent le même mot : changez l’un d’eux.', 'sheets_duplicate_status')
    const starting = conn.status === 'setup' || (tab != null && tab !== conn.tab)
    if (starting) {
      // First setup of the seller's sheet (or another tab): nothing to read back yet, every order is written.
      if (!conn.spreadsheetId) throw new HttpError(409, 'Aucun sheet relié', 'sheets_no_sheet')
      await db.delete(sheetRows).where(eq(sheetRows.storeId, store.id))
      await db
        .update(sheetConnections)
        .set({ settings: { ...body, columns }, ...(tab ? { tab } : {}), status: 'active', sheetModifiedAt: null, pushedAt: null, lastErrors: [] })
        .where(eq(sheetConnections.storeId, store.id))
      forgetActiveSheets()
      await google(store.id, () => applyLayout(store.id, { pullFirst: false }))
      return c.json({ ok: true })
    }
    const previous = sheetColumns(conn.settings?.columns, lang, conn.settings?.layout)
    // Edits still pending in the sheet are read with the old columns, before anything moves.
    if (conn.spreadsheetId && conn.status === 'active') await google(store.id, () => syncSheet(store.id))
    await db.update(sheetConnections).set({ settings: { ...body, columns } }).where(eq(sheetConnections.storeId, store.id))
    if (conn.spreadsheetId && conn.status === 'active') await google(store.id, () => applyLayout(store.id, { pullFirst: false, previous }))
    return c.json({ ok: true })
  })
  .post('/sync', rateLimit({ key: 'sheets-sync', limit: 20, windowSec: 600 }), v('json', z.object({ full: z.boolean().default(false) })), async (c) => {
    const store = c.get('store')
    const { full } = c.req.valid('json')
    const conn = await connection(store.id)
    if (!conn?.spreadsheetId) throw new HttpError(409, 'Aucun sheet relié', 'sheets_no_sheet')
    if (conn.status !== 'active') throw new HttpError(409, 'Synchro en pause : reconnectez votre compte Google', 'sheets_paused')
    const r = await google(store.id, async () => {
      // Full: pending edits of the sheet first, then layout, format and dropdown set again, every order rewritten.
      if (full) {
        await syncSheet(store.id)
        await prepareSheet(store.id)
        return syncSheet(store.id, { full: true, skipPull: true })
      }
      return syncSheet(store.id)
    })
    return c.json({ ok: true, result: r })
  })
  .delete('/', async (c) => {
    const store = c.get('store')
    const conn = await connection(store.id)
    if (conn) {
      // Access given back to Google too (the sheet itself stays in the seller's Drive).
      await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(decrypt(conn.refreshTokenEnc))}`, { method: 'POST', signal: AbortSignal.timeout(8000) }).catch(() => undefined)
      await db.delete(sheetRows).where(eq(sheetRows.storeId, store.id))
      await db.delete(sheetConnections).where(eq(sheetConnections.storeId, store.id))
      forgetActiveSheets()
    }
    return c.json({ ok: true })
  })
