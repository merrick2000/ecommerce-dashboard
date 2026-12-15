/**
 * Zuri's look for an orders sheet: coloured rows by status, roomy rows, a clear header with filters,
 * amounts in each order's currency, dates as real dates and phone numbers that open WhatsApp.
 *
 * Everything here is a Google Sheets batchUpdate request. Zuri's colour rules are recognised by their formula
 * (=$X2="word"), so they are replaced on each run without touching the seller's own rules.
 */
import { SHEET_STATUS_COLOR, SHEET_STATUS_LABEL, sheetStatusText, type SheetField } from '@zuri/shared/sheets'
import type { FulfillmentStatus } from '@zuri/shared'
import { colLetter } from './google'

/** Bumped when the look changes: connected sheets get the new one once, at their next sync. */
export const STYLE_VERSION = 2

type Words = Partial<Record<FulfillmentStatus, string>> | undefined
type Range = { sheetId: number; startRowIndex?: number; endRowIndex?: number; startColumnIndex?: number; endColumnIndex?: number }

const rgb = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16)
  return { red: ((n >> 16) & 255) / 255, green: ((n >> 8) & 255) / 255, blue: (n & 255) / 255 }
}

const HEADER_BG = '#1e3a34'
const HEADER_TEXT = '#ffffff'
const HEADER_HEIGHT = 42
const ROW_HEIGHT = 34
/**
 * Zuri's colour rules: `=$C2="Confirmée"`, no function name (a sheet in French would not know TRIM by that
 * name). Recognised by their exact shape; the first version's TRIM(""&$C2) rules are recognised too.
 */
const OURS = /^=(\$[A-Z]{1,3}2|TRIM\(""&\$[A-Z]{1,3}2\))="/

/** Width of each column, in pixels: roomy where the text is long, narrow for small numbers. */
const WIDTH: Record<SheetField, number> = {
  orderNumber: 130,
  createdAt: 140,
  updatedAt: 140,
  status: 130,
  callAttempts: 80,
  note: 240,
  customerName: 180,
  customerPhone: 150,
  city: 130,
  address: 260,
  products: 260,
  productId: 170,
  quantity: 90,
  total: 130,
  currency: 80,
  paymentMethod: 140,
  paymentStatus: 130,
  customerNote: 220,
  courier: 140,
  trackingNumber: 150,
  deliveryCost: 130,
  assignedTo: 140,
  source: 120,
  utmCampaign: 160,
  link: 120,
  sync: 200,
}

/** Currencies whose symbol goes before the amount ($ 25.00); the others after (25 000 FCFA, 25,00 €). */
const PREFIX = new Set(['USD', 'CAD', 'AUD', 'GBP', 'NGN', 'GHS', 'INR'])
const SYMBOL: Record<string, string> = { XOF: 'FCFA', XAF: 'FCFA', EUR: '€', USD: '$', CAD: '$', AUD: '$', GBP: '£', NGN: '₦', GHS: 'GH₵', INR: '₹' }

