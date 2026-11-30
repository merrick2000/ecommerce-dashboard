/**
 * Contenus SEO du site Zuri (pages pays, guides, alternatives, comparatifs), en français et en anglais.
 *
 * Règles de rédaction (impératives) :
 * - Aucun tiret long « — » ni tiret moyen « – » (ni en texte, ni en titre). Aucun emoji.
 * - Français : tutoiement, mots du terrain. Anglais : « you », simple et direct.
 * - Aucune statistique inventée : chaque chiffre a une source dans `sources`.
 * - Rien de négatif sur un concurrent qui ne soit pas sourcé ; ton factuel et respectueux.
 * - Pas de HTML : du texte brut. Les listes sont des tableaux de chaînes.
 */

export type Lang = 'fr' | 'en'

/** Texte bilingue. */
export interface L10n {
  fr: string
  en: string
}

export interface Source {
  label: string
  url: string
}

/** Bloc de contenu générique (guides, alternatives, comparatifs). */
export type Block =
  | { type: 'p'; text: L10n }
  | { type: 'h2'; text: L10n }
  | { type: 'h3'; text: L10n }
  | { type: 'list'; ordered?: boolean; items: L10n[] }
  /** Encadré conseil / attention. */
  | { type: 'tip'; title: L10n; text: L10n }
  /** Tableau simple : première ligne = en-têtes. */
  | { type: 'table'; rows: L10n[][] }
  /** Appel à l'action vers l'inscription (texte du bouton facultatif). */
  | { type: 'cta'; title: L10n; text: L10n }
  /** Illustration animée ou élément interactif (voir components/marketing/widgets). */
  | { type: 'widget'; id: WidgetId }
  /** Liste à cocher interactive (progression enregistrée dans le navigateur). */
  | { type: 'checklist'; items: L10n[] }
  /** Vidéo YouTube recommandée, par langue (affichée seulement si la langue a une vidéo). */
  | { type: 'video'; videos: { fr?: VideoRef; en?: VideoRef } }

export interface VideoRef {
  id: string
  title: string
  channel: string
}

export type WidgetId =
  | 'cod-funnel'
  | 'bf-timeline'
  | 'delivery-journey'
  | 'whatsapp-chat'
  | 'ad-budget'
  | 'hook-3s'
  | 'pixel-flow'
  | 'momo-payment'
  | 'speed-race'
  | 'page-anatomy'
  | 'product-score'
  | 'season-calendar'
  | 'closer-pay'
  | 'dropship-flow'
  | 'margin-bars'
  | 'bundle-compare'
  | 'call-sim'

export interface Faq {
  q: L10n
  a: L10n
}

/** Régions d'Afrique (pages pays africaines). */
export const AFRICAN_REGIONS = ['afrique-ouest', 'afrique-centrale', 'afrique-est', 'afrique-nord', 'afrique-australe', 'ocean-indien'] as const
/**
 * Marchés hors d'Afrique (vagues 2 et 3) : prix en devise locale, pas de paiement en ligne Zuri (zuriPsps vide).
 * Vague 2 : grands marchés du paiement à la livraison. Vague 3 : le reste des marchés du commerce en ligne,
 * dont ceux où le paiement à la livraison est rare (voir `codRare`).
 */
export const COD_WORLD_REGIONS = ['moyen-orient', 'europe', 'amerique-latine', 'asie', 'europe-ouest', 'caucase-asie-centrale', 'amerique-nord', 'oceanie'] as const
export type Region = (typeof AFRICAN_REGIONS)[number] | 'diaspora' | (typeof COD_WORLD_REGIONS)[number]
export const isAfrican = (c: { region: string }) => (AFRICAN_REGIONS as readonly string[]).includes(c.region)
export const isCodWorld = (c: { region: string }) => (COD_WORLD_REGIONS as readonly string[]).includes(c.region)

export interface CountryPage {
  /** Identifiant d'URL, identique dans les deux langues (ex. « cote-d-ivoire », « nigeria »). */
  slug: string
  /** Code ISO 3166-1 alpha-2. */
  iso: string
  name: L10n
  /** Préposition française correcte : « en Côte d’Ivoire », « au Sénégal », « aux Comores ». */
  inName: string
  region: Region
  /** Langue principale du marché (détermine la langue prioritaire, mais les deux versions existent). */
  primaryLang: Lang
  currency: { code: string; label: L10n }
  /** Grandes villes (3 à 6). */
  cities: string[]
  /** Moyens de Mobile Money courants (opérateurs). */
  mobileMoney: string[]
  /** Prestataires intégrés à Zuri disponibles dans ce pays (vérifiés) : FeexPay, FedaPay, PayDunya, PawaPay. */
  zuriPsps: string[]
  /** Méta-titre et méta-description (≤ 60 et ≤ 155 caractères environ). */
  title: L10n
  description: L10n
  /** Accroche H1 et chapeau. */
  h1: L10n
  intro: L10n
  /** Réalité du e-commerce local : 3 à 5 paragraphes factuels (paiement, livraison, habitudes, réseaux sociaux). */
  market: L10n[]
  /** Conseils concrets pour vendre dans ce pays (5 à 8). */
  tips: L10n[]
  /** Idées de produits qui se vendent bien en ligne localement (5 à 8), formulées prudemment. */
  productIdeas: L10n[]
  faqs: Faq[]
  sources: Source[]
  /**
   * Vague 3 : paiement à la livraison rare dans ce pays (carte, virement ou portefeuilles dominent). Les textes
   * générés (ville, encadré paiement) disent alors que le paiement à la livraison n'est possible que si le vendeur
   * livre lui-même ou passe par un livreur qui encaisse, et qu'il reste peu courant.
   */
  codRare?: boolean
  /**
   * Page « vendre en ligne sur place » d'un pays qui a déjà une page diaspora : slug de cette page diaspora.
   * Les deux pages se lient l'une à l'autre ; l'adresse publique de la page locale est fixée dans index.ts (LOCAL_URLS).
   */
  localOf?: string
}

