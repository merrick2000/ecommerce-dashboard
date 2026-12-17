/**
 * Contrat partagé entre l'API (apps/api), le dashboard (apps/dashboard) et,
 * à terme, le storefront. Toute donnée qui traverse le réseau est décrite ici.
 */
import { z } from 'zod'
import { ticketDesignSchema } from './ticket'
export * from './ticket'
import { CUSTOM_FIELD_TYPES, DEFAULT_FORM_FIELDS, DEFAULT_FORM_TEXTS, DEFAULT_ORDER_FORM, type OrderForm } from './form-runtime'

export * from './form-runtime'

// ─── Énumérations ────────────────────────────────────────────────────────────

export const CURRENCIES = ['XOF', 'XAF', 'GNF', 'CDF', 'NGN', 'GHS', 'KES', 'MAD', 'EUR', 'USD', 'CAD', 'TZS', 'UGX', 'RWF', 'ZMW', 'MWK', 'ETB', 'SLE', 'MZN', 'LSL',
  // Vague 2 : grands marchés du paiement à la livraison (Golfe, Europe de l'Est et du Sud, Amérique latine, Asie).
  'AED', 'SAR', 'KWD', 'QAR', 'OMR', 'BHD', 'JOD', 'RON', 'PLN', 'CZK', 'HUF', 'RSD', 'MXN', 'COP', 'CLP', 'PEN', 'GTQ',
  'PHP', 'IDR', 'MYR', 'VND', 'THB', 'INR', 'PKR', 'BDT',
  // Vague 3 : reste des marchés du commerce en ligne (Europe de l'Ouest et du Nord, Europe centrale et Balkans, Turquie,
  // Caucase et Asie centrale, Moyen-Orient, Amérique latine et Caraïbes, Asie de l'Est et du Sud, Océanie).
  'GBP', 'CHF', 'SEK', 'NOK', 'DKK', 'ISK', 'ALL', 'MKD', 'BAM', 'MDL', 'TRY', 'GEL', 'AMD', 'AZN', 'KZT', 'UZS',
  'ILS', 'IQD', 'LBP', 'BRL', 'ARS', 'UYU', 'PYG', 'BOB', 'DOP', 'CRC', 'HNL', 'NIO', 'JMD', 'TTD', 'HTG',
  'JPY', 'KRW', 'TWD', 'SGD', 'HKD', 'AUD', 'NZD', 'NPR', 'LKR', 'KHR', 'LAK', 'MNT'] as const
/** Devise habituelle par pays (création de boutique) ; le vendeur peut en choisir une autre. */
export const COUNTRY_CURRENCY: Record<string, (typeof CURRENCIES)[number]> = {
  BJ: 'XOF', CI: 'XOF', SN: 'XOF', TG: 'XOF', BF: 'XOF', ML: 'XOF', NE: 'XOF', GW: 'XOF',
  CM: 'XAF', GA: 'XAF', CG: 'XAF', TD: 'XAF', CF: 'XAF', GQ: 'XAF',
  GN: 'GNF', CD: 'CDF', NG: 'NGN', GH: 'GHS', KE: 'KES', MA: 'MAD',
  TZ: 'TZS', UG: 'UGX', RW: 'RWF', ZM: 'ZMW', MW: 'MWK', ET: 'ETB', SL: 'SLE', MZ: 'MZN', LS: 'LSL',
  FR: 'EUR', BE: 'EUR', CA: 'CAD',
  AE: 'AED', SA: 'SAR', KW: 'KWD', QA: 'QAR', OM: 'OMR', BH: 'BHD', JO: 'JOD',
  RO: 'RON', PL: 'PLN', CZ: 'CZK', HU: 'HUF', BG: 'EUR', GR: 'EUR', HR: 'EUR', RS: 'RSD', PT: 'EUR',
  MX: 'MXN', CO: 'COP', CL: 'CLP', PE: 'PEN', EC: 'USD', GT: 'GTQ',
  PH: 'PHP', ID: 'IDR', MY: 'MYR', VN: 'VND', TH: 'THB', IN: 'INR', PK: 'PKR', BD: 'BDT',
  // Vague 3. Zone euro (dont le Monténégro, qui utilise l'euro) ; dollar au Panama, au Salvador, au Liban (économie
  // très dollarisée) et au Cambodge (prix du commerce surtout en dollars ; le riel reste disponible).
  US: 'USD', GB: 'GBP', CH: 'CHF', IT: 'EUR', ES: 'EUR',
  DE: 'EUR', NL: 'EUR', AT: 'EUR', IE: 'EUR', LU: 'EUR', FI: 'EUR', SK: 'EUR', SI: 'EUR', LT: 'EUR', LV: 'EUR', EE: 'EUR', CY: 'EUR', MT: 'EUR', ME: 'EUR',
  DK: 'DKK', SE: 'SEK', NO: 'NOK', IS: 'ISK', AL: 'ALL', MK: 'MKD', BA: 'BAM', MD: 'MDL',
  TR: 'TRY', GE: 'GEL', AM: 'AMD', AZ: 'AZN', KZ: 'KZT', UZ: 'UZS', IL: 'ILS', LB: 'USD', IQ: 'IQD',
  BR: 'BRL', AR: 'ARS', UY: 'UYU', PY: 'PYG', BO: 'BOB', DO: 'DOP', CR: 'CRC', PA: 'USD', HN: 'HNL', SV: 'USD', NI: 'NIO',
  JM: 'JMD', TT: 'TTD', HT: 'HTG',
  JP: 'JPY', KR: 'KRW', TW: 'TWD', SG: 'SGD', HK: 'HKD', AU: 'AUD', NZ: 'NZD', NP: 'NPR', LK: 'LKR', KH: 'USD', LA: 'LAK', MN: 'MNT',
}
export const currencySchema = z.enum(CURRENCIES)
export type Currency = z.infer<typeof currencySchema>

/** Fuseau par défaut selon le pays (les stats « par jour » suivent l'heure locale de la boutique). */
export const COUNTRY_TIMEZONES: Record<string, string> = {
  BJ: 'Africa/Porto-Novo', TG: 'Africa/Lome', CI: 'Africa/Abidjan', SN: 'Africa/Dakar', BF: 'Africa/Ouagadougou', ML: 'Africa/Bamako',
  NE: 'Africa/Niamey', GN: 'Africa/Conakry', CM: 'Africa/Douala', GA: 'Africa/Libreville', CG: 'Africa/Brazzaville', CD: 'Africa/Kinshasa',
  NG: 'Africa/Lagos', GH: 'Africa/Accra', KE: 'Africa/Nairobi', RW: 'Africa/Kigali', TZ: 'Africa/Dar_es_Salaam', UG: 'Africa/Kampala',
  MA: 'Africa/Casablanca', FR: 'Europe/Paris', BE: 'Europe/Brussels', CA: 'America/Toronto', US: 'America/New_York',
  AE: 'Asia/Dubai', SA: 'Asia/Riyadh', KW: 'Asia/Kuwait', QA: 'Asia/Qatar', OM: 'Asia/Muscat', BH: 'Asia/Bahrain', JO: 'Asia/Amman',
  RO: 'Europe/Bucharest', PL: 'Europe/Warsaw', CZ: 'Europe/Prague', HU: 'Europe/Budapest', BG: 'Europe/Sofia', GR: 'Europe/Athens',
  HR: 'Europe/Zagreb', RS: 'Europe/Belgrade', PT: 'Europe/Lisbon', MX: 'America/Mexico_City', CO: 'America/Bogota', CL: 'America/Santiago',
  PE: 'America/Lima', EC: 'America/Guayaquil', GT: 'America/Guatemala', PH: 'Asia/Manila', ID: 'Asia/Jakarta', MY: 'Asia/Kuala_Lumpur',
  VN: 'Asia/Ho_Chi_Minh', TH: 'Asia/Bangkok', IN: 'Asia/Kolkata', PK: 'Asia/Karachi', BD: 'Asia/Dhaka',
  // Vague 3.
  GB: 'Europe/London', CH: 'Europe/Zurich', IT: 'Europe/Rome', ES: 'Europe/Madrid',
  DE: 'Europe/Berlin', NL: 'Europe/Amsterdam', AT: 'Europe/Vienna', IE: 'Europe/Dublin', LU: 'Europe/Luxembourg', DK: 'Europe/Copenhagen',
  SE: 'Europe/Stockholm', NO: 'Europe/Oslo', FI: 'Europe/Helsinki', IS: 'Atlantic/Reykjavik', SK: 'Europe/Bratislava', SI: 'Europe/Ljubljana',
  LT: 'Europe/Vilnius', LV: 'Europe/Riga', EE: 'Europe/Tallinn', CY: 'Asia/Nicosia', MT: 'Europe/Malta', AL: 'Europe/Tirane',
  MK: 'Europe/Skopje', BA: 'Europe/Sarajevo', ME: 'Europe/Podgorica', MD: 'Europe/Chisinau', TR: 'Europe/Istanbul', GE: 'Asia/Tbilisi',
  AM: 'Asia/Yerevan', AZ: 'Asia/Baku', KZ: 'Asia/Almaty', UZ: 'Asia/Tashkent', IL: 'Asia/Jerusalem', LB: 'Asia/Beirut', IQ: 'Asia/Baghdad',
  BR: 'America/Sao_Paulo', AR: 'America/Argentina/Buenos_Aires', UY: 'America/Montevideo', PY: 'America/Asuncion', BO: 'America/La_Paz',
  DO: 'America/Santo_Domingo', CR: 'America/Costa_Rica', PA: 'America/Panama', HN: 'America/Tegucigalpa', SV: 'America/El_Salvador',
  NI: 'America/Managua', JM: 'America/Jamaica', TT: 'America/Port_of_Spain', HT: 'America/Port-au-Prince', JP: 'Asia/Tokyo', KR: 'Asia/Seoul',
  TW: 'Asia/Taipei', SG: 'Asia/Singapore', HK: 'Asia/Hong_Kong', AU: 'Australia/Sydney', NZ: 'Pacific/Auckland', NP: 'Asia/Kathmandu',
  LK: 'Asia/Colombo', KH: 'Asia/Phnom_Penh', LA: 'Asia/Vientiane', MN: 'Asia/Ulaanbaatar',
}
export const timezoneForCountry = (country: string) => COUNTRY_TIMEZONES[country.toUpperCase()] ?? 'Africa/Lagos'
export const timezoneSchema = z.string().refine((tz) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}, 'Fuseau horaire invalide')

export const LOCALES = ['fr', 'en'] as const
export const localeSchema = z.enum(LOCALES)

// ─── Équipe : rôles, permissions, périmètre produits ─────────────────────────

export const STORE_ROLES = ['owner', 'admin', 'store_manager', 'order_manager', 'closer', 'door'] as const
export const storeRoleSchema = z.enum(STORE_ROLES)
export type StoreRole = z.infer<typeof storeRoleSchema>

export const ROLE_LABELS: Record<StoreRole, string> = {
  owner: 'Propriétaire',
  admin: 'Administrateur',
  store_manager: 'Gestionnaire boutique',
  order_manager: 'Gestionnaire commandes',
  closer: 'Closer',
  door: 'Contrôleur d’entrée',
}

export const ROLE_DESCRIPTIONS: Record<StoreRole, string> = {
  owner: 'Accès total, y compris les moyens de paiement et l’équipe.',
  admin: 'Tout gérer sauf les moyens de paiement et les intégrations.',
  store_manager: 'Produits, promos, zones de livraison. Voit les commandes.',
  order_manager: 'Toutes les commandes : appels, statuts, livraisons, attribution aux closers.',
  closer: 'Appelle et confirme les commandes des produits auxquels il a accès.',
  door: 'Scanne les billets à l’entrée, rien d’autre. Ne voit ni les ventes ni les clients.',
}

export const PERMISSIONS = [
  'orders.view',
  'orders.update',
  'orders.create',
  'orders.assign',
  'orders.payment',
  'orders.export',
  'customers.view',
  'customers.edit',
  'products.view',
  'products.edit',
  'marketing.edit',
  'delivery.edit',
  'store.settings',
  'team.manage',
  'payments.manage',
  'integrations.manage',
  'stats.view',
  'stats.revenue',
  'activity.view',
  'tickets.checkin',
  /** Participants of an event (names, ticket types, check-in state). */
  'tickets.view',
  /** Tickets added on site (cash sale, guests). */
  'tickets.add',
] as const
export type Permission = (typeof PERMISSIONS)[number]

const ALL_PERMISSIONS = [...PERMISSIONS]
export const ROLE_PERMISSIONS: Record<StoreRole, readonly Permission[]> = {
  owner: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS.filter((p) => p !== 'payments.manage' && p !== 'integrations.manage'),
  store_manager: ['products.view', 'products.edit', 'marketing.edit', 'delivery.edit', 'orders.view', 'customers.view', 'stats.view', 'activity.view', 'tickets.view'],
  order_manager: ['orders.view', 'orders.update', 'orders.create', 'orders.assign', 'customers.view', 'customers.edit', 'products.view', 'stats.view', 'activity.view', 'tickets.checkin', 'tickets.view', 'tickets.add'],
  closer: ['orders.view', 'orders.update', 'customers.view', 'products.view', 'stats.view', 'tickets.view'],
  /** Events stores: door staff, check-in only (participants list and on-site tickets are options). */
  door: ['tickets.checkin'],
}

