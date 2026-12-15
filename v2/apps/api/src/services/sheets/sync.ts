/**
 * Two-way sync of a store's orders with its Google Sheet.
 *
 * One run (job sheets.sync, one at a time per store):
 *  1. the sheet is read when Google says it changed (or when rows must be written);
 *  2. sheet → Zuri: each editable cell that differs from the last value exchanged (sheet_rows) is applied
 *     through the same code as the dashboard (status machine, stock, payment on delivery, emails);
 *  3. Zuri → sheet: orders changed since the last run are written on their row, found by order number
 *     (closers may sort, filter or insert rows), new ones are added at the bottom.
 * Both sides changed the same cell: the sheet is read first, so the most recent sheet edit wins.
 */
import { and, asc, desc, eq, gt, gte, inArray, isNull, or, sql as dsql } from 'drizzle-orm'
import { SHEET_EDITABLE, SHEET_STATUS_LABEL, parseSheetStatus, sheetColumns, sheetStatusText, statusPath, type SheetColumn, type SheetField } from '@zuri/shared/sheets'
import { db } from '../../db/client'
import { orderEvents, orderItems, orders, sheetConnections, sheetRows, storeMembers, stores, users } from '../../db/schema'
import { decrypt } from '../../lib/crypto'
import { env } from '../../lib/env'
import { normalizePhone, transitionFulfillment } from '../orders'
import { GoogleAccessLost, accessToken, type SheetPause, appendRows, batchUpdate, cellText, colLetter, modifiedTime, readCells, sheetDetails, spreadsheetInfo, tabRange, writeRanges, type Cell } from './google'
import { STYLE_VERSION, columnFormats, rowRequests, sheetDate, styleRequests } from './style'

type Conn = typeof sheetConnections.$inferSelect
type Store = typeof stores.$inferSelect
type OrderRow = typeof orders.$inferSelect
type FulfillmentStatus = (typeof orders.$inferSelect)['fulfillmentStatus']
type Words = Partial<Record<FulfillmentStatus, string>> | undefined

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

const PAY_METHOD: Record<string, { fr: string; en: string }> = {
  cod: { fr: 'À la livraison', en: 'Cash on delivery' },
  mobile_money: { fr: 'Mobile Money', en: 'Mobile Money' },
  external: { fr: 'Lien externe', en: 'External link' },
  manual: { fr: 'Paiement manuel', en: 'Manual payment' },
}
const PAY_STATUS: Record<string, { fr: string; en: string }> = {
  pending: { fr: 'En attente', en: 'Pending' },
  paid: { fr: 'Payée', en: 'Paid' },
  failed: { fr: 'Échouée', en: 'Failed' },
  refunded: { fr: 'Remboursée', en: 'Refunded' },
}

function formatDate(d: Date, lang: 'fr' | 'en', timeZone: string) {
  const o: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone }
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-FR', o).format(d)
  } catch {
    return new Intl.DateTimeFormat('fr-FR', { ...o, timeZone: 'UTC' }).format(d)
  }
}

/**
 * Cell values of orders, for every field (only the columns shown are written). `typed`: amounts, counts and
 * dates written as numbers (the sheet has Zuri's formats); otherwise as text, for a seller's sheet left as is.
 */
async function rowValues(store: Store, list: OrderRow[], errors: Map<string, string>, words: Words, opts: { typed: boolean; productNames?: Record<string, string> }): Promise<Map<string, Record<SheetField, Cell>>> {
  const out = new Map<string, Record<SheetField, Cell>>()
  const { typed } = opts
  const named = (id: string | null, name: string) => (id && opts.productNames?.[id]?.trim()) || name
  if (!list.length) return out
  const ids = list.map((o) => o.id)
  const lang = store.locale === 'en' ? 'en' : 'fr'
  const [items, notes, people, lastEvents] = await Promise.all([
    db.select({ orderId: orderItems.orderId, productId: orderItems.productId, name: orderItems.name, variantName: orderItems.variantName, quantity: orderItems.quantity }).from(orderItems).where(inArray(orderItems.orderId, ids)).orderBy(asc(orderItems.id)),
    db
      .selectDistinctOn([orderEvents.orderId], { orderId: orderEvents.orderId, message: orderEvents.message })
      .from(orderEvents)
      .where(and(inArray(orderEvents.orderId, ids), eq(orderEvents.type, 'note')))
      .orderBy(orderEvents.orderId, desc(orderEvents.id)),
    (async () => {
      const uids = [...new Set(list.map((o) => o.assignedTo).filter((x): x is number => x != null))]
      return uids.length ? db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(inArray(users.id, uids)) : []
    })(),
    // Last thing that happened to each order (status, note, edit...), for the « Updated » column.
    db.select({ orderId: orderEvents.orderId, at: dsql<Date>`max(${orderEvents.createdAt})`.mapWith(orderEvents.createdAt) }).from(orderEvents).where(inArray(orderEvents.orderId, ids)).groupBy(orderEvents.orderId),
  ])
  const app = env.APP_URL.replace(/\/$/, '')
  const lastAt = new Map(lastEvents.map((e) => [e.orderId, e.at]))
  for (const o of list) {
    const lines = items.filter((i) => i.orderId === o.id)
    const who = people.find((u) => u.id === o.assignedTo)
    out.set(o.id, {
      orderNumber: o.orderNumber,
      createdAt: typed ? sheetDate(o.createdAt, store.timezone) : formatDate(o.createdAt, lang, store.timezone),
      updatedAt: (() => {
        const ev = lastAt.get(o.id)
        const at = ev && ev > o.updatedAt ? ev : o.updatedAt
        return typed ? sheetDate(at, store.timezone) : formatDate(at, lang, store.timezone)
      })(),
      status: sheetStatusText(o.fulfillmentStatus, lang, words),
      callAttempts: typed ? o.callAttempts : String(o.callAttempts),
      note: notes.find((n) => n.orderId === o.id)?.message ?? '',
      customerName: o.customerName ?? '',
      customerPhone: o.customerPhone ?? '',
      city: o.city ?? '',
      address: o.address ?? '',
      products: lines.map((l) => `${named(l.productId, l.name)}${l.variantName ? ` (${l.variantName})` : ''}${l.quantity > 1 ? ` x${l.quantity}` : ''}`).join(', '),
      productId: [...new Set(lines.map((l) => l.productId).filter(Boolean))].join(', '),
      quantity: typed ? lines.reduce((s, l) => s + l.quantity, 0) : String(lines.reduce((s, l) => s + l.quantity, 0)),
      total: typed ? Number(o.total) : String(Number(o.total)),
      currency: o.currency,
      paymentMethod: PAY_METHOD[o.paymentMethod]?.[lang] ?? o.paymentMethod,
      paymentStatus: PAY_STATUS[o.paymentStatus]?.[lang] ?? o.paymentStatus,
      customerNote: o.customerNote ?? '',
      courier: o.courier ?? '',
      trackingNumber: o.trackingNumber ?? '',
      deliveryCost: o.deliveryCost != null ? (typed ? Number(o.deliveryCost) : String(Number(o.deliveryCost))) : '',
      assignedTo: who ? (who.name ?? who.email) : '',
      source: o.utmSource ?? o.source,
      utmCampaign: o.utmCampaign ?? '',
      link: `${app}/stores/${store.id}/orders/${o.id}`,
      sync: errors.get(o.id) ?? (lang === 'en' ? 'OK' : 'OK'),
    })
  }
  return out
}

