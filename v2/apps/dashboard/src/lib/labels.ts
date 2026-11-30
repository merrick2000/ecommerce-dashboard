import { ROLE_LABELS, type FulfillmentStatus, type PaymentMethod, type PaymentProvider, type PaymentStatus, type StoreRole } from '@zuri/shared'

export type Tone = 'neutral' | 'amber' | 'blue' | 'green' | 'red' | 'violet' | 'orange'

export const FULFILLMENT_LABEL: Record<FulfillmentStatus, string> = {
  new: 'Nouvelle',
  confirmed: 'Confirmée',
  unreachable: 'Injoignable',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  returned: 'Retournée',
  cancelled: 'Annulée',
}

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
export const TRANSITION_ACTION: Record<FulfillmentStatus, string> = {
  new: 'Remettre en attente',
  confirmed: 'Confirmer',
  unreachable: 'Injoignable',
  shipped: 'Expédier',
  delivered: 'Livrée',
  returned: 'Retour',
  cancelled: 'Annuler',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: 'En attente',
  paid: 'Payée',
  failed: 'Échouée',
  refunded: 'Remboursée',
}

export const PAYMENT_STATUS_TONE: Record<PaymentStatus, Tone> = {
  pending: 'neutral',
  paid: 'green',
  failed: 'red',
  refunded: 'violet',
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: 'Paiement à la livraison',
  mobile_money: 'Mobile money',
  external: 'Lien externe',
  manual: 'Manuel',
}

export const PROVIDER_LABEL: Record<PaymentProvider, string> = {
  orchestrator: 'Payment Orchestrator',
  feexpay: 'FeexPay',
  fedapay: 'FedaPay',
  paydunya: 'PayDunya',
  pawapay: 'pawaPay',
  chariow: 'Chariow',
  maketou: 'Maketou',
}

export const FIELD_LABEL: Record<string, string> = {
  secretKey: 'Clé secrète (sk_…)',
  apiKey: 'Clé API',
  shopId: 'ID boutique',
  webhookSecret: 'Secret webhook',
  masterKey: 'Master key',
  publicKey: 'Clé publique',
  privateKey: 'Clé privée',
  token: 'Token',
}

/** Libellés des rôles : source unique dans @zuri/shared. */
export const ROLE_LABEL: Record<StoreRole, string> = ROLE_LABELS

export const COUNTRIES: { code: string; name: string }[] = [
  { code: 'BJ', name: 'Bénin' },
  { code: 'CI', name: 'Côte d’Ivoire' },
  { code: 'SN', name: 'Sénégal' },
  { code: 'TG', name: 'Togo' },
  { code: 'BF', name: 'Burkina Faso' },
  { code: 'ML', name: 'Mali' },
  { code: 'NE', name: 'Niger' },
  { code: 'GN', name: 'Guinée' },
  { code: 'CM', name: 'Cameroun' },
  { code: 'GA', name: 'Gabon' },
  { code: 'CG', name: 'Congo' },
  { code: 'CD', name: 'RD Congo' },
  { code: 'TD', name: 'Tchad' },
  { code: 'CF', name: 'Centrafrique' },
  { code: 'MA', name: 'Maroc' },
  { code: 'NG', name: 'Nigeria' },
  { code: 'GH', name: 'Ghana' },
  { code: 'KE', name: 'Kenya' },
  { code: 'TZ', name: 'Tanzanie' },
  { code: 'UG', name: 'Ouganda' },
  { code: 'RW', name: 'Rwanda' },
  { code: 'ZM', name: 'Zambie' },
  { code: 'MW', name: 'Malawi' },
  { code: 'MZ', name: 'Mozambique' },
  { code: 'ET', name: 'Éthiopie' },
  { code: 'SL', name: 'Sierra Leone' },
  { code: 'LS', name: 'Lesotho' },
  { code: 'FR', name: 'France' },
  { code: 'BE', name: 'Belgique' },
  { code: 'CA', name: 'Canada' },
  { code: 'AE', name: 'Émirats arabes unis' },
  { code: 'SA', name: 'Arabie saoudite' },
  { code: 'KW', name: 'Koweït' },
  { code: 'QA', name: 'Qatar' },
  { code: 'OM', name: 'Oman' },
  { code: 'BH', name: 'Bahreïn' },
  { code: 'JO', name: 'Jordanie' },
  { code: 'RO', name: 'Roumanie' },
  { code: 'PL', name: 'Pologne' },
  { code: 'CZ', name: 'Tchéquie' },
  { code: 'HU', name: 'Hongrie' },
  { code: 'BG', name: 'Bulgarie' },
  { code: 'GR', name: 'Grèce' },
  { code: 'HR', name: 'Croatie' },
  { code: 'RS', name: 'Serbie' },
  { code: 'PT', name: 'Portugal' },
  { code: 'MX', name: 'Mexique' },
  { code: 'CO', name: 'Colombie' },
  { code: 'CL', name: 'Chili' },
  { code: 'PE', name: 'Pérou' },
  { code: 'EC', name: 'Équateur' },
  { code: 'GT', name: 'Guatemala' },
  { code: 'PH', name: 'Philippines' },
  { code: 'ID', name: 'Indonésie' },
  { code: 'MY', name: 'Malaisie' },
  { code: 'VN', name: 'Vietnam' },
  { code: 'TH', name: 'Thaïlande' },
  { code: 'IN', name: 'Inde' },
  { code: 'PK', name: 'Pakistan' },
  { code: 'BD', name: 'Bangladesh' },
]