/** Options cochables par membre, en plus de son rôle. */
export const memberOptionsSchema = z.object({
  /** Voir le chiffre d'affaires et les montants encaissés dans les statistiques. */
  viewRevenue: z.boolean().default(false),
  /** Exporter les commandes en CSV. */
  exportData: z.boolean().default(false),
  /** Door staff: see the participants of their events (names, ticket types, who already came in). */
  viewAttendees: z.boolean().default(false),
  /** Door staff: add tickets on site (cash sale, guests). */
  addTickets: z.boolean().default(false),
})
export type MemberOptions = z.infer<typeof memberOptionsSchema>

/** Rôles qui voient toujours toute la boutique (pas de périmètre produits). */
export const FULL_SCOPE_ROLES: readonly StoreRole[] = ['owner', 'admin']

export function permissionsFor(role: StoreRole, options: Partial<MemberOptions> = {}): Permission[] {
  const set = new Set<Permission>(ROLE_PERMISSIONS[role])
  if (options.viewRevenue) set.add('stats.revenue')
  if (options.exportData && set.has('orders.view')) set.add('orders.export')
  if (role === 'door' && options.viewAttendees) set.add('tickets.view')
  if (role === 'door' && options.addTickets) set.add('tickets.add')
  return [...set]
}

/** Peut-on attribuer ce rôle ? Seul le propriétaire nomme des admins ; personne ne nomme de propriétaire ici. */
export function canGrantRole(actor: StoreRole, target: StoreRole): boolean {
  if (target === 'owner') return false
  if (target === 'admin') return actor === 'owner'
  return actor === 'owner' || actor === 'admin'
}

const memberAccessFields = {
  role: storeRoleSchema.exclude(['owner']),
  /** null = tous les produits de la boutique ; sinon la liste des produits accessibles. */
  productIds: z.array(z.string().max(40)).max(500).nullable().default(null),
  options: memberOptionsSchema.default({ viewRevenue: false, exportData: false, viewAttendees: false, addTickets: false }),
}

export const invitationCreateSchema = z.object({
  email: z.string().trim().toLowerCase().email('Adresse email invalide'),
  ...memberAccessFields,
})
export type InvitationCreate = z.infer<typeof invitationCreateSchema>

export const memberUpdateSchema = z.object(memberAccessFields)
export type MemberUpdate = z.infer<typeof memberUpdateSchema>

export const inviteRegisterSchema = z.object({
  token: z.string().min(20).max(200),
  name: z.string().trim().min(2).max(120),
  password: z.string().min(10, '10 caractères minimum').max(200),
})

export const orderAssignSchema = z.object({ userId: z.number().int().positive().nullable() })

export interface TeamMember {
  userId: number
  name: string
  email: string
  avatarUrl: string | null
  role: StoreRole
  productIds: string[] | null
  options: MemberOptions
  lastLoginAt: string | null
  joinedAt: string
  /** Commandes en cours attribuées (nouvelles, injoignables, confirmées). */
  openOrders: number
}

export interface TeamInvitation {
  id: string
  email: string
  role: StoreRole
  productIds: string[] | null
  options: MemberOptions
  invitedBy: string | null
  expiresAt: string
  createdAt: string
}

export interface InvitationPreview {
  storeId: string
  storeName: string
  inviterName: string | null
  email: string
  role: StoreRole
  expired: boolean
  accepted: boolean
  /** Un compte existe déjà pour cet email (se connecter plutôt que s'inscrire). */
  hasAccount: boolean
}

export interface ActivityItem {
  id: string
  at: string
  actor: { id: number; name: string } | null
  /** order | product | promo | zone | store | team | payment_account */
  entityType: string
  entityId: string | null
  /** Libellé lisible de l'objet (n° de commande, nom de produit…). */
  entityLabel: string | null
  action: string
  message: string
  /** « api » : action faite par une IA ou une automatisation avec une clé API. */
  via?: 'api' | null
}

export const PRODUCT_TYPES = ['digital', 'physical'] as const
export const productTypeSchema = z.enum(PRODUCT_TYPES)
export type ProductType = z.infer<typeof productTypeSchema>

export const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'] as const
export const paymentStatusSchema = z.enum(PAYMENT_STATUSES)
export type PaymentStatus = z.infer<typeof paymentStatusSchema>

/**
 * Cycle de vie logistique (produits physiques, surtout paiement à la livraison).
 * Les commandes digitales passent directement à `delivered` une fois payées.
 */
export const FULFILLMENT_STATUSES = [
  'new', // reçue, à appeler
  'confirmed', // client joint, commande validée
  'unreachable', // client injoignable (rappels à faire)
  'shipped', // remise au livreur
  'delivered', // livrée (et encaissée si COD)
  'returned', // refusée / retournée
  'cancelled', // annulée avant expédition
] as const
export const fulfillmentStatusSchema = z.enum(FULFILLMENT_STATUSES)
export type FulfillmentStatus = z.infer<typeof fulfillmentStatusSchema>

/** Transitions autorisées : la machine d'état fait foi côté API et côté UI. */
export const FULFILLMENT_TRANSITIONS: Record<FulfillmentStatus, FulfillmentStatus[]> = {
  new: ['confirmed', 'unreachable', 'cancelled'],
  unreachable: ['confirmed', 'unreachable', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'returned'],
  delivered: ['returned'],
  returned: [],
  cancelled: ['new'],
}

export const PAYMENT_METHODS = ['mobile_money', 'cod', 'external', 'manual'] as const
export const paymentMethodSchema = z.enum(PAYMENT_METHODS)
export type PaymentMethod = z.infer<typeof paymentMethodSchema>

export const PAYMENT_PROVIDERS = ['orchestrator', 'feexpay', 'fedapay', 'paydunya', 'pawapay', 'chariow', 'maketou', 'stripe', 'paypal', 'whop', 'whop_platform'] as const
export const paymentProviderSchema = z.enum(PAYMENT_PROVIDERS)
export type PaymentProvider = z.infer<typeof paymentProviderSchema>

/**
 * Payment families: how the customer pays. Every provider belongs to exactly one family, which decides
 * what the checkout asks for (a phone and a network for Mobile Money, nothing for a hosted card page...).
 */
export const PAYMENT_FAMILIES = ['mobile_money', 'card', 'wallet', 'manual', 'platform'] as const
export type PaymentFamily = (typeof PAYMENT_FAMILIES)[number]
export const PROVIDER_FAMILY: Record<PaymentProvider, PaymentFamily> = {
  orchestrator: 'mobile_money',
  feexpay: 'mobile_money',
  fedapay: 'mobile_money',
  paydunya: 'mobile_money',
  pawapay: 'mobile_money',
  chariow: 'platform',
  maketou: 'platform',
  stripe: 'card',
  paypal: 'wallet',
  whop: 'card',
  /** Card through a Whop subaccount of Zuri (approved sellers, digital products only, platform fee). */
  whop_platform: 'card',
}

export const TEMPLATES = ['classic', 'dark_premium', 'minimalist_card'] as const
export const templateSchema = z.enum(TEMPLATES)

export const CTA_STYLES = ['default', 'shake', 'pulse', 'glow', 'bounce', 'gradient', 'large'] as const
export const ctaStyleSchema = z.enum(CTA_STYLES)

export const PAGE_BLOCKS = [
  'hero_image',
  'product_name',
  'price_cta',
  'video',
  'custom_text',
  'description',
  'features',
  'trust_badges',
  'guarantee',
  'testimonials',
  'faq',
] as const
export const pageBlockSchema = z.enum(PAGE_BLOCKS)

// ─── Identifiants publics ────────────────────────────────────────────────────

/**
 * Identifiants non séquentiels « à la Stripe » : préfixe + 16 caractères base62 aléatoires (~95 bits).
 * Ils apparaissent dans les URLs : impossibles à deviner, ne révèlent aucun volume.
 */
export const ID_PREFIXES = { store: 'shp', product: 'prd', order: 'ord', customer: 'cus', invitation: 'inv' } as const
const publicId = (prefix: string) => z.string().regex(new RegExp(`^${prefix}_[0-9A-Za-z]{8,32}$`), 'Identifiant invalide')
export const storeIdSchema = publicId(ID_PREFIXES.store)
export const productIdSchema = publicId(ID_PREFIXES.product)
export const orderIdSchema = publicId(ID_PREFIXES.order)
export const customerIdSchema = publicId(ID_PREFIXES.customer)
export const invitationIdSchema = publicId(ID_PREFIXES.invitation)

// ─── Briques réutilisables ───────────────────────────────────────────────────

const money = z.coerce.number().min(0).max(1_000_000_000)
/** Noms interdits pour une boutique : sous-domaines techniques et pages du site Zuri (SEO, tarifs, légal…). */
export const RESERVED_SLUGS = [
  'app', 'www', 'api', 'admin', 'dashboard', 'mail', 'email', 'static', 'cdn', 'assets', 'help', 'aide', 'support', 'blog', 'docs', 'status',
  'shop', 'store', 'zuri', 'login', 'auth', 'register', 'signup', 'inscription', 'connexion',
  'tarifs', 'prix', 'pricing', 'fonctionnalites', 'features', 'alternatives', 'alternative', 'comparatif', 'comparatifs', 'compare', 'vs',
  'guides', 'guide', 'ressources', 'pays', 'outils', 'modeles', 'exemples', 'metiers', 'cas', 'temoignages', 'partenaires', 'affiliation',
  'cgu', 'cgv', 'confidentialite', 'mentions-legales', 'legal', 'contact', 'a-propos', 'about', 'presse', 'carrieres', 'sitemap', 'robots',
  'nouveautes', 'changelog', 'en', 'fr', 'countries', 'privacy', 'terms', 'tools', 'img', 'og', 'images', 'villes', 'ville', 'cities', 'vendre', 'sell', 'bonus', 'offre', 'meilleur', 'meilleure', 'meilleurs', 'best', 'abonnement', 'billing',
  // Environnements et infrastructure (dev, prod, serveurs, messagerie, outils internes)
  'dev', 'develop', 'development', 'prod', 'production', 'preprod', 'staging', 'stage', 'stg', 'uat', 'qa', 'test', 'tests', 'testing', 'sandbox', 'demo',
  'preview', 'beta', 'alpha', 'canary', 'next', 'old', 'new', 'legacy', 'v1', 'v2', 'v3', 'local', 'localhost', 'internal', 'intranet', 'private', 'public',
  'origin', 'api-origin', 'edge', 'gateway', 'proxy', 'lb', 'node', 'server', 'servers', 'host', 'cloud', 'infra', 'ops', 'devops', 'deploy', 'dokploy', 'traefik',
  'webmail', 'mx', 'smtp', 'imap', 'pop', 'pop3', 'mail2', 'mailer', 'newsletter', 'postmaster', 'abuse', 'noreply', 'no-reply', 'bounce', 'bounces', 'autoconfig', 'autodiscover',
  'ns', 'ns1', 'ns2', 'ns3', 'dns', 'ftp', 'sftp', 'ssh', 'vpn', 'git', 'gitlab', 'github', 'ci', 'cd', 'jenkins', 'registry', 'docker', 'db', 'database', 'postgres', 'redis', 'pgadmin',
  'storage', 's3', 'r2', 'files', 'file', 'upload', 'uploads', 'media', 'download', 'downloads', 'backup', 'backups', 'logs', 'metrics', 'monitor', 'monitoring', 'grafana', 'sentry', 'analytics', 'stats', 'track', 'tracking', 'pixel',
  'webhook', 'webhooks', 'callback', 'oauth', 'sso', 'account', 'accounts', 'my', 'panel', 'console', 'manage', 'backoffice', 'root', 'system', 'superadmin', 'staff', 'team',
  'pay', 'payment', 'payments', 'checkout', 'invoice', 'invoices', 'wallet', 'secure', 'security', 'verify', 'cdn1', 'cdn2', 'socket', 'ws', 'wss', 'mcp', 'ai', 'bot',
  'zurisell', 'zuri-shop', 'official', 'officiel',
]
/** Variantes bloquées en plus de la liste : dev2, staging-eu, api-v2, mail-pro, prod1… */
const RESERVED_PREFIX = /^(dev|prod|preprod|staging|stage|test|preview|beta|sandbox|demo|api|admin|app|mail|webmail|smtp|cdn|static|origin|internal|zuri|zurisell)(-|\d|$)|^(ns|mx)\d+$/
/** Vrai si le nom ne peut pas servir de boutique ou de sous-domaine. */
export const isReservedSlug = (s: string) => RESERVED_SLUGS.includes(s.toLowerCase()) || RESERVED_PREFIX.test(s.toLowerCase())
/** Format seul : sert là où une boutique existante est désignée (commandes, réglages inchangés). */
const slugFormat = z
  .string()
  .min(2)
  .max(60)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lettres minuscules, chiffres et tirets uniquement')
