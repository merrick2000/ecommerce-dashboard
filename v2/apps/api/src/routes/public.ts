/**
 * API publique consommée par le storefront (/api/v1). Aucune authentification :
 * chaque route ne renvoie que ce qu'un visiteur a le droit de voir.
 */
import { productSiteHeader, publicSite, sitePagePaths } from '../services/store-site'
import { COUNTRY_CURRENCY, formatEventDate, funnelAnswerSchema, manualMethodsFor, NATIVE_PROVIDERS, parseOrderForm, productIdSchema, publicOrderCreateSchema, storeIdSchema } from '@zuri/shared'
import { countryOfPhone } from '@zuri/shared/lang'
import { and, asc, desc, eq, gte, inArray, isNull, sql as dsql } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db/client'
import { checkoutSettings, deliveryZones, downloads, leads, orderItems, orders, pageEvents, paymentAccounts, productVariants, products, promoCodes, stores } from '../db/schema'
import type { AppEnv } from '../lib/context'
import { sha256 } from '../lib/crypto'
import { env } from '../lib/env'
import { badRequest, HttpError, notFound } from '../lib/errors'
import { clientIp, limitOrThrow, perToken, rateLimit } from '../lib/rate-limit'
import { recordTrack } from '../services/track-buffer'
import { v } from '../lib/validate'
import { answerFunnelOffer, createPublicOrder, normalizePhone } from '../services/orders'
import { arrivalEvent } from '../jobs/handlers'
import { enqueue } from '../jobs/queue'
import { poAccount } from '../services/po'
import { accessState, digitalItems, fileForProduct, maskEmail, verifyFileLink } from '../services/digital-access'
import { normalizeTicketCode, orderTickets, placesLeft } from '../services/tickets'
import { rateBetween, rates } from '../services/fx'
import { planForStore, storeCartAllowed, storeOverPlan, storeOwner } from '../services/platform'
import { hasOnlinePayment } from '../payments/service'
import { referralCodeFor } from '../services/referrals'
import { displayPrice, evaluatePromoCode, roundMoney } from '../services/pricing'
import { chooseCurrency, storeCurrencyMenu, convertProduct, convertPromoRule, convertVariant, liveRate, orderCurrency } from '../services/visitor-currency'
import { publicUrl, signedUrl } from '../services/storage'
import { storeCatalog } from '../services/catalog-feed'
import { checkPreviewToken } from '../services/preview'
import { DEFAULT_CHECKOUT, withCheckoutDefaults } from './stores'
import { popupsForProduct } from '../services/marketing-popups'

/**
 * Position approximative transmise par le relais de la boutique (Cloudflare connaît la ville de chaque visiteur).
 * Coordonnées arrondies à 2 décimales (~1 km) : assez pour le globe, jamais une adresse.
 */
function geoOf(header: (name: string) => string | undefined) {
  const text = (n: string) => {
    const raw = header(n)
    if (!raw) return null
    try {
      return decodeURIComponent(raw).trim().slice(0, 120) || null
    } catch {
      return null
    }
  }
  const coord = (n: string, max: number) => {
    const x = Number(header(n))
    return header(n) && Number.isFinite(x) && Math.abs(x) <= max ? Math.round(x * 100) / 100 : null
  }
  const lat = coord('x-geo-lat', 90)
  const lon = coord('x-geo-lon', 180)
  return { city: text('x-geo-city'), region: text('x-geo-region'), lat: lat !== null && lon !== null ? lat : null, lon: lat !== null && lon !== null ? lon : null }
}

const EVENT_TYPES = [
  'page_view', 'page_leave', 'scroll_25', 'scroll_50', 'scroll_75', 'scroll_100', 'cta_click', 'form_focus',
  'checkout_initiate', 'order_created', 'payment_started', 'payment_completed', 'js_error', 'video_play', 'whatsapp_click', 'offer_select',
  'popup_view', 'popup_click', 'popup_lead', 'popup_close',
] as const
const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|headless|lighthouse|pingdom|uptime|curl|wget|python|axios|node-fetch|go-http/i

async function storeBySlug(slug: string) {
  const [store] = await db.select().from(stores).where(eq(stores.slug, slug)).limit(1)
  if (!store) throw notFound('Boutique')
  if (store.closedAt) throw new HttpError(410, 'Cette boutique est fermée', 'store_closed')
  // Beyond the owner's plan: shown paused (nothing deleted) until the owner pays again.
  if (store.status !== 'paused' && (await storeOverPlan(store.id))) return { ...store, status: 'paused' as const, pauseMessage: null }
  return store
}

/** Adresse officielle d'une boutique (une seule URL par contenu) : domaine perso vérifié, sinon son sous-domaine. */
const canonicalHost = (s: typeof stores.$inferSelect) => (s.customDomain && s.customDomainVerifiedAt ? s.customDomain : `${s.subdomain || s.slug}.${env.BASE_DOMAIN ?? 'zurisell.store'}`)
const publicStoreBase = (s: typeof stores.$inferSelect) => ({ id: s.id, status: s.status, pauseMessage: s.pauseMessage, name: s.name, slug: s.slug, currency: s.currency, locale: s.locale, country: s.country, supportPhone: s.supportPhone, supportEmail: s.supportEmail, canonicalHost: canonicalHost(s) })

/**
 * Mention « Boutique créée avec Zuri » en bas de la boutique : affichée sauf si le vendeur l'a retirée ET que sa
 * formule le permet (Pro, Business). Le lien porte le code de parrainage du propriétaire : une inscription venue
 * de sa boutique lui est attribuée. Mis en cache 5 minutes par boutique.
 */
const brandingCache = new Map<string, { at: number; value: { show: boolean; ref: string | null } }>()
async function brandingFor(s: typeof stores.$inferSelect) {
  // Clé avec le réglage du vendeur : le changer s'applique tout de suite.
  const key = `${s.id}:${s.hideBranding}`
  const hit = brandingCache.get(key)
  if (hit && Date.now() - hit.at < 5 * 60_000) return hit.value
  let show = true
  let ref: string | null = null
  try {
    const owner = await storeOwner(s.id)
    if (s.hideBranding) show = !(await planForStore(s.id)).features.removeBranding
    if (show && owner) ref = await referralCodeFor(owner.id)
  } catch {
    /* en cas d'erreur, la mention reste affichée sans parrainage */
  }
  const value = { show, ref }
  brandingCache.set(key, { at: Date.now(), value })
  return value
}
/** Microsoft Clarity du vendeur (s'il en a mis un), chargé sur toutes les pages de sa boutique. */
async function clarityFor(storeId: string): Promise<string | null> {
  const [row] = await db.select({ id: checkoutSettings.clarityProjectId }).from(checkoutSettings).where(eq(checkoutSettings.storeId, storeId)).limit(1)
  return row?.id ?? null
}
const publicStore = async (s: typeof stores.$inferSelect) => {
  const [branding, clarity] = await Promise.all([brandingFor(s), clarityFor(s.id).catch(() => null)])
  return { ...publicStoreBase(s), branding, clarity }
}

