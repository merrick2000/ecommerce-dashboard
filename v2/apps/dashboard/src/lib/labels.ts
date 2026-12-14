import type { FulfillmentStatus, PaymentMethod, PaymentProvider, PaymentStatus, StoreRole } from '@zuri/shared'
import { getLang, lmap, t } from '@/lib/i18n'

export type Tone = 'neutral' | 'amber' | 'blue' | 'green' | 'red' | 'violet' | 'orange'

export const FULFILLMENT_LABEL: Record<FulfillmentStatus, string> = lmap({
  new: ['Nouvelle', 'New'],
  confirmed: ['Confirmée', 'Confirmed'],
  unreachable: ['Injoignable', 'Unreachable'],
  shipped: ['Expédiée', 'Shipped'],
  delivered: ['Livrée', 'Delivered'],
  returned: ['Retournée', 'Returned'],
  cancelled: ['Annulée', 'Cancelled'],
})

export const FULFILLMENT_TONE: Record<FulfillmentStatus, Tone> = {
  new: 'amber',
  confirmed: 'blue',
  unreachable: 'orange',
  shipped: 'violet',
  delivered: 'green',
  returned: 'red',
  cancelled: 'neutral',
}

/** Libellé du bouton d'action qui mène à ce statut. */
export const TRANSITION_ACTION: Record<FulfillmentStatus, string> = lmap({
  new: ['Remettre en attente', 'Move back to new'],
  confirmed: ['Confirmer', 'Confirm'],
  unreachable: ['Injoignable', 'Unreachable'],
  shipped: ['Expédier', 'Ship'],
  delivered: ['Livrée', 'Delivered'],
  returned: ['Retour', 'Returned'],
  cancelled: ['Annuler', 'Cancel'],
})

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = lmap({
  pending: ['En attente', 'Pending'],
  paid: ['Payée', 'Paid'],
  failed: ['Échouée', 'Failed'],
  refunded: ['Remboursée', 'Refunded'],
})

