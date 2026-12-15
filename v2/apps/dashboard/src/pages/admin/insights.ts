/** Labels and URL helpers shared by the adoption, funnel and accounts pages of the super admin. */
import { t } from '@/lib/i18n'

export type FeatureGroup = { id: string; title: string; features: { key: string; label: string }[] }

const L = (key: string, fr: string, en: string) => ({ key, label: t(fr, en) })

/** Features, grouped as the owner thinks about them (keys match services/admin-insights.ts). */
export const featureGroups = (): FeatureGroup[] => [
  {
    id: 'domain',
    title: t('Domaine personnalisé', 'Custom domain'),
    features: [L('domain_any', 'Domaine ajouté', 'Domain added'), L('domain_active', 'Connecté et actif', 'Connected and live'), L('domain_pending', 'En attente de connexion', 'Waiting to connect'), L('domain_failed', 'En erreur', 'Failing')],
  },
  {
    id: 'sheets',
    title: 'Google Sheets',
    features: [L('sheets_any', 'Google Sheets relié', 'Google Sheets linked'), L('sheets_active', 'Synchro active', 'Sync running'), L('sheets_paused', 'Synchro en pause (accès perdu)', 'Sync paused (access lost)'), L('sheets_setup', 'Réglage pas terminé', 'Setup not finished')],
  },
  {
    id: 'payments',
    title: t('Paiements', 'Payments'),
    features: [
      L('pay_online', 'Au moins un paiement en ligne', 'At least one online payment'),
      L('pay_mobile_money', 'Mobile Money', 'Mobile Money'),
      L('pay_card', 'Carte bancaire', 'Card'),
      L('cod', 'Paiement à la livraison', 'Cash on delivery'),
      L('manual_payment', 'Paiement manuel (Wave, virement)', 'Manual payment (Wave, transfer)'),
      L('wallet', 'Portefeuille Zuri', 'Zuri wallet'),
      L('pay_orchestrator', 'Payment Orchestrator', 'Payment Orchestrator'),
      L('pay_feexpay', 'FeexPay', 'FeexPay'),
      L('pay_fedapay', 'FedaPay', 'FedaPay'),
      L('pay_paydunya', 'PayDunya', 'PayDunya'),
      L('pay_pawapay', 'pawaPay', 'pawaPay'),
      L('pay_stripe', 'Stripe', 'Stripe'),
      L('pay_paypal', 'PayPal', 'PayPal'),
      L('pay_whop', 'Whop (compte du vendeur)', 'Whop (seller account)'),
      L('pay_whop_platform', 'Carte via Zuri (Whop)', 'Card via Zuri (Whop)'),
      L('pay_chariow', 'Chariow', 'Chariow'),
      L('pay_maketou', 'Maketou', 'Maketou'),
    ],
  },
  {
    id: 'tracking',
    title: t('Publicité et suivi', 'Ads and tracking'),
    features: [L('meta_pixel', 'Pixel Meta', 'Meta pixel'), L('meta_capi', 'API Conversions Meta active', 'Meta Conversions API live'), L('capi_paused', 'API Conversions en pause (jeton refusé)', 'Conversions API paused (token refused)'), L('tiktok_pixel', 'Pixel TikTok', 'TikTok pixel'), L('clarity', 'Microsoft Clarity', 'Microsoft Clarity')],
  },
  {
    id: 'selling',
    title: t('Outils de vente', 'Sales tools'),
    features: [
      L('cart', 'Panier', 'Cart'),
      L('abandoned_cart', 'Relance des paniers abandonnés', 'Abandoned cart follow-up'),
      L('sales_popup', 'Popup des ventes récentes', 'Recent sales popup'),
      L('marketing_popups', 'Popups marketing', 'Marketing popups'),
      L('promo_codes', 'Codes promo', 'Promo codes'),
      L('upsell', 'Tunnel de vente (offres après achat)', 'Sales funnel (post-purchase offers)'),
      L('bundles', 'Packs de produits', 'Product bundles'),
      L('delivery_zones', 'Zones de livraison', 'Delivery zones'),
    ],
  },
  {
    id: 'store',
    title: t('Boutique et équipe', 'Store and team'),
    features: [
      L('site_published', 'Site de la boutique publié (bêta)', 'Store site published (beta)'),
      L('site_draft', 'Site commencé, pas publié (bêta)', 'Store site started, not published (beta)'),
      L('events', 'Billetterie', 'Ticketing'),
      L('team', 'Équipe invitée', 'Team invited'),
      L('auto_currency', 'Prix dans la devise du visiteur', 'Prices in the visitor currency'),
      L('hide_branding', 'Mention Zuri retirée', 'Zuri mention removed'),
      L('paused', 'Boutique en pause', 'Store paused'),
    ],
  },
  {
    id: 'account',
    title: t('Compte', 'Account'),
    features: [L('telegram', 'Telegram relié', 'Telegram linked'), L('api_keys', 'Clés API créées', 'API keys created'), L('referred', 'Venu par parrainage', 'Came through a referral'), L('referrer', 'A parrainé quelqu’un', 'Referred someone')],
  },
]

export const featureLabel = (key: string) => featureGroups().flatMap((g) => g.features).find((f) => f.key === key)?.label ?? key