export const RESERVED_SLUG_MESSAGE = 'Ce nom est réservé, choisissez-en un autre'
/** Nouveau nom de boutique : format + noms réservés interdits. */
const slug = slugFormat.refine((s) => !isReservedSlug(s), RESERVED_SLUG_MESSAGE)
const phone = z.string().trim().min(6).max(25).regex(/^\+?[0-9 ]+$/, 'Numéro invalide')
const httpUrl = z
  .string()
  .trim()
  .url()
  .refine((u) => /^https?:\/\//i.test(u), 'URL http(s) uniquement')

export const promoSchema = z.object({
  type: z.enum(['none', 'percentage', 'fixed']).default('none'),
  value: money.default(0),
  label: z.string().max(60).optional(),
  display: z.enum(['strikethrough', 'strikethrough_text', 'text_only']).default('strikethrough'),
})
export type Promo = z.infer<typeof promoSchema>

/** Offres par quantité (« 1 pour 10 000, 2 pour 18 000 »), très utilisées en COD. */
export const quantityOfferSchema = z.object({
  id: z.string().min(1).max(40),
  quantity: z.coerce.number().int().min(1).max(100),
  price: money,
  label: z.string().max(80).optional(),
  badge: z.string().max(30).optional(),
})
export type QuantityOffer = z.infer<typeof quantityOfferSchema>

export const descriptionCtaSchema = z.object({
  /** Repère du bouton : placé dans le texte par glisser-déposer (<div data-cta-slot="id">). */
  id: z.string().regex(/^[a-z0-9]{4,16}$/).optional(),
  text: z.string().min(1).max(80),
  action: z.enum(['scroll_to_form', 'custom_url']).default('scroll_to_form'),
  url: httpUrl.optional(),
  style: ctaStyleSchema.default('default'),
  alignment: z.enum(['left', 'center', 'full']).default('center'),
  afterParagraph: z.coerce.number().int().min(0).max(200).default(0),
  subText: z.string().max(120).optional(),
})

// ─── Formulaire de commande paramétrable ─────────────────────────────────────

const formText = (max: number) => z.string().max(max).default('')

export const orderFormFieldSchema = z
  .object({
    key: z.string().regex(/^(variant|quantity|name|phone|email|city|address|note|cf_[a-z0-9]{3,20})$/, 'Clé de champ invalide'),
    builtin: z.boolean(),
    type: z.enum(CUSTOM_FIELD_TYPES).nullable().default(null),
    visible: z.boolean().default(true),
    required: z.boolean().default(false),
    label: formText(80),
    placeholder: formText(120),
    help: formText(200),
    width: z.enum(['full', 'half']).default('full'),
    options: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  })
  .refine((f) => f.builtin === !f.key.startsWith('cf_'), 'Champ intégré ou personnalisé incohérent')
  .refine((f) => f.builtin || f.type !== null, 'Type requis pour un champ personnalisé')
  .refine((f) => !(f.type === 'select' || f.type === 'radio') || f.options.length > 0, 'Ajoutez au moins une option')

export const orderFormSchema = z.object({
  fields: z.array(orderFormFieldSchema).max(40).default(DEFAULT_FORM_FIELDS),
  texts: z
    .object({
      title: formText(120),
      subtitle: formText(300),
      submitCod: formText(80),
      submitOnline: formText(80),
      successTitle: formText(120),
      successMessage: formText(500),
      reassurance: z.array(z.string().trim().min(1).max(120)).max(6).default([]),
      footnote: formText(300),
    })
    .default(DEFAULT_FORM_TEXTS),
  showPromo: z.boolean().default(true),
})

/** Lecture tolérante d'une configuration stockée (ancienne, absente ou abîmée → formulaire par défaut). */
export function parseOrderForm(raw: unknown): OrderForm {
  const r = orderFormSchema.safeParse(raw ?? {})
  return r.success ? (r.data as OrderForm) : DEFAULT_ORDER_FORM
}

export const productContentSchema = z.object({
  customText: z.string().max(20_000).optional(),
  /** Petit texte au-dessus du titre (ex. « Complément alimentaire · Hommes dès 40 ans »). */
  kicker: z.string().max(80).optional(),
  /** Grand titre accrocheur affiché à la place du nom du produit (le nom reste dans l'accroche). */
  headline: z.string().max(160).optional(),
  /** Phrase courte sous le titre (ex. « Retrouvez des nuits calmes, naturellement. »). */
  tagline: z.string().max(300).optional(),
  features: z.array(z.string().max(200)).max(30).default([]),
  featuresPosition: z.enum(['before_description', 'after_description', 'hidden']).default('after_description'),
  faqs: z.array(z.object({ question: z.string().max(300), answer: z.string().max(3000) })).max(40).default([]),
  testimonials: z
    .array(
      z.object({
        name: z.string().max(80),
        city: z.string().max(80).optional(),
        rating: z.coerce.number().int().min(1).max(5).default(5),
        text: z.string().max(1000),
      }),
    )
    .max(40)
    .default([]),
  testimonialsStyle: z.enum(['cards', 'minimal', 'highlight']).default('cards'),
  video: z
    .object({
      url: httpUrl,
      title: z.string().max(120).optional(),
      position: z.enum(['before_description', 'after_description', 'after_hero']).default('before_description'),
    })
    .nullable()
    .default(null),
  descriptionCtas: z.array(descriptionCtaSchema).max(20).default([]),
  whatsapp: z
    .object({
      enabled: z.boolean().default(false),
      phone: phone.optional(),
      welcomeMessage: z.string().max(300).optional(),
      position: z.enum(['left', 'right']).default('right'),
    })
    .default({ enabled: false, position: 'right' }),
  gallery: z.array(z.string().max(500)).max(12).default([]),
  /** Popup de ventes sur ce produit : selon la boutique, toujours affichée, ou jamais. */
  salesPopup: z.enum(['inherit', 'on', 'off']).default('inherit'),
  /** Éléments d'urgence sur ce produit : selon la boutique ou masqués. */
  urgency: z.enum(['inherit', 'off']).default('inherit'),
  /** Popups marketing sur ce produit : selon leur réglage ou toutes masquées. */
  marketingPopups: z.enum(['inherit', 'off']).default('inherit'),
  /** Stock affiché pour ce produit (remplace le nombre de la boutique). */
  stockLeft: z.number().int().min(1).max(10_000).optional(),
  /** Formulaire propre à ce produit ; null = formulaire de la boutique. */
  orderForm: orderFormSchema.nullable().default(null),
  /**
   * Page HTML libre : le vendeur colle une page complète (générée ailleurs) qui remplace le modèle.
   * `source` = HTML d'origine (rééditable) ; html / css / fonts / tailwind = version nettoyée par l'API.
   * Repères remplacés par Zuri : {{formulaire}}, {{bouton}}, {{prix}}, {{prix_barre}}, {{nom}}, {{boutique}}, {{pack}}, {{urgence}}, {{whatsapp}}.
   */
  customPage: z
    .object({
      enabled: z.boolean().default(false),
      source: z.string().max(400_000).default(''),
      html: z.string().max(600_000).default(''),
      css: z.string().max(300_000).default(''),
      fonts: z.array(z.string().max(500)).max(10).default([]),
      tailwind: z.boolean().default(false),
    })
    .nullable()
    .default(null),
})

/** Repères utilisables dans une page HTML libre. */
export const CUSTOM_PAGE_TOKENS = ['formulaire', 'bouton', 'prix', 'prix_barre', 'nom', 'boutique', 'pack', 'urgence', 'whatsapp'] as const
export type ProductContent = z.infer<typeof productContentSchema>

/**
 * Livraison d'un produit digital : un fichier, un lien externe, ou seulement un contenu libre.
 * `content` : texte riche (HTML nettoyé par le serveur) montré sur la page d'accès et dans l'email :
 * explications, liens, boutons (télécharger, écrire sur WhatsApp, rejoindre un groupe ou une chaîne).
 */
const deliveryContent = z.string().max(50_000).optional()
export const digitalDeliverySchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('file'), filePath: z.string().max(500).nullable().default(null), content: deliveryContent }),
  z.object({ type: z.literal('external_url'), url: httpUrl, content: deliveryContent }),
  z.object({ type: z.literal('content'), content: z.string().min(1, 'Ajoutez le contenu à livrer').max(50_000) }),
])
export type DigitalDelivery = z.infer<typeof digitalDeliverySchema>
/** Durée pendant laquelle la page d'accès reste ouverte après le premier clic sur « Accéder » (le contenu part aussi par email). */
export const DIGITAL_ACCESS_MINUTES = 5

/**
 * Mode de paiement d'un produit, UN SEUL choix :
 * - `native`      : API de paiement interne (FeexPay, FedaPay, PayDunya, PawaPay),
 *                   possible seulement si la boutique a activé au moins un de ces moyens ;
 * - `integration` : paiement hébergé chez une plateforme (Chariow, Maketou) ou lien externe (Selar, autre) ;
 * - `cod`         : paiement à la livraison (produits physiques uniquement) ;
 * - `manual`      : paiement manuel (Nita, Wave, virement...) : le client paie lui-même selon les instructions
 *                   de la boutique pour son pays, le vendeur marque la commande payée.
 */
export const PAYMENT_CHOICES = ['native', 'integration', 'cod', 'manual'] as const
export const paymentChoiceSchema = z.enum(PAYMENT_CHOICES)
export type PaymentChoice = z.infer<typeof paymentChoiceSchema>

/** One manual payment method of a store (Nita, Wave, bank transfer...), shown to customers of the listed countries. */
export const manualPaymentMethodSchema = z.object({
  id: z.string().min(1).max(24),
  name: z.string().trim().min(1, 'Donnez un nom (ex. Wave)').max(40),
  details: z.string().trim().min(3, 'Écrivez les instructions de paiement').max(600),
  /** ISO country codes; empty = every country. */
  countries: z.array(z.string().length(2).toUpperCase()).max(80).default([]),
})
export type ManualPaymentMethod = z.infer<typeof manualPaymentMethodSchema>
export const manualPaymentSchema = z.object({ methods: z.array(manualPaymentMethodSchema).max(12).default([]) })
export type ManualPaymentSettings = z.infer<typeof manualPaymentSchema>

/** Methods a customer of `country` sees: the ones for their country, then the ones for every country. */
export function manualMethodsFor(methods: ManualPaymentMethod[], country: string | null | undefined): ManualPaymentMethod[] {
  const c = country?.toUpperCase() ?? null
  return [...methods.filter((m) => c && m.countries.includes(c)), ...methods.filter((m) => !m.countries.length)]
}

export const NATIVE_PROVIDERS = ['orchestrator', 'feexpay', 'fedapay', 'paydunya', 'pawapay', 'stripe', 'paypal', 'whop', 'whop_platform'] as const

/**
 * Payment Orchestrator (payment.zurisell.store) : réglages d'affichage du paiement, par boutique.
 * Le widget s'ouvre en fenêtre sur la page (modal), en redirection, ou en auto (fenêtre sur ordinateur, redirection sur mobile).
 */
export const poSettingsSchema = z.object({
  widgetMode: z.enum(['auto', 'modal', 'redirect']).default('auto'),
  locale: z.enum(['fr', 'en']).nullable().default(null),
  allowedCountries: z.array(z.string().length(2).toUpperCase()).max(30).default([]),
  allowedOperators: z.array(z.string().trim().toLowerCase().min(2).max(20)).max(20).default([]),
  defaultCountry: z.string().length(2).toUpperCase().nullable().default(null),
})
export type PoSettings = z.infer<typeof poSettingsSchema>
export const INTEGRATION_PLATFORMS = ['chariow', 'maketou', 'selar', 'link'] as const
export const integrationPlatformSchema = z.enum(INTEGRATION_PLATFORMS)
export type IntegrationPlatform = z.infer<typeof integrationPlatformSchema>

export const productIntegrationSchema = z
  .object({
    platform: integrationPlatformSchema,
    /** Selar / lien : page de paiement externe. */
    url: httpUrl.nullable().default(null),
    /** Chariow / Maketou : identifiant du produit chez la plateforme. */
    productId: z.string().trim().max(100).nullable().default(null),
    /** Maketou : produit réglé en « Prix libre » chez Maketou, le total Zuri est alors imposé au paiement. */
    freePrice: z.boolean().optional(),
  })
  .superRefine((v, ctx) => {
    if ((v.platform === 'chariow' || v.platform === 'maketou') && !v.productId) {
      ctx.addIssue({ code: 'custom', path: ['productId'], message: 'Identifiant produit requis pour cette plateforme' })
    }
    if ((v.platform === 'selar' || v.platform === 'link') && !v.url) {
      ctx.addIssue({ code: 'custom', path: ['url'], message: 'Lien de paiement requis' })
    }
  })

export const productPaymentSchema = z
  .object({
    method: paymentChoiceSchema,
    integration: productIntegrationSchema.nullable().default(null),
  })
  .superRefine((v, ctx) => {
    if (v.method === 'integration' && !v.integration) {
      ctx.addIssue({ code: 'custom', path: ['integration'], message: 'Choisissez une plateforme' })
    }
  })
