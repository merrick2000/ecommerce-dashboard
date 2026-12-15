/**
 * Google Sheets sync of orders: the fields a seller can send to the sheet, which ones the sheet may change,
 * the status labels written in the sheet (dropdown) and read back.
 */
import { z } from 'zod'
import { FULFILLMENT_STATUSES, FULFILLMENT_TRANSITIONS, type FulfillmentStatus } from './index'

export const SHEET_FIELDS = [
  'orderNumber',
  'createdAt',
  'updatedAt',
  'status',
  'callAttempts',
  'note',
  'customerName',
  'customerPhone',
  'city',
  'address',
  'products',
  'productId',
  'quantity',
  'total',
  'currency',
  'paymentMethod',
  'paymentStatus',
  'customerNote',
  'courier',
  'trackingNumber',
  'deliveryCost',
  'assignedTo',
  'source',
  'utmCampaign',
  'link',
  'sync',
] as const
export type SheetField = (typeof SHEET_FIELDS)[number]

/** Fields the sheet may change (sent back to Zuri). The others are written by Zuri only. */
export const SHEET_EDITABLE: readonly SheetField[] = ['status', 'callAttempts', 'note', 'customerName', 'customerPhone', 'city', 'address', 'courier', 'trackingNumber', 'deliveryCost']
/** Always present: the order number finds the row, the sync column reports problems on it. */
export const SHEET_REQUIRED: readonly SheetField[] = ['orderNumber', 'sync']

export const SHEET_FIELD_LABEL: Record<SheetField, { fr: string; en: string }> = {
  orderNumber: { fr: 'N° commande', en: 'Order number' },
  createdAt: { fr: 'Date', en: 'Date' },
  updatedAt: { fr: 'Mis à jour le', en: 'Updated' },
  status: { fr: 'Statut', en: 'Status' },
  callAttempts: { fr: 'Appels', en: 'Calls' },
  note: { fr: 'Note', en: 'Note' },
  customerName: { fr: 'Client', en: 'Customer' },
  customerPhone: { fr: 'Téléphone', en: 'Phone' },
  city: { fr: 'Ville', en: 'City' },
  address: { fr: 'Adresse', en: 'Address' },
  products: { fr: 'Produits', en: 'Products' },
  productId: { fr: 'ID produit', en: 'Product ID' },
  quantity: { fr: 'Quantité', en: 'Quantity' },
  total: { fr: 'Total', en: 'Total' },
  currency: { fr: 'Devise', en: 'Currency' },
  paymentMethod: { fr: 'Paiement', en: 'Payment' },
  paymentStatus: { fr: 'Encaissement', en: 'Payment status' },
  customerNote: { fr: 'Note du client', en: 'Customer note' },
  courier: { fr: 'Livreur', en: 'Courier' },
  trackingNumber: { fr: 'N° de suivi', en: 'Tracking number' },
  deliveryCost: { fr: 'Coût livraison', en: 'Delivery cost' },
  assignedTo: { fr: 'Closer', en: 'Closer' },
  source: { fr: 'Source', en: 'Source' },
  utmCampaign: { fr: 'Campagne', en: 'Campaign' },
  link: { fr: 'Lien Zuri', en: 'Zuri link' },
  sync: { fr: 'Synchro', en: 'Sync' },
}

const DEFAULT_ON: readonly SheetField[] = ['orderNumber', 'createdAt', 'updatedAt', 'customerName', 'customerPhone', 'city', 'address', 'products', 'quantity', 'total', 'status', 'callAttempts', 'note', 'courier', 'sync']

export const sheetColumnSchema = z.object({
  key: z.enum(SHEET_FIELDS),
  on: z.boolean(),
  header: z.string().trim().min(1).max(60),
  /** Editable fields only: the sheet may change it (otherwise Zuri rewrites it). */
  editable: z.boolean().default(true),
})
export type SheetColumn = z.infer<typeof sheetColumnSchema>