/** Orders sent to the sheet: cash on delivery only (or all), placed from the chosen date. */
function orderScope(conn: Conn) {
  const s = conn.settings
  const since = s?.since ? new Date(`${s.since}T00:00:00Z`) : conn.createdAt
  return and(eq(orders.storeId, conn.storeId), isNull(orders.archivedAt), gte(orders.createdAt, since), ...(s?.codOnly === false ? [] : [eq(orders.paymentMethod, 'cod')]))
}

interface SheetMap {
  header: string[]
  /** field → column index */
  col: Map<SheetField, number>
  /** order number → 1-based row number */
  rowOf: Map<string, number>
  rows: string[][]
}

function mapSheet(values: string[][], columns: SheetColumn[]): SheetMap {
  const header = values[0] ?? []
  const col = new Map<SheetField, number>()
  const folded = header.map(fold)
  for (const c of columns) {
    if (!c.on) continue
    const i = folded.indexOf(fold(c.header))
    if (i >= 0) col.set(c.key, i)
  }
  const rowOf = new Map<string, number>()
  const numCol = col.get('orderNumber')
  if (numCol != null) {
    values.forEach((row, i) => {
      if (i === 0) return
      const n = (row[numCol] ?? '').trim().toUpperCase()
      if (n && !rowOf.has(n)) rowOf.set(n, i + 1)
    })
  }
  return { header, col, rowOf, rows: values }
}

/** Shown columns missing from the header row are added at its end (seller added a field, header renamed...). */
function completeHeader(map: SheetMap, columns: SheetColumn[]): { range: string; values: string[][] } | null {
  const missing = columns.filter((c) => c.on && !map.col.has(c.key))
  if (!missing.length) return null
  let next = Math.max(map.header.length, ...[...map.col.values()].map((i) => i + 1))
  for (const c of missing) {
    map.col.set(c.key, next)
    map.header[next] = c.header
    next++
  }
  const header = Array.from({ length: next }, (_, i) => map.header[i] ?? '')
  return { range: `A1:${colLetter(next - 1)}1`, values: [header] }
}

