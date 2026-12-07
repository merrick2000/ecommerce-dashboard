/**
 * Messages d'erreur en anglais pour le tableau de bord réglé en anglais (en-tête x-zuri-lang: en).
 * Les erreurs sont lancées en français partout (services sans accès à la requête) ; le gestionnaire
 * d'erreurs global (app.onError) remplace le message par sa traduction juste avant de répondre.
 * Le `code` renvoyé au client ne change jamais.
 *
 * Ordre de recherche : messages à parties variables (PATTERNS), puis EN_MESSAGES[code] :
 * - une chaîne : le code n'a qu'un sens, la traduction vaut pour tous ses messages ;
 * - un objet { message français: traduction } : le code couvre plusieurs messages différents.
 * Sans traduction trouvée, le message français reste tel quel.
 */
import type { Context } from 'hono'

/** Anglais seulement si le tableau de bord le demande : la boutique publique et l'API gardent le français. */
export const wantsEnglish = (c: Context) => c.req.header('x-zuri-lang') === 'en'

/** Noms utilisés par notFound('Commande') → « Commande introuvable ». */
const NOUNS: Record<string, string> = {
  Ressource: 'Item',
  Commande: 'Order',
  Boutique: 'Store',
  Produit: 'Product',
  Offre: 'Offer',
  Retrait: 'Withdrawal',
  Zone: 'Delivery zone',
  Dépense: 'Expense',
  Panier: 'Cart',
  Invitation: 'Invitation',
  'Code promo': 'Promo code',
  Appareil: 'Device',
  'Bot Telegram': 'Telegram bot',
  Client: 'Customer',
  Clé: 'Key',
  Membre: 'Team member',
  Route: 'Route',
  Compte: 'Account',
  Annonce: 'Announcement',
  Avis: 'Review',
  Paiement: 'Payment',
}

const STATUS: Record<string, string> = {
  Nouvelle: 'New',
  Confirmée: 'Confirmed',
  Injoignable: 'Unreachable',
  Expédiée: 'Shipped',
  Livrée: 'Delivered',
  Retournée: 'Returned',
  Annulée: 'Cancelled',
}

const LIMITS: Record<string, string> = {
  boutiques: 'stores',
  produits: 'products',
  'membres d’équipe': 'team members',
  'commandes par mois': 'orders per month',
}

/** Formule « Gratuit » ; les autres noms (Starter, Pro, Business) sont identiques. */
const plan = (name: string) => (name === 'Gratuit' ? 'Free' : name)

/** Préfixe des liens de produits (pack, tunnel de vente). */
const linkWhat = (w: string) => (w === 'Pack' ? 'Bundle' : w === 'Tunnel' ? 'Sales funnel' : w)

type Pattern = [RegExp, (m: RegExpMatchArray) => string | undefined]