/** Number format of an amount in a currency: its own decimals and symbol. */
export function currencyFormat(currency: string): { type: 'NUMBER'; pattern: string } {
  const code = (currency || 'XOF').toUpperCase()
  let decimals = 0
  try {
    decimals = new Intl.NumberFormat('en', { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits ?? 0
  } catch {
    decimals = 0
  }
  // XOF and XAF have no cents in practice; Intl agrees (0).
  const number = decimals > 0 ? `#,##0.${'0'.repeat(decimals)}` : '#,##0'
  const symbol = (SYMBOL[code] ?? code).replace(/"/g, '')
  return { type: 'NUMBER', pattern: PREFIX.has(code) ? `"${symbol}" ${number}` : `${number} "${symbol}"` }
}

/** Date as a spreadsheet serial number, in the store's local time (so the sheet shows the store's hour). */
export function sheetDate(d: Date, timeZone: string): number {
  let offset = 0
  try {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
        .formatToParts(d)
        .map((p) => [p.type, p.value]),
    )
    offset = Date.UTC(+parts.year!, +parts.month! - 1, +parts.day!, +parts.hour!, +parts.minute!, +parts.second!) - Math.floor(d.getTime() / 1000) * 1000
  } catch {
    offset = 0
  }
  return Math.round(((d.getTime() + offset) / 86_400_000 + 25_569) * 1e6) / 1e6
}

/** WhatsApp link of a phone number (digits only, international form), or null. */
export function whatsappLink(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  return digits.length >= 8 ? `https://wa.me/${digits}` : null
}

/** Formats of the order columns on some rows (all rows when `end` is undefined). */
export function columnFormats(sheetId: number, pos: Map<SheetField, number>, start: number, end: number | undefined, currency: string, lang: 'fr' | 'en'): unknown[] {
  const rows = { startRowIndex: start, ...(end != null ? { endRowIndex: end } : {}) }
  const col = (k: SheetField): Range | null => {
    const i = pos.get(k)
    return i == null ? null : { sheetId, ...rows, startColumnIndex: i, endColumnIndex: i + 1 }
  }
  const out: unknown[] = []
  const fmt = (range: Range | null, format: Record<string, unknown>, fields: string) => {
    if (range) out.push({ repeatCell: { range, cell: { userEnteredFormat: format }, fields: `userEnteredFormat(${fields})` } })
  }
  const width = Math.max(...pos.values(), 0) + 1
  // Every cell: centred vertically, a little padding, long text cut at the cell edge instead of spilling over.
  out.push({
    repeatCell: {
      range: { sheetId, ...rows, startColumnIndex: 0, endColumnIndex: width },
      cell: { userEnteredFormat: { verticalAlignment: 'MIDDLE', wrapStrategy: 'CLIP', padding: { top: 4, bottom: 4, left: 8, right: 8 } } },
      fields: 'userEnteredFormat(verticalAlignment,wrapStrategy,padding)',
    },
  })
  for (const k of ['createdAt', 'updatedAt'] as const) fmt(col(k), { numberFormat: { type: 'DATE_TIME', pattern: 'dd/mm/yyyy hh:mm' } }, 'numberFormat')
  for (const k of ['quantity', 'callAttempts'] as const) fmt(col(k), { numberFormat: { type: 'NUMBER', pattern: '0' }, horizontalAlignment: 'CENTER' }, 'numberFormat,horizontalAlignment')
  for (const k of ['total', 'deliveryCost'] as const) fmt(col(k), { numberFormat: currencyFormat(currency), horizontalAlignment: 'RIGHT' }, 'numberFormat,horizontalAlignment')
  fmt(col('status'), { horizontalAlignment: 'CENTER', textFormat: { bold: true } }, 'horizontalAlignment,textFormat.bold')
  fmt(col('orderNumber'), { textFormat: { bold: true } }, 'textFormat.bold')
  for (const k of ['currency', 'sync'] as const) fmt(col(k), { horizontalAlignment: 'CENTER' }, 'horizontalAlignment')
  out.push({ updateDimensionProperties: { range: { sheetId, dimension: 'ROWS', startIndex: start, ...(end != null ? { endIndex: end } : {}) }, properties: { pixelSize: ROW_HEIGHT }, fields: 'pixelSize' } })
  return out
}

export interface StyleInput {
  sheetId: number
  /** Column of each Zuri field in the sheet. */
  pos: Map<SheetField, number>
  /** Columns used (Zuri's and the closers' own). */
  width: number
  /** Rows of the grid (Google's size of the tab). */
  rowCount: number
  lang: 'fr' | 'en'
  words: Words
  currency: string
  /** The tab's current conditional rules, to replace Zuri's. */
  rules: { booleanRule?: { condition?: { type?: string; values?: { userEnteredValue?: string }[] } } }[]
  /** The seller's own sheet: its column widths are kept. */
  ownSheet: boolean
}

/** Whole look of the tab. */
export function styleRequests(s: StyleInput): unknown[] {
  const { sheetId, pos, width, lang, words } = s
  const out: unknown[] = []
  // Header: tall, bold, white on dark green, wrapped, centred; frozen; filter buttons on every column.
  out.push({ updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: 1 } }, fields: 'gridProperties.frozenRowCount' } })
  out.push({
    repeatCell: {
      range: { sheetId, startRowIndex: 0, endRowIndex: 1 },
      cell: {
        userEnteredFormat: {
          backgroundColor: rgb(HEADER_BG),
          textFormat: { bold: true, foregroundColor: rgb(HEADER_TEXT), fontSize: 10 },
          verticalAlignment: 'MIDDLE',
          horizontalAlignment: 'CENTER',
          wrapStrategy: 'WRAP',
          padding: { top: 4, bottom: 4, left: 8, right: 8 },
        },
      },
      fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,horizontalAlignment,wrapStrategy,padding)',
    },
  })
  out.push({ updateDimensionProperties: { range: { sheetId, dimension: 'ROWS', startIndex: 0, endIndex: 1 }, properties: { pixelSize: HEADER_HEIGHT }, fields: 'pixelSize' } })
  out.push({ setBasicFilter: { filter: { range: { sheetId, startRowIndex: 0, startColumnIndex: 0, endColumnIndex: Math.max(width, 1) } } } })
  if (!s.ownSheet) {
    for (const [k, i] of pos) out.push({ updateDimensionProperties: { range: { sheetId, dimension: 'COLUMNS', startIndex: i, endIndex: i + 1 }, properties: { pixelSize: WIDTH[k] }, fields: 'pixelSize' } })
  }
  out.push(...columnFormats(sheetId, pos, 1, Math.max(s.rowCount, 2), s.currency, lang))

  // Colour rules: Zuri's previous ones removed (highest index first), then one per status on the whole row.
  const ours = s.rules
    .map((r, index) => ({ index, f: r.booleanRule?.condition?.type === 'CUSTOM_FORMULA' ? (r.booleanRule.condition.values?.[0]?.userEnteredValue ?? '') : '' }))
    .filter((r) => OURS.test(r.f))
    .map((r) => r.index)
    .sort((a, b) => b - a)
  for (const index of ours) out.push({ deleteConditionalFormatRule: { sheetId, index } })
  const statusCol = pos.get('status')
  if (statusCol != null) {
    const letter = colLetter(statusCol)
    let index = 0
    for (const st of Object.keys(SHEET_STATUS_LABEL) as FulfillmentStatus[]) {
      const color = SHEET_STATUS_COLOR[st]
      if (!color) continue
      const word = sheetStatusText(st, lang, words).replace(/"/g, '""')
      out.push({
        addConditionalFormatRule: {
          index: index++,
          rule: {
            ranges: [{ sheetId, startRowIndex: 1, startColumnIndex: 0, endColumnIndex: Math.max(width, 1) }],
            booleanRule: {
              condition: { type: 'CUSTOM_FORMULA', values: [{ userEnteredValue: `=$${letter}2="${word}"` }] },
              format: { backgroundColor: rgb(color.bg), ...(color.text ? { textFormat: { foregroundColor: rgb(color.text) } } : {}) },
            },
          },
        },
      })
    }
  }
  return out
}