export type SubState = 'paid' | 'offered' | 'trial' | 'expired' | 'churned'
export const subLabel = (k: string) =>
  ({
    paid: t('Abonné payant', 'Paying'),
    offered: t('Formule offerte', 'Plan offered'),
    trial: t('Période gratuite', 'Free period'),
    expired: t('Gratuit terminé', 'Free period over'),
    churned: t('A payé puis arrêté', 'Paid then stopped'),
    ever_paid: t('A déjà payé', 'Has paid before'),
    never_paid: t('N’a jamais payé', 'Never paid'),
  })[k] ?? k

/** Filters of the accounts list, as they appear in the URL. */
export const FILTER_KEYS = ['q', 'type', 'sub', 'plan', 'from', 'to', 'login', 'country', 'kind', 'orders', 'orders30', 'revenue', 'stage', 'has', 'lacks', 'sort'] as const
export type FilterKey = (typeof FILTER_KEYS)[number]

/** Choices of each select filter (value '' = no filter). */
export const filterOptions = (): Partial<Record<FilterKey, { value: string; label: string }[]>> => ({
  type: [
    { value: 'sellers', label: t('Vendeurs', 'Sellers') },
    { value: 'team', label: t('Membres d’équipe seulement', 'Team members only') },
    { value: 'admins', label: t('Administrateurs', 'Admins') },
  ],
  sub: ['paid', 'offered', 'trial', 'expired', 'churned', 'ever_paid', 'never_paid'].map((value) => ({ value, label: subLabel(value) })),
  plan: [
    { value: 'starter', label: 'Starter' },
    { value: 'pro', label: 'Pro' },
    { value: 'business', label: 'Business' },
  ],
  stage: [
    { value: 'no_store', label: t('Sans boutique', 'No store') },
    { value: 'no_product', label: t('Boutique sans produit', 'Store without product') },
    { value: 'no_order', label: t('Produits, pas encore de vente', 'Products, no sale yet') },
    { value: 'active', label: t('A déjà vendu', 'Has sold') },
  ],
  kind: [
    { value: 'physical', label: t('Produits physiques', 'Physical products') },
    { value: 'digital', label: t('Produits digitaux', 'Digital products') },
    { value: 'events', label: t('Billetterie', 'Ticketing') },
  ],
  orders: [
    { value: 'none', label: t('Aucune commande', 'No order') },
    { value: 'any', label: t('Au moins une', 'At least one') },
  ],
  orders30: [
    { value: 'none', label: t('Aucune', 'None') },
    { value: 'any', label: t('Au moins une', 'At least one') },
    { value: 'some', label: t('1 à 29', '1 to 29') },
    { value: 'many', label: t('30 ou plus', '30 or more') },
  ],
  revenue: [
    { value: 'none', label: t('Rien de livré', 'Nothing delivered') },
    { value: 'low', label: t('Moins de 100 000 F', 'Under 100,000 F') },
    { value: 'mid', label: t('100 000 à 1 million F', '100,000 to 1 million F') },
    { value: 'high', label: t('1 million F ou plus', '1 million F or more') },
  ],
  login: [
    { value: 'd7', label: t('Ces 7 derniers jours', 'In the last 7 days') },
    { value: 'd30', label: t('Ces 30 derniers jours', 'In the last 30 days') },
    { value: 'over30', label: t('Pas depuis 30 jours', 'Not for 30 days') },
    { value: 'over90', label: t('Pas depuis 90 jours', 'Not for 90 days') },
    { value: 'never', label: t('Jamais revenu', 'Never came back') },
  ],
  sort: [
    { value: 'recent', label: t('Inscrits récents', 'Newest signups') },
    { value: 'oldest', label: t('Inscrits anciens', 'Oldest signups') },
    { value: 'login', label: t('Dernière connexion', 'Last login') },
    { value: 'orders', label: t('Plus de commandes', 'Most orders') },
    { value: 'orders30', label: t('Plus de commandes (30 j)', 'Most orders (30 d)') },
    { value: 'revenue', label: t('Plus gros chiffre livré', 'Highest delivered sales') },
    { value: 'last_order', label: t('Dernière commande', 'Latest order') },
    { value: 'name', label: t('Nom', 'Name') },
  ],
})

export const filterTitle = (k: FilterKey) =>
  ({
    q: t('Recherche', 'Search'),
    type: t('Type de compte', 'Account type'),
    sub: t('Abonnement', 'Subscription'),
    plan: t('Formule en cours', 'Current plan'),
    from: t('Inscrit depuis le', 'Signed up from'),
    to: t('Inscrit jusqu’au', 'Signed up until'),
    login: t('Dernière connexion', 'Last login'),
    country: t('Pays', 'Country'),
    kind: t('Type de boutique', 'Store type'),
    orders: t('Commandes (depuis le début)', 'Orders (all time)'),
    orders30: t('Commandes (30 derniers jours)', 'Orders (last 30 days)'),
    revenue: t('Chiffre livré', 'Delivered sales'),
    stage: t('Étape de démarrage', 'Onboarding stage'),
    has: t('Utilise', 'Uses'),
    lacks: t('N’utilise pas', 'Does not use'),
    sort: t('Tri', 'Sort'),
  })[k]

/** Link to the accounts list with these filters. */
export function accountsLink(filter: Record<string, string | undefined>) {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(filter)) if (v) qs.set(k, v)
  const s = qs.toString()
  return `/admin/users${s ? `?${s}` : ''}`
}

export const pct = (n: number, of: number) => (of > 0 ? Math.round((n / of) * 100) : 0)
