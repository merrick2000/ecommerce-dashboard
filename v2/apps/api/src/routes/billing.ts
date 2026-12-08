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
import { setRenewalCanceled, whopGateway } from '../services/billing-whop'
import { subscriptions } from '../db/schema'
import { eq } from 'drizzle-orm'
import { db } from '../db/client'
import { contactMessages } from '../db/schema'
import { clientIp } from '../lib/rate-limit'
import { enqueue } from '../jobs/queue'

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
      /** Card through Whop, when the platform account is connected: dollars or euros. */
      card: features.billing ? await whopGateway() : null,
      /** Monthly card renewal in progress (canceled: stops at the end of the paid period). */
      renewal: await (async () => {
        const [s] = await db.select({ ref: subscriptions.renewalRef, canceled: subscriptions.renewalCanceled, until: subscriptions.currentPeriodEnd }).from(subscriptions).where(eq(subscriptions.userId, user.id)).limit(1)
        return s?.ref ? { canceled: s.canceled, until: s.until.toISOString() } : null
      })(),
    })
  })
  /** Stops (or resumes) the monthly card renewal. The plan stays active until the end of the paid period. */
  .post('/renewal', rateLimit({ key: 'billing-renewal', limit: 10, windowSec: 600 }), v('json', z.object({ canceled: z.boolean() })), async (c) => {
    await setRenewalCanceled(c.get('user').id, c.req.valid('json').canceled)
    return c.json({ ok: true })
  })
  /**
   * Demandes depuis la page Abonnement : offre sur mesure (projet à étudier) ou paiement par carte souhaité.
   * Rangées dans la boîte « Messages » du super admin, avec une alerte.
   */
  .post(
    '/request',
    rateLimit({ key: 'billing-request', limit: 6, windowSec: 3600 }),
    v(
      'json',
      z.discriminatedUnion('kind', [
        z.object({
          kind: z.literal('custom'),
          company: z.string().trim().max(120).optional(),
          stores: z.string().trim().max(40).optional(),
          orders: z.string().trim().max(40).optional(),
          needs: z.array(z.string().trim().max(80)).max(10).default([]),
          phone: z.string().trim().max(40).optional(),
          message: z.string().trim().min(10, 'Décrivez votre projet en quelques mots').max(3000),
        }),
        z.object({ kind: z.literal('card'), plan: z.string().max(20).optional(), message: z.string().trim().max(1000).optional() }),
      ]),
    ),
    async (c) => {
      const user = c.get('user')
      const b = c.req.valid('json')
      const lines =
        b.kind === 'custom'
          ? [
              'Demande d’offre sur mesure (page Abonnement)',
              b.company && `Marque ou entreprise : ${b.company}`,
              b.stores && `Boutiques : ${b.stores}`,
              b.orders && `Commandes par mois : ${b.orders}`,
              b.needs.length ? `Besoins : ${b.needs.join(', ')}` : null,
              b.phone && `Téléphone / WhatsApp : ${b.phone}`,
              '',
              b.message,
            ]
          : ['Souhaite payer son abonnement par carte bancaire (page Abonnement)', b.plan && `Formule visée : ${b.plan}`, b.message ? `\n${b.message}` : null]
      const message = lines.filter((l): l is string => typeof l === 'string').join('\n')
      await db.insert(contactMessages).values({ name: user.name, email: user.email, phone: (b.kind === 'custom' ? b.phone : null) || user.phone || null, message, page: b.kind === 'custom' ? 'abonnement-sur-mesure' : 'abonnement-carte', lang: user.uiLocale ?? 'fr', ip: clientIp((n) => c.req.header(n)).slice(0, 64) })
      await enqueue('admin.notify', {
        title: b.kind === 'custom' ? `Offre sur mesure : ${user.name}` : `Paiement par carte demandé : ${user.name}`,
        body: b.kind === 'custom' ? [b.company, b.stores && `${b.stores} boutiques`, b.orders && `${b.orders} commandes/mois`].filter(Boolean).join(' · ') || b.message.slice(0, 140) : user.email,
        path: '/admin/messages',
        tag: `billing-request-${user.id}`,
      })
      return c.json({ ok: true }, 201)
    },
  )
  .post('/checkout', rateLimit({ key: 'billing', limit: 10, windowSec: 600 }), v('json', billingCheckoutSchema), async (c) => {
    const user = c.get('user')
    if (!(await resolveFeatures(user)).billing) throw new HttpError(403, 'Le paiement des abonnements n’est pas encore ouvert. Tu seras prévenu.', 'billing_disabled')
    return c.json(await startBillingPayment(user, c.req.valid('json')))
  })
  .get('/payments/:id', v('param', z.object({ id: z.coerce.number().int().positive() })), async (c) => {
    const status = await refreshBillingPayment(c.req.valid('param').id, c.get('user').id)
    return c.json({ status, plan: await planForUser(c.get('user')) })
  })