export type ProductPayment = z.infer<typeof productPaymentSchema>

export const variantInputSchema = z.object({
  id: z.coerce.number().int().optional(),
  name: z.string().min(1).max(80),
  sku: z.string().max(60).nullable().optional(),
  price: money.nullable().optional(),
  costPrice: money.nullable().optional(),
  stock: z.coerce.number().int().min(0).nullable().optional(),
  isActive: z.boolean().default(true),
})

// ─── Packs (bundles) et tunnel de vente ──────────────────────────────────────

/** Pack : un produit vendu comme un lot d'autres produits de la boutique (physiques OU digitaux). */
export const bundleSchema = z.object({
  items: z
    .array(
      z.object({
        productId: productIdSchema,
        variantId: z.coerce.number().int().positive().nullable().default(null),
        quantity: z.coerce.number().int().min(1).max(50).default(1),
      }),
    )
    .min(2, 'Un pack contient au moins 2 produits')
    .max(20),
})
export type Bundle = z.infer<typeof bundleSchema>

/** Offre du tunnel : un produit de la boutique proposé à un prix spécial (order bump, upsell, downsell). */
export const funnelOfferSchema = z.object({
  id: z.string().trim().min(1).max(40),
  productId: productIdSchema,
  variantId: z.coerce.number().int().positive().nullable().default(null),
  price: money,
  title: z.string().trim().min(2).max(120),
  text: z.string().trim().max(600).default(''),
  image: z.string().max(500).nullable().default(null),
  acceptLabel: z.string().trim().max(60).default(''),
  declineLabel: z.string().trim().max(80).default(''),
})
export type FunnelOffer = z.infer<typeof funnelOfferSchema>

export const funnelSchema = z.object({
  /** Case à cocher sur le formulaire : « Ajoute aussi… ». */
  bump: funnelOfferSchema.nullable().default(null),
  /** Offres proposées juste après la commande, une par une ; un refus peut déclencher une offre de repli. */
  upsells: z.array(funnelOfferSchema.extend({ downsell: funnelOfferSchema.nullable().default(null) })).max(3).default([]),
  /** Page de remerciement : bouton d'action (groupe WhatsApp, chaîne, autre produit…). */
  thankYou: z.object({ buttonLabel: z.string().trim().max(60), buttonUrl: z.string().trim().url().max(500) }).nullable().default(null),
})
export type Funnel = z.infer<typeof funnelSchema>
export type FunnelRole = 'main' | 'bump' | 'upsell' | 'downsell'

/**
 * Event ticket (digital product): each unit sold becomes a ticket with its own code, checked at the entrance.
 * Ticket types are the product variants (Standard, VIP...), each with its own price and quota (stock).
 */
/** Sections of the event sales page, in the order the organizer chooses (content blocks + event sections). */
export const EVENT_SECTIONS = ['info', 'description', 'video', 'custom_text', 'features', 'trust_badges', 'guarantee', 'testimonials', 'faq', 'gallery', 'venue'] as const
export type EventSection = (typeof EVENT_SECTIONS)[number]
export const eventSectionsSchema = z.array(z.object({ key: z.enum(EVENT_SECTIONS), visible: z.boolean() })).max(EVENT_SECTIONS.length)
/** Saved order, completed with the sections it lacks (hidden only if they were never shown: custom text). */
export function eventSections(saved: { key: EventSection; visible: boolean }[] | null | undefined): { key: EventSection; visible: boolean }[] {
  const seen = new Set<string>()
  const list = (saved ?? []).filter((x) => (EVENT_SECTIONS as readonly string[]).includes(x.key) && !seen.has(x.key) && seen.add(x.key))
  for (const key of EVENT_SECTIONS) if (!seen.has(key)) list.push({ key, visible: key !== 'custom_text' })
  return list
}

export const productEventSchema = z.object({
  /** Start, ISO date-time with offset (e.g. 2027-01-09T18:00:00+01:00). */
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }).nullable().default(null),
  venue: z.string().trim().min(2, 'Indiquez le lieu').max(160),
  city: z.string().trim().max(80).nullable().default(null),
  address: z.string().trim().max(300).nullable().default(null),
  mapUrl: z.string().trim().url().max(500).nullable().default(null),
  /** Shown on the ticket: opening time, dress code, what to bring... */
  info: z.string().trim().max(1000).nullable().default(null),
  /** Max tickets per person (same phone or email, all their orders). */
  maxPerOrder: z.coerce.number().int().min(1).max(50).default(10),
  /** Ticket sales open / close at these times (null = on sale now / until the event). */
  salesStartAt: z.string().datetime({ offset: true }).nullable().default(null),
  salesEndAt: z.string().datetime({ offset: true }).nullable().default(null),
  /** Asks one name per ticket at checkout (printed on each ticket). */
  namedTickets: z.boolean().default(false),
  /** Reminder email to buyers the day before (codes and place). */
  reminder: z.boolean().default(true),
  /** Sales page: the venue on a map (otherwise text only). */
  showMap: z.boolean().default(true),
  /** Sales page: "Add to my calendar" button. */
  calendarButton: z.boolean().default(true),
  /** Sales page top: dark (poster on a dark background) or light. */
  theme: z.enum(['dark', 'light']).default('dark'),
  /** Sales page sections order and visibility (absent = default order). */
  sections: eventSectionsSchema.optional(),
  /** Ticket design (style, color, details printed); absent = default design. */
  ticket: ticketDesignSchema.optional(),
})
export type ProductEvent = z.infer<typeof productEventSchema>

/** « samedi 9 janvier 2027, 18:00 » (end on the same day: « 18:00 - 23:00 »), in the event's time zone. */
export function formatEventDate(ev: Pick<ProductEvent, 'startsAt' | 'endsAt'>, locale: 'fr' | 'en' | string = 'fr', timeZone = 'Africa/Lagos'): string {
  const lang = locale === 'en' ? 'en-GB' : 'fr-FR'
  const start = new Date(ev.startsAt)
  const end = ev.endsAt ? new Date(ev.endsAt) : null
  const day = (d: Date) => new Intl.DateTimeFormat(lang, { timeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d)
  const hour = (d: Date) => new Intl.DateTimeFormat(lang, { timeZone, hour: '2-digit', minute: '2-digit' }).format(d)
  const s = !end ? `${day(start)}, ${hour(start)}` : day(start) === day(end) ? `${day(start)}, ${hour(start)} - ${hour(end)}` : `${day(start)}, ${hour(start)} - ${day(end)}, ${hour(end)}`
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const productInputSchema = z.object({
  type: productTypeSchema,
  name: z.string().trim().min(2).max(160),
  isActive: z.boolean().default(false),
  description: z.string().max(200_000).default(''),
  price: money,
  compareAtPrice: money.nullable().default(null),
  /** Prix d'achat unitaire (coût de revient), pour le bénéfice réel. */
  costPrice: money.nullable().default(null),
  currencyPrices: z.array(z.object({ currency: currencySchema, price: money })).max(11).default([]),
  promo: promoSchema.default({ type: 'none', value: 0, display: 'strikethrough' }),
  offers: z.array(quantityOfferSchema).max(6).default([]),
  coverImage: z.string().max(500).nullable().default(null),
  thumbnail: z.string().max(500).nullable().default(null),
  content: productContentSchema.default(productContentSchema.parse({})),
  /** Absent → défaut selon le type (COD pour le physique, paiement intégré pour le digital). */
  payment: productPaymentSchema.optional(),
  delivery: digitalDeliverySchema.nullable().default(null),
  /** Pack de produits (null = produit simple). */
  bundle: bundleSchema.nullable().default(null),
  /** Tunnel de vente : order bump, upsells / downsells, page de remerciement. */
  funnel: funnelSchema.nullable().default(null),
  externalProductId: z.string().max(100).nullable().default(null),
  /** Catégorie libre (ex. « Perruques »), sert à classer le catalogue de la boutique. */
  category: z.string().trim().max(60).nullable().default(null),
  // physique
  sku: z.string().max(60).nullable().default(null),
  trackInventory: z.boolean().default(false),
  stock: z.coerce.number().int().min(0).nullable().default(null),
  /** Out of stock: false = cannot be ordered nor added to the cart (default); true = customers can reserve it. */
  allowBackorder: z.boolean().default(false),
  weightGrams: z.coerce.number().int().min(0).nullable().default(null),
  variantLabel: z.string().max(40).nullable().default(null),
  variants: z.array(variantInputSchema).max(50).default([]),
  /** Event ticket (digital only). null = regular product. */
  event: productEventSchema.nullable().default(null),
})
  .superRefine((p, ctx) => {
    if (p.type === 'digital' && p.payment?.method === 'cod') {
      ctx.addIssue({ code: 'custom', path: ['payment', 'method'], message: 'Le paiement à la livraison est réservé aux produits physiques' })
    }
    if (p.event && p.type !== 'digital') ctx.addIssue({ code: 'custom', path: ['event'], message: 'Les billets sont des produits digitaux' })
    if (p.event?.endsAt && p.event.endsAt <= p.event.startsAt) ctx.addIssue({ code: 'custom', path: ['event', 'endsAt'], message: 'La fin doit être après le début' })
  })
  .transform((p) => ({
    ...p,
    payment: p.payment ?? { method: p.type === 'physical' ? ('cod' as const) : ('native' as const), integration: null },
  }))
export type ProductInput = z.infer<typeof productInputSchema>
/** Forme du formulaire côté dashboard (avant valeurs par défaut). */
export type ProductFormInput = z.input<typeof productInputSchema>

// ─── Dépenses (bénéfice réel) ────────────────────────────────────────────────

export const EXPENSE_CATEGORIES = ['ads', 'delivery', 'packaging', 'stock', 'salary', 'tools', 'fees', 'other'] as const
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]
export const EXPENSE_LABELS: Record<ExpenseCategory, string> = {
  ads: 'Publicité',
  delivery: 'Livraison (hors commandes)',
  packaging: 'Emballage',
  stock: 'Achat de stock',
  salary: 'Salaires, closers',
  tools: 'Outils, abonnements',
  fees: 'Frais (Mobile Money, banque)',
  other: 'Autre',
}
export const expenseInputSchema = z.object({
  spentOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date AAAA-MM-JJ'),
  category: z.enum(EXPENSE_CATEGORIES),
  amount: money.refine((v) => v > 0, 'Montant supérieur à 0'),
  label: z.string().trim().max(160).nullable().default(null),
  productId: productIdSchema.nullable().default(null),
})
export type ExpenseInput = z.infer<typeof expenseInputSchema>

// ─── Boutique ────────────────────────────────────────────────────────────────

export const storeCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug,
  /** Physique (livraison, paiement à la livraison) OU digital (ebooks, formations…) : fixé à la création. */
  kind: productTypeSchema.default('physical'),
  /** Events store (ticketing, digital): reserved to the accounts where the super admin opened it. */
  ticketing: z.boolean().default(false),
  currency: currencySchema.default('XOF'),
  locale: localeSchema.default('fr'),
  country: z.string().length(2).toUpperCase().default('BJ'),
})

/** Réglages : le serveur refuse un nom réservé seulement s'il change (une ancienne boutique garde le sien). */
export const storeUpdateSchema = storeCreateSchema.omit({ kind: true, ticketing: true }).partial().extend({
  slug: slugFormat.optional(),
  subdomain: slugFormat.nullable().optional(),
  /** Domaine personnalisé tel que saisi (« https://www.maboutique.com/ » accepté) : nettoyé et contrôlé par le serveur. */
  customDomain: z.string().trim().max(300).nullable().optional(),
  /** Retirer la mention « Boutique créée avec Zuri » (formule Pro ou Business). */
  hideBranding: z.boolean().optional(),
  /** Prix convertis au taux du jour dans la devise du visiteur (les prix fixés par le vendeur passent toujours avant). */
  autoCurrency: z.boolean().optional(),
  supportPhone: phone.nullable().optional(),
  supportEmail: z.string().email().nullable().optional(),
  timezone: timezoneSchema.optional(),
})

export const trackingSettingsSchema = z.object({
  facebookPixelId: z.string().regex(/^\d{5,20}$/).nullable().default(null),
  facebookTestEventCode: z.string().max(40).nullable().default(null),
  tiktokPixelId: z.string().max(40).nullable().default(null),
  /** Identifiant de projet Microsoft Clarity (Paramètres > Vue d'ensemble), ex. « k2x9abc1de ». Absent = inchangé. */
  clarityProjectId: z.string().regex(/^[a-z0-9]{6,20}$/i).nullable().optional(),
  /** Paiement à la livraison : achat déclaré à Meta à la création, à la confirmation ou à la livraison. */
  codPurchaseOn: z.enum(['created', 'confirmed', 'delivered']).optional(),
  /** Jamais renvoyé en clair : seul `hasFacebookAccessToken` sort de l'API. */
  /** Jeton de l'API Conversions (Gestionnaire d'événements > Paramètres > Générer un jeton) : commence par « EAA ». */
  facebookAccessToken: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === '' || /^EAA[A-Za-z0-9]{60,}$/.test(v), 'Ce n’est pas un jeton de l’API Conversions : il commence par « EAA » et fait plus de 60 caractères. Copiez-le depuis le Gestionnaire d’événements Meta, Paramètres, Générer un jeton d’accès.')
    .nullable()
    .optional(),
})

