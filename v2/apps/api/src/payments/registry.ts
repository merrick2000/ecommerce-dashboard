import { PROVIDER_FAMILY, type PaymentFamily, type PaymentProvider } from '@zuri/shared'
import { Chariow } from './providers/chariow'
import { FedaPay } from './providers/fedapay'
import { FeexPay } from './providers/feexpay'
import { Maketou } from './providers/maketou'
import { PawaPay } from './providers/pawapay'
import { PayDunya } from './providers/paydunya'
import { Paypal, PAYPAL_CURRENCIES } from './providers/paypal'
import { Stripe } from './providers/stripe'
import { Whop, WHOP_CURRENCIES, WhopPlatform } from './providers/whop'
import type { PaymentProviderClient, ProviderMode } from './types'

/**
 * What each provider can do. Adding a provider means: one client in providers/, one entry here,
 * one case in the factory below. The rest of the payment flow reads these capabilities.
 */
export interface ProviderSpec {
  family: PaymentFamily
  /** Hosted platform (Chariow, Maketou): live keys only, a sale marked failed can still turn paid later. */
  hosted: boolean
  /** Currencies the provider can charge. null: it charges the order currency as is. */
  currencies: readonly string[] | null
  /** Paid by network (MTN, Moov...) through the ROUTING table, with automatic fallback between providers. */
  routed: boolean
  /** The provider can refund a paid payment through its API. */
  refunds: boolean
}

export const PROVIDER_SPECS: Record<PaymentProvider, ProviderSpec> = {
  // Payment Orchestrator: a payment session of its own (services/po.ts), never called through a client.
  orchestrator: { family: PROVIDER_FAMILY.orchestrator, hosted: false, currencies: null, routed: false, refunds: false },
  feexpay: { family: PROVIDER_FAMILY.feexpay, hosted: false, currencies: null, routed: true, refunds: false },
  fedapay: { family: PROVIDER_FAMILY.fedapay, hosted: false, currencies: null, routed: true, refunds: false },
  paydunya: { family: PROVIDER_FAMILY.paydunya, hosted: false, currencies: null, routed: true, refunds: false },
  pawapay: { family: PROVIDER_FAMILY.pawapay, hosted: false, currencies: null, routed: true, refunds: false },
  chariow: { family: PROVIDER_FAMILY.chariow, hosted: true, currencies: null, routed: false, refunds: false },
  maketou: { family: PROVIDER_FAMILY.maketou, hosted: true, currencies: null, routed: false, refunds: false },
  // Stripe charges the order currency as is (FCFA included, settled by Stripe in the seller's currency).
  stripe: { family: PROVIDER_FAMILY.stripe, hosted: false, currencies: null, routed: false, refunds: false },
  // PayPal refuses FCFA: such orders are charged in euros at the fixed parity (first currency of the list).
  paypal: { family: PROVIDER_FAMILY.paypal, hosted: false, currencies: PAYPAL_CURRENCIES, routed: false, refunds: false },
  // Whop: card payments in the seller's Whop account; FCFA is charged in euros at the fixed parity.
  whop: { family: PROVIDER_FAMILY.whop, hosted: false, currencies: WHOP_CURRENCIES, routed: false, refunds: false },
  // Whop subaccount opened by Zuri for an approved seller (digital products only, Zuri's fee on each sale).
  whop_platform: { family: PROVIDER_FAMILY.whop_platform, hosted: false, currencies: WHOP_CURRENCIES, routed: false, refunds: false },
}

export const specOf = (provider: string): ProviderSpec | null => PROVIDER_SPECS[provider as PaymentProvider] ?? null
export const isHosted = (provider: string) => specOf(provider)?.hosted === true
export const HOSTED_PROVIDERS = (Object.keys(PROVIDER_SPECS) as PaymentProvider[]).filter((p) => PROVIDER_SPECS[p].hosted)

/** Client factory, replaceable in tests. Returns null when the keys are incomplete. */
export let makeClient = (provider: PaymentProvider, mode: ProviderMode, c: Record<string, string>): PaymentProviderClient | null => {
  switch (provider) {
    case 'feexpay':
      return c.apiKey && c.shopId ? new FeexPay({ apiKey: c.apiKey, shopId: c.shopId }) : null
    case 'fedapay':
      return c.apiKey ? new FedaPay({ apiKey: c.apiKey }, mode) : null
    case 'paydunya':
      return c.masterKey && c.publicKey && c.privateKey && c.token ? new PayDunya({ masterKey: c.masterKey, publicKey: c.publicKey, privateKey: c.privateKey, token: c.token }, mode) : null
    case 'pawapay':
      return c.apiKey ? new PawaPay({ apiKey: c.apiKey }, mode) : null
    // Hosted platforms: no sandbox, always the live keys.
    case 'chariow':
      return c.apiKey ? new Chariow({ apiKey: c.apiKey, webhookSecret: c.webhookSecret }) : null
    case 'maketou':
      return c.apiKey ? new Maketou({ apiKey: c.apiKey }) : null
    case 'stripe':
      return c.secretKey ? new Stripe({ secretKey: c.secretKey, webhookSecret: c.webhookSecret }) : null
    case 'paypal':
      return c.clientId && c.clientSecret ? new Paypal({ clientId: c.clientId, clientSecret: c.clientSecret, webhookId: c.webhookId }, mode) : null
    case 'whop':
      return c.apiKey && c.companyId ? new Whop({ apiKey: c.apiKey, companyId: c.companyId, webhookSecret: c.webhookSecret }, mode) : null
    case 'whop_platform':
      return c.accountId
        ? new WhopPlatform(
            { accountId: c.accountId, feePercent: Number(c.feePercent ?? 0), feeFixedCents: Number(c.feeFixedCents ?? 0), minPriceCents: Number(c.minPriceCents ?? 0) },
            mode,
            async () => (await import('../services/billing-whop')).platformWhop(),
            async (amount, currency) => (await import('../services/fx')).convert(amount, currency, 'USD'),
          )
        : null
    case 'orchestrator':
      return null
  }
}

export function setClientFactory(f: typeof makeClient) {
  makeClient = f
}
