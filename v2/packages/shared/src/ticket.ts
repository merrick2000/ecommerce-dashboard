/**
 * Event ticket: the organizer's design (stored on the event) and ONE renderer used everywhere the buyer
 * sees it: the email, the order page, the printed / PDF copy, and the live preview in the editor.
 * Email-safe HTML: tables and inline styles only, vertical layout that reads well from 320 px phones to print.
 */
import { z } from 'zod'

export const TICKET_STYLES = ['classic', 'night', 'minimal'] as const

export const ticketDesignSchema = z.object({
  /** classic: colored header; night: dark ticket; minimal: white with a colored frame. */
  style: z.enum(TICKET_STYLES).default('classic'),
  /** Ticket color; null = the store color. */
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .nullable()
    .default(null),
  /** Event poster at the top of the ticket. */
  image: z.boolean().default(true),
  /** "Presented by ..." under the event name (null = store name). */
  organizer: z.string().trim().max(80).nullable().default(null),
  /** Which details are printed. */
  show: z
    .object({
      holder: z.boolean().default(true),
      type: z.boolean().default(true),
      venue: z.boolean().default(true),
      price: z.boolean().default(false),
      order: z.boolean().default(true),
    })
    .default({ holder: true, type: true, venue: true, price: false, order: true }),
  /** Conditions printed at the bottom (e.g. "Entrée dès 18 h. Ni repris ni échangé."). */
  note: z.string().trim().max(300).nullable().default(null),
})
export type TicketDesign = z.infer<typeof ticketDesignSchema>
export const DEFAULT_TICKET_DESIGN: TicketDesign = ticketDesignSchema.parse({})

