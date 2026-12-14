import type { TicketDesign } from '@zuri/shared/ticket'
/**
 * Formes des réponses de l'API publique (/api/v1) telles que renvoyées par
 * apps/api/src/routes/public.ts et routes/payments.ts, c'est le code qui fait foi.
 */
import type { CheckoutSettings, MarketingPopup, OrderForm, Currency, FulfillmentStatus, PaymentMethod, PaymentStatus, ProductContent, ProductType, Promo, QuantityOffer, StoreSite } from '@zuri/shared'

export interface DisplayPrice {
  currency: string
  regular: number
  effective: number
  promoPercent: number | null
}

export interface PublicStore {
  /** active | paused (commandes fermées) */
  status?: 'active' | 'paused' | 'closed'
  pauseMessage?: string | null
  id: string
  name: string
  slug: string
  currency: Currency
  locale: string
  country: string
  supportPhone: string | null
  /** Pas encore exposé par l'API (voir rapport), gardé optionnel. */
  supportEmail?: string | null
  /** Adresse officielle de la boutique (domaine perso vérifié ou sous-domaine) : canonique et redirections. */
  canonicalHost?: string
  /** Mention « Boutique créée avec Zuri » : affichée ou non, et code de parrainage du propriétaire pour le lien. */
  branding?: { show: boolean; ref: string | null }
  /** Microsoft Clarity du vendeur (identifiant de projet), null si aucun. */
  clarity?: string | null
}

export interface Zone {
  id: number
  name: string
  country: string
  cities: string[]
  fee: number
  freeAbove: number | null
  codAllowed: boolean
  etaLabel: string | null
}

export interface Variant {
  id: number
  name: string
  sku?: string
  price: DisplayPrice | null
  inStock: boolean
  /** Event ticket type with limited seats: seats left. */
  left?: number
}

/** Offre du tunnel telle qu'exposée par l'API (prix fixé par le vendeur). */
export interface PublicOffer {
  id: string
  title: string
  text: string
  price: number
  regularPrice: number | null
  productName: string
  image: string | null
  acceptLabel: string | null
  declineLabel: string | null
}
export interface PublicFunnel {
  bump: PublicOffer | null
  upsells: (PublicOffer & { downsell: PublicOffer | null })[]
  thankYou: { buttonLabel: string; buttonUrl: string } | null
}

export type PaymentGateway = { kind: 'orchestrator'; widgetMode: 'auto' | 'modal' | 'redirect'; locale: 'fr' | 'en' | null; widgetUrl: string; test: boolean } | { kind: 'direct' }

/** Store-wide currency menu (site header). One currency only: no menu. */
export interface CurrencyMenu {
  list: string[]
  current: string
  auto: string
}

export interface CheckoutData {
  currencyMenu?: CurrencyMenu
  store: PublicStore
  /** Store site (beta) published with the menu on product pages: logo, theme, menus (no sections). */
  site?: (Pick<StoreSite, 'logo' | 'logoHeight' | 'theme' | 'nav' | 'system' | 'pages' | 'homePageId'> & { header?: StoreSite['header'] }) | null
  /** Aperçu depuis le tableau de bord : aucune commande, aucun suivi. */
  preview?: boolean
  product: {
    id: string
    type: ProductType
    name: string
    sku?: string
    updatedAt?: string
    isActive?: boolean
    description: string
    coverImage: string | null
    thumbnail: string | null
    price: DisplayPrice
    promo: Promo
    compareAtPrice: number | null
    offers: QuantityOffer[]
    content: ProductContent
    payment: { method: 'native' | 'integration' | 'cod' | 'manual'; externalUrl: string | null; platform: string | null }
    /** Manual payment: the store's methods (the form keeps the ones of the customer's phone country). */
    manualPayment?: { methods: { name: string; details: string; countries: string[] }[] } | null
    variantLabel: string | null
    variants: Variant[]
    inStock: boolean
    /** Out of stock but reservations are accepted: the order form stays (without the cart). */
    allowBackorder?: boolean
    /** Pack : produits inclus. */
    bundle: { productId: string; name: string; quantity: number; image: string | null; price: number }[] | null
    /** Event ticket: date already formatted in the store's time zone, places left (null = no limit). */
    event?: PublicEvent | null
  }
  /** Tunnel de vente (order bump, upsells, remerciement). */
  funnel: PublicFunnel | null
  /** Paiement en ligne : Payment Orchestrator (widget) ou direct (réseau par réseau). */
  paymentGateway?: PaymentGateway
  /** Ways to pay online (payment mention under the button). */
  payWith?: { mobileMoney: boolean; card: boolean }
  zones: Zone[]
  checkout: CheckoutSettings
  /** Popups marketing qui visent ce produit (codes promo déjà vérifiés par l'API). */
  marketingPopups?: PublicMarketingPopup[]
  orderForm: OrderForm
  tracking: { facebookPixelId: string | null; tiktokPixelId: string | null }
  onlinePaymentEnabled: boolean
  /** Devise des montants (choix du visiteur ou de son pays, si le produit s'y vend) et devises proposées. */
  currency?: { current: string; store: string; options: string[]; converted: boolean }
}

