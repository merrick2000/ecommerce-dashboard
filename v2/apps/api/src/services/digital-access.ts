/**
 * Accès aux produits digitaux d'une commande payée.
 *
 * - Page d'accès : au premier clic sur « Accéder », la page s'ouvre pour DIGITAL_ACCESS_MINUTES minutes,
 *   puis se referme (un lien partagé ne sert plus). Le client peut toujours recevoir le contenu par email.
 * - Email : le contenu complet (texte libre, liens, boutons) et des liens de téléchargement signés,
 *   valables EMAIL_LINK_DAYS jours, qui passent par l'API (jamais l'adresse du fichier stocké).
 * - Le vendeur peut rouvrir l'accès (renvoi, copie du lien, WhatsApp) : la fenêtre repart de zéro.
 */
import { DIGITAL_ACCESS_MINUTES } from '@zuri/shared'
import { createHmac } from 'node:crypto'
import { and, eq, inArray } from 'drizzle-orm'
import { db } from '../db/client'
import { orderItems, products, type Order } from '../db/schema'
import { env } from '../lib/env'
import { safeEqual } from '../lib/crypto'
import { signedUrl } from './storage'

export const EMAIL_LINK_DAYS = 30
const WINDOW_MS = DIGITAL_ACCESS_MINUTES * 60_000

export interface DigitalItem {
  productId: string
  name: string
  /** Fichier à télécharger ou lien externe (null : contenu seul). */
  url: string | null
  external: boolean
  /** Texte libre du vendeur (HTML nettoyé). */
  content: string | null
}

/** État de la fenêtre d'accès d'une commande. */
export function accessState(order: Pick<Order, 'accessOpenedAt'>, now = Date.now()) {
  const openedAt = order.accessOpenedAt ? new Date(order.accessOpenedAt) : null
  const expiresAt = openedAt ? new Date(openedAt.getTime() + WINDOW_MS) : null
  return { minutes: DIGITAL_ACCESS_MINUTES, openedAt, expiresAt, expired: !!expiresAt && expiresAt.getTime() <= now }
}

/** a***@gmail.com : pour dire au client où part l'email sans afficher l'adresse en entier. */
export const maskEmail = (email: string | null | undefined) => {
  if (!email) return null
  const [u, d] = email.split('@')
  return u && d ? `${u.slice(0, 1)}${'*'.repeat(Math.min(Math.max(u.length - 1, 2), 6))}@${d}` : null
}

const sign = (token: string, productId: string, exp: number) => createHmac('sha256', env.APP_KEY).update(`dl:${token}:${productId}:${exp}`).digest('base64url')

/** Lien de téléchargement pour l'email : vérifié puis redirigé vers une adresse signée de courte durée. */
export function emailFileUrl(token: string, productId: string): string {
  const exp = Math.floor(Date.now() / 1000) + EMAIL_LINK_DAYS * 86400
  return `${env.APP_URL.replace(/\/$/, '')}/api/v1/orders/${token}/file/${encodeURIComponent(productId)}?exp=${exp}&sig=${sign(token, productId, exp)}`
}

export function verifyFileLink(token: string, productId: string, exp: number, sig: string): boolean {
  return Number.isFinite(exp) && exp * 1000 > Date.now() && safeEqual(sig, sign(token, productId, exp))
}

/** Produits digitaux d'une commande (lignes, order bump, upsells ; un pack livre chacun de ses produits). */
export async function digitalItems(order: Pick<Order, 'id' | 'accessToken'>, mode: 'page' | 'email'): Promise<DigitalItem[]> {
  const lines = await db.select({ productId: orderItems.productId, bundle: orderItems.bundle }).from(orderItems).where(and(eq(orderItems.orderId, order.id), eq(orderItems.productType, 'digital')))
  const ids = [...new Set(lines.flatMap((l) => (l.bundle?.length ? l.bundle.map((b) => b.productId) : l.productId ? [l.productId] : [])))]
  if (!ids.length) return []
  const rows = await db.select({ productId: products.id, name: products.name, delivery: products.delivery }).from(products).where(inArray(products.id, ids))
  return rows.flatMap((r): DigitalItem[] => {
    const d = r.delivery
    if (!d) return []
    const content = d.content?.trim() ? d.content : null
    if (d.type === 'content') return [{ productId: r.productId, name: r.name, url: null, external: false, content }]
    if (d.type === 'external_url') return [{ productId: r.productId, name: r.name, url: d.url, external: true, content }]
    const url = d.filePath ? (mode === 'page' ? signedUrl(d.filePath, 1800) : emailFileUrl(order.accessToken, r.productId)) : null
    return url || content ? [{ productId: r.productId, name: r.name, url, external: false, content }] : []
  })
}

/** Fichier d'un produit de la commande (lien de l'email). */
export async function fileForProduct(order: Pick<Order, 'id'>, productId: string): Promise<string | null> {
  const items = await digitalItems({ id: order.id, accessToken: '' }, 'page')
  return items.find((i) => i.productId === productId && !i.external)?.url ?? null
}
