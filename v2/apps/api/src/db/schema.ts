import { sql } from 'drizzle-orm'
import { newId, type IdPrefix } from '../lib/ids'
import {
  bigint,
  bigserial,
  boolean,
  date,
  doublePrecision,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  real,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core'
import type {
  CheckoutSettings,
  StoreSite,
  FulfillmentStatus,
  PaymentMethod,
  PaymentProvider,
  PaymentStatus,
  ProductContent,
  ProductEvent,
  ProductPayment,
  ProductType,
  Promo,
  QuantityOffer,
  MemberOptions,
  NotificationPrefs,
  StoreRole,
  StoreStatus,
  SignupSource,
  PlanId,
  ExpenseCategory,
  Bundle,
  Funnel,
  FunnelRole,
} from '@zuri/shared'

/** Montants : numeric(12,2) lu en `number` (les montants FCFA tiennent large dans un double). */
const money = (name: string) => numeric(name, { precision: 12, scale: 2, mode: 'number' })
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' })
const createdAt = () => ts('created_at').notNull().defaultNow()
const updatedAt = () =>
  ts('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date())
const id = () => bigserial('id', { mode: 'number' }).primaryKey()
const fk = (name: string) => bigint(name, { mode: 'number' })
/** Identifiant public non séquentiel (voir lib/ids.ts) et références vers lui. */
const pid = (prefix: IdPrefix) =>
  varchar('id', { length: 40 })
    .primaryKey()
    .$defaultFn(() => newId(prefix))
const ref = (name: string) => varchar(name, { length: 40 })

// ─── Comptes ─────────────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id: id(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  /** Langue de l'interface du tableau de bord ; null : celle du navigateur. */
  uiLocale: varchar('ui_locale', { length: 2 }).$type<'fr' | 'en'>(),
  name: varchar('name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 30 }),
  country: varchar('country', { length: 2 }),
  /** bcrypt (hérité de Laravel) ou argon2id (nouveaux comptes), Bun.password gère les deux. */
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  isPlatformAdmin: boolean('is_platform_admin').notNull().default(false),
  /** Identifiant Google (« sub ») quand le compte est relié à Google. */
  googleSub: varchar('google_sub', { length: 64 }).unique(),
  avatarUrl: varchar('avatar_url', { length: 500 }),
  /** Conversation Telegram reliée au compte (notifications). */
  telegramChatId: varchar('telegram_chat_id', { length: 32 }),
  /** Provenance à l'inscription (premier contact sur le site marketing + page d'origine). */
  signupSource: jsonb('signup_source').$type<SignupSource>(),
  /** Compte suspendu par l'administration de la plateforme (connexion refusée). */
  disabledAt: ts('disabled_at'),
  /** Options activées pour ce compte (ex. paiements en ligne), réglées par le super admin. */
  features: jsonb('features').$type<Record<string, boolean>>(),
  /** Ne veut plus recevoir les emails d'accompagnement (relances de démarrage). Les emails de compte partent toujours. */
  emailOptOutAt: ts('email_opt_out_at'),
  /** Code de parrainage du compte (lien zurisell.store/?ref=CODE), créé à la première visite de la page Parrainage. */
  referralCode: varchar('referral_code', { length: 12 }).unique(),
  /** Parrain : compte dont le lien a amené cette inscription. */
  referredBy: bigint('referred_by', { mode: 'number' }),
  /** Récompense de parrainage versée (première vente de ce compte filleul). */
  referralRewardedAt: ts('referral_rewarded_at'),
  lastLoginAt: ts('last_login_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index('users_referred_by_idx').on(t.referredBy)])

export const sessions = pgTable(
  'sessions',
  {
    /** SHA-256 du jeton : un vol de la base ne donne pas de sessions utilisables. */
    id: varchar('id', { length: 64 }).primaryKey(),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: ts('expires_at').notNull(),
    ip: varchar('ip', { length: 64 }),
    userAgent: varchar('user_agent', { length: 512 }),
    createdAt: createdAt(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)],
)

/** Liens « mot de passe oublié » : seul le SHA-256 du jeton est stocké, usage unique, 30 min. */
export const passwordResets = pgTable(
  'password_resets',
  {
    id: varchar('id', { length: 64 }).primaryKey(),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: ts('expires_at').notNull(),
    usedAt: ts('used_at'),
    createdAt: createdAt(),
  },
  (t) => [index('password_resets_user_idx').on(t.userId)],
)

/** Appareils déjà vus par compte (cookie appareil haché) : alerte à la connexion depuis un nouvel appareil. */
export const userDevices = pgTable(
  'user_devices',
  {
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    deviceHash: varchar('device_hash', { length: 64 }).notNull(),
    userAgent: varchar('user_agent', { length: 512 }),
    lastSeenAt: ts('last_seen_at').notNull().defaultNow(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.deviceHash] })],
)

// ─── Notifications ───────────────────────────────────────────────────────────

/** Choix des canaux par événement, par membre et par boutique (absent = valeurs par défaut du rôle). */
export const notificationSettings = pgTable(
  'notification_settings',
  {
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    prefs: jsonb('prefs').$type<NotificationPrefs>().notNull().default({}),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.storeId] })],
)

/** Appareils abonnés aux notifications push (téléphone, PC…). */
export const pushSubscriptions = pgTable(
  'push_subscriptions',
  {
    id: id(),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    endpoint: text('endpoint').notNull().unique(),
    p256dh: varchar('p256dh', { length: 200 }).notNull(),
    auth: varchar('auth', { length: 100 }).notNull(),
    label: varchar('label', { length: 120 }).notNull(),
    lastUsedAt: ts('last_used_at'),
    createdAt: createdAt(),
  },
  (t) => [index('push_subscriptions_user_idx').on(t.userId)],
)

/**
 * Clés API personnelles (IA, MCP, automatisations). Une clé agit au nom de son propriétaire,
 * jamais avec plus de droits que lui ; elle peut être limitée à une boutique et à la lecture seule.
 * Seule l'empreinte SHA-256 est gardée : la clé complète n'est montrée qu'une fois.
 */
export const apiKeys = pgTable(
  'api_keys',
  {
    id: id(),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** null = toutes les boutiques du compte. */
    storeId: ref('store_id').references(() => stores.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 80 }).notNull(),
    /** Début visible de la clé (zk_live_abcd…), pour la reconnaître dans la liste. */
    prefix: varchar('prefix', { length: 20 }).notNull(),
    keyHash: varchar('key_hash', { length: 64 }).notNull().unique(),
    scope: varchar('scope', { length: 10 }).$type<'read' | 'write'>().notNull().default('write'),
    lastUsedAt: ts('last_used_at'),
    revokedAt: ts('revoked_at'),
    createdAt: createdAt(),
  },
  (t) => [index('api_keys_user_idx').on(t.userId)],
)