export const sheetSettingsSchema = z.object({
  columns: z.array(sheetColumnSchema).max(SHEET_FIELDS.length),
  /** Orders sent: cash on delivery only, or all. */
  codOnly: z.boolean().default(true),
  /** Orders placed from this date (ISO day); null = from the connection on, plus the backfill if asked. */
  since: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
  /**
   * zuri: Zuri lays the columns out (its order, then the closers' own columns).
   * sheet: the seller's existing sheet keeps its columns where they are; Zuri only fills the matched ones
   * and adds the missing fields at the end.
   */
  layout: z.enum(['zuri', 'sheet']).default('zuri'),
  /** Words the seller's team uses for each status (written in the sheet, read back with ours). */
  statusLabels: z.partialRecord(z.enum(FULFILLMENT_STATUSES), z.string().trim().min(1).max(40)).optional(),
  /** Name written in the sheet for a product (productId → name), instead of its name on the store. */
  productNames: z.record(z.string().max(40), z.string().trim().max(120)).optional(),
  /** Seller's own sheet: Zuri's look applied anyway (colours, sizes, formats), at the seller's request. */
  styled: z.boolean().default(false),
  /** Version of Zuri's look last applied to the sheet (set by Zuri: a newer look is applied once). */
  styleVersion: z.number().int().optional(),
})
export type SheetSettings = z.infer<typeof sheetSettingsSchema>

/** Saved columns completed with the missing fields (off), required ones forced on, sync column last. */
export function sheetColumns(saved: SheetColumn[] | null | undefined, lang: 'fr' | 'en' = 'fr', layout: 'zuri' | 'sheet' = 'zuri'): SheetColumn[] {
  // In the seller's own sheet only the order number is required (it is how each row is found).
  const required: readonly SheetField[] = layout === 'sheet' ? ['orderNumber'] : SHEET_REQUIRED
  const seen = new Set<string>()
  const list: SheetColumn[] = []
  for (const c of saved ?? []) {
    if (seen.has(c.key) || !(SHEET_FIELDS as readonly string[]).includes(c.key)) continue
    seen.add(c.key)
    list.push({ ...c, on: required.includes(c.key) ? true : c.on, editable: SHEET_EDITABLE.includes(c.key) ? c.editable : false })
  }
  for (const key of SHEET_FIELDS) {
    if (seen.has(key)) continue
    list.push({ key, on: saved?.length ? required.includes(key) : DEFAULT_ON.includes(key), header: SHEET_FIELD_LABEL[key][lang], editable: SHEET_EDITABLE.includes(key) })
  }
  const sync = list.findIndex((c) => c.key === 'sync')
  if (sync >= 0 && sync !== list.length - 1) list.push(...list.splice(sync, 1))
  return list
}

export const SHEET_STATUS_LABEL: Record<FulfillmentStatus, { fr: string; en: string }> = {
  new: { fr: 'Nouvelle', en: 'New' },
  confirmed: { fr: 'Confirmée', en: 'Confirmed' },
  unreachable: { fr: 'Injoignable', en: 'Unreachable' },
  shipped: { fr: 'Expédiée', en: 'Shipped' },
  delivered: { fr: 'Livrée', en: 'Delivered' },
  returned: { fr: 'Retournée', en: 'Returned' },
  cancelled: { fr: 'Annulée', en: 'Cancelled' },
}

/** Background (and text) of a whole row in the sheet, by status. New orders stay white: they are the ones to handle. */
export const SHEET_STATUS_COLOR: Record<FulfillmentStatus, { bg: string; text?: string } | null> = {
  new: null,
  confirmed: { bg: '#dbeafe' },
  unreachable: { bg: '#ffedd5' },
  shipped: { bg: '#ede9fe' },
  delivered: { bg: '#dcfce7' },
  returned: { bg: '#fce7f3' },
  cancelled: { bg: '#f1f5f9', text: '#94a3b8' },
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '')

/** Status typed in the sheet (label in either language, with or without accents, or the code). */
export function parseSheetStatus(value: string, custom?: Partial<Record<FulfillmentStatus, string>>): FulfillmentStatus | null {
  const v = fold(value)
  if (!v) return null
  for (const s of FULFILLMENT_STATUSES) if (custom?.[s] && fold(custom[s]!) === v) return s
  for (const s of FULFILLMENT_STATUSES) {
    if (fold(s) === v || fold(SHEET_STATUS_LABEL[s].fr) === v || fold(SHEET_STATUS_LABEL[s].en) === v) return s
  }
  // Common variants typed by hand.
  const extra: Record<string, FulfillmentStatus> = { confirme: 'confirmed', confirmee: 'confirmed', livre: 'delivered', expedie: 'shipped', annule: 'cancelled', retourne: 'returned', nouveau: 'new', injoignables: 'unreachable', pasjoignable: 'unreachable' }
  return extra[v] ?? null
}