const PATTERNS: Pattern[] = [
  [/^(.+) introuvable$/, (m) => (NOUNS[m[1]!] ? `${NOUNS[m[1]!]} not found` : m[1]!.startsWith('Produit ') ? `Product ${m[1]!.slice(8)} not found` : undefined)],
  [/^Suggestions indisponibles : (.+)$/s, (m) => `Suggestions unavailable: ${m[1]}`],
  [/^Rédaction indisponible : (.+)$/s, (m) => `Writing unavailable: ${m[1]}`],
  [/^Génération impossible : (.+)$/s, (m) => `Generation failed: ${m[1]}`],
  [/^IA indisponible : (.+)$/s, (m) => `AI unavailable: ${m[1]}`],
  [/^Image inaccessible \((\d+)\)$/, (m) => `Image not reachable (${m[1]})`],
  [/^Image non importée : (.+)$/s, (m) => `Image not imported: ${toEnglish(m[1]!, 'bad_request')}`],
  [/^Trop de produits \((\d+)\) : (\d+) maximum par fichier$/, (m) => `Too many products (${m[1]}): ${m[2]} maximum per file`],
  [/^Produit invalide : (.*)$/s, (m) => `Invalid product: ${m[1]}`],
  [/^Solde disponible insuffisant \((.+)\)$/, (m) => `Not enough available balance (${m[1]})`],
  [/^La plateforme (.+) n’est pas connectée$/, (m) => `${m[1]} is not connected`],
  [/^(Pack|Tunnel) : produit introuvable dans cette boutique$/, (m) => `${linkWhat(m[1]!)}: product not found in this store`],
  [/^(Pack|Tunnel) : « (.+) » n’est pas du même type que ce produit$/s, (m) => `${linkWhat(m[1]!)}: "${m[2]}" is not the same type as this product`],
  [/^(Pack|Tunnel) : variante introuvable pour « (.+) »$/s, (m) => `${linkWhat(m[1]!)}: variant not found for "${m[2]}"`],
  [/^Pack : « (.+) » est déjà un pack$/s, (m) => `Bundle: "${m[1]}" is already a bundle`],
  [/^Passage « (.+) » → « (.+) » impossible$/, (m) => `Cannot change status from "${STATUS[m[1]!] ?? m[1]}" to "${STATUS[m[2]!] ?? m[2]}"`],
  [/^Cette invitation est destinée à (.+)\. Connectez-vous avec cette adresse\.$/s, (m) => `This invitation is for ${m[1]}. Log in with that email address.`],
  [/^Cette commande est déjà prise par (.+)$/s, (m) => `This order is already handled by ${m[1]}`],
  [/^Stock insuffisant : (.+)$/s, (m) => `Not enough stock: ${m[1]}`],
  [/^Le paiement n’a pas pu être préparé\. Réessaie dans un instant\.(?: \(Détail pour le super admin : (.+)\))?$/s, (m) => `The payment could not be prepared. Try again in a moment.${m[1] ? ` (Details for the super admin: ${m[1]})` : ''}`],
  [/^Cette fonction n’est pas incluse dans la formule (.+)\.$/, (m) => `This feature is not included in the ${plan(m[1]!)} plan.`],
  [/^Ta formule (.+) permet (\d+) (.+)\. Passe à une formule supérieure pour en ajouter\.$/, (m) => `Your ${plan(m[1]!)} plan allows ${m[2]} ${LIMITS[m[3]!] ?? m[3]}. Upgrade to a higher plan to add more.`],
  [/^(\d+) clés actives maximum : révoque celles que tu n’utilises plus\.$/, (m) => `${m[1]} active keys maximum: revoke the ones you no longer use.`],
  [/^Retrait minimum : (.+)$/, (m) => `Minimum withdrawal: ${m[1]}`],
  [/^Ce domaine n’a pas pu être ajouté : (.+)$/s, (m) => `This domain could not be added: ${m[1]}`],
  [/^Votre adresse (.+) existe déjà : saisissez ici un domaine que vous avez acheté\.$/, (m) => `Your ${m[1]} address already exists: enter a domain you bought here.`],
]

const RETRY_INVITE = 'This invitation is no longer valid. Ask for a new one.'

