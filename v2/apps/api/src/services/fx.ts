/**
 * Taux de change : une commande peut être dans une autre devise que la boutique (produit vendu en naira
 * dans une boutique en FCFA…). Pour additionner les ventes, tout est ramené dans la devise de la boutique.
 *
 * Source : taux du jour (open.er-api.com, sans clé), relus au plus toutes les 6 h, gardés en base pour
 * survivre aux redémarrages, avec des taux de secours si le service ne répond pas. FCFA (XOF, XAF) :
 * parité fixe avec l'euro.
 */
import { eq, sql as dsql, type SQL } from 'drizzle-orm'
import { db } from '../db/client'
import { stores } from '../db/schema'
import { getSetting, setSetting } from './platform'
import { roundMoney } from './pricing'

/** Unités de devise pour 1 USD. */
export type Rates = Record<string, number>

/** Secours (approximatifs) si aucun taux n'a jamais pu être lu. */
const FALLBACK: Rates = {
  USD: 1, EUR: 0.92, XOF: 603.5, XAF: 603.5, NGN: 1550, GHS: 15.5, KES: 129, UGX: 3700, TZS: 2650, RWF: 1400, GNF: 8600, CDF: 2850, MAD: 9.9, TND: 3.1,
  DZD: 134, EGP: 49, ZAR: 18.2, MWK: 1735, ZMW: 26.5, ETB: 125, GBP: 0.79, CAD: 1.38, INR: 84, BRL: 5.6, MXN: 19.5, IDR: 15800, PHP: 58, PKR: 278, BDT: 120,
}
const XOF_PER_EUR = 655.957
const TTL = 6 * 3600_000

let cache: { rates: Rates; at: number } | null = null
let inflight: Promise<Rates> | null = null

function withPegs(r: Rates): Rates {
  const out = { ...r }
  if (out.EUR) out.XOF = out.XAF = out.EUR * XOF_PER_EUR
  return out
}

async function load(): Promise<Rates> {
  const saved = await getSetting<{ rates: Rates; at: number } | null>('fx.rates', null).catch(() => null)
  if (saved && Date.now() - saved.at < TTL) return withPegs(saved.rates)
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(5000) })
    const j = (await res.json()) as { result?: string; rates?: Rates }
    if (j.result === 'success' && j.rates?.EUR) {
      await setSetting('fx.rates', { rates: j.rates, at: Date.now() }).catch(() => 0)
      return withPegs(j.rates)
    }
  } catch {
    /* service indisponible : derniers taux connus */
  }
  return withPegs({ ...FALLBACK, ...saved?.rates })
}

/** Taux du jour (mis en cache). */
export async function rates(): Promise<Rates> {
  if (cache && Date.now() - cache.at < TTL) return cache.rates
  inflight ??= load().finally(() => (inflight = null))
  const r = await inflight
  cache = { rates: r, at: Date.now() }
  return r
}

/** Multiplicateur pour passer de `from` à `to` (1 si inconnu ou identique). */
export function rateBetween(r: Rates, from: string, to: string): number {
  if (from === to) return 1
  const a = r[from]
  const b = r[to]
  return a && b ? b / a : 1
}

export async function fxRate(from: string, to: string): Promise<number> {
  return from === to ? 1 : rateBetween(await rates(), from, to)
}

export async function convert(amount: number, from: string, to: string): Promise<number> {
  return roundMoney(amount * (await fxRate(from, to)), to)
}

/**
 * Expression SQL : multiplicateur de la devise de la commande vers `to`.
 * Le taux figé à la commande (fx_rate, vers la devise de la boutique) est prioritaire ; sinon taux du jour.
 * `alias` : alias SQL de la table orders dans la requête (« o », « orders »…).
 */
export function fxFactor(alias: string, to: string, r: Rates, opts: { snapshot?: boolean } = {}): SQL {
  const cur = dsql.raw(`${alias}.currency`)
  const cases = Object.entries(r)
    .filter(([c]) => c !== to && /^[A-Z]{3}$/.test(c))
    .map(([c]) => dsql`when ${dsql.raw(`'${c}'`)} then ${dsql.raw(String(rateBetween(r, c, to)))}`)
  const live = dsql`(case ${cur} when ${dsql.raw(`'${to}'`)} then 1 ${dsql.join(cases, dsql` `)} else 1 end)`
  return opts.snapshot === false ? live : dsql`coalesce(${dsql.raw(`${alias}.fx_rate`)}, ${live})::float`
}

/**
 * Multiplicateur d'une commande vers la devise de sa boutique : taux figé à la commande,
 * sinon taux du jour (anciennes commandes), 1 si même devise.
 */
export async function orderFx(order: { currency: string; fxRate: number | null; storeId: string }, storeCurrency?: string): Promise<number> {
  if (order.fxRate != null) return Number(order.fxRate)
  const to = storeCurrency ?? (await storeCurrencyOf(order.storeId))
  return order.currency === to ? 1 : fxRate(order.currency, to)
}

async function storeCurrencyOf(storeId: string): Promise<string> {
  const [s] = await db.select({ currency: stores.currency }).from(stores).where(eq(stores.id, storeId)).limit(1)
  return s?.currency ?? 'XOF'
}

/** Comme fxFactor, mais vers une devise lue dans une colonne (ex. "stores".currency, une devise par ligne). */
export function fxFactorToColumn(alias: string, target: string, r: Rates): SQL {
  const cur = dsql.raw(`${alias}.currency`)
  const tgt = dsql.raw(target)
  const ok = Object.entries(r).filter(([c, v]) => /^[A-Z]{3}$/.test(c) && v > 0)
  const fromUsd = dsql.join(ok.map(([c, v]) => dsql`when ${dsql.raw(`'${c}'`)} then ${dsql.raw(String(1 / v))}`), dsql` `)
  const toCur = dsql.join(ok.map(([c, v]) => dsql`when ${dsql.raw(`'${c}'`)} then ${dsql.raw(String(v))}`), dsql` `)
  return dsql`coalesce(${dsql.raw(`${alias}.fx_rate`)}, case when ${cur} = ${tgt} then 1 else coalesce((case ${cur} ${fromUsd} end) * (case ${tgt} ${toCur} end), 1) end)::float`
}