/**
 * Per order row: the phone opens WhatsApp, and amounts show the order's own currency. Consecutive rows go in
 * one request (a full rewrite of thousands of orders stays within a few calls).
 */
export function rowRequests(sheetId: number, pos: Map<SheetField, number>, rows: { row: number; phone: string; currency: string }[], storeCurrency: string): unknown[] {
  const out: unknown[] = []
  const phoneCol = pos.get('customerPhone')
  const amountCols = (['total', 'deliveryCost'] as const).map((k) => pos.get(k)).filter((i): i is number => i != null)
  const sorted = [...new Map(rows.map((r) => [r.row, r])).values()].sort((a, b) => a.row - b.row)
  const groups: (typeof sorted)[] = []
  for (const r of sorted) {
    const last = groups.at(-1)
    if (last && last.at(-1)!.row === r.row - 1) last.push(r)
    else groups.push([r])
  }
  for (const g of groups) {
    const at = { sheetId, startRowIndex: g[0]!.row - 1, endRowIndex: g.at(-1)!.row }
    if (phoneCol != null) {
      out.push({
        updateCells: {
          range: { ...at, startColumnIndex: phoneCol, endColumnIndex: phoneCol + 1 },
          rows: g.map((r) => {
            const uri = whatsappLink(r.phone)
            return { values: [{ userEnteredFormat: { textFormat: uri ? { link: { uri } } : {} } }] }
          }),
          fields: 'userEnteredFormat.textFormat.link',
        },
      })
    }
    for (const i of amountCols) {
      out.push({
        updateCells: {
          range: { ...at, startColumnIndex: i, endColumnIndex: i + 1 },
          rows: g.map((r) => ({ values: [{ userEnteredFormat: { numberFormat: currencyFormat(r.currency || storeCurrency) } }] })),
          fields: 'userEnteredFormat.numberFormat',
        },
      })
    }
  }
  return out
}
