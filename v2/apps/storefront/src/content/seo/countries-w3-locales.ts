/**
 * Pages pays « vague 3 », Europe de l’Ouest et du Nord, version « vendre en ligne sur place » (clients dans le pays) :
 * France, Belgique, Suisse, Royaume-Uni, Italie, Espagne. Chacun de ces pays a déjà une page diaspora
 * (« vendre vers l’Afrique depuis ce pays ») : ces pages-ci visent les clients locaux et renvoient vers la page
 * diaspora en une phrase seulement (champ `localOf`), pour que les deux pages ne se concurrencent pas.
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée,
 * faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri) ; paiement en ligne pas encore proposé dans ces pays ;
 * paiement à la livraison minoritaire partout (`codRare`), possible seulement si le vendeur livre lui-même
 * ou passe par un livreur ou un transporteur qui encaisse.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_LOCALES: CountryPage[] = [
  {
    slug: 'france-local',
    iso: 'FR',
    name: { fr: 'France', en: 'France' },
    inName: 'en France',
    region: 'europe-ouest',
    primaryLang: 'fr',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Lille', 'Bordeaux'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    localOf: 'france',
    title: {
      fr: 'Vendre en ligne en France : boutique et commandes WhatsApp | Zuri',
      en: 'Sell online in France: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en France à des clients d’ici : boutique gratuite en euros, commande en 30 secondes, confirmation par WhatsApp, zones de livraison locales.',
      en: 'Sell online to customers in France: free store in euros, 30 second checkout, WhatsApp confirmation and local delivery zones.',
    },
    h1: {
      fr: 'Vendre en ligne en France, à tes clients d’Instagram, de TikTok et de WhatsApp',
      en: 'Sell online in France to your Instagram, TikTok and WhatsApp customers',
    },
    intro: {
      fr: 'Tu vends des créations, des cosmétiques ou des produits de ta communauté à des clients en France, et tes commandes arrivent par messages privés ? Zuri te donne une page de vente qui charge vite sur téléphone, un formulaire de commande en 30 secondes et une équipe pour confirmer chaque commande. Tes prix s’affichent en euros. Sois au clair dès le départ : le paiement en ligne n’est pas encore proposé par Zuri en France, donc Zuri convient surtout si tu livres toi-même, si tu remets en main propre ou si tes clients acceptent de payer à la réception.',
      en: 'You sell handmade items, cosmetics or products from your community to customers in France, and orders come in through direct messages? Zuri gives you a sales page that loads fast on phones, a 30 second order form and a team to confirm each order. Your prices show in euros. Be clear from the start: online payment is not offered by Zuri in France yet, so Zuri fits best if you deliver yourself, hand orders over in person or your customers agree to pay on receipt.',
    },
    market: [
      {
        fr: 'En France, on paie en ligne surtout par carte : selon la Banque de France, la carte bancaire reste le moyen de paiement préféré des Français, et beaucoup de cartes portent à la fois le réseau CB et Visa ou Mastercard. Le paiement à la livraison est rare chez les grands sites. Il reste possible quand tu livres toi-même dans ta ville, quand tu remets la commande en main propre ou quand le client vient la retirer chez toi, avec un paiement à la réception.',
        en: 'In France, people mostly pay online by card: according to the Banque de France, the bank card is still the favourite payment method in France, and many cards carry both the CB network and Visa or Mastercard. Cash on delivery is rare on large sites. It still works when you deliver yourself in your city, hand the order over in person or the customer picks it up from you, with payment on receipt.',
      },
      {
        fr: 'Pour les colis, Colissimo (La Poste) livre à domicile, en bureau de poste et dans les relais et consignes Pickup, et Mondial Relay est l’autre grand réseau de points relais. Le retrait en point relais est une vraie habitude : selon une étude Geopost citée par l’AFP en février 2026, 57 % des Français retirent leurs colis en point relais, contre 24 % en moyenne en Europe. Mondial Relay, qui appartient depuis 2021 au groupe InPost, mise désormais sur les casiers automatiques : il en compte 10 000 en France et a fermé environ 3 500 points relais depuis 2021. L’encaissement du prix à la livraison n’est pas une option courante sur ces réseaux : vérifie avec ton transporteur avant de promettre un paiement à la réception.',
        en: 'For parcels, Colissimo (La Poste) delivers to homes, post offices and Pickup shops and lockers, and Mondial Relay is the other large pickup point network. Collecting parcels from a pickup point is a real habit: according to a Geopost study quoted by AFP in February 2026, 57% of French consumers collect their parcels at a pickup point, against 24% on average in Europe. Mondial Relay, part of the InPost group since 2021, now focuses on parcel lockers: it has 10,000 in France and has closed about 3,500 pickup points since 2021. Collecting the order price on delivery is not a common option on these networks: check with your carrier before promising payment on receipt.',
      },
      {
        fr: 'Les réseaux sociaux ne servent plus seulement à se faire connaître : Instagram, TikTok et WhatsApp sont devenus des lieux d’achat, surtout pour les petites marques. La seconde main est entrée dans les habitudes avec Vinted, et Leboncoin reste le réflexe pour les ventes entre particuliers. Une boutique Zuri sert de lien unique à mettre dans ta bio et dans tes messages.',
        en: 'Social media is no longer only about awareness: Instagram, TikTok and WhatsApp have become places to buy, especially from small brands. Second hand shopping is now mainstream with Vinted, and Leboncoin is still the go-to for sales between individuals. A Zuri store gives you one link for your bio and your messages.',
      },
      {
        fr: 'Les soldes sont encadrées par la loi : deux périodes par an, en hiver et en été, de quatre semaines chacune, à des dates fixées par arrêté, et les ventes en ligne suivent les mêmes dates. En dehors des soldes, les temps forts sont le Black Friday, Noël, la Saint-Valentin, la fête des mères (fin mai ou début juin) et la rentrée de septembre.',
        en: 'Sales periods are set by law: two per year, in winter and in summer, four weeks each, on dates set by ministerial order, and online sales follow the same dates. Outside the sales, key periods are Black Friday, Christmas, Valentine’s Day, Mother’s Day (late May or early June) and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Crée des zones de livraison simples dans Zuri : « remise en main propre », « livraison par moi dans ma ville », « reste de la France par colis ». Le client voit le vrai frais et le délai avant de commander, et tu peux offrir la livraison au-dessus d’un montant.',
        en: 'Create simple delivery zones in Zuri: “hand delivery”, “delivered by me in my city”, “rest of France by parcel”. Buyers see the real fee and delay before ordering, and you can offer free delivery above a set amount.',
      },
      {
        fr: 'Écris clairement sur ta page comment on paie : à la réception quand tu livres toi-même, ou selon ce que tu proposes en dehors de Zuri (un virement sur ton propre compte, par exemple). Le paiement en ligne n’est pas encore proposé par Zuri en France : mieux vaut le dire que décevoir.',
        en: 'State clearly on your page how people pay: on receipt when you deliver yourself, or whatever you offer outside Zuri (a transfer to your own account, for example). Online payment is not offered by Zuri in France yet: better to say so than to disappoint.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp ou par téléphone avant de préparer le colis. Tes closers passent la commande en confirmée ou injoignable : tu ne te déplaces que pour des clients qui t’attendent.',
        en: 'Confirm each order by WhatsApp or phone before packing. Your closers mark orders confirmed or unreachable: you only travel for customers who expect you.',
      },
      {
        fr: 'Mets le lien de ta boutique dans ta bio Instagram et TikTok, et le bouton WhatsApp sur ta page : le client qui hésite pose sa question en un geste, au lieu de partir.',
        en: 'Put your store link in your Instagram and TikTok bio, and the WhatsApp button on your page: a hesitant buyer asks a question in one tap instead of leaving.',
      },
      {
        fr: 'Pour le Black Friday et Noël, prépare un pack de 2 ou 3 pièces, un compte à rebours et un code promo. Pendant les soldes de janvier et d’été, respecte les dates légales pour tes prix barrés.',
        en: 'For Black Friday and Christmas, prepare a 2 or 3 piece bundle, a countdown timer and a promo code. During the January and summer sales, follow the legal dates for your crossed out prices.',
      },
      {
        fr: 'Active la relance des paniers abandonnés et la popup de sortie avec un code vérifié automatiquement : sur mobile, beaucoup de clients commencent une commande et s’arrêtent en route.',
        en: 'Turn on abandoned cart recovery and the exit popup with an automatically checked code: on mobile, many buyers start an order and stop halfway.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, puis exporte tes commandes en CSV pour préparer tes tournées ou tes étiquettes de colis.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, then export your orders to CSV to plan your rounds or parcel labels.',
      },
    ],
    productIdeas: [
      { fr: 'Créations artisanales : bijoux, bougies, maroquinerie, souvent demandées sur Instagram.', en: 'Handmade items: jewellery, candles, leather goods, often requested on Instagram.' },
      { fr: 'Cosmétiques et soins naturels, en particulier pour les cheveux bouclés, frisés et crépus.', en: 'Cosmetics and natural care, especially for curly, coily and textured hair.' },
      { fr: 'Produits alimentaires et épicerie d’une communauté, livrés dans la même ville.', en: 'Food and grocery products from a community, delivered within the same city.' },
      { fr: 'Mode et accessoires de petites marques, vendus en séries limitées.', en: 'Fashion and accessories from small brands, sold in limited runs.' },
      { fr: 'Coffrets cadeaux pour Noël, la Saint-Valentin et la fête des mères.', en: 'Gift boxes for Christmas, Valentine’s Day and Mother’s Day.' },
      { fr: 'Pâtisseries et plats faits maison, à retirer ou livrés localement (selon les règles d’hygiène en vigueur).', en: 'Homemade cakes and dishes, for pickup or local delivery (following hygiene rules).' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en France ?', en: 'Can I take online payments with Zuri in France?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en France : ni carte, ni portefeuille. Tes clients paient à la réception quand tu livres toi-même ou quand tu remets la commande en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in France yet: no cards, no wallets. Your customers pay on receipt when you deliver yourself or hand the order over in person. If you ask for a deposit or a bank transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose automatiquement quand tu crées ta boutique en choisissant la France.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store and pick France.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison marche-t-il en France ?', en: 'Does cash on delivery work in France?' },
        a: {
          fr: 'Il est rare : les Français paient surtout par carte. Il fonctionne bien en revanche quand tu livres toi-même dans ta ville ou ta région, ou pour une clientèle qui te connaît déjà par Instagram, TikTok ou le bouche à oreille. Pour des colis envoyés partout en France, ne compte pas sur les points relais et les casiers pour encaisser à ta place.',
          en: 'It is rare: people in France mostly pay by card. It works well, though, when you deliver yourself in your city or region, or for customers who already know you from Instagram, TikTok or word of mouth. For parcels sent across France, do not count on pickup points and lockers to collect the money for you.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en France ?', en: 'Who is Zuri a good fit for in France?' },
        a: {
          fr: 'Pour le vendeur qui livre lui-même, la petite marque qui confirme chaque commande par message, la vente sur Instagram, TikTok et WhatsApp, le retrait chez le vendeur, et les communautés qui vendent leurs produits localement. Si tes clients attendent de payer par carte sur le site, Zuri ne le permet pas encore en France.',
          en: 'For sellers who deliver themselves, small brands that confirm each order by message, selling on Instagram, TikTok and WhatsApp, pickup from the seller, and communities selling their products locally. If your customers expect to pay by card on the site, Zuri does not allow that in France yet.',
        },
      },
      {
        q: { fr: 'Et si je veux vendre en Afrique depuis la France ?', en: 'What if I want to sell in Africa from France?' },
        a: {
          fr: 'C’est un autre usage, avec des clients, un stock et des livreurs sur place : Zuri a une page dédiée à la vente vers l’Afrique depuis la France.',
          en: 'That is a different use, with customers, stock and delivery partners on the ground: Zuri has a dedicated page on selling to Africa from France.',
        },
      },
    ],
    sources: [
      { label: 'Banque de France : en 2024, la carte bancaire reste l’instrument de paiement préféré des Français (décembre 2025)', url: 'https://www.banque-france.fr/fr/publications-et-statistiques/publications/en-2024-les-francais-ont-continue-dadopter-des-usages-innovants-dans-leurs-paiements' },
      { label: 'Colissimo : réseau de points de retrait en France (bureaux de poste, relais et consignes Pickup)', url: 'https://www.colissimo.entreprise.laposte.fr/en/colissimo-about-us/our-network-deliver-across-france-and-internationally/our-network-contact-points' },
      { label: 'FashionUnited (AFP) : Mondial Relay passe à 10 000 casiers, étude Geopost sur le retrait en point relais (février 2026)', url: 'https://fashionunited.fr/actualite/retail/avec-10-000-lockers-en-france-mondial-relay-fait-le-pari-de-la-consigne-a-tout-va/2026021240712' },
      { label: 'Service-Public.fr : soldes, deux périodes de quatre semaines par an, mêmes dates en ligne', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F24037' },
    ],
  },
  {
    slug: 'belgique-local',
    iso: 'BE',
    name: { fr: 'Belgique', en: 'Belgium' },
    inName: 'en Belgique',
    region: 'europe-ouest',
    primaryLang: 'fr',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Bruxelles', 'Anvers', 'Gand', 'Liège', 'Charleroi'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    localOf: 'belgique',
    title: {
      fr: 'Vendre en ligne en Belgique : boutique et commandes WhatsApp | Zuri',
      en: 'Sell online in Belgium: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Belgique à des clients d’ici : boutique gratuite en euros, en français ou en néerlandais, confirmation par WhatsApp, zones à Bruxelles.',
      en: 'Sell online to customers in Belgium: free store in euros, in French or Dutch, WhatsApp confirmation and delivery zones around Brussels.',
    },
    h1: {
      fr: 'Vendre en ligne en Belgique, de Bruxelles à Liège et à Anvers',
      en: 'Sell online in Belgium, from Brussels to Liège and Antwerp',
    },
    intro: {
      fr: 'Tu vends à des clients belges via Instagram, TikTok ou WhatsApp et tu veux une vraie boutique, sans site compliqué ? Zuri te donne une page rapide sur téléphone, un formulaire de commande court que tu peux écrire en français ou en néerlandais, et une équipe pour confirmer les commandes. Tes prix s’affichent en euros. Le paiement en ligne n’est pas encore proposé par Zuri en Belgique : Zuri convient surtout si tu livres toi-même, si tu remets en main propre ou si tes clients paient à la réception.',
      en: 'You sell to customers in Belgium through Instagram, TikTok or WhatsApp and want a real store without a complex website? Zuri gives you a page that loads fast on phones, a short order form you can write in French or Dutch, and a team to confirm orders. Your prices show in euros. Online payment is not offered by Zuri in Belgium yet: Zuri fits best if you deliver yourself, hand orders over in person or your customers pay on receipt.',
    },
    market: [
      {
        fr: 'En Belgique, Bancontact est le grand moyen de paiement par carte du pays, en magasin comme en ligne : l’entreprise a compté plus de 2,5 milliards de paiements Bancontact et Payconiq en 2024, dont 382 millions en ligne, faits surtout sur smartphone. Le paiement à la livraison est rare dans le commerce en ligne belge. Il reste possible quand tu livres toi-même ou que le client paie au moment de la remise en main propre.',
        en: 'In Belgium, Bancontact is the country’s main card payment method, in stores and online: the company counted more than 2.5 billion Bancontact and Payconiq payments in 2024, including 382 million online, mostly made on smartphones. Cash on delivery is rare in Belgian online shopping. It still works when you deliver yourself or the customer pays when you hand the order over.',
      },
      {
        fr: 'Pour les colis, bpost, la poste belge, livre à domicile et dans plus de 4 500 points d’enlèvement fin 2025 : bureaux de poste, points poste, points colis et 2 500 distributeurs bbox. Mondial Relay (groupe InPost) propose aussi des points relais et des casiers en Belgique. L’encaissement à la livraison n’y est pas une option courante : vérifie avec ton transporteur avant de promettre un paiement à la réception.',
        en: 'For parcels, bpost, the Belgian postal service, delivers to homes and to more than 4,500 pickup points at the end of 2025: post offices, postal points, parcel points and 2,500 bbox lockers. Mondial Relay (InPost group) also offers pickup points and lockers in Belgium. Collecting payment on delivery is not a common option there: check with your carrier before promising payment on receipt.',
      },
      {
        fr: 'La langue compte : on parle néerlandais en Flandre, français en Wallonie, et Bruxelles est bilingue. Les Belges achètent aussi volontiers sur des sites étrangers, donc une petite boutique se distingue par la proximité : livraison rapide dans ta ville, réponse sur WhatsApp, échange simple.',
        en: 'Language matters: Dutch is spoken in Flanders, French in Wallonia, and Brussels is bilingual. Belgians also readily buy from foreign sites, so a small store stands out through proximity: fast delivery in your city, replies on WhatsApp, easy exchanges.',
      },
      {
        fr: 'Instagram, TikTok et WhatsApp servent à découvrir et à commander, et les ventes entre particuliers passent aussi par des sites de petites annonces et par Vinted. Les temps forts : les soldes de janvier et de juillet (en 2026, le Conseil d’État a jugé les règles belges sur les soldes trop strictes, mais ces deux périodes restent bien ancrées dans les habitudes), le Black Friday, la Saint-Nicolas le 6 décembre, Noël et la fête des mères en mai.',
        en: 'Instagram, TikTok and WhatsApp are used to discover and order, and sales between individuals also go through classified sites and Vinted. Key periods: the January and July sales (in 2026, the Council of State found the Belgian sales rules too strict, but these two periods remain firmly rooted in shopping habits), Black Friday, Saint Nicholas on 6 December, Christmas and Mother’s Day in May.',
      },
    ],
    tips: [
      {
        fr: 'Écris les libellés de ton formulaire dans la langue de tes clients : Zuri te permet de les renommer, en français ou en néerlandais. Si tu vends dans tout le pays, une boutique par langue peut être plus claire.',
        en: 'Write your order form labels in your customers’ language: Zuri lets you rename them, in French or Dutch. If you sell nationwide, one store per language can be clearer.',
      },
      {
        fr: 'Crée des zones par commune ou par région : « Bruxelles », « Brabant », « reste de la Belgique », avec un frais et un délai par zone. La livraison peut être offerte au-dessus d’un montant.',
        en: 'Create zones by municipality or region: “Brussels”, “Brabant”, “rest of Belgium”, each with its own fee and delay. Delivery can be free above a set amount.',
      },
      {
        fr: 'Dis franchement comment on paie : à la réception quand tu livres toi-même. Le paiement en ligne n’est pas encore proposé par Zuri en Belgique, et Bancontact n’est pas disponible sur ta boutique Zuri.',
        en: 'Be upfront about payment: on receipt when you deliver yourself. Online payment is not offered by Zuri in Belgium yet, and Bancontact is not available on your Zuri store.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp avant de partir en tournée : tes closers marquent la commande confirmée ou injoignable, et tu évites les trajets pour rien dans les embouteillages bruxellois.',
        en: 'Confirm each order by WhatsApp before your round: your closers mark orders confirmed or unreachable, and you avoid wasted trips in Brussels traffic.',
      },
      {
        fr: 'Prépare la Saint-Nicolas et Noël avec des packs de 2 ou 3 pièces et un compte à rebours, et la fête des mères avec un code promo.',
        en: 'Prepare Saint Nicholas and Christmas with 2 or 3 piece bundles and a countdown timer, and Mother’s Day with a promo code.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok pour que tes pubs ciblent mieux ta ville ou ta région.',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels so your ads target your city or region better.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, notamment pour cheveux texturés, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and care, including for textured hair, often requested on Instagram and TikTok.' },
      { fr: 'Créations locales : bijoux, déco, textile.', en: 'Local creations: jewellery, home decor, textiles.' },
      { fr: 'Épicerie fine et produits d’une communauté, livrés dans la même ville.', en: 'Fine food and community products, delivered within the same city.' },
      { fr: 'Mode et accessoires de petites marques.', en: 'Fashion and accessories from small brands.' },
      { fr: 'Cadeaux pour la Saint-Nicolas, Noël et la fête des mères.', en: 'Gifts for Saint Nicholas, Christmas and Mother’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Belgique ?', en: 'Can I take online payments with Zuri in Belgium?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Belgique : ni Bancontact, ni carte, ni portefeuille. Tes clients paient à la réception quand tu livres toi-même ou remets la commande en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Belgium yet: no Bancontact, no cards, no wallets. Your customers pay on receipt when you deliver yourself or hand the order over. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose automatiquement quand tu crées ta boutique en choisissant la Belgique.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store and pick Belgium.',
        },
      },
      {
        q: { fr: 'Puis-je faire ma boutique en néerlandais ?', en: 'Can I write my store in Dutch?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire peuvent être écrits en néerlandais ou en français. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be written in Dutch or French. Zuri’s admin interface itself is in French and English.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison marche-t-il en Belgique ?', en: 'Does cash on delivery work in Belgium?' },
        a: {
          fr: 'Il est rare, car les Belges paient surtout avec Bancontact. Il marche quand tu livres toi-même ou pour des clients qui te connaissent déjà. Pour les colis envoyés dans tout le pays, compte plutôt sur un paiement que tu organises en dehors de Zuri.',
          en: 'It is rare, because Belgians mostly pay with Bancontact. It works when you deliver yourself or for customers who already know you. For parcels sent nationwide, plan on a payment you arrange outside Zuri.',
        },
      },
      {
        q: { fr: 'Et si je veux vendre en Afrique depuis la Belgique ?', en: 'What if I want to sell in Africa from Belgium?' },
        a: {
          fr: 'C’est un autre usage, avec des clients et des livreurs sur place : Zuri a une page dédiée à la vente vers l’Afrique depuis la Belgique.',
          en: 'That is a different use, with customers and delivery partners on the ground: Zuri has a dedicated page on selling to Africa from Belgium.',
        },
      },
    ],
    sources: [
      { label: 'Bancontact : plus de 2,5 milliards de paiements Bancontact et Payconiq en 2024, dont 382 millions en ligne', url: 'https://www.bancontact.com/en/news/2-5-billion-payments-with-bancontact-and-payconiq-in-2024-2-5-billion-times-thank-you-for-your-trust-in-us' },
      { label: 'bpost : plus de 4 500 points d’enlèvement, dont 2 500 distributeurs bbox (décembre 2025)', url: 'https://press.bpost.be/bpost-reaches-milestone-of-2500-bboxes-usage-has-doubled' },
      { label: 'Test-Achats : les soldes en Belgique après la décision du Conseil d’État (juin 2026)', url: 'https://www.test-achats.be/famille-prive/soldes/news/soldes-belgique-toute-annee' },
    ],
  },
  {
    slug: 'suisse-local',
    iso: 'CH',
    name: { fr: 'Suisse', en: 'Switzerland' },
    inName: 'en Suisse',
    region: 'europe-ouest',
    primaryLang: 'fr',
    currency: { code: 'CHF', label: { fr: 'franc suisse', en: 'Swiss franc' } },
    cities: ['Zurich', 'Genève', 'Bâle', 'Lausanne', 'Berne'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    localOf: 'suisse',
    title: {
      fr: 'Vendre en ligne en Suisse : boutique en CHF et WhatsApp | Zuri',
      en: 'Sell online in Switzerland: CHF store and WhatsApp | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Suisse à des clients d’ici : boutique gratuite en francs suisses, commande en 30 secondes, confirmation par WhatsApp, zones à Genève et Zurich.',
      en: 'Sell online to customers in Switzerland: free store in Swiss francs, 30 second checkout, WhatsApp confirmation and zones in Geneva and Zurich.',
    },
    h1: {
      fr: 'Vendre en ligne en Suisse, en francs suisses, à tes clients d’ici',
      en: 'Sell online in Switzerland, in Swiss francs, to local customers',
    },
    intro: {
      fr: 'Tu vends en Suisse romande ou alémanique à des clients qui te trouvent sur Instagram, TikTok ou WhatsApp ? Zuri te donne une page rapide sur téléphone, un formulaire de commande en 30 secondes et une équipe pour confirmer chaque commande. Tes prix s’affichent en francs suisses. Point important : les Suisses paient surtout avec TWINT, la carte ou la facture, et le paiement en ligne n’est pas encore proposé par Zuri en Suisse. Zuri convient donc surtout si tu livres toi-même, si tu remets en main propre ou si tu organises le paiement en dehors de Zuri.',
      en: 'You sell in French or German speaking Switzerland to customers who find you on Instagram, TikTok or WhatsApp? Zuri gives you a page that loads fast on phones, a 30 second order form and a team to confirm each order. Your prices show in Swiss francs. Important: Swiss shoppers mostly pay with TWINT, cards or invoice, and online payment is not offered by Zuri in Switzerland yet. So Zuri fits best if you deliver yourself, hand orders over in person or arrange payment outside Zuri.',
    },
    market: [
      {
        fr: 'Selon le Swiss Payment Monitor (Université de Saint-Gall et ZHAW), repris par PostFinance en 2026, le paiement mobile, surtout TWINT, représente la plus grande part des transactions en ligne (37,7 %), devant la carte de crédit (26,3 %), la facture et le virement (18,0 %) et la carte de débit (9,5 %). L’enquête 2025 de la FHNW auprès des commerçants en ligne place pour la première fois TWINT en tête, aux côtés de la carte de crédit.',
        en: 'According to the Swiss Payment Monitor (University of St. Gallen and ZHAW), quoted by PostFinance in 2026, mobile payment, mainly TWINT, makes up the largest share of online transactions (37.7%), ahead of credit cards (26.3%), invoice and bank transfer (18.0%) and debit cards (9.5%). The FHNW 2025 survey of online retailers puts TWINT at the top for the first time, alongside credit cards.',
      },
      {
        fr: 'La facture reste une spécificité suisse : environ 70 % des commerçants en ligne la proposent, avec des délais de paiement de 14 à 30 jours. Le paiement à la livraison, lui, est devenu une niche. Avec Zuri, il n’a de sens que si tu livres toi-même ou remets la commande en main propre.',
        en: 'Invoice payment is a Swiss specialty: about 70% of online retailers offer it, with payment terms of 14 to 30 days. Cash on delivery, on the other hand, has become a niche. With Zuri, it only makes sense if you deliver yourself or hand the order over in person.',
      },
      {
        fr: 'La Poste suisse est le grand réseau de colis du pays, et les opérateurs suisses développent les points de collecte. Le pays a quatre langues nationales : écris ta boutique en français pour la Suisse romande, en allemand pour la Suisse alémanique, ou fais une boutique par langue.',
        en: 'Swiss Post is the country’s main parcel network, and Swiss operators keep expanding collection points. The country has four national languages: write your store in French for French speaking Switzerland, in German for the German speaking part, or run one store per language.',
      },
      {
        fr: 'Instagram, TikTok et WhatsApp sont très utilisés pour découvrir des petites marques, et les ventes entre particuliers passent par des sites de petites annonces. Les temps forts : le Black Friday, Noël, la Saint-Valentin, la fête des mères en mai et les soldes d’hiver et d’été.',
        en: 'Instagram, TikTok and WhatsApp are widely used to discover small brands, and sales between individuals go through classified sites. Key periods: Black Friday, Christmas, Valentine’s Day, Mother’s Day in May and the winter and summer sales.',
      },
    ],
    tips: [
      {
        fr: 'Annonce le mode de paiement dès la page produit : à la réception quand tu livres toi-même, ou un paiement que tu organises en dehors de Zuri. TWINT, la carte et la facture ne sont pas disponibles sur ta boutique Zuri : le paiement en ligne n’est pas encore proposé par Zuri en Suisse.',
        en: 'Show the payment method right on the product page: on receipt when you deliver yourself, or a payment you arrange outside Zuri. TWINT, cards and invoice are not available on your Zuri store: online payment is not offered by Zuri in Switzerland yet.',
      },
      {
        fr: 'Écris tes libellés de formulaire en français ou en allemand selon ta région : Zuri te permet de les renommer.',
        en: 'Write your form labels in French or German depending on your region: Zuri lets you rename them.',
      },
      {
        fr: 'Crée tes zones par canton ou par agglomération (Genève, Vaud, Zurich...) avec un frais et un délai chacune, et offre la livraison au-dessus d’un montant.',
        en: 'Create zones by canton or metro area (Geneva, Vaud, Zurich and so on), each with a fee and delay, and offer free delivery above a set amount.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp ou par téléphone : tes closers passent la commande en confirmée ou injoignable avant que tu ne te déplaces.',
        en: 'Confirm each order by WhatsApp or phone: your closers mark it confirmed or unreachable before you travel.',
      },
      {
        fr: 'Si tu vends des produits d’une communauté (épicerie, cosmétiques, tissus), mets en avant la remise en main propre ou le retrait chez toi : c’est simple, rapide et sans paiement en ligne.',
        en: 'If you sell community products (groceries, cosmetics, fabrics), highlight hand delivery or pickup from you: simple, fast and with no online payment needed.',
      },
      {
        fr: 'Utilise les packs, le compte à rebours et les codes promo pour le Black Friday et Noël, et installe tes pixels Facebook (avec l’API Conversions) et TikTok.',
        en: 'Use bundles, the countdown timer and promo codes for Black Friday and Christmas, and set up your Facebook (with the Conversions API) and TikTok pixels.',
      },
    ],
    productIdeas: [
      { fr: 'Créations artisanales et petites séries : bijoux, déco, papeterie.', en: 'Handmade items and small runs: jewellery, home decor, stationery.' },
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram.', en: 'Cosmetics and skin care, often requested on Instagram.' },
      { fr: 'Épicerie et produits d’une communauté, livrés dans la même ville.', en: 'Groceries and community products, delivered within the same city.' },
      { fr: 'Mode et accessoires de petites marques locales.', en: 'Fashion and accessories from small local brands.' },
      { fr: 'Coffrets cadeaux pour Noël et la fête des mères.', en: 'Gift boxes for Christmas and Mother’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Suisse ?', en: 'Can I take online payments with Zuri in Switzerland?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Suisse : ni TWINT, ni carte, ni facture. Tes clients paient à la réception quand tu livres toi-même ou remets la commande en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Switzerland yet: no TWINT, no cards, no invoice. Your customers pay on receipt when you deliver yourself or hand the order over. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En francs suisses (CHF). Zuri gère le franc suisse et le propose quand tu crées ta boutique en choisissant la Suisse.',
          en: 'In Swiss francs (CHF). Zuri supports the Swiss franc and suggests it when you create your store and pick Switzerland.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison marche-t-il en Suisse ?', en: 'Does cash on delivery work in Switzerland?' },
        a: {
          fr: 'C’est devenu une niche : les Suisses paient surtout avec TWINT, la carte ou la facture. Il reste utile pour une livraison par tes soins dans ta ville ou pour une clientèle qui te connaît déjà.',
          en: 'It has become a niche: Swiss shoppers mostly pay with TWINT, cards or invoice. It is still useful when you deliver yourself in your city or for customers who already know you.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en allemand ou en italien ?', en: 'Can I write my store in German or Italian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface itself is in French and English.',
        },
      },
      {
        q: { fr: 'Et si je veux vendre en Afrique depuis la Suisse ?', en: 'What if I want to sell in Africa from Switzerland?' },
        a: {
          fr: 'C’est un autre usage, avec des clients et des livreurs sur place : Zuri a une page dédiée à la vente vers l’Afrique depuis la Suisse.',
          en: 'That is a different use, with customers and delivery partners on the ground: Zuri has a dedicated page on selling to Africa from Switzerland.',
        },
      },
    ],
    sources: [
      { label: 'PostFinance : quels modes de paiement une boutique en ligne suisse devrait proposer, d’après le Swiss Payment Monitor (juin 2026)', url: 'https://www.postfinance.ch/fr/blog/blog-sur-les-affaires/principales-methodes-paiement.html' },
      { label: 'Handelsverband.swiss : résultats de l’enquête 2025 de la FHNW auprès des e-commerçants (novembre 2025)', url: 'https://handelsverband.swiss/fr/?p=59193' },
      { label: 'La Poste suisse : méthodes de paiement dans le e-commerce suisse (facture, TWINT)', url: 'https://international.post.ch/fr/blog/m%C3%A9thodes-de-paiement-suisse-e-commerce' },
      { label: 'E-commerce Germany : panorama du e-commerce en Suisse (septembre 2025)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-switzerland/' },
    ],
  },
  {
    slug: 'royaume-uni-local',
    iso: 'GB',
    name: { fr: 'Royaume-Uni', en: 'United Kingdom' },
    inName: 'au Royaume-Uni',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'GBP', label: { fr: 'livre sterling', en: 'pound sterling' } },
    cities: ['Londres', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    localOf: 'royaume-uni',
    title: {
      fr: 'Vendre en ligne au Royaume-Uni : boutique en livres et WhatsApp | Zuri',
      en: 'Sell online in the UK: fast store in pounds and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Royaume-Uni à des clients d’ici : boutique gratuite en livres sterling, commande en 30 secondes, confirmation WhatsApp, zones à Londres.',
      en: 'Sell online to customers in the UK: free store in pounds sterling, 30 second checkout, WhatsApp confirmation and delivery zones in London.',
    },
    h1: {
      fr: 'Vendre en ligne au Royaume-Uni, en livres sterling, à tes clients d’ici',
      en: 'Sell online in the UK, in pounds sterling, to local customers',
    },
    intro: {
      fr: 'Tu vends à Londres, Manchester ou Birmingham à des clients qui te trouvent sur Instagram, TikTok ou WhatsApp ? Zuri te donne une page rapide sur téléphone, un formulaire de commande en 30 secondes et une équipe pour confirmer chaque commande. Tes prix s’affichent en livres sterling. Au Royaume-Uni, on paie presque tout par carte ou portefeuille, et le paiement en ligne n’est pas encore proposé par Zuri au Royaume-Uni : Zuri convient surtout si tu livres toi-même, si tu remets en main propre ou si tu organises le paiement en dehors de Zuri.',
      en: 'You sell in London, Manchester or Birmingham to customers who find you on Instagram, TikTok or WhatsApp? Zuri gives you a page that loads fast on phones, a 30 second order form and a team to confirm each order. Your prices show in pounds sterling. In the UK, people pay for almost everything by card or wallet, and online payment is not offered by Zuri in the United Kingdom yet: Zuri fits best if you deliver yourself, hand orders over in person or arrange payment outside Zuri.',
    },
    market: [
      {
        fr: 'Au Royaume-Uni, la carte domine : selon UK Finance, 64 % de tous les paiements du pays se sont faits par carte en 2025, et la carte reste le principal moyen de payer en ligne, directement ou via un portefeuille comme Apple Pay ou Google Pay. PayPal et le paiement différé sont aussi courants : 22 % des adultes ont utilisé le paiement différé au moins une fois en 2025. Le paiement à la livraison est très peu courant. Avec Zuri, il ne fonctionne que si tu livres toi-même ou remets la commande en main propre.',
        en: 'In the UK, cards dominate: according to UK Finance, 64% of all payments in the country were made by card in 2025, and cards remain the main way to pay online, directly or through a wallet such as Apple Pay or Google Pay. PayPal and buy now, pay later are common too: 22% of adults used buy now, pay later at least once in 2025. Cash on delivery is very uncommon. With Zuri, it only works if you deliver yourself or hand the order over in person.',
      },
      {
        fr: 'Pour les colis, Royal Mail, Evri (ex-Hermes UK, qui a racheté en 2025 les activités colis de DHL au Royaume-Uni) et DPD sont des noms connus, et InPost, qui a racheté Yodel en 2025, a installé des milliers de casiers dans le pays. Ne compte pas sur eux pour encaisser le prix de la commande à la livraison : vérifie les options de ton transporteur.',
        en: 'For parcels, Royal Mail, Evri (formerly Hermes UK, which bought DHL’s UK parcel business in 2025) and DPD are familiar names, and InPost, which bought Yodel in 2025, has installed thousands of lockers across the country. Do not count on them to collect the order price on delivery: check your carrier’s options.',
      },
      {
        fr: 'Instagram, TikTok et WhatsApp servent à découvrir et à commander auprès de petites marques, et la seconde main passe par Vinted, Depop ou Facebook Marketplace. Une boutique Zuri donne un lien propre à mettre dans ta bio, avec un formulaire court plutôt qu’une longue conversation.',
        en: 'Instagram, TikTok and WhatsApp are used to discover and order from small brands, and second hand goes through Vinted, Depop or Facebook Marketplace. A Zuri store gives you a clean link for your bio, with a short form instead of a long chat.',
      },
      {
        fr: 'Les temps forts : le Black Friday et le Cyber Monday, Noël et les soldes du Boxing Day, la Saint-Valentin, Mothering Sunday (la fête des mères, en mars ou début avril) et la rentrée de septembre.',
        en: 'Key periods: Black Friday and Cyber Monday, Christmas and the Boxing Day sales, Valentine’s Day, Mothering Sunday (in March or early April) and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Écris sur ta page comment on paie : à la réception quand tu livres toi-même, ou un paiement que tu organises en dehors de Zuri. Le paiement en ligne n’est pas encore proposé par Zuri au Royaume-Uni : dis-le clairement, les clients britanniques s’attendent souvent à payer par carte.',
        en: 'State on your page how people pay: on receipt when you deliver yourself, or a payment you arrange outside Zuri. Online payment is not offered by Zuri in the United Kingdom yet: say so clearly, as UK customers often expect to pay by card.',
      },
      {
        fr: 'Crée tes zones par code postal ou par quartier (par exemple « Londres zone 1 à 3 », « Grand Londres », « reste du pays ») avec un frais et un délai chacune.',
        en: 'Create zones by postcode area or district (for example “London zones 1 to 3”, “Greater London”, “rest of the UK”), each with its own fee and delay.',
      },
      {
        fr: 'Demande le code postal complet dans ton formulaire : au Royaume-Uni, il situe l’adresse très précisément et t’aide à organiser tes tournées.',
        en: 'Ask for the full postcode in your form: in the UK, it pins down the address very precisely and helps you plan your rounds.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp : tes closers la passent en confirmée ou injoignable, et tu ne te déplaces que pour des clients joignables.',
        en: 'Confirm each order on WhatsApp: your closers mark it confirmed or unreachable, and you only travel for customers you can reach.',
      },
      {
        fr: 'Pour le Black Friday et Noël, prépare des packs de 2 ou 3 pièces, un compte à rebours et la popup de ventes récentes.',
        en: 'For Black Friday and Christmas, prepare 2 or 3 piece bundles, a countdown timer and the recent sales popup.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok, et exporte tes commandes en CSV pour préparer tes envois.',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels, and export your orders to CSV to prepare shipments.',
      },
    ],
    productIdeas: [
      { fr: 'Soins des cheveux et de la peau, souvent demandés sur TikTok et Instagram.', en: 'Hair and skin care, often requested on TikTok and Instagram.' },
      { fr: 'Mode et accessoires de petites marques, en séries limitées.', en: 'Fashion and accessories from small brands, in limited runs.' },
      { fr: 'Épicerie et produits d’une communauté, livrés dans la même ville.', en: 'Groceries and community products, delivered within the same city.' },
      { fr: 'Créations artisanales : bougies, bijoux, déco.', en: 'Handmade items: candles, jewellery, home decor.' },
      { fr: 'Coffrets cadeaux pour Noël, la Saint-Valentin et Mothering Sunday.', en: 'Gift boxes for Christmas, Valentine’s Day and Mothering Sunday.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Royaume-Uni ?', en: 'Can I take online payments with Zuri in the United Kingdom?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri au Royaume-Uni : ni carte, ni portefeuille. Tes clients paient à la réception quand tu livres toi-même ou remets la commande en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in the United Kingdom yet: no cards, no wallets. Your customers pay on receipt when you deliver yourself or hand the order over. If you ask for a deposit or a bank transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En livres sterling (GBP). Zuri gère la livre sterling et la propose quand tu crées ta boutique en choisissant le Royaume-Uni.',
          en: 'In pounds sterling (GBP). Zuri supports the pound and suggests it when you create your store and pick the United Kingdom.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison marche-t-il au Royaume-Uni ?', en: 'Does cash on delivery work in the UK?' },
        a: {
          fr: 'Très peu : les Britanniques paient presque tout par carte ou portefeuille. Il reste possible quand tu livres toi-même, par exemple dans ton quartier ou ta ville, à des clients qui te connaissent.',
          en: 'Hardly: people in the UK pay for almost everything by card or wallet. It is still possible when you deliver yourself, for example in your area or city, to customers who know you.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens au Royaume-Uni ?', en: 'Who is Zuri a good fit for in the UK?' },
        a: {
          fr: 'Pour le vendeur qui livre lui-même, la petite marque qui vend sur Instagram, TikTok et WhatsApp et confirme chaque commande par message, le retrait chez le vendeur et les communautés qui vendent localement. Si tes clients attendent la carte sur le site, Zuri ne la propose pas encore au Royaume-Uni.',
          en: 'For sellers who deliver themselves, small brands selling on Instagram, TikTok and WhatsApp that confirm each order by message, pickup from the seller and communities selling locally. If your customers expect to pay by card on the site, Zuri does not offer that in the UK yet.',
        },
      },
      {
        q: { fr: 'Et si je veux vendre en Afrique depuis le Royaume-Uni ?', en: 'What if I want to sell in Africa from the UK?' },
        a: {
          fr: 'C’est un autre usage, avec des clients et des livreurs sur place : Zuri a une page dédiée à la vente vers l’Afrique depuis le Royaume-Uni.',
          en: 'That is a different use, with customers and delivery partners on the ground: Zuri has a dedicated page on selling to Africa from the UK.',
        },
      },
    ],
    sources: [
      { label: 'UK Finance : UK Payment Markets 2026 (cartes, portefeuilles, paiement différé, données 2025)', url: 'https://www.ukfinance.org.uk/system/files/2026-08/PaymentMarketsReport_2026Summary.pdf' },
      { label: 'CMA (autorité britannique de la concurrence) : rachat de DHL eCommerce UK par Evri, autorisé le 4 septembre 2025', url: 'https://www.gov.uk/cma-cases/evri-slash-dhl-merger-inquiry' },
      { label: 'Retail Gazette : InPost rachète Yodel (avril 2025)', url: 'https://www.retailgazette.co.uk/blog/2025/04/inpost-acquires-yodel/' },
    ],
  },
  {
    slug: 'italie-local',
    iso: 'IT',
    name: { fr: 'Italie', en: 'Italy' },
    inName: 'en Italie',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Rome', 'Milan', 'Naples', 'Turin', 'Bologne'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    localOf: 'italie',
    title: {
      fr: 'Vendre en ligne en Italie : boutique et commandes WhatsApp | Zuri',
      en: 'Sell online in Italy: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Italie à des clients d’ici : boutique gratuite en euros, formulaire en italien, confirmation WhatsApp, contrassegno possible par la poste.',
      en: 'Sell online to customers in Italy: free store in euros, form in Italian, WhatsApp confirmation, contrassegno possible through the post.',
    },
    h1: {
      fr: 'Vendre en ligne en Italie, à tes clients de Milan, Rome ou Naples',
      en: 'Sell online in Italy to customers in Milan, Rome or Naples',
    },
    intro: {
      fr: 'Tu vends en Italie à des clients qui te trouvent sur Instagram, TikTok ou WhatsApp ? Zuri te donne une page rapide sur téléphone, un formulaire de commande en 30 secondes que tu peux écrire en italien, et une équipe pour confirmer chaque commande. Tes prix s’affichent en euros. La grande majorité des achats en ligne italiens sont payés à la commande, et le paiement en ligne n’est pas encore proposé par Zuri en Italie. Le contrassegno, le paiement à la livraison, existe encore via Poste Italiane, et reste pratique quand tu livres toi-même.',
      en: 'You sell in Italy to customers who find you on Instagram, TikTok or WhatsApp? Zuri gives you a page that loads fast on phones, a 30 second order form you can write in Italian, and a team to confirm each order. Your prices show in euros. Most Italian online purchases are paid when ordering, and online payment is not offered by Zuri in Italy yet. Contrassegno, cash on delivery, still exists through Poste Italiane, and stays handy when you deliver yourself.',
    },
    market: [
      {
        fr: 'Selon l’étude NetRetail 2025 de Netcomm, 89 % des achats en ligne en Italie sont payés au moment de la commande, et 11 % seulement à la livraison, au retrait ou au moment d’utiliser le service. Le portefeuille numérique est parmi les outils les plus utilisés (30,8 %), et le paiement en espèces à la livraison recule. Le contrassegno est donc minoritaire, mais il reste connu, surtout pour un premier achat chez une petite boutique.',
        en: 'According to Netcomm’s NetRetail 2025 study, 89% of online purchases in Italy are paid when ordering, and only 11% on delivery, at pickup or when using the service. Digital wallets are among the most used tools (30.8%), and cash on delivery is declining. Contrassegno is therefore a minority, but it is still familiar, especially for a first order from a small store.',
      },
      {
        fr: 'Poste Italiane propose l’envoi en contrassegno : le destinataire paie au facteur ou au bureau de poste, et les frais du service sont à la charge de l’expéditeur (3,05 € par envoi pour un reversement sur compte postal, selon la grille publiée). D’autres transporteurs proposent aussi le contrassegno : compare les frais et le délai de reversement.',
        en: 'Poste Italiane offers contrassegno shipping: the recipient pays the postal worker or at the post office, and the service fee is paid by the sender (€3.05 per shipment for payment to a postal account, according to the published price list). Other carriers also offer contrassegno: compare fees and payout times.',
      },
      {
        fr: 'La livraison hors domicile progresse vite : d’après la même étude Netcomm, elle est passée de 7,3 % des achats de produits en ligne en 2018 à 22,5 % en 2025, avec des points de retrait et des casiers, dont ceux d’InPost. Pense à proposer une zone « retrait » si tu as un point fixe.',
        en: 'Out of home delivery is growing fast: according to the same Netcomm study, it rose from 7.3% of online product purchases in 2018 to 22.5% in 2025, with pickup points and lockers, including InPost’s. Consider offering a “pickup” zone if you have a fixed location.',
      },
      {
        fr: 'Instagram, TikTok et WhatsApp sont les lieux naturels pour vendre à des clients locaux, et les ventes entre particuliers passent par Subito ou Vinted. Les temps forts : les soldes d’hiver et d’été (saldi, à des dates fixées par chaque région), le Black Friday, Noël, la Befana le 6 janvier, la Saint-Valentin et la fête des mères en mai.',
        en: 'Instagram, TikTok and WhatsApp are the natural places to sell to local customers, and sales between individuals go through Subito or Vinted. Key periods: the winter and summer sales (saldi, on dates set by each region), Black Friday, Christmas, the Befana on 6 January, Valentine’s Day and Mother’s Day in May.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta boutique et les libellés du formulaire en italien : Zuri te permet de les renommer. Ajoute un champ « citofono » (nom sur l’interphone) : dans les immeubles, c’est ce qui évite un passage pour rien.',
        en: 'Write your store and form labels in Italian: Zuri lets you rename them. Add a “citofono” field (name on the intercom): in apartment buildings, it saves wasted trips.',
      },
      {
        fr: 'Si tu proposes le contrassegno via la poste ou un transporteur, confirme chaque commande par WhatsApp ou par téléphone avant l’envoi : tes closers passent la commande en confirmée ou injoignable, et tu limites les colis refusés.',
        en: 'If you offer contrassegno through the post or a carrier, confirm each order by WhatsApp or phone before shipping: your closers mark it confirmed or unreachable, and you limit refused parcels.',
      },
      {
        fr: 'Sois clair sur le paiement : à la livraison (contrassegno) ou à la remise en main propre. Le paiement en ligne n’est pas encore proposé par Zuri en Italie : la carte et les portefeuilles ne sont pas disponibles sur ta boutique Zuri.',
        en: 'Be clear about payment: on delivery (contrassegno) or on hand delivery. Online payment is not offered by Zuri in Italy yet: cards and wallets are not available on your Zuri store.',
      },
      {
        fr: 'Crée des zones par ville et par région, avec une zone à part pour les îles (Sicile, Sardaigne) où les délais sont plus longs, et offre la livraison au-dessus d’un montant.',
        en: 'Create zones by city and region, with a separate zone for the islands (Sicily, Sardinia) where delays are longer, and offer free delivery above a set amount.',
      },
      {
        fr: 'Intègre les frais du contrassegno dans ton prix ou dans ton frais de livraison, et utilise un pack de 2 ou 3 pièces pour les absorber.',
        en: 'Build the contrassegno fee into your price or delivery fee, and use a 2 or 3 piece bundle to absorb it.',
      },
      {
        fr: 'Prépare Noël, la Befana et la fête des mères avec des codes promo et un compte à rebours, et installe tes pixels Facebook (avec l’API Conversions) et TikTok.',
        en: 'Prepare Christmas, the Befana and Mother’s Day with promo codes and a countdown timer, and set up your Facebook (with the Conversions API) and TikTok pixels.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and skin care, often requested on Instagram and TikTok.' },
      { fr: 'Mode et accessoires de petites marques.', en: 'Fashion and accessories from small brands.' },
      { fr: 'Créations artisanales : bijoux, céramique, maroquinerie.', en: 'Handmade items: jewellery, ceramics, leather goods.' },
      { fr: 'Épicerie et produits d’une communauté, livrés dans la même ville.', en: 'Groceries and community products, delivered within the same city.' },
      { fr: 'Accessoires téléphone et petits gadgets qui se montrent bien en vidéo.', en: 'Phone accessories and small gadgets that show well on video.' },
      { fr: 'Cadeaux pour Noël, la Befana et la fête des mères.', en: 'Gifts for Christmas, the Befana and Mother’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Italie ?', en: 'Can I take online payments with Zuri in Italy?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Italie : ni carte, ni portefeuille. Tes clients paient à la livraison (contrassegno, via la poste ou un transporteur qui te reverse l’argent) ou à la remise en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Italy yet: no cards, no wallets. Your customers pay on delivery (contrassegno, through the post or a carrier that pays you back) or on hand delivery. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose automatiquement quand tu crées ta boutique en choisissant l’Italie.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store and pick Italy.',
        },
      },
      {
        q: { fr: 'Le contrassegno vaut-il le coup en Italie ?', en: 'Is contrassegno worth it in Italy?' },
        a: {
          fr: 'Il est minoritaire, car la plupart des Italiens paient à la commande, mais il rassure une partie des clients face à une boutique qu’ils ne connaissent pas. Compte les frais du service et confirme chaque commande avant l’envoi.',
          en: 'It is a minority, since most Italians pay when ordering, but it reassures part of the market when buying from a store they do not know. Count the service fee and confirm each order before shipping.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en italien ?', en: 'Can I write my store in Italian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface itself is in French and English.',
        },
      },
      {
        q: { fr: 'Et si je veux vendre en Afrique depuis l’Italie ?', en: 'What if I want to sell in Africa from Italy?' },
        a: {
          fr: 'C’est un autre usage, avec des clients et des livreurs sur place : Zuri a une page dédiée à la vente vers l’Afrique depuis l’Italie.',
          en: 'That is a different use, with customers and delivery partners on the ground: Zuri has a dedicated page on selling to Africa from Italy.',
        },
      },
    ],
    sources: [
      { label: 'Toptrade : les tendances de l’étude Netcomm NetRetail 2025 (avril 2025)', url: 'https://toptrade.it/rubriche/tendenze/acquisti-online-i-trend-emersi-dal-netcomm-netretail-2025' },
      { label: 'Poste Italiane : tarifs des envois en contrassegno', url: 'https://www.poste.it/tariffe-invii-in-contrassegno.html' },
      { label: 'Wikipédia : InPost (casiers en Italie et en Espagne)', url: 'https://en.wikipedia.org/wiki/InPost' },
    ],
  },
  {
    slug: 'espagne-local',
    iso: 'ES',
    name: { fr: 'Espagne', en: 'Spain' },
    inName: 'en Espagne',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Madrid', 'Barcelone', 'Valence', 'Séville', 'Bilbao', 'Malaga'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    localOf: 'espagne',
    title: {
      fr: 'Vendre en ligne en Espagne : boutique et commandes WhatsApp | Zuri',
      en: 'Sell online in Spain: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Espagne à des clients d’ici : boutique gratuite en euros, formulaire en espagnol, confirmation par WhatsApp, zones à Madrid et Barcelone.',
      en: 'Sell online to customers in Spain: free store in euros, form in Spanish, WhatsApp confirmation and delivery zones in Madrid and Barcelona.',
    },
    h1: {
      fr: 'Vendre en ligne en Espagne, à tes clients de Madrid, Barcelone ou Valence',
      en: 'Sell online in Spain to customers in Madrid, Barcelona or Valencia',
    },
    intro: {
      fr: 'Tu vends en Espagne à des clients qui te trouvent sur Instagram, TikTok ou WhatsApp ? Zuri te donne une page rapide sur téléphone, un formulaire de commande en 30 secondes que tu peux écrire en espagnol, et une équipe pour confirmer chaque commande. Tes prix s’affichent en euros. Les Espagnols paient surtout par carte, avec PayPal et Bizum, et le paiement en ligne n’est pas encore proposé par Zuri en Espagne. Le contrareembolso existe encore chez Correos, mais il est devenu rare : Zuri convient surtout si tu livres toi-même ou remets en main propre.',
      en: 'You sell in Spain to customers who find you on Instagram, TikTok or WhatsApp? Zuri gives you a page that loads fast on phones, a 30 second order form you can write in Spanish, and a team to confirm each order. Your prices show in euros. People in Spain mostly pay by card, with PayPal and Bizum, and online payment is not offered by Zuri in Spain yet. Contrareembolso still exists with Correos, but it has become rare: Zuri fits best if you deliver yourself or hand orders over in person.',
    },
    market: [
      {
        fr: 'Selon une étude de CTT Express publiée en 2025, 72 % des paiements en ligne en Espagne passent par la carte, PayPal recule à 17 %, Bizum à 4 % et le contrareembolso, le paiement à la livraison, n’en représente plus que 1 %. Il reste une option pour les clients qui veulent voir le produit avant de payer, mais ce n’est plus l’habitude.',
        en: 'According to a CTT Express study published in 2025, 72% of online payments in Spain go by card, PayPal has dropped to 17%, Bizum to 4% and contrareembolso, cash on delivery, is down to just 1%. It remains an option for customers who want to see the product before paying, but it is no longer the habit.',
      },
      {
        fr: 'Correos propose l’envoi contre remboursement (le service « Reembolso ») sur plusieurs de ses produits : le destinataire paie le livreur, et l’argent est reversé à l’expéditeur. D’autres transporteurs proposent aussi ce service. Compare les frais et le délai de reversement avant de l’annoncer.',
        en: 'Correos offers cash on delivery shipping (the “Reembolso” service) on several of its products: the recipient pays the courier, and the money is paid back to the sender. Other carriers offer it too. Compare fees and payout times before you announce it.',
      },
      {
        fr: 'La livraison à domicile domine encore (64 % des acheteurs selon CTT Express), mais 15 % préfèrent les points de proximité et 4 % les casiers, un chiffre appelé à croître. Les adresses espagnoles comptent souvent un étage et une porte (par exemple « 3º B ») : demande-les dans ton formulaire.',
        en: 'Home delivery still leads (64% of shoppers according to CTT Express), but 15% prefer convenience points and 4% use lockers, a figure expected to grow. Spanish addresses often include a floor and door (for example “3º B”): ask for them in your form.',
      },
      {
        fr: 'Instagram, TikTok et WhatsApp sont très utilisés pour vendre localement, et les ventes entre particuliers passent par Wallapop ou Vinted. Les temps forts : les soldes (rebajas) de janvier et de l’été, le Black Friday, Noël et surtout les Rois mages le 6 janvier, la Saint-Valentin et la fête des mères début mai.',
        en: 'Instagram, TikTok and WhatsApp are widely used to sell locally, and sales between individuals go through Wallapop or Vinted. Key periods: the January and summer sales (rebajas), Black Friday, Christmas and above all Three Kings Day on 6 January, Valentine’s Day and Mother’s Day in early May.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta boutique et les libellés du formulaire en espagnol (ou en catalan si tu vends surtout en Catalogne) : Zuri te permet de les renommer. Ajoute un champ « étage et porte ».',
        en: 'Write your store and form labels in Spanish (or Catalan if you mostly sell in Catalonia): Zuri lets you rename them. Add a “floor and door” field.',
      },
      {
        fr: 'Sois clair sur le paiement : à la réception quand tu livres toi-même, ou en contrareembolso via un transporteur qui te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en Espagne : la carte, PayPal et Bizum ne sont pas disponibles sur ta boutique Zuri.',
        en: 'Be clear about payment: on receipt when you deliver yourself, or contrareembolso through a carrier that pays you back. Online payment is not offered by Zuri in Spain yet: cards, PayPal and Bizum are not available on your Zuri store.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp avant l’envoi : tes closers passent la commande en confirmée ou injoignable, ce qui compte encore plus avec le contrareembolso.',
        en: 'Confirm each order on WhatsApp before shipping: your closers mark it confirmed or unreachable, which matters even more with contrareembolso.',
      },
      {
        fr: 'Crée des zones par ville et par province, avec une zone à part pour les Baléares et les Canaries, où les délais et les frais sont différents.',
        en: 'Create zones by city and province, with a separate zone for the Balearic and Canary Islands, where delays and fees differ.',
      },
      {
        fr: 'Prépare les Rois mages autant que Noël : packs de 2 ou 3 pièces, compte à rebours et code promo, avec une date limite de commande claire.',
        en: 'Prepare for Three Kings Day as much as Christmas: 2 or 3 piece bundles, countdown timer and promo code, with a clear order deadline.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok, et active la relance des paniers abandonnés.',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels, and turn on abandoned cart recovery.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and skin care, often requested on Instagram and TikTok.' },
      { fr: 'Mode et accessoires de petites marques.', en: 'Fashion and accessories from small brands.' },
      { fr: 'Créations artisanales : bijoux, céramique, déco.', en: 'Handmade items: jewellery, ceramics, home decor.' },
      { fr: 'Épicerie et produits d’une communauté, livrés dans la même ville.', en: 'Groceries and community products, delivered within the same city.' },
      { fr: 'Accessoires pour l’été et la plage.', en: 'Summer and beach accessories.' },
      { fr: 'Cadeaux pour les Rois mages, Noël et la fête des mères.', en: 'Gifts for Three Kings Day, Christmas and Mother’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Espagne ?', en: 'Can I take online payments with Zuri in Spain?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Espagne : ni carte, ni PayPal, ni Bizum. Tes clients paient à la réception quand tu livres toi-même, ou en contrareembolso via un transporteur qui te reverse l’argent. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Spain yet: no cards, no PayPal, no Bizum. Your customers pay on receipt when you deliver yourself, or by contrareembolso through a carrier that pays you back. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose automatiquement quand tu crées ta boutique en choisissant l’Espagne.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store and pick Spain.',
        },
      },
      {
        q: { fr: 'Le contrareembolso marche-t-il encore en Espagne ?', en: 'Does contrareembolso still work in Spain?' },
        a: {
          fr: 'Il existe toujours chez Correos et d’autres transporteurs, mais il est devenu rare : la plupart des Espagnols paient par carte. Il reste utile pour un client qui ne te connaît pas encore, ou quand tu livres toi-même dans ta ville.',
          en: 'It still exists with Correos and other carriers, but it has become rare: most people in Spain pay by card. It is still useful for a customer who does not know you yet, or when you deliver yourself in your city.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en espagnol ou en catalan ?', en: 'Can I write my store in Spanish or Catalan?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface itself is in French and English.',
        },
      },
      {
        q: { fr: 'Et si je veux vendre en Afrique depuis l’Espagne ?', en: 'What if I want to sell in Africa from Spain?' },
        a: {
          fr: 'C’est un autre usage, avec des clients et des livreurs sur place : Zuri a une page dédiée à la vente vers l’Afrique depuis l’Espagne.',
          en: 'That is a different use, with customers and delivery partners on the ground: Zuri has a dedicated page on selling to Africa from Spain.',
        },
      },
    ],
    sources: [
      { label: 'Cross-Border Magazine : tendances du e-commerce en Espagne et au Portugal, étude flash CTT Express (août 2025)', url: 'https://cross-border-magazine.com/ecommerce-trends-spain-portugal-2025-ctt-flash-study/' },
      { label: 'Packlink : comment envoyer en contre remboursement avec Correos', url: 'https://www.packlink.com/ca-ES/blog/como-enviar-contrarrembolso-con-correos/' },
      { label: 'Marketing4eCommerce : différences de paiement en ligne entre l’Espagne et le Portugal, rapport CTT (janvier 2026)', url: 'https://marketing4ecommerce.net/espana-portugal-diferencias-pagar-online/' },
    ],
  },
]

export const DELIVERY_W3_LOCALES: Record<string, L10n> = {
  'france-local': {
    fr: 'En France, Colissimo, Mondial Relay et DPD livrent à domicile, en point relais ou en casier ; l’encaissement à la livraison n’y est pas une option courante, donc le paiement à la réception passe surtout par ta propre livraison ou la remise en main propre.',
    en: 'In France, Colissimo, Mondial Relay and DPD deliver to homes, pickup points or lockers; collecting payment on delivery is not a common option there, so payment on receipt mostly means delivering yourself or handing the order over in person.',
  },
  'belgique-local': {
    fr: 'En Belgique, bpost livre à domicile et en points d’enlèvement, et Mondial Relay ajoute points relais et casiers. Le paiement à la livraison y est rare : il marche surtout quand tu livres toi-même.',
    en: 'In Belgium, bpost delivers to homes and pickup points, and Mondial Relay adds pickup points and lockers. Cash on delivery is rare there: it mostly works when you deliver yourself.',
  },
  'suisse-local': {
    fr: 'En Suisse, La Poste suisse livre partout et mise sur les points de collecte. Le paiement à la livraison est devenu une niche : les clients paient surtout avec TWINT, la carte ou la facture, donc compte sur ta propre livraison ou la remise en main propre.',
    en: 'In Switzerland, Swiss Post delivers everywhere and focuses on collection points. Cash on delivery has become a niche: customers mostly pay with TWINT, cards or invoice, so rely on your own delivery or hand delivery.',
  },
  'royaume-uni-local': {
    fr: 'Au Royaume-Uni, Royal Mail, Evri, DPD et les casiers InPost couvrent tout le pays, et le paiement à la livraison y est très peu courant : le paiement à la réception passe surtout par ta propre livraison.',
    en: 'In the UK, Royal Mail, Evri, DPD and InPost lockers cover the country, and cash on delivery is very uncommon: payment on receipt mostly means delivering yourself.',
  },
  'italie-local': {
    fr: 'En Italie, Poste Italiane propose le contrassegno (le destinataire paie au facteur ou au bureau de poste), et les points de retrait et casiers progressent. La Sicile et la Sardaigne demandent plus de délai.',
    en: 'In Italy, Poste Italiane offers contrassegno (the recipient pays the postal worker or at the post office), and pickup points and lockers are growing. Sicily and Sardinia take longer.',
  },
  'espagne-local': {
    fr: 'En Espagne, Correos et d’autres transporteurs proposent le contre remboursement, devenu rare, et les points de proximité et casiers progressent. Les Baléares et les Canaries demandent plus de délai.',
    en: 'In Spain, Correos and other carriers offer cash on delivery, which has become rare, and convenience points and lockers are growing. The Balearic and Canary Islands take longer.',
  },
}

export const CITIES_W3_LOCALES: CityData[] = [
  { slug: 'paris', name: 'Paris', country: 'france-local', big: true, areas: ['Le Marais', 'Belleville', 'Montmartre', 'Batignolles', 'Bastille', 'Montparnasse', 'Saint-Denis', 'Montreuil', 'Boulogne-Billancourt', 'Vincennes'], note: { fr: 'Capitale de la France, Paris et sa petite couronne réunissent une très grande partie des acheteurs en ligne du pays et des petites marques qui vendent sur Instagram et TikTok.', en: 'France’s capital, Paris and its inner suburbs gather a very large share of the country’s online shoppers and of the small brands selling on Instagram and TikTok.' }, tip: { fr: 'Sépare Paris intra-muros et la petite couronne (Saint-Denis, Montreuil, Boulogne-Billancourt) dans tes zones. Livrer en voiture coûte cher en temps et en stationnement : le vélo ou les transports en commun marchent souvent mieux pour une remise en main propre, et un point relais ou un casier près de chez le client peut servir pour les envois.', en: 'Separate inner Paris from the inner suburbs (Saint-Denis, Montreuil, Boulogne-Billancourt) in your zones. Delivering by car costs a lot of time and parking: a bike or public transport often works better for hand delivery, and a pickup point or locker near the customer works for parcels.' } },
  { slug: 'lyon', name: 'Lyon', country: 'france-local', areas: ['Presqu’île', 'Croix-Rousse', 'Part-Dieu', 'Confluence', 'Vaise', 'Gerland', 'Villeurbanne', 'Vénissieux', 'Caluire-et-Cuire'], note: { fr: 'Deuxième agglomération de France, Lyon est un grand pôle économique et étudiant, avec une clientèle habituée aux achats sur mobile.', en: 'France’s second largest metro area, Lyon is a major economic and student hub, with customers used to shopping on mobile.' }, tip: { fr: 'Le Rhône et la Saône découpent la ville : regroupe tes livraisons par rive, et fais une zone à part pour Villeurbanne, Vénissieux et Caluire-et-Cuire.', en: 'The Rhône and Saône rivers split the city: group deliveries by bank, and make a separate zone for Villeurbanne, Vénissieux and Caluire-et-Cuire.' } },
  { slug: 'brussels', name: 'Bruxelles', nameEn: 'Brussels', country: 'belgique-local', big: true, areas: ['Ixelles', 'Schaerbeek', 'Anderlecht', 'Molenbeek-Saint-Jean', 'Uccle', 'Etterbeek', 'Saint-Gilles', 'Woluwe-Saint-Lambert', 'Forest', 'Jette'], note: { fr: 'Capitale de la Belgique et région bilingue, Bruxelles est le plus grand marché urbain du pays, avec une population très diverse.', en: 'Belgium’s capital and a bilingual region, Brussels is the country’s largest urban market, with a very diverse population.' }, tip: { fr: 'La région compte 19 communes : crée des zones par groupe de communes (centre et Ixelles, nord avec Schaerbeek et Jette, sud avec Uccle et Forest), et écris ta page en français et en néerlandais si tu vises toute la ville.', en: 'The region has 19 municipalities: create zones by group (centre and Ixelles, north with Schaerbeek and Jette, south with Uccle and Forest), and write your page in French and Dutch if you target the whole city.' } },
  { slug: 'geneva', name: 'Genève', nameEn: 'Geneva', country: 'suisse-local', big: true, areas: ['Plainpalais', 'Eaux-Vives', 'Pâquis', 'Champel', 'Servette', 'Carouge', 'Lancy', 'Meyrin', 'Vernier', 'Onex'], note: { fr: 'Deuxième ville de Suisse et grand centre international, Genève a une clientèle francophone au pouvoir d’achat élevé.', en: 'Switzerland’s second city and a major international centre, Geneva has French speaking customers with high purchasing power.' }, tip: { fr: 'Fais une zone pour la ville (Plainpalais, Eaux-Vives, Pâquis) et une autre pour les communes voisines comme Carouge, Lancy, Meyrin ou Vernier. Le tram et le vélo sont pratiques pour une remise en main propre en centre-ville.', en: 'Make one zone for the city (Plainpalais, Eaux-Vives, Pâquis) and another for nearby municipalities such as Carouge, Lancy, Meyrin or Vernier. Tram and bike are handy for hand delivery in the centre.' } },
  { slug: 'zurich', name: 'Zurich', country: 'suisse-local', big: true, areas: ['Altstadt', 'Enge', 'Wiedikon', 'Aussersihl', 'Seefeld', 'Wipkingen', 'Oerlikon', 'Altstetten', 'Höngg', 'Schwamendingen'], note: { fr: 'Plus grande ville et capitale économique de la Suisse, Zurich est le premier marché du pays, majoritairement germanophone.', en: 'Switzerland’s largest city and economic capital, Zurich is the country’s biggest market, mostly German speaking.' }, tip: { fr: 'Écris ta boutique en allemand pour Zurich, et sépare le centre des quartiers du nord (Oerlikon, Schwamendingen) et de l’ouest (Altstetten, Höngg) dans tes zones.', en: 'Write your store in German for Zurich, and separate the centre from the northern (Oerlikon, Schwamendingen) and western districts (Altstetten, Höngg) in your zones.' } },
  { slug: 'london', name: 'Londres', nameEn: 'London', country: 'royaume-uni-local', big: true, areas: ['Camden', 'Islington', 'Hackney', 'Stratford', 'Brixton', 'Peckham', 'Croydon', 'Tottenham', 'Wembley', 'Ealing'], note: { fr: 'Capitale du Royaume-Uni, Londres est de loin le plus grand marché du pays, avec une population très diverse et beaucoup de petites marques qui vendent sur les réseaux sociaux.', en: 'The UK’s capital, London is by far the country’s largest market, with a very diverse population and many small brands selling on social media.' }, tip: { fr: 'Londres est immense : commence par quelques quartiers proches de toi, découpe tes zones par code postal (N, E, SE, SW, W, NW) et prévois le péage urbain et le stationnement si tu livres en voiture.', en: 'London is huge: start with a few areas close to you, split your zones by postcode area (N, E, SE, SW, W, NW) and factor in the congestion charge and parking if you deliver by car.' } },
  { slug: 'manchester', name: 'Manchester', country: 'royaume-uni-local', areas: ['Northern Quarter', 'Ancoats', 'Chorlton', 'Didsbury', 'Moss Side', 'Salford', 'Trafford', 'Stockport', 'Oldham'], note: { fr: 'Grande ville du nord de l’Angleterre, Manchester est un pôle économique, étudiant et créatif, au cœur d’une vaste agglomération.', en: 'A major city in northern England, Manchester is an economic, student and creative hub at the heart of a large metro area.' }, tip: { fr: 'Le Grand Manchester réunit plusieurs villes : fais une zone pour le centre et les quartiers sud (Chorlton, Didsbury), et une autre pour Salford, Trafford, Stockport et Oldham.', en: 'Greater Manchester spans several towns: make one zone for the centre and southern areas (Chorlton, Didsbury), and another for Salford, Trafford, Stockport and Oldham.' } },
  { slug: 'milan', name: 'Milan', country: 'italie-local', big: true, areas: ['Brera', 'Navigli', 'Porta Romana', 'Isola', 'Città Studi', 'Loreto', 'San Siro', 'Bicocca', 'Sesto San Giovanni', 'Cinisello Balsamo'], note: { fr: 'Capitale économique de l’Italie et ville de la mode, Milan concentre beaucoup d’acheteurs en ligne et de petites marques.', en: 'Italy’s economic capital and fashion city, Milan is home to many online shoppers and small brands.' }, tip: { fr: 'Sépare Milan ville et les communes du nord comme Sesto San Giovanni et Cinisello Balsamo, et demande le nom sur l’interphone (citofono) : la plupart des clients vivent en immeuble.', en: 'Separate Milan city from northern towns such as Sesto San Giovanni and Cinisello Balsamo, and ask for the name on the intercom (citofono): most customers live in apartment buildings.' } },
  { slug: 'rome', name: 'Rome', country: 'italie-local', big: true, areas: ['Prati', 'Trastevere', 'Monti', 'San Giovanni', 'Pigneto', 'Parioli', 'Ostiense', 'Tuscolano', 'EUR', 'Ostia'], note: { fr: 'Capitale et plus grande ville d’Italie, Rome forme un vaste marché étalé, des quartiers historiques jusqu’au littoral d’Ostia.', en: 'Italy’s capital and largest city, Rome is a vast, spread out market, from the historic districts to the Ostia coast.' }, tip: { fr: 'Le centre historique a des zones à circulation limitée : prévois le vélo ou une remise en main propre près d’un arrêt de métro, et une zone à part pour l’EUR et Ostia.', en: 'The historic centre has limited traffic zones: plan for a bike or a hand delivery near a metro stop, and a separate zone for EUR and Ostia.' } },
  { slug: 'madrid', name: 'Madrid', country: 'espagne-local', big: true, areas: ['Centro', 'Salamanca', 'Chamberí', 'Retiro', 'Tetuán', 'Moncloa', 'Carabanchel', 'Vallecas', 'Getafe', 'Alcobendas'], note: { fr: 'Capitale et plus grande ville d’Espagne, Madrid est le premier marché du pays et le cœur de nombreuses entreprises de commerce en ligne.', en: 'Spain’s capital and largest city, Madrid is the country’s biggest market and home to many e-commerce companies.' }, tip: { fr: 'Sépare la ville (Centro, Salamanca, Chamberí) et les communes de la périphérie comme Getafe et Alcobendas, et demande toujours l’étage et la porte.', en: 'Separate the city (Centro, Salamanca, Chamberí) from outlying towns such as Getafe and Alcobendas, and always ask for the floor and door.' } },
  { slug: 'barcelona', name: 'Barcelone', nameEn: 'Barcelona', country: 'espagne-local', big: true, areas: ['Ciutat Vella', 'Eixample', 'Gràcia', 'Sants', 'Les Corts', 'Sarrià-Sant Gervasi', 'Sant Martí', 'Nou Barris', 'L’Hospitalet de Llobregat', 'Badalona'], note: { fr: 'Deuxième ville d’Espagne et capitale de la Catalogne, Barcelone est un grand centre économique, touristique et créatif.', en: 'Spain’s second city and the capital of Catalonia, Barcelona is a major economic, tourist and creative centre.' }, tip: { fr: 'Fais une zone pour la ville et une autre pour L’Hospitalet de Llobregat et Badalona. Le vélo est pratique dans l’Eixample, et une boutique en catalan ou en espagnol parle plus directement aux clients locaux.', en: 'Make one zone for the city and another for L’Hospitalet de Llobregat and Badalona. Bikes are handy in the Eixample, and a store in Catalan or Spanish speaks more directly to local customers.' } },
]