export interface TicketView {
  code: string
  eventName: string
  typeName: string | null
  holderName: string | null
  /** Already formatted date line, e.g. « Samedi 9 janvier 2027, 18:00 ». */
  when: string
  venue: string | null
  city: string | null
  price: string | null
  orderNumber: string | null
  index: number
  total: number
  image: string | null
  storeName: string
  status?: 'valid' | 'used' | 'cancelled'
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const okColor = (c: string | null | undefined, fallback: string) => (c && /^#[0-9a-f]{6}$/i.test(c) ? c : /^#[0-9a-f]{6}$/i.test(fallback) ? fallback : '#f59e0b')
/** Readable text on a color (black or white). */
function onColor(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return l > 0.62 ? '#111827' : '#ffffff'
}

/**
 * One ticket. `qr` is the HTML of the QR slot (an <img> in emails and pages, a placeholder in the preview).
 * `page` is the color around the ticket, used for the two cut-outs of the tear line.
 */
export function renderTicket(v: TicketView, design: Partial<TicketDesign> | null | undefined, opts: { accent: string; qr: string; lang?: 'fr' | 'en'; page?: string }): string {
  const d = { ...DEFAULT_TICKET_DESIGN, ...(design ?? {}), show: { ...DEFAULT_TICKET_DESIGN.show, ...(design?.show ?? {}) } }
  const en = opts.lang === 'en'
  const c = okColor(d.color, opts.accent)
  const page = opts.page ?? '#ffffff'
  const night = d.style === 'night'
  const minimal = d.style === 'minimal'
  const body = night ? '#111827' : '#fffdf8'
  const ink = night ? '#f9fafb' : '#111827'
  const soft = night ? '#9ca3af' : '#6b7280'
  const headBg = d.style === 'classic' ? c : body
  const headInk = d.style === 'classic' ? onColor(c) : night ? '#ffffff' : '#111827'
  const frame = minimal ? `border:2px solid ${c};` : night ? 'border:1px solid #1f2937;' : 'border:1px solid #ece7dc;'
  const label = (s: string) => `<div style="font-size:10px;line-height:1.3;letter-spacing:.12em;text-transform:uppercase;color:${soft};font-weight:700">${s}</div>`
  const value = (s: string) => `<div style="font-size:15px;line-height:1.35;color:${ink};font-weight:700;margin-top:2px;word-break:break-word">${s}</div>`
  const cell = (l: string, val: string) => `<td valign="top" width="50%" style="padding:0 8px 14px 0">${label(l)}${value(val)}</td>`

  const place = [v.venue, v.city].filter(Boolean).join(', ')
  const pairs: [string, string][] = []
  pairs.push([en ? 'Date' : 'Date', esc(v.when)])
  if (d.show.venue && place) pairs.push([en ? 'Place' : 'Lieu', esc(place)])
  if (d.show.holder && v.holderName) pairs.push([en ? 'Name' : 'Nom', esc(v.holderName)])
  if (d.show.type && v.typeName) pairs.push([en ? 'Ticket' : 'Billet', esc(v.typeName)])
  if (d.show.price && v.price) pairs.push([en ? 'Price' : 'Prix', esc(v.price)])
  // The date (long text) takes the full width; the rest goes two by two.
  const [dateRow, ...rest] = pairs
  let rows = dateRow ? `<tr><td colspan="2" style="padding:0 0 14px">${label(dateRow[0])}${value(dateRow[1])}</td></tr>` : ''
  for (let i = 0; i < rest.length; i += 2) rows += `<tr>${cell(rest[i]![0], rest[i]![1])}${rest[i + 1] ? cell(rest[i + 1]![0], rest[i + 1]![1]) : '<td width="50%"></td>'}</tr>`

  const off = v.status && v.status !== 'valid'
  const stamp = off
    ? `<div style="display:inline-block;margin-top:10px;padding:4px 10px;border:2px solid #dc2626;color:#dc2626;border-radius:6px;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase">${v.status === 'used' ? (en ? 'Used' : 'Utilisé') : en ? 'Cancelled' : 'Annulé'}</div>`
    : ''
  const counter = v.total > 1 ? `${en ? 'Ticket' : 'Billet'} ${v.index}/${v.total}` : en ? 'Ticket' : 'Billet'
  const organizer = d.organizer || v.storeName

  return `<table role="presentation" class="zt" width="100%" cellpadding="0" cellspacing="0" style="max-width:420px;margin:0 auto 18px;border-collapse:separate;border-radius:18px;overflow:hidden;background:${body};${frame}font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;page-break-inside:avoid;break-inside:avoid${off ? ';opacity:.6' : ''}">
${d.image && v.image ? `<tr><td colspan="3" style="padding:0;line-height:0;font-size:0"><img src="${esc(v.image)}" alt="" width="420" style="display:block;width:100%;max-width:420px;height:auto;max-height:200px;object-fit:cover;border:0"></td></tr>` : ''}
<tr><td colspan="3" style="background:${headBg};padding:18px 22px 16px;${minimal ? `border-bottom:1px solid ${c}33;` : ''}">
<div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;color:${d.style === 'classic' ? headInk : c};opacity:${d.style === 'classic' ? '.85' : '1'}">${esc(counter)}</div>
<div style="font-size:22px;line-height:1.2;font-weight:800;color:${headInk};margin-top:4px;word-break:break-word">${esc(v.eventName)}</div>
<div style="font-size:13px;color:${headInk};opacity:.8;margin-top:4px">${en ? 'Presented by' : 'Présenté par'} ${esc(organizer)}</div>
</td></tr>
<tr><td colspan="3" style="padding:18px 22px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
<tr>
<td width="14" style="width:14px;height:28px;padding:0;line-height:0;font-size:0"><div style="width:14px;height:28px;background:${page};border-radius:0 14px 14px 0"></div></td>
<td style="padding:0;line-height:0;font-size:0"><div style="border-top:2px dashed ${night ? '#374151' : '#d6cfc0'};height:0"></div></td>
<td width="14" style="width:14px;height:28px;padding:0;line-height:0;font-size:0"><div style="width:14px;height:28px;background:${page};border-radius:14px 0 0 14px"></div></td>
</tr>
<tr><td colspan="3" align="center" style="padding:10px 22px 20px;text-align:center">
<div style="display:inline-block;background:#ffffff;padding:8px;border-radius:12px;line-height:0">${opts.qr}</div>
<div style="font-family:'SFMono-Regular',Menlo,Consolas,'Courier New',monospace;font-size:22px;font-weight:800;letter-spacing:.12em;color:${ink};margin-top:10px">${esc(v.code)}</div>
${d.show.order && v.orderNumber ? `<div style="font-size:12px;color:${soft};margin-top:4px">${en ? 'Order' : 'Commande'} ${esc(v.orderNumber)}</div>` : ''}
${stamp}
</td></tr>
${d.note ? `<tr><td colspan="3" style="padding:12px 22px 16px;border-top:1px solid ${night ? '#1f2937' : '#ece7dc'};font-size:12px;line-height:1.5;color:${soft};text-align:center">${esc(d.note).replace(/\n/g, '<br>')}</td></tr>` : ''}
</table>`
}

/** QR slot for emails and pages: the PNG served by the API (through the store domain). */
export const ticketQrImg = (base: string, code: string, size = 150) =>
  `<img src="${esc(base)}/api/v1/qr/${esc(code)}.png" width="${size}" height="${size}" alt="QR ${esc(code)}" style="display:block;width:${size}px;height:${size}px;border:0">`
