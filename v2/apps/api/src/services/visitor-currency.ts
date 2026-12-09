/**
 * Prix dans la devise du visiteur.
 *
 * Règles (dans cet ordre) :
 * 1. Le vendeur a fixé un prix dans cette devise (« Prix dans d'autres devises ») : ce prix, toujours.
 * 2. Sinon, si la boutique a coché « Convertir automatiquement » : prix converti au taux du jour.
 * 3. Sinon : devise de la boutique.
 *
 * Tout ce qui découle du prix du produit (variantes, offres par quantité, prix barré, promo en montant fixe)
 * suit le même rapport que le prix du produit, pour garder les écarts voulus par le vendeur. Ce qui ne dépend
 * pas du produit (frais de livraison, codes promo en montant fixe) est converti au taux du jour.
 *
 * Seuls les paiements qui acceptent une autre devise en profitent : paiement à la livraison, Payment
 * Orchestrator (il convertit lui-même vers la devise du Mobile Money du payeur) et liens externes. Les moyens
 * directs (FeexPay, FedaPay…) et Chariow / Maketou (prix fixé chez eux) restent dans la devise de la boutique.
 *
 * Le même calcul sert à l'affichage et à la commande : les montants affichés sont ceux encaissés.
 */
import { COUNTRY_CURRENCY, CURRENCIES } from '@zuri/shared'
import type { products, productVariants } from '../db/schema'
import { rates, type Rates } from './fx'
import { roundMoney } from './pricing'

type ProductRow = typeof products.$inferSelect
type VariantRow = typeof productVariants.$inferSelect

const CODE = /^[A-Z]{3}$/

/** Taux du jour de `from` vers `to`, null si l'un des deux est inconnu (jamais un faux taux de 1). */
export function liveRate(r: Rates, from: string, to: string): number | null {
  if (from === to) return 1
  const a = r[from]
  const b = r[to]
  return a && b && a > 0 && b > 0 ? b / a : null
}

/** Ce produit peut-il être payé dans une autre devise que celle de la boutique ? */
export function currencyEligible(product: Pick<ProductRow, 'payment'>, hasOrchestrator: boolean): boolean {
  const m = product.payment.method
  if (m === 'cod' || m === 'manual') return true
  if (m === 'native') return hasOrchestrator
  const platform = product.payment.integration?.platform
  return platform === 'selar' || platform === 'link'
}

/**
 * Multiplicateur du prix du produit vers `target` : prix fixé par le vendeur, sinon taux du jour (si la
 * conversion automatique est cochée), sinon null (pas disponible dans cette devise).
 */
export function productFactor(product: Pick<ProductRow, 'price' | 'baseCurrency' | 'currencyPrices'>, target: string, r: Rates, auto: boolean): number | null {
  if (target === product.baseCurrency) return 1
  const fixed = product.currencyPrices.find((p) => p.currency === target)
  if (fixed && fixed.price > 0 && Number(product.price) > 0) return fixed.price / Number(product.price)
  return auto ? liveRate(r, product.baseCurrency, target) : null
}

const conv = (n: number, f: number, cur: string) => roundMoney(Number(n) * f, cur)

/** Le produit tel qu'il se vend dans `target` : mêmes règles de prix, montants convertis. */
export function convertProduct<P extends Pick<ProductRow, 'price' | 'baseCurrency' | 'currencyPrices' | 'offers' | 'promo' | 'compareAtPrice'>>(p: P, f: number, target: string): P {
  if (f === 1 && target === p.baseCurrency) return p
  return {
    ...p,
    price: conv(p.price, f, target),
    baseCurrency: target,
    currencyPrices: [],
    compareAtPrice: p.compareAtPrice != null ? conv(p.compareAtPrice, f, target) : null,
    offers: p.offers.map((o) => ({ ...o, price: conv(o.price, f, target) })),
    promo: p.promo.type === 'fixed' ? { ...p.promo, value: Number(p.promo.value) * f } : p.promo,
  }
}

export function convertVariant<V extends Pick<VariantRow, 'price'>>(v: V | null | undefined, f: number, target: string): V | null {
  if (!v) return null
  return { ...v, price: v.price != null ? conv(v.price, f, target) : null }
}

export interface CurrencyChoice {
  /** Devise de la boutique. */
  store: string
  /** Devise des prix renvoyés. */
  current: string
  /** Devises entre lesquelles le client peut choisir (devise de la boutique en premier). Une seule : pas de choix. */
  options: string[]
  /** Prix converti au taux du jour (et non fixé par le vendeur) : on le signale au client. */
  converted: boolean
  /** Multiplicateur du produit et taux du jour boutique → devise courante (livraison, codes promo). */
  factor: number
  fx: number
}

export const isCurrencyCode = (c: string | null | undefined): c is string => !!c && CODE.test(c)

/** Devise du pays (Cloudflare) : celle qu'un visiteur de ce pays s'attend à voir. */
export const currencyOfCountry = (country: string | null | undefined) => (country ? (COUNTRY_CURRENCY[country.toUpperCase()] ?? null) : null)

/**
 * Devise d'affichage et de commande d'un produit pour ce visiteur.
 * `wanted` : choix du client (sélecteur) ou devise de son pays ; `visitor` : devise de son pays (proposée au choix).
 */
