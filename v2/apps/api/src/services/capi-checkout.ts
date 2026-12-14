/**
 * InitiateCheckout sent to Meta (Conversions API) by the worker, with the same event_id as the browser pixel
 * (Meta deduplicates). The visitor's request only queues it: no Meta round trip, no database read there.
 */
import { and, eq } from 'drizzle-orm'
import { db } from '../db/client'
import { checkoutSettings, products, stores } from '../db/schema'
import type { JobPayloads } from '../jobs/queue'
import { decrypt } from '../lib/crypto'
import { sendCapiEvent } from './notify'
import { displayPrice } from './pricing'

export async function sendCheckoutCapi(j: JobPayloads['capi.checkout']) {
  const [cfg] = await db.select().from(checkoutSettings).where(eq(checkoutSettings.storeId, j.storeId)).limit(1)
  if (!cfg?.facebookPixelId || !cfg.facebookAccessTokenEnc) return
  const [row] = await db.select({ p: products, s: stores }).from(products).innerJoin(stores, eq(stores.id, products.storeId)).where(and(eq(products.id, j.productId), eq(products.storeId, j.storeId))).limit(1)
  if (!row) return
  const price = displayPrice(row.p, row.s.currency)
  await sendCapiEvent({
    storeId: j.storeId,
    logMode: 'errors',
    pixelId: cfg.facebookPixelId,
    accessToken: decrypt(cfg.facebookAccessTokenEnc),
    testEventCode: cfg.facebookTestEventCode,
    eventName: 'InitiateCheckout',
    eventId: j.eventId,
    eventTime: new Date(j.at),
    sourceUrl: j.url,
    value: price.effective,
    currency: price.currency,
    user: { country: row.s.country, ip: j.ip, userAgent: j.userAgent, fbp: j.fbp, fbc: j.fbc },
    contentIds: [row.p.id],
    contentName: row.p.name,
  })
}