export interface GuidePage {
  slug: L10n
  category: 'vendre' | 'publicite' | 'cod' | 'paiement' | 'saisonnier' | 'produit'
  title: L10n
  description: L10n
  h1: L10n
  intro: L10n
  /** Temps de lecture en minutes. */
  readingMinutes: number
  blocks: Block[]
  faqs: Faq[]
  sources: Source[]
  /** Slugs (fr) d'autres guides liés. */
  related: string[]
}

export interface AlternativePage {
  /** Identifiant d'URL (ex. « shopify »). */
  slug: string
  competitor: string
  competitorUrl: string
  title: L10n
  description: L10n
  h1: L10n
  intro: L10n
  /** Ce que fait bien le concurrent (honnête). */
  strengths: L10n[]
  /** Limites pour un vendeur africain COD / Mobile Money (sourcées ou factuelles). */
  limits: L10n[]
  /** Tableau comparatif : [critère, concurrent, Zuri]. */
  compare: [L10n, L10n, L10n][]
  /** Pour qui le concurrent reste un bon choix (honnêteté). */
  stillGoodFor: L10n
  /** Comment migrer vers Zuri. */
  migration: L10n[]
  faqs: Faq[]
  sources: Source[]
}

export interface ComparisonPage {
  /** Ex. « shopify-vs-woocommerce ». */
  slug: string
  a: string
  b: string
  title: L10n
  description: L10n
  h1: L10n
  intro: L10n
  /** Tableau : [critère, A, B]. */
  compare: [L10n, L10n, L10n][]
  blocks: Block[]
  /** Verdict nuancé, puis mention de Zuri pour un vendeur africain COD. */
  verdict: L10n
  faqs: Faq[]
  sources: Source[]
}

/** Page « vendre par ville » (une grande ville africaine). */
export interface CityPage {
  /** Identifiant d'URL identique dans les deux langues (ex. « abidjan »). */
  slug: string
  name: string
  /** Nom anglais s'il diffère (ex. « Riyad » / « Riyadh ») : utilisé dans les textes anglais. */
  nameEn?: string
  /** Slug du pays dans countries.ts. */
  country: string
  /** Communes ou quartiers connus (6 à 10), servent aux zones de livraison. */
  areas: string[]
  title: L10n
  description: L10n
  h1: L10n
  intro: L10n
  /** 2 ou 3 paragraphes propres à la ville (commerce, livraison, habitudes), factuels et prudents. */
  local: L10n[]
  /** Conseils de livraison et de zones propres à la ville (4 à 6). */
  delivery: L10n[]
  faqs: Faq[]
}

/** Page « vendre par métier / type de produit » (vêtements, cosmétiques, perruques…). */
export interface NichePage {
  slug: L10n
  /** Nom de l'icône (components/marketing/Icon.astro) pour l'illustration. */
  icon: string
  /** Couleur d'accent de l'illustration (hex). */
  accent: string
  name: L10n
  title: L10n
  description: L10n
  h1: L10n
  intro: L10n
  /** Pourquoi ce type de produit se vend bien en ligne en Afrique (3 à 4 paragraphes). */
  why: L10n[]
  /** Idées de produits précis (6 à 10). */
  products: L10n[]
  /** Contenu principal : sections h2/p/list/tip/table (guide pratique pour ce métier). */
  blocks: Block[]
  /** Ce qu'il ne faut pas faire dans les pubs Facebook/TikTok pour ce type de produit (règles publicitaires). */
  adRules: L10n[]
  faqs: Faq[]
  sources: Source[]
  /** Slugs (fr) de guides liés. */
  related: string[]
}

/** Une entrée d'un classement « meilleur X » (honnête : forces, limites, prix sourcé). */
export interface BestItem {
  name: string
  url: string
  /** Pour qui c'est le meilleur choix. */
  bestFor: L10n
  /** Prix d'entrée tel que publié (avec la date de relevé dans la source), ou « gratuit », ou « sur devis ». */
  price: L10n
  pros: L10n[]
  cons: L10n[]
  /** Note sur 10 selon les critères de la page (cohérente et justifiée). */
  score: number
}

/** Page « meilleur X pour Y » / « best X » : classement argumenté avec critères. */
export interface BestPage {
  slug: L10n
  title: L10n
  description: L10n
  h1: L10n
  intro: L10n
  /** Critères de classement (4 à 6), expliqués. */
  criteria: L10n[]
  items: BestItem[]
  /** Contenu complémentaire : comment choisir, erreurs, etc. */
  blocks: Block[]
  /** Verdict final nuancé. */
  verdict: L10n
  faqs: Faq[]
  sources: Source[]
  /** Pays concerné (slug de countries.ts) si la page est déclinée par pays. */
  country?: string
}