export async function chooseCurrency(
  store: { currency: string; autoCurrency: boolean },
  product: Pick<ProductRow, 'price' | 'baseCurrency' | 'currencyPrices' | 'payment'>,
  opts: { wanted?: string | null; visitor?: string | null; hasOrchestrator: boolean; r?: Rates },
): Promise<CurrencyChoice> {
  const base: CurrencyChoice = { store: store.currency, current: store.currency, options: [store.currency], converted: false, factor: 1, fx: 1 }
  if (!currencyEligible(product, opts.hasOrchestrator)) return base
  const fixed = product.currencyPrices.map((p) => p.currency).filter((c) => c !== store.currency)
  const visitor = isCurrencyCode(opts.visitor) && opts.visitor !== store.currency ? opts.visitor : null
  // A currency the visitor picked in the menu, beyond their country's: possible when the store converts automatically.
  const picked = store.autoCurrency && isCurrencyCode(opts.wanted) && opts.wanted !== store.currency ? opts.wanted : null
  if (!fixed.length && !(store.autoCurrency && (visitor || picked))) return base
  const r = opts.r ?? (await rates())
  const available = (c: string) => productFactor(product, c, r, store.autoCurrency) != null && liveRate(r, store.currency, c) != null
  const options = [store.currency, ...new Set([...(visitor && available(visitor) ? [visitor] : []), ...(picked && available(picked) ? [picked] : []), ...fixed.filter(available)])]
  const wanted = isCurrencyCode(opts.wanted) && options.includes(opts.wanted) ? opts.wanted : store.currency
  if (wanted === store.currency) return { ...base, options }
  return {
    store: store.currency,
    current: wanted,
    options,
    converted: !product.currencyPrices.some((p) => p.currency === wanted),
    factor: productFactor(product, wanted, r, store.autoCurrency)!,
    fx: liveRate(r, store.currency, wanted)!,
  }
}

/**
 * Devise d'une commande : celle demandée par le client si le produit s'y vend vraiment, sinon celle de la
 * boutique. Le serveur recalcule tout, le navigateur n'impose jamais un montant.
 */
export async function orderCurrency(
  store: { currency: string; autoCurrency: boolean },
  product: Pick<ProductRow, 'price' | 'baseCurrency' | 'currencyPrices' | 'payment'>,
  requested: string | null | undefined,
  hasOrchestrator: boolean,
): Promise<CurrencyChoice> {
  if (!isCurrencyCode(requested) || requested === store.currency) return { store: store.currency, current: store.currency, options: [store.currency], converted: false, factor: 1, fx: 1 }
  return chooseCurrency(store, product, { wanted: requested, visitor: requested, hasOrchestrator })
}

/** Code promo vu dans la devise de la commande : montant fixe et minimum d'achat convertis au taux du jour. */
export function convertPromoRule<R extends { type: string; value: number; minSubtotal: number | null }>(rule: R | null | undefined, fx: number, cur: string): R | null {
  if (!rule) return null
  if (fx === 1) return rule
  return { ...rule, value: rule.type === 'fixed' ? roundMoney(Number(rule.value) * fx, cur) : rule.value, minSubtotal: rule.minSubtotal != null ? roundMoney(Number(rule.minSubtotal) * fx, cur) : null }
}

/** Montant de la boutique (livraison, offre du tunnel, coût du livreur) dans la devise de la commande. */
export const storeAmount = <N extends number | null | undefined>(n: N, fx: number, cur: string): N => (n == null || fx === 1 ? n : (roundMoney(Number(n) * fx, cur) as N))

/** Currencies shown first in the store menu (the site keeps these unless the seller picked others). */
export const MENU_CURRENCIES = ['EUR', 'USD', 'CAD', 'GBP', 'CHF', 'XOF', 'XAF'] as const

export interface CurrencyMenu {
  /** Currencies the visitor can pick (store currency first). One only: no menu. */
  list: string[]
  /** Currency prices are shown in for this visitor (products that cannot be sold in it keep the store currency). */
  current: string
  /** What « automatic » means for this visitor: their country's currency when offered, otherwise the store's. */
  auto: string
}

/**
 * Store-wide currency menu (site header): store currency, the visitor's, the ones the seller fixed prices in,
 * and when the store converts automatically, the usual ones. Only currencies with a known rate.
 */
export async function storeCurrencyMenu(
  store: { currency: string; autoCurrency: boolean },
  items: Pick<ProductRow, 'payment' | 'currencyPrices'>[],
  opts: { wanted?: string | null; visitor?: string | null; hasOrchestrator: boolean; r?: Rates },
): Promise<CurrencyMenu> {
  const single: CurrencyMenu = { list: [store.currency], current: store.currency, auto: store.currency }
  const eligible = items.filter((p) => currencyEligible(p, opts.hasOrchestrator))
  if (!eligible.length) return single
  const fixed = [...new Set(eligible.flatMap((p) => p.currencyPrices.filter((x) => x.price > 0).map((x) => x.currency)))]
  if (!fixed.some((c) => c !== store.currency) && !store.autoCurrency) return single
  const r = opts.r ?? (await rates())
  const visitor = isCurrencyCode(opts.visitor) ? opts.visitor : null
  const ok = (c: string) => isCurrencyCode(c) && liveRate(r, store.currency, c) != null
  // With automatic conversion every currency with a rate can be picked; the site shows the usual ones or the seller's selection.
  const autoList = store.autoCurrency ? [...(visitor ? [visitor] : []), ...MENU_CURRENCIES, ...CURRENCIES] : visitor && fixed.includes(visitor) ? [visitor] : []
  const list = [...new Set([store.currency, ...autoList, ...fixed])].filter((c) => c === store.currency || ok(c))
  if (list.length < 2) return single
  const auto = visitor && list.includes(visitor) ? visitor : store.currency
  const current = isCurrencyCode(opts.wanted) && list.includes(opts.wanted) ? opts.wanted : auto
  return { list, current, auto }
}