/**
 * Données publiques des liens d'un produit : contenu du pack et offres du tunnel
 * (nom, image, prix normal pour afficher l'économie). Rien d'autre ne sort (ni coût, ni stock exact).
 */
async function publicLinks(store: typeof stores.$inferSelect, product: typeof products.$inferSelect, money: { current: string; fx: number } = { current: store.currency, fx: 1 }) {
  // Montants du pack et du tunnel dans la devise affichée (taux du jour : ce sont des prix de la boutique).
  const cv = (n: number) => (money.fx === 1 ? n : roundMoney(n * money.fx, money.current))
  const bundleItems = product.bundle?.items ?? []
  const f = product.funnel
  const offers = f ? [f.bump, ...f.upsells.flatMap((u) => [u, u.downsell])].filter((o): o is NonNullable<typeof o> => !!o) : []
  const ids = [...new Set([...bundleItems.map((i) => i.productId), ...offers.map((o) => o.productId)])]
  if (!ids.length) return { bundle: null, funnel: null }
  const rows = await db.select().from(products).where(and(eq(products.storeId, store.id), inArray(products.id, ids)))
  const vIds = [...bundleItems, ...offers].map((x) => x.variantId).filter((v): v is number => typeof v === 'number')
  const vars = vIds.length ? await db.select().from(productVariants).where(inArray(productVariants.id, vIds)) : []
  const byId = new Map(rows.map((r) => [r.id, r]))
  const stockOk = (p: typeof products.$inferSelect, variantId: number | null, need: number) => {
    if (p.type !== 'physical' || !p.trackInventory) return true
    const v = variantId ? vars.find((x) => x.id === variantId) : null
    const stock = v ? v.stock : p.stock
    return stock == null || stock >= need
  }
  const bundle = bundleItems.length
    ? {
        items: bundleItems
          .map((i) => {
            const p = byId.get(i.productId)
            if (!p) return null
            const v = i.variantId ? vars.find((x) => x.id === i.variantId) : null
            return { productId: p.id, name: v ? `${p.name} (${v.name})` : p.name, quantity: i.quantity, image: publicUrl(p.thumbnail ?? p.coverImage), price: cv(displayPrice(p, store.currency, v ?? null).effective) }
          })
          .filter((x): x is NonNullable<typeof x> => !!x),
        inStock: bundleItems.every((i) => {
          const p = byId.get(i.productId)
          return !!p && stockOk(p, i.variantId, i.quantity)
        }),
      }
    : null
  const pub = (o: NonNullable<(typeof offers)[number]>) => {
    const p = byId.get(o.productId)
    if (!p || !stockOk(p, o.variantId, 1)) return null
    const v = o.variantId ? vars.find((x) => x.id === o.variantId) : null
    const regular = cv(displayPrice(p, store.currency, v ?? null).effective)
    const price = cv(o.price)
    return { id: o.id, title: o.title, text: o.text, price, regularPrice: regular > price ? regular : null, productName: v ? `${p.name} (${v.name})` : p.name, image: publicUrl(o.image ?? p.thumbnail ?? p.coverImage), acceptLabel: o.acceptLabel || null, declineLabel: o.declineLabel || null }
  }
  const funnel = f
    ? {
        bump: f.bump ? pub(f.bump) : null,
        upsells: f.upsells.map((u) => ({ ...pub(u), downsell: u.downsell ? pub(u.downsell) : null })).filter((u) => u.id),
        thankYou: f.thankYou,
      }
    : null
  return { bundle, funnel }
}

type ProductRow = typeof products.$inferSelect

/** Product cards of a list (catalog, shop, category): stock, variants, price in the visitor's currency. */
async function productCards(store: Parameters<typeof publicStore>[0], rows: ProductRow[], cur: { wanted?: string; visitor?: string }) {
  if (!rows.length) return []
  // Produits à variantes : on passe par leur page pour choisir (taille, couleur…) avant d'ajouter au panier.
  const activeVariants = await db.select({ id: productVariants.productId, stock: productVariants.stock }).from(productVariants).where(and(inArray(productVariants.productId, rows.map((r) => r.id)), eq(productVariants.isActive, true)))
  const withVariants = new Set(activeVariants.map((v) => v.id))
  // Out of stock (tracked stock at 0, every variant included): no "add to cart" on the catalog.
  const inStock = (p: ProductRow) => p.type !== 'physical' || !p.trackInventory || (withVariants.has(p.id) ? activeVariants.some((v) => v.id === p.id && (v.stock == null || v.stock > 0)) : p.stock == null || p.stock > 0)
  // Prix dans la devise du visiteur, produit par produit (ceux qui ne s'y vendent pas restent dans la devise de la boutique).
  const hasOrchestrator = rows.some((p) => p.payment.method === 'native') ? Boolean(await poAccount(store.id)) : false
  const r = await rates()
  return Promise.all(
    rows.map(async (p) => {
      const m = await chooseCurrency(store, p, { wanted: cur.wanted, visitor: cur.visitor, hasOrchestrator, r })
      const available = inStock(p)
      return { id: p.id, type: p.type, name: p.name, category: p.category, hasVariants: withVariants.has(p.id), inStock: available, backorder: !available && p.allowBackorder, paymentMethod: p.payment.method, thumbnail: publicUrl(p.thumbnail ?? p.coverImage), price: displayPrice(convertProduct(p, m.factor, m.current), m.current) }
    }),
  )
}

/** Store-wide currency menu of the site header (all active products, light query). */
async function currencyMenuFor(store: Parameters<typeof publicStore>[0], wanted?: string, visitor?: string) {
  const items = await db.select({ payment: products.payment, currencyPrices: products.currencyPrices }).from(products).where(and(eq(products.storeId, store.id), eq(products.isActive, true)))
  const hasOrchestrator = items.some((p) => p.payment.method === 'native') ? Boolean(await poAccount(store.id)) : false
  return storeCurrencyMenu(store, items, { wanted, visitor, hasOrchestrator })
}