/** Codes à usage unique pour relier un compte à Telegram (/start <code>), 15 min. */
export const telegramLinks = pgTable('telegram_links', {
  codeHash: varchar('code_hash', { length: 64 }).primaryKey(),
  userId: fk('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: ts('expires_at').notNull(),
})

/** Secrets générés par l'application elle-même (clés VAPID…), chiffrés avec APP_KEY. */
export const appSecrets = pgTable('app_secrets', {
  key: varchar('key', { length: 60 }).primaryKey(),
  valueEnc: text('value_enc').notNull(),
  createdAt: createdAt(),
})

// ─── Boutiques (tenants) ─────────────────────────────────────────────────────

export const stores = pgTable('stores', {
  id: pid('shp'),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 80 }).notNull().unique(),
  subdomain: varchar('subdomain', { length: 80 }).unique(),
  customDomain: varchar('custom_domain', { length: 255 }).unique(),
  customDomainVerifiedAt: ts('custom_domain_verified_at'),
  /** Domaine personnalisé chez Cloudflare for SaaS : identifiants du nom d'hôte et de la route, dernier état lu. */
  customDomainCfId: varchar('custom_domain_cf_id', { length: 64 }),
  customDomainRouteId: varchar('custom_domain_route_id', { length: 64 }),
  customDomainState: jsonb('custom_domain_state').$type<{ status: string; ssl: string; errors: string[]; txt: { name: string; value: string } | null; dns?: string | null; checkedAt: string } | null>(),
  currency: varchar('currency', { length: 5 }).notNull().default('XOF'),
  locale: varchar('locale', { length: 5 }).notNull().default('fr'),
  country: varchar('country', { length: 2 }).notNull().default('BJ'),
  timezone: varchar('timezone', { length: 50 }).notNull().default('Africa/Lagos'),
  supportPhone: varchar('support_phone', { length: 30 }),
  supportEmail: varchar('support_email', { length: 255 }),
  /** Secret (chiffré) des webhooks d'intégration entrants (ventes Selar via n8n…). */
  integrationSecretEnc: text('integration_secret_enc'),
  /** Dernier message reçu de Selar (contenu brut tronqué et ce que Zuri en a fait) : écran de vérification. */
  selarLastEvent: jsonb('selar_last_event').$type<{ at: string; payload: unknown; result: string; orderId?: string | null } | null>(),
  /** Boutique de produits physiques (livrés, paiement à la livraison possible) OU de produits digitaux : jamais les deux. */
  kind: varchar('kind', { length: 10 }).$type<ProductType>().notNull().default('physical'),
  /**
   * Events store (ticketing): a digital store whose products are all events with tickets. Chosen at creation,
   * only for accounts where the super admin opened ticketing. Own dashboard (events, door check-in, attendees).
   */
  ticketing: boolean('ticketing').notNull().default(false),
  /** active | paused (boutique fermée temporairement, aucune commande) | closed (fermée définitivement). */
  status: varchar('status', { length: 10 }).$type<StoreStatus>().notNull().default('active'),
  pausedAt: ts('paused_at'),
  /** Message affiché aux visiteurs pendant la pause. */
  pauseMessage: varchar('pause_message', { length: 300 }),
  /** Manual payment methods (Nita, Wave, bank transfer...) with per-country instructions. */
  manualPayment: jsonb('manual_payment').$type<{ methods: { id: string; name: string; details: string; countries: string[] }[] }>(),
  /** Mention « Boutique créée avec Zuri » retirée (prise en compte seulement si la formule le permet). */
  hideBranding: boolean('hide_branding').notNull().default(false),
  /** Prix convertis au taux du jour dans la devise du pays du visiteur (les prix fixés par le vendeur passent toujours avant). */
  autoCurrency: boolean('auto_currency').notNull().default(false),
  closedAt: ts('closed_at'),
  /** Portefeuille (produits digitaux) : Zuri encaisse pour la boutique et lui reverse ; ouvert par le super admin. */
  walletEnabled: boolean('wallet_enabled').notNull().default(false),
  /** Commission propre à cette boutique (%), sinon celle de sa formule. */
  walletCommissionPct: numeric('wallet_commission_pct', { precision: 5, scale: 2, mode: 'number' }),
  /** Dernier numéro Mobile Money utilisé pour un retrait (prérempli la fois suivante). */
  walletPayoutTo: jsonb('wallet_payout_to').$type<{ phone: string; network: string; country: string; name?: string } | null>(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

export const storeMembers = pgTable(
  'store_members',
  {
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: varchar('role', { length: 20 }).$type<StoreRole>().notNull().default('owner'),
    /** Options en plus du rôle (voir le CA, exporter). */
    options: jsonb('options').$type<MemberOptions>().notNull().default({ viewRevenue: false, exportData: false } as MemberOptions),
    /** false = accès limité aux produits listés dans store_member_products. */
    allProducts: boolean('all_products').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.storeId, t.userId] }), index('store_members_user_idx').on(t.userId)],
)