export type PublicMarketingPopup = Omit<MarketingPopup, 'scope' | 'productIds' | 'promoCode'> & {
  promo: { code: string; type: 'percentage' | 'fixed'; value: number; endsAt: string | null; minSubtotal: number | null } | null
}

export interface SiteTestimonial {
  name: string
  city: string | null
  rating: number
  text: string
  productId: string
  productName: string
}

/** One page of a store's products (shop and category pages of a store site). */
export interface ProductPage {
  items: CatalogData['products']
  total: number
  page: number
  pageSize: number
  pages: number
  categories: string[]
}

export interface CatalogData {
  currencyMenu?: CurrencyMenu
  store: PublicStore
  primaryColor: string
  cartEnabled?: boolean
  /** Buttons on the product list: add to cart only, buy only, or both. */
  catalogButtons?: 'cart' | 'buy' | 'both'
  /** Store site (beta): home page in sections. null: classic home page. */
  site?: { site: StoreSite; testimonials: SiteTestimonial[]; preview: boolean } | null
  products: { id: string; type: ProductType; name: string; category?: string | null; hasVariants?: boolean; inStock?: boolean; backorder?: boolean; paymentMethod?: 'cod' | 'native' | 'integration' | 'manual'; thumbnail: string | null; price: DisplayPrice }[]
}

export interface PublicEvent {
  startsAt: string
  endsAt: string | null
  when: string
  venue: string
  city: string | null
  address: string | null
  mapUrl: string | null
  info: string | null
  maxPerOrder: number
  salesStartAt?: string | null
  salesEndAt?: string | null
  namedTickets?: boolean
  showMap?: boolean
  calendarButton?: boolean
  theme?: 'dark' | 'light'
  sections?: { key: import('@zuri/shared').EventSection; visible: boolean }[]
  placesLeft: number | null
  past: boolean
  /** Date pieces in the store's time zone (event page). */
  parts?: { day: string; month: string; weekday: string; date: string; endDate: string | null; hours: string; startTime: string; endTime: string | null }
}

export interface PublicOrder {
  orderNumber: string
  primaryColor?: string
  /** Paiement sur une plateforme (Selar, Chariow…) pas encore confirmé : lien pour y retourner. */
  externalPayment?: { platform: string | null; url: string | null } | null
  /** WhatsApp à proposer : boutique, sinon produit. */
  whatsapp?: string | null
  /** Manual payment not received yet: how to pay, for the customer's country. */
  manualMethods?: { name: string; details: string }[] | null
  paymentGateway?: PaymentGateway
  store: PublicStore | null
  customerName: string
  items: { name: string; variantName: string | null; quantity: number; total: number; productType: ProductType }[]
  /** Event tickets (once paid): one code per ticket, and the events they are for. */
  tickets?: { code: string; typeName: string | null; eventName: string; holderName: string | null; status: 'valid' | 'used' | 'cancelled'; productId?: string | null; price?: number | null }[]
  events?: { productId: string; name: string; when: string; venue: string; city: string | null; address: string | null; mapUrl: string | null; info: string | null; image?: string | null; design?: Partial<TicketDesign> | null }[]
  subtotal: number
  discount: number
  shippingFee: number
  total: number
  currency: string
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  eventId: string | null
  pixelEvent?: 'Purchase' | 'Lead'
  canDownload: boolean
  /** Produit digital payé : page d'accès ouverte quelques minutes après le premier clic, email masqué. */
  access?: { minutes: number; openedAt: string | null; expiresAt: string | null; expired: boolean; email: string | null } | null
  createdAt: string
}

export interface CreatedOrder {
  order: { token: string; orderNumber: string; total: number; currency: string; paymentMethod: PaymentMethod; paymentStatus: PaymentStatus; eventId: string | null; pixelEvent?: 'Purchase' | 'Lead'; backorder?: boolean }
  promoError: string | null
}

export type PaymentResponse =
  | { status: 'processing'; message: string }
  | { status: 'redirect'; redirectUrl: string }
  | { status: 'otp_required'; ussdInstruction?: string }
  | { status: 'paid' }

export interface ApiErrorBody {
  error: string
  code?: string
  issues?: { path: string; message: string }[]
}

/** Catalogue normalisé d'une boutique (flux Google Merchant / Meta, format Shopify). */
export interface CatalogVariant {
  id: string
  sku: string
  title: string
  price: number
  salePrice: number | null
  availability: 'in_stock' | 'out_of_stock'
  inventory: number | null
}
export interface CatalogItem {
  id: string
  sku: string
  title: string
  description: string
  descriptionHtml: string
  path: string
  images: string[]
  type: ProductType
  category: string | null
  brand: string
  condition: 'new'
  currency: string
  price: number
  salePrice: number | null
  availability: 'in_stock' | 'out_of_stock'
  inventory: number | null
  weightGrams: number | null
  variantLabel: string | null
  variants: CatalogVariant[]
  shipping: { country: string; price: number }[]
  rating: { value: number; count: number } | null
  createdAt: string
  updatedAt: string
}
export interface StoreCatalog {
  store: PublicStore
  items: CatalogItem[]
  /** Pages of a published store site (beta). */
  site?: { paths: string[]; publishedAt: string | null }
}