export const publicRoutes = new Hono<AppEnv>()
  /** Résolution sous-domaine / domaine perso → slug (appelé par le Worker/middleware). */
  // Taux du jour depuis une devise vers celles des pays servis : prix indicatif dans la devise du visiteur
  // sur le formulaire de commande (même source que Payment Orchestrator, qui fixe le montant débité).
  /** Ticket QR code (PNG, for emails and the order page). Only well-formed ticket codes: not a general QR service. */
  .get('/qr/:file{[0-9A-Za-z-]{10,11}\\.png}', async (c) => {
    const code = normalizeTicketCode(c.req.param('file').replace(/\.png$/, ''))
    if (!code) return c.json({ error: 'Code invalide', code: 'bad_code' }, 404)
    const QR = await import('qrcode')
    const png = await QR.toBuffer(code, { type: 'png', errorCorrectionLevel: 'M', margin: 2, width: 360, color: { dark: '#111827', light: '#ffffff' } })
    return c.body(new Uint8Array(png), 200, { 'content-type': 'image/png', 'cache-control': 'public, max-age=31536000, immutable' })
  })
  .get('/fx', v('query', z.object({ from: z.string().regex(/^[A-Z]{3}$/) })), async (c) => {
    const { from } = c.req.valid('query')
    const r = await rates()
    if (!r[from]) return c.json({ from, rates: {}, countryCurrency: COUNTRY_CURRENCY })
    const targets = [...new Set(Object.values(COUNTRY_CURRENCY))].filter((x) => x !== from && r[x])
    c.header('Cache-Control', 'public, max-age=3600')
    return c.json({ from, rates: Object.fromEntries(targets.map((x) => [x, Number(rateBetween(r, from, x).toPrecision(8))])), countryCurrency: COUNTRY_CURRENCY })
  })
  .get('/stores/resolve', v('query', z.object({ host: z.string().max(255) })), async (c) => {
    const host = c.req.valid('query').host.toLowerCase().split(':')[0]!
    const suffix = `.${env.BASE_DOMAIN}`
    const [store] = host.endsWith(suffix)
      ? await db.select({ slug: stores.slug }).from(stores).where(eq(stores.subdomain, host.slice(0, -suffix.length))).limit(1)
      : await db
          .select({ slug: stores.slug })
          .from(stores)
          .where(and(eq(stores.customDomain, host), dsql`${stores.customDomainVerifiedAt} is not null`))
          .limit(1)
    c.header('Cache-Control', 'public, max-age=300')
    if (!store) return c.json({ slug: null }, 404)
    return c.json({ slug: store.slug })
  })
  /** Catalogue normalisé (flux Google Merchant / Meta, format Shopify, données structurées) : produits actifs. */
  .get('/stores/:slug/catalog', async (c) => {
    const store = await storeBySlug(c.req.param('slug'))
    c.header('Cache-Control', 'public, max-age=300, stale-while-revalidate=900')
    const items = store.status === 'active' ? await storeCatalog(store) : []
    // Pages of a published store site (beta), listed in the store sitemap.
    const categories = store.status === 'active' ? (await db.select({ category: products.category }).from(products).where(and(eq(products.storeId, store.id), eq(products.isActive, true)))).map((r) => r.category).filter((x): x is string => !!x) : []
    return c.json({ store: await publicStore(store), items, site: store.status === 'active' ? await sitePagePaths(store.id, categories) : { paths: [], publishedAt: null } })
  })
  .get('/stores/:slug', async (c) => {
    const store = await storeBySlug(c.req.param('slug'))
    // lite=1: everything but the product list (pages of a store site that page through products on their own).
    const lite = c.req.query('lite') === '1'
    const rows = lite ? [] : await db.select().from(products).where(and(eq(products.storeId, store.id), eq(products.isActive, true))).orderBy(desc(products.createdAt))
    const [cfg] = await db.select({ settings: checkoutSettings.settings }).from(checkoutSettings).where(eq(checkoutSettings.storeId, store.id)).limit(1)
    // Store site (beta): published home sections, or the draft when the seller previews it (never cached then).
    const site = await publicSite(store.id, c.req.query('site_preview'))
    c.header('Cache-Control', site?.preview ? 'no-store' : 'public, max-age=60, stale-while-revalidate=300')
    return c.json({
      store: await publicStore(store),
      site,
      primaryColor: cfg?.settings.primaryColor ?? DEFAULT_CHECKOUT.primaryColor,
      cartEnabled: Boolean(cfg?.settings.cart?.enabled) && (await storeCartAllowed(store.id)),
      catalogButtons: cfg?.settings.cart?.catalogButtons ?? 'cart',
      products: await productCards(store, rows, { wanted: c.req.query('cur'), visitor: c.req.query('vcur') }),
      currencyMenu: await currencyMenuFor(store, c.req.query('cur'), c.req.query('vcur')),
    })
  })
  /** Products of a store, one page at a time (shop and category pages of a store site), newest first. */
  .get('/stores/:slug/products', v('query', z.object({ category: z.string().trim().max(60).optional(), page: z.coerce.number().int().min(1).max(10_000).default(1), pageSize: z.coerce.number().int().min(1).max(48).default(24), cur: z.string().optional(), vcur: z.string().optional() })), async (c) => {
    const store = await storeBySlug(c.req.param('slug'))
    const { category, page, pageSize, cur, vcur } = c.req.valid('query')
    const where = and(eq(products.storeId, store.id), eq(products.isActive, true), category ? eq(products.category, category) : undefined)
    const [{ total } = { total: 0 }] = await db.select({ total: dsql<number>`count(*)::int` }).from(products).where(where)
    const rows = await db.select().from(products).where(where).orderBy(desc(products.createdAt), desc(products.id)).limit(pageSize).offset((page - 1) * pageSize)
    const cats = await db.selectDistinct({ category: products.category }).from(products).where(and(eq(products.storeId, store.id), eq(products.isActive, true)))
    c.header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300')
    return c.json({
      items: await productCards(store, rows, { wanted: cur, visitor: vcur }),
      total,
      page,
      pageSize,
      pages: Math.max(1, Math.ceil(total / pageSize)),
      categories: cats.map((r) => r.category).filter((x): x is string => !!x).sort((a, b) => a.localeCompare(b)),
    })
  })
  /** Panier : lignes recalculées avec les prix et la disponibilité réels (le navigateur ne garde que les identifiants). */
  .post(
    '/cart/lines',
    rateLimit({ key: 'cart', limit: 600, windowSec: 300 }),
    v('json', z.object({ storeSlug: z.string().max(60), currency: z.string().regex(/^[A-Z]{3}$/).optional(), items: z.array(z.object({ productId: productIdSchema, variantId: z.coerce.number().int().positive().nullable().optional(), quantity: z.coerce.number().int().min(1).max(50).default(1) })).max(20) })),
    async (c) => {
      const { storeSlug, items, currency } = c.req.valid('json')
      const store = await storeBySlug(storeSlug)
      const hasOrchestrator = currency && currency !== store.currency ? Boolean(await poAccount(store.id)) : false
      const ids = [...new Set(items.map((i) => i.productId))]
      const rows = ids.length ? await db.select().from(products).where(and(inArray(products.id, ids), eq(products.storeId, store.id))) : []
      const vids = items.map((i) => i.variantId).filter((x): x is number => !!x)
      const vrows = vids.length ? await db.select().from(productVariants).where(inArray(productVariants.id, vids)) : []
      return c.json(
        await Promise.all(items.map(async (i) => {
          const p = rows.find((r) => r.id === i.productId)
          const v = i.variantId ? vrows.find((x) => x.id === i.variantId && x.productId === i.productId) : undefined
          if (!p) return { productId: i.productId, variantId: i.variantId ?? null, available: false }
          // Out of stock items cannot be bought from the cart (a reservation goes through the product page alone).
          const stockLeft = p.type === 'physical' && p.trackInventory ? (v ? v.stock : i.variantId ? null : p.stock) : null
          const outOfStock = stockLeft != null && stockLeft < (p.type === 'physical' ? i.quantity : 1)
          const available = Boolean(p.isActive && (!i.variantId || v?.isActive)) && !outOfStock
          // Même devise que la commande en cours (si ce produit s'y vend), sinon celle de la boutique.
          const m = await orderCurrency(store, p, currency, hasOrchestrator)
          const price = displayPrice(convertProduct(p, m.factor, m.current), m.current, convertVariant(v, m.factor, m.current))
          const quantity = p.type === 'physical' ? i.quantity : 1
          return {
            productId: p.id,
            variantId: v?.id ?? null,
            name: p.name,
            variantName: v?.name ?? null,
            image: publicUrl(p.thumbnail ?? p.coverImage),
            type: p.type,
            paymentMethod: p.payment.method,
            unitPrice: price.effective,
            quantity,
            total: Math.round(price.effective * quantity * 100) / 100,
            currency: price.currency,
            available,
            outOfStock,
          }
        })),
      )
    },
  )
  /** Tout ce qu'il faut pour afficher une page de vente. */
  .get('/checkout/:slug/:productId', v('param', z.object({ slug: z.string(), productId: z.string().max(40) })), async (c) => {
    const { slug, productId } = c.req.valid('param')
    const store = await storeBySlug(slug)
    // Ancien lien numérique (/p/123, pubs de Sellit v1) : on retrouve le produit par son ancien numéro.
    // Le storefront voit que product.id diffère de l'URL et redirige (301) vers la nouvelle adresse.
    const byId = /^\d{1,10}$/.test(productId) ? eq(products.legacyId, Number(productId)) : eq(products.id, productId)
    // Aperçu depuis le tableau de bord (jeton signé) : produit visible même s'il n'est pas en vente.
    const preview = checkPreviewToken(productId, c.req.query('preview'))
    const [product] = await db.select().from(products).where(and(byId, eq(products.storeId, store.id), preview ? undefined : eq(products.isActive, true))).limit(1)
    if (!product) throw notFound('Produit')
    const [cfg, variants, zones, providers] = await Promise.all([
      db.select().from(checkoutSettings).where(eq(checkoutSettings.storeId, store.id)).limit(1).then((r) => r[0]),
      // Variants: physical options, or the ticket types of an event (VIP, Standard...).
      product.type === 'physical' || product.event ? db.select().from(productVariants).where(and(eq(productVariants.productId, product.id), eq(productVariants.isActive, true))).orderBy(asc(productVariants.position)) : [],
      product.type === 'physical'
        ? db
            .select({ id: deliveryZones.id, name: deliveryZones.name, country: deliveryZones.country, cities: deliveryZones.cities, fee: deliveryZones.fee, freeAbove: deliveryZones.freeAbove, codAllowed: deliveryZones.codAllowed, etaLabel: deliveryZones.etaLabel })
            .from(deliveryZones)
            .where(and(eq(deliveryZones.storeId, store.id), eq(deliveryZones.isActive, true)))
            .orderBy(asc(deliveryZones.position))
        : [],
      db.select({ provider: paymentAccounts.provider }).from(paymentAccounts).where(and(eq(paymentAccounts.storeId, store.id), eq(paymentAccounts.enabled, true))),
    ])
    // Payment Orchestrator (compte de la boutique, ou de la plateforme pour le super admin) : passe avant les autres moyens.
    const poAcc = product.payment.method === 'native' ? await poAccount(store.id) : null
    const onlinePaymentEnabled = Boolean(poAcc) || (providers.some((p) => (NATIVE_PROVIDERS as readonly string[]).includes(p.provider)) && (await hasOnlinePayment(store.id)))
    // Devise du visiteur : son choix (cur) ou celle de son pays (vcur), si le produit s'y vend (voir visitor-currency).
    const money = await chooseCurrency(store, product, { wanted: c.req.query('cur'), visitor: c.req.query('vcur'), hasOrchestrator: Boolean(poAcc) })
    const sold = convertProduct(product, money.factor, money.current)
    const zoneMoney = (n: number | null) => (n == null || money.fx === 1 ? n : roundMoney(Number(n) * money.fx, money.current))
    const { bundle, funnel } = await publicLinks(store, product, money)
    c.header('Cache-Control', preview ? 'private, no-store' : 'public, max-age=30, stale-while-revalidate=120')
    return c.json({
      store: await publicStore(store),
      // Store site (beta): logo, theme and menu shown on top of the product page.
      site: await productSiteHeader(store.id),
      currencyMenu: await currencyMenuFor(store, c.req.query('cur'), c.req.query('vcur')),
      preview,
      product: {
        id: product.id,
        type: product.type,
        name: product.name,
        /** Référence (SKU, sinon identifiant) : données structurées et catalogues. */
        sku: product.sku || product.id,
        updatedAt: product.updatedAt,
        isActive: product.isActive,
        description: product.description,
        coverImage: publicUrl(product.coverImage),
        thumbnail: publicUrl(product.thumbnail),
        price: displayPrice(sold, money.current),
        promo: sold.promo,
        compareAtPrice: sold.compareAtPrice,
        offers: sold.offers,
        content: {
          ...product.content,
          gallery: product.content.gallery.map((g) => publicUrl(g)),
          // Page libre : seule la version nettoyée sort (jamais le HTML d'origine du vendeur).
          customPage: product.content.customPage?.enabled ? { enabled: true, html: product.content.customPage.html, css: product.content.customPage.css, fonts: product.content.customPage.fonts, tailwind: product.content.customPage.tailwind, source: '' } : null,
        },
        payment: {
          method: product.payment.method,
          // Seuls les liens publics sortent ; les identifiants Chariow/Maketou restent côté serveur.
          externalUrl: product.payment.method === 'integration' ? (product.payment.integration?.url ?? null) : null,
          platform: product.payment.method === 'integration' ? (product.payment.integration?.platform ?? null) : null,
        },
        variantLabel: product.variantLabel,
        variants: variants.map((vr) => ({ id: vr.id, name: vr.name, sku: vr.sku || `${product.sku || product.id}-${vr.id}`, price: vr.price != null ? displayPrice(sold, money.current, convertVariant(vr, money.factor, money.current)) : null, inStock: !product.trackInventory || vr.stock == null || vr.stock > 0, ...(product.event && product.trackInventory && vr.stock != null ? { left: Math.max(vr.stock, 0) } : {}) })),
        inStock: bundle ? bundle.inStock : !product.trackInventory || product.stock == null || product.stock > 0,
        /** Manual payment: every method of the store (the form shows the ones of the customer's phone country). */
        manualPayment: product.payment.method === 'manual' ? { methods: (store.manualPayment?.methods ?? []).map((m) => ({ name: m.name, details: m.details, countries: m.countries })) } : null,
        /** Out of stock but the seller accepts reservations: the order form stays, without the cart. */
        allowBackorder: product.type === 'physical' && product.allowBackorder,
        /** Pack : produits inclus (pour la page de vente). */
        bundle: bundle?.items ?? null,
        /** Event ticket: date (formatted in the store's time zone), place, places left (null = no limit). */
        event: product.event
          ? { ...product.event, when: formatEventDate(product.event, store.locale, store.timezone), parts: eventParts(product.event, store.locale, store.timezone), placesLeft: placesLeft(product, null), past: new Date(product.event.endsAt ?? product.event.startsAt).getTime() < Date.now() }
          : null,
      },
      /** Tunnel : order bump et offres après commande, avec les infos produit nécessaires à l'affichage. */
      funnel,
      zones: zones.map((z) => ({ ...z, fee: zoneMoney(z.fee) ?? 0, freeAbove: zoneMoney(z.freeAbove) })),
      /** Devise des montants ci-dessus et devises que le client peut choisir. */
      currency: { current: money.current, store: money.store, options: money.options, converted: money.converted },
      // Panier en observation : masqué tant qu'il n'est pas ouvert pour le propriétaire de la boutique.
      checkout: { ...withCheckoutDefaults(cfg?.settings), marketingPopups: [], cart: { enabled: Boolean(cfg?.settings.cart?.enabled) && (await storeCartAllowed(store.id)) } },
      /** Popups marketing qui visent ce produit, codes promo vérifiés. */
      marketingPopups: await popupsForProduct(store.id, product.id, product.content, cfg?.settings),
      /** Formulaire effectif : celui du produit s'il est personnalisé, sinon celui de la boutique. */
      orderForm: parseOrderForm(product.content.orderForm ?? cfg?.settings.form),
      // TikTok pixel: Starter and above. The Facebook pixel works on every plan.
      tracking: { facebookPixelId: cfg?.facebookPixelId ?? null, tiktokPixelId: cfg?.tiktokPixelId && (await planForStore(store.id)).features.tiktok ? cfg.tiktokPixelId : null },
      onlinePaymentEnabled,
      /** Ways the customer can pay online, for the payment mention under the button (Mobile Money, card). */
      payWith: {
        mobileMoney: Boolean(poAcc) || providers.some((p) => ['feexpay', 'fedapay', 'paydunya', 'pawapay'].includes(p.provider)),
        card: providers.some((p) => ['stripe', 'whop', 'whop_platform'].includes(p.provider)),
      },
      /** Paiement en ligne : via Payment Orchestrator (widget) ou directement réseau par réseau. Aucun secret ici. */
      paymentGateway: poAcc ? { kind: 'orchestrator' as const, widgetMode: poAcc.settings.widgetMode, locale: poAcc.settings.locale, widgetUrl: `${env.PO_BASE_URL.replace(/\/$/, '')}/widget.js`, test: !poAcc.livemode } : { kind: 'direct' as const },
    })
  })
  .post('/promo/check', rateLimit({ key: 'promo', limit: 150, windowSec: 300 }), v('json', z.object({ storeSlug: z.string(), productId: productIdSchema, code: z.string().trim().toUpperCase().max(30), subtotal: z.coerce.number().min(0), currency: z.string().regex(/^[A-Z]{3}$/).optional() })), async (c) => {
    const body = c.req.valid('json')
    const store = await storeBySlug(body.storeSlug)
    const [rule] = await db.select().from(promoCodes).where(and(eq(promoCodes.storeId, store.id), eq(promoCodes.code, body.code))).limit(1)
    if (!rule) return c.json({ ok: false, reason: 'Code invalide' })
    // Sous-total dans la devise affichée au client : montant fixe et minimum convertis au taux du jour.
    const cur = body.currency && body.currency !== store.currency ? body.currency : store.currency
    const fx = cur === store.currency ? 1 : liveRate(await rates(), store.currency, cur)
    if (fx == null) return c.json({ ok: false, reason: 'Code invalide' })
    const seen = convertPromoRule(rule, fx, cur)!
    const res = evaluatePromoCode(seen, body.subtotal, [body.productId], cur)
    return c.json(res.ok ? { ...res, code: rule.code, type: rule.type, value: seen.value } : res)
  })
  .post('/orders', rateLimit({ key: 'order', limit: 300, windowSec: 600 }), v('json', publicOrderCreateSchema), async (c) => {
    // Shared mobile IPs: the per-IP limit above is only a safety net, the real one is per phone number.
    limitOrThrow(c, 'order-phone', c.req.valid('json').customerPhone.replace(/\D/g, ''), 8, 600)
    const { order, promoError } = await createPublicOrder(c.req.valid('json'), {
      ip: clientIp((n) => c.req.header(n)),
      userAgent: c.req.header('user-agent')?.slice(0, 512),
    })
    const [cod] = await db.select({ on: checkoutSettings.codPurchaseOn }).from(checkoutSettings).where(eq(checkoutSettings.storeId, order.storeId)).limit(1)
    void (await import('../services/sheets/sync')).kickSheet(order.storeId)
    return c.json(
      {
        // pixelEvent : Purchase, ou Lead en paiement à la livraison si l'achat n'est déclaré qu'à la confirmation ou à la livraison.
        order: { token: order.accessToken, orderNumber: order.orderNumber, total: order.total, currency: order.currency, paymentMethod: order.paymentMethod, paymentStatus: order.paymentStatus, eventId: order.eventId, pixelEvent: arrivalEvent(order, cod?.on), backorder: Boolean(order.metadata?.backorder) },
        promoError,
      },
      201,
    )
  })
  /** Tunnel : réponse du client à un upsell / downsell (ajout à la même commande). */
  .post('/orders/:token/funnel', rateLimit({ key: 'funnel', limit: 30, windowSec: 600, per: perToken, ipLimit: 600 }), v('param', z.object({ token: z.string().min(20).max(64) })), v('json', funnelAnswerSchema), async (c) => {
    return c.json(await answerFunnelOffer(c.req.valid('param').token, c.req.valid('json')))
  })
  /** Vue publique d'une commande, par jeton opaque uniquement (plus d'ID séquentiel). */
  .get('/orders/:token', v('param', z.object({ token: z.string().min(20).max(64) })), async (c) => {
    const [order] = await db.select().from(orders).where(eq(orders.accessToken, c.req.valid('param').token)).limit(1)
    if (!order) throw notFound('Commande')
    const [store] = await db.select().from(stores).where(eq(stores.id, order.storeId)).limit(1)
    const [cfg] = await db.select({ settings: checkoutSettings.settings, facebookPixelId: checkoutSettings.facebookPixelId, tiktokPixelId: checkoutSettings.tiktokPixelId, codPurchaseOn: checkoutSettings.codPurchaseOn }).from(checkoutSettings).where(eq(checkoutSettings.storeId, order.storeId)).limit(1)
    const items = await db.select({ productId: orderItems.productId, name: orderItems.name, variantName: orderItems.variantName, quantity: orderItems.quantity, total: orderItems.total, productType: orderItems.productType }).from(orderItems).where(eq(orderItems.orderId, order.id))
    c.header('Cache-Control', 'no-store')
    // Paiement en attente via Payment Orchestrator : la page commande propose de finaliser avec le widget.
    const poAcc = order.paymentStatus === 'pending' && order.paymentMethod === 'mobile_money' ? await poAccount(order.storeId) : null
    // Paiement sur une plateforme (Selar, Chariow, Maketou…) pas encore confirmé : la page propose d'y retourner.
    let externalPayment: { platform: string | null; url: string | null } | null = null
    const pid = items.find((i) => i.productId)?.productId
    const [prod] = pid ? await db.select({ payment: products.payment, content: products.content }).from(products).where(eq(products.id, pid)).limit(1) : []
    // WhatsApp à proposer au client : celui de la boutique, sinon celui réglé sur le produit.
    const waProduct = prod?.content?.whatsapp?.enabled && prod.content.whatsapp.phone ? prod.content.whatsapp.phone : null
    const whatsapp = store?.supportPhone || waProduct || null
    if (order.paymentStatus !== 'paid' && order.paymentMethod === 'external') {
      const integ = prod?.payment.method === 'integration' ? prod.payment.integration : null
      externalPayment = { platform: integ?.platform ?? order.paymentProvider ?? null, url: integ?.url ?? null }
    }
    // Manual payment not received yet: the store's instructions for the customer's country (phone number).
    const manualMethods =
      order.paymentMethod === 'manual' && order.paymentStatus !== 'paid' && store
        ? manualMethodsFor(store.manualPayment?.methods ?? [], countryOfPhone(order.customerPhone, store.country)).map((m) => ({ name: m.name, details: m.details }))
        : null
    // Event tickets (issued once paid): codes and event details, always visible on the order page.
    const tks = order.paymentStatus === 'paid' || order.paymentStatus === 'refunded' ? await orderTickets(order.id) : []
    const evIds = [...new Set(tks.map((x) => x.productId).filter((x): x is string => !!x))]
    const evRows = evIds.length ? await db.select({ id: products.id, name: products.name, event: products.event, cover: products.coverImage }).from(products).where(inArray(products.id, evIds)) : []
    const events = evRows.flatMap((p) => (p.event && store ? [{ productId: p.id, name: p.name, when: formatEventDate(p.event, store.locale, store.timezone), venue: p.event.venue, city: p.event.city, address: p.event.address, mapUrl: p.event.mapUrl, info: p.event.info, image: publicUrl(p.cover), design: p.event.ticket ?? null }] : []))
    // Unit price of each ticket's order line (printed only if the organizer shows the price).
    const tkUnit = tks.length ? new Map((await db.select({ id: orderItems.id, unitPrice: orderItems.unitPrice }).from(orderItems).where(eq(orderItems.orderId, order.id))).map((r) => [r.id, Number(r.unitPrice)])) : new Map<number, number>()
    return c.json({
      orderNumber: order.orderNumber,
      tickets: tks.map((x) => ({ code: x.code, typeName: x.typeName, eventName: x.eventName, holderName: x.holderName, status: x.status, productId: x.productId, price: x.orderItemId != null ? (tkUnit.get(x.orderItemId) ?? null) : null })),
      events,
      externalPayment,
      manualMethods,
      whatsapp,
      paymentGateway: poAcc ? { kind: 'orchestrator' as const, widgetMode: poAcc.settings.widgetMode, locale: poAcc.settings.locale, widgetUrl: `${env.PO_BASE_URL.replace(/\/$/, '')}/widget.js`, test: !poAcc.livemode } : { kind: 'direct' as const },
      store: store ? await publicStore(store) : null,
      customerName: order.customerName,
      items,
      subtotal: order.subtotal,
      discount: order.discount,
      shippingFee: order.shippingFee,
      total: order.total,
      currency: order.currency,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      fulfillmentStatus: order.fulfillmentStatus,
      eventId: order.eventId,
      // Paid (manual payment marked paid, COD collected): the browser Purchase pairs with the server one (same event_id).
      pixelEvent: order.paymentStatus === 'paid' ? ('Purchase' as const) : arrivalEvent(order, cfg?.codPurchaseOn),
      // Event orders: the tickets are the delivery (shown on the page), no download step.
      canDownload: order.kind !== 'physical' && order.paymentStatus === 'paid' && !tks.length,
      // Fenêtre d'accès au produit digital (ouverte au premier clic sur « Accéder ») et adresse de l'email, masquée.
      access: order.kind !== 'physical' && order.paymentStatus === 'paid' && !tks.length ? { ...accessState(order), email: maskEmail(order.customerEmail) } : null,
      // Thème + pixels : la page commande garde l'apparence de la boutique et peut déclarer l'achat une fois payé.
      primaryColor: cfg?.settings.primaryColor ?? DEFAULT_CHECKOUT.primaryColor,
      template: cfg?.settings.template ?? DEFAULT_CHECKOUT.template,
      tracking: { facebookPixelId: cfg?.facebookPixelId ?? null, tiktokPixelId: cfg?.tiktokPixelId && (await planForStore(order.storeId)).features.tiktok ? cfg.tiktokPixelId : null },
      createdAt: order.createdAt,
    })
  })
  /**
   * Accès au produit digital : le premier clic ouvre la page pour quelques minutes (DIGITAL_ACCESS_MINUTES),
   * ensuite elle se referme ; le contenu reste disponible par email (send-access).
   */
  .post('/orders/:token/download', rateLimit({ key: 'download', limit: 20, windowSec: 600 }), v('param', z.object({ token: z.string().min(20).max(64) })), async (c) => {
    let [order] = await db.select().from(orders).where(eq(orders.accessToken, c.req.valid('param').token)).limit(1)
    if (!order) throw notFound('Commande')
    if (order.paymentStatus !== 'paid') throw badRequest('Paiement non confirmé', 'not_paid')
    c.header('Cache-Control', 'no-store')
    if (!order.accessOpenedAt) {
      // Premier accès (une seule fois, même avec deux clics simultanés).
      const [opened] = await db.update(orders).set({ accessOpenedAt: new Date() }).where(and(eq(orders.id, order.id), isNull(orders.accessOpenedAt))).returning()
      order = opened ?? (await db.select().from(orders).where(eq(orders.id, order.id)).limit(1))[0]!
    }
    const access = accessState(order)
    if (access.expired) throw new HttpError(410, 'Accès expiré : recevez le contenu par email', 'access_expired')
    const items = await digitalItems(order, 'page')
    if (items[0]) await db.insert(downloads).values({ orderId: order.id, productId: items[0].productId, ipHash: sha256(clientIp((n) => c.req.header(n))) })
    return c.json({ items, links: items.filter((i) => i.url).map((i) => ({ name: i.name, url: i.url, external: i.external })), expiresAt: access.expiresAt, minutes: access.minutes })
  })
  /** Le contenu digital par email (adresse de la commande uniquement), à tout moment après paiement. */
  .post('/orders/:token/send-access', rateLimit({ key: 'send-access', limit: 3, windowSec: 900 }), v('param', z.object({ token: z.string().min(20).max(64) })), async (c) => {
    const [order] = await db.select().from(orders).where(eq(orders.accessToken, c.req.valid('param').token)).limit(1)
    if (!order) throw notFound('Commande')
    if (order.paymentStatus !== 'paid' || order.kind === 'physical') throw badRequest('Paiement non confirmé', 'not_paid')
    if (!order.customerEmail) throw badRequest('Aucun email sur cette commande : contactez le vendeur', 'no_email')
    await enqueue('order.digital_email', { orderId: order.id })
    return c.json({ sent: true, email: maskEmail(order.customerEmail) })
  })
  /** Lien de téléchargement de l'email : signé, valable EMAIL_LINK_DAYS jours, redirige vers une adresse courte. */
  .get('/orders/:token/file/:productId', v('param', z.object({ token: z.string().min(20).max(64), productId: z.string().max(40) })), v('query', z.object({ exp: z.coerce.number(), sig: z.string().max(100) })), async (c) => {
    const { token, productId } = c.req.valid('param')
    const { exp, sig } = c.req.valid('query')
    if (!verifyFileLink(token, productId, exp, sig)) throw new HttpError(410, 'Lien expiré : demandez un nouvel email depuis votre page de commande', 'link_expired')
    const [order] = await db.select().from(orders).where(eq(orders.accessToken, token)).limit(1)
    if (!order || order.paymentStatus !== 'paid') throw notFound('Commande')
    const url = await fileForProduct(order, productId)
    if (!url) throw notFound('Fichier')
    await db.insert(downloads).values({ orderId: order.id, productId, ipHash: sha256(clientIp((n) => c.req.header(n))) })
    c.header('Cache-Control', 'no-store')
    return c.redirect(url, 302)
  })
  /** Panier abandonné : coordonnées laissées dans le formulaire. */
  .post('/leads', rateLimit({ key: 'lead', limit: 300, windowSec: 600 }), v('json', z.object({ storeSlug: z.string(), productId: productIdSchema, email: z.string().trim().toLowerCase().email().optional(), phone: z.string().max(30).optional(), name: z.string().max(120).optional(), fbp: z.string().max(200).optional(), fbc: z.string().max(200).optional(), url: z.string().url().max(2000).optional() })), async (c) => {
    const body = c.req.valid('json')
    if (!body.email && !body.phone) throw badRequest('Email ou téléphone requis')
    const store = await storeBySlug(body.storeSlug)
    const [product] = await db.select({ id: products.id }).from(products).where(and(eq(products.id, body.productId), eq(products.storeId, store.id))).limit(1)
    if (!product) throw notFound('Produit')
    const phone = body.phone ? normalizePhone(body.phone) : null
    const firstReminder = new Date(Date.now() + 3600_000)
    const cc = c.req.header('cf-ipcountry')?.toUpperCase()
    const country = cc && /^[A-Z]{2}$/.test(cc) && cc !== 'XX' && cc !== 'T1' ? cc : null
    const existing = await db
      .select({ id: leads.id })
      .from(leads)
      .where(and(eq(leads.storeId, store.id), eq(leads.productId, product.id), isNull(leads.convertedAt), body.email ? eq(leads.email, body.email) : eq(leads.phone, phone!)))
      .limit(1)
    if (existing[0]) {
      await db.update(leads).set({ name: body.name, phone: phone ?? undefined, email: body.email ?? undefined, country: country ?? undefined }).where(eq(leads.id, existing[0].id))
    } else {
      const [created] = await db.insert(leads).values({ storeId: store.id, productId: product.id, email: body.email ?? null, phone, name: body.name ?? null, country, nextReminderAt: firstReminder }).onConflictDoNothing().returning({ id: leads.id })
      // Panier abandonné : prospect (Lead) pour Meta si aucune commande dans les 15 min.
      if (created) await enqueue('lead.capi', { leadId: created.id, ip: clientIp((n) => c.req.header(n)), userAgent: c.req.header('user-agent')?.slice(0, 512), fbp: body.fbp, fbc: body.fbc, url: body.url }, { startAfter: 900, singletonKey: `lead.capi:${created.id}` })
    }
    return c.json({ ok: true }, 202)
  })
  .post(
    '/track',
    rateLimit({ key: 'track', limit: 3000, windowSec: 60 }),
    v('json', z.object({ storeId: storeIdSchema, productId: productIdSchema.nullable().optional(), eventType: z.enum(EVENT_TYPES), sessionId: z.string().min(8).max(64), visitorId: z.string().min(8).max(64).optional(), referrer: z.string().max(2048).optional(), utmSource: z.string().max(255).optional(), utmMedium: z.string().max(255).optional(), utmCampaign: z.string().max(255).optional(), metadata: z.record(z.string(), z.unknown()).optional() })),
    async (c) => {
      const b = c.req.valid('json')
      const ua = c.req.header('user-agent') ?? ''
      // Robots (aperçus de liens, moteurs, outils de test) : jamais comptés comme visiteurs.
      if (!ua || BOT_UA.test(ua)) return c.body(null, 204)
      const device = /tablet|ipad/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop'
      const metadata = b.metadata && JSON.stringify(b.metadata).length <= 4000 ? b.metadata : undefined
      const geo = geoOf((n) => c.req.header(n))
      // Written in batches (see track-buffer): an unknown store or product is skipped silently, never a 500.
      await recordTrack({
        store_id: b.storeId,
        product_id: b.productId ?? null,
        event_type: b.eventType,
        session_id: b.sessionId,
        visitor_id: b.visitorId ?? null,
        ip_hash: sha256(clientIp((n) => c.req.header(n))),
        referrer: b.referrer ?? null,
        utm_source: b.utmSource ?? null,
        utm_medium: b.utmMedium ?? null,
        utm_campaign: b.utmCampaign ?? null,
        device_type: device,
        country: c.req.header('cf-ipcountry')?.slice(0, 2) ?? null,
        city: geo.city,
        region: geo.region,
        latitude: geo.lat,
        longitude: geo.lon,
        metadata: metadata ?? null,
        created_at: new Date().toISOString(),
      })
      return c.body(null, 204)
    },
  )
  /**
   * InitiateCheckout côté serveur (API Conversions), avec le même event_id que le pixel du navigateur :
   * Meta déduplique. Aucun effet si la boutique n'a pas de pixel et de jeton. Réponse immédiate.
   */
  .post(
    '/capi/checkout',
    rateLimit({ key: 'capi-checkout', limit: 300, windowSec: 600 }),
    v('json', z.object({ storeId: storeIdSchema, productId: productIdSchema, eventId: z.string().regex(/^[\w-]{8,80}$/), fbp: z.string().max(200).optional(), fbc: z.string().max(200).optional(), url: z.string().url().max(2000).optional() })),
    async (c) => {
      const b = c.req.valid('json')
      const ua = c.req.header('user-agent') ?? ''
      if (!ua || BOT_UA.test(ua)) return c.body(null, 204)
      // Sent by the worker (store settings, product and Meta call there): the visitor never waits for Meta.
      await enqueue('capi.checkout', { storeId: b.storeId, productId: b.productId, eventId: b.eventId, url: b.url, ip: clientIp((n) => c.req.header(n)), userAgent: ua.slice(0, 512), fbp: b.fbp, fbc: b.fbc, at: new Date().toISOString() }, { singletonKey: `capi.checkout:${b.eventId}` })
      return c.body(null, 204)
    },
  )
  /** Preuve sociale RÉELLE : prénoms + villes des dernières ventes (jamais de nom complet ni de contact). */
  .get('/stores/:slug/recent-sales', async (c) => {
    const store = await storeBySlug(c.req.param('slug'))
    const rows = await db
      .select({ name: orders.customerName, city: orders.city, product: orderItems.name, productId: orderItems.productId, at: orders.createdAt })
      .from(orders)
      .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
      .where(and(eq(orders.storeId, store.id), gte(orders.createdAt, new Date(Date.now() - 14 * 86400_000)), dsql`(${orders.paymentStatus} = 'paid' or ${orders.fulfillmentStatus} in ('confirmed','shipped','delivered'))`))
      .orderBy(desc(orders.createdAt))
      .limit(20)
    // Entrées configurées par le vendeur (comme les avis) : après les vraies commandes, sans heure (« récemment »).
    const [cfg] = await db.select({ settings: checkoutSettings.settings }).from(checkoutSettings).where(eq(checkoutSettings.storeId, store.id)).limit(1)
    // Sur une page de vente : les messages de ce produit (et ceux sans produit), pas ceux des autres produits.
    const forProduct = c.req.query('product')
    const entries = (cfg?.settings.salesPopup?.entries ?? [])
      .filter((m) => !forProduct || !m.productId || m.productId === forProduct)
      .map((m) => ({ firstName: m.firstName.trim().split(/\s+/)[0] || 'Un client', city: m.city || null, product: m.product, productId: m.productId ?? null, text: m.text || null, at: null as Date | null }))
    const real = rows.map((r) => ({ firstName: (r.name ?? '').trim().split(/\s+/)[0] || 'Un client', city: r.city, product: r.product, productId: r.productId, text: null as string | null, at: r.at as Date | null }))
    const all = [...real, ...entries].slice(0, 40)
    // Photo du produit (style « carte ») : miniature, sinon couverture.
    const ids = [...new Set(all.map((x) => x.productId).filter((x): x is string => !!x))]
    const pics = ids.length ? await db.select({ id: products.id, thumb: products.thumbnail, cover: products.coverImage }).from(products).where(and(inArray(products.id, ids), eq(products.storeId, store.id))) : []
    const image = new Map(pics.map((p) => [p.id, publicUrl(p.thumb ?? p.cover)]))
    c.header('Cache-Control', 'public, max-age=120')
    return c.json(all.map(({ productId, ...x }) => ({ ...x, image: productId ? (image.get(productId) ?? null) : null })))
  })

