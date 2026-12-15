/**
 * - Hôte plateforme (PLATFORM_HOST, localhost) : les URLs portent le slug (/:slug/p/:id).
 * - Sous-domaine / domaine perso : hôte → slug via /stores/resolve, puis réécriture
 *   interne vers les mêmes pages (/p/:id → /:slug/p/:id).
 * - Cache HTML en périphérie (Cache API) pour le catalogue et la page de vente,
 *   avec une clé SANS paramètres (fbclid, utm, promo…) sinon chaque clic de pub serait un « miss ».
 */
import { env } from 'cloudflare:workers'
import { defineMiddleware, sequence } from 'astro:middleware'
import { isPlatformHost, normalizeHost, resolveHost } from './lib/resolve'
import { ApiError } from './lib/api'
import { visitorCurrency } from './lib/visitor-currency'

const PASS_THROUGH = /^\/(api\/|_astro\/|_server-islands\/|favicon|robots\.txt|404$|500$)/
// Pages de vente (identifiant prd_… ou ancien numérique) et catalogue. Jamais /apercu ni /order/….
const CACHEABLE = /^\/[^/]+(\/p\/(?:\d+|prd_[0-9A-Za-z]{8,32}))?\/?$/

function withSecurityHeaders(res: Response): Response {
  try {
    res.headers.set('x-content-type-options', 'nosniff')
    res.headers.set('referrer-policy', 'strict-origin-when-cross-origin')
    return res
  } catch {
    const copy = new Response(res.body, res)
    copy.headers.set('x-content-type-options', 'nosniff')
    copy.headers.set('referrer-policy', 'strict-origin-when-cross-origin')
    return copy
  }
}

const unavailable = (reason = '') =>
  new Response(
    '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Indisponible</title><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 16px;text-align:center"><h1>Boutique momentanément indisponible</h1><p>Réessayez dans quelques instants.</p><p><a href="">Réessayer</a></p></body></html>',
    { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '30', ...(reason ? { 'x-zuri-reason': reason } : {}) } },
  )

const main = defineMiddleware(async (ctx, next) => {
  const url = ctx.url
  const rawHost = ctx.request.headers.get('host') ?? url.host
  const host = normalizeHost(rawHost)
  ctx.locals.publicOrigin = `${url.protocol}//${rawHost}`

  // Une seule adresse par page (guide Google) : http vers https, www.zurisell.store vers zurisell.store.
  if (!import.meta.env.DEV && !/^(localhost|127\.|0\.0\.0\.0)/.test(host)) {
    const apex = env.PLATFORM_HOST && env.PLATFORM_HOST !== 'localhost' ? env.PLATFORM_HOST : 'zurisell.store'
    if (url.protocol === 'http:') return Response.redirect(`https://${rawHost}${url.pathname}${url.search}`, 301)
    if (host === `www.${apex}`) return Response.redirect(`https://${apex}${url.pathname}${url.search}`, 301)
  }
  ctx.locals.publicPath = url.pathname
  ctx.locals.hostSlug = null
  ctx.locals.storeBase = ''

  if (PASS_THROUGH.test(url.pathname)) return withSecurityHeaders(await next())

  let internalPath = url.pathname
  if (isPlatformHost(host)) {
    const first = url.pathname.split('/')[1]
    ctx.locals.storeBase = first ? `/${first}` : ''
  } else {
    let slug: string | null
    try {
      slug = await resolveHost(host)
    } catch (e) {
      // Why the shop could not be found (status and code from the API, or the network error): no personal data.
      const reason = e instanceof ApiError ? `api ${e.status} ${e.code ?? ''}` : String((e as Error)?.message ?? e)
      console.warn('[resolve]', host, reason)
      return unavailable(reason.replace(/[^\x20-\x7e]/g, '').slice(0, 120))
    }
    if (!slug) return withSecurityHeaders(await next('/404'))
    ctx.locals.hostSlug = slug
    // Lien « plateforme » ouvert sur le domaine de la boutique : on le garde tel quel.
    const prefixed = url.pathname === `/${slug}` || url.pathname.startsWith(`/${slug}/`)
    ctx.locals.storeBase = prefixed ? `/${slug}` : ''
    internalPath = prefixed ? url.pathname : `/${slug}${url.pathname === '/' ? '' : url.pathname}`
  }

  const render = () => (internalPath === url.pathname ? next() : next(internalPath + url.search))

  // A seller's draft preview never reads or fills the shared cache (the cache key ignores the query).
  const useCache = ctx.request.method === 'GET' && !url.searchParams.has('site_preview') && CACHEABLE.test(internalPath) && !import.meta.env.DEV && env.EDGE_CACHE !== 'off' && typeof caches !== 'undefined'
  if (!useCache) return withSecurityHeaders(await render())

  // Une copie par devise du visiteur (son choix ou celle de son pays) : les prix diffèrent d'une devise à l'autre.
  const cur = visitorCurrency(ctx.request)
  const key = new Request(`${url.protocol}//${host}${url.pathname}?cur=${cur.wanted ?? ''}&vcur=${cur.visitor ?? ''}`, { method: 'GET' })
  const cache = (caches as unknown as { default: Cache }).default
  try {
    const hit = await cache.match(key)
    if (hit) {
      const res = new Response(hit.body, hit)
      res.headers.set('x-edge-cache', 'HIT')
      return withSecurityHeaders(browserFresh(res))
    }
  } catch {
    /* Cache API indisponible (workers.dev, dev) */
  }
  const res = withSecurityHeaders(await render())
  if (res.status === 200 && /s-maxage/.test(res.headers.get('cache-control') ?? '')) {
    try {
      const copy = res.clone()
      ctx.locals.cfContext?.waitUntil(cache.put(key, copy).catch(() => {}))
    } catch {
      /* ignore */
    }
    res.headers.set('x-edge-cache', 'MISS')
  }
  return browserFresh(res)
})

/**
 * Pages: shared edge copy (s-maxage), but the browser must ask again every time. Otherwise Cloudflare's
 * browser TTL (4 h) keeps an old page on the phone and a currency change seems ignored until reloads.
 */
function browserFresh(res: Response): Response {
  if ((res.headers.get('content-type') ?? '').includes('text/html')) res.headers.set('cache-control', 'private, no-cache')
  return res
}

/** Environnement de test (zurisell.dev et ses sous-domaines) : jamais indexé. Reconnu à l'adresse, donc inactif en prod. */
const isDevHost = (host: string) => /(^|\.)zurisell\.dev$/.test(host)
const devNoindex = defineMiddleware(async (ctx, next) => {
  const res = await next()
  if (!isDevHost(normalizeHost(ctx.request.headers.get('host') ?? ctx.url.host))) return res
  try {
    res.headers.set('x-robots-tag', 'noindex, nofollow')
    return res
  } catch {
    const copy = new Response(res.body, res)
    copy.headers.set('x-robots-tag', 'noindex, nofollow')
    return copy
  }
})

export const onRequest = sequence(devNoindex, main)
