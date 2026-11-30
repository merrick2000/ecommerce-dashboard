/**
 * Ce que l'on sait du client d'une commande, pour le vendeur : pays et ville (visite sur la page, vue par
 * Cloudflare), appareil, navigateur, d'où il venait, combien de fois il est venu, et pays de son numéro.
 */
import { and, asc, eq, lte, or, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { pageEvents, type Order } from '../db/schema'
import { DIAL } from './notify'

export interface OrderInsights {
  country: string | null
  city: string | null
  region: string | null
  device: string | null
  os: string | null
  browser: string | null
  phoneCountry: string | null
  firstSeenAt: string | null
  firstReferrer: string | null
  firstUtm: { source: string | null; medium: string | null; campaign: string | null } | null
  visits: number
  pageViews: number
}

/** Système et navigateur lus dans l'identifiant du navigateur (User-Agent), sans dépendance. */
export function parseUserAgent(ua: string | null | undefined): { os: string | null; browser: string | null } {
  if (!ua) return { os: null, browser: null }
  const os = /iPhone|iPad|iPod/.test(ua)
    ? 'iOS'
    : /Android/.test(ua)
      ? `Android${/Android (\d+)/.exec(ua)?.[1] ? ` ${/Android (\d+)/.exec(ua)![1]}` : ''}`
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS X|Macintosh/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : null
  const browser = /FBAN|FBAV|FB_IAB/.test(ua)
    ? 'Facebook (navigateur intégré)'
    : /Instagram/.test(ua)
      ? 'Instagram (navigateur intégré)'
      : /musical_ly|TikTok|BytedanceWebview/.test(ua)
        ? 'TikTok (navigateur intégré)'
        : /WhatsApp/.test(ua)
          ? 'WhatsApp'
          : /OPR\/|Opera/.test(ua)
            ? 'Opera'
            : /Edg\//.test(ua)
              ? 'Edge'
              : /SamsungBrowser/.test(ua)
                ? 'Samsung Internet'
                : /Firefox|FxiOS/.test(ua)
                  ? 'Firefox'
                  : /Chrome|CriOS/.test(ua)
                    ? 'Chrome'
                    : /Safari/.test(ua)
                      ? 'Safari'
                      : null
  return { os, browser }
}

/** Pays d'un numéro international (+229…) : indicatif le plus long ; à indicatif partagé (+1), le pays de la boutique s'il correspond. */
export function phoneCountry(phone: string | null | undefined, storeCountry?: string): string | null {
  const digits = (phone ?? '').replace(/\D/g, '')
  if (!phone?.trim().startsWith('+') || digits.length < 8) return null
  if (storeCountry && DIAL[storeCountry] && digits.startsWith(DIAL[storeCountry]!)) return storeCountry
  let best: [string, string] | null = null
  for (const [cc, dial] of Object.entries(DIAL)) if (digits.startsWith(dial) && (!best || dial.length > best[1].length)) best = [cc, dial]
  return best?.[0] ?? null
}

export async function orderInsights(order: Order, storeCountry?: string): Promise<OrderInsights> {
  const ua = parseUserAgent(order.trackingContext?.userAgent)
  const who = [order.visitorId ? eq(pageEvents.visitorId, order.visitorId) : null, order.sessionId ? eq(pageEvents.sessionId, order.sessionId) : null].filter((x) => x !== null)
  const base: OrderInsights = { country: null, city: null, region: null, device: null, ...ua, phoneCountry: phoneCountry(order.customerPhone, storeCountry), firstSeenAt: null, firstReferrer: null, firstUtm: null, visits: 0, pageViews: 0 }
  if (!who.length) return base
  const where = and(eq(pageEvents.storeId, order.storeId), who.length > 1 ? or(...who) : who[0], lte(pageEvents.createdAt, new Date(order.createdAt.getTime() + 3600_000)))
  const [first, last, totals] = await Promise.all([
    db.select().from(pageEvents).where(where).orderBy(asc(pageEvents.createdAt)).limit(1),
    db.select().from(pageEvents).where(and(where, dsql`${pageEvents.country} is not null`)).orderBy(dsql`${pageEvents.createdAt} desc`).limit(1),
    db
      .select({ visits: dsql<number>`count(distinct ${pageEvents.sessionId})::int`, views: dsql<number>`count(*) filter (where ${pageEvents.eventType} = 'page_view')::int` })
      .from(pageEvents)
      .where(where),
  ])
  const f = first[0]
  const l = last[0]
  return {
    ...base,
    country: l?.country ?? null,
    city: l?.city ?? null,
    region: l?.region ?? null,
    device: l?.deviceType ?? f?.deviceType ?? null,
    firstSeenAt: f?.createdAt.toISOString() ?? null,
    firstReferrer: f?.referrer ?? null,
    firstUtm: f && (f.utmSource || f.utmMedium || f.utmCampaign) ? { source: f.utmSource, medium: f.utmMedium, campaign: f.utmCampaign } : null,
    visits: totals[0]?.visits ?? 0,
    pageViews: totals[0]?.views ?? 0,
  }
}