/** Word written in the sheet for a status: the seller's own word if set, else Zuri's label. */
export const sheetStatusText = (s: FulfillmentStatus, lang: 'fr' | 'en', custom?: Partial<Record<FulfillmentStatus, string>>) => custom?.[s] || SHEET_STATUS_LABEL[s][lang]

/** Words a seller's team commonly uses for each field: to suggest the match of an existing sheet's columns. */
const GUESS: [SheetField, RegExp][] = [
  ['orderNumber', /^((n|no|num|numero|id|ref|reference) )?(de )?(la )?(commande|cmd|order|ordre)( (n|no|id|number|ref|reference))?$|^(id|ref|reference|n|no)$/],
  ['updatedAt', /(mis|mise) a jour|derniere modif|modifie le|^updated|last update/],
  ['createdAt', /^(date|jour|day|created|cree le|date (de )?commande|order date)$/],
  ['status', /^(statut|status|etat|state|statut (de la )?commande|order status)$/],
  ['callAttempts', /(appel|call|tentative|attempt)/],
  ['note', /^(note|notes|commentaire|commentaires|remarque|remarques|comment|comments|observation)s?$/],
  ['customerName', /^(nom|name|client|customer|nom (du )?client|nom complet|full name|customer name|destinataire)$/],
  ['customerPhone', /(tel|phone|telephone|numero|contact|whatsapp|mobile)/],
  ['city', /^(ville|city|commune|localite|zone|quartier)$/],
  ['address', /(adresse|address|lieu|localisation|location)/],
  ['products', /^(produit|produits|product|products|article|articles|item|items|designation)$/],
  ['productId', /^(id|ref|reference|code) (du )?(produit|product|article)$|^(product id|sku)$/],
  ['quantity', /^(qte|qty|quantite|quantity|nombre|nb)$/],
  ['total', /^(total|prix|price|montant|amount|prix total|cod|a encaisser)$/],
  ['currency', /^(devise|currency|monnaie)$/],
  ['courier', /^(livreur|coursier|courier|driver|transporteur|delivery man)$/],
  ['trackingNumber', /(suivi|tracking|colis)/],
  ['deliveryCost', /(frais|cout|cost).*(livraison|delivery|shipping)|^(livraison|shipping)$/],
  ['assignedTo', /^(closer|agent|vendeur|operateur|operator|assigne a|assigned to)$/],
  ['customerNote', /(note|message|instruction).*(client|customer)/],
  ['source', /^(source|canal|channel|origine)$/],
  ['utmCampaign', /^(campagne|campaign|pub|ad)$/],
  ['sync', /^(synchro|sync|zuri)$/],
]
/** Zuri field a header most likely means (null: the seller's own column). */
export function guessSheetField(header: string, lang: 'fr' | 'en' = 'fr'): SheetField | null {
  const f = fold(header)
  if (!f) return null
  for (const key of SHEET_FIELDS) if (fold(SHEET_FIELD_LABEL[key].fr) === f || fold(SHEET_FIELD_LABEL[key].en) === f) return key
  void lang
  const h = header
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  for (const [key, re] of GUESS) if (re.test(h)) return key
  return null
}

/** Steps from one status to another through allowed transitions (closers may jump: new → delivered). */
export function statusPath(from: FulfillmentStatus, to: FulfillmentStatus): FulfillmentStatus[] | null {
  if (from === to) return []
  const prev = new Map<FulfillmentStatus, FulfillmentStatus>()
  const queue: FulfillmentStatus[] = [from]
  const seen = new Set<FulfillmentStatus>([from])
  while (queue.length) {
    const cur = queue.shift()!
    for (const next of FULFILLMENT_TRANSITIONS[cur]) {
      if (seen.has(next)) continue
      seen.add(next)
      prev.set(next, cur)
      if (next === to) {
        const path: FulfillmentStatus[] = [to]
        let p = cur
        while (p !== from) {
          path.unshift(p)
          p = prev.get(p)!
        }
        return path
      }
      queue.push(next)
    }
  }
  return null
}
