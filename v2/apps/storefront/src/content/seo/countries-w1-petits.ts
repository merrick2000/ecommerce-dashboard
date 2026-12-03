/**
 * Pages pays « petits marchés » (vague 1) : Cap-Vert, Guinée-Bissau, Guinée équatoriale,
 * Eswatini, Lesotho, Sao Tomé-et-Principe.
 *
 * Règles : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée.
 * Prestataires (zuriPsps) vérifiés en novembre 2026 sur la documentation de chaque prestataire.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

const PAWAPAY_PROVIDERS = { label: 'pawaPay : opérateurs par pays (novembre 2026)', url: 'https://docs.pawapay.io/v2/docs/providers' }
const FEDAPAY_METHODS = { label: 'FedaPay : moyens de paiement par pays', url: 'https://docs.fedapay.com/payment-methods/en/payment-methods-en' }

export const COUNTRIES_W1_PETITS: CountryPage[] = [
  {
    slug: 'cap-vert',
    iso: 'CV',
    name: { fr: 'Cap-Vert', en: 'Cape Verde' },
    inName: 'au Cap-Vert',
    region: 'afrique-ouest',
    primaryLang: 'fr',
    currency: { code: 'CVE', label: { fr: 'escudo cap-verdien (CVE)', en: 'Cape Verdean escudo (CVE)' } },
    cities: ['Praia', 'Mindelo', 'Santa Maria', 'Espargos', 'Assomada'],
    mobileMoney: ['Vinti4 (réseau de cartes et app Televinti4)', 'Pagali'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Cap-Vert : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Cape Verde: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Cap-Vert : boutique gratuite, prix en euros, paiement à la livraison à Praia et Mindelo, zones par île et commandes confirmées par téléphone.',
      en: 'Sell online in Cape Verde: free store, prices in euros, cash on delivery in Praia and Mindelo, delivery zones per island and orders confirmed by phone.',
    },
    h1: {
      fr: 'Vendre en ligne au Cap-Vert, île par île',
      en: 'Sell online in Cape Verde, island by island',
    },
    intro: {
      fr: 'Au Cap-Vert, le marché est petit et réparti sur plusieurs îles, mais les clients sont très présents sur Facebook et habitués aux produits venus d’ailleurs. Avec Zuri, tu montes une page de vente claire, tu affiches tes prix en euros avec le montant en escudos, tu prends les commandes en paiement à la livraison et tu organises tes livraisons par île.',
      en: 'Cape Verde is a small market spread over several islands, but customers are very active on Facebook and used to imported goods. With Zuri, you build a clear sales page, show prices in euros with the escudo amount, take cash on delivery orders and organise deliveries island by island.',
    },
    market: [
      {
        fr: 'Le Cap-Vert est un archipel : Praia (île de Santiago) et Mindelo (São Vicente) concentrent une grande partie des acheteurs, Sal et Boa Vista vivent beaucoup du tourisme. Entre les îles, les colis voyagent par bateau, avec la compagnie CV Interilhas qui a la concession du transport maritime de passagers et de marchandises, ou par avion. Les retards et les annulations de traversée arrivent : annonce des délais prudents pour les autres îles. Le guide commercial américain cite aussi l’absence d’adresses formelles et une logistique chère parmi les freins du commerce en ligne.',
        en: 'Cape Verde is an archipelago: Praia (Santiago island) and Mindelo (São Vicente) hold a large share of buyers, while Sal and Boa Vista live largely from tourism. Between islands, parcels travel by boat, with CV Interilhas holding the concession for passenger and cargo shipping, or by plane. Delays and cancelled crossings happen, so announce careful lead times for other islands. The US commercial guide also lists informal addresses and costly shipping among the brakes on online selling.',
      },
      {
        fr: 'Côté paiement, il n’y a pas de Mobile Money comme en Afrique de l’Ouest francophone. Le réseau interbancaire Vinti4 (cartes, distributeurs, terminaux de paiement et l’app Televinti4) est la référence, et des portefeuilles comme Pagali se développent. Beaucoup de sites étrangers n’acceptent pas les moyens de paiement locaux, ce qui laisse de la place au vendeur local qui encaisse à la livraison ou par virement.',
        en: 'For payments, there is no Mobile Money of the kind found in French-speaking West Africa. The Vinti4 interbank network (cards, ATMs, payment terminals and the Televinti4 app) is the reference, and wallets such as Pagali are growing. Many foreign websites do not accept local payment methods, which leaves room for a local seller who collects on delivery or by bank transfer.',
      },
      {
        fr: 'L’escudo est lié à l’euro par un taux fixe (1 euro = 110,265 escudos), et une grande diaspora vit en Europe et aux États-Unis. Facebook est de loin le premier réseau pour la pub, Instagram suit. On y parle portugais et créole cap-verdien : écris tes pages de vente en portugais pour les clients locaux, et garde le français ou l’anglais pour la diaspora qui commande pour sa famille.',
        en: 'The escudo is tied to the euro at a fixed rate (1 euro = 110.265 escudos), and a large diaspora lives in Europe and the United States. Facebook is by far the main ad network, followed by Instagram. People speak Portuguese and Cape Verdean Creole: write your sales pages in Portuguese for local buyers, and keep French or English for the diaspora ordering for family.',
      },
    ],
    tips: [
      {
        fr: 'L’escudo n’est pas encore géré pour l’affichage sur Zuri : affiche tes prix en euros (EUR), c’est simple puisque le taux est fixe, et donne le montant en escudos dans ta description et au moment de la confirmation.',
        en: 'Zuri does not display escudos yet: price in euros (EUR), which is simple since the rate is fixed, and give the escudo amount in your description and on the confirmation call.',
      },
      {
        fr: 'Crée une zone de livraison par île dans Zuri : Praia et Santiago, Mindelo et São Vicente, Sal, Boa Vista, puis « autres îles ». Pour les envois par bateau ou par avion, demande un acompte par virement avant l’expédition.',
        en: 'Create one delivery zone per island in Zuri: Praia and Santiago, Mindelo and São Vicente, Sal, Boa Vista, then “other islands”. For boat or air shipments, ask for a bank transfer deposit before shipping.',
      },
      {
        fr: 'Le paiement à la livraison fonctionne partout. Pour encaisser en ligne, il faut un prestataire qui couvre le Cap-Vert : aucun des prestataires intégrés à Zuri (FeexPay, FedaPay, PayDunya, pawaPay) ne le couvre aujourd’hui.',
        en: 'Cash on delivery works everywhere. To collect online, you need a provider that covers Cape Verde: none of the providers built into Zuri (FeexPay, FedaPay, PayDunya, pawaPay) covers it today.',
      },
      {
        fr: 'Fais confirmer chaque commande par téléphone ou WhatsApp, avec un point de repère précis : sans adresse formelle, le repère (église, école, pharmacie) évite au livreur de tourner en rond.',
        en: 'Confirm every order by phone or WhatsApp with a precise landmark: without formal addresses, a landmark (church, school, pharmacy) keeps the rider from going in circles.',
      },
      {
        fr: 'Vise aussi la diaspora : une page en français ou en anglais « fais livrer ta famille à Praia ou Mindelo » parle aux Cap-Verdiens de l’étranger, surtout avant Noël et la fête de l’Indépendance du 5 juillet.',
        en: 'Target the diaspora too: a French or English page saying “get it delivered to your family in Praia or Mindelo” speaks to Cape Verdeans abroad, especially before Christmas and Independence Day on 5 July.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et chaussures, souvent importés et recherchés sur Facebook.', en: 'Clothing and shoes, often imported and sought after on Facebook.' },
      { fr: 'Cosmétiques et soins capillaires, une demande régulière quand l’offre locale est limitée.', en: 'Cosmetics and hair care, steady demand when local supply is limited.' },
      { fr: 'Accessoires téléphone et petits gadgets électroniques.', en: 'Phone accessories and small electronic gadgets.' },
      { fr: 'Cadeaux livrés à la famille, commandés par la diaspora pour les fêtes.', en: 'Gifts delivered to family, ordered by the diaspora for holidays.' },
      { fr: 'Produits digitaux (formations, guides en portugais), sans contrainte de bateau ni d’avion.', en: 'Digital products (courses, guides in Portuguese), with no boat or plane involved.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne au Cap-Vert ?', en: 'How do I sell online in Cape Verde?' },
        a: {
          fr: 'Crée ta boutique Zuri avec des prix en euros, ajoute une zone de livraison par île et lance ta pub Facebook vers ta page de vente. Les commandes arrivent en paiement à la livraison, ton équipe les confirme par téléphone et tu suis chaque colis.',
          en: 'Create your Zuri store with prices in euros, add one delivery zone per island and run a Facebook ad to your sales page. Orders come in as cash on delivery, your team confirms them by phone and you track every parcel.',
        },
      },
      {
        q: { fr: 'Peut-on afficher les prix en escudos sur Zuri ?', en: 'Can I show prices in escudos on Zuri?' },
        a: {
          fr: 'Pas encore. Comme l’escudo est lié à l’euro par un taux fixe, le plus simple est d’afficher en euros et d’indiquer le montant en escudos dans le texte et à la confirmation.',
          en: 'Not yet. Since the escudo is tied to the euro at a fixed rate, the simplest option is to price in euros and state the escudo amount in your text and on the confirmation call.',
        },
      },
      {
        q: { fr: 'Comment encaisser en ligne au Cap-Vert ?', en: 'How do I collect payments online in Cape Verde?' },
        a: {
          fr: 'Aucun prestataire intégré à Zuri ne couvre le Cap-Vert pour l’instant. Vends en paiement à la livraison, et pour les autres îles demande un acompte par virement. Zuri n’encaisse pas la carte bancaire.',
          en: 'No provider built into Zuri covers Cape Verde for now. Sell with cash on delivery, and for other islands ask for a bank transfer deposit. Zuri does not process card payments.',
        },
      },
      {
        q: { fr: 'Comment livrer entre les îles du Cap-Vert ?', en: 'How do I deliver between Cape Verde’s islands?' },
        a: {
          fr: 'Les colis partent par bateau ou par avion. Fixe des frais par île, annonce un délai prudent car les traversées peuvent être retardées, et fais payer un acompte avant d’envoyer.',
          en: 'Parcels go by boat or plane. Set fees per island, give a careful lead time since crossings can be delayed, and take a deposit before shipping.',
        },
      },
    ],
    sources: [
      { label: 'trade.gov : Cabo Verde, commerce en ligne', url: 'https://www.trade.gov/country-commercial-guides/cabo-verde-ecommerce' },
      { label: 'Wikipedia : escudo cap-verdien et taux fixe avec l’euro', url: 'https://en.wikipedia.org/wiki/Cape_Verdean_escudo' },
      { label: 'RTP : CV Interilhas et le transport maritime entre les îles', url: 'https://www.rtp.pt/noticias/economia/cv-interilhas-reforca-frota-dos-transportes-maritimos-em-cabo-verde-com-dois-navios_n1312314' },
      { label: 'Expresso das Ilhas : articles sur le réseau Vinti4', url: 'https://expressodasilhas.cv/topico/rede-vinti4' },
      PAWAPAY_PROVIDERS,
    ],
  },
  {
    slug: 'guinee-bissau',
    iso: 'GW',
    name: { fr: 'Guinée-Bissau', en: 'Guinea-Bissau' },
    inName: 'en Guinée-Bissau',
    region: 'afrique-ouest',
    primaryLang: 'fr',
    currency: { code: 'XOF', label: { fr: 'franc CFA (XOF)', en: 'West African CFA franc (XOF)' } },
    cities: ['Bissau', 'Bafatá', 'Gabú', 'Canchungo'],
    mobileMoney: ['Orange Money', 'Telecel Money (ex MTN Mobile Money)'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Guinée-Bissau : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Guinea-Bissau: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Guinée-Bissau : boutique gratuite en francs CFA, paiement à la livraison à Bissau, Orange Money, commandes confirmées par téléphone.',
      en: 'Sell online in Guinea-Bissau: free store priced in CFA francs, cash on delivery in Bissau, Orange Money, orders confirmed by phone.',
    },
    h1: {
      fr: 'Vendre en ligne en Guinée-Bissau, en francs CFA',
      en: 'Sell online in Guinea-Bissau, priced in CFA francs',
    },
    intro: {
      fr: 'En Guinée-Bissau, le commerce en ligne est encore jeune et se fait surtout sur Facebook et WhatsApp. Le pays utilise le franc CFA (XOF), géré par Zuri : tu affiches tes prix directement en francs CFA, tu reçois les commandes en paiement à la livraison et ton équipe les confirme par téléphone avant de livrer.',
      en: 'In Guinea-Bissau, online selling is still young and happens mostly on Facebook and WhatsApp. The country uses the CFA franc (XOF), which Zuri supports: you price directly in CFA francs, take cash on delivery orders and your team confirms them by phone before delivery.',
    },
    market: [
      {
        fr: 'Bissau concentre l’essentiel des acheteurs en ligne. Bafatá et Gabú, à l’est, sont les autres villes importantes, reliées à la capitale par la route. C’est un petit marché : la confiance se gagne par le bouche à oreille, et un client satisfait à Bissau t’en ramène d’autres.',
        en: 'Bissau holds most online buyers. Bafatá and Gabú, in the east, are the other main towns, linked to the capital by road. It is a small market: trust is built by word of mouth, and one happy customer in Bissau brings you others.',
      },
      {
        fr: 'Orange Money est le grand portefeuille mobile du pays. MTN a quitté le marché en 2024 en cédant sa filiale à Telecel, qui propose son propre service d’argent mobile. Le paiement à la livraison reste le choix par défaut pour un premier achat, et beaucoup de clients paient le livreur en espèces ou par Orange Money.',
        en: 'Orange Money is the country’s main mobile wallet. MTN left the market in 2024 by selling its subsidiary to Telecel, which runs its own mobile money service. Cash on delivery is still the default for a first purchase, and many customers pay the rider in cash or with Orange Money.',
      },
      {
        fr: 'On parle portugais et surtout créole dans la rue, et le français est compris par une partie des commerçants grâce aux échanges avec le Sénégal et la Guinée voisins. Une vidéo simple, en créole ou en portugais, qui montre le vrai produit et son prix, parle mieux qu’un visuel de catalogue.',
        en: 'People speak Portuguese and mostly Creole on the street, and some traders understand French thanks to trade with neighbouring Senegal and Guinea. A simple video in Creole or Portuguese, showing the real product and its price, works better than a catalog picture.',
      },
    ],
    tips: [
      {
        fr: 'Affiche tes prix en francs CFA (XOF) dans Zuri, avec des frais de livraison par zone : centre de Bissau, quartiers périphériques, puis une zone « intérieur » pour Bafatá et Gabú avec acompte.',
        en: 'Price in CFA francs (XOF) in Zuri, with delivery fees per zone: central Bissau, outer districts, then an “inland” zone for Bafatá and Gabú with a deposit.',
      },
      {
        fr: 'Le paiement à la livraison fonctionne partout. Pour encaisser en ligne, il faut un prestataire qui couvre la Guinée-Bissau : aucun des prestataires intégrés à Zuri ne la couvre aujourd’hui. Tu peux en revanche accepter un paiement Orange Money direct au moment de la livraison.',
        en: 'Cash on delivery works everywhere. To collect online, you need a provider that covers Guinea-Bissau: none of the providers built into Zuri covers it today. You can still accept a direct Orange Money payment at the door.',
      },
      {
        fr: 'Appelle chaque commande dans l’heure et note un point de repère. Avec les closers dans Zuri, chaque commande est attribuée et passe en confirmée ou injoignable.',
        en: 'Call every order within the hour and write down a landmark. With closers in Zuri, each order is assigned and marked confirmed or unreachable.',
      },
      {
        fr: 'Écris ta page en portugais, ou au moins tes titres et ton formulaire. Les clients remplissent plus facilement un formulaire dans une langue qu’ils lisent tous les jours.',
        en: 'Write your page in Portuguese, or at least the headlines and the order form. Customers fill in a form more easily in a language they read every day.',
      },
      {
        fr: 'Prépare la fête de l’Indépendance du 24 septembre et la fin d’année : lance tes pubs avant le pic et garde un petit stock à Bissau pour livrer vite.',
        en: 'Plan for Independence Day on 24 September and the end of the year: launch ads before the peak and keep a small stock in Bissau to deliver fast.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements, pagnes et chaussures, souvent achetés avant les fêtes.', en: 'Clothing, wax prints and shoes, often bought before holidays.' },
      { fr: 'Cosmétiques, parfums et soins capillaires.', en: 'Cosmetics, perfumes and hair care.' },
      { fr: 'Accessoires téléphone, power banks et lampes rechargeables.', en: 'Phone accessories, power banks and rechargeable lamps.' },
      { fr: 'Petit matériel de cuisine facile à montrer en vidéo.', en: 'Small kitchen tools that are easy to show on video.' },
      { fr: 'Produits pour bébé, appréciés des parents qui veulent éviter le marché.', en: 'Baby products, valued by parents who want to avoid the market.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Guinée-Bissau ?', en: 'How do I sell online in Guinea-Bissau?' },
        a: {
          fr: 'Crée ta boutique Zuri en francs CFA, règle tes zones de livraison à Bissau et diffuse ta page sur Facebook et WhatsApp. Les commandes arrivent en paiement à la livraison et tu les confirmes par téléphone avant d’envoyer le livreur.',
          en: 'Create your Zuri store in CFA francs, set delivery zones in Bissau and share your page on Facebook and WhatsApp. Orders arrive as cash on delivery and you confirm them by phone before sending the rider.',
        },
      },
      {
        q: { fr: 'Zuri gère-t-il le franc CFA de Guinée-Bissau ?', en: 'Does Zuri support Guinea-Bissau’s CFA franc?' },
        a: {
          fr: 'Oui. La Guinée-Bissau utilise le franc CFA d’Afrique de l’Ouest (XOF), le même qu’au Sénégal ou en Côte d’Ivoire, et Zuri l’affiche directement.',
          en: 'Yes. Guinea-Bissau uses the West African CFA franc (XOF), the same as Senegal or Côte d’Ivoire, and Zuri displays it directly.',
        },
      },
      {
        q: { fr: 'Comment encaisser par Orange Money en Guinée-Bissau ?', en: 'How do I accept Orange Money in Guinea-Bissau?' },
        a: {
          fr: 'Aucun prestataire intégré à Zuri ne couvre encore la Guinée-Bissau pour le paiement en ligne. Le client peut toutefois te payer par Orange Money directement à la livraison, et tu passes la commande en payée dans Zuri.',
          en: 'No provider built into Zuri covers Guinea-Bissau for online payments yet. The customer can still pay you with Orange Money directly on delivery, and you mark the order as paid in Zuri.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Guinée-Bissau ?', en: 'Is there a free online store builder in Guinea-Bissau?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes. Tu paies seulement ta pub et ta livraison.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales. You only pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'TechCabal : MTN cède sa filiale de Guinée-Bissau à Telecel (août 2024)', url: 'https://techcabal.com/2024/08/07/mtn-guinea-bissau-sale/' },
      { label: 'MIGA : garantie pour Orange Bissau et l’argent mobile (2025)', url: 'https://www.miga.org/project/orange-guinea-bissau-sa-0' },
      PAWAPAY_PROVIDERS,
      FEDAPAY_METHODS,
    ],
  },
  {
    slug: 'guinee-equatoriale',
    iso: 'GQ',
    name: { fr: 'Guinée équatoriale', en: 'Equatorial Guinea' },
    inName: 'en Guinée équatoriale',
    region: 'afrique-centrale',
    primaryLang: 'fr',
    currency: { code: 'XAF', label: { fr: 'franc CFA (XAF)', en: 'Central African CFA franc (XAF)' } },
    cities: ['Malabo', 'Bata', 'Ebebiyín', 'Mongomo'],
    mobileMoney: ['Muni Dinero'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Guinée équatoriale : paiement à la livraison | Zuri',
      en: 'Sell online in Equatorial Guinea: store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Guinée équatoriale : boutique gratuite en francs CFA, paiement à la livraison à Malabo et Bata, commandes confirmées par téléphone.',
      en: 'Sell online in Equatorial Guinea: free store priced in CFA francs, cash on delivery in Malabo and Bata, orders confirmed by phone.',
    },
    h1: {
      fr: 'Vendre en ligne en Guinée équatoriale, de Malabo à Bata',
      en: 'Sell online in Equatorial Guinea, from Malabo to Bata',
    },
    intro: {
      fr: 'En Guinée équatoriale, presque tout se paie encore en espèces, et le paiement à la livraison est la façon la plus simple de vendre en ligne. Le pays utilise le franc CFA d’Afrique centrale (XAF), géré par Zuri : tu affiches tes prix en francs CFA, tu prends les commandes et tu les fais confirmer avant de livrer.',
      en: 'In Equatorial Guinea, almost everything is still paid in cash, and cash on delivery is the simplest way to sell online. The country uses the Central African CFA franc (XAF), which Zuri supports: you price in CFA francs, take orders and have them confirmed before delivery.',
    },
    market: [
      {
        fr: 'Le pays a deux pôles séparés par la mer : Malabo, la capitale, sur l’île de Bioko, et Bata, la grande ville de la partie continentale. Un colis entre les deux voyage par avion ou par bateau, donc chaque ville se gère comme un marché à part, avec son stock et ses livreurs.',
        en: 'The country has two hubs separated by sea: Malabo, the capital, on Bioko island, and Bata, the main city on the mainland. A parcel between the two travels by plane or boat, so each city works as a separate market, with its own stock and riders.',
      },
      {
        fr: 'Le paiement mobile y est encore peu développé. Muni Dinero, de l’opérateur Muni, sert surtout à recevoir de l’argent et à payer chez des commerçants, et le projet Getesa Money de l’opérateur historique n’avait pas encore vraiment démarré selon la presse régionale en 2026. Pour un vendeur en ligne, le paiement à la livraison en espèces reste donc la base.',
        en: 'Mobile payments are still limited. Muni Dinero, from the operator Muni, is mainly used to receive money and pay some merchants, and the incumbent operator’s Getesa Money project had not really launched according to regional press in 2026. For an online seller, cash on delivery remains the foundation.',
      },
      {
        fr: 'L’espagnol est la langue du quotidien, le français est aussi langue officielle et utile pour les échanges avec le Cameroun et le Gabon voisins. Facebook et WhatsApp sont les canaux naturels pour faire connaître ta boutique. Le marché est petit : mise sur le service, la ponctualité et le bouche à oreille.',
        en: 'Spanish is the everyday language, and French is also an official language, useful for trade with neighbouring Cameroon and Gabon. Facebook and WhatsApp are the natural channels to promote your store. The market is small: focus on service, punctuality and word of mouth.',
      },
    ],
    tips: [
      {
        fr: 'Crée deux zones principales dans Zuri, Malabo et Bata, chacune avec ses frais, et une zone « autres villes » pour Ebebiyín ou Mongomo avec acompte.',
        en: 'Create two main zones in Zuri, Malabo and Bata, each with its own fees, plus an “other towns” zone for Ebebiyín or Mongomo with a deposit.',
      },
      {
        fr: 'Écris ta page de vente en espagnol. Tu peux garder une version française pour les clients venus du Cameroun ou du Gabon, mais l’espagnol touche le plus de monde.',
        en: 'Write your sales page in Spanish. You can keep a French version for customers from Cameroon or Gabon, but Spanish reaches the most people.',
      },
      {
        fr: 'Le paiement à la livraison fonctionne partout. Pour encaisser en ligne, il faut un prestataire qui couvre la Guinée équatoriale : aucun des prestataires intégrés à Zuri ne la couvre aujourd’hui.',
        en: 'Cash on delivery works everywhere. To collect online, you need a provider that covers Equatorial Guinea: none of the providers built into Zuri covers it today.',
      },
      {
        fr: 'Prépare la monnaie : avec des paiements surtout en espèces, un livreur sans monnaie perd des ventes. Arrondis tes prix pour simplifier.',
        en: 'Plan for change: with mostly cash payments, a rider without change loses sales. Round your prices to keep it simple.',
      },
      {
        fr: 'Garde un stock sur place dans chaque ville où tu vends. Faire venir un produit commande par commande depuis l’étranger allonge les délais et fait annuler.',
        en: 'Keep stock on site in each city where you sell. Bringing in products one order at a time from abroad stretches delays and causes cancellations.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements, chaussures et accessoires de mode, souvent importés.', en: 'Clothing, shoes and fashion accessories, often imported.' },
      { fr: 'Parfums, cosmétiques et soins capillaires.', en: 'Perfumes, cosmetics and hair care.' },
      { fr: 'Accessoires téléphone et high-tech (écouteurs, chargeurs, montres connectées).', en: 'Phone and tech accessories (earbuds, chargers, smartwatches).' },
      { fr: 'Petit électroménager et articles pour la maison.', en: 'Small appliances and home items.' },
      { fr: 'Articles pour bébé et pour les enfants à la rentrée.', en: 'Baby items and back to school products for children.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Guinée équatoriale ?', en: 'How do I sell online in Equatorial Guinea?' },
        a: {
          fr: 'Crée ta boutique Zuri en francs CFA, avec une page en espagnol et des zones Malabo et Bata. Diffuse-la sur Facebook et WhatsApp, confirme chaque commande par téléphone et encaisse à la livraison.',
          en: 'Create your Zuri store in CFA francs, with a Spanish page and Malabo and Bata zones. Share it on Facebook and WhatsApp, confirm every order by phone and collect on delivery.',
        },
      },
      {
        q: { fr: 'Zuri gère-t-il le franc CFA de Guinée équatoriale ?', en: 'Does Zuri support Equatorial Guinea’s CFA franc?' },
        a: {
          fr: 'Oui. La Guinée équatoriale utilise le franc CFA d’Afrique centrale (XAF), le même qu’au Cameroun ou au Gabon, et Zuri l’affiche directement.',
          en: 'Yes. Equatorial Guinea uses the Central African CFA franc (XAF), the same as Cameroon or Gabon, and Zuri displays it directly.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser par Mobile Money en Guinée équatoriale ?', en: 'Can I accept Mobile Money in Equatorial Guinea?' },
        a: {
          fr: 'Pas via Zuri pour l’instant : aucun prestataire intégré ne couvre le pays, et le paiement mobile y reste peu répandu. Vends en paiement à la livraison. Zuri n’encaisse pas la carte bancaire.',
          en: 'Not through Zuri for now: no built-in provider covers the country, and mobile payments are still uncommon there. Sell with cash on delivery. Zuri does not process card payments.',
        },
      },
      {
        q: { fr: 'Comment livrer entre Malabo et Bata ?', en: 'How do I deliver between Malabo and Bata?' },
        a: {
          fr: 'Le plus simple est d’avoir un stock dans chaque ville. Sinon, les colis passent par avion ou par bateau : crée une zone à part, annonce un délai honnête et demande un acompte.',
          en: 'The simplest option is to keep stock in each city. Otherwise parcels go by plane or boat: create a separate zone, give an honest lead time and ask for a deposit.',
        },
      },
    ],
    sources: [
      { label: 'Ecomatin : paiement mobile en Guinée équatoriale et projet Getesa Money (2026)', url: 'https://ecomatin.net/paiement-mobile-au-bas-du-classement-en-zone-cemac-la-guinee-equatoriale-relance-le-projet-getesa-money' },
      { label: 'Taptap Send : envoi d’argent vers Muni Dinero', url: 'https://help.taptapsend.com/en/receiving-countries/how-can-i-send-money-to-equatorial-guinea' },
      PAWAPAY_PROVIDERS,
      FEDAPAY_METHODS,
    ],
  },
  {
    slug: 'eswatini',
    iso: 'SZ',
    name: { fr: 'Eswatini', en: 'Eswatini' },
    inName: 'en Eswatini',
    region: 'afrique-australe',
    primaryLang: 'en',
    currency: { code: 'SZL', label: { fr: 'lilangeni (SZL)', en: 'lilangeni (SZL)' } },
    cities: ['Mbabane', 'Manzini', 'Matsapha', 'Nhlangano', 'Siteki'],
    mobileMoney: ['MTN MoMo', 'e-Mali (Eswatini Mobile)'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Eswatini : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Eswatini: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Eswatini : boutique gratuite, paiement à la livraison à Mbabane et Manzini, MTN MoMo et e-Mali à la porte, commandes confirmées.',
      en: 'Sell online in Eswatini: free store, cash on delivery in Mbabane and Manzini, MTN MoMo and e-Mali at the door, orders confirmed by phone.',
    },
    h1: {
      fr: 'Vendre en ligne en Eswatini, de Mbabane à Manzini',
      en: 'Sell online in Eswatini, from Mbabane to Manzini',
    },
    intro: {
      fr: 'En Eswatini, le marché est petit mais les distances sont courtes, et le paiement mobile fait partie du quotidien. Avec Zuri, tu montes une page de vente simple, tu prends les commandes en paiement à la livraison, et ton client peut te payer par MTN MoMo ou e-Mali devant le livreur.',
      en: 'Eswatini is a small market, but distances are short and mobile payments are part of daily life. With Zuri, you build a simple sales page, take cash on delivery orders, and your customer can pay you with MTN MoMo or e-Mali in front of the rider.',
    },
    market: [
      {
        fr: 'Le pays est compact : Mbabane, la capitale, Manzini, le grand centre commercial, et Matsapha, la zone industrielle entre les deux, forment le cœur du marché. Une livraison le jour même ou le lendemain est réaliste dans ce triangle. Nhlangano au sud et Siteki à l’est demandent une tournée à part.',
        en: 'The country is compact: Mbabane, the capital, Manzini, the main commercial hub, and Matsapha, the industrial area between them, form the core of the market. Same day or next day delivery is realistic in this triangle. Nhlangano in the south and Siteki in the east need a separate run.',
      },
      {
        fr: 'MTN MoMo est le portefeuille mobile le plus connu, et e-Mali, d’Eswatini Mobile, permet aussi d’envoyer de l’argent vers les comptes MoMo et les banques. Le guide commercial américain cite ces portefeuilles comme un moteur du commerce en ligne local. Le paiement à la livraison reste rassurant pour un premier achat.',
        en: 'MTN MoMo is the best known mobile wallet, and e-Mali, from Eswatini Mobile, also lets people send money to MoMo wallets and banks. The US commercial guide cites these wallets as a driver of local online commerce. Cash on delivery stays reassuring for a first purchase.',
      },
      {
        fr: 'L’Afrique du Sud est toute proche et beaucoup de clients y comparent les prix ou y font leurs achats. Le lilangeni est à parité avec le rand sud-africain, qui circule aussi dans le pays. Ton avantage, c’est d’être sur place : livraison rapide, pas de frontière, un numéro à appeler. On parle siSwati et anglais.',
        en: 'South Africa is right next door and many customers compare prices or shop there. The lilangeni is at par with the South African rand, which also circulates in the country. Your edge is being local: fast delivery, no border, a number to call. People speak siSwati and English.',
      },
    ],
    tips: [
      {
        fr: 'Le lilangeni n’est pas encore géré pour l’affichage sur Zuri : affiche tes prix en USD et donne le montant en emalangeni dans ta description et pendant l’appel de confirmation.',
        en: 'Zuri does not display the lilangeni yet: price in USD and give the emalangeni amount in your description and during the confirmation call.',
      },
      {
        fr: 'Crée une zone Mbabane, une zone Manzini et Matsapha, puis une zone « reste du pays ». Les frais et les délais sont différents, et le client les voit avant de commander.',
        en: 'Create a Mbabane zone, a Manzini and Matsapha zone, then a “rest of the country” zone. Fees and delays differ, and customers see them before ordering.',
      },
      {
        fr: 'Le paiement à la livraison fonctionne partout. Pour encaisser en ligne, il faut un prestataire qui couvre l’Eswatini : aucun des prestataires intégrés à Zuri ne le couvre aujourd’hui. Le client peut en revanche te payer par MoMo ou e-Mali à la porte.',
        en: 'Cash on delivery works everywhere. To collect online, you need a provider that covers Eswatini: none of the providers built into Zuri covers it today. Customers can still pay you by MoMo or e-Mali at the door.',
      },
      {
        fr: 'Joue sur la proximité face aux boutiques sud-africaines : « livré demain à Manzini, payé à la livraison ». Pas de douane, pas d’attente.',
        en: 'Play on being close compared with South African stores: “delivered tomorrow in Manzini, paid on delivery”. No customs, no waiting.',
      },
      {
        fr: 'Confirme chaque commande par téléphone ou WhatsApp et note un point de repère. Les closers dans Zuri passent chaque commande en confirmée ou injoignable.',
        en: 'Confirm every order by phone or WhatsApp and write down a landmark. Closers in Zuri mark each order as confirmed or unreachable.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et chaussures, en jouant sur la livraison rapide face aux achats en Afrique du Sud.', en: 'Clothing and shoes, playing on fast delivery versus shopping in South Africa.' },
      { fr: 'Cosmétiques, soins de la peau et des cheveux.', en: 'Cosmetics, skin and hair care.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Petit électroménager de cuisine, facile à montrer en vidéo.', en: 'Small kitchen appliances, easy to show on video.' },
      { fr: 'Produits digitaux en anglais (formations, modèles, guides).', en: 'Digital products in English (courses, templates, guides).' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Eswatini ?', en: 'How do I sell online in Eswatini?' },
        a: {
          fr: 'Crée ta boutique Zuri avec des prix en USD et le montant en emalangeni, règle tes zones à Mbabane et Manzini, et lance ta pub Facebook. Les commandes arrivent en paiement à la livraison et ton équipe les confirme.',
          en: 'Create your Zuri store with USD prices and the emalangeni amount, set zones in Mbabane and Manzini, and run a Facebook ad. Orders arrive as cash on delivery and your team confirms them.',
        },
      },
      {
        q: { fr: 'Peut-on afficher les prix en emalangeni sur Zuri ?', en: 'Can I show prices in emalangeni on Zuri?' },
        a: {
          fr: 'Pas encore. Affiche en USD et indique le prix local dans le texte et à la confirmation. Comme le lilangeni est à parité avec le rand, tes clients font le calcul facilement.',
          en: 'Not yet. Price in USD and state the local price in your text and on the confirmation call. Since the lilangeni is at par with the rand, customers do the maths easily.',
        },
      },
      {
        q: { fr: 'Comment encaisser MTN MoMo en Eswatini ?', en: 'How do I accept MTN MoMo in Eswatini?' },
        a: {
          fr: 'Aucun prestataire intégré à Zuri ne couvre l’Eswatini pour le paiement en ligne. Le client peut te payer par MoMo ou e-Mali au moment de la livraison, puis tu passes la commande en payée dans Zuri. Zuri n’encaisse pas la carte bancaire.',
          en: 'No provider built into Zuri covers Eswatini for online payments. The customer can pay you by MoMo or e-Mali on delivery, then you mark the order as paid in Zuri. Zuri does not process card payments.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Eswatini ?', en: 'Is there a free online store builder in Eswatini?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission. Tu paies seulement ta pub et ta livraison.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission. You only pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'trade.gov : Eswatini, commerce en ligne', url: 'https://www.trade.gov/country-commercial-guides/eswatini-ecommerce' },
      { label: 'MTN Eswatini : aide MoMo', url: 'https://www.mtn.co.sz/momo/help/' },
      { label: 'Eswatini Observer : e-Mali et les paiements numériques', url: 'https://www.eswatiniobserver.com/e-mali-expands-digital-payments-eswatini/' },
      { label: 'Wikipedia : lilangeni et parité avec le rand', url: 'https://en.wikipedia.org/wiki/Swazi_lilangeni' },
      PAWAPAY_PROVIDERS,
    ],
  },
  {
    slug: 'lesotho',
    iso: 'LS',
    name: { fr: 'Lesotho', en: 'Lesotho' },
    inName: 'au Lesotho',
    region: 'afrique-australe',
    primaryLang: 'en',
    currency: { code: 'LSL', label: { fr: 'loti (LSL)', en: 'loti (LSL)' } },
    cities: ['Maseru', 'Teyateyaneng', 'Mafeteng', 'Hlotse', 'Mohale’s Hoek'],
    mobileMoney: ['M-Pesa', 'EcoCash'],
    zuriPsps: ['PawaPay'],
    title: {
      fr: 'Vendre en ligne au Lesotho : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Lesotho: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Lesotho : boutique gratuite, paiement à la livraison à Maseru, M-Pesa ou EcoCash à la porte, commandes confirmées.',
      en: 'Sell online in Lesotho: free store, cash on delivery in Maseru, M-Pesa or EcoCash at the door, orders confirmed by phone.',
    },
    h1: {
      fr: 'Vendre en ligne au Lesotho, à Maseru et au-delà',
      en: 'Sell online in Lesotho, in Maseru and beyond',
    },
    intro: {
      fr: 'Au Lesotho, M-Pesa est entré dans les habitudes et beaucoup de clients paient avec leur téléphone. Avec Zuri, tu montes une page de vente claire, tu prends les commandes en paiement à la livraison, et le client règle le livreur en cash ou en M-Pesa.',
      en: 'In Lesotho, M-Pesa is part of daily habits and many customers pay with their phone. With Zuri, you build a clear sales page, take cash on delivery orders, and the customer pays the rider in cash or with M-Pesa.',
    },
    market: [
      {
        fr: 'Maseru, la capitale, concentre la plus grande partie des acheteurs en ligne. Les autres villes, comme Teyateyaneng, Mafeteng ou Hlotse, sont plus petites, et le relief montagneux rend les trajets vers l’intérieur longs. Beaucoup de vendeurs livrent eux-mêmes dans Maseru et envoient le reste par taxi ou par transporteur.',
        en: 'Maseru, the capital, holds most online buyers. Other towns such as Teyateyaneng, Mafeteng or Hlotse are smaller, and the mountainous terrain makes trips inland long. Many sellers deliver themselves in Maseru and send the rest by taxi or courier.',
      },
      {
        fr: 'M-Pesa, de Vodacom Lesotho, domine le paiement mobile, et EcoCash, d’Econet Telecom Lesotho, est l’autre grand portefeuille. Ils servent à envoyer de l’argent, payer des factures et recevoir des salaires. Le client peut payer le livreur par M-Pesa ou EcoCash. Si pawaPay ouvre le Lesotho pour ton compte (à confirmer avec pawaPay), il pourra aussi payer en ligne par Vodacom M-Pesa.',
        en: 'M-Pesa, from Vodacom Lesotho, leads mobile payments, and EcoCash, from Econet Telecom Lesotho, is the other main wallet. Both are used to send money, pay bills and receive salaries. Customers can pay the rider with M-Pesa or EcoCash. If pawaPay opens Lesotho for your account (check with pawaPay), they can also pay online with Vodacom M-Pesa.',
      },
      {
        fr: 'Le pays est entouré par l’Afrique du Sud, d’où arrive une grande partie des produits, et beaucoup de clients y font aussi leurs achats. Le loti est à parité avec le rand, qui circule aussi. Ton avantage face aux boutiques sud-africaines : pas de frontière à passer, une livraison rapide et un vendeur joignable. On parle sesotho et anglais.',
        en: 'The country is surrounded by South Africa, where much of the stock comes from, and many customers shop there too. The loti is at par with the rand, which also circulates. Your edge over South African stores: no border to cross, fast delivery and a seller who answers the phone. People speak Sesotho and English.',
      },
    ],
    tips: [
      {
        fr: 'Affiche tes prix directement en maloti (LSL) sur Zuri. La devise est proposée automatiquement à la création de ta boutique, et tu répètes le montant pendant l’appel de confirmation.',
        en: 'Show your prices directly in maloti (LSL) on Zuri. The currency is suggested automatically when you create your store, and you repeat the amount during the confirmation call.',
      },
      {
        fr: 'Active le paiement à la livraison, c’est le moyen d’encaisser avec Zuri au Lesotho. Pour un acompte M-Pesa sur ton numéro, vérifie la réception en maloti puis confirme la commande à la main.',
        en: 'Turn on cash on delivery, the way to collect with Zuri in Lesotho. For an M-Pesa deposit to your number, check it arrived in maloti, then confirm the order by hand.',
      },
      {
        fr: 'Crée une zone Maseru, une zone « villes proches » et une zone « intérieur et montagne » avec acompte. Les trajets en montagne coûtent cher, ne les facture pas comme une course en ville.',
        en: 'Create a Maseru zone, a “nearby towns” zone and an “inland and mountains” zone with a deposit. Mountain trips are costly, so do not price them like a city run.',
      },
      {
        fr: 'Accepte M-Pesa ou EcoCash à la livraison : le client paie devant le livreur et tu passes la commande en payée dans Zuri.',
        en: 'Accept M-Pesa or EcoCash on delivery: they pay in front of the rider and you mark the order as paid in Zuri.',
      },
      {
        fr: 'Confirme chaque commande par téléphone ou WhatsApp. Avec les closers dans Zuri, les commandes sont attribuées automatiquement et tu vois qui est injoignable.',
        en: 'Confirm every order by phone or WhatsApp. With closers in Zuri, orders are assigned automatically and you see who is unreachable.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements chauds, couvertures et chaussures pour l’hiver, la saison froide étant marquée en altitude.', en: 'Warm clothing, blankets and shoes for winter, since the cold season is sharp at altitude.' },
      { fr: 'Cosmétiques et soins de la peau, notamment contre le froid et le vent.', en: 'Cosmetics and skin care, especially against cold and wind.' },
      { fr: 'Accessoires téléphone, power banks et lampes solaires.', en: 'Phone accessories, power banks and solar lamps.' },
      { fr: 'Petit électroménager et articles de cuisine.', en: 'Small appliances and kitchen items.' },
      { fr: 'Produits digitaux en anglais ou en sesotho (formations, guides).', en: 'Digital products in English or Sesotho (courses, guides).' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne au Lesotho ?', en: 'How do I sell online in Lesotho?' },
        a: {
          fr: 'Crée ta boutique Zuri avec tes prix en maloti, règle tes zones à Maseru et dans les autres villes, puis lance ta pub Facebook. Les commandes arrivent en paiement à la livraison, réglées en cash ou en M-Pesa au livreur.',
          en: 'Create your Zuri store with prices in maloti, set zones in Maseru and other towns, then run a Facebook ad. Orders arrive as cash on delivery, paid in cash or with M-Pesa to the rider.',
        },
      },
      {
        q: { fr: 'Comment encaisser M-Pesa au Lesotho ?', en: 'How do I accept M-Pesa in Lesotho?' },
        a: {
          fr: 'Si pawaPay ouvre le Lesotho pour ton compte (la disponibilité est à confirmer avec pawaPay), branche ce compte dans Zuri (Paramètres, Paiements). Le client peut alors payer en ligne par Vodacom M-Pesa, et l’argent arrive sur ton compte pawaPay, jamais chez Zuri. Sinon, le client paie le livreur en M-Pesa à la réception.',
          en: 'If pawaPay opens Lesotho for your account (availability to be confirmed with pawaPay), connect that account in Zuri (Settings, Payments). Customers can then pay online with Vodacom M-Pesa, and the money lands in your pawaPay account, never with Zuri. Otherwise, the customer pays the rider with M-Pesa on delivery.',
        },
      },
      {
        q: { fr: 'Peut-on afficher les prix en maloti sur Zuri ?', en: 'Can I show prices in maloti on Zuri?' },
        a: {
          fr: 'Oui. Choisis le loti (LSL) à la création de ta boutique : il est proposé automatiquement pour le Lesotho. Le loti étant à parité avec le rand, tes clients s’y retrouvent vite.',
          en: 'Yes. Pick the loti (LSL) when you create your store: it is suggested automatically for Lesotho. Since the loti is at par with the rand, customers follow easily.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit au Lesotho ?', en: 'Is there a free online store builder in Lesotho?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission. Tu paies seulement ta pub et ta livraison.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission. You only pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      PAWAPAY_PROVIDERS,
      { label: 'Econet Telecom Lesotho : EcoCash', url: 'https://etl.co.ls/ecocash/' },
      { label: 'Developing Telecoms : Vodacom Lesotho et M-Pesa', url: 'https://developingtelecoms.com/telecom-technology/financial-services/18253-vodacom-lesotho-opens-m-pesa-access-to-all-smartphone-users.html' },
      { label: 'trade.gov : Lesotho, distribution et canaux de vente', url: 'https://www.trade.gov/country-commercial-guides/lesotho-distribution-and-sales-channels' },
    ],
  },
  {
    slug: 'sao-tome-et-principe',
    iso: 'ST',
    name: { fr: 'Sao Tomé-et-Principe', en: 'São Tomé and Príncipe' },
    inName: 'à Sao Tomé-et-Principe',
    region: 'afrique-centrale',
    primaryLang: 'fr',
    currency: { code: 'STN', label: { fr: 'dobra (STN)', en: 'dobra (STN)' } },
    cities: ['São Tomé', 'Santo António', 'Neves', 'Trindade'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne à Sao Tomé-et-Principe : paiement à la livraison | Zuri',
      en: 'Sell online in São Tomé and Príncipe: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Sao Tomé-et-Principe : boutique gratuite, prix en euros, paiement à la livraison à São Tomé, commandes confirmées par téléphone.',
      en: 'Sell online in São Tomé and Príncipe: free store, prices in euros, cash on delivery in São Tomé, orders confirmed by phone.',
    },
    h1: {
      fr: 'Vendre en ligne à Sao Tomé-et-Principe, simplement',
      en: 'Sell online in São Tomé and Príncipe, simply',
    },
    intro: {
      fr: 'Sao Tomé-et-Principe est l’un des plus petits marchés d’Afrique, et presque tout s’y paie en espèces. C’est justement là qu’une boutique bien tenue fait la différence : avec Zuri, tu présentes tes produits proprement, tu affiches tes prix en euros avec le montant en dobras, et tu encaisses à la livraison après avoir confirmé chaque commande.',
      en: 'São Tomé and Príncipe is one of Africa’s smallest markets, and almost everything is paid in cash. That is exactly where a well run store stands out: with Zuri, you present your products neatly, show prices in euros with the dobra amount, and collect on delivery after confirming every order.',
    },
    market: [
      {
        fr: 'La ville de São Tomé, sur l’île principale, regroupe l’essentiel des clients. L’île de Príncipe, avec Santo António, n’est reliée que par avion ou par bateau : traite-la comme une zone à part, avec des délais plus longs et un paiement avant l’envoi.',
        en: 'São Tomé city, on the main island, holds most customers. Príncipe island, with Santo António, is only reachable by plane or boat: treat it as a separate zone, with longer lead times and payment before shipping.',
      },
      {
        fr: 'Il n’y a pas de Mobile Money au sens habituel : selon une étude du Fonds d’équipement des Nations unies publiée en 2025, les deux opérateurs mobiles, CST et Unitel, ne proposent pas de service d’argent mobile. Les paiements électroniques passent par le réseau bancaire Dobra24 (cartes, distributeurs, terminaux). Pour toi, cela veut dire paiement à la livraison en espèces, ou virement pour les clients bancarisés.',
        en: 'There is no Mobile Money in the usual sense: according to a UN Capital Development Fund study published in 2025, the two mobile operators, CST and Unitel, do not offer mobile money. Electronic payments go through the Dobra24 banking network (cards, ATMs, terminals). For you, that means cash on delivery, or bank transfer for customers with a bank account.',
      },
      {
        fr: 'Le dobra est lié à l’euro par un taux fixe (1 euro = 24,5 dobras), et beaucoup de produits sont importés, souvent du Portugal. On parle portugais : écris ta page en portugais. Facebook et WhatsApp restent les canaux les plus simples pour te faire connaître, et le bouche à oreille compte énormément sur un marché de cette taille.',
        en: 'The dobra is tied to the euro at a fixed rate (1 euro = 24.5 dobras), and many products are imported, often from Portugal. People speak Portuguese: write your page in Portuguese. Facebook and WhatsApp are the simplest channels to get known, and word of mouth matters enormously in a market this size.',
      },
    ],
    tips: [
      {
        fr: 'Le dobra n’est pas encore géré pour l’affichage sur Zuri : affiche tes prix en euros (EUR), c’est simple avec le taux fixe, et donne le montant en dobras dans ta description et à la confirmation.',
        en: 'Zuri does not display dobras yet: price in euros (EUR), which is simple with the fixed rate, and give the dobra amount in your description and on the confirmation call.',
      },
      {
        fr: 'Le paiement à la livraison fonctionne partout. Pour encaisser en ligne, il faut un prestataire qui couvre Sao Tomé-et-Principe : aucun des prestataires intégrés à Zuri ne le couvre aujourd’hui.',
        en: 'Cash on delivery works everywhere. To collect online, you need a provider that covers São Tomé and Príncipe: none of the providers built into Zuri covers it today.',
      },
      {
        fr: 'Crée une zone « ville de São Tomé », une zone « reste de l’île » et une zone « Príncipe » avec paiement avant l’envoi par virement.',
        en: 'Create a “São Tomé city” zone, a “rest of the island” zone and a “Príncipe” zone with payment by bank transfer before shipping.',
      },
      {
        fr: 'Confirme chaque commande par téléphone et prépare la monnaie : avec des paiements surtout en espèces, un livreur sans monnaie rate des ventes.',
        en: 'Confirm every order by phone and plan for change: with mostly cash payments, a rider without change misses sales.',
      },
      {
        fr: 'Fidélise tes clients sur WhatsApp avec des nouveautés et des codes promo. Sur un si petit marché, un client fidèle vaut plus qu’une pub de plus.',
        en: 'Keep customers coming back on WhatsApp with new arrivals and promo codes. In such a small market, a loyal customer is worth more than one more ad.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et chaussures, souvent importés et peu présents en boutique.', en: 'Clothing and shoes, often imported and scarce in shops.' },
      { fr: 'Cosmétiques et parfums.', en: 'Cosmetics and perfumes.' },
      { fr: 'Accessoires téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronic devices.' },
      { fr: 'Articles pour la maison et la cuisine.', en: 'Home and kitchen items.' },
      { fr: 'Produits digitaux en portugais, sans contrainte de transport.', en: 'Digital products in Portuguese, with no shipping involved.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne à Sao Tomé-et-Principe ?', en: 'How do I sell online in São Tomé and Príncipe?' },
        a: {
          fr: 'Crée ta boutique Zuri avec des prix en euros, une page en portugais et des zones de livraison pour la ville, le reste de l’île et Príncipe. Diffuse-la sur Facebook et WhatsApp, confirme chaque commande et encaisse à la livraison.',
          en: 'Create your Zuri store with euro prices, a Portuguese page and delivery zones for the city, the rest of the island and Príncipe. Share it on Facebook and WhatsApp, confirm every order and collect on delivery.',
        },
      },
      {
        q: { fr: 'Peut-on afficher les prix en dobras sur Zuri ?', en: 'Can I show prices in dobras on Zuri?' },
        a: {
          fr: 'Pas encore. Comme le dobra est lié à l’euro par un taux fixe, affiche en euros et indique le montant en dobras dans le texte et à la confirmation.',
          en: 'Not yet. Since the dobra is tied to the euro at a fixed rate, price in euros and state the dobra amount in your text and on the confirmation call.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne à Sao Tomé-et-Principe ?', en: 'Can I collect payments online in São Tomé and Príncipe?' },
        a: {
          fr: 'Pas via Zuri pour l’instant : aucun prestataire intégré ne couvre le pays, et il n’y a pas de Mobile Money local. Vends en paiement à la livraison ou demande un virement. Zuri n’encaisse pas la carte bancaire.',
          en: 'Not through Zuri for now: no built-in provider covers the country, and there is no local Mobile Money. Sell with cash on delivery or ask for a bank transfer. Zuri does not process card payments.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit à Sao Tomé-et-Principe ?', en: 'Is there a free online store builder in São Tomé and Príncipe?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission. Tu paies seulement ta pub et ta livraison.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission. You only pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'UNCDF : évaluation des infrastructures de paiement de Sao Tomé-et-Principe (avril 2025)', url: 'https://migrantmoney.uncdf.org/wp-content/uploads/2025/05/Payment-Infrastructure-Assessment-SaoTome-April2025.pdf' },
      { label: 'Central Banking : accord d’ancrage du dobra à l’euro', url: 'https://www.centralbanking.com/central-banking/news/1495978/sao-tome-signs-euro-anchor-deal' },
      { label: 'Wikipedia : dobra de Sao Tomé-et-Principe', url: 'https://en.wikipedia.org/wiki/S%C3%A3o_Tom%C3%A9_and_Pr%C3%ADncipe_dobra' },
      PAWAPAY_PROVIDERS,
    ],
  },
]

export const DELIVERY_W1_PETITS: Record<string, L10n> = {
  'cap-vert': {
    fr: 'Au Cap-Vert, chaque île est un marché à part : à Praia et Mindelo, la livraison se fait en ville, souvent avec un point de repère faute d’adresse formelle. Entre les îles, les colis voyagent par bateau ou par avion, avec des délais variables, et les vendeurs demandent souvent un acompte.',
    en: 'In Cape Verde, each island is its own market: in Praia and Mindelo, delivery happens in town, often with a landmark since formal addresses are rare. Between islands, parcels travel by boat or plane with variable lead times, and sellers often ask for a deposit.',
  },
  'guinee-bissau': {
    fr: 'En Guinée-Bissau, la plupart des livraisons se font dans Bissau, souvent à moto et avec un point de repère. Pour Bafatá ou Gabú, les colis partent par la route, et un acompte Orange Money avant l’envoi limite les refus.',
    en: 'In Guinea-Bissau, most deliveries happen inside Bissau, often by motorbike and with a landmark. For Bafatá or Gabú, parcels go by road, and an Orange Money deposit before shipping cuts refusals.',
  },
  'guinee-equatoriale': {
    fr: 'En Guinée équatoriale, Malabo (sur l’île de Bioko) et Bata (sur le continent) se gèrent comme deux marchés séparés, chacun avec son stock. Le paiement se fait surtout en espèces à la livraison, et un colis entre les deux villes passe par avion ou par bateau.',
    en: 'In Equatorial Guinea, Malabo (on Bioko island) and Bata (on the mainland) work as two separate markets, each with its own stock. Payment is mostly cash on delivery, and a parcel between the two cities goes by plane or boat.',
  },
  eswatini: {
    fr: 'En Eswatini, le triangle Mbabane, Matsapha, Manzini permet souvent une livraison le jour même ou le lendemain. Beaucoup de clients paient par MTN MoMo ou e-Mali devant le livreur, et les villes plus éloignées comme Nhlangano demandent une tournée à part.',
    en: 'In Eswatini, the Mbabane, Matsapha, Manzini triangle often allows same day or next day delivery. Many customers pay with MTN MoMo or e-Mali in front of the rider, and farther towns such as Nhlangano need a separate run.',
  },
  lesotho: {
    fr: 'Au Lesotho, l’essentiel des livraisons se fait dans Maseru, où beaucoup de clients paient par M-Pesa ou EcoCash à la porte. Vers l’intérieur montagneux, les trajets sont longs et les vendeurs passent souvent par les taxis ou un transporteur, avec paiement avant l’envoi.',
    en: 'In Lesotho, most deliveries happen in Maseru, where many customers pay with M-Pesa or EcoCash at the door. Towards the mountainous interior, trips are long and sellers often use taxis or a courier, with payment before shipping.',
  },
  'sao-tome-et-principe': {
    fr: 'À Sao Tomé-et-Principe, la livraison se concentre dans la ville de São Tomé et se paie surtout en espèces. L’île de Príncipe n’est reliée que par avion ou par bateau : les vendeurs y envoient seulement après paiement.',
    en: 'In São Tomé and Príncipe, delivery is concentrated in São Tomé city and mostly paid in cash. Príncipe island is only reachable by plane or boat, so sellers ship there only after payment.',
  },
}

export const CITIES_W1_PETITS: CityData[] = [
  {
    slug: 'praia',
    name: 'Praia',
    country: 'cap-vert',
    big: true,
    areas: ['Plateau', 'Achada Santo António', 'Palmarejo', 'Fazenda', 'Várzea', 'Achada Grande', 'Terra Branca', 'Tira Chapéu', 'Prainha', 'Safende'],
    note: {
      fr: 'Capitale du Cap-Vert, sur l’île de Santiago, Praia est le premier marché du pays et le point de départ de beaucoup d’envois vers les autres îles.',
      en: 'Cape Verde’s capital, on Santiago island, Praia is the country’s main market and the starting point for many shipments to other islands.',
    },
    tip: {
      fr: 'Les quartiers de Praia sont sur des plateaux séparés par des vallées : regroupe tes livraisons par plateau (Plateau et Fazenda, Achada Santo António et Palmarejo) et demande toujours un point de repère.',
      en: 'Praia’s districts sit on plateaus separated by valleys: group deliveries by plateau (Plateau and Fazenda, Achada Santo António and Palmarejo) and always ask for a landmark.',
    },
  },
  {
    slug: 'bissau',
    name: 'Bissau',
    country: 'guinee-bissau',
    big: true,
    areas: ['Bissau Velho', 'Bairro de Ajuda', 'Bandim', 'Pluba', 'Bairro Militar', 'Antula', 'Cupelon', 'Santa Luzia', 'Missira', 'Belém'],
    note: {
      fr: 'Capitale de la Guinée-Bissau, Bissau concentre l’essentiel des acheteurs en ligne du pays, qui paient surtout en espèces ou par Orange Money.',
      en: 'Guinea-Bissau’s capital, Bissau holds most of the country’s online buyers, who mainly pay in cash or with Orange Money.',
    },
    tip: {
      fr: 'Les adresses se donnent par repères (marché de Bandim, école, mosquée) : ajoute un champ « repère » à ton formulaire et confirme-le pendant l’appel.',
      en: 'Addresses are given by landmarks (Bandim market, school, mosque): add a “landmark” field to your form and confirm it during the call.',
    },
  },
  {
    slug: 'malabo',
    name: 'Malabo',
    country: 'guinee-equatoriale',
    big: true,
    areas: ['Centro', 'Ela Nguema', 'Los Ángeles', 'Caracolas', 'Paraíso', 'Campo Yaundé', 'Semu', 'Malabo II', 'Sipopo', 'Banapá'],
    note: {
      fr: 'Capitale de la Guinée équatoriale, sur l’île de Bioko, Malabo est un marché à part du continent, où la plupart des achats se paient en espèces.',
      en: 'Equatorial Guinea’s capital, on Bioko island, Malabo is a market separate from the mainland, where most purchases are paid in cash.',
    },
    tip: {
      fr: 'Garde ton stock pour Malabo sur l’île : faire venir les produits de Bata ou de l’étranger commande par commande rallonge trop les délais.',
      en: 'Keep your Malabo stock on the island: bringing products from Bata or abroad one order at a time stretches delays too much.',
    },
  },
  {
    slug: 'mbabane',
    name: 'Mbabane',
    country: 'eswatini',
    big: true,
    areas: ['Sidwashini', 'Msunduza', 'Mangwaneni', 'Fonteyn', 'Kent Rock', 'Mahwalala', 'Centre-ville', 'Ezulwini'],
    note: {
      fr: 'Capitale de l’Eswatini, Mbabane est proche de Matsapha et de Manzini, ce qui permet de servir le cœur du pays depuis un même stock.',
      en: 'Eswatini’s capital, Mbabane is close to Matsapha and Manzini, so you can serve the heart of the country from a single stock.',
    },
    tip: {
      fr: 'Propose le paiement MTN MoMo ou e-Mali à la livraison : le client paie devant le livreur, et tu évites de transporter trop d’espèces.',
      en: 'Offer MTN MoMo or e-Mali payment on delivery: the customer pays in front of the rider, and you avoid carrying too much cash.',
    },
  },
  {
    slug: 'maseru',
    name: 'Maseru',
    country: 'lesotho',
    big: true,
    areas: ['Maseru West', 'Ha Thetsane', 'Ha Abia', 'Ha Mabote', 'Lithabaneng', 'Khubetsoana', 'Ha Hoohlo', 'Thamae', 'Ha Tsolo', 'Sea Point'],
    note: {
      fr: 'Capitale du Lesotho, à la frontière sud-africaine, Maseru concentre la plus grande partie des acheteurs en ligne du pays, très habitués à M-Pesa.',
      en: 'Lesotho’s capital, on the South African border, Maseru holds most of the country’s online buyers, who are very used to M-Pesa.',
    },
    tip: {
      fr: 'Mets en avant la livraison rapide dans Maseru face aux achats côté sud-africain, et propose M-Pesa ou EcoCash à la porte.',
      en: 'Highlight fast delivery in Maseru compared with shopping across the South African border, and offer M-Pesa or EcoCash at the door.',
    },
  },
  {
    slug: 'sao-tome',
    name: 'São Tomé',
    country: 'sao-tome-et-principe',
    big: true,
    areas: ['Riboque', 'Pantufo', 'Ponte Graça', 'Madre Deus', 'Boa Morte', 'Campo de Milho', 'Bobô Forro', 'Vila Maria', 'Almeirim', 'Trindade'],
    note: {
      fr: 'Capitale de Sao Tomé-et-Principe, la ville de São Tomé regroupe l’essentiel des clients du pays, qui paient surtout en espèces.',
      en: 'The capital of São Tomé and Príncipe, São Tomé city holds most of the country’s customers, who mainly pay in cash.',
    },
    tip: {
      fr: 'Prévois de la monnaie pour chaque tournée et fixe un frais à part pour Trindade et les localités hors de la ville.',
      en: 'Carry change on every run and set a separate fee for Trindade and places outside the city.',
    },
  },
]
