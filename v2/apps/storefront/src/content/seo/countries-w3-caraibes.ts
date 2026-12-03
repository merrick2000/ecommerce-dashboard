/**
 * Pages pays « vague 3 », Caraïbes : Jamaïque, Trinité-et-Tobago, Haïti.
 * Marchés où l’argent liquide garde une grande place et où beaucoup de petites boutiques vendent par Instagram, Facebook et WhatsApp.
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison quand le vendeur livre lui-même ou passe par un livreur qui encaisse ;
 * paiement en ligne pas encore proposé dans ces pays. MonCash et NatCash (Haïti) ne sont pas encaissés par Zuri.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_CARAIBES: CountryPage[] = [
  {
    slug: 'jamaique',
    iso: 'JM',
    name: { fr: 'Jamaïque', en: 'Jamaica' },
    inName: 'en Jamaïque',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'JMD', label: { fr: 'dollar jamaïcain', en: 'Jamaican dollar' } },
    cities: ['Kingston', 'Montego Bay', 'Spanish Town', 'Portmore', 'Mandeville', 'May Pen'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Jamaïque : paiement à la livraison | Zuri',
      en: 'Sell online in Jamaica: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Jamaïque : boutique gratuite en dollars jamaïcains, paiement à la livraison, commandes WhatsApp confirmées, zones à Kingston et Montego Bay.',
      en: 'Sell online in Jamaica: free store in Jamaican dollars, cash on delivery, WhatsApp orders you confirm, delivery zones in Kingston and Montego Bay.',
    },
    h1: {
      fr: 'Vendre en ligne en Jamaïque avec le paiement à la livraison',
      en: 'Sell online in Jamaica with cash on delivery',
    },
    intro: {
      fr: 'En Jamaïque, beaucoup de petites boutiques vendent sur Instagram, Facebook et WhatsApp, et beaucoup de clients préfèrent payer à la réception. Avec Zuri, tu montes une page de vente rapide sur téléphone, tes prix s’affichent en dollars jamaïcains, et tu confirmes chaque commande avant de livrer.',
      en: 'In Jamaica, many small stores sell on Instagram, Facebook and WhatsApp, and many customers prefer to pay when the order arrives. With Zuri, you build a sales page that loads fast on phones, your prices show in Jamaican dollars, and you confirm each order before you deliver.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison est bien installé en Jamaïque, surtout chez les vendeurs en ligne sans magasin. La Consumer Affairs Commission, l’agence de protection des consommateurs, conseille même de ne pas payer la totalité d’un achat avant la livraison et présente le paiement à la livraison comme l’option idéale (ministère de l’Industrie, décembre 2020). Pour une petite boutique encore peu connue, c’est souvent ce qui décide le client.',
        en: 'Cash on delivery is well established in Jamaica, especially with online sellers who have no shop. The Consumer Affairs Commission, the consumer protection agency, even advises people not to pay the full price before delivery and calls cash on delivery the ideal option (Ministry of Industry, December 2020). For a small store people do not know yet, it is often what makes a buyer go ahead.',
      },
      {
        fr: 'Les paiements numériques progressent pourtant. Selon le dirigeant de la société de livraison Showfa Express, interrogé par le Jamaica Observer en janvier 2026, environ 70 % de ses transactions se faisaient en espèces à ses débuts dans la paroisse de Manchester, puis cette part est descendue à environ 20 %. Son système de livraison accepte toujours le paiement à la livraison à côté des paiements numériques.',
        en: 'Digital payments are growing, though. According to the head of delivery company Showfa Express, interviewed by the Jamaica Observer in January 2026, about 70% of its transactions were cash in its early days in the parish of Manchester, and that share later dropped to about 20%. Its delivery system still supports cash on delivery alongside digital payments.',
      },
      {
        fr: 'L’adresse est le vrai défi. La Jamaïque manque depuis longtemps d’un adressage standardisé, ce qui freine la livraison à domicile et le e-commerce ; un système d’adresses numériques est en cours de déploiement (Jamaica Observer, janvier 2026). Dans les faits, beaucoup de clients décrivent leur position par la paroisse, le quartier et un point de repère.',
        en: 'Addresses are the real challenge. Jamaica has long lacked standardised addressing, which holds back home delivery and e-commerce; a digital address system is being rolled out (Jamaica Observer, January 2026). In practice, many customers describe where they are by parish, district and a landmark.',
      },
      {
        fr: 'Pour livrer, les petites entreprises livrent souvent elles-mêmes, font appel à des coursiers ou passent par des sociétés de livraison locales comme Showfa Express. Knutsford Express garde un service de colis entre les villes, avec livraison le jour même dans les grandes villes et un service sept jours sur sept, même après l’arrêt de son service international en octobre 2024 (Jamaica Observer).',
        en: 'For delivery, small businesses often deliver themselves, use couriers or work with local delivery companies such as Showfa Express. Knutsford Express keeps a parcel service between towns, with same day delivery in major towns and a seven day service, even after ending its international service in October 2024 (Jamaica Observer).',
      },
      {
        fr: 'Facebook, Instagram et WhatsApp sont les outils de vente des petites entreprises : on attire sur les réseaux, puis on suit le client sur WhatsApp. Les temps forts : la Saint-Valentin, la fête des Mères, la rentrée scolaire, l’Indépendance en août, le Black Friday, puis Noël, avec le Grand Market de la veille de Noël.',
        en: 'Facebook, Instagram and WhatsApp are the sales tools of small businesses: you attract people on social media, then follow up on WhatsApp. Key periods: Valentine’s Day, Mother’s Day, back to school, Independence in August, Black Friday, then Christmas, with the Grand Market on Christmas Eve.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones de livraison dans Zuri par paroisse : Kingston et St Andrew, Portmore et Spanish Town, Montego Bay, puis le reste de l’île avec un frais et un délai à part. Le client voit le vrai prix avant de commander, et tu peux offrir la livraison au-dessus d’un montant.',
        en: 'Set up your delivery zones in Zuri by parish: Kingston and St Andrew, Portmore and Spanish Town, Montego Bay, then the rest of the island with its own fee and delay. Buyers see the real price before ordering, and you can offer free delivery above a set amount.',
      },
      {
        fr: 'Renomme un champ du formulaire en « point de repère » (landmark) : église, école, place, magasin connu. Avec des adresses peu normalisées, c’est ce détail qui permet au livreur de trouver le client du premier coup.',
        en: 'Rename a form field to “landmark”: church, school, square, well known shop. With addresses that are not standardised, this detail helps the courier find the customer on the first try.',
      },
      {
        fr: 'Confirme chaque commande par appel ou WhatsApp avant de livrer. Tes closers reçoivent les commandes dans Zuri et les passent en confirmée ou injoignable : tu ne te déplaces que pour les commandes sérieuses.',
        en: 'Confirm each order by call or WhatsApp before delivering. Your closers receive orders in Zuri and mark them confirmed or unreachable: you only travel for serious orders.',
      },
      {
        fr: 'Sois clair sur le paiement : tes prix s’affichent en dollars jamaïcains et le client paie à la livraison, à toi ou à ton livreur. Le paiement en ligne n’est pas encore proposé par Zuri en Jamaïque. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: your prices show in Jamaican dollars and customers pay on delivery, to you or your courier. Online payment is not offered by Zuri in Jamaica yet. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Annonce des délais que tu peux tenir : la Consumer Affairs Commission rappelle aux vendeurs de ne pas promettre une livraison impossible. Mieux vaut un délai honnête par zone qu’un client déçu.',
        en: 'Announce delays you can keep: the Consumer Affairs Commission reminds sellers not to promise a delivery they cannot make. An honest delay per zone is better than a disappointed customer.',
      },
      {
        fr: 'Prépare tes packs, ton compte à rebours et tes codes promo pour le Black Friday et Noël. Un pack de 2 ou 3 pièces aide à absorber les frais de livraison vers les paroisses éloignées.',
        en: 'Prepare your bundles, countdown timer and promo codes for Black Friday and Christmas. A 2 or 3 piece bundle helps absorb delivery fees to distant parishes.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et mets le bouton WhatsApp en avant : ceux qui hésitent posent leur question, puis commandent par le formulaire.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and put the WhatsApp button forward: hesitant buyers ask their question, then order through the form.',
      },
    ],
    productIdeas: [
      { fr: 'Soins des cheveux et de la peau, perruques et extensions, souvent demandés sur Instagram.', en: 'Hair and skin care, wigs and extensions, often requested on Instagram.' },
      { fr: 'Mode et accessoires : vêtements, sacs, bijoux fantaisie, lunettes de soleil.', en: 'Fashion and accessories: clothing, bags, costume jewellery, sunglasses.' },
      { fr: 'Accessoires téléphone et petits gadgets : écouteurs, chargeurs, ventilateurs portables.', en: 'Phone accessories and small gadgets: earbuds, chargers, portable fans.' },
      { fr: 'Petit électroménager de cuisine qui se montre bien en vidéo.', en: 'Small kitchen appliances that show well on video.' },
      { fr: 'Fournitures et sacs pour la rentrée scolaire.', en: 'Back to school supplies and bags.' },
      { fr: 'Coffrets cadeaux pour la fête des Mères, la Saint-Valentin et Noël.', en: 'Gift sets for Mother’s Day, Valentine’s Day and Christmas.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Jamaïque ?', en: 'Can I take online payments with Zuri in Jamaica?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Jamaïque. Tu encaisses à la livraison, toi-même ou par un livreur qui encaisse et te reverse l’argent. Si tu demandes un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Jamaica yet. You collect on delivery, yourself or through a courier who collects and pays you back. If you ask for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars jamaïcains (JMD). Zuri gère cette devise : tes prix, tes frais de livraison et tes seuils de livraison offerte s’affichent en JMD.',
          en: 'In Jamaican dollars (JMD). Zuri supports this currency: your prices, delivery fees and free delivery thresholds show in JMD.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant en Jamaïque ?', en: 'Is cash on delivery common in Jamaica?' },
        a: {
          fr: 'Oui, surtout avec les vendeurs en ligne sans magasin : l’agence de protection des consommateurs le recommande. Les paiements numériques progressent, mais beaucoup de clients préfèrent encore voir le produit avant de payer.',
          en: 'Yes, especially with online sellers who have no shop: the consumer protection agency recommends it. Digital payments are growing, but many customers still prefer to see the product before paying.',
        },
      },
      {
        q: { fr: 'Comment livrer sans adresse précise ?', en: 'How do I deliver without a precise address?' },
        a: {
          fr: 'Demande la paroisse, le quartier et un point de repère dans le formulaire, puis confirme par WhatsApp avant de partir. Une localisation partagée sur WhatsApp aide aussi beaucoup le livreur.',
          en: 'Ask for the parish, district and a landmark in the form, then confirm on WhatsApp before leaving. A location shared on WhatsApp also helps the courier a lot.',
        },
      },
    ],
    sources: [
      { label: 'Ministère jamaïcain de l’Industrie (MIIC) : la Consumer Affairs Commission recommande le paiement à la livraison avec les vendeurs en ligne (décembre 2020)', url: 'https://www.miic.gov.jm/be-careful-when-shopping-local-online-stores/' },
      { label: 'Jamaica Observer : Showfa Express, livraison, adresses informelles et paiement à la livraison (janvier 2026)', url: 'https://www.jamaicaobserver.com/2026/01/14/built-for-jamaica/' },
      { label: 'Jamaica Observer : codes postaux numériques et adressage en Jamaïque (janvier 2026)', url: 'https://www.jamaicaobserver.com/2026/01/06/digital-postal-codes-initiative-aims-modernise-jamaicas-national-delivery-system/' },
      { label: 'Jamaica Observer : Knutsford Express arrête son service international, le service local continue (septembre 2024)', url: 'https://www.jamaicaobserver.com/2024/09/25/knutsford-express-discontinue-intl-shipping-service-revenues-fall/' },
      { label: 'Jamaica Observer : les petites entreprises invitées à vendre via Facebook, Instagram et WhatsApp (février 2021)', url: 'https://www.jamaicaobserver.com/2021/02/22/msmes-encouraged-to-conduct-business-online/' },
    ],
  },
  {
    slug: 'trinite-et-tobago',
    iso: 'TT',
    name: { fr: 'Trinité-et-Tobago', en: 'Trinidad and Tobago' },
    inName: 'à Trinité-et-Tobago',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'TTD', label: { fr: 'dollar de Trinité-et-Tobago', en: 'Trinidad and Tobago dollar' } },
    cities: ['Port-d’Espagne', 'San Fernando', 'Chaguanas', 'Arima', 'Point Fortin', 'Scarborough'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne à Trinité-et-Tobago : boutique rapide | Zuri',
      en: 'Sell online in Trinidad and Tobago: fast store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Trinité-et-Tobago : boutique gratuite en dollars TT, commandes WhatsApp confirmées, paiement à la livraison, zones à Port-d’Espagne et Tobago.',
      en: 'Sell online in Trinidad and Tobago: free store in TT dollars, WhatsApp orders you confirm, cash on delivery, delivery zones in Port of Spain and Tobago.',
    },
    h1: {
      fr: 'Vendre en ligne à Trinité-et-Tobago, de Port-d’Espagne à Tobago',
      en: 'Sell online in Trinidad and Tobago, from Port of Spain to Tobago',
    },
    intro: {
      fr: 'À Trinité-et-Tobago, l’argent liquide reste très présent et beaucoup de petites boutiques vendent par Instagram, Facebook et WhatsApp, avec paiement à la livraison ou par virement. Avec Zuri, tu montes une page de vente rapide sur téléphone, tes prix s’affichent en dollars de Trinité-et-Tobago, et tu confirmes chaque commande avant de livrer.',
      en: 'In Trinidad and Tobago, cash is still very present and many small stores sell through Instagram, Facebook and WhatsApp, with cash on delivery or bank transfer. With Zuri, you build a sales page that loads fast on phones, your prices show in Trinidad and Tobago dollars, and you confirm each order before you deliver.',
    },
    market: [
      {
        fr: 'Le système bancaire est développé, mais l’argent liquide domine encore les paiements du pays, selon l’évaluation de la CNUCED sur la préparation au commerce électronique (mars 2025). Pour les achats en ligne, les consommateurs interrogés préfèrent la carte. Parmi ceux qui paient à la livraison, près de la moitié le feraient en espèces parce que le site ne propose pas de paiement en ligne ou parce qu’ils ne font pas confiance au vendeur.',
        en: 'The banking system is well developed, but cash still dominates payments in the country, according to UNCTAD’s eTrade Readiness Assessment (March 2025). For online purchases, surveyed consumers prefer cards. Among those who pay on delivery, nearly half may choose cash because the site offers no online payment or because they do not trust the seller.',
      },
      {
        fr: 'La livraison par le vendeur compte : dans l’enquête de la CNUCED, 39 % des consommateurs interrogés citent le livreur du vendeur parmi leurs modes de livraison préférés, loin devant la poste (l’échantillon reste petit et surtout composé de professionnels). Le pays compte plus de 100 sociétés de courrier enregistrées, et les « skybox » servent surtout à recevoir les achats faits aux États-Unis.',
        en: 'Delivery by the seller matters: in the UNCTAD survey, 39% of surveyed consumers name the seller’s own delivery person among their preferred delivery methods, well ahead of the post (the sample is small and mostly professionals). The country has more than 100 registered couriers, and “skybox” services are mostly used to receive purchases made in the United States.',
      },
      {
        fr: 'Des sociétés de livraison locales encaissent pour les vendeurs. oDeliver, par exemple, livre dans tout le pays, propose le paiement à la livraison avec des frais de traitement de 3 % pour un compte standard, reverse l’argent chaque semaine par virement et ajoute un supplément pour Tobago. Compare toujours les frais et le délai de reversement avant de choisir.',
        en: 'Local delivery companies collect for sellers. oDeliver, for example, delivers nationwide, offers cash on delivery with a 3% handling fee on a standard account, pays sellers back weekly by bank transfer and adds a surcharge for Tobago. Always compare fees and payout times before choosing.',
      },
      {
        fr: 'Depuis la pandémie, beaucoup de petites entreprises vendent sur WhatsApp et Facebook, et même des supermarchés ont adopté les commandes WhatsApp (CNUCED). Instagram est aussi une vitrine courante pour la mode et la beauté.',
        en: 'Since the pandemic, many small businesses sell on WhatsApp and Facebook, and even supermarkets have adopted WhatsApp orders (UNCTAD). Instagram is also a common showcase for fashion and beauty.',
      },
      {
        fr: 'Les temps forts : le carnaval (avec la préparation des costumes et des tenues dès le début de l’année), Divali, l’Aïd, l’Indépendance fin août, la rentrée scolaire, le Black Friday et Noël, très suivi avec la saison du parang.',
        en: 'Key periods: Carnival (with costumes and outfits prepared from the start of the year), Divali, Eid, Independence at the end of August, back to school, Black Friday and Christmas, widely celebrated with the parang season.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones de livraison dans Zuri : Port-d’Espagne et le nord-ouest, le corridor est-ouest (Arima), le centre (Chaguanas), le sud (San Fernando, Point Fortin), puis Tobago avec un frais et un délai à part.',
        en: 'Set up your delivery zones in Zuri: Port of Spain and the north west, the East West Corridor (Arima), central Trinidad (Chaguanas), the south (San Fernando, Point Fortin), then Tobago with its own fee and delay.',
      },
      {
        fr: 'Confirme chaque commande par appel ou WhatsApp avant d’envoyer. Tes closers passent les commandes en confirmée ou injoignable dans Zuri : tu ne paies pas de livraison pour une commande fantôme.',
        en: 'Confirm each order by call or WhatsApp before sending. Your closers mark orders confirmed or unreachable in Zuri: you do not pay for delivery on a fake order.',
      },
      {
        fr: 'Sois clair sur le paiement : tes prix s’affichent en dollars de Trinité-et-Tobago et le client paie à la livraison, à toi ou à ton livreur. Le paiement en ligne n’est pas encore proposé par Zuri à Trinité-et-Tobago. Si tu demandes un virement, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: your prices show in Trinidad and Tobago dollars and customers pay on delivery, to you or your courier. Online payment is not offered by Zuri in Trinidad and Tobago yet. If you ask for a transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Ajoute un champ « point de repère » dans ton formulaire (tu peux renommer les libellés) : beaucoup d’adresses se donnent par la rue, le quartier et un repère connu.',
        en: 'Add a “landmark” field to your form (you can rename the labels): many addresses are given by street, area and a well known landmark.',
      },
      {
        fr: 'Prépare tes packs, ton compte à rebours et ton stock limité pour la saison du carnaval, Divali et Noël. Pour le carnaval, les commandes se font tôt : lance tes offres plusieurs semaines avant.',
        en: 'Prepare your bundles, countdown timer and limited stock for Carnival season, Divali and Christmas. For Carnival, people order early: launch your offers several weeks ahead.',
      },
      {
        fr: 'Exporte tes commandes confirmées en CSV pour préparer tes tournées ou les envoyer à ta société de livraison, et suis les retours par zone.',
        en: 'Export your confirmed orders to CSV to plan your rounds or send them to your delivery company, and track returns by zone.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et active la relance des paniers abandonnés : un client qui a laissé son numéro peut être relancé sur WhatsApp.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and turn on abandoned cart follow up: a customer who left a number can be followed up on WhatsApp.',
      },
    ],
    productIdeas: [
      { fr: 'Tenues, maquillage et accessoires pour la saison du carnaval.', en: 'Outfits, make up and accessories for Carnival season.' },
      { fr: 'Soins des cheveux et de la peau, souvent demandés sur Instagram.', en: 'Hair and skin care, often requested on Instagram.' },
      { fr: 'Décoration, bougies et vêtements de fête pour Divali, l’Aïd et Noël.', en: 'Decor, candles and festive clothing for Divali, Eid and Christmas.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Petit électroménager de cuisine et articles pour la maison.', en: 'Small kitchen appliances and home items.' },
      { fr: 'Produits locaux transformés : sauces piquantes, chocolat, épices, en coffrets.', en: 'Local food products: pepper sauces, chocolate, spices, in gift boxes.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri à Trinité-et-Tobago ?', en: 'Can I take online payments with Zuri in Trinidad and Tobago?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri à Trinité-et-Tobago. Tu encaisses à la livraison, toi-même ou par une société de livraison qui encaisse et te reverse l’argent. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Trinidad and Tobago yet. You collect on delivery, yourself or through a delivery company that collects and pays you back. If you ask for a transfer or deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars de Trinité-et-Tobago (TTD). Zuri gère cette devise : tes prix, tes frais de livraison et tes seuils de livraison offerte s’affichent en TTD.',
          en: 'In Trinidad and Tobago dollars (TTD). Zuri supports this currency: your prices, delivery fees and free delivery thresholds show in TTD.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant ?', en: 'Is cash on delivery common?' },
        a: {
          fr: 'Il est courant chez les petites boutiques qui vendent sur les réseaux sociaux, et l’argent liquide domine encore les paiements du pays. Les clients habitués à acheter en ligne préfèrent souvent la carte : si ta clientèle est surtout dans ce cas, dis-lui clairement que tu encaisses à la livraison.',
          en: 'It is common with small stores selling on social media, and cash still dominates payments in the country. Customers used to shopping online often prefer cards: if most of your buyers are like that, tell them clearly that you collect on delivery.',
        },
      },
      {
        q: { fr: 'Comment livrer à Tobago ?', en: 'How do I deliver to Tobago?' },
        a: {
          fr: 'Crée une zone « Tobago » avec un frais et un délai plus longs. Certaines sociétés de livraison facturent un supplément entre les deux îles : vérifie leurs tarifs avant d’afficher ton prix.',
          en: 'Create a “Tobago” zone with a higher fee and longer delay. Some delivery companies charge an inter island surcharge: check their rates before you set your price.',
        },
      },
    ],
    sources: [
      { label: 'CNUCED : évaluation de la préparation de Trinité-et-Tobago au commerce électronique (mars 2025)', url: 'https://unctad.org/publication/trinidad-and-tobago-etrade-readiness-assessment' },
      { label: 'CNUCED : rapport complet, enquête consommateurs sur la livraison et le paiement (PDF, 2025)', url: 'https://unctad.org/system/files/official-document/dtlecde2024d5_en.pdf' },
      { label: 'oDeliver : questions fréquentes, paiement à la livraison, reversement et supplément Tobago', url: 'https://odeliver.org/faq' },
      { label: 'oDeliver : livraison dans tout Trinité-et-Tobago, offre entreprises', url: 'https://odeliver.org/' },
    ],
  },
  {
    slug: 'haiti',
    iso: 'HT',
    name: { fr: 'Haïti', en: 'Haiti' },
    inName: 'en Haïti',
    region: 'amerique-latine',
    primaryLang: 'fr',
    currency: { code: 'HTG', label: { fr: 'gourde', en: 'Haitian gourde' } },
    cities: ['Port-au-Prince', 'Cap-Haïtien', 'Gonaïves', 'Les Cayes', 'Saint-Marc', 'Jacmel'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Haïti : boutique rapide en gourdes | Zuri',
      en: 'Sell online in Haiti: fast store in gourdes | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Haïti : boutique gratuite en gourdes, commandes WhatsApp confirmées, paiement à la réception, zones de livraison à Cap-Haïtien et Port-au-Prince.',
      en: 'Sell online in Haiti: free store in gourdes, WhatsApp orders you confirm, payment on receipt, delivery zones in Cap-Haïtien and Port-au-Prince.',
    },
    h1: {
      fr: 'Vendre en ligne en Haïti, en gourdes et sur WhatsApp',
      en: 'Sell online in Haiti, in gourdes and on WhatsApp',
    },
    intro: {
      fr: 'En Haïti, l’argent liquide reste le moyen de paiement le plus courant et beaucoup de vendeurs font leur promotion sur les réseaux sociaux. Avec Zuri, tu montes une page de vente rapide sur téléphone, en français ou en créole, tes prix s’affichent en gourdes, et tu confirmes chaque commande avant de livrer.',
      en: 'In Haiti, cash is still the most common way to pay and many sellers promote their products on social media. With Zuri, you build a sales page that loads fast on phones, in French or Creole, your prices show in gourdes, and you confirm each order before you deliver.',
    },
    market: [
      {
        fr: 'Les espèces restent le moyen de paiement le plus courant en Haïti, et les cartes sont surtout acceptées par les entreprises bien établies, selon le guide commercial du gouvernement américain. Ce guide décrit aussi un commerce en ligne qui progresse lentement, freiné par l’accès limité à internet et à l’électricité. Beaucoup d’entreprises et de vendeurs informels se font donc connaître sur les réseaux sociaux.',
        en: 'Cash is still the most common payment method in Haiti, and cards are mostly accepted by well established businesses, according to the US government’s commercial guide. The guide also describes online commerce growing slowly, held back by limited internet access and power supply. Many companies and informal sellers therefore promote themselves on social media.',
      },
      {
        fr: 'Les portefeuilles mobiles MonCash (Digicel) et NatCash (Natcom) servent à payer en gourdes. Selon le guide commercial du gouvernement américain, MonCash est le service qui compte le plus de clients actifs du pays, et un service de colis lancé à Cap-Haïtien en 2025 accepte les deux pour régler des achats faits aux États-Unis. Zuri n’encaisse ni MonCash ni NatCash. Si un vendeur se fait payer par ces portefeuilles, c’est sur son propre compte, en dehors de Zuri.',
        en: 'The mobile wallets MonCash (Digicel) and NatCash (Natcom) are used to pay in gourdes. According to the US government’s commercial guide, MonCash has the most active customers in the country, and a parcel service launched in Cap-Haïtien in 2025 accepts both to pay for purchases made in the United States. Zuri does not collect MonCash or NatCash. If a seller gets paid through these wallets, it goes to their own account, outside Zuri.',
      },
      {
        fr: 'La situation sécuritaire complique la livraison, surtout autour de Port-au-Prince. Selon ONU Info (novembre 2026), plus de 1,5 million de personnes ont dû fuir leur domicile à cause des violences des gangs, l’insécurité désorganise les marchés et entrave l’acheminement des marchandises, et certaines routes sont impraticables ou menacées. Une boutique sérieuse ne promet donc que les zones qu’elle peut vraiment servir.',
        en: 'The security situation makes delivery harder, especially around Port-au-Prince. According to UN News (November 2026), more than 1.5 million people have had to flee their homes because of gang violence, insecurity disrupts markets and hampers the movement of goods, and some roads are impassable or threatened. A serious store only promises the areas it can really serve.',
      },
      {
        fr: 'Dans ce contexte, la vente locale fonctionne le mieux : le vendeur livre lui-même dans sa ville ou propose le retrait, le client paie à la réception, et tout se règle par appel ou WhatsApp. Les adresses se donnent souvent par quartier, rue et point de repère.',
        en: 'In this context, local selling works best: sellers deliver themselves in their city or offer pickup, customers pay on receipt, and everything is arranged by call or WhatsApp. Addresses are often given by neighbourhood, street and landmark.',
      },
      {
        fr: 'Les temps forts : le carnaval, fêté en 2026 dans plusieurs villes de province faute de ville hôte nationale, la fête des Mères le dernier dimanche de mai, la rentrée scolaire, les fêtes de fin d’année et Noël. La rentrée pèse lourd dans les budgets des familles : fournitures, uniformes et chaussures sont attendus.',
        en: 'Key periods: Carnival, held in 2026 in several provincial towns as there was no national host city, Mother’s Day on the last Sunday of May, back to school, the year end holidays and Christmas. Back to school weighs heavily on family budgets: supplies, uniforms and shoes are expected.',
      },
    ],
    tips: [
      {
        fr: 'Ne crée des zones de livraison dans Zuri que pour les quartiers que tu peux servir en sécurité, avec un prix et un délai honnêtes. Tu peux ajouter une zone « retrait chez le vendeur » sans frais.',
        en: 'Only create delivery zones in Zuri for areas you can serve safely, with an honest price and delay. You can add a free “pickup at the seller” zone.',
      },
      {
        fr: 'Écris ta boutique en français ou en créole : fiches produit, bouton d’achat et libellés du formulaire sont renommables. Ajoute un champ « point de repère » pour aider le livreur.',
        en: 'Write your store in French or Creole: product pages, buy button and form labels can be renamed. Add a “landmark” field to help the courier.',
      },
      {
        fr: 'Confirme chaque commande par appel ou WhatsApp avant de te déplacer, et vérifie que l’adresse est accessible ce jour-là. Tes closers passent les commandes en confirmée ou injoignable dans Zuri.',
        en: 'Confirm each order by call or WhatsApp before you travel, and check that the address is reachable that day. Your closers mark orders confirmed or unreachable in Zuri.',
      },
      {
        fr: 'Sois clair sur le paiement : tes prix s’affichent en gourdes et le client paie à la réception. Le paiement en ligne n’est pas encore proposé par Zuri en Haïti, et Zuri n’encaisse pas MonCash ni NatCash. Si tu demandes un acompte par MonCash ou NatCash, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: your prices show in gourdes and customers pay on receipt. Online payment is not offered by Zuri in Haiti yet, and Zuri does not collect MonCash or NatCash. If you ask for a deposit by MonCash or NatCash, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Mets le bouton WhatsApp en avant : c’est là que tes clients posent leurs questions. Avec le popup « code contre numéro WhatsApp », tu récupères le contact des visiteurs qui hésitent.',
        en: 'Put the WhatsApp button forward: that is where customers ask their questions. With the “code for WhatsApp number” popup, you collect the contact of hesitant visitors.',
      },
      {
        fr: 'Ta page Zuri est légère (environ 20 Ko de JavaScript) : elle s’ouvre vite même avec une connexion faible, ce qui compte quand le réseau mobile est irrégulier.',
        en: 'Your Zuri page is light (about 20 KB of JavaScript): it opens fast even on a weak connection, which matters when the mobile network is patchy.',
      },
      {
        fr: 'Prépare des packs pour la rentrée et pour les fêtes de fin d’année : un pack de 2 ou 3 pièces rentabilise mieux un déplacement.',
        en: 'Prepare bundles for back to school and the year end holidays: a 2 or 3 piece bundle makes each trip more worthwhile.',
      },
    ],
    productIdeas: [
      { fr: 'Fournitures, sacs et chaussures pour la rentrée scolaire.', en: 'Supplies, bags and shoes for back to school.' },
      { fr: 'Soins des cheveux et de la peau, perruques et extensions.', en: 'Hair and skin care, wigs and extensions.' },
      { fr: 'Accessoires téléphone, batteries externes et petites lampes solaires, souvent demandés quand l’électricité manque.', en: 'Phone accessories, power banks and small solar lamps, often requested when power is short.' },
      { fr: 'Mode et accessoires : vêtements, sacs, bijoux fantaisie.', en: 'Fashion and accessories: clothing, bags, costume jewellery.' },
      { fr: 'Coffrets cadeaux pour la fête des Mères et Noël.', en: 'Gift sets for Mother’s Day and Christmas.' },
      { fr: 'Produits locaux : café, chocolat, épices, artisanat.', en: 'Local products: coffee, chocolate, spices, crafts.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Haïti ?', en: 'Can I take online payments with Zuri in Haiti?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Haïti, et Zuri n’encaisse pas MonCash ni NatCash. Tu encaisses à la réception, toi-même ou par un livreur de confiance. Si tu demandes un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Haiti yet, and Zuri does not collect MonCash or NatCash. You collect on receipt, yourself or through a trusted courier. If you ask for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En gourdes (HTG). Zuri gère cette devise : tes prix, tes frais de livraison et tes seuils de livraison offerte s’affichent en gourdes.',
          en: 'In gourdes (HTG). Zuri supports this currency: your prices, delivery fees and free delivery thresholds show in gourdes.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en créole ?', en: 'Can I write my store in Creole?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire peuvent être écrits en créole ou en français. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be written in Creole or French. Zuri’s admin interface itself is in French and English.',
        },
      },
      {
        q: { fr: 'Comment livrer avec l’insécurité à Port-au-Prince ?', en: 'How do I deliver with the insecurity in Port-au-Prince?' },
        a: {
          fr: 'Limite tes zones aux quartiers que tu connais et que tu peux joindre, confirme chaque commande juste avant de partir, et propose le retrait chez toi ou dans un lieu sûr. Si une zone devient difficile, retire-la de ta liste dans Zuri : le client ne pourra plus la choisir.',
          en: 'Limit your zones to areas you know and can reach, confirm each order right before leaving, and offer pickup at your place or in a safe spot. If an area becomes difficult, remove it from your list in Zuri: customers will no longer be able to pick it.',
        },
      },
    ],
    sources: [
      { label: 'ONU Info : en Haïti, les agriculteurs pris au piège de la faim et de la violence (19 novembre 2026)', url: 'https://news.un.org/fr/story/2026/11/1159869' },
      { label: 'ONU Info : Haïti, un système de santé au bord de la rupture (26 novembre 2026)', url: 'https://news.un.org/fr/story/2026/11/1159910' },
      { label: 'International Trade Administration (États-Unis) : guide commercial Haïti, e-commerce et MonCash', url: 'https://www.trade.gov/country-commercial-guides/haiti-ecommerce' },
      { label: 'Le Nouvelliste : le carnaval national 2026 de nouveau décentralisé, sans ville hôte', url: 'https://lenouvelliste.com/en/article/264297/le-carnaval-national-sera-encore-decentralise' },
      { label: 'Timeanddate : fête des Mères en Haïti, le dernier dimanche de mai', url: 'https://www.timeanddate.com/holidays/haiti/mother-day' },
      { label: 'Haiti Wonderland : Smartcore Express, paiement en gourdes par MonCash ou NatCash (juillet 2025)', url: 'https://haitiwonderland.com/haiti/technologie/smartcore-express--une-solution-fiable-pour-recevoir-vos-colis-des-etats-unis-en-haiti/452' },
    ],
  },
]

export const DELIVERY_W3_CARAIBES: Record<string, L10n> = {
  jamaique: {
    fr: 'En Jamaïque, les petites boutiques livrent souvent elles-mêmes ou passent par des sociétés locales comme Showfa Express, qui accepte le paiement à la livraison, et Knutsford Express relie les villes. Les adresses sont peu normalisées : demande la paroisse et un point de repère.',
    en: 'In Jamaica, small stores often deliver themselves or use local companies such as Showfa Express, which supports cash on delivery, and Knutsford Express links the towns. Addresses are not standardised: ask for the parish and a landmark.',
  },
  'trinite-et-tobago': {
    fr: 'À Trinité-et-Tobago, beaucoup de vendeurs livrent eux-mêmes, et des sociétés locales comme oDeliver encaissent à la livraison et reversent l’argent chaque semaine. Tobago demande un supplément et un délai plus long.',
    en: 'In Trinidad and Tobago, many sellers deliver themselves, and local companies such as oDeliver collect on delivery and pay sellers back weekly. Tobago means a surcharge and a longer delay.',
  },
  haiti: {
    fr: 'En Haïti, la livraison se fait surtout par le vendeur ou un livreur de confiance, avec paiement à la réception. L’insécurité rend certaines routes et certains quartiers de Port-au-Prince difficiles d’accès : ne promets que les zones que tu peux servir.',
    en: 'In Haiti, delivery is mostly done by the seller or a trusted courier, with payment on receipt. Insecurity makes some roads and some areas of Port-au-Prince hard to reach: only promise the areas you can serve.',
  },
}

export const CITIES_W3_CARAIBES: CityData[] = [
  { slug: 'kingston', name: 'Kingston', country: 'jamaique', big: true, areas: ['New Kingston', 'Half Way Tree', 'Cross Roads', 'Liguanea', 'Constant Spring', 'Barbican', 'Papine', 'Downtown Kingston', 'Red Hills', 'Portmore'], note: { fr: 'Capitale de la Jamaïque, Kingston forme avec St Andrew la Corporate Area, le premier bassin d’acheteurs et d’entreprises de l’île.', en: 'Jamaica’s capital, Kingston forms the Corporate Area with St Andrew, the island’s largest pool of shoppers and businesses.' }, tip: { fr: 'Sépare la Corporate Area (New Kingston, Half Way Tree, Liguanea) et les communes voisines comme Portmore, de l’autre côté du port, dans tes zones, et demande toujours un point de repère.', en: 'Split the Corporate Area (New Kingston, Half Way Tree, Liguanea) from nearby towns such as Portmore, across the harbour, in your zones, and always ask for a landmark.' } },
  { slug: 'montego-bay', name: 'Montego Bay', country: 'jamaique', areas: ['Downtown', 'Gloucester Avenue', 'Ironshore', 'Rose Hall', 'Fairview', 'Catherine Hall', 'Granville', 'Reading', 'Bogue', 'Freeport'], note: { fr: 'Deuxième pôle urbain de Jamaïque et capitale de la paroisse de St James, Montego Bay vit du tourisme et sert de centre commercial à l’ouest de l’île.', en: 'Jamaica’s second urban hub and the capital of St James parish, Montego Bay lives on tourism and acts as the shopping centre of the west of the island.' }, tip: { fr: 'Fais une zone pour le centre et une autre pour l’est hôtelier (Ironshore, Rose Hall) ; si ton stock est à Kingston, annonce un délai honnête pour l’ouest.', en: 'Make one zone for the centre and another for the hotel strip to the east (Ironshore, Rose Hall); if your stock is in Kingston, show an honest delay for the west.' } },
  { slug: 'port-of-spain', name: 'Port-d’Espagne', nameEn: 'Port of Spain', country: 'trinite-et-tobago', big: true, areas: ['Woodbrook', 'St Clair', 'Newtown', 'St James', 'Belmont', 'Maraval', 'Cascade', 'Westmoorings', 'Diego Martin', 'Laventille'], note: { fr: 'Capitale de Trinité-et-Tobago, Port-d’Espagne concentre bureaux, commerces et l’essentiel des festivités du carnaval.', en: 'The capital of Trinidad and Tobago, Port of Spain gathers offices, shops and most of the Carnival festivities.' }, tip: { fr: 'Les embouteillages aux heures de pointe sont fréquents vers l’est : regroupe le centre et Woodbrook, puis Diego Martin et Westmoorings à l’ouest, dans des tournées séparées.', en: 'Rush hour traffic towards the east is common: group the centre and Woodbrook, then Diego Martin and Westmoorings to the west, into separate rounds.' } },
  { slug: 'san-fernando', name: 'San Fernando', country: 'trinite-et-tobago', areas: ['Marabella', 'Gulf View', 'Cocoyea', 'Pleasantville', 'Vistabella', 'Les Efforts', 'Mon Repos', 'Palmiste', 'Tarouba'], note: { fr: 'Grande ville du sud de Trinité, San Fernando est le centre commercial du sud et de la région industrielle.', en: 'The main city in south Trinidad, San Fernando is the shopping centre of the south and the industrial region.' }, tip: { fr: 'Si ton stock est à Port-d’Espagne, crée une zone « sud » avec un jour de livraison fixe pour San Fernando et ses environs.', en: 'If your stock is in Port of Spain, create a “south” zone with a fixed delivery day for San Fernando and its surroundings.' } },
  { slug: 'port-au-prince', name: 'Port-au-Prince', country: 'haiti', big: true, areas: ['Pétion-Ville', 'Delmas', 'Tabarre', 'Carrefour', 'Croix-des-Bouquets', 'Kenscoff', 'Bourdon', 'Turgeau', 'Canapé-Vert', 'Laboule'], note: { fr: 'Capitale d’Haïti, Port-au-Prince reste le premier marché du pays, mais les violences des gangs y perturbent fortement les déplacements et les marchés.', en: 'Haiti’s capital, Port-au-Prince is still the country’s largest market, but gang violence strongly disrupts movement and markets there.' }, tip: { fr: 'Ne propose que les quartiers que tu peux joindre en sécurité, confirme la commande juste avant de partir et propose le retrait dans un lieu sûr.', en: 'Only offer areas you can reach safely, confirm the order right before leaving and offer pickup in a safe place.' } },
  { slug: 'cap-haitien', name: 'Cap-Haïtien', country: 'haiti', areas: ['Centre-ville', 'Petite-Anse', 'Vertières', 'Carénage', 'Haut-du-Cap', 'Shada', 'Champin', 'Bel-Air', 'Rival'], note: { fr: 'Deuxième ville d’Haïti et grand port du nord, Cap-Haïtien est un centre commercial actif où de jeunes entreprises lancent des services en ligne.', en: 'Haiti’s second city and the main northern port, Cap-Haïtien is an active trading centre where young companies launch online services.' }, tip: { fr: 'Fixe un prix pour le centre-ville et un autre pour les quartiers plus éloignés comme Petite-Anse ou Haut-du-Cap, et demande un point de repère dans le formulaire.', en: 'Set one price for downtown and another for farther areas such as Petite-Anse or Haut-du-Cap, and ask for a landmark in the form.' } },
]