export const EN_MESSAGES: Record<string, string | Record<string, string>> = {
  account_disabled: 'This account is suspended. Contact Zuri support.',
  address_required: 'Delivery address required',
  ai_disabled: {
    'La rédaction IA n’est pas encore ouverte sur ton compte.': 'AI writing is not open on your account yet.',
    'La génération par l’IA n’est pas ouverte sur ce compte.': 'AI generation is not open on this account.',
  },
  ai_error: {
    'L’analyse de la page prend trop de temps. Réessaie.': 'Reading the page is taking too long. Try again.',
    'Service d’analyse injoignable. Réessaie.': 'The page reading service is unreachable. Try again.',
    'Analyse de la page indisponible pour le moment.': 'Page reading is unavailable right now.',
    'L’analyse de la page a échoué. Réessaie.': 'Reading the page failed. Try again.',
    'Le service de suggestions met trop de temps. Réessayez.': 'The suggestion service is taking too long. Try again.',
    'Service de suggestions injoignable. Réessayez.': 'The suggestion service is unreachable. Try again.',
    'Suggestions indisponibles pour le moment.': 'Suggestions are unavailable right now.',
    'Les suggestions reçues sont incomplètes. Réessayez.': 'The suggestions received are incomplete. Try again.',
    'La rédaction prend trop de temps. Réessayez.': 'Writing is taking too long. Try again.',
    'Service de rédaction injoignable. Réessayez.': 'The writing service is unreachable. Try again.',
    'Rédaction indisponible pour le moment.': 'Writing is unavailable right now.',
    'La description reçue est incomplète. Réessayez.': 'The description received is incomplete. Try again.',
    'Service d’images injoignable. Réessayez.': 'The image service is unreachable. Try again.',
    'Génération d’image indisponible pour le moment.': 'Image generation is unavailable right now.',
    'L’IA met trop de temps à répondre. Réessayez dans un instant.': 'The AI is taking too long to answer. Try again in a moment.',
    'IA indisponible pour le moment.': 'AI is unavailable right now.',
    'Les messages reçus sont incomplets. Réessayez.': 'The messages received are incomplete. Try again.',
  },
  ai_unavailable: {
    'Extraction IA non configurée': 'AI extraction is not set up',
    'Suggestions IA non configurées': 'AI suggestions are not set up',
    'Rédaction IA non configurée': 'AI writing is not set up',
    'Génération d’images non configurée': 'Image generation is not set up',
    'IA non configurée': 'AI is not set up',
    'Analyse IA non configurée': 'AI page reading is not set up',
  },
  already_member: 'This person is already on the team',
  already_paid: 'This order is already paid',
  api_key_forbidden: {
    'Cette action n’est pas disponible avec une clé API': 'This action is not available with an API key',
    'Les clés API se gèrent depuis le tableau de bord': 'API keys are managed from the dashboard',
    'Cette clé API est limitée à une boutique': 'This API key is limited to one store',
  },
  api_key_read_only: 'Read-only API key',
  bad_request: {
    'Adresse invalide': 'Invalid address',
    'Seules les adresses http(s) sont acceptées': 'Only http(s) links are accepted',
    'Adresse non autorisée': 'This address is not allowed',
    'Site introuvable': 'Website not found',
    'Le site met trop de temps à répondre': 'The website is taking too long to respond',
    'Impossible de joindre ce site': 'Could not reach this website',
    'Contenu trop volumineux': 'Content is too large',
    'Trop de redirections': 'Too many redirects',
    'Format d’image non supporté': 'Image format not supported',
    'Cette invitation n’est plus valable. Demandez-en une nouvelle.': RETRY_INVITE,
    'Variante indisponible': 'Variant unavailable',
    'Paiement à la livraison indisponible pour ce produit': 'Cash on delivery is not available for this product',
    'Zone de livraison invalide': 'Invalid delivery zone',
    'Paiement à la livraison indisponible dans cette zone': 'Cash on delivery is not available in this zone',
    'Durée invalide': 'Invalid duration',
    'Numéro, pays et réseau requis': 'Phone number, country and network required',
    'Aucune plateforme configurée pour ce produit': 'No platform set up for this product',
    'Ce moyen de paiement ne gère pas les codes': 'This payment method does not support codes',
    'Fichier manquant': 'File missing',
    'Image trop lourde (15 Mo max)': 'Image is too large (15 MB max)',
    'Fichier trop lourd (500 Mo max)': 'File is too large (500 MB max)',
    'Fichier trop lourd (5 Mo max)': 'File is too large (5 MB max)',
    'Le fichier est vide ou ne contient que l’en-tête': 'The file is empty or only has the header row',
    'Ce membre ne peut pas traiter les commandes': 'This member cannot handle orders',
    'Ce membre n’a pas accès aux produits de cette commande': 'This member has no access to the products in this order',
    'Email ou téléphone requis': 'Email or phone required',
  },
  billing_disabled: 'Subscription payment is not open yet. We will let you know.',
  billing_unconfigured: 'Subscription payment is not set up yet.',
  bundle_unavailable: 'A product in the bundle is no longer available',
  cart_currency: 'Products in different currencies: order them separately',
  cart_disabled: 'The cart is not available for this store',
  cart_item_unavailable: {
    'Un produit du panier n’est plus disponible': 'A product in the cart is no longer available',
    'Une variante du panier est indisponible': 'A variant in the cart is unavailable',
  },
  cart_mixed: 'Physical and digital products must be ordered separately',
  cart_payment_mismatch: 'These products are not paid the same way: order them separately',
  cf_zone: 'Cloudflare zone not found',
  cod_order: 'This order is paid on delivery',
  manual_order: 'This order is paid with the store’s payment instructions',
  manual_not_configured: 'Manual payment is not set up for this store',
  backorder_alone: 'This product is out of stock: reserve it on its own, without the cart.',
  code_taken: 'This code already exists',
  confirm_mismatch: 'The name you entered does not match the store name',
  domain_invalid: 'Invalid address: write for example www.mystore.com',
  edge_only: 'Direct access not allowed',
  email_required: {
    'Email requis pour recevoir le produit': 'Email required to receive the product',
    'Email requis': 'Email required',
    'Indique l’email du client': 'Enter the customer email',
  },
  email_taken: {
    'Un compte existe déjà avec cet email': 'An account already exists with this email',
    'Un compte existe déjà avec cet email : connectez-vous pour rejoindre l’équipe.': 'An account already exists with this email: log in to join the team.',
  },
  external_order: 'This order is paid on an external platform',
  forbidden: {
    'Accès refusé': 'Access denied',
    'Vous ne pouvez pas attribuer ce rôle': 'You cannot assign this role',
    'Vous ne pouvez pas gérer cette invitation': 'You cannot manage this invitation',
    'Vous n’avez pas accès à cette action': 'You do not have access to this action',
    'Vous ne pouvez pas modifier votre propre accès': 'You cannot change your own access',
    'Vous ne pouvez pas modifier ce membre': 'You cannot edit this member',
    'Vous ne pouvez pas vous retirer vous-même': 'You cannot remove yourself',
    'Vous ne pouvez pas retirer ce membre': 'You cannot remove this member',
    'Tu ne peux pas modifier les coûts de livraison': 'You cannot edit delivery costs',
    'Seul le membre qui a pris la commande peut la libérer': 'Only the member who took this order can release it',
  },
  internal: {
    'Erreur interne': 'Internal error',
    'Une erreur est survenue. Réessayez.': 'Something went wrong. Try again.',
  },
  invalid_api_key: 'Invalid or revoked API key',
  invalid_credentials: 'Incorrect email or password',
  invalid_link: {
    'Un pack ne peut pas se contenir lui-même': 'A bundle cannot contain itself',
    'Tunnel : deux offres ont le même identifiant': 'Sales funnel: two offers have the same ID',
  },
  invite_invalid: RETRY_INVITE,
  missing_product_code: 'Product code missing',
  network_unavailable: {
    'Ce réseau n’est pas disponible pour le paiement de l’abonnement': 'This network is not available for subscription payment',
    'Ce réseau n’est pas disponible': 'This network is not available',
  },
  no_consent: 'This seller has not agreed to publish.',
  no_domain: 'No custom domain',
  no_email: 'No email for this customer: follow up on WhatsApp',
  no_otp_pending: 'No payment waiting for a code',
  no_pixel: 'Enter the Meta pixel ID first.',
  no_product: {
    'Aucun produit reconnu dans ce texte. Copie bien le contenu de la page produit (nom, prix, description).': 'No product found in this text. Make sure you copy the product page content (name, price, description).',
    'Produit supprimé': 'Product deleted',
    'Ajoutez d’abord un produit.': 'Add a product first.',
  },
  no_test_code: 'Enter the test event code (Events Manager, Test events tab): the test only shows there, without affecting your stats.',
  no_token: 'Enter the Conversions API token first.',
  not_digital: 'Only for digital products',
  not_found: {
    'Génération introuvable. Relancez-la.': 'Generation not found. Start it again.',
    'Paiement introuvable': 'Payment not found',
    'Route introuvable': 'Route not found',
  },
  not_paid: {
    'La commande n’est pas encore payée': 'The order is not paid yet',
    'Paiement non confirmé': 'Payment not confirmed',
  },
  not_payable: 'This order can no longer be paid',
  offer_expired: 'This offer has expired',
  offer_unavailable: {
    'Cette offre n’est plus disponible': 'This offer is no longer available',
    'Offre indisponible': 'Offer unavailable',
  },
  online_payments_disabled: 'Online payments are not open on your account yet. Cash on delivery is still available.',
  order_locked: 'This order can no longer be edited',
  otp_invalid: { 'Code invalide': 'Invalid code' },
  out_of_stock: { 'Stock insuffisant': 'Not enough stock' },
  owner_only: 'Only the owner can do this',
  page_unreadable: {
    'Ce site bloque la lecture automatique de ses pages. Copie le texte de la page produit (Ctrl+A puis Ctrl+C) et colle-le dans « Coller le contenu de la page ».':
      'This website blocks automatic reading of its pages. Copy the product page text (Ctrl+A then Ctrl+C) and paste it in "Paste the page content".',
    'Impossible de lire cette page (site protégé ou rendu en JavaScript). Colle le texte de la page produit dans « Coller le contenu de la page ».':
      'Could not read this page (protected website or built with JavaScript). Paste the product page text in "Paste the page content".',
  },
  payment_failed: {
    'Le paiement n’a pas pu être lancé. Réessaie ou choisis un autre réseau.': 'The payment could not be started. Try again or choose another network.',
    'Le paiement n’a pas pu être lancé. Réessayez ou choisissez un autre réseau.': 'The payment could not be started. Try again or choose another network.',
  },
  payments_disabled: 'Online payment is not turned on for this store',
  plan_limit: { 'L’offre gratuite est terminée. Choisis une formule pour continuer.': 'Your free plan has ended. Choose a plan to continue.' },
  po_error: 'The payment could not be prepared. Try again in a moment.',
  po_invalid_key: 'Payment unavailable: the store payment account key is invalid.',
  po_key_missing: {
    'Ajoute la clé secrète du mode choisi avant d’activer': 'Add the secret key for the selected mode before turning it on',
    'Enregistre d’abord la clé secrète': 'Save the secret key first',
  },
  po_key_mode: {
    'En mode test, la clé secrète commence par sk_test_': 'In test mode, the secret key starts with sk_test_',
    'En production, la clé secrète commence par sk_live_': 'In live mode, the secret key starts with sk_live_',
  },
  po_webhook_secret: 'The webhook secret starts with whsec_',
  rate_limited: 'Too many attempts, try again later',
  registration_closed: 'Sign-ups are closed',
  reset_invalid: 'This link is no longer valid. Ask for a new one.',
  s3_unconfigured: 'File storage is not set up',
  self: 'You cannot suspend your own account',
  store_closed: {
    'Cette boutique est fermée': 'This store is closed',
    'Cette boutique est fermée définitivement': 'This store is permanently closed',
  },
  store_kind_mismatch: {
    'Cette boutique vend des produits physiques : crée une boutique digitale pour vendre des ebooks ou formations.': 'This store sells physical products: create a digital store to sell ebooks or courses.',
    'Cette boutique vend des produits digitaux : crée une boutique physique pour vendre des produits livrés.': 'This store sells digital products: create a physical store to sell delivered products.',
  },
  store_paused: 'This store is paused: orders will resume soon.',
  store_taken: 'This slug, subdomain or domain is already in use',
  task_not_found: 'This operation has expired. Start it again.',
  too_many_attempts: 'Too many payment attempts. Try again in an hour.',
  too_short: 'The description is too short to be rewritten. Add a few lines about the product.',
  unauthenticated: {
    'Non connecté': 'Not logged in',
    'Session expirée': 'Session expired',
  },
  unauthorized: 'Unauthorized',
  url_import_disabled: 'Import from a link is not open on your account yet.',
  validation: 'Invalid data',
  wallet_digital_only: 'The wallet is only for digital product stores',
  wallet_disabled: 'The wallet is not turned on for this store',
  withdrawal_final: 'This withdrawal is already completed',
  withdrawal_locked: 'This withdrawal has already been approved: it can no longer be cancelled',
  withdrawal_open: 'A withdrawal is already being processed. Wait until it is paid before requesting another one.',
  withdrawal_state: 'This withdrawal is already approved',
  conflict: { 'Cette valeur existe déjà': 'This value already exists' },
}

