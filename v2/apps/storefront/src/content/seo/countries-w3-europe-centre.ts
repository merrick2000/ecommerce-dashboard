/**
 * Pages pays « vague 3 », Europe centrale, pays baltes et îles de la Méditerranée : Slovaquie, Slovénie, Lituanie,
 * Lettonie, Estonie, Chypre, Malte (tous en euros).
 * Slovaquie et Slovénie : paiement à la livraison encore courant (dobierka, plačilo po povzetju). Pays baltes, Chypre et
 * Malte : paiement à la livraison rare (paiement bancaire en ligne, carte, casiers payés à l’avance), voir `codRare`.
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés
 * (sources), formulations prudentes.
 * Paiement : prix en euros (gérés par Zuri) ; paiement en ligne pas encore proposé dans ces pays. Le paiement à la
 * réception passe par le vendeur qui livre lui-même ou par un transporteur qui encaisse pour lui.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

const YOUR_EUROPE = { label: 'Your Europe (Union européenne) : droit de rétractation de 14 jours pour les achats en ligne', url: 'https://europa.eu/youreurope/citizens/consumers/shopping/returns/index_en.htm' }
const MAKECOMMERCE = { label: 'MakeCommerce : le paiement bancaire, moyen de paiement préféré des acheteurs en ligne baltes', url: 'https://makecommerce.net/service/bank-link/' }
const GEMIUS_BALTICS = { label: 'Gemius : habitudes d’achat en ligne et de livraison dans les pays baltes (juin 2025)', url: 'https://gemius.com/ee/blog/gemius-online-shopping-habits-and-delivery-trends-in-the-baltics/' }
const OMNIVA_APP = { label: 'Omniva : paiement des colis contre remboursement (lunapakk) dans l’application (juin 2026)', url: 'https://www.omniva.ee/uudised/omniva-mobiiliapis-saab-nuud-tasuda-lunapakkide-eest/' }

export const COUNTRIES_W3_EUROPE_CENTRE: CountryPage[] = [
  {
    slug: 'slovaquie',
    iso: 'SK',
    name: { fr: 'Slovaquie', en: 'Slovakia' },
    inName: 'en Slovaquie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Bratislava', 'Košice', 'Prešov', 'Žilina', 'Nitra', 'Banská Bystrica'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Slovaquie : paiement à la livraison | Zuri',
      en: 'Sell online in Slovakia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Slovaquie : boutique gratuite en euros, paiement à la livraison (dobierka) en point Packeta ou par coursier, confirmation des commandes et pixels.',
      en: 'Sell online in Slovakia: free store in euros, cash on delivery (dobierka) via Packeta points or courier, order confirmation and ad pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Slovaquie, de Bratislava à Košice',
      en: 'Sell online in Slovakia, from Bratislava to Košice',
    },
    intro: {
      fr: 'En Slovaquie, la « dobierka », le paiement à la livraison, reste une vraie habitude : une grosse part des commandes en ligne se paie encore au moment de recevoir le colis. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en euros, et tu confirmes chaque commande avant l’envoi pour éviter les colis jamais retirés.',
      en: 'In Slovakia, “dobierka”, cash on delivery, is still a real habit: a large share of online orders is paid when the parcel arrives. With Zuri, you build a store that loads fast on phones, your prices show in euros, and you confirm each order before shipping to avoid parcels that are never collected.',
    },
    market: [
      {
        fr: 'La Slovaquie est l’un des pays d’Europe où le paiement à la livraison pèse le plus. Selon des données de Shoptet reprises par l’agence TASR (juin 2025), plus de 43 % des achats en ligne s’y paient à la livraison, contre 31,6 % des commandes en Tchéquie voisine en 2024. Le client paie souvent un supplément d’environ 0,50 à 1 euro pour cette option, et beaucoup l’acceptent quand même. ECDB place aussi le paiement à la livraison en tête des moyens de paiement proposés par les boutiques slovaques en 2025.',
        en: 'Slovakia is one of the European countries where cash on delivery weighs the most. According to Shoptet data quoted by the TASR news agency (June 2025), more than 43% of online purchases there are paid on delivery, against 31.6% of orders in neighbouring Czechia in 2024. Customers often pay an extra fee of about 0.50 to 1 euro for this option, and many accept it anyway. ECDB also ranks cash on delivery first among payment methods offered by Slovak stores in 2025.',
      },
      {
        fr: 'Packeta est le transporteur proposé par le plus grand nombre de boutiques selon ECDB. Elle annonce 3 936 points de retrait et 2 946 casiers Z-BOX en Slovaquie. En point de retrait, le client paie la dobierka en espèces, par carte sans contact ou à l’avance dans l’application ; pour un Z-BOX, il doit payer à l’avance dans l’application. Slovenská pošta propose aussi la dobierka à ses clients e-commerce, jusqu’à 15 000 €, et DPD annonçait près de 3 700 points de retrait en mai 2026.',
        en: 'Packeta is the carrier offered by the most stores according to ECDB. It lists 3,936 pickup points and 2,946 Z-BOX lockers in Slovakia. At a pickup point, customers pay dobierka in cash, by contactless card or in advance in the app; for a Z-BOX, they must pay in advance in the app. Slovenská pošta also offers dobierka to its e-commerce customers, up to €15,000, and DPD reported almost 3,700 pickup points in May 2026.',
      },
      {
        fr: 'Le vrai risque de la dobierka, ce sont les colis commandés sur un coup de tête et jamais retirés. Les adresses sont précises (rue, numéro, code postal), donc pour la livraison à domicile, demande surtout l’étage et le nom sur la sonnette. Comme partout dans l’Union européenne, le client qui achète à distance chez un professionnel a en principe 14 jours pour se rétracter.',
        en: 'The real risk with dobierka is parcels ordered on impulse and never collected. Addresses are precise (street, number, postcode), so for home delivery mostly ask for the floor and the name on the doorbell. As everywhere in the European Union, a customer buying at a distance from a business generally has 14 days to withdraw.',
      },
      {
        fr: 'Les Slovaques découvrent les produits sur Facebook, Instagram, TikTok et YouTube : DataReportal comptait 3,90 millions d’identités sur les réseaux sociaux en octobre 2025, soit 71,4 % de la population. Alza est la plus grande boutique en ligne du pays. Les temps forts : le Black Friday, la Saint-Nicolas (Mikuláš, 6 décembre), Noël avec les cadeaux ouverts le 24 décembre, la Saint-Valentin, Pâques, la fête des mères en mai et la rentrée de septembre.',
        en: 'Slovaks discover products on Facebook, Instagram, TikTok and YouTube: DataReportal counted 3.90 million social media identities in October 2025, or 71.4% of the population. Alza is the country’s largest online store. Key periods: Black Friday, St Nicholas Day (Mikuláš, 6 December), Christmas with presents opened on 24 December, Valentine’s Day, Easter, Mother’s Day in May and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Point paiement, en toute honnêteté : avec Zuri en Slovaquie, tes prix s’affichent en euros et tu encaisses en dobierka (le transporteur encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri en Slovaquie. Écris-le sur ta page pour éviter les questions.',
        en: 'An honest word on payment: with Zuri in Slovakia, your prices show in euros and you collect cash on delivery (the carrier collects and pays you back). Online payment is not offered by Zuri in Slovakia yet. Say so on your page to avoid questions.',
      },
      {
        fr: 'Confirme chaque commande avant l’envoi. Tes closers reçoivent les commandes dans Zuri et les passent en confirmée ou injoignable : tu n’expédies que ce qui a de bonnes chances d’être retiré et payé.',
        en: 'Confirm every order before shipping. Your closers receive orders in Zuri and mark them confirmed or unreachable: you only ship what is likely to be collected and paid.',
      },
      {
        fr: 'Renomme les libellés du formulaire en slovaque et précise dans le champ adresse : « adresse ou point Packeta ». Préviens que le Z-BOX demande un paiement à l’avance dans l’application : pour un client attaché aux espèces, un point de retrait avec personnel convient mieux.',
        en: 'Rename the form labels in Slovak and specify in the address field: “address or Packeta point”. Mention that a Z-BOX requires paying in advance in the app: for a customer attached to cash, a staffed pickup point works better.',
      },
      {
        fr: 'Crée deux zones dans Zuri : point de retrait et livraison à domicile, chacune avec son prix, et la livraison offerte au-dessus d’un montant. Si tu factures la dobierka, intègre ce supplément dans le prix de la zone plutôt que de le découvrir à la confirmation.',
        en: 'Create two zones in Zuri: pickup point and home delivery, each with its own price, plus free delivery above a set amount. If you charge for dobierka, build that fee into the zone price rather than revealing it at confirmation.',
      },
      {
        fr: 'Prépare Mikuláš et Noël dès octobre : packs cadeaux, compte à rebours et stock limité dans Zuri, avec une date limite claire pour recevoir avant le 24 décembre.',
        en: 'Prepare Mikuláš and Christmas from October: gift bundles, countdown timer and limited stock in Zuri, with a clear last order date to receive before 24 December.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, puis suis ton taux de retrait : un produit souvent refusé en dobierka n’est pas rentable, même s’il se commande bien.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, then track your pickup rate: a product often refused on dobierka is not profitable, even if it sells well.',
      },
      {
        fr: 'Exporte tes commandes confirmées en CSV pour préparer tes envois chez ton transporteur, et relance les paniers abandonnés avec un code promo appliqué automatiquement au formulaire.',
        en: 'Export your confirmed orders to CSV to prepare shipments with your carrier, and follow up abandoned carts with a promo code applied automatically to the form.',
      },
    ],
    productIdeas: [
      { fr: 'Cadeaux de Mikuláš et de Noël, souvent achetés en coffrets ou en packs.', en: 'Mikuláš and Christmas gifts, often bought as gift sets or bundles.' },
      { fr: 'Soins de la peau et cosmétiques, avec des explications claires en slovaque.', en: 'Skin care and cosmetics, with clear explanations in Slovak.' },
      { fr: 'Gadgets de cuisine et petit électroménager qui se montrent bien en vidéo.', en: 'Kitchen gadgets and small appliances that show well on video.' },
      { fr: 'Accessoires auto, outillage et produits pour le jardin.', en: 'Car accessories, tools and garden products.' },
      { fr: 'Produits de bien-être et de confort, souvent demandés par une clientèle plus âgée.', en: 'Wellness and comfort products, often requested by older customers.' },
      { fr: 'Fournitures et sacs de rentrée pour septembre.', en: 'School supplies and bags for September.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Slovaquie ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Slovakia? Which payment methods?' },
        a: {
          fr: 'Avec Zuri en Slovaquie, tu encaisses en paiement à la livraison (dobierka) : le client paie au point de retrait ou au coursier, et le transporteur te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en Slovaquie. Si un vendeur demande un acompte ou un virement, c’est sur son propre compte, en dehors de Zuri.',
          en: 'With Zuri in Slovakia, you collect cash on delivery (dobierka): the customer pays at the pickup point or to the courier, and the carrier pays you back. Online payment is not offered by Zuri in Slovakia yet. If a seller asks for a deposit or a transfer, it goes to their own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Slovaquie ?', en: 'Which currency are my prices shown in for Slovakia?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et te le propose automatiquement quand tu crées ta boutique pour la Slovaquie.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store for Slovakia.',
        },
      },
      {
        q: { fr: 'La dobierka marche-t-elle encore en Slovaquie ?', en: 'Does dobierka still work in Slovakia?' },
        a: {
          fr: 'Oui : selon Shoptet, plus de 43 % des achats en ligne s’y paient encore à la livraison. Pour une petite boutique encore peu connue, la dobierka reste un argument fort.',
          en: 'Yes: according to Shoptet, more than 43% of online purchases there are still paid on delivery. For a small store people do not know yet, dobierka is still a strong argument.',
        },
      },
      {
        q: { fr: 'Comment limiter les colis non retirés en Slovaquie ?', en: 'How do I reduce uncollected parcels in Slovakia?' },
        a: {
          fr: 'Appelle ou écris au client pour confirmer, rappelle le montant exact et le point de retrait choisi, et expédie vite. Dans Zuri, suis les statuts injoignable et retournée pour repérer les produits ou les zones à problème.',
          en: 'Call or message the customer to confirm, restate the exact amount and the chosen pickup point, and ship fast. In Zuri, follow the unreachable and returned statuses to spot problem products or zones.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en slovaque ?', en: 'Can I write my store in Slovak?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, texte du bouton d’achat et libellés du formulaire peuvent être écrits en slovaque. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button text and form labels can be written in Slovak. Zuri’s admin interface itself is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Právne noviny (TASR) : plus de 43 % des achats en ligne payés à la livraison en Slovaquie, données Shoptet (juin 2025)', url: 'https://pravnenoviny.sk/slovaci-miluju-dobierku-takmer-polovica-online-nakupov-sa-plati-az-pri-doruceni/' },
      { label: 'ECDB : e-commerce en Slovaquie, premier moyen de paiement et premier transporteur des boutiques (2025)', url: 'https://ecdb.com/en/markets/sk/all' },
      { label: 'Packeta Slovaquie : réception des colis, paiement de la dobierka en point et en Z-BOX', url: 'https://www.packeta.sk/en/receiving' },
      { label: 'Slovenská pošta : solutions pour les boutiques en ligne, dobierka', url: 'https://posta.sk/biznis-riesenia/e-shop-riesenia' },
      { label: 'E-commerce Germany : panorama du e-commerce en Slovaquie (mai 2026)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-slovakia/' },
      YOUR_EUROPE,
    ],
  },
  {
    slug: 'slovenie',
    iso: 'SI',
    name: { fr: 'Slovénie', en: 'Slovenia' },
    inName: 'en Slovénie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Ljubljana', 'Maribor', 'Celje', 'Kranj', 'Koper', 'Novo Mesto'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Slovénie : paiement à la livraison | Zuri',
      en: 'Sell online in Slovenia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Slovénie : boutique gratuite en euros, paiement à la livraison (po povzetju) avec Pošta Slovenije ou GLS, confirmation des commandes et zones.',
      en: 'Sell online in Slovenia: free store in euros, cash on delivery (po povzetju) with Pošta Slovenije or GLS, order confirmation and delivery zones.',
    },
    h1: {
      fr: 'Vendre en ligne en Slovénie, de Ljubljana à Maribor',
      en: 'Sell online in Slovenia, from Ljubljana to Maribor',
    },
    intro: {
      fr: 'En Slovénie, la carte est en tête pour les achats en ligne, mais le paiement à la livraison, le « plačilo po povzetju », garde une place importante, surtout chez les acheteurs occasionnels. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en euros, et tes clients paient au facteur, au coursier ou au casier quand le colis arrive.',
      en: 'In Slovenia, cards lead online shopping, but cash on delivery, “plačilo po povzetju”, keeps an important place, especially with occasional shoppers. With Zuri, you build a store that loads fast on phones, your prices show in euros, and customers pay the postman, the courier or the locker when the parcel arrives.',
    },
    market: [
      {
        fr: 'Selon l’enquête de l’AKOS, le régulateur slovène des communications (2023), les acheteurs en ligne choisissent le plus souvent la carte (48 %) ou le paiement à la livraison (37 %). Les acheteurs réguliers paient plutôt par carte, les acheteurs occasionnels plutôt à la livraison. Le paiement à la livraison n’est donc pas majoritaire, mais il reste un moyen courant, surtout pour une boutique que le client ne connaît pas encore.',
        en: 'According to the survey by AKOS, Slovenia’s communications regulator (2023), online shoppers most often choose cards (48%) or cash on delivery (37%). Regular shoppers tend to pay by card, occasional shoppers on delivery. Cash on delivery is not the majority, but it remains a common method, especially for a store the customer does not know yet.',
      },
      {
        fr: 'Pošta Slovenije est le transporteur proposé par le plus grand nombre de boutiques selon ECDB (2025), et ses facteurs ont des terminaux de paiement pour que le client règle le montant par carte à la porte. Chez GLS, le client peut payer un colis contre remboursement au casier GLS Paketomat par carte ou avec Flik, l’application de paiement instantané slovène. DPD livre aussi dans tout le pays.',
        en: 'Pošta Slovenije is the carrier offered by the most stores according to ECDB (2025), and its postmen carry payment terminals so customers can pay the amount by card at the door. With GLS, customers can pay a cash on delivery parcel at a GLS Paketomat locker by card or with Flik, Slovenia’s instant payment app. DPD also delivers nationwide.',
      },
      {
        fr: 'Les Slovènes aiment se faire livrer chez eux : dans l’enquête AKOS d’octobre 2025, 77 % choisissent la livraison à domicile et 14 % les casiers, un chiffre qui monte à 23 % chez les moins de 45 ans. 96 % attendent la livraison gratuite au-delà de 50 €. Comme partout dans l’Union européenne, le client a en principe 14 jours pour se rétracter après un achat à distance.',
        en: 'Slovenians like home delivery: in the AKOS survey of October 2025, 77% choose home delivery and 14% lockers, rising to 23% among under 45s. 96% expect free delivery above €50. As everywhere in the European Union, customers generally have 14 days to withdraw after a distance purchase.',
      },
      {
        fr: 'Facebook dépasse 1,22 million d’utilisateurs et Instagram environ 708 000 en 2025, selon E-commerce Germany, et 61 % des achats en ligne se font sur téléphone selon l’AKOS. Mimovrste est l’une des grandes boutiques en ligne du pays. Les temps forts : le Black Friday, la Saint-Nicolas (Miklavž, 6 décembre), Noël, la Saint-Valentin, Pâques et la rentrée de septembre.',
        en: 'Facebook has over 1.22 million users and Instagram about 708,000 in 2025, according to E-commerce Germany, and 61% of online purchases are made on phones according to AKOS. Mimovrste is one of the country’s big online stores. Key periods: Black Friday, St Nicholas Day (Miklavž, 6 December), Christmas, Valentine’s Day, Easter and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Sois clair sur le paiement : avec Zuri en Slovénie, tes prix s’affichent en euros et tu encaisses en paiement à la livraison (le transporteur encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri en Slovénie.',
        en: 'Be clear about payment: with Zuri in Slovenia, your prices show in euros and you collect cash on delivery (the carrier collects and pays you back). Online payment is not offered by Zuri in Slovenia yet.',
      },
      {
        fr: 'Écris sur ta page que le client peut payer par carte au facteur ou au casier : beaucoup pensent encore qu’il faut avoir des espèces pour un paiement à la livraison.',
        en: 'Say on your page that customers can pay by card to the postman or at the locker: many still think they need cash for cash on delivery.',
      },
      {
        fr: 'Crée tes zones dans Zuri : Ljubljana, Maribor, reste de la Slovénie, avec un prix et un délai pour chacune. Comme les clients attendent souvent la livraison offerte au-delà de 50 €, règle ce seuil dans Zuri et propose des packs de 2 ou 3 pièces pour l’atteindre.',
        en: 'Set up your zones in Zuri: Ljubljana, Maribor, rest of Slovenia, with a price and delay for each. Since customers often expect free delivery above €50, set that threshold in Zuri and offer 2 or 3 piece bundles to reach it.',
      },
      {
        fr: 'Renomme les libellés du formulaire en slovène (ime, naslov, telefon) et ajoute un champ « étage ou remarque pour le livreur ».',
        en: 'Rename the form labels in Slovenian (ime, naslov, telefon) and add a “floor or note for the courier” field.',
      },
      {
        fr: 'Confirme chaque commande par téléphone, WhatsApp ou Viber. Tes closers passent la commande en confirmée ou injoignable dans Zuri : tu évites d’envoyer des colis qui reviendront.',
        en: 'Confirm each order by phone, WhatsApp or Viber. Your closers mark the order confirmed or unreachable in Zuri: you avoid shipping parcels that will come back.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et soigne l’affichage sur téléphone : la majorité des achats se font sur mobile, et la page Zuri charge très vite.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and take care of the mobile view: most purchases happen on phones, and a Zuri page loads very fast.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et chaussures, de loin la catégorie la plus achetée en ligne selon l’AKOS.', en: 'Clothing and footwear, by far the most bought category online according to AKOS.' },
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram.', en: 'Cosmetics and skin care, often requested on Instagram.' },
      { fr: 'Équipement de sport et de plein air pour la montagne et le vélo.', en: 'Sports and outdoor gear for the mountains and cycling.' },
      { fr: 'Gadgets de maison et petit électroménager.', en: 'Home gadgets and small appliances.' },
      { fr: 'Idées cadeaux pour Miklavž, Noël et la Saint-Valentin.', en: 'Gift ideas for Miklavž, Christmas and Valentine’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Slovénie ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Slovenia? Which payment methods?' },
        a: {
          fr: 'Avec Zuri en Slovénie, tu encaisses en paiement à la livraison : le facteur, le coursier ou le casier encaisse (souvent aussi par carte) et le transporteur te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en Slovénie. Si un vendeur demande un acompte, c’est sur son propre compte, en dehors de Zuri.',
          en: 'With Zuri in Slovenia, you collect cash on delivery: the postman, courier or locker collects (often by card too) and the carrier pays you back. Online payment is not offered by Zuri in Slovenia yet. If a seller asks for a deposit, it goes to their own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Slovénie ?', en: 'Which currency are my prices shown in for Slovenia?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et te le propose automatiquement quand tu crées ta boutique pour la Slovénie.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store for Slovenia.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il encore courant en Slovénie ?', en: 'Is cash on delivery still common in Slovenia?' },
        a: {
          fr: 'Oui, même si la carte passe devant : dans l’enquête AKOS de 2023, 37 % des acheteurs choisissaient le plus souvent le paiement à la livraison. Il compte surtout pour les acheteurs occasionnels et les nouvelles boutiques.',
          en: 'Yes, even though cards come first: in the 2023 AKOS survey, 37% of shoppers most often chose cash on delivery. It matters most for occasional shoppers and new stores.',
        },
      },
      {
        q: { fr: 'Quel transporteur pour le paiement à la livraison en Slovénie ?', en: 'Which carrier for cash on delivery in Slovenia?' },
        a: {
          fr: 'Pošta Slovenije et GLS proposent tous deux l’envoi contre remboursement, avec paiement possible par carte. Compare les frais d’encaissement, le délai de reversement et la couverture des casiers près de tes clients.',
          en: 'Pošta Slovenije and GLS both offer cash on delivery shipping, with card payment possible. Compare collection fees, payout time and locker coverage near your customers.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en slovène ?', en: 'Can I write my store in Slovenian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire peuvent être en slovène. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be in Slovenian. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'AKOS : enquête sur les habitudes d’achat en ligne, moyens de paiement (2023)', url: 'https://www.akos-rs.si/fileadmin/user_upload/dokumenti/Raziskave__analize__porocila_in_statistika/Posta/Raziskava_o_nakupnih_navadah_uporabnikov_pri_kupovanju_preko_spleta_2023.pdf' },
      { label: 'AKOS : résultats de l’enquête d’octobre 2025 sur l’achat en ligne et la livraison (février 2026)', url: 'https://www.akos-rs.si/en/akos-for-media/press-releases/news/ob-dnevu-varne-rabe-interneta-agencija-objavlja-izsledke-raziskave-o-navadah-pri-nakupovanju-na-internetu' },
      { label: '24ur : paiement par carte au facteur de Pošta Slovenije, contenu de Pošta Slovenije (juillet 2022)', url: 'https://www.24ur.com/novice/slovenija/kaj-ce-pismonosa-prinese-paket-in-nimate-gotovine-ni-problema.html' },
      { label: 'GLS Slovénie : paiement contre remboursement au GLS Paketomat par carte ou Flik', url: 'https://gls-group.com/SI/sl/prednosti-uporabniki-paketomatov-gls-slovenia/' },
      { label: 'ECDB : e-commerce en Slovénie, premier transporteur et grandes boutiques (2025)', url: 'https://ecdb.com/en/markets/si/all' },
      { label: 'E-commerce Germany : panorama du e-commerce en Slovénie (janvier 2026)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-slovenia/' },
    ],
  },
  {
    slug: 'lituanie',
    iso: 'LT',
    name: { fr: 'Lituanie', en: 'Lithuania' },
    inName: 'en Lituanie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Vilnius', 'Kaunas', 'Klaipėda', 'Šiauliai', 'Panevėžys'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Lituanie : boutique rapide | Zuri',
      en: 'Sell online in Lithuania: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Lituanie : boutique rapide sur téléphone, prix en euros, commandes confirmées par message, livraison en casier ou par toi-même à Vilnius.',
      en: 'Sell online in Lithuania: fast mobile store, prices in euros, orders confirmed by message, locker delivery or your own delivery in Vilnius.',
    },
    h1: {
      fr: 'Vendre en ligne en Lituanie avec une boutique rapide',
      en: 'Sell online in Lithuania with a fast store',
    },
    intro: {
      fr: 'En Lituanie, on paie surtout en ligne, par carte ou par paiement bancaire, et le paiement à la livraison est minoritaire, même si beaucoup de boutiques le proposent encore. Zuri a du sens si tu livres toi-même dans ta ville, si tu vends via Instagram, Facebook ou TikTok et que tu confirmes chaque commande par message, ou si tu passes par un casier contre remboursement. Tes prix s’affichent en euros. Le paiement en ligne n’est pas encore proposé par Zuri en Lituanie.',
      en: 'In Lithuania, people mostly pay online, by card or bank payment, and cash on delivery is a minority, even though many stores still offer it. Zuri makes sense if you deliver yourself in your city, sell through Instagram, Facebook or TikTok and confirm each order by message, or use a cash on delivery locker service. Your prices show in euros. Online payment is not offered by Zuri in Lithuania yet.',
    },
    market: [
      {
        fr: 'Dans les pays baltes, le paiement bancaire en ligne (le client paie depuis sa banque au moment de la commande) est le moyen préféré de 75 à 80 % des acheteurs en ligne, selon MakeCommerce. En Lituanie, la carte représentait environ 43 % des dépenses en ligne en 2024, selon E-commerce Germany (décembre 2025). La même source indique qu’environ 64,9 % des boutiques en ligne proposent encore le paiement à la livraison : c’est une option affichée, mais peu choisie face au paiement immédiat.',
        en: 'In the Baltic states, online bank payment (the customer pays from their bank when ordering) is the preferred method of 75 to 80% of online shoppers, according to MakeCommerce. In Lithuania, cards made up about 43% of online spending in 2024, according to E-commerce Germany (December 2025). The same source says about 64.9% of online stores still offer cash on delivery: it is a listed option, but rarely chosen next to instant payment.',
      },
      {
        fr: 'La livraison passe beaucoup par les casiers à colis (paštomatai) : LP Express, Omniva et DPD ont des réseaux dans tout le pays, et DPD est le transporteur proposé par le plus grand nombre de boutiques selon ECDB (2025). Omniva permet au client de payer à la réception si l’expéditeur a choisi son service contre remboursement. Si tu veux faire encaisser par un transporteur, vérifie ses conditions et son délai de reversement.',
        en: 'Delivery relies heavily on parcel lockers (paštomatai): LP Express, Omniva and DPD have networks across the country, and DPD is the carrier offered by the most stores according to ECDB (2025). Omniva lets customers pay on receipt if the sender chose its cash on delivery service. If you want a carrier to collect for you, check its terms and payout time.',
      },
      {
        fr: 'Facebook est le réseau le plus utilisé, avec environ 79 à 80 % des Lituaniens en 2025, devant Instagram (environ 39 à 40 %), et Messenger compte autour de deux millions d’utilisateurs, selon E-commerce Germany. Pigu, Varle, AliExpress et Vinted font partie des grandes plateformes. Une page en lituanien, des prix nets et un délai clair rassurent.',
        en: 'Facebook is the most used network, with about 79 to 80% of Lithuanians in 2025, ahead of Instagram (about 39 to 40%), and Messenger has around two million users, according to E-commerce Germany. Pigu, Varle, AliExpress and Vinted are among the big platforms. A page in Lithuanian, clear prices and a clear delivery time build trust.',
      },
      {
        fr: 'Les temps forts : le Black Friday, Noël, la Saint-Valentin, la fête des mères en mai, la Saint-Jean (Joninės, fin juin) et la rentrée du 1er septembre. Comme partout dans l’Union européenne, le client a en principe 14 jours pour se rétracter après un achat à distance.',
        en: 'Key periods: Black Friday, Christmas, Valentine’s Day, Mother’s Day in May, Midsummer (Joninės, late June) and back to school on 1 September. As everywhere in the European Union, customers generally have 14 days to withdraw after a distance purchase.',
      },
    ],
    tips: [
      {
        fr: 'Sois honnête sur le paiement : le paiement en ligne n’est pas encore proposé par Zuri en Lituanie. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri : écris-le clairement sur ta page.',
        en: 'Be honest about payment: online payment is not offered by Zuri in Lithuania yet. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri: say so clearly on your page.',
      },
      {
        fr: 'Crée tes zones dans Zuri : ta ville en livraison par toi-même (en voiture ou à vélo, paiement à la remise), puis une zone casier contre remboursement pour le reste du pays si ton transporteur le propose.',
        en: 'Set up your zones in Zuri: your city with your own delivery (by car or bike, payment on hand-over), then a cash on delivery locker zone for the rest of the country if your carrier offers it.',
      },
      {
        fr: 'Confirme chaque commande par Messenger, WhatsApp ou téléphone. Tes closers passent la commande en confirmée ou injoignable dans Zuri, et fixent avec le client l’heure de remise ou le casier choisi.',
        en: 'Confirm each order by Messenger, WhatsApp or phone. Your closers mark the order confirmed or unreachable in Zuri, and agree with the customer on the hand-over time or chosen locker.',
      },
      {
        fr: 'Renomme les libellés du formulaire en lituanien et ajoute un champ « casier préféré » : beaucoup de clients préfèrent retirer au paštomatas plutôt que d’attendre un coursier.',
        en: 'Rename the form labels in Lithuanian and add a “preferred locker” field: many customers prefer to pick up at a parcel locker rather than wait for a courier.',
      },
      {
        fr: 'Vise les ventes qui viennent des réseaux sociaux : bouton WhatsApp, popup de code promo contre numéro WhatsApp et relance des paniers abandonnés aident à transformer un message en commande.',
        en: 'Focus on sales that start on social media: the WhatsApp button, a promo code popup in exchange for a WhatsApp number and abandoned cart follow-ups help turn a message into an order.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, pour que tes pubs apprennent à partir des commandes confirmées.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, so your ads learn from confirmed orders.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et accessoires de petites marques locales, souvent découverts sur Instagram.', en: 'Clothing and accessories from small local brands, often discovered on Instagram.' },
      { fr: 'Cosmétiques et soins naturels.', en: 'Cosmetics and natural skin care.' },
      { fr: 'Produits faits main et décoration, souvent demandés pour les cadeaux.', en: 'Handmade products and home decor, often requested as gifts.' },
      { fr: 'Produits d’une communauté vendus localement, livrés en main propre dans ta ville.', en: 'Community products sold locally, hand delivered in your city.' },
      { fr: 'Idées cadeaux pour Noël, la Saint-Valentin et la fête des mères.', en: 'Gift ideas for Christmas, Valentine’s Day and Mother’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Lituanie ?', en: 'Can I take online payments with Zuri in Lithuania?' },
        a: {
          fr: 'Pas pour l’instant : le paiement en ligne n’est pas encore proposé par Zuri en Lituanie. Tu peux encaisser à la remise si tu livres toi-même, ou passer par un transporteur qui encaisse contre remboursement et te reverse l’argent. Un virement ou un acompte se fait sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now: online payment is not offered by Zuri in Lithuania yet. You can collect on hand-over if you deliver yourself, or use a carrier that collects cash on delivery and pays you back. A transfer or deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Lituanie ?', en: 'Which currency are my prices shown in for Lithuania?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et te le propose automatiquement quand tu crées ta boutique pour la Lituanie.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store for Lithuania.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il en Lituanie ?', en: 'Does cash on delivery exist in Lithuania?' },
        a: {
          fr: 'Oui, mais il est peu choisi : la plupart des clients paient en ligne par leur banque ou par carte. Des transporteurs comme Omniva proposent un service contre remboursement, souvent payé par carte au casier. Pour une petite boutique, il sert surtout aux clients qui veulent voir le produit avant de payer.',
          en: 'Yes, but it is rarely chosen: most customers pay online through their bank or by card. Carriers such as Omniva offer a cash on delivery service, often paid by card at the locker. For a small store, it mostly serves customers who want to see the product before paying.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en Lituanie ?', en: 'Who is Zuri a good fit for in Lithuania?' },
        a: {
          fr: 'Pour le vendeur qui livre lui-même dans sa ville, qui vend via Instagram, Facebook ou TikTok et confirme chaque commande par message, ou qui propose le retrait chez lui. Si tes clients veulent payer par carte en ligne au moment de commander, Zuri ne le propose pas encore en Lituanie.',
          en: 'For sellers who deliver themselves in their city, sell through Instagram, Facebook or TikTok and confirm each order by message, or offer pickup at their place. If your customers want to pay by card online when ordering, Zuri does not offer it in Lithuania yet.',
        },
      },
    ],
    sources: [
      { label: 'E-commerce Germany : panorama du e-commerce en Lituanie (décembre 2025)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-lithuania/' },
      { label: 'ECDB : e-commerce en Lituanie, premier transporteur et grandes boutiques (2025)', url: 'https://ecdb.com/en/markets/lt/all' },
      { label: 'Omniva Lituanie : payer un colis à la réception (service contre remboursement)', url: 'https://www.omniva.lt/private/help/sending_the_parcel/payment_for_the_parcel' },
      MAKECOMMERCE,
      YOUR_EUROPE,
    ],
  },
  {
    slug: 'lettonie',
    iso: 'LV',
    name: { fr: 'Lettonie', en: 'Latvia' },
    inName: 'en Lettonie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Riga', 'Daugavpils', 'Liepāja', 'Jelgava', 'Jūrmala'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Lettonie : boutique rapide | Zuri',
      en: 'Sell online in Latvia: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Lettonie : boutique rapide sur téléphone, prix en euros, commandes confirmées par message, casiers ou livraison par toi-même à Riga.',
      en: 'Sell online in Latvia: fast mobile store, prices in euros, orders confirmed by message, lockers or your own delivery in Riga.',
    },
    h1: {
      fr: 'Vendre en ligne en Lettonie avec une boutique rapide',
      en: 'Sell online in Latvia with a fast store',
    },
    intro: {
      fr: 'En Lettonie, on paie en ligne par carte ou par paiement bancaire, et on se fait livrer surtout en casier. Le paiement à la livraison y est rare. Zuri a du sens si tu livres toi-même à Riga ou dans ta ville, si tu vends via Facebook, Instagram ou TikTok et que tu confirmes chaque commande par message, ou si tu proposes le retrait chez toi. Tes prix s’affichent en euros. Le paiement en ligne n’est pas encore proposé par Zuri en Lettonie.',
      en: 'In Latvia, people pay online by card or bank payment, and mostly get parcels delivered to lockers. Cash on delivery is rare there. Zuri makes sense if you deliver yourself in Riga or your city, sell through Facebook, Instagram or TikTok and confirm each order by message, or offer pickup at your place. Your prices show in euros. Online payment is not offered by Zuri in Latvia yet.',
    },
    market: [
      {
        fr: 'Selon E-commerce Germany (mai 2026), la carte est le premier moyen de paiement en ligne en Lettonie, avec environ 46 % des transactions, et les paiements bancaires sont très utilisés pour les achats sur des sites lettons. À l’échelle des pays baltes, MakeCommerce indique que 75 à 80 % des acheteurs en ligne préfèrent le paiement bancaire. Environ 29 % des consommateurs disent encore préférer les espèces, surtout les plus âgés, mais le paiement à la livraison n’est pas une habitude du commerce en ligne letton.',
        en: 'According to E-commerce Germany (May 2026), cards are the top online payment method in Latvia, with about 46% of transactions, and bank payments are widely used for purchases on Latvian sites. Across the Baltics, MakeCommerce says 75 to 80% of online shoppers prefer bank payment. About 29% of consumers still say they prefer cash, mostly older people, but cash on delivery is not a habit of Latvian online commerce.',
      },
      {
        fr: 'Les casiers à colis dominent : dans l’étude Gemius de juin 2025, 95 % des acheteurs en ligne lettons interrogés utilisent les automates à colis, contre 57 % le coursier. Omniva, DPD (plus de 345 points Pickup en Lettonie) et d’autres réseaux couvrent surtout Riga et les grandes villes ; les zones rurales ont des délais et des coûts plus élevés. Omniva propose aux entreprises un service contre remboursement : vérifie auprès de ton transporteur s’il est ouvert en Lettonie et à quelles conditions.',
        en: 'Parcel lockers dominate: in the Gemius study of June 2025, 95% of Latvian online shoppers surveyed use parcel terminals, against 57% couriers. Omniva, DPD (more than 345 Pickup points in Latvia) and other networks mainly cover Riga and the big towns; rural areas have longer delays and higher costs. Omniva offers businesses a cash on delivery service: check with your carrier whether it is open in Latvia and on what terms.',
      },
      {
        fr: 'La Lettonie comptait environ 1,42 million d’utilisateurs des réseaux sociaux, soit 76,8 % de la population, avec YouTube, Facebook, TikTok et Instagram en tête, selon E-commerce Germany. Le letton est la langue officielle, et une partie de la population parle russe : une boutique en letton, avec éventuellement une version russe de tes textes, touche plus de monde. 220.lv, e-Maxima et Barbora font partie des sites très utilisés.',
        en: 'Latvia had about 1.42 million social media users, or 76.8% of the population, with YouTube, Facebook, TikTok and Instagram on top, according to E-commerce Germany. Latvian is the official language, and part of the population speaks Russian: a store in Latvian, possibly with a Russian version of your texts, reaches more people. 220.lv, e-Maxima and Barbora are among the widely used sites.',
      },
      {
        fr: 'Les temps forts : le Black Friday, Noël, la Saint-Valentin, la Saint-Jean (Jāņi, 23 et 24 juin, grande fête nationale), la rentrée du 1er septembre et la fête de l’indépendance en novembre. Comme partout dans l’Union européenne, le client a en principe 14 jours pour se rétracter après un achat à distance.',
        en: 'Key periods: Black Friday, Christmas, Valentine’s Day, Midsummer (Jāņi, 23 and 24 June, a major national holiday), back to school on 1 September and Independence Day in November. As everywhere in the European Union, customers generally have 14 days to withdraw after a distance purchase.',
      },
    ],
    tips: [
      {
        fr: 'Sois transparent sur le paiement : le paiement en ligne n’est pas encore proposé par Zuri en Lettonie. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri : écris-le clairement.',
        en: 'Be transparent about payment: online payment is not offered by Zuri in Latvia yet. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri: say so clearly.',
      },
      {
        fr: 'Crée tes zones dans Zuri : Riga en livraison par toi-même (paiement à la remise), Jūrmala et les communes proches, puis le reste du pays avec un délai plus long.',
        en: 'Set up your zones in Zuri: Riga with your own delivery (payment on hand-over), Jūrmala and nearby towns, then the rest of the country with a longer delay.',
      },
      {
        fr: 'Renomme les libellés du formulaire en letton (ou en russe si ta clientèle le parle) : dans Zuri, chaque champ se renomme librement.',
        en: 'Rename the form labels in Latvian (or Russian if your customers speak it): in Zuri, every field can be renamed freely.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp, Messenger ou téléphone. Tes closers passent la commande en confirmée ou injoignable et fixent l’heure de remise.',
        en: 'Confirm each order by WhatsApp, Messenger or phone. Your closers mark the order confirmed or unreachable and set the hand-over time.',
      },
      {
        fr: 'Utilise les popups de Zuri : code promo contre numéro WhatsApp, popup de sortie de page et relance des paniers abandonnés, pour garder le contact avec les visiteurs venus des réseaux sociaux.',
        en: 'Use Zuri’s popups: promo code in exchange for a WhatsApp number, exit popup and abandoned cart follow-ups, to keep in touch with visitors from social media.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et prépare packs et compte à rebours pour le Black Friday et Noël.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and prepare bundles and a countdown timer for Black Friday and Christmas.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et accessoires de petites marques, souvent découverts sur Instagram et TikTok.', en: 'Clothing and accessories from small brands, often discovered on Instagram and TikTok.' },
      { fr: 'Cosmétiques et soins naturels.', en: 'Cosmetics and natural skin care.' },
      { fr: 'Décoration et cadeaux pour Jāņi et Noël.', en: 'Decor and gifts for Jāņi and Christmas.' },
      { fr: 'Produits d’une communauté vendus localement, livrés en main propre à Riga.', en: 'Community products sold locally, hand delivered in Riga.' },
      { fr: 'Gadgets et accessoires pour la maison.', en: 'Gadgets and home accessories.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Lettonie ?', en: 'Can I take online payments with Zuri in Latvia?' },
        a: {
          fr: 'Pas pour l’instant : le paiement en ligne n’est pas encore proposé par Zuri en Lettonie. Tu peux encaisser à la remise si tu livres toi-même, ou passer par un transporteur qui encaisse contre remboursement s’il le propose. Un virement ou un acompte se fait sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now: online payment is not offered by Zuri in Latvia yet. You can collect on hand-over if you deliver yourself, or use a carrier that collects cash on delivery if it offers this. A transfer or deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Lettonie ?', en: 'Which currency are my prices shown in for Latvia?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et te le propose automatiquement quand tu crées ta boutique pour la Lettonie.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store for Latvia.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant en Lettonie ?', en: 'Is cash on delivery common in Latvia?' },
        a: {
          fr: 'Non : la carte et le paiement bancaire dominent, et la plupart des colis vont en casier. Le paiement à la remise a surtout du sens quand tu livres toi-même, par exemple à Riga, ou pour une clientèle qui préfère les espèces.',
          en: 'No: cards and bank payments dominate, and most parcels go to lockers. Payment on hand-over mostly makes sense when you deliver yourself, for example in Riga, or for customers who prefer cash.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en letton ou en russe ?', en: 'Can I write my store in Latvian or Russian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire peuvent être écrits dans la langue de tes clients. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be written in your customers’ language. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'E-commerce Germany : panorama du e-commerce en Lettonie (mai 2026)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-latvia/' },
      GEMIUS_BALTICS,
      MAKECOMMERCE,
      { label: 'DPD Lettonie : réseau Pickup et casiers', url: 'https://www.dpd.com/lv/en/' },
      { label: 'Omniva Lituanie : payer un colis à la réception (service contre remboursement)', url: 'https://www.omniva.lt/private/help/sending_the_parcel/payment_for_the_parcel' },
      YOUR_EUROPE,
    ],
  },
  {
    slug: 'estonie',
    iso: 'EE',
    name: { fr: 'Estonie', en: 'Estonia' },
    inName: 'en Estonie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Tallinn', 'Tartu', 'Narva', 'Pärnu', 'Kohtla-Järve'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Estonie : boutique rapide | Zuri',
      en: 'Sell online in Estonia: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Estonie : boutique rapide sur téléphone, prix en euros, commandes confirmées par message, casiers ou livraison par toi-même à Tallinn.',
      en: 'Sell online in Estonia: fast mobile store, prices in euros, orders confirmed by message, lockers or your own delivery in Tallinn.',
    },
    h1: {
      fr: 'Vendre en ligne en Estonie avec une boutique rapide',
      en: 'Sell online in Estonia with a fast store',
    },
    intro: {
      fr: 'L’Estonie est l’un des pays les plus numériques d’Europe : on y paie en ligne par banque ou par carte, et presque tout part en casier à colis. Le paiement à la livraison y est rare. Zuri a du sens si tu livres toi-même à Tallinn ou à Tartu, si tu vends via Instagram, Facebook ou TikTok et que tu confirmes chaque commande par message, ou si tu proposes le retrait chez toi. Tes prix s’affichent en euros. Le paiement en ligne n’est pas encore proposé par Zuri en Estonie.',
      en: 'Estonia is one of Europe’s most digital countries: people pay online by bank or card, and almost everything goes to parcel lockers. Cash on delivery is rare there. Zuri makes sense if you deliver yourself in Tallinn or Tartu, sell through Instagram, Facebook or TikTok and confirm each order by message, or offer pickup at your place. Your prices show in euros. Online payment is not offered by Zuri in Estonia yet.',
    },
    market: [
      {
        fr: 'Les Estoniens paient en ligne par paiement bancaire, par carte ou avec Apple Pay et Google Pay. À l’échelle des pays baltes, MakeCommerce indique que 75 à 80 % des acheteurs en ligne préfèrent le paiement bancaire. Le paiement à la livraison existe chez Omniva sous le nom de « lunapakk », mais le client le règle en ligne dans l’application avant d’ouvrir le casier : ce n’est pas un paiement en espèces à la porte.',
        en: 'Estonians pay online by bank payment, card, or Apple Pay and Google Pay. Across the Baltics, MakeCommerce says 75 to 80% of online shoppers prefer bank payment. Cash on delivery exists at Omniva under the name “lunapakk”, but the customer settles it online in the app before opening the locker: it is not a cash payment at the door.',
      },
      {
        fr: 'Les casiers à colis sont au cœur de la livraison : selon E-commerce Germany (juin 2026), 80 % des achats sont commandés vers un casier, et l’association estonienne du e-commerce compte plus de 18 millions de colis envoyés vers des automates en 2025. Dans l’étude Gemius de juin 2025, 96 % des acheteurs estoniens interrogés utilisent les automates à colis. Omniva, DPD et Smartpost font partie des grands réseaux.',
        en: 'Parcel lockers are at the heart of delivery: according to E-commerce Germany (June 2026), 80% of purchases are ordered to a locker, and the Estonian e-commerce association counts more than 18 million parcels sent to parcel machines in 2025. In the Gemius study of June 2025, 96% of Estonian shoppers surveyed use parcel terminals. Omniva, DPD and Smartpost are among the big networks.',
      },
      {
        fr: 'Facebook compte environ 951 000 utilisateurs, Instagram 560 000 et Messenger 731 600 en février 2026, selon NapoleonCat cité par E-commerce Germany ; TikTok touche surtout les plus jeunes. L’estonien est la langue officielle, et une partie importante de la population parle russe, notamment à Tallinn et dans le nord-est (Narva). Écrire ta page dans la langue de tes clients change beaucoup la confiance.',
        en: 'Facebook has about 951,000 users, Instagram 560,000 and Messenger 731,600 in February 2026, according to NapoleonCat quoted by E-commerce Germany; TikTok mostly reaches younger people. Estonian is the official language, and a large part of the population speaks Russian, especially in Tallinn and the north east (Narva). Writing your page in your customers’ language makes a big difference to trust.',
      },
      {
        fr: 'Les temps forts : le Black Friday, Noël, la Saint-Valentin, la Saint-Jean (Jaanipäev, 24 juin) et la rentrée du 1er septembre. Comme partout dans l’Union européenne, le client a en principe 14 jours pour se rétracter après un achat à distance.',
        en: 'Key periods: Black Friday, Christmas, Valentine’s Day, Midsummer (Jaanipäev, 24 June) and back to school on 1 September. As everywhere in the European Union, customers generally have 14 days to withdraw after a distance purchase.',
      },
    ],
    tips: [
      {
        fr: 'Dis-le franchement sur ta page : le paiement en ligne n’est pas encore proposé par Zuri en Estonie. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Say it plainly on your page: online payment is not offered by Zuri in Estonia yet. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée tes zones dans Zuri : ta ville en livraison par toi-même (en voiture ou à vélo, paiement à la remise), puis les autres villes avec un délai clair si tu expédies.',
        en: 'Set up your zones in Zuri: your city with your own delivery (by car or bike, payment on hand-over), then other towns with a clear delay if you ship.',
      },
      {
        fr: 'Renomme les libellés du formulaire en estonien ou en russe selon ta clientèle, et ajoute un champ « casier préféré » si tu expédies par un réseau de casiers.',
        en: 'Rename the form labels in Estonian or Russian depending on your customers, and add a “preferred locker” field if you ship through a locker network.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp, Messenger ou téléphone : tes closers passent la commande en confirmée ou injoignable dans Zuri et fixent l’heure de remise.',
        en: 'Confirm each order by WhatsApp, Messenger or phone: your closers mark the order confirmed or unreachable in Zuri and set the hand-over time.',
      },
      {
        fr: 'Mise sur la vitesse : la page Zuri charge très vite sur téléphone et la commande se fait en 30 secondes, ce qui compte pour une clientèle habituée aux services en ligne rapides.',
        en: 'Bet on speed: a Zuri page loads very fast on phones and ordering takes 30 seconds, which matters to customers used to fast online services.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et utilise les packs et les codes promo pour le Black Friday et Noël.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and use bundles and promo codes for Black Friday and Christmas.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et accessoires de petites marques, souvent découverts sur Instagram.', en: 'Clothing and accessories from small brands, often discovered on Instagram.' },
      { fr: 'Cosmétiques et soins naturels.', en: 'Cosmetics and natural skin care.' },
      { fr: 'Produits faits main et décoration nordique.', en: 'Handmade products and Nordic style decor.' },
      { fr: 'Produits d’une communauté vendus localement, livrés en main propre à Tallinn.', en: 'Community products sold locally, hand delivered in Tallinn.' },
      { fr: 'Idées cadeaux pour Noël et la Saint-Valentin.', en: 'Gift ideas for Christmas and Valentine’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Estonie ?', en: 'Can I take online payments with Zuri in Estonia?' },
        a: {
          fr: 'Pas pour l’instant : le paiement en ligne n’est pas encore proposé par Zuri en Estonie. Tu peux encaisser à la remise si tu livres toi-même. Un virement ou un acompte se fait sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now: online payment is not offered by Zuri in Estonia yet. You can collect on hand-over if you deliver yourself. A transfer or deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Estonie ?', en: 'Which currency are my prices shown in for Estonia?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et te le propose automatiquement quand tu crées ta boutique pour l’Estonie.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store for Estonia.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il en Estonie ?', en: 'Does cash on delivery exist in Estonia?' },
        a: {
          fr: 'Il existe chez Omniva (lunapakk), mais le client paie dans l’application avant de retirer son colis au casier, et c’est peu courant. Le paiement à la remise en main propre, quand tu livres toi-même, reste la façon la plus simple d’encaisser à la réception.',
          en: 'It exists at Omniva (lunapakk), but the customer pays in the app before collecting the parcel at the locker, and it is not common. Payment on hand-over, when you deliver yourself, remains the simplest way to collect on receipt.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en estonien ou en russe ?', en: 'Can I write my store in Estonian or Russian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire peuvent être écrits dans la langue de tes clients. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be written in your customers’ language. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'E-commerce Germany : panorama du e-commerce en Estonie (juin 2026)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-estonia/' },
      GEMIUS_BALTICS,
      MAKECOMMERCE,
      OMNIVA_APP,
      YOUR_EUROPE,
    ],
  },
  {
    slug: 'chypre',
    iso: 'CY',
    name: { fr: 'Chypre', en: 'Cyprus' },
    inName: 'à Chypre',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Nicosie', 'Limassol', 'Larnaca', 'Paphos', 'Paralimni'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne à Chypre : boutique rapide | Zuri',
      en: 'Sell online in Cyprus: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Chypre : boutique rapide sur téléphone, prix en euros, commandes confirmées par message, zones de livraison à Nicosie et Limassol.',
      en: 'Sell online in Cyprus: fast mobile store, prices in euros, orders confirmed by message, delivery zones in Nicosia and Limassol.',
    },
    h1: {
      fr: 'Vendre en ligne à Chypre avec une boutique rapide',
      en: 'Sell online in Cyprus with a fast store',
    },
    intro: {
      fr: 'À Chypre, la carte et les espèces restent les moyens de paiement les plus courants, et les casiers à colis se développent. Le paiement à la livraison existe, mais souvent sous forme d’un paiement en ligne fait à l’arrivée du colis. Zuri a du sens si tu livres toi-même dans ta ville, si tu vends via Instagram ou Facebook et que tu confirmes chaque commande par message, ou si tu proposes le retrait chez toi. Tes prix s’affichent en euros. Le paiement en ligne n’est pas encore proposé par Zuri à Chypre.',
      en: 'In Cyprus, cards and cash remain the most common payment methods, and parcel lockers are growing. Cash on delivery exists, but often as an online payment made when the parcel arrives. Zuri makes sense if you deliver yourself in your city, sell through Instagram or Facebook and confirm each order by message, or offer pickup at your place. Your prices show in euros. Online payment is not offered by Zuri in Cyprus yet.',
    },
    market: [
      {
        fr: 'Selon Adyen, la carte et les espèces sont les moyens de paiement les plus courants à Chypre ; les espèces restent fréquentes chez les plus âgés pour les petits achats, et la banque en ligne sert surtout aux factures et aux gros montants. Nous n’avons pas trouvé de chiffre fiable sur la part du paiement à la livraison dans les achats en ligne : reste prudent et teste avec tes propres clients.',
        en: 'According to Adyen, cards and cash are the most common payment methods in Cyprus; cash is still frequent among older people for small purchases, and online banking is mostly used for bills and large amounts. We found no reliable figure on the share of cash on delivery in online purchases: stay cautious and test with your own customers.',
      },
      {
        fr: 'BOX NOW annonce 20 000 compartiments de casiers ouverts 24 h sur 24 dans toute l’île, avec un service BOX NOW COD : le client paie après l’arrivée du colis au casier, par un lien de paiement en ligne reçu sur son téléphone. Cyprus Post propose aussi Parcel24, des casiers automatiques présents dans 15 points de l’île. Pour un vrai paiement à la porte, le plus simple reste de livrer toi-même.',
        en: 'BOX NOW lists 20,000 locker compartments open 24/7 across the island, with a BOX NOW COD service: the customer pays after the parcel reaches the locker, through an online payment link received on their phone. Cyprus Post also offers Parcel24, automatic lockers at 15 points on the island. For a real payment at the door, the simplest option is to deliver yourself.',
      },
      {
        fr: 'Instagram atteint environ 760 000 personnes et Facebook environ 746 000 à Chypre fin 2025, selon DataReportal, et Messenger environ 565 000. Le grec est la langue principale dans le sud de l’île, et l’anglais y est très répandu : une page en grec, avec une version anglaise pour les résidents étrangers, touche le plus de monde. Pour éviter les livraisons manquées, demande un repère et un numéro joignable.',
        en: 'Instagram reaches about 760,000 people and Facebook about 746,000 in Cyprus at the end of 2025, according to DataReportal, and Messenger about 565,000. Greek is the main language in the south of the island, and English is widely spoken: a page in Greek, with an English version for foreign residents, reaches the most people. To avoid failed deliveries, ask for a landmark and a reachable number.',
      },
      {
        fr: 'Les temps forts : le Black Friday, Noël, la Pâque orthodoxe (souvent à une autre date que la Pâque catholique), les fêtes du prénom, la Saint-Valentin et l’été. Comme partout dans l’Union européenne, le client a en principe 14 jours pour se rétracter après un achat à distance.',
        en: 'Key periods: Black Friday, Christmas, Orthodox Easter (often on a different date from Catholic Easter), name days, Valentine’s Day and summer. As everywhere in the European Union, customers generally have 14 days to withdraw after a distance purchase.',
      },
    ],
    tips: [
      {
        fr: 'Sois clair sur le paiement : le paiement en ligne n’est pas encore proposé par Zuri à Chypre. Tu encaisses à la remise si tu livres toi-même ; un virement ou un acompte se fait sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: online payment is not offered by Zuri in Cyprus yet. You collect on hand-over if you deliver yourself; a transfer or deposit goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée tes zones dans Zuri ville par ville : Nicosie, Limassol, Larnaca, Paphos, chacune avec son prix et son délai. Les distances sont courtes, mais une tournée par ville et par jour reste plus rentable.',
        en: 'Set up your zones in Zuri town by town: Nicosia, Limassol, Larnaca, Paphos, each with its own price and delay. Distances are short, but one round per town per day is still more profitable.',
      },
      {
        fr: 'Confirme chaque commande par téléphone, WhatsApp ou Viber, selon ce que ton client utilise. Tes closers passent la commande en confirmée ou injoignable et fixent l’heure de remise.',
        en: 'Confirm each order by phone, WhatsApp or Viber, whichever your customer uses. Your closers mark the order confirmed or unreachable and set the hand-over time.',
      },
      {
        fr: 'Renomme les libellés du formulaire en grec ou en anglais selon ta clientèle, et ajoute un champ « repère ou indication pour trouver l’adresse ».',
        en: 'Rename the form labels in Greek or English depending on your customers, and add a “landmark or directions to find the address” field.',
      },
      {
        fr: 'Prépare la Pâque orthodoxe et Noël avec des packs, un compte à rebours et des codes promo appliqués automatiquement au formulaire.',
        en: 'Prepare Orthodox Easter and Christmas with bundles, a countdown timer and promo codes applied automatically to the form.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, pour que tes pubs Instagram et Facebook apprennent à partir des commandes confirmées.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, so your Instagram and Facebook ads learn from confirmed orders.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram.', en: 'Cosmetics and skin care, often requested on Instagram.' },
      { fr: 'Accessoires pour l’été et la plage : sacs, chapeaux, produits solaires.', en: 'Summer and beach accessories: bags, hats, sun care.' },
      { fr: 'Vêtements et bijoux de petites marques.', en: 'Clothing and jewellery from small brands.' },
      { fr: 'Idées cadeaux pour la Pâque orthodoxe, Noël et les fêtes du prénom.', en: 'Gift ideas for Orthodox Easter, Christmas and name days.' },
      { fr: 'Gadgets de maison et petit électroménager qui se montrent bien en vidéo.', en: 'Home gadgets and small appliances that show well on video.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri à Chypre ?', en: 'Can I take online payments with Zuri in Cyprus?' },
        a: {
          fr: 'Pas pour l’instant : le paiement en ligne n’est pas encore proposé par Zuri à Chypre. Tu peux encaisser à la remise si tu livres toi-même, ou passer par un livreur qui encaisse pour toi et te reverse l’argent. Un virement ou un acompte se fait sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now: online payment is not offered by Zuri in Cyprus yet. You can collect on hand-over if you deliver yourself, or use a courier who collects for you and pays you back. A transfer or deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix à Chypre ?', en: 'Which currency are my prices shown in for Cyprus?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et te le propose automatiquement quand tu crées ta boutique pour Chypre.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store for Cyprus.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il à Chypre ?', en: 'Does cash on delivery exist in Cyprus?' },
        a: {
          fr: 'Oui, sous plusieurs formes : BOX NOW propose un paiement après arrivée du colis au casier, par lien en ligne. Le paiement en espèces à la porte dépend du livreur que tu choisis. Le plus simple pour une petite boutique est de livrer toi-même dans ta ville et d’encaisser à la remise.',
          en: 'Yes, in several forms: BOX NOW offers payment after the parcel reaches the locker, through an online link. Cash payment at the door depends on the courier you choose. The simplest option for a small store is to deliver yourself in your town and collect on hand-over.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en grec ?', en: 'Can I write my store in Greek?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire peuvent être en grec ou en anglais. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be in Greek or English. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Adyen : moyens de paiement à Chypre', url: 'https://www.adyen.com/payment-methods-guides/europe/cyprus' },
      { label: 'BOX NOW Chypre : réseau de casiers', url: 'https://boxnow.cy/en' },
      { label: 'BOX NOW Chypre : service BOX NOW COD (paiement après arrivée au casier)', url: 'https://boxnow.cy/en/antikatavoli' },
      { label: 'Cyprus Post : casiers automatiques Parcel24', url: 'https://www.cypruspost.post/el/parcel24' },
      { label: 'DataReportal : Digital 2026 Cyprus (données fin 2025)', url: 'https://datareportal.com/reports/digital-2026-cyprus' },
      YOUR_EUROPE,
    ],
  },
  {
    slug: 'malte',
    iso: 'MT',
    name: { fr: 'Malte', en: 'Malta' },
    inName: 'à Malte',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['La Valette', 'Birkirkara', 'Mosta', 'Qormi', 'Sliema', 'Victoria (Gozo)'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne à Malte : boutique rapide | Zuri',
      en: 'Sell online in Malta: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Malte : boutique rapide sur téléphone, prix en euros, commandes confirmées par message, livraison par toi-même ou en casier, de Malte à Gozo.',
      en: 'Sell online in Malta: fast mobile store, prices in euros, orders confirmed by message, your own delivery or lockers, from Malta to Gozo.',
    },
    h1: {
      fr: 'Vendre en ligne à Malte avec une boutique rapide',
      en: 'Sell online in Malta with a fast store',
    },
    intro: {
      fr: 'À Malte, les distances sont courtes et beaucoup de petites marques livrent elles-mêmes. La carte et les portefeuilles sont courants, et le paiement à la livraison sert surtout aux clients qui ne veulent pas payer en ligne. Zuri a du sens si tu livres toi-même, si tu vends via Facebook, Instagram ou TikTok et que tu confirmes chaque commande par message, ou si tu proposes le retrait chez toi. Tes prix s’affichent en euros. Le paiement en ligne n’est pas encore proposé par Zuri à Malte.',
      en: 'In Malta, distances are short and many small brands deliver themselves. Cards and wallets are common, and cash on delivery mainly serves customers who do not want to pay online. Zuri makes sense if you deliver yourself, sell through Facebook, Instagram or TikTok and confirm each order by message, or offer pickup at your place. Your prices show in euros. Online payment is not offered by Zuri in Malta yet.',
    },
    market: [
      {
        fr: 'Selon Adyen, les espèces sont acceptées partout et servent souvent pour les petits montants, tandis que la carte et les portefeuilles comme Apple Pay sont courants. Nous n’avons pas trouvé de chiffre fiable sur la part du paiement à la livraison dans les achats en ligne maltais : il existe, mais reste une option pour une partie des clients, pas la norme.',
        en: 'According to Adyen, cash is accepted everywhere and is often used for small amounts, while cards and wallets such as Apple Pay are common. We found no reliable figure on the share of cash on delivery in Maltese online purchases: it exists, but remains an option for part of the customers, not the norm.',
      },
      {
        fr: 'MaltaPost propose aux entreprises un service d’encaissement à la livraison : le facteur encaisse au moment de la remise et l’argent t’est reversé. La poste le présente pour les clients qui n’ont pas de moyen de payer en ligne ou qui hésitent à donner leur carte. MaltaPost a aussi des casiers Easipik, ouverts 24 h sur 24 à Malte et à Gozo, où le client reçoit un code par SMS et e-mail.',
        en: 'MaltaPost offers businesses a payment collection service on delivery: the postman collects at hand-over and the money is forwarded to you. The post office presents it for customers who have no way to pay online or are wary of giving their card. MaltaPost also has Easipik lockers, open 24/7 in Malta and Gozo, where customers get a code by SMS and email.',
      },
      {
        fr: 'Facebook atteint environ 375 000 personnes (68,7 % de la population), Instagram environ 274 000 et TikTok environ 263 000 adultes fin 2025, selon DataReportal. L’anglais et le maltais sont les deux langues officielles : une boutique en anglais convient à presque tout le monde, et quelques mots en maltais créent de la proximité. Gozo est reliée à Malte par ferry : prévois un délai et un frais à part.',
        en: 'Facebook reaches about 375,000 people (68.7% of the population), Instagram about 274,000 and TikTok about 263,000 adults at the end of 2025, according to DataReportal. English and Maltese are the two official languages: a store in English suits almost everyone, and a few words in Maltese build closeness. Gozo is linked to Malta by ferry: plan a separate delay and fee.',
      },
      {
        fr: 'Les temps forts : le Black Friday, Noël, la Saint-Valentin, la fête des mères en mai et la saison des fêtes de village en été. Comme partout dans l’Union européenne, le client a en principe 14 jours pour se rétracter après un achat à distance.',
        en: 'Key periods: Black Friday, Christmas, Valentine’s Day, Mother’s Day in May and the summer village feast season. As everywhere in the European Union, customers generally have 14 days to withdraw after a distance purchase.',
      },
    ],
    tips: [
      {
        fr: 'Sois clair sur le paiement : le paiement en ligne n’est pas encore proposé par Zuri à Malte. Tu encaisses à la remise si tu livres toi-même, ou par l’encaissement à la livraison de MaltaPost ; un virement ou un acompte se fait sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: online payment is not offered by Zuri in Malta yet. You collect on hand-over if you deliver yourself, or through MaltaPost’s payment collection on delivery; a transfer or deposit goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée tes zones dans Zuri : le nord de Malte, le centre et la région du port, le sud, et une zone Gozo avec un délai et un frais plus élevés. Offre la livraison au-dessus d’un montant pour pousser le panier.',
        en: 'Set up your zones in Zuri: northern Malta, the centre and harbour area, the south, and a Gozo zone with a longer delay and higher fee. Offer free delivery above a set amount to grow the basket.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp, Messenger ou téléphone : tes closers passent la commande en confirmée ou injoignable dans Zuri et fixent l’heure de remise.',
        en: 'Confirm each order by WhatsApp, Messenger or phone: your closers mark the order confirmed or unreachable in Zuri and set the hand-over time.',
      },
      {
        fr: 'Ajoute un champ « nom de la maison ou de l’immeuble » au formulaire : à Malte, les adresses mentionnent souvent le nom de la maison en plus du numéro.',
        en: 'Add a “house or building name” field to the form: in Malta, addresses often include the house name as well as the number.',
      },
      {
        fr: 'Utilise la preuve sociale et l’urgence de Zuri (ventes récentes, stock limité, compte à rebours) : sur un petit marché où tout le monde se connaît, la confiance et le bouche à oreille comptent beaucoup.',
        en: 'Use Zuri’s social proof and urgency tools (recent sales, limited stock, countdown): in a small market where everyone knows each other, trust and word of mouth matter a lot.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et cible bien ta zone : l’audience maltaise est petite, inutile de payer des clics hors de l’île.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and target your area well: the Maltese audience is small, no need to pay for clicks off the island.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and skin care, often requested on Instagram and TikTok.' },
      { fr: 'Accessoires pour l’été et la plage.', en: 'Summer and beach accessories.' },
      { fr: 'Vêtements et bijoux de petites marques locales.', en: 'Clothing and jewellery from small local brands.' },
      { fr: 'Produits d’une communauté vendus localement, livrés en main propre.', en: 'Community products sold locally, hand delivered.' },
      { fr: 'Idées cadeaux pour Noël, la Saint-Valentin et la fête des mères.', en: 'Gift ideas for Christmas, Valentine’s Day and Mother’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri à Malte ?', en: 'Can I take online payments with Zuri in Malta?' },
        a: {
          fr: 'Pas pour l’instant : le paiement en ligne n’est pas encore proposé par Zuri à Malte. Tu peux encaisser à la remise si tu livres toi-même, ou utiliser le service d’encaissement à la livraison de MaltaPost. Un virement ou un acompte se fait sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now: online payment is not offered by Zuri in Malta yet. You can collect on hand-over if you deliver yourself, or use MaltaPost’s payment collection on delivery service. A transfer or deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix à Malte ?', en: 'Which currency are my prices shown in for Malta?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et te le propose automatiquement quand tu crées ta boutique pour Malte.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store for Malta.',
        },
      },
      {
        q: { fr: 'Comment livrer à Gozo ?', en: 'How do I deliver to Gozo?' },
        a: {
          fr: 'Crée une zone Gozo dans Zuri avec un délai et un frais à part, puisque les colis passent par le ferry. Tu peux aussi proposer un casier Easipik à Gozo ou regrouper tes livraisons sur un jour fixe.',
          en: 'Create a Gozo zone in Zuri with its own delay and fee, since parcels go by ferry. You can also offer an Easipik locker on Gozo or group your deliveries on a fixed day.',
        },
      },
      {
        q: { fr: 'En quelle langue écrire ma boutique à Malte ?', en: 'Which language should my store be in for Malta?' },
        a: {
          fr: 'L’anglais suffit pour la plupart des clients, et tu peux ajouter du maltais dans tes textes et tes libellés de formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'English works for most customers, and you can add Maltese to your texts and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'MaltaPost : service d’encaissement à la livraison (Cash on Delivery)', url: 'https://www.maltapost.com/payment-collection-service' },
      { label: 'MaltaPost : casiers Easipik à Malte et Gozo', url: 'https://www.maltapost.com/easipik' },
      { label: 'Adyen : moyens de paiement à Malte', url: 'https://www.adyen.com/payment-methods-guides/europe/malta' },
      { label: 'DataReportal : Digital 2026 Malta (données fin 2025)', url: 'https://datareportal.com/reports/digital-2026-malta' },
      YOUR_EUROPE,
    ],
  },
]

export const DELIVERY_W3_EUROPE_CENTRE: Record<string, L10n> = {
  slovaquie: {
    fr: 'En Slovaquie, Packeta, Slovenská pošta et DPD livrent avec paiement à la livraison (dobierka) et reversent l’argent au vendeur ; en point Packeta, le client paie en espèces ou par carte, mais un Z-BOX demande un paiement à l’avance dans l’application.',
    en: 'In Slovakia, Packeta, Slovenská pošta and DPD deliver with cash on delivery (dobierka) and pay sellers back; at a Packeta point, customers pay in cash or by card, but a Z-BOX requires paying in advance in the app.',
  },
  slovenie: {
    fr: 'En Slovénie, Pošta Slovenije et GLS livrent contre remboursement : le client peut payer par carte au facteur ou au casier GLS Paketomat (aussi avec Flik), et le transporteur reverse l’argent au vendeur.',
    en: 'In Slovenia, Pošta Slovenije and GLS deliver with cash on delivery: customers can pay by card to the postman or at a GLS Paketomat locker (also with Flik), and the carrier pays sellers back.',
  },
  lituanie: {
    fr: 'En Lituanie, la plupart des colis vont en casier (LP Express, Omniva, DPD) et se paient en ligne à la commande ; un service contre remboursement existe chez Omniva, mais il reste peu choisi. Le paiement à la remise marche surtout quand le vendeur livre lui-même.',
    en: 'In Lithuania, most parcels go to lockers (LP Express, Omniva, DPD) and are paid online when ordering; Omniva offers a cash on delivery service, but it is rarely chosen. Payment on hand-over mostly works when the seller delivers themselves.',
  },
  lettonie: {
    fr: 'En Lettonie, presque tous les acheteurs utilisent les casiers à colis (Omniva, DPD et d’autres réseaux) et paient en ligne ; le paiement à la livraison est rare, et les zones rurales demandent plus de délai.',
    en: 'In Latvia, almost all shoppers use parcel lockers (Omniva, DPD and other networks) and pay online; cash on delivery is rare, and rural areas take longer.',
  },
  estonie: {
    fr: 'En Estonie, la grande majorité des achats part en casier (Omniva, DPD, Smartpost) ; le colis contre remboursement d’Omniva (lunapakk) se paie dans l’application avant le retrait, et le paiement à la remise suppose que le vendeur livre lui-même.',
    en: 'In Estonia, the vast majority of purchases go to lockers (Omniva, DPD, Smartpost); Omniva’s cash on delivery parcel (lunapakk) is paid in the app before pickup, and payment on hand-over means the seller delivers themselves.',
  },
  chypre: {
    fr: 'À Chypre, les casiers BOX NOW et Parcel24 de Cyprus Post complètent la livraison à domicile ; avec BOX NOW COD, le client paie par lien en ligne une fois le colis arrivé. Pour un paiement à la porte, le plus sûr est de livrer toi-même.',
    en: 'In Cyprus, BOX NOW lockers and Cyprus Post’s Parcel24 complement home delivery; with BOX NOW COD, the customer pays through an online link once the parcel arrives. For payment at the door, the safest option is to deliver yourself.',
  },
  malte: {
    fr: 'À Malte, MaltaPost livre et propose un service d’encaissement à la livraison, ainsi que des casiers Easipik à Malte et à Gozo ; Gozo passe par le ferry et demande un délai à part.',
    en: 'In Malta, MaltaPost delivers and offers a payment collection on delivery service, plus Easipik lockers in Malta and Gozo; Gozo goes by ferry and needs a separate delay.',
  },
}

export const CITIES_W3_EUROPE_CENTRE: CityData[] = [
  { slug: 'bratislava', name: 'Bratislava', country: 'slovaquie', big: true, areas: ['Staré Mesto', 'Ružinov', 'Nové Mesto', 'Petržalka', 'Karlova Ves', 'Dúbravka', 'Rača', 'Vrakuňa', 'Podunajské Biskupice', 'Devínska Nová Ves'], note: { fr: 'Capitale de la Slovaquie, Bratislava concentre une grande part du pouvoir d’achat du pays et un réseau très dense de points de retrait et de casiers.', en: 'Slovakia’s capital, Bratislava has a large share of the country’s purchasing power and a very dense network of pickup points and lockers.' }, tip: { fr: 'Le Danube sépare Petržalka du centre : fais-en une zone à part si tu livres toi-même, et pour les grands ensembles de Petržalka ou Dúbravka, demande l’étage et le nom sur la sonnette, ou propose un point Packeta proche.', en: 'The Danube separates Petržalka from the centre: make it a separate zone if you deliver yourself, and for the large estates of Petržalka or Dúbravka, ask for the floor and the name on the doorbell, or suggest a nearby Packeta point.' } },
  { slug: 'kosice', name: 'Košice', country: 'slovaquie', areas: ['Staré Mesto', 'Západ', 'Sídlisko KVP', 'Dargovských hrdinov', 'Nad jazerom', 'Juh', 'Sever', 'Šaca'], note: { fr: 'Deuxième ville de Slovaquie et grand centre de l’est du pays, Košice est une ville universitaire et industrielle, où la dobierka reste très demandée.', en: 'Slovakia’s second city and the main centre of the east, Košice is a university and industrial city where dobierka is still in high demand.' }, tip: { fr: 'Les grands ensembles comme Sídlisko KVP, Dargovských hrdinov ou Nad jazerom sont éloignés du centre : regroupe tes livraisons par quartier, et pour les clients absents en journée, oriente vers un point de retrait avec personnel où ils peuvent payer en espèces.', en: 'Large estates like Sídlisko KVP, Dargovských hrdinov or Nad jazerom are far from the centre: group deliveries by district, and for customers away during the day, point them to a staffed pickup point where they can pay in cash.' } },
  { slug: 'ljubljana', name: 'Ljubljana', country: 'slovenie', big: true, areas: ['Center', 'Bežigrad', 'Šiška', 'Vič', 'Moste', 'Fužine', 'Rudnik', 'Črnuče', 'Šentvid', 'Polje'], note: { fr: 'Capitale et première ville de Slovénie, Ljubljana concentre une grande part des acheteurs en ligne du pays et une population étudiante importante.', en: 'Slovenia’s capital and largest city, Ljubljana is home to a large share of the country’s online shoppers and a big student population.' }, tip: { fr: 'Le centre historique est en grande partie piéton : pour Center, propose la livraison en casier ou le retrait, et garde la livraison à domicile pour Bežigrad, Šiška, Vič ou Fužine, en demandant l’étage.', en: 'The historic centre is largely pedestrian: for Center, offer locker delivery or pickup, and keep home delivery for Bežigrad, Šiška, Vič or Fužine, asking for the floor.' } },
  { slug: 'vilnius', name: 'Vilnius', country: 'lituanie', big: true, areas: ['Senamiestis', 'Naujamiestis', 'Žirmūnai', 'Antakalnis', 'Fabijoniškės', 'Pašilaičiai', 'Šeškinė', 'Justiniškės', 'Pilaitė', 'Naujininkai'], note: { fr: 'Capitale et première ville de Lituanie, Vilnius concentre une grande part du pouvoir d’achat et des entreprises du pays, avec des casiers à colis dans tous les quartiers.', en: 'Lithuania’s capital and largest city, Vilnius has a large share of the country’s purchasing power and businesses, with parcel lockers in every district.' }, tip: { fr: 'Si tu livres toi-même, fais une tournée par grand secteur (le centre, puis les quartiers résidentiels du nord-ouest comme Fabijoniškės, Pašilaičiai et Justiniškės) et convenez d’une heure de remise par message ; sinon, propose le casier le plus proche.', en: 'If you deliver yourself, run one round per large sector (the centre, then the north western residential districts such as Fabijoniškės, Pašilaičiai and Justiniškės) and agree on a hand-over time by message; otherwise, offer the nearest locker.' } },
  { slug: 'riga', name: 'Riga', country: 'lettonie', big: true, areas: ['Centrs', 'Vecrīga', 'Āgenskalns', 'Purvciems', 'Pļavnieki', 'Imanta', 'Ķengarags', 'Teika', 'Ziepniekkalns', 'Mežaparks'], note: { fr: 'Capitale et de loin première ville de Lettonie, Riga concentre une grande partie des acheteurs en ligne et un réseau de casiers qui permet souvent une livraison le lendemain.', en: 'Latvia’s capital and by far its largest city, Riga is home to a large share of online shoppers and a locker network that often allows next day delivery.' }, tip: { fr: 'La Daugava sépare la rive gauche (Āgenskalns, Imanta, Ziepniekkalns) du centre : sépare les deux rives dans tes zones si tu livres toi-même, et demande l’entrée et l’étage dans les grands ensembles comme Purvciems ou Pļavnieki.', en: 'The Daugava separates the left bank (Āgenskalns, Imanta, Ziepniekkalns) from the centre: split the two banks in your zones if you deliver yourself, and ask for the entrance and floor in large estates like Purvciems or Pļavnieki.' } },
  { slug: 'tallinn', name: 'Tallinn', country: 'estonie', big: true, areas: ['Kesklinn', 'Vanalinn', 'Kalamaja', 'Põhja-Tallinn', 'Kristiine', 'Mustamäe', 'Lasnamäe', 'Haabersti', 'Nõmme', 'Pirita'], note: { fr: 'Capitale de l’Estonie et grand pôle technologique, Tallinn concentre une grande partie de l’activité économique du pays et une clientèle très habituée aux casiers à colis.', en: 'Estonia’s capital and a major tech hub, Tallinn concentrates a large part of the country’s economic activity and customers very used to parcel lockers.' }, tip: { fr: 'La vieille ville (Vanalinn) se prête mal à la voiture : propose le retrait ou un casier proche, et garde la livraison à domicile pour Mustamäe, Lasnamäe ou Haabersti, en demandant le code d’entrée et l’étage.', en: 'The old town (Vanalinn) is hard to reach by car: offer pickup or a nearby locker, and keep home delivery for Mustamäe, Lasnamäe or Haabersti, asking for the entry code and floor.' } },
  { slug: 'nicosia', name: 'Nicosie', nameEn: 'Nicosia', country: 'chypre', big: true, areas: ['Centre historique', 'Strovolos', 'Lakatamia', 'Engomi', 'Aglantzia', 'Latsia', 'Agios Dometios', 'Lykavitos', 'Kaimakli', 'Geri'], note: { fr: 'Capitale de Chypre, Nicosie réunit l’administration, les banques et une grande part des acheteurs de l’île, avec une agglomération formée de plusieurs municipalités.', en: 'Cyprus’s capital, Nicosia brings together government, banks and a large share of the island’s shoppers, with a metro area made of several municipalities.' }, tip: { fr: 'L’agglomération est faite de municipalités distinctes (Strovolos, Lakatamia, Engomi, Aglantzia, Latsia) : crée une zone par groupe de municipalités si tu livres toi-même, et demande un repère, car certaines rues portent le même nom d’une municipalité à l’autre.', en: 'The metro area is made of separate municipalities (Strovolos, Lakatamia, Engomi, Aglantzia, Latsia): create one zone per group of municipalities if you deliver yourself, and ask for a landmark, as some street names repeat from one municipality to another.' } },
  { slug: 'limassol', name: 'Limassol', country: 'chypre', areas: ['Centre-ville', 'Neapolis', 'Agia Zoni', 'Zakaki', 'Mesa Geitonia', 'Agios Athanasios', 'Germasogeia', 'Kato Polemidia', 'Ypsonas', 'Agios Tychonas'], note: { fr: 'Deuxième ville de Chypre et grand port de l’île, Limassol accueille beaucoup d’entreprises internationales et de résidents étrangers, souvent anglophones.', en: 'Cyprus’s second city and main port, Limassol hosts many international companies and foreign residents, often English speaking.' }, tip: { fr: 'La ville s’étire le long de la côte : sépare l’ouest (Zakaki, Kato Polemidia, Ypsonas), le centre et l’est touristique (Germasogeia, Agios Tychonas) dans tes zones, et prévois ta page et ta confirmation aussi en anglais.', en: 'The city stretches along the coast: split the west (Zakaki, Kato Polemidia, Ypsonas), the centre and the tourist east (Germasogeia, Agios Tychonas) in your zones, and have your page and confirmation in English too.' } },
  { slug: 'valletta', name: 'La Valette', nameEn: 'Valletta', country: 'malte', big: true, areas: ['La Valette', 'Floriana', 'Sliema', 'St Julian’s', 'Gżira', 'Msida', 'Birkirkara', 'Ħamrun', 'Marsa', 'Paola'], note: { fr: 'Capitale de Malte, La Valette est au cœur de la région du Grand Port, où se trouvent les communes les plus peuplées et les plus commerçantes de l’île, de Sliema à Birkirkara.', en: 'Malta’s capital, Valletta sits at the heart of the Grand Harbour area, home to the island’s most populated and commercial towns, from Sliema to Birkirkara.' }, tip: { fr: 'La Valette est en grande partie piétonne et le stationnement est difficile autour du port : propose un casier Easipik ou une heure de remise fixe, et regroupe Sliema, St Julian’s et Gżira dans une même tournée.', en: 'Valletta is largely pedestrian and parking around the harbour is hard: offer an Easipik locker or a fixed hand-over time, and group Sliema, St Julian’s and Gżira into one round.' } },
]