export const STICKY_TRIGGERS = ['after_hero', 'immediate', 'scroll'] as const
export const stickyCtaSchema = z.object({
  enabled: z.boolean().default(true),
  /** mobile = téléphones seulement ; all = aussi sur ordinateur. */
  devices: z.enum(['mobile', 'all']).default('mobile'),
  position: z.enum(['bottom', 'top']).default('bottom'),
  /** Quand l'afficher : après l'image principale, tout de suite, ou après X % de défilement. */
  trigger: z.enum(STICKY_TRIGGERS).default('after_hero'),
  scrollPercent: z.number().int().min(5).max(90).default(25),
  /** Le masquer quand le formulaire de commande est à l'écran. */
  hideNearForm: z.boolean().default(true),
  /** Vide = texte par défaut. Variables : {produit}, {prix}, {prix_barre}, {boutique}. */
  text: z.string().max(60).default(''),
  showPrice: z.boolean().default(true),
  showThumbnail: z.boolean().default(false),
  animation: z.enum(['none', 'pulse', 'shake']).default('none'),
})
export type StickyCta = z.infer<typeof stickyCtaSchema>
export const STICKY_CTA_DEFAULTS: StickyCta = stickyCtaSchema.parse({})

/**
 * Popups marketing : un message qui s'ouvre au bon moment (sortie, hésitation, formulaire commencé…),
 * avec en option un code promo, un compte à rebours, ou la demande du numéro WhatsApp.
 */
export const MKT_TRIGGERS = ['exit', 'delay', 'scroll', 'idle', 'form_abandon', 'cta_no_order', 'return_visit', 'tab_return'] as const
export type MktTrigger = (typeof MKT_TRIGGERS)[number]
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/)
/** Design libre de la popup : tout est réglable, avec des valeurs par défaut sûres. */
export const popupDesignSchema = z.object({
  width: z.enum(['sm', 'md', 'lg']).default('md'),
  radius: z.number().int().min(0).max(40).default(18),
  align: z.enum(['center', 'left']).default('center'),
  titleSize: z.enum(['sm', 'md', 'lg']).default('md'),
  /** Couleurs personnalisées (sinon celles du thème). */
  bg: hexColor.optional(),
  fg: hexColor.optional(),
  btnBg: hexColor.optional(),
  btnFg: hexColor.optional(),
  badgeBg: hexColor.optional(),
  btnShape: z.enum(['rounded', 'pill', 'square']).default('rounded'),
  /** Assombrissement du fond de page, en %. */
  overlay: z.number().int().min(0).max(90).default(50),
  animation: z.enum(['slide', 'fade', 'zoom', 'none']).default('slide'),
  showBadge: z.boolean().default(true),
  showClose: z.boolean().default(true),
  showDismiss: z.boolean().default(true),
  /** Image entière (contain) ou recadrée pour remplir (cover). */
  imageFit: z.enum(['contain', 'cover']).default('contain'),
  /** En haut, à gauche (ordinateur ; en haut sur téléphone) ou en fond derrière le texte. */
  imagePosition: z.enum(['top', 'left', 'background']).default('top'),
  /** Sur téléphone : panneau en bas (recommandé), au centre, ou plein écran. */
  mobileLayout: z.enum(['bottom', 'center', 'fullscreen']).default('bottom'),
  /** CSS libre pour aller plus loin (classes .mkp-card, .mkp-title, .mkp-cta…). */
  customCss: z.string().max(4000).optional(),
})
export type PopupDesign = z.infer<typeof popupDesignSchema>
export const popupTriggerSchema = z.object({ type: z.enum(MKT_TRIGGERS), value: z.number().int().min(0).max(600).default(0) })
export type PopupTrigger = z.infer<typeof popupTriggerSchema>

export const marketingPopupSchema = z.object({
  id: z.string().regex(/^[a-z0-9]{4,16}$/),
  name: z.string().trim().min(1, 'Nom').max(60),
  enabled: z.boolean().default(true),
  trigger: z.enum(MKT_TRIGGERS).default('exit'),
  /** Secondes (attente, inactivité, formulaire, hésitation, retour) ou pourcentage de défilement. */
  value: z.number().int().min(0).max(600).default(10),
  /** Plusieurs moments : la popup s'ouvre au premier (any) ou quand tous sont arrivés (all). Vide : trigger + value. */
  triggers: z.array(popupTriggerSchema).max(5).default([]),
  triggerMode: z.enum(['any', 'all']).default('any'),
  design: popupDesignSchema.default(popupDesignSchema.parse({})),
  title: z.string().trim().min(1, 'Titre').max(90),
  text: z.string().max(300).optional(),
  image: z.enum(['none', 'product', 'custom']).default('product'),
  imageUrl: z.string().max(500).optional(),
  /** Code promo existant de la boutique, affiché et appliqué au formulaire. */
  promoCode: z.string().trim().toUpperCase().max(30).optional(),
  autoApply: z.boolean().default(true),
  /** none ; minutes = durée propre à chaque visiteur ; promo_end = date de fin du code. */
  countdown: z.enum(['none', 'minutes', 'promo_end']).default('none'),
  countdownMinutes: z.number().int().min(1).max(1440).default(15),
  /** Le visiteur laisse son numéro WhatsApp pour voir le code (il rejoint les paniers à relancer). */
  collectPhone: z.boolean().default(false),
  ctaText: z.string().max(40).optional(),
  ctaAction: z.enum(['order', 'whatsapp', 'close', 'url']).default('order'),
  ctaUrl: z.string().url().max(500).optional(),
  dismissText: z.string().max(40).optional(),
  layout: z.enum(['center', 'bottom', 'side']).default('center'),
  theme: z.enum(['light', 'dark', 'accent']).default('light'),
  /** Après fermeture, petit rappel du code dans un coin de l'écran. */
  teaser: z.boolean().default(true),
  devices: z.enum(['all', 'mobile', 'desktop']).default('all'),
  frequency: z.enum(['session', 'day', 'week', 'once']).default('day'),
  scope: z.enum(['all', 'selected']).default('all'),
  productIds: z.array(z.string().max(40)).max(200).default([]),
})
export type MarketingPopup = z.infer<typeof marketingPopupSchema>
/** Moments effectifs d'une popup (anciennes popups : un seul déclencheur). */
export const popupTriggers = (p: Pick<MarketingPopup, 'trigger' | 'value' | 'triggers'>): PopupTrigger[] => (p.triggers?.length ? p.triggers : [{ type: p.trigger, value: p.value }])

/** Éléments d'urgence : où les afficher et à quoi ils ressemblent. */
export const URGENCY_PLACEMENTS = ['top_bar', 'under_title', 'above_price', 'under_cta', 'above_form'] as const
export const URGENCY_STYLES = ['soft', 'outline', 'solid', 'minimal', 'pill'] as const
export const URGENCY_COLORS = ['orange', 'red', 'accent', 'green', 'dark'] as const
export const URGENCY_COUNTDOWN_MODES = ['visitor', 'daily', 'date'] as const
export type UrgencyPlacement = (typeof URGENCY_PLACEMENTS)[number]
const urgencyLook = {
  placement: z.enum(URGENCY_PLACEMENTS).default('under_cta'),
  style: z.enum(URGENCY_STYLES).default('soft'),
  color: z.enum(URGENCY_COLORS).default('orange'),
}

export const checkoutSettingsSchema = z.object({
  template: templateSchema.default('classic'),
  /**
   * Mise en page sur ordinateur :
   * form_side = contenu à gauche, formulaire à droite ; product_split = style boutique (image à gauche,
   * titre, prix et formulaire à droite, puis le reste en dessous) ; single = une seule colonne.
   */
  desktopLayout: z.enum(['form_side', 'product_split', 'single']).default('form_side'),
  /** Position du titre par rapport à l'image (mise en page « boutique ») : à côté ou au-dessus. */
  titlePosition: z.enum(['beside', 'above']).default('beside'),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#f59e0b'),
  ctaText: z.string().max(60).default('Acheter maintenant'),
  ctaStyle: ctaStyleSchema.default('default'),
  trustBadges: z.array(z.string().max(60)).max(8).default([]),
  paymentLogos: z.array(z.string().max(30)).max(16).default([]),
  pageLayout: z
    .array(z.object({ block: pageBlockSchema, visible: z.boolean() }))
    .default(PAGE_BLOCKS.map((block) => ({ block, visible: block !== 'custom_text' }))),
  urgency: z
    .object({
      countdown: z
        .object({
          enabled: z.boolean(),
          minutes: z.number().int().min(5).max(1440),
          label: z.string().max(80).optional(),
          /** visitor = durée propre à chaque visiteur ; daily = jusqu'à minuit chaque jour ; date = jusqu'à une date fixe. */
          mode: z.enum(URGENCY_COUNTDOWN_MODES).default('visitor'),
          endsAt: z.string().datetime({ offset: true }).optional(),
          format: z.enum(['clock', 'blocks']).default('clock'),
          ...urgencyLook,
        })
        .optional(),
      limitedStock: z
        .object({
          enabled: z.boolean(),
          remaining: z.number().int().min(1).max(10_000),
          /** Texte avec {n} remplacé par le nombre. */
          label: z.string().max(80).optional(),
          /** Barre de progression : reste {remaining} sur {total}. */
          showBar: z.boolean().default(false),
          total: z.number().int().min(1).max(100_000).optional(),
          ...urgencyLook,
        })
        .optional(),
      viewers: z
        .object({
          enabled: z.boolean(),
          base: z.number().int().min(1).max(500),
          label: z.string().max(80).optional(),
          /** Le nombre bouge un peu toutes les quelques secondes. */
          vary: z.boolean().default(true),
          ...urgencyLook,
        })
        .optional(),
    })
    .default({}),
  /** Bouton d'achat collant qui suit le défilement (page de vente). */
  stickyCta: stickyCtaSchema.default(STICKY_CTA_DEFAULTS),
  /** Panier : le client ajoute plusieurs produits et passe une seule commande. */
  cart: z
    .object({
      enabled: z.boolean().default(false),
      /** Buttons on the store's product list: add to cart only, buy only, or both. */
      catalogButtons: z.enum(['cart', 'buy', 'both']).default('cart'),
    })
    .default({ enabled: false, catalogButtons: 'cart' }),
  salesPopup: z
    .object({
      enabled: z.boolean().default(false),
      intervalSeconds: z.number().int().min(5).max(600).default(20),
      /** Ancien réglage, sans effet : seules de vraies ventes sont montrées. */
      realSalesOnly: z.boolean().default(true),
      /** Entrées ajoutées par le vendeur (comme les avis) : prénom, ville, produit ; affichées avec « récemment ». */
      entries: z
        .array(
          z.object({
            firstName: z.string().trim().min(1, 'Prénom').max(40),
            city: z.string().trim().max(60).optional(),
            product: z.string().trim().min(1, 'Produit').max(120),
            /** Produit concerné : le message s'affiche en priorité sur sa page de vente. */
            productId: z.string().max(40).optional(),
            /** Texte libre de cette entrée (remplace le modèle), avec {prenom}, {ville}, {produit}. */
            text: z.string().trim().max(160).optional(),
          }),
        )
        .max(30)
        .default([]),
      /** Modèle du message : {prenom}, {ville}, {produit}. Vide = texte par défaut de la langue de la boutique. */
      template: z.string().trim().max(160).optional(),
      /** Petit texte sous le message pour les entrées ajoutées (défaut : « récemment »). */
      recentLabel: z.string().trim().max(40).optional(),
      /** Apparence : carte avec photo du produit, discrète, pastille ou sombre. */
      style: z.enum(['card', 'minimal', 'pill', 'dark', 'notif']).default('card'),
      /** Coin de l'écran. */
      position: z.enum(['left', 'right']).default('left'),
    })
    .default({ enabled: false, intervalSeconds: 20, realSalesOnly: true, entries: [], style: 'card', position: 'left' }),
  abandonedCart: z
    .object({
      enabled: z.boolean().default(false),
      promoCodeId: z.coerce.number().int().nullable().default(null),
    })
    .default({ enabled: false, promoCodeId: null }),
  /** Formulaire de commande de la boutique (tous les produits, sauf surcharge produit). */
  form: orderFormSchema.default(DEFAULT_ORDER_FORM),
  /** Popups marketing, dans l'ordre de priorité (une seule s'ouvre par visite de page). */
  marketingPopups: z.array(marketingPopupSchema).max(10).default([]),
})
export type CheckoutSettings = z.infer<typeof checkoutSettingsSchema>

// ─── Livraison ───────────────────────────────────────────────────────────────