/** Message d'erreur en anglais (message français inchangé si aucune traduction ne convient). */
export function toEnglish(message: string, code?: string): string {
  for (const [re, fn] of PATTERNS) {
    const m = message.match(re)
    const en = m ? fn(m) : undefined
    if (en !== undefined) return en
  }
  const entry = code ? EN_MESSAGES[code] : undefined
  if (typeof entry === 'string') return entry
  return entry?.[message] ?? message
}

/**
 * Messages des erreurs de validation par champ (réponses 422). Les messages par défaut de zod sont déjà en
 * anglais ; seuls les messages personnalisés en français des schémas sont traduits ici.
 */
const ISSUE_MESSAGES: Record<string, string> = {
  'Adresse email invalide': 'Invalid email address',
  '10 caractères minimum': '10 characters minimum',
  'Numéro invalide': 'Invalid number',
  'Identifiant produit requis pour cette plateforme': 'Product ID required for this platform',
  'Lien de paiement requis': 'Payment link required',
  'Choisissez une plateforme': 'Choose a platform',
  'Un pack contient au moins 2 produits': 'A bundle has at least 2 products',
  'Le paiement à la livraison est réservé aux produits physiques': 'Cash on delivery is only for physical products',
  'Date AAAA-MM-JJ': 'Date YYYY-MM-DD',
  Nom: 'Name',
  Titre: 'Title',
  Prénom: 'First name',
  Produit: 'Product',
  'Colle le contenu de la page produit': 'Paste the product page content',
  'Titre trop court': 'Title is too short',
  'Texte trop court': 'Text is too short',
  'Réduction : 5 % minimum': 'Discount: 5% minimum',
  'Réduction : 90 % maximum': 'Discount: 90% maximum',
  'Date de fin invalide': 'Invalid end date',
  'Clé secrète invalide (sk_test_… ou sk_live_…)': 'Invalid secret key (sk_test_… or sk_live_…)',
  'Secret de webhook invalide (whsec_…)': 'Invalid webhook secret (whsec_…)',
  'Clé Firecrawl invalide (fc-…)': 'Invalid Firecrawl key (fc-…)',
  'Email invalide': 'Invalid email',
  'Numéro WhatsApp invalide (ex. +229 01 23 45 67)': 'Invalid WhatsApp number (e.g. +229 01 23 45 67)',
  'Lien invalide (https://…)': 'Invalid link (https://…)',
}

/** Champs personnalisés du formulaire de commande : « <libellé du vendeur> : champ obligatoire ». */
const FIELD_SUFFIX: Record<string, string> = {
  'choix invalide': 'invalid choice',
  'valeur invalide': 'invalid value',
  'nombre attendu': 'number expected',
  'date invalide': 'invalid date',
  'champ obligatoire': 'required field',
}

export function issueToEnglish(message: string): string {
  if (ISSUE_MESSAGES[message]) return ISSUE_MESSAGES[message]
  const m = message.match(/^(.+) : (.+)$/s)
  if (m) {
    if (FIELD_SUFFIX[m[2]!]) return `${m[1]}: ${FIELD_SUFFIX[m[2]!]}`
    const max = m[2]!.match(/^(\d+) caractères maximum$/)
    if (max) return `${m[1]}: ${max[1]} characters maximum`
  }
  return message
}

/** Détails par champ d'une erreur 422, traduits sans changer leur forme. */
export function issuesToEnglish(issues: unknown): unknown {
  if (!Array.isArray(issues)) return issues
  return issues.map((i) => (i && typeof i === 'object' && typeof (i as { message?: unknown }).message === 'string' ? { ...i, message: issueToEnglish((i as { message: string }).message) } : i))
}
