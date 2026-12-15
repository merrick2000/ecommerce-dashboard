/**
 * Small Google Sheets / Drive client for the order sync (plain fetch, no SDK).
 * Access: scope drive.file, only the spreadsheets Zuri created or the seller picked.
 */
import { env } from '../../lib/env'

export const SHEETS_SCOPE = 'https://www.googleapis.com/auth/drive.file'

/**
 * The sync cannot go on and pauses. `access`: Google refused the stored access (revoked, password changed, app removed),
 * the seller reconnects Google. `trashed` / `missing`: the account is fine but the file is in the trash, deleted or no longer
 * shared, the seller restores it, creates a new sheet or picks another one.
 */
export type SheetPause = 'access' | 'trashed' | 'missing'
export class GoogleAccessLost extends Error {
  constructor(
    message: string,
    readonly kind: SheetPause = 'access',
  ) {
    super(message)
  }
}

export class GoogleApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

const tokens = new Map<string, { token: string; until: number }>()

/** Short-lived access token from the stored refresh token (cached until 1 minute before expiry). */
export async function accessToken(refreshToken: string): Promise<string> {
  const cached = tokens.get(refreshToken)
  if (cached && cached.until > Date.now()) return cached.token
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID ?? '', client_secret: env.GOOGLE_CLIENT_SECRET ?? '', refresh_token: refreshToken, grant_type: 'refresh_token' }),
    signal: AbortSignal.timeout(10_000),
  })
  const json = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string; error_description?: string }
  if (!res.ok || !json.access_token) {
    if (json.error === 'invalid_grant' || json.error === 'unauthorized_client') throw new GoogleAccessLost(json.error_description || 'Accès Google retiré')
    throw new GoogleApiError(json.error_description || json.error || `Google ${res.status}`, res.status)
  }
  tokens.set(refreshToken, { token: json.access_token, until: Date.now() + Math.max((json.expires_in ?? 3600) - 60, 60) * 1000 })
  return json.access_token
}

async function call<T>(token: string, url: string, init: { method?: string; body?: unknown; /** Request about an existing file: a refusal means the file is gone or no longer shared. */ onFile?: boolean } = {}): Promise<T> {
  const res = await fetch(url, {
    method: init.method ?? (init.body === undefined ? 'GET' : 'POST'),
    headers: { authorization: `Bearer ${token}`, ...(init.body === undefined ? {} : { 'content-type': 'application/json' }) },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(20_000),
  })
  const json = (await res.json().catch(() => ({}))) as T & { error?: { message?: string; status?: string; details?: { reason?: string }[]; errors?: { reason?: string }[] } }
  if (!res.ok) {
    const reasons = [...(json.error?.details ?? []), ...(json.error?.errors ?? [])].map((d) => d.reason ?? '')
    const msg = json.error?.message ?? ''
    // API not turned on in the Google Cloud project: a setup problem, not a lost access (the sync must not pause).
    if (reasons.some((r) => /SERVICE_DISABLED|accessNotConfigured/i.test(r)) || /has not been used in project|is disabled/i.test(msg)) {
      const api = /drive/i.test(msg) ? 'Google Drive API' : 'Google Sheets API'
      throw new GoogleApiError(`${api} n’est pas activée dans le projet Google Cloud de Zuri (${msg})`, res.status)
    }
    // The file was deleted or is no longer shared with Zuri: same as a lost access for the seller.
    if (res.status === 401) throw new GoogleAccessLost(json.error?.message ?? 'Accès Google refusé')
    if (reasons.some((r) => /insufficientPermissions|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(r))) throw new GoogleAccessLost(msg || 'Autorisation Google insuffisante')
    if (init.onFile === false) throw new GoogleApiError(msg || `Google ${res.status}`, res.status)
    if (res.status === 404) throw new GoogleAccessLost('Le fichier Google Sheets est introuvable (supprimé ou plus partagé avec Zuri)', 'missing')
    if (res.status === 403 && /insufficient|permission/i.test(json.error?.message ?? '')) throw new GoogleAccessLost(json.error?.message ?? 'Accès refusé au fichier', 'missing')
    throw new GoogleApiError(json.error?.message ?? `Google ${res.status}`, res.status)
  }
  return json
}

const SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets'
/** A1 notation of a tab name (quotes doubled). */
export const tabRange = (tab: string, range = '') => `'${tab.replace(/'/g, "''")}'${range ? `!${range}` : ''}`

/** New spreadsheet created through Drive (the way the drive.file permission is meant to create files), first tab renamed. */
export async function createSpreadsheet(token: string, title: string, tab: string) {
  const file = await call<{ id: string }>(token, 'https://www.googleapis.com/drive/v3/files?fields=id', { body: { name: title, mimeType: 'application/vnd.google-apps.spreadsheet' }, onFile: false })
  const info = await spreadsheetInfo(token, file.id)
  const first = info.sheets[0]?.properties.sheetId ?? 0
  await call(token, `${SHEETS}/${encodeURIComponent(file.id)}:batchUpdate`, {
    body: { requests: [{ updateSheetProperties: { properties: { sheetId: first, title: tab, gridProperties: { frozenRowCount: 1 } }, fields: 'title,gridProperties.frozenRowCount' } }] },
  })
  return { spreadsheetId: file.id, spreadsheetUrl: info.spreadsheetUrl, sheets: [{ properties: { sheetId: first, title: tab } }] }
}

export async function spreadsheetInfo(token: string, id: string) {
  return call<{ properties: { title: string }; spreadsheetUrl: string; sheets: { properties: { sheetId: number; title: string } }[] }>(token, `${SHEETS}/${encodeURIComponent(id)}?fields=properties.title,spreadsheetUrl,sheets.properties(sheetId,title)`)
}

export async function addTab(token: string, id: string, tab: string): Promise<number> {
  const r = await call<{ replies: { addSheet: { properties: { sheetId: number } } }[] }>(token, `${SHEETS}/${encodeURIComponent(id)}:batchUpdate`, {
    body: { requests: [{ addSheet: { properties: { title: tab, gridProperties: { frozenRowCount: 1 } } } }] },
  })
  return r.replies[0]!.addSheet.properties.sheetId
}

/** A cell as Google stores it: text, number (amounts, dates as serial numbers) or a checkbox. */
export type Cell = string | number | boolean
/** Text of a cell, for comparisons and parsing. */
export const cellText = (v: Cell | null | undefined) => (v == null ? '' : String(v))

/** Cells as shown in the sheet (formatted text). */
export async function readValues(token: string, id: string, tab: string): Promise<string[][]> {
  const r = await call<{ values?: unknown[][] }>(token, `${SHEETS}/${encodeURIComponent(id)}/values/${encodeURIComponent(tabRange(tab))}?valueRenderOption=FORMATTED_VALUE&majorDimension=ROWS`)
  return (r.values ?? []).map((row) => row.map((v) => (v == null ? '' : String(v))))
}

/**
 * Cells as stored (numbers and dates unformatted, checkboxes as true/false): a formatted amount such as
 * « 1 500 FCFA » would otherwise read as a change, and cells written back keep their type.
 */
export async function readCells(token: string, id: string, tab: string): Promise<Cell[][]> {
  const r = await call<{ values?: unknown[][] }>(token, `${SHEETS}/${encodeURIComponent(id)}/values/${encodeURIComponent(tabRange(tab))}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER&majorDimension=ROWS`)
  return (r.values ?? []).map((row) => row.map((v) => (v == null ? '' : typeof v === 'number' || typeof v === 'boolean' ? v : String(v))))
}

export async function writeRanges(token: string, id: string, data: { range: string; values: Cell[][] }[]) {
  if (!data.length) return
  // Chunks: Google accepts large batches, but a smaller one fails less on slow links.
  for (let i = 0; i < data.length; i += 500) {
    await call(token, `${SHEETS}/${encodeURIComponent(id)}/values:batchUpdate`, { body: { valueInputOption: 'RAW', data: data.slice(i, i + 500) } })
  }
}

/**
 * Rows added under the last filled row (in the empty rows already there, so they keep the dropdown and a plain
 * format, instead of rows inserted that copy the header). Returns the rows written (1-based, inclusive).
 */