export const deliveryZoneInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  country: z.string().length(2).toUpperCase(),
  cities: z.array(z.string().trim().min(1).max(80)).max(200).default([]),
  fee: money,
  freeAbove: money.nullable().default(null),
  /** Coût réel facturé par le livreur (null = inconnu). */
  courierCost: money.nullable().default(null),
  /** Coût d'un retour / colis refusé. */
  returnCost: money.nullable().default(null),
  codAllowed: z.boolean().default(true),
  etaLabel: z.string().max(60).nullable().default(null),
  isActive: z.boolean().default(true),
  position: z.coerce.number().int().default(0),
})
export type DeliveryZoneInput = z.infer<typeof deliveryZoneInputSchema>

// ─── Codes promo ─────────────────────────────────────────────────────────────

export const promoCodeInputSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,30}$/),
  type: z.enum(['percentage', 'fixed']),
  value: money,
  maxUses: z.coerce.number().int().min(1).nullable().default(null),
  minSubtotal: money.nullable().default(null),
  productIds: z.array(productIdSchema).default([]),
  startsAt: z.coerce.date().nullable().default(null),
  endsAt: z.coerce.date().nullable().default(null),
  isActive: z.boolean().default(true),
})

// ─── Commandes ───────────────────────────────────────────────────────────────

const attributionSchema = z.object({
  utmSource: z.string().max(255).optional(),
  utmMedium: z.string().max(255).optional(),
  utmCampaign: z.string().max(255).optional(),
  utmContent: z.string().max(255).optional(),
  referrer: z.string().max(2048).optional(),
  sessionId: z.string().max(64).optional(),
  visitorId: z.string().max(64).optional(),
  fbp: z.string().max(200).optional(),
  fbc: z.string().max(200).optional(),
})

/** Commande passée depuis le storefront (public). */
export const publicOrderCreateSchema = z
  .object({
    storeSlug: slugFormat,
    productId: productIdSchema,
    variantId: z.coerce.number().int().positive().nullable().optional(),
    offerId: z.string().max(40).nullable().optional(),
    quantity: z.coerce.number().int().min(1).max(50).default(1),
    /** Devise affichée au client (son choix ou celle de son pays) : retenue seulement si le produit s'y vend. */
    currency: z.string().regex(/^[A-Z]{3}$/).optional(),
    customerName: z.string().trim().min(2).max(120),
    customerEmail: z.string().trim().toLowerCase().email().nullable().optional(),
    customerPhone: phone,
    // physique
    city: z.string().trim().max(120).nullable().optional(),
    address: z.string().trim().max(500).nullable().optional(),
    deliveryZoneId: z.coerce.number().int().positive().nullable().optional(),
    note: z.string().trim().max(500).nullable().optional(),
    /** Réponses aux champs personnalisés du formulaire, par clé (« cf_xxxx »). */
    customFields: z.record(z.string().regex(/^cf_[a-z0-9]{3,20}$/), z.union([z.string().max(1000), z.array(z.string().max(80)).max(30)])).optional(),
    /** Event tickets with names: one name per ticket, in order (missing names fall back to the buyer). */
    attendees: z.array(z.string().trim().max(120)).max(50).optional(),
    promoCode: z.string().trim().toUpperCase().max(30).nullable().optional(),
    /** Identifiant d'événement partagé pixel ↔ Conversions API (déduplication). */
    eventId: z.string().max(64).optional(),
    /** Case « order bump » cochée par le client. */
    bump: z.boolean().optional(),
    /** Panier : autres produits de la même boutique ajoutés à la même commande. */
    extraItems: z
      .array(z.object({ productId: productIdSchema, variantId: z.coerce.number().int().positive().nullable().optional(), quantity: z.coerce.number().int().min(1).max(50).default(1) }))
      .max(20)
      .optional(),
  })
  .merge(attributionSchema)
export type PublicOrderCreate = z.infer<typeof publicOrderCreateSchema>

export const manualOrderCreateSchema = z.object({
  items: z
    .array(
      z.object({
        productId: productIdSchema,
        variantId: z.coerce.number().int().positive().nullable().optional(),
        quantity: z.coerce.number().int().min(1).max(500),
        unitPrice: money.optional(),
      }),
    )
    .min(1),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: phone,
  customerEmail: z.string().email().nullable().optional(),
  city: z.string().max(120).nullable().optional(),
  address: z.string().max(500).nullable().optional(),
  deliveryZoneId: z.coerce.number().int().positive().nullable().optional(),
  shippingFee: money.optional(),
  paymentMethod: paymentMethodSchema.default('cod'),
  note: z.string().max(1000).nullable().optional(),
})

export const orderStatusUpdateSchema = z.object({
  fulfillmentStatus: fulfillmentStatusSchema,
  note: z.string().max(1000).optional(),
  courier: z.string().max(80).optional(),
  trackingNumber: z.string().max(80).optional(),
})

export const orderPaymentUpdateSchema = z.object({
  paymentStatus: paymentStatusSchema,
  note: z.string().max(1000).optional(),
})

export const orderNoteSchema = z.object({ note: z.string().trim().min(1).max(2000) })

export const orderListQuerySchema = z.object({
  q: z.string().max(100).optional(),
  type: productTypeSchema.optional(),
  paymentStatus: paymentStatusSchema.optional(),
  /** Vue des produits digitaux : payée, en attente, échouée (dernière tentative refusée), remboursée. */
  paymentState: z.enum(['paid', 'pending', 'failed', 'refunded']).optional(),
  fulfillmentStatus: fulfillmentStatusSchema.optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  /** me = mes commandes, none = non attribuées, ou l'id d'un membre. */
  assigned: z.union([z.enum(['me', 'none']), z.coerce.number().int().positive()]).optional(),
  /** Commandes archivées : exclues par défaut, « only » pour ne voir qu'elles, « all » pour tout. */
  archived: z.enum(['only', 'all']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(50),
})

// ─── Auth ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
})

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(10, '10 caractères minimum').max(200),
  phone: phone.optional(),
  country: z.string().length(2).toUpperCase().optional(),
  /** Page du site marketing d'où vient le clic « Créer ma boutique ». */
  source: z.object({ from: z.string().max(200).optional() }).optional(),
  /** Langue de l'interface choisie ou détectée (navigateur) au moment de l'inscription. */
  uiLocale: z.enum(['fr', 'en']).optional(),
})

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Adresse email invalide'),
})

/** Profil modifiable par l'utilisateur (page Mon compte). */
export const profileUpdateSchema = z.object({
  uiLocale: z.enum(['fr', 'en']).optional(),
  name: z.string().trim().min(2, 'Nom : 2 caractères minimum').max(120).optional(),
  phone: z.string().trim().regex(/^\+?[0-9 ().-]{6,30}$/, 'Numéro invalide').nullable().optional(),
  country: z.string().length(2).toUpperCase().nullable().optional(),
})
export const emailChangeSchema = z.object({
  email: z.string().trim().toLowerCase().email('Adresse email invalide').max(255),
  password: z.string().max(200).optional(),
})
export const passwordChangeSchema = z.object({
  current: z.string().max(200).optional(),
  password: z.string().min(10, '10 caractères minimum').max(200),
})

export const resetPasswordSchema = z.object({
  token: z.string().min(20).max(200),
  password: z.string().min(10, '10 caractères minimum').max(200),
})

// ─── Réponses API (formes partagées) ─────────────────────────────────────────

export type ApiError = { error: string; code?: string; issues?: unknown }

export interface Me {
  /** Langue de l'interface du tableau de bord (français ou anglais). */
  uiLocale: 'fr' | 'en' | null
  id: number
  email: string
  name: string
  isPlatformAdmin: boolean
  /** Profil : photo, téléphone, pays, compte relié à Google. */
  avatarUrl: string | null
  phone: string | null
  country: string | null
  googleLinked: boolean
  createdAt: string
  /** Options du compte (paiements en ligne, abonnement…) : déjà résolues avec les réglages globaux. */
  features: { onlinePayments: boolean; billing: boolean; urlImport: boolean; cart: boolean; siteBuilder: boolean; ticketing: boolean }
  plan: EffectivePlan
  stores: { id: string; name: string; slug: string; role: StoreRole; currency: Currency; permissions: Permission[]; productIds: string[] | null; status: StoreStatus; kind: ProductType; ticketing: boolean }[]
}

export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

// ─── Notifications ───────────────────────────────────────────────────────────

export const NOTIFICATION_CHANNELS = ['push', 'email', 'telegram'] as const
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number]

/**
 * Événements notifiables. `permission` : droit requis pour en être notifié ;
 * les événements liés à des produits respectent en plus le périmètre produits du membre.
 */
export const NOTIFICATION_EVENTS = {
  'order.new': { label: 'Nouvelle commande', description: 'Une commande à la livraison vient d’arriver.', permission: 'orders.view' },
  'order.paid': { label: 'Paiement reçu', description: 'Une vente en ligne est encaissée.', permission: 'orders.view' },
  'order.followup': { label: 'Commande à confirmer', description: 'Une commande à la livraison attend depuis 10 minutes sans appel ni confirmation.', permission: 'orders.update' },
  'order.assigned': { label: 'Commande attribuée', description: 'Quelqu’un vous confie une commande.', permission: 'orders.update' },
  'order.status': { label: 'Statut modifié', description: 'Un membre confirme, expédie, livre ou annule une commande.', permission: 'orders.view' },
  'lead.abandoned': { label: 'Panier abandonné', description: 'Un client a commencé sa commande sans la terminer.', permission: 'customers.view' },
  'team.activity': { label: 'Équipe', description: 'Un membre rejoint l’équipe ou accepte une invitation.', permission: 'team.manage' },
  'sheets.issue': { label: 'Problème Google Sheets', description: 'Une modification du fichier n’a pas pu être appliquée, ou la synchronisation s’est arrêtée.', permission: 'integrations.manage' },
} as const satisfies Record<string, { label: string; description: string; permission: Permission }>
export type NotificationEvent = keyof typeof NOTIFICATION_EVENTS
export const NOTIFICATION_EVENT_KEYS = Object.keys(NOTIFICATION_EVENTS) as NotificationEvent[]

export const channelPrefsSchema = z.object({ push: z.boolean(), email: z.boolean(), telegram: z.boolean() })
export type ChannelPrefs = z.infer<typeof channelPrefsSchema>
export const notificationPrefsSchema = z.partialRecord(z.enum(NOTIFICATION_EVENT_KEYS as [NotificationEvent, ...NotificationEvent[]]), channelPrefsSchema)
export type NotificationPrefs = Partial<Record<NotificationEvent, ChannelPrefs>>

/** Réglages par défaut : push pour tout ce qui concerne le membre ; email pour les ventes côté propriétaire. */
export function defaultChannelPrefs(event: NotificationEvent, role: StoreRole): ChannelPrefs {
  const email = (role === 'owner' || role === 'admin') && (event === 'order.new' || event === 'order.paid' || event === 'order.followup' || event === 'sheets.issue')
  return { push: true, email, telegram: true }
}

export const pushSubscriptionSchema = z.object({
  endpoint: z.string().url().max(1000),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(8).max(100) }),
  label: z.string().max(120).optional(),
})

export interface NotificationConfig {
  vapidPublicKey: string
  telegram: { enabled: boolean; botUsername: string | null; linked: boolean }
}

export interface NotificationPreferencesView {
  events: { event: NotificationEvent; label: string; description: string; channels: ChannelPrefs }[]
}

export interface NotificationDevice {
  id: number
  label: string
  createdAt: string
  lastUsedAt: string | null
}

/** Contenu d'une notification push (lu par le service worker du dashboard). */
export interface PushPayload {
  title: string
  body: string
  url: string
  tag?: string
  event: NotificationEvent | 'test' | 'platform'
  /** Joue le son « encaissement » côté app ouverte ; « subscription » : nouvel abonnement payé (super admin, alerte dorée). */
  sound?: 'sale' | 'soft' | 'subscription'
}


// ─── Boutiques : statut ──────────────────────────────────────────────────────

export const STORE_STATUSES = ['active', 'paused', 'closed'] as const
export type StoreStatus = (typeof STORE_STATUSES)[number]
export const storePauseSchema = z.object({ message: z.string().trim().max(300).optional() })
/** Fermeture définitive : l'utilisateur retape le nom exact de la boutique. */
export const storeCloseSchema = z.object({ confirmName: z.string().trim().min(1).max(255) })

// ─── Provenance des inscriptions ─────────────────────────────────────────────

export interface SignupSource {
  /** utm_source, utm_medium, utm_campaign du premier contact. */
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  /** Domaine du site qui a envoyé le visiteur (google.com, facebook.com…). */
  referrer?: string
  /** Première page vue sur le site marketing. */
  landing?: string
  /** Page d'où le visiteur a cliqué sur « Créer ma boutique ». */
  from?: string
  firstSeen?: string
  method?: 'password' | 'google' | 'invite'
  /** Langue du navigateur à l'inscription (en-tête Accept-Language). */
  lang?: 'fr' | 'en'
  /** Code de parrainage (lien d'un vendeur). */
  ref?: string
}
export const signupSourceInputSchema = z
  .object({ from: z.string().max(200).optional() })
  .optional()

// ─── Formules et abonnements ─────────────────────────────────────────────────

export const PLAN_IDS = ['free', 'starter', 'pro', 'business'] as const
export type PlanId = (typeof PLAN_IDS)[number]

