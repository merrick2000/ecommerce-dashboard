import { billingCheckoutSchema, billingCurrencyFor, DEFAULT_CARD_CONTACT, PLANS, type CardContact } from '@zuri/shared'
import { Hono } from 'hono'
import { z } from 'zod'
import { requireAuth } from '../lib/auth'
import type { AppEnv } from '../lib/context'
import { HttpError } from '../lib/errors'
import { rateLimit } from '../lib/rate-limit'
import { v } from '../lib/validate'
import { billingGateway, billingHistory, billingNetworks, billingPromo, refreshBillingPayment, startBillingPayment } from '../services/billing'
import { countOwnedStores, getSetting, planForUser, resolveFeatures } from '../services/platform'

/** Contact affiché pour payer par carte (bientôt) : WhatsApp ou email du support. */
export async function cardContact(): Promise<CardContact & { href: string }> {
  const cfg = { ...DEFAULT_CARD_CONTACT, ...((await getSetting<Partial<CardContact> | null>('billing.cardContact', null)) ?? {}) }
  const wa = cfg.whatsapp || (await getSetting<string | null>('contact.whatsapp', null))
  if (cfg.channel === 'whatsapp' && wa) return { ...cfg, whatsapp: wa, href: `https://wa.me/${wa.replace(/\D/g, '')}?text=${encodeURIComponent('Bonjour, je souhaite payer mon abonnement Zuri par carte bancaire.')}` }
  return { ...cfg, channel: 'email', href: `mailto:${cfg.email}?subject=${encodeURIComponent('Paiement par carte de mon abonnement Zuri')}` }
}

export const billingRoutes = new Hono<AppEnv>()
  .use(requireAuth)
  /** Formule actuelle, formules disponibles, utilisation, historique. */
  .get('/', async (c) => {
    const user = c.get('user')
    const features = await resolveFeatures(user)
    return c.json({
      plan: await planForUser(user),
      plans: Object.values(PLANS),
      usage: { stores: await countOwnedStores(user.id) },
      canPay: features.billing,
      networks: features.billing ? await billingNetworks() : [],
      /** Payment Orchestrator (widget) quand le compte de la plateforme est configuré, sinon paiement direct. */
      gateway: features.billing ? await billingGateway() : { kind: 'direct' as const },
      payments: await billingHistory(user.id),
      promo: await billingPromo(),
      /** Pays du vendeur (profil, sinon celui de sa connexion) : devise d'affichage par défaut. */
      display: (() => {
        const country = (user.country || c.req.header('cf-ipcountry') || '').toUpperCase().slice(0, 2) || null
        return { country, currency: billingCurrencyFor(country) }
      })(),
      cardContact: await cardContact(),
    })
  })
  .post('/checkout', rateLimit({ key: 'billing', limit: 10, windowSec: 600 }), v('json', billingCheckoutSchema), async (c) => {
    const user = c.get('user')
    if (!(await resolveFeatures(user)).billing) throw new HttpError(403, 'Le paiement des abonnements n’est pas encore ouvert. Tu seras prévenu.', 'billing_disabled')
    return c.json(await startBillingPayment(user, c.req.valid('json')))
  })
  .get('/payments/:id', v('param', z.object({ id: z.coerce.number().int().positive() })), async (c) => {
    const status = await refreshBillingPayment(c.req.valid('param').id, c.get('user').id)
    return c.json({ status, plan: await planForUser(c.get('user')) })
  })