/** Date pieces for the event page (badge, date line, hours), in the store's time zone. */
function eventParts(ev: { startsAt: string; endsAt: string | null }, locale: string, timeZone: string) {
  const lc = locale === 'en' ? 'en-GB' : 'fr-FR'
  const at = (iso: string, o: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(lc, { ...o, timeZone }).format(new Date(iso))
    } catch {
      return new Intl.DateTimeFormat(lc, o).format(new Date(iso))
    }
  }
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  const sameDay = ev.endsAt && at(ev.startsAt, { year: 'numeric', month: '2-digit', day: '2-digit' }) === at(ev.endsAt, { year: 'numeric', month: '2-digit', day: '2-digit' })
  const time = (iso: string) => at(iso, { hour: '2-digit', minute: '2-digit' })
  return {
    day: at(ev.startsAt, { day: 'numeric' }),
    month: at(ev.startsAt, { month: 'short' }).replace('.', ''),
    weekday: cap(at(ev.startsAt, { weekday: 'short' }).replace('.', '')),
    date: cap(at(ev.startsAt, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })),
    endDate: ev.endsAt && !sameDay ? cap(at(ev.endsAt, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) : null,
    hours: ev.endsAt ? `${time(ev.startsAt)} - ${time(ev.endsAt)}` : time(ev.startsAt),
    startTime: time(ev.startsAt),
    endTime: ev.endsAt ? time(ev.endsAt) : null,
  }
}