export interface PlanDef {
  id: PlanId
  name: string
  /** Prix mensuel en FCFA (XOF). 0 = gratuit. */
  priceXof: number
  /** Prix affichés à l'international (arrondis en .99) : mensuel et annuel (2 mois offerts). */
  intl: { usd: number; eur: number; usdYear: number; eurYear: number }
  /** Limites (null = illimité). */
  limits: { stores: number | null; products: number | null; ordersPerMonth: number | null; members: number | null }
  /** removeBranding : la mention « Boutique créée avec Zuri » peut être retirée des boutiques. cardPayments: bank card (Stripe) and PayPal with the seller's own account. */
  features: {
    onlinePayments: boolean
    cardPayments: boolean
    aiImport: boolean
    team: boolean
    /** Meta Conversions API (server events). The browser Facebook pixel works on every plan. */
    capi: boolean
    /** TikTok pixel. */
    tiktok: boolean
    removeBranding: boolean
    /** Google Sheets of the orders (connect, sync). Pro and Business only. */
    sheets: boolean
    /** Google Sheets kept in sync on its own (both ways, about every minute). Without it: sync on demand only. */
    sheetsAutoSync: boolean
  }
  highlight?: boolean
}

/** Grille proposée (FCFA par mois). Paiement annuel : 12 mois pour le prix de 10. */
export const PLANS: Record<PlanId, PlanDef> = {
  free: { id: 'free', name: 'Gratuit', priceXof: 0, intl: { usd: 0, eur: 0, usdYear: 0, eurYear: 0 }, limits: { stores: 1, products: 5, ordersPerMonth: 30, members: 1 }, features: { onlinePayments: false, cardPayments: false, aiImport: false, team: false, capi: false, tiktok: false, removeBranding: false, sheets: false, sheetsAutoSync: false } },
  starter: { id: 'starter', name: 'Starter', priceXof: 4900, intl: { usd: 9.99, eur: 8.99, usdYear: 99.99, eurYear: 89.99 }, limits: { stores: 1, products: 10, ordersPerMonth: 100, members: 3 }, features: { onlinePayments: true, cardPayments: false, aiImport: true, team: true, capi: true, tiktok: true, removeBranding: false, sheets: false, sheetsAutoSync: false } },
  pro: { id: 'pro', name: 'Pro', priceXof: 9900, intl: { usd: 16.99, eur: 15.99, usdYear: 169.99, eurYear: 159.99 }, limits: { stores: 3, products: null, ordersPerMonth: 1000, members: 10 }, features: { onlinePayments: true, cardPayments: true, aiImport: true, team: true, capi: true, tiktok: true, removeBranding: true, sheets: true, sheetsAutoSync: true }, highlight: true },
  business: { id: 'business', name: 'Business', priceXof: 24900, intl: { usd: 39.99, eur: 36.99, usdYear: 399.99, eurYear: 369.99 }, limits: { stores: 10, products: null, ordersPerMonth: null, members: null }, features: { onlinePayments: true, cardPayments: true, aiImport: true, team: true, capi: true, tiktok: true, removeBranding: true, sheets: true, sheetsAutoSync: true } },
}
/** New grid (free 5 products and 30 orders, Starter 10 and 100, Pro 1000 orders, Google Sheets from Pro, Conversions API from Starter) and the Pro trial start here. */
export const PRICING_FROM = '2026-12-18T00:00:00Z'
/** Pro trial length: after it, the account falls back to the free plan (nothing deleted, Pro features locked). */
export const TRIAL_DAYS = 3
/** Limits and features of paid subscriptions taken before PRICING_FROM: kept as they were. */
const LEGACY: Partial<Record<PlanId, Pick<PlanDef, 'limits' | 'features'>>> = {
  starter: { limits: { stores: 1, products: null, ordersPerMonth: 1000, members: 3 }, features: { ...PLANS.starter.features, sheets: true } },
  pro: { limits: { ...PLANS.pro.limits, ordersPerMonth: null }, features: PLANS.pro.features },
}
/** End of the Pro trial: 3 days after sign up, or after PRICING_FROM for accounts that existed before. */
export const trialEnd = (createdAt: Date | string) => Math.max(new Date(createdAt).getTime(), Date.parse(PRICING_FROM)) + TRIAL_DAYS * 86_400_000

/** Durées d'abonnement proposées. 1 et 6 mois : prix plein. 1 an : 2 mois offerts. 2 ans : 6 mois offerts (-25 %). */
export const BILLING_MONTHS = [1, 6, 12, 24] as const
export type BillingMonths = (typeof BILLING_MONTHS)[number]
export const BILLING_FREE_MONTHS: Record<BillingMonths, number> = { 1: 0, 6: 0, 12: 2, 24: 6 }
/** Mois réellement payés pour une durée (ex. 12 mois = 10 payés). */
export const paidMonths = (months: number) => months - (BILLING_FREE_MONTHS[months as BillingMonths] ?? 0)
export const priceFor = (plan: PlanId, months: number) => PLANS[plan].priceXof * paidMonths(months)
/** Devise d'affichage des formules : FCFA en zone CFA, euro en zone euro, dollar ailleurs. */
export type BillingCurrency = 'xof' | 'eur' | 'usd'
export const billingCurrencyFor = (country: string | null | undefined): BillingCurrency => {
  const cur = country ? COUNTRY_CURRENCY[country.toUpperCase()] : undefined
  return cur === 'XOF' || cur === 'XAF' ? 'xof' : cur === 'EUR' ? 'eur' : country ? 'usd' : 'xof'
}
/** Contact pour payer par carte (bientôt disponible) : WhatsApp ou email du support, réglé dans le super admin. */
export interface CardContact {
  channel: 'whatsapp' | 'email'
  email: string
  whatsapp: string | null
}
export const DEFAULT_CARD_CONTACT: CardContact = { channel: 'email', email: 'support@zurisell.store', whatsapp: null }
/** Libellé d'une durée : 1 mois, 6 mois, 1 an, 2 ans. */
export const periodLabel = (months: number, en = false) =>
  months % 12 === 0 ? (months === 12 ? (en ? '1 year' : '1 an') : en ? `${months / 12} years` : `${months / 12} ans`) : en ? `${months} month${months > 1 ? 's' : ''}` : `${months} mois`
/** Prix international d'une durée : prix exact sans réduction, arrondi en .99 quand des mois sont offerts (99,99 $ l'an). */
export const intlPriceFor = (plan: PlanId, cur: 'usd' | 'eur', months: number) => {
  const raw = PLANS[plan].intl[cur] * paidMonths(months)
  if (!raw) return 0
  return BILLING_FREE_MONTHS[months as BillingMonths] ? Math.round(raw) - 0.01 : Math.round(raw * 100) / 100
}

/** Promotion sur les formules (ex. Black Friday), réglée dans le super admin. */
export interface BillingPromo {
  active: boolean
  /** Nom affiché : « Black Friday ». */
  label: string
  /** Réduction en %, de 5 à 90. */
  percent: number
  /** Fin de l'offre (ISO). */
  endsAt: string
}
/** Offre par défaut : Black Friday, -30 % jusqu'au Cyber Monday (même date que la fin de l'offre de lancement). */
export const DEFAULT_PROMO: BillingPromo = { active: true, label: 'Black Friday', percent: 30, endsAt: '2026-11-30T23:59:59Z' }
export const promoActive = (p: BillingPromo | null | undefined, now = Date.now()): p is BillingPromo =>
  !!p && p.active && p.percent > 0 && new Date(p.endsAt).getTime() > now
/** Prix international après réduction, arrondi en .99 (9,99 $ à -30 % : 6,99 $). */
export const promoPriceIntl = (amount: number, p: BillingPromo | null | undefined, now = Date.now()) =>
  amount > 0 && promoActive(p, now) ? Math.max(0.99, Math.round((amount * (100 - p.percent)) / 100) - 0.01) : amount
/** Prix après réduction, arrondi à 5 F. */
export const promoPrice = (amount: number, p: BillingPromo | null | undefined, now = Date.now()) =>
  amount > 0 && promoActive(p, now) ? Math.max(5, Math.round((amount * (100 - p.percent)) / 100 / 5) * 5) : amount

/** Calendrier de lancement (valeurs par défaut ; réglable dans le super admin, réglage billing.launch). */
export interface LaunchCalendar {
  /** Date de passage au payant : jusque-là tout est gratuit et illimité. */
  unlimitedUntil: string
  /** Comptes inscrits avant le passage au payant : Pro offert jusqu'à cette date. */
  earlyBirdUntil: string
  /** Fin de l'offre gratuite limitée. */
  freePlanUntil: string
}
export const LAUNCH: LaunchCalendar = {
  /** Jusqu'à cette date : tout est gratuit et illimité pour tout le monde. */
  unlimitedUntil: '2026-11-30T23:59:59Z',
  /** Comptes créés avant unlimitedUntil : formule Pro offerte jusqu'à cette date (1 mois offert). */
  earlyBirdUntil: '2026-12-31T23:59:59Z',
  /** L'offre gratuite limitée existe jusqu'à cette date ; ensuite, une formule payante est nécessaire. */
  freePlanUntil: '2026-12-25T23:59:59Z',
}

export interface EffectivePlan {
  plan: PlanId
  /** launch : gratuit illimité du lancement · early : mois offert · trial : essai Pro de 3 jours · subscription : payé ou offert par l'admin · free : offre gratuite · expired : plus de formule active (ancien). */
  reason: 'launch' | 'early' | 'trial' | 'subscription' | 'free' | 'expired'
  /** Date de fin de la situation actuelle (ISO), si elle en a une. */
  until: string | null
  limits: PlanDef['limits']
  features: PlanDef['features']
}

export function effectivePlan(input: { createdAt: Date | string; subscription?: { plan: PlanId; currentPeriodEnd: Date | string; source?: string; createdAt?: Date | string } | null; now?: Date; launch?: LaunchCalendar }): EffectivePlan {
  const now = (input.now ?? new Date()).getTime()
  const created = new Date(input.createdAt).getTime()
  const cal = input.launch ?? LAUNCH
  const unlimited = Date.parse(cal.unlimitedUntil)
  const early = Date.parse(cal.earlyBirdUntil)
  const make = (plan: PlanId, reason: EffectivePlan['reason'], until: number | null): EffectivePlan => ({ plan, reason, until: until ? new Date(until).toISOString() : null, limits: PLANS[plan].limits, features: PLANS[plan].features })
  const sub = input.subscription
  if (sub && new Date(sub.currentPeriodEnd).getTime() > now) {
    const plan = make(sub.plan, 'subscription', new Date(sub.currentPeriodEnd).getTime())
    // Paid before the new grid: the old limits stay.
    const legacy = sub.source === 'paid' && sub.createdAt && new Date(sub.createdAt).getTime() < Date.parse(PRICING_FROM) ? LEGACY[sub.plan] : undefined
    return legacy ? { ...plan, ...legacy } : plan
  }
  if (now <= unlimited) return { ...make('business', 'launch', unlimited), limits: { stores: null, products: null, ordersPerMonth: null, members: null } }
  if (created <= unlimited && now <= early) return make('pro', 'early', early)
  const trial = trialEnd(input.createdAt)
  if (now < trial) return make('pro', 'trial', trial)
  // After the trial: free plan, nothing deleted, Pro features locked until the seller pays.
  return make('free', 'free', null)
}

export const billingCheckoutSchema = z.object({
  plan: z.enum(['starter', 'pro', 'business']),
  months: z.union([z.literal(1), z.literal(6), z.literal(12), z.literal(24)]),
  /** Paiement direct réseau par réseau ; inutiles avec Payment Orchestrator (le client choisit dans le widget). */
  phone: z.string().trim().min(6).max(30).optional(),
  country: z.string().length(2).optional(),
  network: z.string().min(1).max(30).optional(),
  /** card: Whop's payment page, in dollars or euros (1 month renews every month, longer durations are paid once). */
  method: z.enum(['mobile_money', 'card']).optional(),
  currency: z.enum(['usd', 'eur']).optional(),
})

/** Réponse du client à une offre du tunnel (upsell / downsell) après la commande. */
export const funnelAnswerSchema = z.object({
  offerId: z.string().trim().min(1).max(40),
  accept: z.boolean(),
  /** true : dernière étape du tunnel (le vendeur est alors prévenu avec le total final). */
  last: z.boolean().optional(),
})

/* ------------------------------------------------------------------ */
/* Store site (beta): a home page built from sections, then pages and  */
/* menus. Draft and published copies share this shape.                 */
/* ------------------------------------------------------------------ */

/** Where a button or menu entry leads: a path in the store ("/", "/p/...", "/pages/..."), a web address, WhatsApp, phone or email. */
export const siteLinkSchema = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === '' || /^\/(?!\/)/.test(v) || /^https?:\/\/[^\s]+$/i.test(v) || /^(tel|mailto):[^\s]+$/i.test(v), { message: 'Lien invalide : une page de la boutique (/...), une adresse https://, tel: ou mailto:' })

