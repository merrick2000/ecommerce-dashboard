/**
 * Event ticket: the organizer's design (stored on the event) and ONE renderer used everywhere the buyer
 * sees it: the email, the order page, the printed / PDF copy, and the live preview in the editor.
 * Email-safe HTML: tables and inline styles only, vertical layout that reads well from 320 px phones to print.
 */
import { z } from 'zod'

export const TICKET_STYLES = ['classic', 'night', 'minimal'] as const

export const ticketDesignSchema = z.object({
  /** portrait: vertical ticket (phones); landscape: horizontal with a tear-off stub (stacks on small screens). */
  layout: z.enum(['portrait', 'landscape']).default('portrait'),
  /** classic: colored header; night: dark ticket; minimal: white with a colored frame. */
  style: z.enum(TICKET_STYLES).default('classic'),
  /** Ticket color; null = the store color. */
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .nullable()
    .default(null),
  /** Show an image on the ticket. */
  image: z.boolean().default(true),
  /** Image of the ticket: null = the event poster; otherwise an image uploaded or imported (compressed by Zuri). */
  imageUrl: z.string().trim().max(2000).regex(/^https?:\/\//).nullable().default(null),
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
  const wide = d.layout === 'landscape'
  const body = night ? '#111827' : '#fffdf8'
  const ink = night ? '#f9fafb' : '#111827'
  const soft = night ? '#9ca3af' : '#6b7280'
  const line = night ? '#374151' : '#d6cfc0'
  const headBg = d.style === 'classic' ? c : body
  const headInk = d.style === 'classic' ? onColor(c) : night ? '#ffffff' : '#111827'
  const frame = minimal ? `border:2px solid ${c};` : night ? 'border:1px solid #1f2937;' : 'border:1px solid #ece7dc;'
  const font = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;"
  const label = (s: string) => `<div style="font-size:10px;line-height:1.3;letter-spacing:.12em;text-transform:uppercase;color:${soft};font-weight:700">${s}</div>`
  const value = (s: string) => `<div style="font-size:15px;line-height:1.35;color:${ink};font-weight:700;margin-top:2px;word-break:break-word">${s}</div>`
  const cell = (l: string, val: string) => `<td valign="top" width="50%" style="padding:0 8px 14px 0">${label(l)}${value(val)}</td>`
  const image = d.image ? d.imageUrl || v.image : null

  const place = [v.venue, v.city].filter(Boolean).join(', ')
  const pairs: [string, string][] = [[en ? 'Date' : 'Date', esc(v.when)]]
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

  // Rounded on the image itself: tables do not clip their corners in every browser and mail app.
  const imgHtml = (maxH: number, radius: string) => (image ? `<img src="${esc(image)}" alt="" width="640" style="display:block;width:100%;height:auto;max-height:${maxH}px;object-fit:cover;border:0;border-radius:${radius}">` : '')
  // Header straight under an image; rounded top corners when it is the top of the ticket.
  const headRadius = (r: string) => (image ? '' : `border-radius:${r};`)
  const head = `<div style="background:${headBg};padding:18px 22px 16px;${headRadius(wide ? '17px 0 0 0' : '17px 17px 0 0')}${minimal ? `border-bottom:1px solid ${c}33;` : ''}">
<div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;color:${d.style === 'classic' ? headInk : c};opacity:${d.style === 'classic' ? '.85' : '1'}">${esc(counter)}</div>
<div style="font-size:22px;line-height:1.2;font-weight:800;color:${headInk};margin-top:4px;word-break:break-word">${esc(v.eventName)}</div>
<div style="font-size:13px;color:${headInk};opacity:.8;margin-top:4px">${en ? 'Presented by' : 'Présenté par'} ${esc(organizer)}</div>
</div>`
  const details = `<div style="padding:18px 22px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></div>`
  const stub = (qrSize: string) => `<div style="display:inline-block;background:#ffffff;padding:8px;border-radius:12px;line-height:0">${qrSize}</div>
<div style="font-family:'SFMono-Regular',Menlo,Consolas,'Courier New',monospace;font-size:20px;font-weight:800;letter-spacing:.1em;color:${ink};margin-top:10px;white-space:nowrap">${esc(v.code)}</div>
${d.show.order && v.orderNumber ? `<div style="font-size:12px;color:${soft};margin-top:4px">${en ? 'Order' : 'Commande'} ${esc(v.orderNumber)}</div>` : ''}
${stamp}`
  const note = d.note ? `<div style="padding:12px 22px 16px;border-top:1px solid ${night ? '#1f2937' : '#ece7dc'};font-size:12px;line-height:1.5;color:${soft};${wide ? '' : 'text-align:center'}">${esc(d.note).replace(/\n/g, '<br>')}</div>` : ''
  // The cut-outs are filled with the page color AND outlined, so they always show, even on a white page (PDF, mail apps).
  const notch = (r: string, open: 'left' | 'right') =>
    `<div style="box-sizing:border-box;width:14px;height:28px;background:${page};border-radius:${r};border:1.5px solid ${line};border-${open}:0"></div>`
  const wrap = `border-collapse:separate;border-radius:18px;overflow:hidden;background:${body};${frame}${font}page-break-inside:avoid;break-inside:avoid${off ? ';opacity:.6' : ''}`

  if (wide) {
    // Same ticket as the vertical one, turned sideways: details on the left, tear line (dashed, with the two
    // round cut-outs at the top and bottom) and the stub with the QR centered on the right.
    // Under 560 px it folds back into the vertical ticket (classes ztl-*): horizontal tear line with side cut-outs.
    const tearH = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td width="14" style="width:14px;height:28px;padding:0;line-height:0;font-size:0">${notch('0 14px 14px 0', 'left')}</td>
<td style="padding:0;line-height:0;font-size:0"><div style="border-top:2px dashed ${line};height:0"></div></td>
<td width="14" style="width:14px;height:28px;padding:0;line-height:0;font-size:0">${notch('14px 0 0 14px', 'right')}</td>
</tr></table>`
    // One row: details | tear column | stub. The tear column draws, in its background, the round cut-out at the top
    // and at the bottom and the dashed line between them, so it always spans the full height of the ticket.
    const tear = `background:radial-gradient(circle at 50% 0, ${page} 12px, ${line} 12.5px, ${line} 13.5px, transparent 14px) center top / 28px 14px no-repeat, radial-gradient(circle at 50% 100%, ${page} 12px, ${line} 12.5px, ${line} 13.5px, transparent 14px) center bottom / 28px 14px no-repeat, linear-gradient(${line} 55%, transparent 55%) center top / 2px 11px repeat-y`
    return `<style>@media (max-width:560px){.ztl-col{display:block!important;width:100%!important}.ztl-v{display:none!important}.ztl-h{display:block!important}.ztl-col img{border-radius:17px 17px 0 0!important}}</style>
<table role="presentation" class="zt" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto 18px;${wrap}"><tr>
<td class="ztl-col" valign="top" style="padding:0">${imgHtml(150, '17px 0 0 0')}${head}${details}${note}</td>
<td class="ztl-v" width="28" style="width:28px;min-width:28px;padding:0;font-size:0;line-height:0;${tear}">&nbsp;</td>
<td class="ztl-col" width="210" valign="middle" align="center" style="width:210px;padding:0;text-align:center;vertical-align:middle">
<div class="ztl-h" style="display:none">${tearH}</div>
<div style="padding:22px 18px 22px 8px">${stub(opts.qr)}</div>
</td></tr></table>`
  }

  return `<table role="presentation" class="zt" width="100%" cellpadding="0" cellspacing="0" style="max-width:420px;margin:0 auto 18px;${wrap}">
${image ? `<tr><td colspan="3" style="padding:0;line-height:0;font-size:0">${imgHtml(200, '17px 17px 0 0')}</td></tr>` : ''}
<tr><td colspan="3" style="padding:0">${head}</td></tr>
<tr><td colspan="3" style="padding:0">${details}</td></tr>
<tr>
<td width="14" style="width:14px;height:28px;padding:0;line-height:0;font-size:0">${notch('0 14px 14px 0', 'left')}</td>
<td style="padding:0;line-height:0;font-size:0"><div style="border-top:2px dashed ${line};height:0"></div></td>
<td width="14" style="width:14px;height:28px;padding:0;line-height:0;font-size:0">${notch('14px 0 0 14px', 'right')}</td>
</tr>
<tr><td colspan="3" align="center" style="padding:10px 22px 20px;text-align:center">${stub(opts.qr)}</td></tr>
${note ? `<tr><td colspan="3" style="padding:0">${note}</td></tr>` : ''}
</table>`
}

/** QR slot for emails and pages: the PNG served by the API (through the store domain). */
export const ticketQrImg = (base: string, code: string, size = 150) =>
  `<img src="${esc(base)}/api/v1/qr/${esc(code)}.png" width="${size}" height="${size}" alt="QR ${esc(code)}" style="display:block;width:${size}px;height:${size}px;border:0">`