export async function appendRows(token: string, id: string, tab: string, rows: Cell[][]): Promise<{ start: number; end: number }[]> {
  const out: { start: number; end: number }[] = []
  for (let i = 0; i < rows.length; i += 1000) {
    const r = await call<{ updates?: { updatedRange?: string } }>(token, `${SHEETS}/${encodeURIComponent(id)}/values/${encodeURIComponent(tabRange(tab, 'A1'))}:append?valueInputOption=RAW&insertDataOption=OVERWRITE`, { body: { values: rows.slice(i, i + 1000) } })
    const m = /![A-Z]+(\d+)(?::[A-Z]+(\d+))?$/.exec(r.updates?.updatedRange ?? '')
    if (m) out.push({ start: Number(m[1]), end: Number(m[2] ?? m[1]) })
  }
  return out
}

export async function batchUpdate(token: string, id: string, requests: unknown[]) {
  // Chunks: one request per order row (links, currencies) can make thousands.
  for (let i = 0; i < requests.length; i += 500) {
    await call(token, `${SHEETS}/${encodeURIComponent(id)}:batchUpdate`, { body: { requests: requests.slice(i, i + 500) } })
  }
}

/** Size of each tab and its conditional colour rules (Zuri replaces its own). */
export async function sheetDetails(token: string, id: string) {
  return call<{ sheets: { properties: { sheetId: number; title: string; gridProperties?: { rowCount?: number; columnCount?: number } }; conditionalFormats?: { ranges?: unknown[]; booleanRule?: { condition?: { type?: string; values?: { userEnteredValue?: string }[] } } }[] }[] }>(
    token,
    `${SHEETS}/${encodeURIComponent(id)}?fields=sheets(properties(sheetId,title,gridProperties(rowCount,columnCount)),conditionalFormats)`,
  )
}

/** Drive modification time: the sheet is read only when it changed since the last sync. Also who changed it last. */
export async function modifiedTime(token: string, id: string): Promise<{ modifiedTime: string; trashed: boolean; name: string; lastModifyingUser?: { displayName?: string; emailAddress?: string } }> {
  return call(token, `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=modifiedTime,trashed,name,lastModifyingUser(displayName,emailAddress)`)
}

export interface SheetShare {
  id: string
  email: string | null
  name: string | null
  role: string
  type: string
}

/** People the file is shared with (drive.file covers the files Zuri created or the seller picked). */
export async function listShares(token: string, id: string): Promise<SheetShare[]> {
  const r = await call<{ permissions?: { id: string; emailAddress?: string; displayName?: string; role: string; type: string }[] }>(
    token,
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}/permissions?fields=permissions(id,emailAddress,displayName,role,type)&supportsAllDrives=true`,
  )
  return (r.permissions ?? []).map((p) => ({ id: p.id, email: p.emailAddress ?? null, name: p.displayName ?? null, role: p.role, type: p.type }))
}

/** Shares the file with someone (Google emails them the link with the message). */
export async function addShare(token: string, id: string, email: string, role: 'writer' | 'reader', message?: string) {
  const q = new URLSearchParams({ sendNotificationEmail: 'true', supportsAllDrives: 'true', fields: 'id' })
  if (message) q.set('emailMessage', message)
  return call<{ id: string }>(token, `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}/permissions?${q}`, { body: { type: 'user', role, emailAddress: email }, onFile: false })
}

export async function removeShare(token: string, id: string, permissionId: string) {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}/permissions/${encodeURIComponent(permissionId)}?supportsAllDrives=true`, {
    method: 'DELETE',
    headers: { authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok && res.status !== 404) {
    const j = (await res.json().catch(() => ({}))) as { error?: { message?: string } }
    throw new GoogleApiError(j.error?.message ?? `Google ${res.status}`, res.status)
  }
}

/** Email of the Google account behind the token (shown in the dashboard). */
export async function googleEmail(token: string): Promise<string | null> {
  const r = await call<{ email?: string }>(token, 'https://openidconnect.googleapis.com/v1/userinfo').catch(() => ({ email: undefined }))
  return r.email ?? null
}

/** Column letter of a 0-based index (0 → A, 26 → AA). */
export function colLetter(i: number): string {
  let s = ''
  let n = i + 1
  while (n > 0) {
    const m = (n - 1) % 26
    s = String.fromCharCode(65 + m) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}