const siteText = (max: number) => z.string().trim().max(max).default('')
const siteImage = z.string().trim().max(1000).nullable().default(null)
const siteButton = z.object({ label: siteText(60), link: siteLinkSchema.default('') }).default({ label: '', link: '' })

export const SITE_SECTION_TYPES = ['slideshow', 'video', 'products', 'categories', 'imageText', 'richText', 'testimonials', 'faq', 'features'] as const
export type SiteSectionType = (typeof SITE_SECTION_TYPES)[number]
export const SITE_FEATURE_ICONS = ['truck', 'shield', 'refresh', 'chat', 'star', 'gift', 'clock', 'leaf', 'heart', 'phone'] as const

const sectionBase = {
  id: z.string().trim().min(1).max(40),
  visible: z.boolean().default(true),
  /** Shown on every screen, or only on phones, or only on computers. */
  device: z.enum(['all', 'mobile', 'desktop']).default('all'),
}

export const siteSectionSchema = z.discriminatedUnion('type', [
  z.object({
    ...sectionBase,
    type: z.literal('slideshow'),
    slides: z
      .array(z.object({ image: siteImage, imageMobile: siteImage, title: siteText(120), text: siteText(300), button: siteButton }))
      .max(6)
      .default([]),
    height: z.enum(['small', 'medium', 'large']).default('medium'),
    autoplay: z.boolean().default(true),
  }),
  z.object({ ...sectionBase, type: z.literal('video'), title: siteText(120), text: siteText(500), url: z.string().trim().max(1000).default(''), cover: siteImage }),
  z.object({
    ...sectionBase,
    type: z.literal('products'),
    title: siteText(120),
    source: z.enum(['all', 'category', 'pick']).default('all'),
    category: siteText(60),
    productIds: z.array(z.string().max(40)).max(48).default([]),
    layout: z.enum(['grid', 'carousel']).default('grid'),
    /** 0: every product (the full catalog with its category filters when the source is "all"). */
    limit: z.number().int().min(0).max(48).default(0),
  }),
  z.object({
    ...sectionBase,
    type: z.literal('categories'),
    title: siteText(120),
    /** Empty: every category, pictured with one of its products. */
    items: z.array(z.object({ category: siteText(60), image: siteImage })).max(12).default([]),
  }),
  z.object({ ...sectionBase, type: z.literal('imageText'), title: siteText(120), html: z.string().max(20_000).default(''), image: siteImage, imagePosition: z.enum(['left', 'right']).default('right'), button: siteButton }),
  z.object({ ...sectionBase, type: z.literal('richText'), title: siteText(120), html: z.string().max(40_000).default(''), align: z.enum(['left', 'center']).default('left') }),
  z.object({ ...sectionBase, type: z.literal('testimonials'), title: siteText(120), limit: z.number().int().min(1).max(12).default(6) }),
  z.object({ ...sectionBase, type: z.literal('faq'), title: siteText(120), items: z.array(z.object({ q: siteText(200), a: siteText(2000) })).max(30).default([]) }),
  z.object({
    ...sectionBase,
    type: z.literal('features'),
    title: siteText(120),
    items: z.array(z.object({ icon: z.enum(SITE_FEATURE_ICONS).default('star'), title: siteText(80), text: siteText(200) })).max(4).default([]),
  }),
])
export type SiteSection = z.infer<typeof siteSectionSchema>

/** Fonts offered for a store site (Google Fonts, loaded only when chosen). */
export const SITE_FONTS = ['system', 'poppins', 'montserrat', 'dm-sans', 'playfair', 'lora'] as const
export type SiteFont = (typeof SITE_FONTS)[number]
export const SITE_FONT_FAMILY: Record<SiteFont, { family: string | null; css: string }> = {
  system: { family: null, css: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" },
  poppins: { family: 'Poppins:wght@400;500;600;700;800', css: "'Poppins', system-ui, sans-serif" },
  montserrat: { family: 'Montserrat:wght@400;500;600;700;800', css: "'Montserrat', system-ui, sans-serif" },
  'dm-sans': { family: 'DM+Sans:wght@400;500;600;700;800', css: "'DM Sans', system-ui, sans-serif" },
  playfair: { family: 'Playfair+Display:wght@400;600;700;800', css: "'Playfair Display', Georgia, serif" },
  lora: { family: 'Lora:wght@400;500;600;700', css: "'Lora', Georgia, serif" },
}

/** Address of a page: lowercase letters, digits and dashes. */
export const siteSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Adresse obligatoire')
  .max(60)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Adresse : lettres minuscules, chiffres et tirets seulement')

/** Store paths Zuri already uses: a renamed system page cannot take them. */
export const SITE_RESERVED_SLUGS = ['p', 'order', 'pages', 'success', 'feeds', 'sitemaps', 'sitemap', 'api', 'cdn-cgi', 'preview', 'apercu', 'checkout', 'products', 'admin', 'assets', '_astro'] as const

/** What a menu entry or button leads to. Pages are referenced by kind, so renaming an address never breaks a menu. */
export const SITE_LINK_KINDS = ['home', 'shop', 'cart', 'contact', 'collection', 'page', 'product', 'url'] as const
export const siteLinkTargetSchema = z.object({ kind: z.enum(SITE_LINK_KINDS).default('home'), ref: z.string().trim().max(500).default('') })
export type SiteLinkTarget = z.infer<typeof siteLinkTargetSchema>
const navLeaf = z.object({ id: z.string().trim().min(1).max(40), label: siteText(60), target: siteLinkTargetSchema.default({ kind: 'home', ref: '' }) })
export const siteNavItemSchema = navLeaf.extend({ children: z.array(navLeaf).max(10).default([]) })
export type SiteNavItem = z.infer<typeof siteNavItemSchema>

export const sitePageSchema = z.object({
  id: z.string().trim().min(1).max(40),
  slug: siteSlugSchema,
  title: z.string().trim().min(1, 'Titre obligatoire').max(80),
  seoTitle: siteText(80),
  seoDescription: siteText(200),
  sections: z.array(siteSectionSchema).max(30).default([]),
})
export type SitePage = z.infer<typeof sitePageSchema>

/** Menu of a new site: home, shop, contact (labels left empty are shown in the store language). */
const defaultHeaderNav = (): SiteNavItem[] => [
  { id: 'home', label: '', target: { kind: 'home', ref: '' }, children: [] },
  { id: 'shop', label: '', target: { kind: 'shop', ref: '' }, children: [] },
  { id: 'contact', label: '', target: { kind: 'contact', ref: '' }, children: [] },
]

/** A colour picked by the seller (#rrggbb), or null for the preset. */
const siteColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Couleur invalide')
  .nullable()
  .default(null)

export const SITE_HEADER_STICKY = ['always', 'reveal', 'none'] as const
export const SITE_HEADER_LAYOUTS = ['classic', 'left', 'center'] as const
export const SITE_HEADER_COLORS = ['light', 'dark', 'brand', 'custom'] as const

/** Header bar settings: how it behaves on scroll, its layout and colours, and the announcement bar above it. */
export const siteHeaderSchema = z.object({
  /** always: stays at the top; reveal: hides when scrolling down, comes back when scrolling up; none: scrolls away. */
  sticky: z.enum(SITE_HEADER_STICKY).default('always'),
  /** classic: logo left, menu centred; left: logo and menu on the left; center: logo centred, menu below. */
  layout: z.enum(SITE_HEADER_LAYOUTS).default('classic'),
  colors: z.enum(SITE_HEADER_COLORS).default('light'),
  background: siteColor,
  foreground: siteColor,
  /** Over a slideshow or video at the top of the home page, the bar is see-through until the visitor scrolls. */
  transparent: z.boolean().default(false),
  /** Slimmer bar with a soft shadow once the visitor scrolls. */
  shrink: z.boolean().default(true),
  /** Currency picker (shown only when the store offers more than one currency). */
  currency: z.boolean().default(true),
  /** Where the currency picker sits: top bar, floating button in a bottom corner, or the footer. */
  currencyPlace: z.enum(['header', 'floating', 'footer']).default('header'),
  /** Currencies offered to pick (empty: the usual ones). The store's and the visitor's own are always there. */
  currencies: z.array(z.string().regex(/^[A-Z]{3}$/)).max(15).default([]),
  /** Cart button: in the top bar, or a floating round button in the bottom right corner. */
  cartPlace: z.enum(['header', 'floating']).default('header'),
  /** Look of the cart in the top bar: cart icon, bag icon, filled pill, or the word with the count. */
  cartStyle: z.enum(['icon', 'bag', 'pill', 'text']).default('icon'),
  /** A tap on the cart opens the side panel, or goes to the cart page. */
  cartOpen: z.enum(['drawer', 'page']).default('drawer'),
  announcement: z
    .object({
      text: siteText(160),
      link: siteLinkTargetSchema.nullable().default(null),
      colors: z.enum(['dark', 'brand', 'custom']).default('dark'),
      background: siteColor,
      foreground: siteColor,
    })
    .default({ text: '', link: null, colors: 'dark', background: null, foreground: null }),
})
export type SiteHeader = z.infer<typeof siteHeaderSchema>
export const defaultSiteHeader = (): SiteHeader => siteHeaderSchema.parse({})

const systemPage = (slug: string) => z.object({ slug: siteSlugSchema.default(slug), title: siteText(80), sections: z.array(siteSectionSchema).max(30).default([]) }).default({ slug, title: '', sections: [] })

export const storeSiteSchema = z
  .object({
    version: z.literal(1).default(1),
    logo: siteImage,
    /** Logo height in the header, in pixels. */
    logoHeight: z.number().int().min(24).max(96).default(40),
    /** Look of the whole site: font, buttons, and whether product pages show the site menu. */
    theme: z
      .object({
        font: z.enum(SITE_FONTS).default('system'),
        buttons: z.enum(['rounded', 'pill', 'square']).default('rounded'),
        productHeader: z.boolean().default(true),
      })
      .default({ font: 'system', buttons: 'rounded', productHeader: true }),
    /** Header bar: scroll behaviour, layout, colours, announcement bar. */
    header: siteHeaderSchema.default(defaultSiteHeader),
    home: z.object({ sections: z.array(siteSectionSchema).max(30).default([]) }).default({ sections: [] }),
    /** A page of the seller shown at the store address instead of the home sections (a launch page, for example). */
    homePageId: z.string().max(40).nullable().default(null),
    /** Pages Zuri knows. Their address is in English by default and can be renamed. */
    system: z
      .object({
        shop: systemPage('shop'),
        cart: systemPage('cart'),
        contact: systemPage('contact'),
        collections: z.object({ slug: siteSlugSchema.default('collections') }).default({ slug: 'collections' }),
      })
      .default({ shop: { slug: 'shop', title: '', sections: [] }, cart: { slug: 'cart', title: '', sections: [] }, contact: { slug: 'contact', title: '', sections: [] }, collections: { slug: 'collections' } }),
    /** Banner of a category page: picture and short text. */
    collections: z.array(z.object({ category: siteText(60), image: siteImage, text: siteText(500) })).max(60).default([]),
    /** The seller's own pages, served under /pages/<address>. */
    pages: z.array(sitePageSchema).max(30).default([]),
    nav: z
      .object({
        header: z.array(siteNavItemSchema).max(12).default(defaultHeaderNav),
        footer: z
          .object({
            columns: z.array(z.object({ id: z.string().trim().min(1).max(40), title: siteText(60), links: z.array(navLeaf).max(10).default([]) })).max(3).default([]),
            text: siteText(500),
          })
          .default({ columns: [], text: '' }),
      })
      .default(() => ({ header: defaultHeaderNav(), footer: { columns: [], text: '' } })),
  })
  .superRefine((site, ctx) => {
    const sys = site.system
    const slugs = [sys.shop.slug, sys.cart.slug, sys.contact.slug, sys.collections.slug]
    slugs.forEach((slug, i) => {
      if ((SITE_RESERVED_SLUGS as readonly string[]).includes(slug)) ctx.addIssue({ code: 'custom', path: ['system'], message: `L’adresse « ${slug} » est réservée par Zuri` })
      if (slugs.indexOf(slug) !== i) ctx.addIssue({ code: 'custom', path: ['system'], message: `Deux pages ont la même adresse « ${slug} »` })
    })
    const pageSlugs = site.pages.map((p) => p.slug)
    pageSlugs.forEach((slug, i) => {
      if (pageSlugs.indexOf(slug) !== i) ctx.addIssue({ code: 'custom', path: ['pages', i, 'slug'], message: `Deux pages ont la même adresse « ${slug} »` })
    })
    if (site.homePageId && !site.pages.some((p) => p.id === site.homePageId)) ctx.addIssue({ code: 'custom', path: ['homePageId'], message: 'La page d’accueil choisie n’existe plus' })
  })
export type StoreSite = z.infer<typeof storeSiteSchema>

/** Starting point of a store that opens the site editor: what its home shows today, the full catalog. */
export const defaultStoreSite = (): StoreSite => storeSiteSchema.parse({ home: { sections: [{ id: 'catalog', type: 'products' }] } })

/** Category name to address part of its page: "Robes d’été" -> "robes-d-ete". */
export const categorySlug = (c: string) =>
  c
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'categorie'