const num = (s: string) => {
  const n = Number(s.replace(/\s| | /g, '').replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

/** Applies the cells changed in the sheet to one order. Returns an error message for the sync column, or null. */
async function applyChanges(store: Store, order: OrderRow, changes: Partial<Record<SheetField, string>>, lang: 'fr' | 'en', words?: Words, by?: string | null, reached?: { status: FulfillmentStatus | null }): Promise<string | null> {
  const problems: string[] = []
  const patch: Partial<typeof orders.$inferInsert> = {}
  const edited: Record<string, unknown> = {}
  const text = (k: 'customerName' | 'city' | 'address' | 'courier' | 'trackingNumber', max: number, required = false) => {
    if (changes[k] === undefined) return
    const v = changes[k]!.trim().slice(0, max)
    if (!v && required) return
    patch[k] = v || null
    edited[k] = v || null
  }
  text('customerName', 120, true)
  text('city', 120)
  text('address', 500)
  text('courier', 80)
  text('trackingNumber', 80)
  if (changes.customerPhone !== undefined && changes.customerPhone.trim()) {
    patch.customerPhone = normalizePhone(changes.customerPhone.trim()).slice(0, 30)
    edited.customerPhone = patch.customerPhone
  }
  if (changes.deliveryCost !== undefined) {
    const v = changes.deliveryCost.trim() ? num(changes.deliveryCost) : null
    if (changes.deliveryCost.trim() && (v == null || v < 0)) problems.push(lang === 'en' ? `Invalid delivery cost « ${changes.deliveryCost} »` : `Coût de livraison invalide « ${changes.deliveryCost} »`)
    else {
      patch.deliveryCost = v
      edited.deliveryCost = v
    }
  }
  if (changes.callAttempts !== undefined) {
    const v = num(changes.callAttempts)
    if (v == null || v < 0 || v > 999 || !Number.isInteger(v)) problems.push(lang === 'en' ? `Invalid number of calls « ${changes.callAttempts} »` : `Nombre d’appels invalide « ${changes.callAttempts} »`)
    else patch.callAttempts = v
  }
  if (Object.keys(patch).length) {
    await db.update(orders).set(patch).where(eq(orders.id, order.id))
    if (Object.keys(edited).length) await db.insert(orderEvents).values({ orderId: order.id, type: 'edited', message: lang === 'en' ? 'Changed in Google Sheets' : 'Modifié dans Google Sheets', data: { ...edited, source: 'sheets', ...(by ? { by } : {}) } })
  }
  if (changes.note !== undefined && changes.note.trim()) {
    await db.insert(orderEvents).values({ orderId: order.id, type: 'note', message: changes.note.trim().slice(0, 2000), data: { source: 'sheets', ...(by ? { by } : {}) } })
  }
  if (changes.status !== undefined && changes.status.trim()) {
    const to = parseSheetStatus(changes.status, words)
    if (!to) problems.push(lang === 'en' ? `Unknown status « ${changes.status} »` : `Statut inconnu « ${changes.status} »`)
    else {
      const [fresh] = await db.select({ s: orders.fulfillmentStatus }).from(orders).where(eq(orders.id, order.id))
      const from = fresh?.s ?? order.fulfillmentStatus
      const path = statusPath(from, to)
      if (!path) problems.push(lang === 'en' ? `Cannot go from « ${sheetStatusText(from, 'en', words)} » to « ${sheetStatusText(to, 'en', words)} »` : `Passage « ${sheetStatusText(from, 'fr', words)} » → « ${sheetStatusText(to, 'fr', words)} » impossible`)
      else {
        let cur = from
        for (const step of path) {
          await transitionFulfillment(store, order.id, step, { userId: null, note: `Google Sheets : ${SHEET_STATUS_LABEL[cur][lang]} → ${SHEET_STATUS_LABEL[step][lang]}` })
          cur = step
        }
        if (path.length && reached) reached.status = to
      }
    }
  }
  return problems.length ? problems.join(' ; ') : null
}

export interface SyncResult {
  read: boolean
  applied: number
  written: number
  appended: number
  errors: number
}

/** One sync run for a store. `full`: rewrite every order in scope (after a settings change or on demand); `skipPull`: write only. */
export async function syncSheet(storeId: string, opts: { full?: boolean; skipPull?: boolean; wait?: boolean } = {}): Promise<SyncResult | null> {
  // One run at a time per store, across the API and the worker (no row added twice). Background runs skip
  // when another one is busy (the next minute catches up); the dashboard waits for its turn.
  return db.transaction(async (tx) => {
    const key = `sheets:${storeId}`
    if (opts.wait === false) {
      const rows = (await tx.execute(dsql`select pg_try_advisory_xact_lock(hashtext(${key})) as ok`)) as unknown as { ok: boolean }[]
      if (!rows[0]?.ok) return null
    } else await tx.execute(dsql`select pg_advisory_xact_lock(hashtext(${key}))`)
    return runSync(storeId, opts)
  })
}

async function runSync(storeId: string, opts: { full?: boolean; skipPull?: boolean }): Promise<SyncResult | null> {
  const [conn] = await db.select().from(sheetConnections).where(eq(sheetConnections.storeId, storeId)).limit(1)
  if (!conn || conn.status !== 'active' || !conn.spreadsheetId) return null
  const [store] = await db.select().from(stores).where(eq(stores.id, storeId)).limit(1)
  if (!store) return null
  const lang = store.locale === 'en' ? 'en' : 'fr'
  const columns = sheetColumns(conn.settings?.columns, lang, conn.settings?.layout)
  const startedAt = new Date()
  const result: SyncResult = { read: false, applied: 0, written: 0, appended: 0, errors: 0 }
  // Zuri's look (and numbers as numbers): on Zuri's layout, or on the seller's sheet when asked.
  const typed = (conn.settings?.layout ?? 'zuri') === 'zuri' || conn.settings?.styled === true
  // A newer look than the one applied: applied once, with every row rewritten in the new formats.
  const restyle = typed && conn.settings?.styleVersion !== STYLE_VERSION
  if (restyle) opts = { ...opts, full: true }
  try {
    const token = await accessToken(decrypt(conn.refreshTokenEnc))
    const meta = await modifiedTime(token, conn.spreadsheetId)
    if (meta.trashed) throw new GoogleAccessLost(lang === 'en' ? 'The Google Sheets file is in the trash' : 'Le fichier Google Sheets est dans la corbeille', 'trashed')

    // Orders changed in Zuri since the last run (or all of them for a full rewrite).
    const scope = orderScope(conn)
    const since = conn.pushedAt
    const changed = await db
      .select()
      .from(orders)
      .where(
        and(
          scope,
          opts.full || !since
            ? undefined
            : or(gt(orders.updatedAt, since), inArray(orders.id, db.select({ id: orderEvents.orderId }).from(orderEvents).where(gt(orderEvents.createdAt, since))), dsql`not exists (select 1 from ${sheetRows} where ${sheetRows.storeId} = ${storeId} and ${sheetRows.orderId} = ${orders.id})`),
        ),
      )
      .orderBy(asc(orders.createdAt))
      .limit(5000)
    const sheetChanged = meta.modifiedTime !== conn.sheetModifiedAt
    if (!sheetChanged && !changed.length) {
      await db.update(sheetConnections).set({ lastSyncAt: startedAt }).where(eq(sheetConnections.storeId, storeId))
      return result
    }

    result.read = true
    const values = await readCells(token, conn.spreadsheetId, conn.tab)
    const map = mapSheet(values.map((r) => r.map(cellText)), columns)
    const writes: { range: string; values: Cell[][] }[] = []
    const header = completeHeader(map, columns)
    if (header) writes.push({ range: tabRange(conn.tab, header.range), values: header.values })

    // ── Sheet → Zuri ──
    const errors = new Map<string, string>()
    /** Orders whose status changed in the sheet, by the status reached (the team is told, as for the dashboard). */
    const moved = new Map<FulfillmentStatus, OrderRow[]>()
    const editor = meta.lastModifyingUser?.displayName || meta.lastModifyingUser?.emailAddress || null
    const touched = new Set<string>()
    // skipPull: right after the columns were rearranged, rows are not aligned with the new header yet.
    if (sheetChanged && !opts.skipPull && map.rowOf.size) {
      const numbers = [...map.rowOf.keys()]
      const known = new Map<string, OrderRow>()
      for (let i = 0; i < numbers.length; i += 1000) {
        for (const o of await db.select().from(orders).where(and(eq(orders.storeId, storeId), inArray(orders.orderNumber, numbers.slice(i, i + 1000))))) known.set(o.orderNumber.toUpperCase(), o)
      }
      const ids = [...known.values()].map((o) => o.id)
      const snaps = new Map<string, Record<string, string>>()
      for (let i = 0; i < ids.length; i += 1000) {
        for (const r of await db.select({ orderId: sheetRows.orderId, values: sheetRows.values }).from(sheetRows).where(and(eq(sheetRows.storeId, storeId), inArray(sheetRows.orderId, ids.slice(i, i + 1000))))) snaps.set(r.orderId, r.values)
      }
      const editable = columns.filter((c) => c.on && c.editable && SHEET_EDITABLE.includes(c.key) && map.col.has(c.key))
      for (const [n, rowNum] of map.rowOf) {
        const order = known.get(n)
        const snap = order ? snaps.get(order.id) : undefined
        // A row Zuri never wrote (reconnection, copied row): nothing to compare with, Zuri's values are written.
        if (!order || !snap) continue
        const row = map.rows[rowNum - 1] ?? []
        const changes: Partial<Record<SheetField, string>> = {}
        for (const c of editable) {
          const cell = (row[map.col.get(c.key)!] ?? '').trim()
          if (cell !== (snap[c.key] ?? '').trim()) changes[c.key] = cell
        }
        if (!Object.keys(changes).length) continue
        try {
          const reached = { status: null as FulfillmentStatus | null }
          const problem = await applyChanges(store, order, changes, lang, conn.settings?.statusLabels, editor, reached)
          if (problem) errors.set(order.id, problem)
          if (reached.status) (moved.get(reached.status) ?? moved.set(reached.status, []).get(reached.status)!).push(order)
          result.applied++
        } catch (e) {
          errors.set(order.id, e instanceof Error ? e.message : String(e))
        }
        touched.add(order.id)
      }
    }

    // ── Zuri → sheet ──
    const ids = new Set([...changed.map((o) => o.id), ...touched])
    const fresh = ids.size ? await db.select().from(orders).where(and(scope, inArray(orders.id, [...ids]))).orderBy(asc(orders.createdAt)) : []
    // Orders changed in the sheet but out of scope (filter changed): their row is still refreshed.
    const outOfScope = [...touched].filter((id) => !fresh.some((o) => o.id === id))
    if (outOfScope.length) fresh.push(...(await db.select().from(orders).where(inArray(orders.id, outOfScope))))
    const cells = await rowValues(store, fresh, errors, conn.settings?.statusLabels, { typed, productNames: conn.settings?.productNames })
    const shown = columns.filter((c) => c.on && map.col.has(c.key))
    const width = Math.max(...[...map.col.values()]) + 1
    const toAppend: Cell[][] = []
    const appendedOrders: OrderRow[] = []
    /** Rows written, for the WhatsApp link and the currency of each. */
    const placed: { row: number; phone: string; currency: string }[] = []
    const snapshots: { orderId: string; values: Record<string, string>; error: string | null }[] = []
    for (const o of fresh) {
      const v = cells.get(o.id)!
      const at = map.rowOf.get(o.orderNumber.toUpperCase())
      // The row as stored (the closers' own cells keep their type: dates, numbers, checkboxes).
      const existing = at ? (values[at - 1] ?? []) : []
      const line: Cell[] = Array.from({ length: width }, (_, i) => existing[i] ?? '')
      for (const c of shown) line[map.col.get(c.key)!] = v[c.key]
      if (at) {
        writes.push({ range: tabRange(conn.tab, `A${at}:${colLetter(width - 1)}${at}`), values: [line] })
        placed.push({ row: at, phone: o.customerPhone ?? '', currency: o.currency })
      } else {
        toAppend.push(line)
        appendedOrders.push(o)
      }
      snapshots.push({ orderId: o.id, values: Object.fromEntries(shown.map((c) => [c.key, cellText(v[c.key])])), error: errors.get(o.id) ?? null })
    }
    // Sheet emptied (or new tab): the header row comes first.
    if (!map.rows.length && !header) writes.unshift({ range: tabRange(conn.tab, `A1:${colLetter(width - 1)}1`), values: [Array.from({ length: width }, (_, i) => map.header[i] ?? '')] })
    await writeRanges(token, conn.spreadsheetId, writes)
    const added = await appendRows(token, conn.spreadsheetId, conn.tab, toAppend)
    let k = 0
    for (const { start, end } of added) for (let row = start; row <= end && k < appendedOrders.length; row++, k++) placed.push({ row, phone: appendedOrders[k]!.customerPhone ?? '', currency: appendedOrders[k]!.currency })
    // New rows: plain format and the status dropdown (Google may have grown the grid for them), then Zuri's look:
    // the whole tab when it is new, the formats of the rows written, WhatsApp links and each order's currency.
    if (added.length || (typed && (placed.length || restyle))) {
      const details = await sheetDetails(token, conn.spreadsheetId)
      const tabInfo = details.sheets.find((x) => x.properties.title === conn.tab)
      if (tabInfo) {
        const sheetId = tabInfo.properties.sheetId
        const requests: unknown[] = added.length ? rowFormat(sheetId, added, map.col.get('status') ?? -1, lang, conn.settings?.statusLabels, !typed) : []
        if (typed) {
          if (restyle) {
            requests.push(
              ...styleRequests({ sheetId, pos: map.col, width, rowCount: tabInfo.properties.gridProperties?.rowCount ?? 1000, lang, words: conn.settings?.statusLabels, currency: store.currency, rules: tabInfo.conditionalFormats ?? [], ownSheet: conn.settings?.layout === 'sheet' }),
            )
          } else for (const r of added) requests.push(...columnFormats(sheetId, map.col, r.start - 1, r.end, store.currency, lang))
          requests.push(...rowRequests(sheetId, map.col, placed, store.currency))
        }
        await batchUpdate(token, conn.spreadsheetId, requests)
      }
    }
    result.written = writes.length
    result.appended = toAppend.length
    result.errors = errors.size

    for (let i = 0; i < snapshots.length; i += 500) {
      const chunk = snapshots.slice(i, i + 500)
      await db
        .insert(sheetRows)
        .values(chunk.map((s) => ({ storeId, orderId: s.orderId, values: s.values, error: s.error, syncedAt: new Date() })))
        .onConflictDoUpdate({ target: [sheetRows.storeId, sheetRows.orderId], set: { values: dsql`excluded.values`, error: dsql`excluded.error`, syncedAt: dsql`excluded.synced_at` } })
    }
    await tellTeam(store, moved, errors, editor, lang)
    if (result.applied || result.written || result.appended || result.errors || restyle) {
      console.log(
        `[sheets] ${store.name} : ${result.applied} ligne(s) changée(s) dans le fichier appliquée(s), ${result.written} ligne(s) réécrite(s), ${result.appended} commande(s) ajoutée(s)${result.errors ? `, ${result.errors} refusée(s)` : ''}${restyle ? ', mise en forme Zuri appliquée' : ''}${editor && result.applied ? ` (fichier modifié par ${editor})` : ''}`,
      )
    }
    const recent = [...errors].map(([orderId, message]) => {
      const o = fresh.find((x) => x.id === orderId)
      return { row: o ? (map.rowOf.get(o.orderNumber.toUpperCase()) ?? null) : null, order: o?.orderNumber ?? null, message, at: startedAt.toISOString() }
    })
    await db
      .update(sheetConnections)
      .set({
        // Before our own writes: the next run reads the sheet once more and finds nothing new (never misses a closer's edit).
        sheetModifiedAt: meta.modifiedTime,
        pushedAt: startedAt,
        lastSyncAt: new Date(),
        // The look is applied once per version (settings may be empty for a sheet created and never adjusted).
        ...(restyle ? { settings: { ...(conn.settings ?? ({ columns: [], codOnly: true, since: null, layout: 'zuri', styled: false } as const)), styleVersion: STYLE_VERSION } } : {}),
        ...(recent.length ? { lastErrors: [...recent, ...(conn.lastErrors ?? [])].slice(0, 20) } : {}),
        spreadsheetName: meta.name,
      })
      .where(eq(sheetConnections.storeId, storeId))
    return result
  } catch (e) {
    if (e instanceof GoogleAccessLost) {
      await pauseSheet(storeId, e.message, e.kind)
      return null
    }
    // A whole run failed (Google refused a request, network): said in the logs and in the dashboard, not silently.
    const message = e instanceof Error ? e.message : String(e)
    console.error(`[sheets] ${store.name} : synchro impossible : ${message}`)
    await db
      .update(sheetConnections)
      .set({ lastErrors: [{ row: null, order: null, message: `${lang === 'en' ? 'Sync failed' : 'Synchro impossible'} : ${message.slice(0, 300)}`, at: startedAt.toISOString() }, ...(conn.lastErrors ?? [])].slice(0, 20) })
      .where(eq(sheetConnections.storeId, storeId))
      .catch(() => undefined)
    throw e
  }
}

const NOTIFIED: FulfillmentStatus[] = ['confirmed', 'shipped', 'delivered', 'returned', 'cancelled']

/**
 * The team hears of the statuses changed in the sheet (like a change made in the dashboard), and the people
 * managing the integration hear of the changes that could not be applied. Never blocks the sync.
 */
async function tellTeam(store: Store, moved: Map<FulfillmentStatus, OrderRow[]>, errors: Map<string, string>, editor: string | null, lang: 'fr' | 'en') {
  try {
    const { notify } = await import('../notifications')
    const by = editor ? ` · ${editor}` : ''
    for (const status of NOTIFIED) {
      const list = moved.get(status)
      if (!list?.length) continue
      const fr = SHEET_STATUS_LABEL[status].fr
      const en = SHEET_STATUS_LABEL[status].en
      const one = list.length === 1 ? list[0]! : null
      const productIds = (await db.selectDistinct({ id: orderItems.productId }).from(orderItems).where(inArray(orderItems.orderId, list.map((o) => o.id)))).map((r) => r.id).filter((x): x is string => !!x)
      await notify(store.id, 'order.status', {
        title: one ? `${fr} : ${one.orderNumber}` : `${list.length} commandes : ${fr}`,
        body: one ? `Google Sheets${by} · ${one.customerName ?? 'client'}` : `Passées en « ${fr} » dans Google Sheets${by}`,
        en: { title: one ? `${en}: ${one.orderNumber}` : `${list.length} orders: ${en}`, body: one ? `Google Sheets${by} · ${one.customerName ?? 'customer'}` : `Set to “${en}” in Google Sheets${by}` },
        path: one ? `/stores/${store.id}/orders/${one.id}` : `/stores/${store.id}/orders`,
        productIds,
        tag: one ? `order-${one.id}` : undefined,
      })
    }
    if (errors.size) {
      const first = [...errors.values()][0]!
      await notify(store.id, 'sheets.issue', {
        title: errors.size === 1 ? 'Google Sheets : une modification refusée' : `Google Sheets : ${errors.size} modifications refusées`,
        body: `${first}${errors.size > 1 ? '…' : ''} La colonne « Synchro » du fichier indique la raison sur chaque ligne.`,
        en: {
          title: errors.size === 1 ? 'Google Sheets: one change refused' : `Google Sheets: ${errors.size} changes refused`,
          body: `${first}${errors.size > 1 ? '…' : ''} The “Sync” column of the sheet gives the reason on each row.`,
        },
        path: `/stores/${store.id}/api?tab=integrations`,
        tag: `sheets-${store.id}`,
      })
    }
    void lang
  } catch (e) {
    console.warn('[sheets] notification', e instanceof Error ? e.message : e)
  }
}

const statusRule = (lang: 'fr' | 'en', words?: Words) => ({ condition: { type: 'ONE_OF_LIST', values: (Object.keys(SHEET_STATUS_LABEL) as (keyof typeof SHEET_STATUS_LABEL)[]).map((k) => ({ userEnteredValue: sheetStatusText(k, lang, words) })) }, showCustomUi: true, strict: false })

/** Order rows: normal text (not the header's bold and colour) and the status dropdown. */
function rowFormat(sheetId: number, rows: { start: number; end: number }[], statusCol: number, lang: 'fr' | 'en', words?: Words, keepFormat = false): unknown[] {
  return rows.flatMap(({ start, end }) => {
    const range = { sheetId, startRowIndex: start - 1, endRowIndex: end }
    return [
      // The seller's own sheet keeps its formatting.
      ...(keepFormat ? [] : [{ repeatCell: { range, cell: { userEnteredFormat: {} }, fields: 'userEnteredFormat(textFormat,backgroundColor)' } }]),
      ...(statusCol >= 0 ? [{ setDataValidation: { range: { ...range, startColumnIndex: statusCol, endColumnIndex: statusCol + 1 }, rule: statusRule(lang, words) } }] : []),
    ]
  })
}

/** Header row, status dropdown and warning on the columns the sheet must not change. Run after connecting or saving the columns. */
export async function prepareSheet(storeId: string, previous?: SheetColumn[]) {
  const [conn] = await db.select().from(sheetConnections).where(eq(sheetConnections.storeId, storeId)).limit(1)
  if (!conn?.spreadsheetId) return
  const [store] = await db.select().from(stores).where(eq(stores.id, storeId)).limit(1)
  const lang = store?.locale === 'en' ? 'en' : 'fr'
  const layout = conn.settings?.layout ?? 'zuri'
  const words = conn.settings?.statusLabels
  const columns = sheetColumns(conn.settings?.columns, lang, layout)
  const token = await accessToken(decrypt(conn.refreshTokenEnc))
  const info = await spreadsheetInfo(token, conn.spreadsheetId)
  let sheet = info.sheets.find((s) => s.properties.title === conn.tab)
  if (!sheet) {
    const { addTab } = await import('./google')
    const sheetId = await addTab(token, conn.spreadsheetId, conn.tab)
    sheet = { properties: { sheetId, title: conn.tab } }
  }
  // Cells as stored: the closers' own columns move with their type (dates, numbers, checkboxes).
  const values = await readCells(token, conn.spreadsheetId, conn.tab)
  const texts = values.map((r) => r.map(cellText))
  const shown = columns.filter((c) => c.on)
  const typed = layout === 'zuri' || conn.settings?.styled === true
  const sheetId = sheet.properties.sheetId
  /** Column of each shown field once laid out. */
  const pos = new Map<SheetField, number>()
  const requests: unknown[] = [{ updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: 1 } }, fields: 'gridProperties.frozenRowCount' } }]
  let rows = values.length
  if (layout === 'sheet') {
    // The seller's sheet: nothing moves, the matched columns stay where they are, missing fields go at the end.
    const map = mapSheet(texts, columns)
    const header = completeHeader(map, columns)
    if (header) await writeRanges(token, conn.spreadsheetId, [{ range: tabRange(conn.tab, header.range), values: header.values }])
    for (const [k, i] of map.col) pos.set(k, i)
  } else {
    // Columns laid out again: Zuri's shown columns first, in the chosen order, then the closers' own columns,
    // moved with their content. Cells are moved by header, so nothing typed in the sheet is lost.
    const old = mapSheet(texts, previous ?? columns)
    const zuriIdx = new Set(old.col.values())
    const own = old.header.map((h, i) => ({ h, i })).filter(({ h, i }) => !zuriIdx.has(i) && h.trim())
    const width = Math.max(shown.length + own.length, ...values.map((r) => r.length), 1)
    const grid = values.length ? values : [[]]
    const next = grid.map((row, r) => {
      const line: Cell[] = Array.from({ length: width }, () => '')
      if (r === 0) shown.forEach((c, i) => (line[i] = c.header))
      else shown.forEach((c, i) => (line[i] = old.col.has(c.key) ? (row[old.col.get(c.key)!] ?? '') : ''))
      own.forEach(({ i: from }, j) => (line[shown.length + j] = row[from] ?? ''))
      return line
    })
    await writeRanges(token, conn.spreadsheetId, [{ range: tabRange(conn.tab, `A1:${colLetter(width - 1)}${next.length}`), values: next }])
    shown.forEach((c, i) => pos.set(c.key, i))
    rows = next.length
    requests.push(
      // Previous dropdown removed (the status column may have moved).
      { setDataValidation: { range: { sheetId, startRowIndex: 1, startColumnIndex: 0, endColumnIndex: Math.max(width, shown.length) } } },
    )
    // Order rows already there back to a plain format (rows once inserted under the header copied its bold and colour).
    if (rows > 1) requests.push(...rowFormat(sheetId, [{ start: 2, end: rows }], -1, lang))
  }
  // Zuri's look: header, sizes, formats, colours by status (the seller's own sheet only when asked).
  if (typed) {
    const details = await sheetDetails(token, conn.spreadsheetId)
    const tab = details.sheets.find((x) => x.properties.sheetId === sheetId)
    const width = Math.max(...pos.values(), ...texts.map((r) => r.length - 1), 0) + 1
    requests.push(...styleRequests({ sheetId, pos, width, rowCount: Math.max(tab?.properties.gridProperties?.rowCount ?? 1000, rows), lang, words, currency: store?.currency ?? 'XOF', rules: tab?.conditionalFormats ?? [], ownSheet: layout === 'sheet' }))
  }
  const statusCol = pos.get('status')
  if (statusCol != null) requests.push({ setDataValidation: { range: { sheetId, startRowIndex: 1, startColumnIndex: statusCol, endColumnIndex: statusCol + 1 }, rule: statusRule(lang, words) } })
  // Read-only columns: a warning when someone edits them (Zuri rewrites them anyway).
  const full = await (async () => {
    const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(conn.spreadsheetId!)}?fields=sheets(properties.sheetId,protectedRanges(protectedRangeId,description))`, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15_000) })
    return (await r.json().catch(() => ({}))) as { sheets?: { properties: { sheetId: number }; protectedRanges?: { protectedRangeId: number; description?: string }[] }[] }
  })()
  for (const p of full.sheets?.find((s) => s.properties.sheetId === sheetId)?.protectedRanges ?? []) {
    if (p.description?.startsWith('Zuri')) requests.push({ deleteProtectedRange: { protectedRangeId: p.protectedRangeId } })
  }
  for (const c of shown) {
    const i = pos.get(c.key)
    if (i == null || (c.editable && SHEET_EDITABLE.includes(c.key))) continue
    requests.push({ addProtectedRange: { protectedRange: { range: { sheetId, startRowIndex: 1, startColumnIndex: i, endColumnIndex: i + 1 }, description: `Zuri : ${c.header}`, warningOnly: true } } })
  }
  await batchUpdate(token, conn.spreadsheetId, requests)
  const [now] = await db.select({ settings: sheetConnections.settings }).from(sheetConnections).where(eq(sheetConnections.storeId, storeId)).limit(1)
  const settings = typed ? { ...(now?.settings ?? ({ columns: [], codOnly: true, since: null, layout: 'zuri', styled: false } as const)), styleVersion: STYLE_VERSION } : now?.settings
  await db.update(sheetConnections).set({ spreadsheetName: info.properties.title, ...(settings ? { settings } : {}) }).where(eq(sheetConnections.storeId, storeId))
}

/** Words for each reason a sync pauses: notification, email and button. */
function pauseWords(kind: SheetPause) {
  if (kind === 'trashed')
    return {
      fr: { why: 'Le Google Sheets est dans la corbeille de votre Google Drive.', todo: 'Restaurez-le depuis la corbeille et la synchro reprend toute seule, ou créez un nouveau sheet dans Paramètres, Intégrations : vos commandes y sont recopiées.', button: 'Créer un nouveau sheet' },
      en: { why: 'The Google Sheet is in your Google Drive trash.', todo: 'Restore it from the trash and the sync resumes on its own, or create a new sheet in Settings, Integrations: your orders are copied into it.' },
    }
  if (kind === 'missing')
    return {
      fr: { why: 'Le Google Sheets a été supprimé ou n’est plus partagé avec Zuri.', todo: 'Créez un nouveau sheet ou choisissez-en un autre dans Paramètres, Intégrations : vos commandes y sont recopiées.', button: 'Créer un nouveau sheet' },
      en: { why: 'The Google Sheet was deleted or is no longer shared with Zuri.', todo: 'Create a new sheet or pick another one in Settings, Integrations: your orders are copied into it.' },
    }
  return {
    fr: { why: 'Zuri n’a plus accès à votre compte Google.', todo: 'Reconnectez Google dans Paramètres, Intégrations : la synchro reprend là où elle s’était arrêtée.', button: 'Reconnecter Google Sheets' },
    en: { why: 'Zuri lost access to your Google account.', todo: 'Reconnect Google in Settings, Integrations: the sync resumes where it stopped.' },
  }
}

/** The sync stops and the owner is told once, with what to do for this reason. */
export async function pauseSheet(storeId: string, reason: string, kind: SheetPause = 'access') {
  const [paused] = await db
    .update(sheetConnections)
    .set({ status: 'paused', pauseReason: reason.slice(0, 300) })
    .where(and(eq(sheetConnections.storeId, storeId), eq(sheetConnections.status, 'active')))
    .returning({ storeId: sheetConnections.storeId })
  if (!paused) return
  console.warn(`[sheets] boutique ${storeId} : synchro en pause (${kind} : ${reason})`)
  const w = pauseWords(kind)
  // Push and Telegram too, for the people managing the integration (the owner also gets the email below).
  const { notify } = await import('../notifications')
  await notify(storeId, 'sheets.issue', {
    title: 'Google Sheets : synchronisation en pause',
    body: `${w.fr.why} ${w.fr.todo}`,
    en: { title: 'Google Sheets: sync paused', body: `${w.en.why} ${w.en.todo}` },
    path: `/stores/${storeId}/api?tab=integrations`,
    tag: `sheets-${storeId}`,
  }).catch((err) => console.warn(`[sheets] notify : ${err instanceof Error ? err.message : String(err)}`))
  const [row] = await db
    .select({ name: stores.name, email: users.email, locale: stores.locale })
    .from(stores)
    .innerJoin(storeMembers, and(eq(storeMembers.storeId, stores.id), eq(storeMembers.role, 'owner')))
    .innerJoin(users, eq(users.id, storeMembers.userId))
    .where(eq(stores.id, storeId))
    .limit(1)
  if (!row?.email) return
  const { sendEmail } = await import('../notify')
  const e = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const link = `${env.APP_URL.replace(/\/$/, '')}/stores/${storeId}/api?tab=integrations`
  await sendEmail(
    row.email,
    `${row.name} : la synchro Google Sheets est en pause`,
    `<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;font-size:15px;line-height:1.6;color:#111827;max-width:520px">
<p>Bonjour,</p>
<p>La synchro Google Sheets de <strong>${e(row.name)}</strong> est en pause. ${e(w.fr.why)} Les commandes ne s’y écrivent plus et les changements faits dans le sheet ne reviennent plus dans Zuri.</p>
<p>${e(w.fr.todo)}</p>
<p><a href="${e(link)}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:700">${e(w.fr.button)}</a></p>
</div>`,
  ).catch((err) => console.warn(`[sheets] alert : ${err instanceof Error ? err.message : String(err)}`))
}

/**
 * Why a paused sync is paused, checked with Google now. When the file is usable again (restored from the trash,
 * shared again) the sync resumes on its own and 'resumed' is returned. null: not paused.
 */
export async function checkPaused(storeId: string): Promise<SheetPause | 'resumed' | null> {
  const [conn] = await db.select().from(sheetConnections).where(eq(sheetConnections.storeId, storeId)).limit(1)
  if (!conn || conn.status !== 'paused') return null
  try {
    const token = await accessToken(decrypt(conn.refreshTokenEnc))
    if (!conn.spreadsheetId) return 'missing'
    const meta = await modifiedTime(token, conn.spreadsheetId)
    if (meta.trashed) return 'trashed'
  } catch (e) {
    if (e instanceof GoogleAccessLost) return e.kind
    throw e
  }
  const [resumed] = await db
    .update(sheetConnections)
    .set({ status: 'active', pauseReason: null })
    .where(and(eq(sheetConnections.storeId, storeId), eq(sheetConnections.status, 'paused')))
    .returning({ storeId: sheetConnections.storeId })
  if (!resumed) return null
  forgetActiveSheets()
  console.log(`[sheets] boutique ${storeId} : fichier de nouveau disponible, synchro reprise`)
  const { enqueue } = await import('../../jobs/queue')
  await enqueue('sheets.sync', { storeId }, { singletonKey: `sheets.sync:${storeId}` })
  return 'resumed'
}

// ── Quick sync after a change in Zuri ──
let active: { at: number; ids: Set<string> } | null = null
async function activeStores(): Promise<Set<string>> {
  if (active && active.at > Date.now() - 60_000) return active.ids
  const rows = await db.select({ id: sheetConnections.storeId }).from(sheetConnections).where(eq(sheetConnections.status, 'active'))
  active = { at: Date.now(), ids: new Set(rows.map((r) => r.id)) }
  return active.ids
}
export function forgetActiveSheets() {
  active = null
}

/**
 * Automatic sync (every minute, and right after a change in Zuri) is part of the Pro and Business plans. On
 * Free and Starter the sheet is synced when the seller presses Sync.
 */
export async function autoSyncAllowed(storeId: string): Promise<boolean> {
  try {
    const { planForStore } = await import('../platform')
    return (await planForStore(storeId)).features.sheetsAutoSync
  } catch {
    return false
  }
}

/** An order of this store changed: its sheet is updated within seconds (grouped). */
export async function kickSheet(storeId: string) {
  try {
    if (!(await activeStores()).has(storeId)) return
    if (!(await autoSyncAllowed(storeId))) return
    const { enqueue } = await import('../../jobs/queue')
    await enqueue('sheets.sync', { storeId }, { singletonKey: `sheets.sync:${storeId}`, startAfter: 4 })
  } catch (e) {
    console.warn('[sheets] kick', e)
  }
}