export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code

export const CURRENCY_NAME: Record<string, string> = {
  XOF: 'Franc CFA (UEMOA)',
  XAF: 'Franc CFA (CEMAC)',
  GNF: 'Franc guinéen',
  CDF: 'Franc congolais',
  NGN: 'Naira',
  GHS: 'Cedi',
  KES: 'Shilling kényan',
  MAD: 'Dirham',
  EUR: 'Euro',
  USD: 'Dollar US',
  CAD: 'Dollar canadien',
  TZS: 'Shilling tanzanien',
  UGX: 'Shilling ougandais',
  RWF: 'Franc rwandais',
  ZMW: 'Kwacha zambien',
  MWK: 'Kwacha malawite',
  ETB: 'Birr éthiopien',
  SLE: 'Leone',
  MZN: 'Metical',
  LSL: 'Loti',
  AED: 'Dirham des Émirats',
  SAR: 'Riyal saoudien',
  KWD: 'Dinar koweïtien',
  QAR: 'Riyal qatari',
  OMR: 'Rial omanais',
  BHD: 'Dinar bahreïni',
  JOD: 'Dinar jordanien',
  RON: 'Leu roumain',
  PLN: 'Złoty polonais',
  CZK: 'Couronne tchèque',
  HUF: 'Forint hongrois',
  RSD: 'Dinar serbe',
  MXN: 'Peso mexicain',
  COP: 'Peso colombien',
  CLP: 'Peso chilien',
  PEN: 'Sol péruvien',
  GTQ: 'Quetzal guatémaltèque',
  PHP: 'Peso philippin',
  IDR: 'Roupie indonésienne',
  MYR: 'Ringgit malaisien',
  VND: 'Dong vietnamien',
  THB: 'Baht thaïlandais',
  INR: 'Roupie indienne',
  PKR: 'Roupie pakistanaise',
  BDT: 'Taka bangladais',
}

export const PAGE_BLOCK_LABEL: Record<string, string> = {
  hero_image: 'Image principale',
  product_name: 'Nom du produit',
  price_cta: 'Prix et bouton',
  video: 'Vidéo',
  custom_text: 'Texte personnalisé',
  description: 'Description',
  features: 'Points forts',
  trust_badges: 'Badges de confiance',
  guarantee: 'Garantie',
  testimonials: 'Témoignages',
  faq: 'FAQ',
}

export const CTA_STYLE_LABEL: Record<string, string> = {
  default: 'Standard',
  shake: 'Secousse',
  pulse: 'Pulsation',
  glow: 'Lueur',
  bounce: 'Rebond',
  gradient: 'Dégradé',
  large: 'Grand',
}

export const TEMPLATE_LABEL: Record<string, string> = {
  classic: 'Classique',
  dark_premium: 'Sombre premium',
  minimalist_card: 'Carte minimaliste',
}