/** Périmètre produits d'un membre (quand allProducts = false). */
export const storeMemberProducts = pgTable(
  'store_member_products',
  {
    storeId: ref('store_id').notNull(),
    userId: fk('user_id').notNull(),
    productId: ref('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
  },
  (t) => [
    primaryKey({ columns: [t.storeId, t.userId, t.productId] }),
    foreignKey({ columns: [t.storeId, t.userId], foreignColumns: [storeMembers.storeId, storeMembers.userId] }).onDelete('cascade'),
  ],
)

/** Invitations d'équipe : seul le SHA-256 du jeton est stocké, valables 7 jours. */
export const storeInvitations = pgTable(
  'store_invitations',
  {
    id: pid('inv'),
    tokenHash: varchar('token_hash', { length: 64 }).notNull().unique(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    email: varchar('email', { length: 255 }).notNull(),
    role: varchar('role', { length: 20 }).$type<StoreRole>().notNull(),
    productIds: jsonb('product_ids').$type<string[] | null>(),
    options: jsonb('options').$type<MemberOptions>().notNull().default({ viewRevenue: false, exportData: false } as MemberOptions),
    invitedBy: fk('invited_by').references(() => users.id, { onDelete: 'set null' }),
    expiresAt: ts('expires_at').notNull(),
    acceptedAt: ts('accepted_at'),
    acceptedBy: fk('accepted_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [index('store_invitations_store_idx').on(t.storeId)],
)

/**
 * Journal d'activité hors commandes (produits, promos, zones, réglages, équipe).
 * Les actions sur les commandes vivent dans order_events ; le fil d'activité fusionne les deux.
 */
export const activityLog = pgTable(
  'activity_log',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    userId: fk('user_id').references(() => users.id, { onDelete: 'set null' }),
    entityType: varchar('entity_type', { length: 30 }).notNull(),
    entityId: varchar('entity_id', { length: 40 }),
    entityLabel: varchar('entity_label', { length: 255 }),
    action: varchar('action', { length: 40 }).notNull(),
    message: text('message').notNull(),
    /** Produits concernés : un membre limité à certains produits ne voit que ce qui les touche. */
    productIds: jsonb('product_ids').$type<string[]>(),
    data: jsonb('data').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [index('activity_log_store_created_idx').on(t.storeId, t.createdAt)],
)

export interface CapiLogEntry {
  at: string
  event: string
  /** Numéro de commande, ou « test ». */
  ref: string | null
  ok: boolean
  status: number | null
  eventsReceived: number | null
  fbtraceId: string | null
  error: string | null
  test: boolean
}

/** Store site (beta): the draft the seller edits and the copy customers see, published on demand. */
export const storeSites = pgTable('store_sites', {
  storeId: ref('store_id')
    .primaryKey()
    .references(() => stores.id, { onDelete: 'cascade' }),
  draft: jsonb('draft').$type<StoreSite>().notNull(),
  /** null: the store shows its classic home page. */
  published: jsonb('published').$type<StoreSite | null>(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const checkoutSettings = pgTable('checkout_settings', {
  storeId: ref('store_id')
    .primaryKey()
    .references(() => stores.id, { onDelete: 'cascade' }),
  settings: jsonb('settings').$type<CheckoutSettings>().notNull(),
  facebookPixelId: varchar('facebook_pixel_id', { length: 30 }),
  facebookTestEventCode: varchar('facebook_test_event_code', { length: 40 }),
  tiktokPixelId: varchar('tiktok_pixel_id', { length: 40 }),
  /** Microsoft Clarity du vendeur (enregistrements de visites, cartes de chaleur) : chargé sur toutes les pages de la boutique. */
  clarityProjectId: varchar('clarity_project_id', { length: 20 }),
  /**
   * Paiement à la livraison : moment où l'achat est déclaré à Meta (pixel et API Conversions).
   * created = dès la commande ; confirmed = quand l'équipe la confirme ; delivered = quand elle est livrée.
   * Avant ce moment, la commande est déclarée comme un prospect (Lead) : les pubs apprennent des vraies ventes.
   */
  codPurchaseOn: varchar('cod_purchase_on', { length: 12 }).$type<'created' | 'confirmed' | 'delivered'>().notNull().default('delivered'),
  /** Derniers envois à l'API Conversions de Meta (réponse ou erreur), visibles dans Paramètres, Suivi. */
  /** Chiffré (AES-256-GCM, voir lib/crypto.ts). */
  facebookAccessTokenEnc: text('facebook_access_token_enc'),
  /** Meta refused the token (invalid or expired): sending is paused until a working token is saved. */
  capiPausedAt: timestamp('capi_paused_at', { withTimezone: true }),
  capiPauseReason: text('capi_pause_reason'),
  updatedAt: updatedAt(),
})

/**
 * Card payments through a Whop subaccount of Zuri (sellers without their own processor). Never automatic: the seller
 * applies (digital products only, terms accepted), a super admin approves, then Zuri creates the subaccount.
 * The fee accepted with the terms stays the seller's fee (feeSnapshot), whatever the current setting.
 */
export const whopSubaccounts = pgTable('whop_subaccounts', {
  id: id(),
  storeId: ref('store_id')
    .notNull()
    .unique()
    .references(() => stores.id, { onDelete: 'cascade' }),
  /** pending | approved | rejected | suspended */
  status: varchar('status', { length: 12 }).notNull().default('pending'),
  productUrl: varchar('product_url', { length: 500 }).notNull(),
  socialUrl: varchar('social_url', { length: 500 }).notNull(),
  note: varchar('note', { length: 1000 }),
  termsAcceptedAt: ts('terms_accepted_at').notNull(),
  termsAcceptedIp: varchar('terms_accepted_ip', { length: 64 }),
  feeSnapshot: jsonb('fee_snapshot').$type<{ percent: number; fixedCents: number; minPriceCents: number }>().notNull(),
  rejectionReason: varchar('rejection_reason', { length: 500 }),
  /** Whop subaccount (biz_...) and the mode of Zuri's Whop account it belongs to. */
  accountId: varchar('account_id', { length: 64 }),
  mode: varchar('mode', { length: 10 }).$type<'sandbox' | 'live'>(),
  /** not_started | pending | approved | rejected (Whop identity verification) */
  kycStatus: varchar('kyc_status', { length: 16 }).notNull().default('not_started'),
  payoutsActive: boolean('payouts_active').notNull().default(false),
  kycCheckedAt: ts('kyc_checked_at'),
  reviewedBy: fk('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
  reviewedAt: ts('reviewed_at'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

/** Identifiants des moyens de paiement, PAR boutique, chiffrés. */
export const paymentAccounts = pgTable(
  'payment_accounts',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 20 }).$type<PaymentProvider>().notNull(),
    enabled: boolean('enabled').notNull().default(false),
    mode: varchar('mode', { length: 10 }).$type<'sandbox' | 'live'>().notNull().default('sandbox'),
    /** JSON chiffré : { sandbox: {...}, live: {...} } */
    credentialsEnc: text('credentials_enc'),
    /** Secret de webhook propre à ce compte (URL de webhook par boutique). */
    webhookToken: varchar('webhook_token', { length: 64 }).notNull(),
    /** Réglages non secrets propres au provider (ex. Payment Orchestrator : mode du widget, pays autorisés). */
    settings: jsonb('settings').$type<Record<string, unknown> | null>(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('payment_accounts_store_provider_uq').on(t.storeId, t.provider), uniqueIndex('payment_accounts_webhook_uq').on(t.webhookToken)],
)

// ─── Catalogue ───────────────────────────────────────────────────────────────

export const products = pgTable(
  'products',
  {
    id: pid('prd'),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    type: varchar('type', { length: 10 }).$type<ProductType>().notNull().default('digital'),
    name: varchar('name', { length: 255 }).notNull(),
    isActive: boolean('is_active').notNull().default(false),
    description: text('description').notNull().default(''),
    price: money('price').notNull(),
    compareAtPrice: money('compare_at_price'),
    /** Prix d'achat unitaire (coût de revient) : sert au calcul du bénéfice réel. */
    costPrice: money('cost_price'),
    baseCurrency: varchar('base_currency', { length: 5 }).notNull().default('XOF'),
    currencyPrices: jsonb('currency_prices').$type<{ currency: string; price: number }[]>().notNull().default([]),
    promo: jsonb('promo').$type<Promo>().notNull().default({ type: 'none', value: 0, display: 'strikethrough' }),
    offers: jsonb('offers').$type<QuantityOffer[]>().notNull().default([]),
    coverImage: varchar('cover_image', { length: 500 }),
    thumbnail: varchar('thumbnail', { length: 500 }),
    content: jsonb('content').$type<ProductContent>().notNull(),
    payment: jsonb('payment').$type<ProductPayment>().notNull(),
    /** Digital : livraison. */
    delivery: jsonb('delivery').$type<{ type: 'file'; filePath: string | null; content?: string } | { type: 'external_url'; url: string; content?: string } | { type: 'content'; content: string } | null>(),
    /** Pack : liste des produits inclus (null = produit simple). */
    bundle: jsonb('bundle').$type<Bundle | null>(),
    /** Tunnel de vente : order bump, upsells, downsells, page de remerciement. */
    funnel: jsonb('funnel').$type<Funnel | null>(),
    /** Ancien identifiant numérique (Sellit v1) : redirige les vieux liens de pub /p/123. */
    legacyId: integer('legacy_id'),
    /** Code produit Selar (webhook externe). */
    externalProductId: varchar('external_product_id', { length: 100 }),
    /** Catégorie libre du catalogue (ex. « Perruques »). */
    category: varchar('category', { length: 60 }),
    // Physique
    sku: varchar('sku', { length: 60 }),
    trackInventory: boolean('track_inventory').notNull().default(false),
    stock: integer('stock'),
    /** Out of stock: false = cannot be ordered (default); true = customers can still reserve it. */
    allowBackorder: boolean('allow_backorder').notNull().default(false),
    weightGrams: integer('weight_grams'),
    variantLabel: varchar('variant_label', { length: 40 }),
    /** Event ticket: date, venue... Each unit sold becomes a ticket with its own code (see tickets). */
    event: jsonb('event').$type<ProductEvent | null>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('products_store_idx').on(t.storeId),
    uniqueIndex('products_store_external_uq').on(t.storeId, t.externalProductId).where(sql`${t.externalProductId} is not null`),
  ],
)

export const productVariants = pgTable(
  'product_variants',
  {
    id: id(),
    productId: ref('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 80 }).notNull(),
    sku: varchar('sku', { length: 60 }),
    price: money('price'),
    /** Prix d'achat propre à la variante (null = celui du produit). */
    costPrice: money('cost_price'),
    stock: integer('stock'),
    isActive: boolean('is_active').notNull().default(true),
    position: smallint('position').notNull().default(0),
  },
  (t) => [index('product_variants_product_idx').on(t.productId)],
)

// ─── Livraison & promo ───────────────────────────────────────────────────────

export const deliveryZones = pgTable(
  'delivery_zones',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 80 }).notNull(),
    country: varchar('country', { length: 2 }).notNull(),
    cities: jsonb('cities').$type<string[]>().notNull().default([]),
    fee: money('fee').notNull().default(0),
    freeAbove: money('free_above'),
    /** Ce que le livreur te facture réellement pour une livraison dans cette zone (peut différer des frais client). */
    courierCost: money('courier_cost'),
    /** Coût d'un retour (colis refusé) : souvent payé en COD même sans encaissement. */
    returnCost: money('return_cost'),
    codAllowed: boolean('cod_allowed').notNull().default(true),
    etaLabel: varchar('eta_label', { length: 60 }),
    isActive: boolean('is_active').notNull().default(true),
    position: smallint('position').notNull().default(0),
  },
  (t) => [index('delivery_zones_store_idx').on(t.storeId)],
)

export const promoCodes = pgTable(
  'promo_codes',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    code: varchar('code', { length: 30 }).notNull(),
    type: varchar('type', { length: 12 }).$type<'percentage' | 'fixed'>().notNull(),
    value: money('value').notNull(),
    maxUses: integer('max_uses'),
    usedCount: integer('used_count').notNull().default(0),
    minSubtotal: money('min_subtotal'),
    productIds: jsonb('product_ids').$type<string[]>().notNull().default([]),
    startsAt: ts('starts_at'),
    endsAt: ts('ends_at'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('promo_codes_store_code_uq').on(t.storeId, t.code)],
)

// ─── Clients ─────────────────────────────────────────────────────────────────

/** Un client = un numéro de téléphone par boutique (clé naturelle en Afrique). */
export const customers = pgTable(
  'customers',
  {
    id: pid('cus'),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    phone: varchar('phone', { length: 30 }).notNull(),
    name: varchar('name', { length: 120 }),
    email: varchar('email', { length: 255 }),
    city: varchar('city', { length: 120 }),
    address: varchar('address', { length: 500 }),
    ordersCount: integer('orders_count').notNull().default(0),
    deliveredCount: integer('delivered_count').notNull().default(0),
    returnedCount: integer('returned_count').notNull().default(0),
    totalSpent: money('total_spent').notNull().default(0),
    /** Bloqué : refus répétés, faux numéros… (les commandes COD sont signalées). */
    isBlocked: boolean('is_blocked').notNull().default(false),
    notes: text('notes'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('customers_store_phone_uq').on(t.storeId, t.phone), index('customers_store_email_idx').on(t.storeId, t.email)],
)

// ─── Commandes ───────────────────────────────────────────────────────────────

export const orders = pgTable(
  'orders',
  {
    id: pid('ord'),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    orderNumber: varchar('order_number', { length: 20 }).notNull().unique(),
    /** Jeton opaque pour l'accès public (page succès, téléchargement). Remplace les ID séquentiels. */
    accessToken: varchar('access_token', { length: 64 }).notNull().unique(),
    customerId: ref('customer_id').references(() => customers.id, { onDelete: 'set null' }),
    customerName: varchar('customer_name', { length: 120 }),
    customerEmail: varchar('customer_email', { length: 255 }),
    customerPhone: varchar('customer_phone', { length: 30 }),
    city: varchar('city', { length: 120 }),
    address: varchar('address', { length: 500 }),
    deliveryZoneId: fk('delivery_zone_id').references(() => deliveryZones.id, { onDelete: 'set null' }),
    customerNote: varchar('customer_note', { length: 500 }),
    /** digital | physical | mixed, pour filtrer vite sans joindre les lignes. */
    kind: varchar('kind', { length: 10 }).$type<ProductType | 'mixed'>().notNull(),
    subtotal: money('subtotal').notNull(),
    discount: money('discount').notNull().default(0),
    shippingFee: money('shipping_fee').notNull().default(0),
    total: money('total').notNull(),
    // Payment Orchestrator : session de paiement, transaction réussie, état, mode test/live.
    poSessionId: varchar('po_session_id', { length: 80 }),
    poTransactionId: varchar('po_transaction_id', { length: 80 }),
    /** unpaid | paid | failed | expired | refunded | mismatch */
    poStatus: varchar('po_status', { length: 20 }),
    poLivemode: boolean('po_livemode'),
    /** Numéro de la session (une nouvelle session si le total change ou après expiration). */
    poSessionSeq: smallint('po_session_seq').notNull().default(0),
    /** Paiement encaissé par Zuri pour le portefeuille de la boutique (crédité une fois payé). */
    walletCollected: boolean('wallet_collected').notNull().default(false),
    /** Prestataire et opérateur réellement utilisés (pawapay, mtn…), raison d'échec. */
    poProvider: varchar('po_provider', { length: 30 }),
    poOperator: varchar('po_operator', { length: 30 }),
    poCountry: varchar('po_country', { length: 2 }),
    poFailure: varchar('po_failure', { length: 300 }),
    /** Montant réellement débité au client (Payment Orchestrator convertit si le client paie dans une autre devise). */
    poChargedAmount: money('po_charged_amount'),
    poChargedCurrency: varchar('po_charged_currency', { length: 5 }),
    /** Dernière vérification serveur de la session (réconciliation toutes les 15 min). */
    poCheckedAt: ts('po_checked_at'),
    /** Produit digital : premier clic sur « Accéder ». La page d'accès reste ouverte DIGITAL_ACCESS_MINUTES ensuite. */
    accessOpenedAt: ts('access_opened_at'),
    /** Coût réel du livreur pour cette commande (copié de la zone à la création, modifiable). */
    deliveryCost: money('delivery_cost'),
    /** Coût du retour si la commande est refusée (copié de la zone, modifiable). */
    returnCost: money('return_cost'),
    currency: varchar('currency', { length: 5 }).notNull(),
    /** Taux figé à la commande : devise de la commande vers celle de la boutique (null si identiques). */
    fxRate: numeric('fx_rate', { precision: 20, scale: 10, mode: 'number' }),
    paymentMethod: varchar('payment_method', { length: 20 }).$type<PaymentMethod>().notNull(),
    paymentStatus: varchar('payment_status', { length: 12 }).$type<PaymentStatus>().notNull().default('pending'),
    paymentProvider: varchar('payment_provider', { length: 20 }),
    paymentRef: varchar('payment_ref', { length: 255 }),
    paidAt: ts('paid_at'),
    fulfillmentStatus: varchar('fulfillment_status', { length: 12 }).$type<FulfillmentStatus>().notNull().default('new'),
    confirmedAt: ts('confirmed_at'),
    shippedAt: ts('shipped_at'),
    deliveredAt: ts('delivered_at'),
    cancelledAt: ts('cancelled_at'),
    returnedAt: ts('returned_at'),
    callAttempts: smallint('call_attempts').notNull().default(0),
    courier: varchar('courier', { length: 80 }),
    trackingNumber: varchar('tracking_number', { length: 80 }),
    promoCodeId: fk('promo_code_id').references(() => promoCodes.id, { onDelete: 'set null' }),
    promoCode: varchar('promo_code', { length: 30 }),
    source: varchar('source', { length: 20 }).notNull().default('storefront'),
    utmSource: varchar('utm_source', { length: 255 }),
    utmMedium: varchar('utm_medium', { length: 255 }),
    utmCampaign: varchar('utm_campaign', { length: 255 }),
    utmContent: varchar('utm_content', { length: 255 }),
    referrer: varchar('referrer', { length: 2048 }),
    sessionId: varchar('session_id', { length: 64 }),
    /** Visiteur persistant de la boutique : relie la commande à toutes ses visites (attribution premier / dernier clic). */
    visitorId: varchar('visitor_id', { length: 64 }),
    /** Partagé pixel ↔ Conversions API. */
    eventId: varchar('event_id', { length: 64 }).notNull(),
    trackingContext: jsonb('tracking_context').$type<{ ip?: string; userAgent?: string; fbp?: string; fbc?: string }>(),
    /** Marque l'envoi unique des effets de bord (emails, CAPI…), idempotence. */
    fulfilledEffectsAt: ts('fulfilled_effects_at'),
    /** Membre qui traite la commande (« Je prends » ou attribution). */
    assignedTo: fk('assigned_to').references(() => users.id, { onDelete: 'set null' }),
    assignedAt: ts('assigned_at'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>(),
    /** Commande archivée : masquée des listes par défaut, toujours consultable et comptée dans les statistiques. */
    archivedAt: ts('archived_at'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('orders_store_created_idx').on(t.storeId, t.createdAt),
    index('orders_po_session_idx').on(t.poSessionId),
    index('orders_store_archived_idx').on(t.storeId, t.archivedAt),
    index('orders_store_fulfillment_idx').on(t.storeId, t.fulfillmentStatus),
    index('orders_store_payment_idx').on(t.storeId, t.paymentStatus),
    index('orders_customer_idx').on(t.customerId),
    index('orders_payment_ref_idx').on(t.paymentRef),
    index('orders_store_assigned_idx').on(t.storeId, t.assignedTo),
  ],
)

export const orderItems = pgTable(
  'order_items',
  {
    id: id(),
    orderId: ref('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: ref('product_id').references(() => products.id, { onDelete: 'set null' }),
    variantId: fk('variant_id').references(() => productVariants.id, { onDelete: 'set null' }),
    productType: varchar('product_type', { length: 10 }).$type<ProductType>().notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    variantName: varchar('variant_name', { length: 80 }),
    quantity: integer('quantity').notNull(),
    unitPrice: money('unit_price').notNull(),
    /** Prix d'achat unitaire au moment de la commande (le bénéfice d'hier ne change pas si le coût change). */
    unitCost: money('unit_cost'),
    /** main | bump | upsell | downsell : origine de la ligne dans le tunnel de vente. */
    role: varchar('role', { length: 10 }).$type<FunnelRole>().notNull().default('main'),
    /** Pack : contenu figé à la commande (livraison des fichiers, stock, coût). */
    bundle: jsonb('bundle').$type<{ productId: string; variantId: number | null; name: string; quantity: number }[] | null>(),
    /** Reserved while out of stock: nothing was taken from stock for this line (and nothing is given back). */
    backorder: boolean('backorder').notNull().default(false),
    total: money('total').notNull(),
  },
  (t) => [index('order_items_order_idx').on(t.orderId), index('order_items_product_idx').on(t.productId)],
)

/**
 * Event tickets: one row per unit sold, issued when the order is paid.
 * `code` is random (31^10 possibilities): it cannot be guessed, and it is what the door staff types or reads.
 */
export const tickets = pgTable(
  'tickets',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    orderId: ref('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    orderItemId: fk('order_item_id')
      .notNull()
      .references(() => orderItems.id, { onDelete: 'cascade' }),
    /** Position of the ticket in its order line (1..quantity): the same line never gets two sets of tickets. */
    seq: smallint('seq').notNull(),
    productId: ref('product_id').references(() => products.id, { onDelete: 'set null' }),
    variantId: fk('variant_id').references(() => productVariants.id, { onDelete: 'set null' }),
    /** Snapshot: ticket type and event name at purchase. */
    typeName: varchar('type_name', { length: 80 }),
    eventName: varchar('event_name', { length: 255 }).notNull(),
    holderName: varchar('holder_name', { length: 120 }),
    code: varchar('code', { length: 16 }).notNull().unique(),
    /** valid | used | cancelled */
    status: varchar('status', { length: 10 }).$type<'valid' | 'used' | 'cancelled'>().notNull().default('valid'),
    usedAt: ts('used_at'),
    usedBy: fk('used_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('tickets_item_seq_uq').on(t.orderItemId, t.seq), index('tickets_product_idx').on(t.productId, t.status), index('tickets_order_idx').on(t.orderId)],
)
export type Ticket = typeof tickets.$inferSelect

/** Événements webhook Payment Orchestrator déjà traités (un même événement peut arriver plusieurs fois). */
export const poWebhookEvents = pgTable('po_webhook_events', {
  eventId: varchar('event_id', { length: 80 }).primaryKey(),
  type: varchar('type', { length: 40 }),
  receivedAt: createdAt(),
})

/** Dépenses de la boutique (publicité, emballage, salaires, outils…) déduites du bénéfice réel. */
export const storeExpenses = pgTable(
  'store_expenses',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    /** Jour de la dépense (date locale de la boutique). */
    spentOn: date('spent_on', { mode: 'string' }).notNull(),
    category: varchar('category', { length: 20 }).$type<ExpenseCategory>().notNull(),
    amount: money('amount').notNull(),
    label: varchar('label', { length: 160 }),
    /** Dépense liée à un produit (ex. pub d'une campagne produit) : bénéfice par produit. */
    productId: ref('product_id').references(() => products.id, { onDelete: 'set null' }),
    createdBy: fk('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [index('store_expenses_store_day_idx').on(t.storeId, t.spentOn)],
)

/** Historique d'une commande (statuts, appels, notes), affiché en timeline. */
export const orderEvents = pgTable(
  'order_events',
  {
    id: id(),
    orderId: ref('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    type: varchar('type', { length: 30 }).notNull(),
    message: text('message'),
    data: jsonb('data').$type<Record<string, unknown>>(),
    userId: fk('user_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [index('order_events_order_idx').on(t.orderId)],
)

export const paymentTransactions = pgTable(
  'payment_transactions',
  {
    id: id(),
    orderId: ref('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 20 }).notNull(),
    providerRef: varchar('provider_ref', { length: 255 }),
    country: varchar('country', { length: 2 }),
    network: varchar('network', { length: 30 }),
    phone: varchar('phone', { length: 30 }),
    status: varchar('status', { length: 15 }).$type<PaymentTxStatus>().notNull(),
    /** Order total and currency when the payment started. */
    amount: money('amount').notNull(),
    currency: varchar('currency', { length: 5 }).notNull(),
    /** What the provider was asked to charge, when it differs from the order (provider without the order currency). */
    chargeAmount: money('charge_amount'),
    chargeCurrency: varchar('charge_currency', { length: 5 }),
    /** Multiplier from the order currency to the charge currency, frozen when the payment started. */
    fxRate: numeric('fx_rate', { precision: 20, scale: 10, mode: 'number' }),
    providerResponse: jsonb('provider_response'),
    webhookPayload: jsonb('webhook_payload'),
    errorMessage: varchar('error_message', { length: 500 }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('payment_tx_order_idx').on(t.orderId), uniqueIndex('payment_tx_provider_ref_uq').on(t.provider, t.providerRef)],
)

export type PaymentTxStatus = 'processing' | 'otp_required' | 'redirect' | 'paid' | 'failed' | 'refunded' | 'disputed'

/**
 * Inbox of payment provider webhooks. The webhook route only stores the event and answers at once; a worker
 * job processes it. A provider that sends the same event twice (same body) is processed once, unless the first
 * processing ended still pending (then it is checked again).
 */
export const paymentWebhookEvents = pgTable(
  'payment_webhook_events',
  {
    id: id(),
    accountId: fk('account_id')
      .notNull()
      .references(() => paymentAccounts.id, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 20 }).notNull(),
    /** sha256 of the raw body: identical deliveries share it. */
    dedupeKey: varchar('dedupe_key', { length: 64 }).notNull(),
    raw: text('raw').notNull(),
    headers: jsonb('headers').$type<Record<string, string>>().notNull(),
    status: varchar('status', { length: 12 }).$type<WebhookEventStatus>().notNull().default('received'),
    /** What the event is about, once read: payment, refund or dispute. */
    kind: varchar('kind', { length: 10 }).$type<'payment' | 'refund' | 'dispute'>(),
    attempts: integer('attempts').notNull().default(0),
    /** What the processing found (order paid, no matching payment, bad signature...). */
    outcome: varchar('outcome', { length: 255 }),
    receivedAt: ts('received_at').notNull().defaultNow(),
    /** Last processing attempt. */
    processedAt: ts('processed_at'),
  },
  (t) => [uniqueIndex('payment_webhook_events_dedupe_uq').on(t.accountId, t.dedupeKey), index('payment_webhook_events_status_idx').on(t.status, t.receivedAt)],
)
/** received: to process; processing: claimed by a worker; pending: payment not final yet, checked again later. */
export type WebhookEventStatus = 'received' | 'processing' | 'pending' | 'processed' | 'ignored' | 'failed'

export const downloads = pgTable(
  'downloads',
  {
    id: id(),
    orderId: ref('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: ref('product_id').references(() => products.id, { onDelete: 'set null' }),
    ipHash: varchar('ip_hash', { length: 64 }),
    createdAt: createdAt(),
  },
  (t) => [index('downloads_order_idx').on(t.orderId)],
)

// ─── Marketing ───────────────────────────────────────────────────────────────

/** Paniers abandonnés : la personne a laissé ses coordonnées sans finaliser. */
export const leads = pgTable(
  'leads',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    productId: ref('product_id').references(() => products.id, { onDelete: 'cascade' }),
    email: varchar('email', { length: 255 }),
    phone: varchar('phone', { length: 30 }),
    name: varchar('name', { length: 120 }),
    /** Pays de la visite (adresse IP) : langue des relances quand il n'y a pas de numéro. */
    country: varchar('country', { length: 2 }),
    source: varchar('source', { length: 20 }).notNull().default('checkout'),
    reminderCount: smallint('reminder_count').notNull().default(0),
    lastRemindedAt: ts('last_reminded_at'),
    nextReminderAt: ts('next_reminder_at'),
    convertedAt: ts('converted_at'),
    convertedOrderId: ref('converted_order_id').references(() => orders.id, { onDelete: 'set null' }),
    /** Vendeur(s) prévenu(s) du panier abandonné. */
    sellerNotifiedAt: ts('seller_notified_at'),
    /** Ignoré par le vendeur (« Ne plus relancer ») : plus aucune relance, visible dans l'onglet Ignorés. */
    ignoredAt: ts('ignored_at'),
    reminderHistory: jsonb('reminder_history').$type<{ step: number; channel: string; at: string; promoCode?: string }[]>().notNull().default([]),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('leads_store_created_idx').on(t.storeId, t.createdAt),
    index('leads_due_idx').on(t.nextReminderAt).where(sql`${t.convertedAt} is null`),
    uniqueIndex('leads_store_product_email_uq').on(t.storeId, t.productId, t.email),
  ],
)

/**
 * Raw visit events. Partitioned by month on created_at (migration 0047, partitions managed by
 * services/traffic-partitions.ts): queries on a period only read the months concerned, and an old month
 * is dropped at once instead of deleted row by row. Hence the primary key (id, created_at).
 * Closed days are summarized in traffic_daily* (kept forever).
 */
export const pageEvents = pgTable(
  'page_events',
  {
    id: bigserial('id', { mode: 'number' }).notNull(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    productId: ref('product_id').references(() => products.id, { onDelete: 'set null' }),
    eventType: varchar('event_type', { length: 30 }).notNull(),
    sessionId: varchar('session_id', { length: 64 }).notNull(),
    /** Visiteur persistant (localStorage) : un même visiteur revenu demain ou dans un autre onglet compte une fois. */
    visitorId: varchar('visitor_id', { length: 64 }),
    ipHash: varchar('ip_hash', { length: 64 }),
    referrer: varchar('referrer', { length: 2048 }),
    utmSource: varchar('utm_source', { length: 255 }),
    utmMedium: varchar('utm_medium', { length: 255 }),
    utmCampaign: varchar('utm_campaign', { length: 255 }),
    deviceType: varchar('device_type', { length: 20 }),
    country: varchar('country', { length: 2 }),
    /** Position approximative du visiteur (ville, fournie par Cloudflare, arrondie à ~1 km) : vue en direct sur le globe. */
    city: varchar('city', { length: 120 }),
    region: varchar('region', { length: 120 }),
    latitude: real('latitude'),
    longitude: real('longitude'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ name: 'page_events_pkey', columns: [t.id, t.createdAt] }),
    index('page_events_store_created_idx').on(t.storeId, t.createdAt),
    index('page_events_store_type_idx').on(t.storeId, t.eventType, t.createdAt),
    // Parcours d'un acheteur : toutes ses visites (attribution premier / dernier clic).
    index('page_events_store_visitor_idx').on(t.storeId, t.visitorId),
    index('page_events_store_session_idx').on(t.storeId, t.sessionId),
  ],
)

/**
 * Visit summary of one closed day (store timezone), exact, kept forever. productId '' = the whole store.
 * Written by services/traffic-rollup.ts, never by requests.
 */
export const trafficDaily = pgTable(
  'traffic_daily',
  {
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    day: date('day', { mode: 'string' }).notNull(),
    productId: varchar('product_id', { length: 40 }).notNull().default(''),
    visitors: integer('visitors').notNull().default(0),
    newVisitors: integer('new_visitors').notNull().default(0),
    sessions: integer('sessions').notNull().default(0),
    views: integer('views').notNull().default(0),
    /** Sessions that scrolled, clicked or started the form (same definitions as the traffic page). */
    engaged: integer('engaged').notNull().default(0),
    scrolled: integer('scrolled').notNull().default(0),
    clicked: integer('clicked').notNull().default(0),
    started: integer('started').notNull().default(0),
    checkouts: integer('checkouts').notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.storeId, t.day, t.productId] })],
)

/** Same day, broken down by one dimension (channel, device, country, campaign, referrer, hour) for the whole store. */
export const trafficDailyDims = pgTable(
  'traffic_daily_dims',
  {
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    day: date('day', { mode: 'string' }).notNull(),
    dim: varchar('dim', { length: 12 }).notNull(),
    key: varchar('key', { length: 255 }).notNull(),
    visitors: integer('visitors').notNull().default(0),
    sessions: integer('sessions').notNull().default(0),
    paidVisitors: integer('paid_visitors').notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.storeId, t.day, t.dim, t.key] })],
)

/** Exact unique visitors of a closed month (unique visitors cannot be added up day by day). */
export const trafficMonthly = pgTable(
  'traffic_monthly',
  {
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    month: date('month', { mode: 'string' }).notNull(),
    productId: varchar('product_id', { length: 40 }).notNull().default(''),
    visitors: integer('visitors').notNull().default(0),
    sessions: integer('sessions').notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.storeId, t.month, t.productId] })],
)

/**
 * Server sends to Meta's Conversions API, one row per send (response or error, never the token).
 * Was a 20-entry array inside checkout_settings, rewritten on every send. Kept 30 days (nightly purge).
 */
export const capiEvents = pgTable(
  'capi_events',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    at: ts('at').notNull().defaultNow(),
    event: varchar('event', { length: 40 }).notNull(),
    /** Order number, or « test ». */
    ref: varchar('ref', { length: 60 }),
    ok: boolean('ok').notNull(),
    status: integer('status'),
    eventsReceived: integer('events_received'),
    fbtraceId: varchar('fbtrace_id', { length: 100 }),
    error: text('error'),
    test: boolean('test').notNull().default(false),
  },
  (t) => [index('capi_events_store_at_idx').on(t.storeId, t.at)],
)

export type User = typeof users.$inferSelect
export type Store = typeof stores.$inferSelect
export type Product = typeof products.$inferSelect
export type ProductVariant = typeof productVariants.$inferSelect
export type Order = typeof orders.$inferSelect
export type OrderItem = typeof orderItems.$inferSelect
export type DeliveryZone = typeof deliveryZones.$inferSelect
export type PromoCode = typeof promoCodes.$inferSelect
export type Customer = typeof customers.$inferSelect
export type PaymentAccount = typeof paymentAccounts.$inferSelect

// ─── Plateforme : réglages, abonnements ──────────────────────────────────────

/** Réglages globaux de la plateforme (clé → valeur JSON), modifiés par le super admin. */
export const platformSettings = pgTable('platform_settings', {
  key: varchar('key', { length: 60 }).primaryKey(),
  value: jsonb('value').$type<unknown>().notNull(),
  updatedAt: updatedAt(),
})

/** Abonnement d'un compte (un par compte, couvre toutes ses boutiques). */
export const subscriptions = pgTable('subscriptions', {
  userId: fk('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  plan: varchar('plan', { length: 20 }).$type<PlanId>().notNull(),
  /** Fin de la période payée ou offerte. Après cette date, le compte repasse à l'offre gratuite (ou expirée). */
  currentPeriodEnd: ts('current_period_end').notNull(),
  /** offered (offert par la plateforme) | paid */
  source: varchar('source', { length: 10 }).notNull().default('paid'),
  note: varchar('note', { length: 300 }),
  /** Monthly card renewal: provider (whop) and its membership id (mem_...). null: nothing is charged automatically. */
  renewalProvider: varchar('renewal_provider', { length: 20 }),
  renewalRef: varchar('renewal_ref', { length: 64 }),
  /** The seller stopped the renewal: the plan runs until currentPeriodEnd, then stops. */
  renewalCanceled: boolean('renewal_canceled').notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

/** Paiements d'abonnement (Mobile Money via FedaPay, FeexPay ou pawaPay, sur le compte de la plateforme). */
export const billingPayments = pgTable(
  'billing_payments',
  {
    id: id(),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    plan: varchar('plan', { length: 20 }).$type<PlanId>().notNull(),
    months: smallint('months').notNull(),
    /** Major units in the payment currency (FCFA, or 16.99 for a card payment in USD). */
    amount: doublePrecision('amount').notNull(),
    currency: varchar('currency', { length: 5 }).notNull(),
    /** whop: subscription paid by card through Whop (platform account). */
    provider: varchar('provider', { length: 20 }).$type<PaymentProvider | 'whop'>().notNull(),
    providerRef: varchar('provider_ref', { length: 255 }),
    /** pending | paid | failed */
    status: varchar('status', { length: 10 }).notNull().default('pending'),
    phone: varchar('phone', { length: 30 }),
    /** Raison de l'échec (message du prestataire), visible dans le super admin. */
    error: varchar('error', { length: 300 }),
    paidAt: ts('paid_at'),
    /** Paiement manuel (hors prestataire) : moyen utilisé, ex. « Wave Sénégal (dépôt direct) ». */
    method: varchar('method', { length: 80 }),
    /** Raison ou commentaire interne du paiement manuel. */
    note: varchar('note', { length: 300 }),
    /** Capture du paiement (bucket privé). */
    proofKey: varchar('proof_key', { length: 255 }),
    /** Prix normal avant remise (facture). */
    listAmount: doublePrecision('list_amount'),
    /** Super admin qui a enregistré le paiement manuel. */
    recordedBy: fk('recorded_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [index('billing_payments_user_idx').on(t.userId, t.createdAt), index('billing_payments_ref_idx').on(t.providerRef)],
)

// ─── Contact et accompagnement des vendeurs ──────────────────────────────────

/** Messages envoyés depuis la page contact du site (lus dans le super admin). */
/** Pièce jointe d'un email (fichier privé dans le stockage). */
export type MailAttachment = { name: string; type: string; size: number; key: string }
export type MailReply = { at: string; body: string; by: string; dir?: 'in' | 'out'; html?: string | null; attachments?: MailAttachment[]; mid?: string | null; from?: string | null }

export const contactMessages = pgTable(
  'contact_messages',
  {
    id: id(),
    name: varchar('name', { length: 120 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 40 }),
    message: text('message').notNull(),
    /** Page d'où le message a été envoyé, et langue du site. */
    page: varchar('page', { length: 200 }),
    lang: varchar('lang', { length: 2 }),
    ip: varchar('ip', { length: 64 }),
    /** form (page contact) | email (reçu sur une boîte GentleMail, ex. contact@zurisell.store). */
    source: varchar('source', { length: 10 }).notNull().default('form'),
    /** Identifiant du message chez GentleMail : un email n'est enregistré qu'une fois. */
    externalId: varchar('external_id', { length: 80 }).unique(),
    /** new | done | spam (bot offers caught by the contact form check) */
    status: varchar('status', { length: 10 }).notNull().default('new'),
    handledAt: ts('handled_at'),
    /**
     * Suite de la conversation : réponses envoyées depuis le super admin (dir « out ») et réponses reçues du
     * correspondant (dir « in »). Anciennes réponses sans dir : envoyées.
     */
    replies: jsonb('replies').$type<MailReply[]>().notNull().default([]),
    /** Boîte de Zuri concernée (ex. contact@zurisell.store) : celle qui a reçu, ou qui a écrit en premier. */
    mailbox: varchar('mailbox', { length: 120 }),
    subject: varchar('subject', { length: 300 }),
    /** Version HTML de l'email reçu (affichée dans un cadre isolé, sans script). */
    html: text('html'),
    attachments: jsonb('attachments').$type<MailAttachment[]>().notNull().default([]),
    /** Dernière activité (message reçu ou envoyé) : tri de la boîte. */
    lastAt: timestamp('last_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: createdAt(),
  },
  (t) => [index('contact_messages_status_idx').on(t.status, t.createdAt), index('contact_messages_last_idx').on(t.lastAt)],
)

/** Emails d'accompagnement déjà envoyés à un vendeur (une fois par étape). */
export const onboardingEmails = pgTable(
  'onboarding_emails',
  {
    id: id(),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** no_store | no_product | no_order */
    kind: varchar('kind', { length: 20 }).notNull(),
    step: smallint('step').notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('onboarding_emails_uq').on(t.userId, t.kind, t.step)],
)

/**
 * Avis des vendeurs sur Zuri (note sur 10 et témoignage). Un par compte. Publiés sur le site seulement
 * avec l'accord du vendeur et après validation du super admin.
 */
export const sellerReviews = pgTable('seller_reviews', {
  id: id(),
  userId: fk('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  /** 0 à 10 ; null = question écartée sans répondre. */
  score: smallint('score'),
  comment: text('comment'),
  /** Accord pour publier le témoignage sur zurisell.store. */
  consent: boolean('consent').notNull().default(false),
  publishName: varchar('publish_name', { length: 80 }),
  /** Ex. « Boutique de perruques, Abidjan ». */
  publishRole: varchar('publish_role', { length: 120 }),
  storeUrl: varchar('store_url', { length: 300 }),
  /** pending (à valider) | approved (publié) | rejected | private (pas de publication) | dismissed */
  status: varchar('status', { length: 10 }).notNull().default('private'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

// ─── Annonces de la plateforme aux vendeurs ──────────────────────────────────

export interface AnnouncementAudience {
  /** Étape du vendeur : no_store, no_product, no_order, active. Vide = toutes. */
  stages?: ('no_store' | 'no_product' | 'no_order' | 'active')[]
  langs?: ('fr' | 'en')[]
  kinds?: ('physical' | 'digital')[]
  /** Codes pays ISO (pays du compte ou de sa boutique). */
  countries?: string[]
}

/** Annonce publiée par le super admin : bandeau dans le tableau de bord, notification en option. */
export const announcements = pgTable('announcements', {
  id: id(),
  title: varchar('title', { length: 120 }).notNull(),
  body: varchar('body', { length: 600 }).notNull(),
  ctaLabel: varchar('cta_label', { length: 40 }),
  /** Chemin du tableau de bord (/billing, /referrals…) ou adresse complète. */
  ctaUrl: varchar('cta_url', { length: 300 }),
  /** info | promo | warning */
  tone: varchar('tone', { length: 10 }).notNull().default('info'),
  audience: jsonb('audience').$type<AnnouncementAudience>().notNull().default({}),
  startsAt: ts('starts_at').notNull().defaultNow(),
  endsAt: ts('ends_at'),
  active: boolean('active').notNull().default(true),
  push: boolean('push').notNull().default(false),
  pushedAt: ts('pushed_at'),
  pushedCount: integer('pushed_count'),
  clicks: integer('clicks').notNull().default(0),
  createdAt: createdAt(),
})

/** Annonce fermée par un vendeur : elle ne lui est plus montrée. */
export const announcementDismissals = pgTable(
  'announcement_dismissals',
  {
    announcementId: fk('announcement_id')
      .notNull()
      .references(() => announcements.id, { onDelete: 'cascade' }),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.announcementId, t.userId] })],
)

// ─── Démarrage des vendeurs : ce qu'ils font et ce qui les bloque ───────────

/** Étapes du vendeur dans le tableau de bord (ouverture de la création de produit, erreur à l'enregistrement…). */
export const sellerEvents = pgTable(
  'seller_events',
  {
    id: id(),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    storeId: varchar('store_id', { length: 40 }),
    /** product_editor_open | product_import_open | product_save_error | product_created */
    type: varchar('type', { length: 40 }).notNull(),
    data: jsonb('data').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [index('seller_events_type_idx').on(t.type, t.createdAt), index('seller_events_user_idx').on(t.userId)],
)

/** Réponses à « Qu'est-ce qui vous bloque ? » (email en un clic ou tableau de bord). */
export const sellerFeedback = pgTable(
  'seller_feedback',
  {
    id: id(),
    userId: fk('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** blocker */
    kind: varchar('kind', { length: 20 }).notNull(),
    /** no_photos | what_to_sell | too_complex | just_looking | payment_delivery | other */
    answer: varchar('answer', { length: 30 }).notNull(),
    detail: varchar('detail', { length: 1000 }),
    /** email | dashboard */
    source: varchar('source', { length: 10 }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('seller_feedback_kind_idx').on(t.kind, t.createdAt), index('seller_feedback_user_idx').on(t.userId)],
)

/**
 * Portefeuille : registre des mouvements (jamais modifié, seulement complété).
 * sale + / commission - à la vente (disponibles après le délai), refund -, withdrawal - à la demande,
 * withdrawal_reversal + si le retrait est refusé ou échoue, adjustment +/- par le super admin.
 */
export const walletEntries = pgTable(
  'wallet_entries',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    type: varchar('type', { length: 24 }).$type<'sale' | 'commission' | 'refund' | 'withdrawal' | 'withdrawal_reversal' | 'adjustment'>().notNull(),
    amount: money('amount').notNull(),
    currency: varchar('currency', { length: 3 }).notNull(),
    orderId: ref('order_id').references(() => orders.id, { onDelete: 'set null' }),
    withdrawalId: fk('withdrawal_id'),
    note: varchar('note', { length: 255 }),
    /** Date à partir de laquelle le montant compte dans le solde disponible. */
    availableAt: ts('available_at').notNull().defaultNow(),
    createdAt: createdAt(),
  },
  (t) => [index('wallet_entries_store_idx').on(t.storeId, t.createdAt), uniqueIndex('wallet_entries_order_type_uq').on(t.orderId, t.type)],
)
export type WalletEntry = typeof walletEntries.$inferSelect

/** Demandes de retrait vers Mobile Money : en attente, validée, en cours d'envoi, payée, refusée ou échouée. */
export const withdrawals = pgTable(
  'withdrawals',
  {
    id: id(),
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    amount: money('amount').notNull(),
    currency: varchar('currency', { length: 3 }).notNull(),
    phone: varchar('phone', { length: 30 }).notNull(),
    network: varchar('network', { length: 40 }).notNull(),
    country: varchar('country', { length: 2 }).notNull(),
    holderName: varchar('holder_name', { length: 120 }),
    status: varchar('status', { length: 16 }).$type<'pending' | 'approved' | 'processing' | 'paid' | 'rejected' | 'failed' | 'cancelled'>().notNull().default('pending'),
    requestedBy: fk('requested_by').references(() => users.id, { onDelete: 'set null' }),
    reviewedBy: fk('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
    reviewedAt: ts('reviewed_at'),
    paidAt: ts('paid_at'),
    reference: varchar('reference', { length: 120 }),
    reason: varchar('reason', { length: 255 }),
    createdAt: createdAt(),
  },
  (t) => [index('withdrawals_store_idx').on(t.storeId, t.createdAt), index('withdrawals_status_idx').on(t.status, t.createdAt)],
)
export type Withdrawal = typeof withdrawals.$inferSelect

/**
 * One row per email Zuri tried to send: which provider carried it (Resend, GentleMail), whether it
 * went out, and when the first provider failed, which one took over. Read in Super admin > Emails.
 */
export const emailDeliveries = pgTable(
  'email_deliveries',
  {
    id: id(),
    toEmail: varchar('to_email', { length: 320 }).notNull(),
    subject: varchar('subject', { length: 300 }).notNull(),
    /** Sender address (info@, compte@…). */
    sender: varchar('sender', { length: 320 }).notNull(),
    /** resend | gentlemail | none (no provider configured: development) */
    provider: varchar('provider', { length: 20 }).notNull(),
    /** sent | failed */
    status: varchar('status', { length: 10 }).notNull(),
    /** Message id given by the provider. */
    providerId: varchar('provider_id', { length: 200 }),
    /** Why it failed (last provider tried), or why the first provider was skipped when another one took over. */
    error: varchar('error', { length: 300 }),
    /** Provider that failed first, when this one took over. */
    fallbackFrom: varchar('fallback_from', { length: 20 }),
    createdAt: createdAt(),
  },
  (t) => [index('email_deliveries_created_idx').on(t.createdAt), index('email_deliveries_to_idx').on(t.toEmail)],
)

/**
 * Google Sheets sync of a store's orders (one sheet per store). The Google refresh token is encrypted
 * (lib/crypto.ts) and only grants access to the files Zuri created or the seller picked (drive.file).
 */
export const sheetConnections = pgTable('sheet_connections', {
  storeId: ref('store_id')
    .primaryKey()
    .references(() => stores.id, { onDelete: 'cascade' }),
  googleEmail: varchar('google_email', { length: 255 }),
  refreshTokenEnc: text('refresh_token_enc').notNull(),
  spreadsheetId: varchar('spreadsheet_id', { length: 120 }),
  spreadsheetName: varchar('spreadsheet_name', { length: 300 }),
  tab: varchar('tab', { length: 100 }).notNull().default('Commandes Zuri'),
  settings: jsonb('settings').$type<import('@zuri/shared/sheets').SheetSettings>(),
  /** active | paused (access lost, the seller is told) */
  status: varchar('status', { length: 12 }).$type<'active' | 'paused' | 'setup'>().notNull().default('active'),
  pauseReason: text('pause_reason'),
  /** Orders changed after this time are written to the sheet at the next sync. */
  pushedAt: ts('pushed_at'),
  /** Drive modification time last read: the sheet is read again only when it changed. */
  sheetModifiedAt: varchar('sheet_modified_at', { length: 40 }),
  lastSyncAt: ts('last_sync_at'),
  /** Latest problems (row, message), shown in the dashboard. */
  lastErrors: jsonb('last_errors').$type<{ row: number | null; order: string | null; message: string; at: string }[]>(),
  createdBy: fk('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

/** Last values exchanged with the sheet for each order: a cell differing from it was changed in the sheet. */
export const sheetRows = pgTable(
  'sheet_rows',
  {
    storeId: ref('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    orderId: ref('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    values: jsonb('values').$type<Record<string, string>>().notNull(),
    /** Problem shown in the sync column of the row (unknown status, impossible change...). */
    error: text('error'),
    syncedAt: ts('synced_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.storeId, t.orderId] })],
)
