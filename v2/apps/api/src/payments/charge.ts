import { fxRate } from '../services/fx'
import { roundMoney } from '../services/pricing'
import type { ProviderSpec } from './registry'

/** What a provider is asked to charge for an order. fxRate is null when no conversion happened. */
export interface Charge {
  amount: number
  currency: string
  fxRate: number | null
}

/**
 * Charge for an order total: the order currency when the provider takes it, otherwise the provider's first
 * currency at today's rate (fixed parity for FCFA to euro). The rate is frozen on the payment transaction.
 */
export async function quoteCharge(total: number, currency: string, spec: Pick<ProviderSpec, 'currencies'>): Promise<Charge> {
  const accepted = spec.currencies
  if (!accepted?.length || accepted.includes(currency)) return { amount: total, currency, fxRate: null }
  const target = accepted[0]!
  const rate = await fxRate(currency, target)
  if (rate === 1 && currency !== target) throw new Error(`No exchange rate from ${currency} to ${target}`)
  return { amount: roundMoney(total * rate, target), currency: target, fxRate: rate }
}

/**
 * Amount a paid transaction must cover NOW, in its charge currency. Based on the current order total (an upsell
 * accepted after the payment started raises it), converted with the rate frozen on the transaction.
 */
export function expectedCharge(order: { total: number; currency: string }, tx: { chargeCurrency: string | null; fxRate: number | null }): { amount: number; currency: string } {
  if (!tx.chargeCurrency || tx.chargeCurrency === order.currency || tx.fxRate == null) return { amount: Number(order.total), currency: order.currency }
  return { amount: roundMoney(Number(order.total) * Number(tx.fxRate), tx.chargeCurrency), currency: tx.chargeCurrency }
}