export const PAYMENT_STATUS_TONE: Record<PaymentStatus, Tone> = {
  pending: 'neutral',
  paid: 'green',
  failed: 'red',
  refunded: 'violet',
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = lmap({
  cod: ['Paiement à la livraison', 'Cash on delivery'],
  mobile_money: ['Mobile money', 'Mobile money'],
  external: ['Lien externe', 'External link'],
  manual: ['Paiement manuel', 'Manual payment'],
})

/** How an order is paid, as the seller reads it: an online order paid by card says so (the method is set at ordering). */
export const paymentMethodLabel = (o: { paymentMethod: PaymentMethod; paymentProvider?: string | null }) => (o.paymentMethod === 'mobile_money' && (o.paymentProvider === 'stripe' || o.paymentProvider === 'whop' || o.paymentProvider === 'whop_platform') ? t('Carte bancaire', 'Bank card') : o.paymentMethod === 'mobile_money' && o.paymentProvider === 'paypal' ? 'PayPal' : PAYMENT_METHOD_LABEL[o.paymentMethod])

export const PROVIDER_LABEL: Record<PaymentProvider, string> = {
  orchestrator: 'Payment Orchestrator',
  feexpay: 'FeexPay',
  fedapay: 'FedaPay',
  paydunya: 'PayDunya',
  pawapay: 'pawaPay',
  chariow: 'Chariow',
  maketou: 'Maketou',
  stripe: 'Stripe',
  paypal: 'PayPal',
  whop: 'Whop',
  whop_platform: 'Carte via Zuri (Whop)',
}

export const FIELD_LABEL: Record<string, string> = lmap({
  secretKey: ['Clé secrète (sk_…)', 'Secret key (sk_…)'],
  apiKey: ['Clé API', 'API key'],
  shopId: ['ID boutique', 'Shop ID'],
  webhookSecret: ['Secret webhook', 'Webhook secret'],
  masterKey: ['Master key', 'Master key'],
  publicKey: ['Clé publique', 'Public key'],
  privateKey: ['Clé privée', 'Private key'],
  token: ['Token', 'Token'],
  clientId: ['Client ID', 'Client ID'],
  clientSecret: ['Secret', 'Secret'],
  companyId: ['Identifiant entreprise (biz_…)', 'Company ID (biz_…)'],
})

/** Libellés des rôles (mêmes clés que ROLE_LABELS de @zuri/shared, mais bilingues). */
export const ROLE_LABEL: Record<StoreRole, string> = lmap({
  owner: ['Propriétaire', 'Owner'],
  admin: ['Administrateur', 'Admin'],
  store_manager: ['Gestionnaire boutique', 'Store manager'],
  order_manager: ['Gestionnaire commandes', 'Order manager'],
  closer: ['Closer', 'Closer'],
  door: ['Contrôleur d’entrée', 'Door staff'],
})

/** Description des rôles (mêmes clés que ROLE_DESCRIPTIONS de @zuri/shared, mais bilingues). */
export const ROLE_DESCRIPTION: Record<StoreRole, string> = lmap({
  owner: ['Accès total, y compris les moyens de paiement et l’équipe.', 'Full access, including payment methods and the team.'],
  admin: ['Tout gérer sauf les moyens de paiement et les intégrations.', 'Manage everything except payment methods and integrations.'],
  store_manager: ['Produits, promos, zones de livraison. Voit les commandes.', 'Products, promos, delivery zones. Can see orders.'],
  order_manager: ['Toutes les commandes : appels, statuts, livraisons, attribution aux closers.', 'All orders: calls, statuses, deliveries, assigning to closers.'],
  closer: ['Appelle et confirme les commandes des produits auxquels il a accès.', 'Calls and confirms orders for the products they can access.'],
  door: ['Scanne les billets à l’entrée, rien d’autre. Ne voit ni les ventes ni les clients.', 'Scans tickets at the entrance, nothing else. Sees neither sales nor customers.'],
})

/** Nom anglais d'un pays (Intl), mémorisé ; repli sur le nom français. */
let regionNames: Intl.DisplayNames | null | undefined
/** Noms anglais plus courants que ceux d'Intl. */
const EN_COUNTRY: Record<string, string> = { CG: 'Congo', CD: 'DR Congo', HK: 'Hong Kong', BA: 'Bosnia and Herzegovina', TT: 'Trinidad and Tobago' }
const englishCountry = (code: string): string | undefined => {
  if (EN_COUNTRY[code]) return EN_COUNTRY[code]
  if (regionNames === undefined)
    try {
      regionNames = new Intl.DisplayNames(['en'], { type: 'region' })
    } catch {
      regionNames = null
    }
  return regionNames?.of(code)
}

/** Pays dont le nom se lit dans la langue courante (getter : relu à chaque affichage). */
const country = (code: string, fr: string): { code: string; name: string } => ({
  code,
  get name() {
    return getLang() === 'en' ? (englishCountry(code) ?? fr) : fr
  },
})

export const COUNTRIES: { code: string; name: string }[] = [
  country('BJ', 'Bénin'),
  country('CI', 'Côte d’Ivoire'),
  country('SN', 'Sénégal'),
  country('TG', 'Togo'),
  country('BF', 'Burkina Faso'),
  country('ML', 'Mali'),
  country('NE', 'Niger'),
  country('GN', 'Guinée'),
  country('CM', 'Cameroun'),
  country('GA', 'Gabon'),
  country('CG', 'Congo'),
  country('CD', 'RD Congo'),
  country('TD', 'Tchad'),
  country('CF', 'Centrafrique'),
  country('MA', 'Maroc'),
  country('NG', 'Nigeria'),
  country('GH', 'Ghana'),
  country('KE', 'Kenya'),
  country('TZ', 'Tanzanie'),
  country('UG', 'Ouganda'),
  country('RW', 'Rwanda'),
  country('ZM', 'Zambie'),
  country('MW', 'Malawi'),
  country('MZ', 'Mozambique'),
  country('ET', 'Éthiopie'),
  country('SL', 'Sierra Leone'),
  country('LS', 'Lesotho'),
  country('FR', 'France'),
  country('BE', 'Belgique'),
  country('CA', 'Canada'),
  country('AE', 'Émirats arabes unis'),
  country('SA', 'Arabie saoudite'),
  country('KW', 'Koweït'),
  country('QA', 'Qatar'),
  country('OM', 'Oman'),
  country('BH', 'Bahreïn'),
  country('JO', 'Jordanie'),
  country('RO', 'Roumanie'),
  country('PL', 'Pologne'),
  country('CZ', 'Tchéquie'),
  country('HU', 'Hongrie'),
  country('BG', 'Bulgarie'),
  country('GR', 'Grèce'),
  country('HR', 'Croatie'),
  country('RS', 'Serbie'),
  country('PT', 'Portugal'),
  country('MX', 'Mexique'),
  country('CO', 'Colombie'),
  country('CL', 'Chili'),
  country('PE', 'Pérou'),
  country('EC', 'Équateur'),
  country('GT', 'Guatemala'),
  country('PH', 'Philippines'),
  country('ID', 'Indonésie'),
  country('MY', 'Malaisie'),
  country('VN', 'Vietnam'),
  country('TH', 'Thaïlande'),
  country('IN', 'Inde'),
  country('PK', 'Pakistan'),
  country('BD', 'Bangladesh'),
  country('US', 'États-Unis'),
  country('GB', 'Royaume-Uni'),
  country('CH', 'Suisse'),
  country('IT', 'Italie'),
  country('ES', 'Espagne'),
  country('DE', 'Allemagne'),
  country('NL', 'Pays-Bas'),
  country('AT', 'Autriche'),
  country('IE', 'Irlande'),
  country('LU', 'Luxembourg'),
  country('DK', 'Danemark'),
  country('SE', 'Suède'),
  country('NO', 'Norvège'),
  country('FI', 'Finlande'),
  country('IS', 'Islande'),
  country('SK', 'Slovaquie'),
  country('SI', 'Slovénie'),
  country('LT', 'Lituanie'),
  country('LV', 'Lettonie'),
  country('EE', 'Estonie'),
  country('CY', 'Chypre'),
  country('MT', 'Malte'),
  country('AL', 'Albanie'),
  country('MK', 'Macédoine du Nord'),
  country('BA', 'Bosnie-Herzégovine'),
  country('ME', 'Monténégro'),
  country('MD', 'Moldavie'),
  country('TR', 'Turquie'),
  country('GE', 'Géorgie'),
  country('AM', 'Arménie'),
  country('AZ', 'Azerbaïdjan'),
  country('KZ', 'Kazakhstan'),
  country('UZ', 'Ouzbékistan'),
  country('IL', 'Israël'),
  country('LB', 'Liban'),
  country('IQ', 'Irak'),
  country('BR', 'Brésil'),
  country('AR', 'Argentine'),
  country('UY', 'Uruguay'),
  country('PY', 'Paraguay'),
  country('BO', 'Bolivie'),
  country('DO', 'République dominicaine'),
  country('CR', 'Costa Rica'),
  country('PA', 'Panama'),
  country('HN', 'Honduras'),
  country('SV', 'Salvador'),
  country('NI', 'Nicaragua'),
  country('JM', 'Jamaïque'),
  country('TT', 'Trinité-et-Tobago'),
  country('HT', 'Haïti'),
  country('JP', 'Japon'),
  country('KR', 'Corée du Sud'),
  country('TW', 'Taïwan'),
  country('SG', 'Singapour'),
  country('HK', 'Hong Kong'),
  country('AU', 'Australie'),
  country('NZ', 'Nouvelle-Zélande'),
  country('NP', 'Népal'),
  country('LK', 'Sri Lanka'),
  country('KH', 'Cambodge'),
  country('LA', 'Laos'),
  country('MN', 'Mongolie'),
]

export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code

export const CURRENCY_NAME: Record<string, string> = lmap({
  XOF: ['Franc CFA (UEMOA)', 'CFA franc (WAEMU)'],
  XAF: ['Franc CFA (CEMAC)', 'CFA franc (CEMAC)'],
  GNF: ['Franc guinéen', 'Guinean franc'],
  CDF: ['Franc congolais', 'Congolese franc'],
  NGN: ['Naira', 'Naira'],
  GHS: ['Cedi', 'Cedi'],
  KES: ['Shilling kényan', 'Kenyan shilling'],
  MAD: ['Dirham', 'Dirham'],
  EUR: ['Euro', 'Euro'],
  USD: ['Dollar US', 'US dollar'],
  CAD: ['Dollar canadien', 'Canadian dollar'],
  TZS: ['Shilling tanzanien', 'Tanzanian shilling'],
  UGX: ['Shilling ougandais', 'Ugandan shilling'],
  RWF: ['Franc rwandais', 'Rwandan franc'],
  ZMW: ['Kwacha zambien', 'Zambian kwacha'],
  MWK: ['Kwacha malawite', 'Malawian kwacha'],
  ETB: ['Birr éthiopien', 'Ethiopian birr'],
  SLE: ['Leone', 'Leone'],
  MZN: ['Metical', 'Metical'],
  LSL: ['Loti', 'Loti'],
  AED: ['Dirham des Émirats', 'UAE dirham'],
  SAR: ['Riyal saoudien', 'Saudi riyal'],
  KWD: ['Dinar koweïtien', 'Kuwaiti dinar'],
  QAR: ['Riyal qatari', 'Qatari riyal'],
  OMR: ['Rial omanais', 'Omani rial'],
  BHD: ['Dinar bahreïni', 'Bahraini dinar'],
  JOD: ['Dinar jordanien', 'Jordanian dinar'],
  RON: ['Leu roumain', 'Romanian leu'],
  PLN: ['Złoty polonais', 'Polish złoty'],
  CZK: ['Couronne tchèque', 'Czech koruna'],
  HUF: ['Forint hongrois', 'Hungarian forint'],
  RSD: ['Dinar serbe', 'Serbian dinar'],
  MXN: ['Peso mexicain', 'Mexican peso'],
  COP: ['Peso colombien', 'Colombian peso'],
  CLP: ['Peso chilien', 'Chilean peso'],
  PEN: ['Sol péruvien', 'Peruvian sol'],
  GTQ: ['Quetzal guatémaltèque', 'Guatemalan quetzal'],
  PHP: ['Peso philippin', 'Philippine peso'],
  IDR: ['Roupie indonésienne', 'Indonesian rupiah'],
  MYR: ['Ringgit malaisien', 'Malaysian ringgit'],
  VND: ['Dong vietnamien', 'Vietnamese dong'],
  THB: ['Baht thaïlandais', 'Thai baht'],
  INR: ['Roupie indienne', 'Indian rupee'],
  PKR: ['Roupie pakistanaise', 'Pakistani rupee'],
  BDT: ['Taka bangladais', 'Bangladeshi taka'],
  GBP: ['Livre sterling', 'Pound sterling'],
  CHF: ['Franc suisse', 'Swiss franc'],
  SEK: ['Couronne suédoise', 'Swedish krona'],
  NOK: ['Couronne norvégienne', 'Norwegian krone'],
  DKK: ['Couronne danoise', 'Danish krone'],
  ISK: ['Couronne islandaise', 'Icelandic króna'],
  ALL: ['Lek albanais', 'Albanian lek'],
  MKD: ['Denar macédonien', 'Macedonian denar'],
  BAM: ['Mark convertible', 'Convertible mark'],
  MDL: ['Leu moldave', 'Moldovan leu'],
  TRY: ['Livre turque', 'Turkish lira'],
  GEL: ['Lari géorgien', 'Georgian lari'],
  AMD: ['Dram arménien', 'Armenian dram'],
  AZN: ['Manat azerbaïdjanais', 'Azerbaijani manat'],
  KZT: ['Tenge kazakh', 'Kazakh tenge'],
  UZS: ['Sum ouzbek', 'Uzbek som'],
  ILS: ['Shekel israélien', 'Israeli shekel'],
  IQD: ['Dinar irakien', 'Iraqi dinar'],
  LBP: ['Livre libanaise', 'Lebanese pound'],
  BRL: ['Réal brésilien', 'Brazilian real'],
  ARS: ['Peso argentin', 'Argentine peso'],
  UYU: ['Peso uruguayen', 'Uruguayan peso'],
  PYG: ['Guarani paraguayen', 'Paraguayan guaraní'],
  BOB: ['Boliviano', 'Boliviano'],
  DOP: ['Peso dominicain', 'Dominican peso'],
  CRC: ['Colón costaricien', 'Costa Rican colón'],
  HNL: ['Lempira hondurien', 'Honduran lempira'],
  NIO: ['Córdoba nicaraguayen', 'Nicaraguan córdoba'],
  JMD: ['Dollar jamaïcain', 'Jamaican dollar'],
  TTD: ['Dollar de Trinité-et-Tobago', 'Trinidad and Tobago dollar'],
  HTG: ['Gourde haïtienne', 'Haitian gourde'],
  JPY: ['Yen japonais', 'Japanese yen'],
  KRW: ['Won sud-coréen', 'South Korean won'],
  TWD: ['Dollar de Taïwan', 'Taiwan dollar'],
  SGD: ['Dollar de Singapour', 'Singapore dollar'],
  HKD: ['Dollar de Hong Kong', 'Hong Kong dollar'],
  AUD: ['Dollar australien', 'Australian dollar'],
  NZD: ['Dollar néo-zélandais', 'New Zealand dollar'],
  NPR: ['Roupie népalaise', 'Nepalese rupee'],
  LKR: ['Roupie srilankaise', 'Sri Lankan rupee'],
  KHR: ['Riel cambodgien', 'Cambodian riel'],
  LAK: ['Kip laotien', 'Lao kip'],
  MNT: ['Tugrik mongol', 'Mongolian tugrik'],
})

export const PAGE_BLOCK_LABEL: Record<string, string> = lmap({
  hero_image: ['Image principale', 'Main image'],
  product_name: ['Nom du produit', 'Product name'],
  price_cta: ['Prix et bouton', 'Price and button'],
  video: ['Vidéo', 'Video'],
  custom_text: ['Texte personnalisé', 'Custom text'],
  description: ['Description', 'Description'],
  features: ['Points forts', 'Highlights'],
  trust_badges: ['Badges de confiance', 'Trust badges'],
  guarantee: ['Garantie', 'Guarantee'],
  testimonials: ['Témoignages', 'Testimonials'],
  faq: ['FAQ', 'FAQ'],
})

export const CTA_STYLE_LABEL: Record<string, string> = lmap({
  default: ['Standard', 'Standard'],
  shake: ['Secousse', 'Shake'],
  pulse: ['Pulsation', 'Pulse'],
  glow: ['Lueur', 'Glow'],
  bounce: ['Rebond', 'Bounce'],
  gradient: ['Dégradé', 'Gradient'],
  large: ['Grand', 'Large'],
})

export const TEMPLATE_LABEL: Record<string, string> = lmap({
  classic: ['Classique', 'Classic'],
  dark_premium: ['Sombre premium', 'Dark premium'],
  minimalist_card: ['Carte minimaliste', 'Minimalist card'],
})
