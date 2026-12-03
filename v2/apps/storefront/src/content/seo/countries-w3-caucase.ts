/**
 * Pages pays « vague 3 », Caucase et Asie centrale : Géorgie, Arménie, Azerbaïdjan, Kazakhstan, Ouzbékistan.
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée,
 * faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison quand le vendeur livre lui-même ou passe
 * par un livreur qui encaisse ; paiement en ligne pas encore proposé dans ces pays.
 * Zuri n’a pas d’intégration Telegram : les clients peuvent écrire sur Telegram, mais le bouton de Zuri est un bouton WhatsApp.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_CAUCASE: CountryPage[] = [
  {
    slug: 'georgie',
    iso: 'GE',
    name: { fr: 'Géorgie', en: 'Georgia' },
    inName: 'en Géorgie',
    region: 'caucase-asie-centrale',
    primaryLang: 'en',
    currency: { code: 'GEL', label: { fr: 'lari', en: 'lari' } },
    cities: ['Tbilissi', 'Batoumi', 'Koutaïssi', 'Roustavi', 'Zougdidi'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Géorgie : paiement à la livraison | Zuri',
      en: 'Sell online in Georgia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Géorgie : boutique gratuite en lari, paiement à la livraison, commandes depuis Facebook et Instagram, zones à Tbilissi et Batoumi.',
      en: 'Sell online in Georgia: free store in lari, cash on delivery, orders from Facebook and Instagram, delivery zones in Tbilisi and Batumi.',
    },
    h1: {
      fr: 'Vendre en ligne en Géorgie avec le paiement à la livraison',
      en: 'Sell online in Georgia with cash on delivery',
    },
    intro: {
      fr: 'En Géorgie, beaucoup de clients préfèrent encore payer à la réception, même si la carte et le paiement à l’avance progressent. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en lari, et tes clients venus de Facebook ou d’Instagram commandent en 30 secondes puis paient au livreur.',
      en: 'In Georgia, many customers still prefer to pay on receipt, even though cards and prepayment are growing. With Zuri, you build a store that loads fast on phones, your prices show in lari, and customers who find you on Facebook or Instagram order in 30 seconds and pay the courier.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison reste le moyen de paiement le plus courant pour les commandes en ligne locales, selon le service de coursier Trackings.GE, qui note aussi que le paiement à l’avance gagne du terrain et que beaucoup de boutiques proposent les deux. La carte bancaire progresse vite, surtout chez les jeunes et en ville.',
        en: 'Cash on delivery is still the most common payment method for local online orders, according to the courier service Trackings.GE, which also notes that prepayment is gaining ground and that many stores offer both. Bank cards are growing fast, especially among young and urban buyers.',
      },
      {
        fr: 'Le commerce en ligne reste encore modeste : selon Galt & Taggart, repris par BM.ge, les ventes en ligne pesaient environ 8 % du commerce de détail au premier semestre 2025, dont une grande partie en achats à l’étranger (Temu en tête). Pour une boutique locale, l’argument fort est la livraison rapide et le paiement à la réception.',
        en: 'Online commerce is still modest: according to Galt & Taggart, quoted by BM.ge, online sales were about 8% of retail turnover in the first half of 2025, a large part of it cross-border (Temu first). For a local store, the strong arguments are fast delivery and paying on receipt.',
      },
      {
        fr: 'Pour livrer, les boutiques combinent leur propre coursier à Tbilissi, des services de coursiers qui encaissent à la livraison comme Trackings.GE (réservé aux entreprises enregistrées, avec contrat), la Poste géorgienne pour les régions, et Glovo ou Wolt pour l’express en ville. Le revendeur d’électronique Zoommer, par exemple, réserve son express à Tbilissi et Koutaïssi.',
        en: 'To deliver, stores combine their own courier in Tbilisi, courier services that collect cash on delivery such as Trackings.GE (for registered businesses with a contract), Georgian Post for the regions, and Glovo or Wolt for express in town. The electronics retailer Zoommer, for example, limits express delivery to Tbilisi and Kutaisi.',
      },
      {
        fr: 'Facebook est de loin le premier réseau social : selon le Caucasus Barometer 2021 analysé par le CRRC, il touchait 69 % de la population, devant YouTube (61 %), Instagram (26 %) et TikTok (19 %). Les jeunes urbains utilisent plusieurs plateformes à la fois. Beaucoup de petites boutiques vendent depuis une page Facebook ou un compte Instagram et finissent la vente par message.',
        en: 'Facebook is by far the leading social network: according to the 2021 Caucasus Barometer analysed by CRRC, it reached 69% of the population, ahead of YouTube (61%), Instagram (26%) and TikTok (19%). Young urban users use several platforms at once. Many small stores sell from a Facebook page or an Instagram account and close the sale by message.',
      },
      {
        fr: 'Les temps forts : le Black Friday, devenu un rendez-vous suivi, le Nouvel An (la plus grande fête de cadeaux), le Noël orthodoxe le 7 janvier, la fête des mères le 3 mars et la journée des femmes le 8 mars, puis la Pâque orthodoxe. L’été, Batoumi et la côte vivent au rythme des touristes.',
        en: 'Key periods: Black Friday, now a well followed date, New Year (the biggest gift season), Orthodox Christmas on 7 January, Mother’s Day on 3 March and Women’s Day on 8 March, then Orthodox Easter. In summer, Batumi and the coast live to the rhythm of tourists.',
      },
    ],
    tips: [
      {
        fr: 'Mets le lien de ta boutique Zuri dans ta page Facebook, ta bio Instagram et tes pubs : le client choisit sa taille ou sa couleur et commande en 30 secondes, au lieu d’attendre une réponse en message.',
        en: 'Put your Zuri store link on your Facebook page, in your Instagram bio and in your ads: buyers pick their size or colour and order in 30 seconds, instead of waiting for a reply by message.',
      },
      {
        fr: 'Crée tes zones de livraison dans Zuri : Tbilissi, Roustavi, Batoumi, Koutaïssi, puis le reste du pays, avec un prix et un délai par zone. Tu peux offrir la livraison au-dessus d’un montant en lari.',
        en: 'Set up your delivery zones in Zuri: Tbilisi, Rustavi, Batumi, Kutaisi, then the rest of the country, each with its own fee and delay. You can offer free delivery above an amount in lari.',
      },
      {
        fr: 'Écris les libellés du formulaire en géorgien (tu peux les renommer dans Zuri) et ajoute un champ pour le quartier et un repère : les adresses en dehors du centre sont souvent difficiles à trouver.',
        en: 'Write the form labels in Georgian (you can rename them in Zuri) and add a field for the district and a landmark: addresses outside the centre are often hard to find.',
      },
      {
        fr: 'Confirme chaque commande par téléphone ou WhatsApp avant l’envoi. Tes closers voient les commandes dans Zuri et les passent en confirmée ou injoignable : tu limites les colis refusés, qui coûtent cher avec le paiement à la livraison.',
        en: 'Confirm each order by phone or WhatsApp before shipping. Your closers see orders in Zuri and mark them confirmed or unreachable: you cut refused parcels, which are costly with cash on delivery.',
      },
      {
        fr: 'Sois clair sur le paiement : tes prix s’affichent en lari et tu encaisses à la livraison, toi-même ou via un coursier qui te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en Géorgie.',
        en: 'Be clear about payment: your prices show in lari and you collect on delivery, yourself or through a courier who pays you back. Online payment is not offered by Zuri in Georgia yet.',
      },
      {
        fr: 'Prépare tes packs de 2 ou 3 pièces, ton compte à rebours et un code promo pour le Black Friday et le Nouvel An : le popup de sortie de page peut proposer le code, appliqué automatiquement au formulaire.',
        en: 'Prepare 2 or 3 piece bundles, a countdown timer and a promo code for Black Friday and New Year: the exit popup can offer the code, applied automatically to the form.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions dans Zuri : sur un marché où Facebook domine, tes pubs apprennent à partir des vraies commandes.',
        en: 'Set up your Facebook pixel with the Conversions API in Zuri: in a market where Facebook leads, your ads learn from real orders.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et chaussures, souvent achetés en ligne selon les enquêtes locales.', en: 'Clothes and shoes, often bought online according to local surveys.' },
      { fr: 'Accessoires téléphone et petite électronique : écouteurs, chargeurs, montres connectées.', en: 'Phone accessories and small electronics: earbuds, chargers, smartwatches.' },
      { fr: 'Cosmétiques et soins de la peau, souvent demandés sur Instagram.', en: 'Cosmetics and skin care, often requested on Instagram.' },
      { fr: 'Idées cadeaux pour le Nouvel An et le 8 mars : coffrets, bijoux, parfums.', en: 'Gift ideas for New Year and 8 March: gift sets, jewellery, perfumes.' },
      { fr: 'Articles pour la maison et la cuisine qui se montrent bien en vidéo.', en: 'Home and kitchen items that show well on video.' },
      { fr: 'Produits locaux (vin, miel, épices, artisanat) vendus aux habitants et aux visiteurs.', en: 'Local products (wine, honey, spices, crafts) sold to residents and visitors.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Géorgie ?', en: 'Can I take online payments with Zuri in Georgia?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri en Géorgie. Tu encaisses à la livraison : tu livres toi-même ou tu passes par un coursier qui encaisse et te reverse l’argent. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Georgia yet. You collect on delivery: you deliver yourself or use a courier who collects and pays you back. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En lari géorgien (GEL). Zuri gère le lari : tes prix, tes frais de livraison et ton seuil de livraison offerte s’affichent en lari.',
          en: 'In Georgian lari (GEL). Zuri supports the lari: your prices, delivery fees and free delivery threshold show in lari.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il encore courant en Géorgie ?', en: 'Is cash on delivery still common in Georgia?' },
        a: {
          fr: 'Oui. Il reste très utilisé pour les commandes locales, surtout chez une boutique que le client ne connaît pas encore, même si le paiement à l’avance progresse. Confirme chaque commande avant l’envoi pour limiter les refus.',
          en: 'Yes. It is still widely used for local orders, especially with a store the customer does not know yet, even though prepayment is growing. Confirm each order before shipping to limit refusals.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en géorgien ?', en: 'Can I write my store in Georgian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface itself is in French and English.',
        },
      },
      {
        q: { fr: 'Comment livrer hors de Tbilissi ?', en: 'How do I deliver outside Tbilisi?' },
        a: {
          fr: 'Passe par un service de coursier qui couvre les régions, ou par la Poste géorgienne, et crée une zone à part dans Zuri avec un délai plus long. Vérifie avec ton coursier s’il encaisse à la livraison et quand il te reverse l’argent.',
          en: 'Use a courier service that covers the regions, or Georgian Post, and create a separate zone in Zuri with a longer delay. Check with your courier whether they collect on delivery and when they pay you back.',
        },
      },
    ],
    sources: [
      { label: 'Trackings.GE : paiement à la livraison ou paiement à l’avance en Géorgie (blog du coursier)', url: 'https://trackings.ge/en/blog/cod-vs-prepayment-in-georgia' },
      { label: 'Trackings.GE : conditions du service de paiement à la livraison (entreprises enregistrées)', url: 'https://trackings.ge/en' },
      { label: 'CRRC Georgia : usage des réseaux sociaux, d’après le Caucasus Barometer 2021', url: 'https://crrc.ge/young-in-the-city-and-online-most-georgians-use-more-than-one-social-media-platform' },
      { label: 'BM.ge : la Géorgie reste derrière l’UE pour le commerce en ligne (Galt & Taggart, 2025)', url: 'https://bm.ge/en/news/despite-growth-georgia-still-lags-behind-the-eu-in-online-commerce-gt' },
      { label: 'Zoommer : partenaires et zones de livraison (Glovo, Wolt, Poste géorgienne)', url: 'https://zoommer.ge/en/info/delivery-service' },
      { label: 'U.S. International Trade Administration : guide commerce en ligne Géorgie', url: 'https://www.trade.gov/country-commercial-guides/georgia-ecommerce' },
    ],
  },
  {
    slug: 'armenie',
    iso: 'AM',
    name: { fr: 'Arménie', en: 'Armenia' },
    inName: 'en Arménie',
    region: 'caucase-asie-centrale',
    primaryLang: 'en',
    currency: { code: 'AMD', label: { fr: 'dram arménien', en: 'Armenian dram' } },
    cities: ['Erevan', 'Gyumri', 'Vanadzor', 'Etchmiadzin', 'Abovian'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Arménie : paiement à la livraison | Zuri',
      en: 'Sell online in Armenia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Arménie : boutique gratuite en drams, paiement à la livraison, commandes depuis Instagram et Facebook, zones de livraison à Erevan.',
      en: 'Sell online in Armenia: free store in drams, cash on delivery, orders from Instagram and Facebook, delivery zones in Yerevan.',
    },
    h1: {
      fr: 'Vendre en ligne en Arménie avec le paiement à la livraison',
      en: 'Sell online in Armenia with cash on delivery',
    },
    intro: {
      fr: 'En Arménie, le paiement à la livraison reste le moyen principal pour les commandes en ligne livrées sur place, même si la carte progresse. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en drams, et tes clients venus d’Instagram ou de Facebook commandent vite et paient à la réception.',
      en: 'In Armenia, cash on delivery is still the main method for online orders fulfilled locally, even as card use grows. With Zuri, you build a store that loads fast on phones, your prices show in drams, and customers who find you on Instagram or Facebook order quickly and pay on receipt.',
    },
    market: [
      {
        fr: 'Selon le guide pays de l’administration américaine du commerce (ITA), malgré la hausse de l’usage des cartes, le paiement en espèces à la livraison reste le moyen dominant pour les achats en ligne livrés localement. Apple Pay et Google Pay sont arrivés en 2022 via plusieurs banques, ce qui fait progresser le paiement sans contact.',
        en: 'According to the U.S. International Trade Administration country guide, despite growing card use, cash on delivery remains the dominant method for online purchases fulfilled locally. Apple Pay and Google Pay arrived in 2022 through several banks, which is helping contactless payment grow.',
      },
      {
        fr: 'Le commerce en ligne se développe surtout à Erevan et dans les villes. Beaucoup d’achats viennent de l’étranger via des transitaires comme Globbing ou ONEX, qui donnent une adresse à l’étranger et livrent ensuite en Arménie, avec des casiers à Erevan. La place de marché Wildberries est aussi bien implantée, avec des points de retrait surtout à Erevan et autour.',
        en: 'Online commerce is growing mostly in Yerevan and other cities. Many purchases come from abroad through forwarders such as Globbing or ONEX, which give you an address abroad and then deliver in Armenia, with lockers in Yerevan. The Wildberries marketplace is also well established, with pickup points mostly in and around Yerevan.',
      },
      {
        fr: 'Pour une petite boutique locale, la livraison se fait souvent par le vendeur lui-même ou par un coursier à Erevan, et par des services de coursiers ou la poste (HayPost) pour les autres villes. Yango Delivery propose aussi des livraisons express et de colis lourds. Vérifie avec chaque coursier s’il encaisse à la livraison et quand il te reverse l’argent.',
        en: 'For a small local store, delivery is often done by the seller or a courier in Yerevan, and by courier services or the post office (HayPost) for other cities. Yango Delivery also offers express and heavy parcel delivery. Check with each courier whether they collect cash on delivery and when they pay you back.',
      },
      {
        fr: 'Facebook et Instagram servent beaucoup à découvrir des produits, et de nombreux petits vendeurs prennent les commandes en message. Une page de commande claire évite les longs échanges sur le prix, la taille et la livraison.',
        en: 'Facebook and Instagram are widely used to discover products, and many small sellers take orders by message. A clear order page avoids long back and forth about price, size and delivery.',
      },
      {
        fr: 'Les temps forts : le Nouvel An (la grande saison des cadeaux), le Noël arménien le 6 janvier, la journée des femmes le 8 mars et la journée de la maternité et de la beauté le 7 avril, puis le Black Friday en novembre.',
        en: 'Key periods: New Year (the big gift season), Armenian Christmas on 6 January, Women’s Day on 8 March and Motherhood and Beauty Day on 7 April, then Black Friday in November.',
      },
    ],
    tips: [
      {
        fr: 'Mets le lien de ta boutique Zuri dans ta bio Instagram et tes publications Facebook : le client commande en 30 secondes avec un formulaire, et tu reçois la commande complète au lieu d’une suite de messages.',
        en: 'Put your Zuri store link in your Instagram bio and Facebook posts: buyers order in 30 seconds through a form, and you get the full order instead of a string of messages.',
      },
      {
        fr: 'Crée une zone Erevan avec un prix et un délai courts, puis des zones pour Gyumri, Vanadzor et le reste du pays. Tu peux offrir la livraison au-dessus d’un montant en drams.',
        en: 'Create a Yerevan zone with a short fee and delay, then zones for Gyumri, Vanadzor and the rest of the country. You can offer free delivery above an amount in drams.',
      },
      {
        fr: 'Écris tes fiches produit et les libellés du formulaire en arménien, ou en arménien et en russe : tu peux renommer les champs dans Zuri.',
        en: 'Write your product pages and form labels in Armenian, or in Armenian and Russian: you can rename the fields in Zuri.',
      },
      {
        fr: 'Confirme chaque commande par téléphone ou WhatsApp avant de partir livrer. Tes closers passent les commandes en confirmée ou injoignable dans Zuri : tu évites les trajets pour rien.',
        en: 'Confirm each order by phone or WhatsApp before going out to deliver. Your closers mark orders confirmed or unreachable in Zuri: you avoid wasted trips.',
      },
      {
        fr: 'Sois clair sur le paiement : tes prix s’affichent en drams et le client paie à la réception. Le paiement en ligne n’est pas encore proposé par Zuri en Arménie.',
        en: 'Be clear about payment: your prices show in drams and the customer pays on receipt. Online payment is not offered by Zuri in Armenia yet.',
      },
      {
        fr: 'Pour le Nouvel An et le 8 mars, prépare des packs cadeaux de 2 ou 3 pièces et un compte à rebours. Le popup de ventes récentes rassure les clients qui ne te connaissent pas encore.',
        en: 'For New Year and 8 March, prepare 2 or 3 piece gift bundles and a countdown timer. The recent sales popup reassures customers who do not know you yet.',
      },
      {
        fr: 'Active la relance des paniers abandonnés : un client qui a laissé son numéro sans finir peut être rappelé par tes closers.',
        en: 'Turn on abandoned cart recovery: a customer who left their number without finishing can be called back by your closers.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram.', en: 'Cosmetics and skin care, often requested on Instagram.' },
      { fr: 'Vêtements, sacs et accessoires de mode.', en: 'Clothes, bags and fashion accessories.' },
      { fr: 'Coffrets cadeaux pour le Nouvel An, le 8 mars et le 7 avril.', en: 'Gift sets for New Year, 8 March and 7 April.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Articles pour la maison et la cuisine.', en: 'Home and kitchen items.' },
      { fr: 'Produits locaux (fruits secs, café, artisanat) pour les habitants et les visiteurs.', en: 'Local products (dried fruit, coffee, crafts) for residents and visitors.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Arménie ?', en: 'Can I take online payments with Zuri in Armenia?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri en Arménie. Tu encaisses à la livraison : tu livres toi-même ou tu passes par un coursier qui encaisse et te reverse l’argent. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Armenia yet. You collect on delivery: you deliver yourself or use a courier who collects and pays you back. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dram arménien (AMD). Zuri gère le dram : tes prix et tes frais de livraison s’affichent en drams.',
          en: 'In Armenian dram (AMD). Zuri supports the dram: your prices and delivery fees show in drams.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant en Arménie ?', en: 'Is cash on delivery common in Armenia?' },
        a: {
          fr: 'Oui. Pour les commandes livrées sur place, c’est encore le moyen de paiement dominant, même si la carte et le paiement sans contact progressent.',
          en: 'Yes. For locally fulfilled orders, it is still the dominant payment method, even though cards and contactless payment are growing.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en arménien ?', en: 'Can I write my store in Armenian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'U.S. International Trade Administration : guide commerce en ligne Arménie (paiement à la livraison, Apple Pay et Google Pay en 2022)', url: 'https://www.trade.gov/country-commercial-guides/armenia-ecommerce' },
      { label: 'U.S. International Trade Administration : économie numérique en Arménie', url: 'https://www.trade.gov/country-commercial-guides/armenia-digital-economy' },
      { label: 'JAMnews : Wildberries en Arménie', url: 'https://jam-news.net/?p=173690' },
      { label: 'ONEX : choisir un point de retrait ou un casier en Arménie', url: 'https://blog.onex.am/en/pickuppoint' },
      { label: 'Yango Delivery Arménie : livraison express et colis lourds', url: 'https://delivery.yandex.com/am-en/cargo/' },
    ],
  },
  {
    slug: 'azerbaidjan',
    iso: 'AZ',
    name: { fr: 'Azerbaïdjan', en: 'Azerbaijan' },
    inName: 'en Azerbaïdjan',
    region: 'caucase-asie-centrale',
    primaryLang: 'en',
    currency: { code: 'AZN', label: { fr: 'manat azerbaïdjanais', en: 'Azerbaijani manat' } },
    cities: ['Bakou', 'Gandja', 'Soumgaït', 'Mingachevir', 'Lankaran'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Azerbaïdjan : paiement à la livraison | Zuri',
      en: 'Sell online in Azerbaijan: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Azerbaïdjan : boutique gratuite en manats, paiement en espèces à la livraison, commandes depuis Instagram et WhatsApp, zones à Bakou.',
      en: 'Sell online in Azerbaijan: free store in manats, cash on delivery, orders from Instagram and WhatsApp, delivery zones in Baku.',
    },
    h1: {
      fr: 'Vendre en ligne en Azerbaïdjan avec le paiement à la livraison',
      en: 'Sell online in Azerbaijan with cash on delivery',
    },
    intro: {
      fr: 'En Azerbaïdjan, une grande partie des clients préfère encore payer en espèces, même si le paiement électronique progresse. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en manats, et tes clients venus d’Instagram commandent en 30 secondes puis paient au livreur.',
      en: 'In Azerbaijan, many customers still prefer to pay in cash, even though electronic payment is growing. With Zuri, you build a store that loads fast on phones, your prices show in manats, and customers who find you on Instagram order in 30 seconds and pay the courier.',
    },
    market: [
      {
        fr: 'Selon le guide pays de l’administration américaine du commerce (ITA), la plupart des Azerbaïdjanais préfèrent encore payer en espèces, malgré l’existence de systèmes de paiement électronique, et le commerce en ligne part d’une base faible mais progresse lentement. Le même guide note que le paiement électronique gagne du terrain dans le commerce de détail.',
        en: 'According to the U.S. International Trade Administration country guide, most Azerbaijanis still prefer to pay in cash, despite available electronic payment systems, and online commerce is growing slowly from a low base. The same guide notes that electronic payment is gaining ground in retail.',
      },
      {
        fr: 'Le même guide signale que beaucoup d’expéditeurs hésitent à envoyer sans paiement préalable, faute d’un cadre légal clair pour le commerce en ligne. En pratique, le paiement en espèces à la livraison marche surtout quand le vendeur livre lui-même ou travaille avec un coursier de confiance, et quand chaque commande est confirmée avant l’envoi.',
        en: 'The same guide reports that many shippers are reluctant to send goods without prepayment, as there is no clear legal framework for online commerce. In practice, cash on delivery works best when the seller delivers or works with a trusted courier, and when each order is confirmed before shipping.',
      },
      {
        fr: 'À Bakou, les boutiques livrent souvent avec leur propre coursier ou des services de coursiers privés, parfois tous les jours de la semaine. Pour les régions, certaines boutiques passent par la poste nationale, Azerpost (AzerPoçt), qui a aussi lancé un service de colis.',
        en: 'In Baku, stores often deliver with their own courier or private courier services, sometimes every day of the week. For the regions, some stores use the national post, Azerpost (AzerPoçt), which has also launched a parcel service.',
      },
      {
        fr: 'Instagram est le réseau social le plus utilisé selon des mesures de part de trafic publiées par Trend (environ 43 % en juillet 2025), et beaucoup de petites boutiques y vendent. WhatsApp sert couramment à échanger avec les clients. Une page de commande claire évite de répéter les prix et les frais en message.',
        en: 'Instagram is the most used social network according to traffic share figures published by Trend (about 43% in July 2025), and many small stores sell there. WhatsApp is commonly used to talk with customers. A clear order page saves you from repeating prices and fees by message.',
      },
      {
        fr: 'Les temps forts : Novruz autour du 20 et 21 mars, la plus grande fête du pays, le Nouvel An, la journée des femmes le 8 mars, la fin du Ramadan (Ramazan bayramı) et la fête du sacrifice (Qurban bayramı), puis le Black Friday en novembre.',
        en: 'Key periods: Novruz around 20 and 21 March, the country’s biggest holiday, New Year, Women’s Day on 8 March, the end of Ramadan (Ramazan bayramı) and the Feast of Sacrifice (Qurban bayramı), then Black Friday in November.',
      },
    ],
    tips: [
      {
        fr: 'Mets le lien de ta boutique Zuri dans ta bio Instagram et tes stories : le client commande en 30 secondes, et le bouton WhatsApp reste là pour ceux qui veulent poser une question.',
        en: 'Put your Zuri store link in your Instagram bio and stories: buyers order in 30 seconds, and the WhatsApp button is there for those who want to ask a question.',
      },
      {
        fr: 'Crée tes zones de livraison dans Zuri : Bakou centre, banlieues de la presqu’île d’Abşeron, Soumgaït, puis les régions, avec un prix et un délai par zone.',
        en: 'Set up your delivery zones in Zuri: central Baku, the Absheron peninsula suburbs, Sumgait, then the regions, each with its own fee and delay.',
      },
      {
        fr: 'Écris tes fiches produit et les libellés du formulaire en azerbaïdjanais (et en russe si ta clientèle le parle) : tu peux renommer les champs dans Zuri.',
        en: 'Write your product pages and form labels in Azerbaijani (and in Russian if your customers speak it): you can rename the fields in Zuri.',
      },
      {
        fr: 'Confirme chaque commande par téléphone ou WhatsApp avant l’envoi. Tes closers passent les commandes en confirmée ou injoignable : c’est la meilleure protection quand le client paie en espèces à la réception.',
        en: 'Confirm each order by phone or WhatsApp before shipping. Your closers mark orders confirmed or unreachable: it is your best protection when the customer pays cash on receipt.',
      },
      {
        fr: 'Sois clair sur le paiement : tes prix s’affichent en manats et le client paie à la livraison. Le paiement en ligne n’est pas encore proposé par Zuri en Azerbaïdjan.',
        en: 'Be clear about payment: your prices show in manats and the customer pays on delivery. Online payment is not offered by Zuri in Azerbaijan yet.',
      },
      {
        fr: 'Prépare tes packs et ton compte à rebours pour Novruz et le Nouvel An, et propose un code promo contre le numéro WhatsApp du visiteur avec un popup.',
        en: 'Prepare your bundles and countdown timer for Novruz and New Year, and offer a promo code in exchange for the visitor’s WhatsApp number with a popup.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques, parfums et soins, souvent demandés sur Instagram.', en: 'Cosmetics, perfumes and skin care, often requested on Instagram.' },
      { fr: 'Vêtements et accessoires de mode.', en: 'Clothes and fashion accessories.' },
      { fr: 'Décoration et articles pour la table de Novruz et du Nouvel An.', en: 'Decor and table items for Novruz and New Year.' },
      { fr: 'Accessoires téléphone et petite électronique.', en: 'Phone accessories and small electronics.' },
      { fr: 'Articles pour enfants et pour la rentrée.', en: 'Children’s items and back to school products.' },
      { fr: 'Coffrets cadeaux pour le 8 mars et les fêtes religieuses.', en: 'Gift sets for 8 March and religious holidays.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Azerbaïdjan ?', en: 'Can I take online payments with Zuri in Azerbaijan?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri en Azerbaïdjan. Tu encaisses à la livraison : tu livres toi-même ou tu passes par un coursier qui encaisse et te reverse l’argent. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Azerbaijan yet. You collect on delivery: you deliver yourself or use a courier who collects and pays you back. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En manat azerbaïdjanais (AZN). Zuri gère le manat : tes prix et tes frais de livraison s’affichent en manats.',
          en: 'In Azerbaijani manat (AZN). Zuri supports the manat: your prices and delivery fees show in manats.',
        },
      },
      {
        q: { fr: 'Le paiement en espèces à la livraison est-il courant ?', en: 'Is cash on delivery common?' },
        a: {
          fr: 'Oui, la plupart des clients préfèrent encore les espèces. Pour limiter les refus, confirme chaque commande et annonce un délai précis.',
          en: 'Yes, most customers still prefer cash. To limit refusals, confirm each order and give a precise delay.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en azerbaïdjanais ?', en: 'Can I write my store in Azerbaijani?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'U.S. International Trade Administration : guide commerce en ligne Azerbaïdjan (paiement en espèces, paiement préalable)', url: 'https://www.trade.gov/country-commercial-guides/azerbaijan-ecommerce' },
      { label: 'U.S. International Trade Administration : financement du commerce en Azerbaïdjan (progression du paiement électronique)', url: 'https://www.trade.gov/country-commercial-guides/azerbaijan-trade-financing' },
      { label: 'Trend : parts de marché des réseaux sociaux en Azerbaïdjan (juillet 2025)', url: 'https://www.trend.az/business/4094856.html' },
      { label: 'AZERTAC : Azerpost lance un service de colis', url: 'https://azertag.az/en/xeber/Azerpost_LLC_launches_cargo_service-2391455' },
      { label: 'Alinino : livraison à Bakou et en région via AzerPoçt', url: 'https://www.alinino.az/page/delivery?lang=en' },
    ],
  },
  {
    slug: 'kazakhstan',
    iso: 'KZ',
    name: { fr: 'Kazakhstan', en: 'Kazakhstan' },
    inName: 'au Kazakhstan',
    region: 'caucase-asie-centrale',
    primaryLang: 'en',
    currency: { code: 'KZT', label: { fr: 'tenge', en: 'tenge' } },
    cities: ['Almaty', 'Astana', 'Chymkent', 'Karaganda', 'Aktobe', 'Atyraou'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Kazakhstan : boutique rapide | Zuri',
      en: 'Sell online in Kazakhstan: fast store, WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Kazakhstan : boutique gratuite en tenge, commandes depuis Instagram, WhatsApp et Telegram, confirmation et livraison à Almaty et Astana.',
      en: 'Sell online in Kazakhstan: free store in tenge, orders from Instagram, WhatsApp and Telegram, confirmation and delivery in Almaty and Astana.',
    },
    h1: {
      fr: 'Vendre en ligne au Kazakhstan avec ta propre boutique',
      en: 'Sell online in Kazakhstan with your own store',
    },
    intro: {
      fr: 'Au Kazakhstan, les places de marché dominent et Kaspi est devenu le réflexe de paiement de beaucoup de clients. Mais beaucoup de petits vendeurs vendent aussi via Instagram, WhatsApp et Telegram. Avec Zuri, tu as ta propre boutique rapide, tes prix en tenge, et tu livres toi-même ou par coursier, avec paiement à la réception si tu le proposes.',
      en: 'In Kazakhstan, marketplaces lead and Kaspi has become the go to payment habit for many customers. But many small sellers also sell through Instagram, WhatsApp and Telegram. With Zuri, you get your own fast store, prices in tenge, and you deliver yourself or by courier, with payment on receipt if you offer it.',
    },
    market: [
      {
        fr: 'Le commerce en ligne pèse lourd : selon PwC Kazakhstan, il représentait 17,1 % du commerce de détail au premier semestre 2025. Selon le ministère du Commerce, repris par Daryo, les places de marché ont réalisé 86 % des ventes en ligne en 2025. Kaspi.kz est la plus grande, suivie de Wildberries et Ozon.',
        en: 'Online commerce is big: according to PwC Kazakhstan, it was 17.1% of retail in the first half of 2025. According to the trade ministry, quoted by Daryo, marketplaces made 86% of online sales in 2025. Kaspi.kz is the largest, followed by Wildberries and Ozon.',
      },
      {
        fr: 'Côté paiement, le guide pays de l’administration américaine du commerce (ITA) rappelle que les commandes en ligne se payaient traditionnellement à la livraison ou par virement, mais que le paysage change : Kaspi Pay est devenu la plateforme de paiement numérique préférée des commerçants. Beaucoup de clients paient donc par Kaspi, et le paiement à la livraison est moins central qu’avant, sans avoir disparu.',
        en: 'On payment, the U.S. International Trade Administration country guide notes that online orders were traditionally paid on delivery or by bank transfer, but that the landscape is changing: Kaspi Pay has become merchants’ preferred digital payment platform. So many customers pay through Kaspi, and cash on delivery is less central than before, without having disappeared.',
      },
      {
        fr: 'Kazpost, la poste nationale, gère des supermarchés de colis et des casiers où le paiement à la livraison est vérifié à la sortie, avec 151 casiers dans les grandes villes et les centres régionaux selon le portail egov.kz. Kaspi a son propre réseau de livraison et de Kaspi Postomat pour les vendeurs de sa place de marché. En ville, beaucoup de petits vendeurs livrent eux-mêmes ou passent par des coursiers.',
        en: 'Kazpost, the national post, runs parcel supermarkets and lockers where cash on delivery is checked at the exit, with 151 lockers in major cities and regional centres according to the egov.kz portal. Kaspi has its own delivery network and Kaspi Postomat lockers for sellers on its marketplace. In town, many small sellers deliver themselves or use couriers.',
      },
      {
        fr: 'Une partie des ventes passe par les réseaux sociaux : Instagram, Facebook et Telegram, car c’est moins coûteux pour un petit commerce. WhatsApp reste la messagerie la plus utilisée, et Telegram progresse. Les associations de consommateurs conseillent aux acheteurs de demander l’identité légale du vendeur : afficher clairement tes coordonnées rassure.',
        en: 'Part of sales goes through social media: Instagram, Facebook and Telegram, since it costs less for a small business. WhatsApp is still the most used messenger, and Telegram is growing. Consumer bodies advise buyers to ask for the seller’s legal details: showing your contact details clearly reassures them.',
      },
      {
        fr: 'Les temps forts : le Nouvel An, la journée des femmes le 8 mars, Nauryz autour du 21 au 23 mars, le Black Friday en novembre et la rentrée de septembre. Le pays est immense : un colis d’Almaty vers l’ouest ou le nord met plusieurs jours.',
        en: 'Key periods: New Year, Women’s Day on 8 March, Nauryz around 21 to 23 March, Black Friday in November and back to school in September. The country is huge: a parcel from Almaty to the west or north takes several days.',
      },
    ],
    tips: [
      {
        fr: 'Mets le lien de ta boutique Zuri dans ta bio Instagram, ton canal Telegram et tes messages WhatsApp. Tes clients peuvent continuer à t’écrire sur Telegram, mais le bouton de contact de Zuri est un bouton WhatsApp.',
        en: 'Put your Zuri store link in your Instagram bio, your Telegram channel and your WhatsApp messages. Customers can keep writing to you on Telegram, but Zuri’s contact button is a WhatsApp button.',
      },
      {
        fr: 'Crée tes zones dans Zuri ville par ville : Almaty, Astana, Chymkent, puis le reste du pays avec un délai plus long. Tu peux offrir la livraison au-dessus d’un montant en tenge.',
        en: 'Set up your zones in Zuri city by city: Almaty, Astana, Shymkent, then the rest of the country with a longer delay. You can offer free delivery above an amount in tenge.',
      },
      {
        fr: 'Sois clair sur le paiement : le paiement en ligne n’est pas encore proposé par Zuri au Kazakhstan, et Zuri n’est pas relié à Kaspi. Tu encaisses à la réception, toi-même ou via un coursier. Si tu demandes un virement Kaspi, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: online payment is not offered by Zuri in Kazakhstan yet, and Zuri is not connected to Kaspi. You collect on receipt, yourself or through a courier. If you ask for a Kaspi transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Écris tes fiches et les libellés du formulaire en russe et en kazakh : tu peux renommer les champs dans Zuri.',
        en: 'Write your product pages and form labels in Russian and Kazakh: you can rename the fields in Zuri.',
      },
      {
        fr: 'Confirme chaque commande par téléphone ou WhatsApp. Tes closers passent les commandes en confirmée ou injoignable : tu ne pars livrer que pour les clients joignables.',
        en: 'Confirm each order by phone or WhatsApp. Your closers mark orders confirmed or unreachable: you only go out to deliver for reachable customers.',
      },
      {
        fr: 'Face aux places de marché, joue sur ce qu’elles n’offrent pas : conseil personnalisé, packs de 2 ou 3 pièces, codes promo et livraison le jour même dans ta ville.',
        en: 'Against marketplaces, play on what they do not offer: personal advice, 2 or 3 piece bundles, promo codes and same day delivery in your city.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri pour que tes pubs Instagram et TikTok apprennent à partir des vraies commandes.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri so your Instagram and TikTok ads learn from real orders.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram.', en: 'Cosmetics and skin care, often requested on Instagram.' },
      { fr: 'Vêtements, en particulier vêtements chauds pour l’hiver.', en: 'Clothes, especially warm clothes for winter.' },
      { fr: 'Fleurs et coffrets cadeaux pour le 8 mars et le Nouvel An, livrés en ville.', en: 'Flowers and gift sets for 8 March and New Year, delivered in town.' },
      { fr: 'Articles faits main et marques locales qui se distinguent des places de marché.', en: 'Handmade items and local brands that stand out from marketplaces.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Articles pour enfants et pour la rentrée.', en: 'Children’s items and back to school products.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Kazakhstan ?', en: 'Can I take online payments with Zuri in Kazakhstan?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri au Kazakhstan, et Zuri n’est pas relié à Kaspi. Tu encaisses à la livraison, toi-même ou via un coursier qui te reverse l’argent. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Kazakhstan yet, and Zuri is not connected to Kaspi. You collect on delivery, yourself or through a courier who pays you back. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En tenge (KZT). Zuri gère le tenge : tes prix et tes frais de livraison s’affichent en tenge.',
          en: 'In tenge (KZT). Zuri supports the tenge: your prices and delivery fees show in tenge.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il encore au Kazakhstan ?', en: 'Does cash on delivery still exist in Kazakhstan?' },
        a: {
          fr: 'Oui, mais il est moins central qu’avant : beaucoup de clients paient par Kaspi. Kazpost vérifie le paiement à la livraison dans ses points de retrait. Pour une petite boutique, il marche bien quand tu livres toi-même en ville et que tu confirmes chaque commande.',
          en: 'Yes, but it is less central than before: many customers pay through Kaspi. Kazpost checks cash on delivery at its pickup points. For a small store, it works well when you deliver yourself in town and confirm each order.',
        },
      },
      {
        q: { fr: 'Mes clients m’écrivent sur Telegram : Zuri le gère-t-il ?', en: 'My customers write to me on Telegram: does Zuri handle it?' },
        a: {
          fr: 'Zuri n’a pas d’intégration Telegram. Tu peux partager le lien de ta boutique sur Telegram, mais le bouton de contact de la boutique est un bouton WhatsApp.',
          en: 'Zuri has no Telegram integration. You can share your store link on Telegram, but the store’s contact button is a WhatsApp button.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en russe ou en kazakh ?', en: 'Can I write my store in Russian or Kazakh?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'PwC Kazakhstan : analyse du commerce en ligne, premier semestre 2025', url: 'https://www.pwc.com/kz/en/publications/e-commerce-analysis/e-commerce-6m2025.html' },
      { label: 'Daryo : les places de marché font 86 % des ventes en ligne au Kazakhstan en 2025 (août 2026)', url: 'https://daryo.uz/en/2026/08/21/kazakhstan-e-commerce-market-reaches-74bn-as-marketplaces-account-for-86-of-online-sales/' },
      { label: 'U.S. International Trade Administration : guide commerce en ligne Kazakhstan (paiement à la livraison, Kaspi Pay)', url: 'https://www.trade.gov/country-commercial-guides/kazakhstan-ecommerce' },
      { label: 'egov.kz : réception des colis Kazpost en casiers et supermarchés de colis', url: 'https://egov.kz/cms/en/articles/Mail_in_Kazakhstan' },
      { label: 'Kaspi Guide : livraison Kaspi et Kaspi Postomat pour les vendeurs', url: 'https://guide.kaspi.kz/partner/ru/shop/delivery/shipping' },
      { label: 'BCC Journal (Bank CenterCredit) : promouvoir une petite entreprise en ligne (messageries)', url: 'https://www.bcc.kz/en/bcc-journal/promote-small-business-online/' },
    ],
  },
  {
    slug: 'ouzbekistan',
    iso: 'UZ',
    name: { fr: 'Ouzbékistan', en: 'Uzbekistan' },
    inName: 'en Ouzbékistan',
    region: 'caucase-asie-centrale',
    primaryLang: 'en',
    currency: { code: 'UZS', label: { fr: 'sum ouzbek', en: 'Uzbek sum' } },
    cities: ['Tachkent', 'Samarcande', 'Boukhara', 'Namangan', 'Andijan', 'Fergana'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Ouzbékistan : boutique rapide | Zuri',
      en: 'Sell online in Uzbekistan: fast store, WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Ouzbékistan : boutique gratuite en sums, clients venus de Telegram et Instagram, confirmation des commandes, livraison à Tachkent.',
      en: 'Sell online in Uzbekistan: free store in sums, customers from Telegram and Instagram, order confirmation and delivery in Tashkent.',
    },
    h1: {
      fr: 'Vendre en ligne en Ouzbékistan avec ta propre boutique',
      en: 'Sell online in Uzbekistan with your own store',
    },
    intro: {
      fr: 'En Ouzbékistan, Telegram est partout, Instagram sert aussi à acheter, et la place de marché Uzum s’est imposée. Avec Zuri, tu donnes à tes clients une page de commande rapide sur téléphone, tes prix s’affichent en sums, et tu livres toi-même ou par coursier, avec paiement à la réception.',
      en: 'In Uzbekistan, Telegram is everywhere, Instagram is also used to shop, and the Uzum marketplace has become the leader. With Zuri, you give customers a fast order page on their phone, your prices show in sums, and you deliver yourself or by courier, with payment on receipt.',
    },
    market: [
      {
        fr: 'Telegram est la messagerie la plus populaire, utilisée par plus de 70 % de la population selon le guide pays de l’administration américaine du commerce (ITA), qui note qu’on s’en sert aussi pour faire des affaires. Selon le même guide, le commerce en ligne représentait environ 3,8 % du commerce de détail en 2024 : le marché est jeune et grandit vite.',
        en: 'Telegram is the most popular messenger, used by more than 70% of the population according to the U.S. International Trade Administration country guide, which notes it is also used to do business. According to the same guide, online commerce was about 3.8% of retail in 2024: the market is young and growing fast.',
      },
      {
        fr: 'Dans une enquête du cabinet RGCA publiée par Afisha en février 2024, Uzum Market arrivait en tête des services d’achat en ligne les plus utilisés (53 %), devant Telegram (14 %) et Instagram (10 %). Beaucoup de petites boutiques vendent donc via un canal Telegram ou un compte Instagram et prennent les commandes en message.',
        en: 'In an RGCA survey published by Afisha in February 2024, Uzum Market came first among the most used online shopping services (53%), ahead of Telegram (14%) and Instagram (10%). So many small stores sell through a Telegram channel or an Instagram account and take orders by message.',
      },
      {
        fr: 'Les applications de paiement sont très répandues : selon une étude RGCA reprise par Kursiv en 2023, Click était l’application la plus utilisée (71 % des sondés), devant Payme (65 %) et Uzum Bank (57 %). Le client peut donc payer à la réception, en espèces ou par un transfert depuis son application, directement au vendeur ou au livreur.',
        en: 'Payment apps are widespread: according to an RGCA study quoted by Kursiv in 2023, Click was the most used app (71% of respondents), ahead of Payme (65%) and Uzum Bank (57%). So customers can pay on receipt, in cash or by a transfer from their app, directly to the seller or courier.',
      },
      {
        fr: 'Pour livrer, les petits vendeurs de Tachkent livrent souvent eux-mêmes ou par coursier, et BTS Express, premier service postal express du pays créé en 2009, livre de porte à porte dans tout le pays. Les adresses se donnent souvent avec un repère (orientir) : demande-le systématiquement.',
        en: 'To deliver, small sellers in Tashkent often deliver themselves or by courier, and BTS Express, the country’s first express postal service founded in 2009, delivers door to door nationwide. Addresses are often given with a landmark (orientir): always ask for it.',
      },
      {
        fr: 'Les temps forts : le Nouvel An, la journée des femmes le 8 mars, Navruz le 21 mars, la fin du Ramadan (Ramazon hayit) et la fête du sacrifice (Qurbon hayit), la saison des mariages et la rentrée de septembre.',
        en: 'Key periods: New Year, Women’s Day on 8 March, Navruz on 21 March, the end of Ramadan (Ramazon hayit) and the Feast of Sacrifice (Qurbon hayit), wedding season and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Épingle le lien de ta boutique Zuri dans ton canal Telegram et mets-le dans ta bio Instagram. Tes clients peuvent continuer à t’écrire sur Telegram, mais le bouton de contact de Zuri est un bouton WhatsApp.',
        en: 'Pin your Zuri store link in your Telegram channel and put it in your Instagram bio. Customers can keep writing to you on Telegram, but Zuri’s contact button is a WhatsApp button.',
      },
      {
        fr: 'Ajoute un champ « repère » dans ton formulaire et écris les libellés en ouzbek ou en russe : tu peux renommer les champs dans Zuri.',
        en: 'Add a “landmark” field to your form and write the labels in Uzbek or Russian: you can rename the fields in Zuri.',
      },
      {
        fr: 'Crée tes zones dans Zuri : Tachkent par district, la région de Tachkent, puis Samarcande, Boukhara et la vallée de Fergana avec un délai plus long. Tes prix s’affichent en sums, sans centimes.',
        en: 'Set up your zones in Zuri: Tashkent by district, Tashkent region, then Samarkand, Bukhara and the Fergana valley with a longer delay. Your prices show in sums, with no cents.',
      },
      {
        fr: 'Confirme chaque commande par téléphone. Tes closers passent les commandes en confirmée ou injoignable dans Zuri : tu ne livres que les clients joignables.',
        en: 'Confirm each order by phone. Your closers mark orders confirmed or unreachable in Zuri: you only deliver reachable customers.',
      },
      {
        fr: 'Sois clair sur le paiement : le paiement en ligne n’est pas encore proposé par Zuri en Ouzbékistan, et Zuri n’est relié ni à Click ni à Payme. Le client paie à la réception. Si tu demandes un transfert, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: online payment is not offered by Zuri in Uzbekistan yet, and Zuri is not connected to Click or Payme. The customer pays on receipt. If you ask for a transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Face à Uzum, mise sur la relation : réponses rapides, packs de 2 ou 3 pièces, code promo pour Navruz ou le 8 mars, et popup de ventes récentes pour rassurer.',
        en: 'Against Uzum, bet on the relationship: quick replies, 2 or 3 piece bundles, a promo code for Navruz or 8 March, and a recent sales popup to reassure.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et tenues pour les fêtes et les mariages.', en: 'Clothes and outfits for holidays and weddings.' },
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram et Telegram.', en: 'Cosmetics and skin care, often requested on Instagram and Telegram.' },
      { fr: 'Accessoires téléphone et petite électronique.', en: 'Phone accessories and small electronics.' },
      { fr: 'Articles pour la maison et la cuisine.', en: 'Home and kitchen items.' },
      { fr: 'Coffrets cadeaux et fleurs pour le 8 mars, livrés en ville.', en: 'Gift sets and flowers for 8 March, delivered in town.' },
      { fr: 'Articles pour enfants et fournitures pour la rentrée.', en: 'Children’s items and back to school supplies.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Ouzbékistan ?', en: 'Can I take online payments with Zuri in Uzbekistan?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri en Ouzbékistan, et Zuri n’est relié ni à Click ni à Payme. Tu encaisses à la livraison, toi-même ou via un coursier qui te reverse l’argent. Si tu demandes un transfert ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Uzbekistan yet, and Zuri is not connected to Click or Payme. You collect on delivery, yourself or through a courier who pays you back. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En sum ouzbek (UZS), sans centimes. Zuri gère le sum : tes prix et tes frais de livraison s’affichent en sums.',
          en: 'In Uzbek sum (UZS), with no cents. Zuri supports the sum: your prices and delivery fees show in sums.',
        },
      },
      {
        q: { fr: 'Mes clients m’écrivent sur Telegram : Zuri le gère-t-il ?', en: 'My customers write to me on Telegram: does Zuri handle it?' },
        a: {
          fr: 'Zuri n’a pas d’intégration Telegram. Partage le lien de ta boutique dans ton canal : le client commande sur la page, et le bouton de contact de la boutique est un bouton WhatsApp.',
          en: 'Zuri has no Telegram integration. Share your store link in your channel: the customer orders on the page, and the store’s contact button is a WhatsApp button.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en ouzbek ou en russe ?', en: 'Can I write my store in Uzbek or Russian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'U.S. International Trade Administration : guide commerce en ligne Ouzbékistan (Telegram, taille du marché 2024)', url: 'https://www.trade.gov/country-commercial-guides/uzbekistan-ecommerce' },
      { label: 'Afisha.uz : Uzum Market, premier service d’achat en ligne selon RGCA (février 2024)', url: 'https://www.afisha.uz/ru/shops/2024/02/06/uzum-market' },
      { label: 'Kursiv Uzbekistan : applications de paiement les plus utilisées, étude RGCA (juillet 2023)', url: 'https://uz.kursiv.media/2023-07-19/cherez-kakoe-prilozhenie-chashhe-vsego-rasplachivayutsya-uzbekistanczy/amp/' },
      { label: 'Marketing.uz : BTS Express, premier service postal express d’Ouzbékistan', url: 'https://bai26.marketing.uz/en/nominations/transport-and-logistics/bts-express.htm' },
      { label: 'BTS Express : livraison dans tout le pays', url: 'https://bts.uz/en' },
    ],
  },
]

export const DELIVERY_W3_CAUCASE: Record<string, L10n> = {
  georgie: {
    fr: 'En Géorgie, les boutiques livrent avec leur propre coursier à Tbilissi, avec des services de coursiers qui encaissent à la livraison pour les entreprises enregistrées, ou avec la Poste géorgienne pour les régions ; Glovo et Wolt servent à l’express en ville.',
    en: 'In Georgia, stores deliver with their own courier in Tbilisi, with courier services that collect cash on delivery for registered businesses, or with Georgian Post for the regions; Glovo and Wolt handle express delivery in town.',
  },
  armenie: {
    fr: 'En Arménie, le paiement en espèces à la livraison reste le plus courant pour les commandes livrées sur place ; les vendeurs livrent eux-mêmes ou par coursier à Erevan, et passent par des coursiers ou HayPost pour les autres villes.',
    en: 'In Armenia, cash on delivery is still the most common for locally fulfilled orders; sellers deliver themselves or by courier in Yerevan, and use couriers or HayPost for other cities.',
  },
  azerbaidjan: {
    fr: 'En Azerbaïdjan, les boutiques livrent à Bakou avec leur propre coursier ou des coursiers privés, et passent souvent par Azerpost pour les régions ; le paiement en espèces à la réception reste très demandé.',
    en: 'In Azerbaijan, stores deliver in Baku with their own courier or private couriers, and often use Azerpost for the regions; cash payment on receipt is still in high demand.',
  },
  kazakhstan: {
    fr: 'Au Kazakhstan, Kazpost livre en points de retrait et en casiers où le paiement à la livraison est vérifié, Kaspi a son propre réseau pour sa place de marché, et les petits vendeurs livrent souvent eux-mêmes en ville ; les distances entre régions rallongent les délais.',
    en: 'In Kazakhstan, Kazpost delivers to pickup points and lockers where cash on delivery is checked, Kaspi runs its own network for its marketplace, and small sellers often deliver themselves in town; distances between regions mean longer delays.',
  },
  ouzbekistan: {
    fr: 'En Ouzbékistan, les petits vendeurs livrent souvent eux-mêmes ou par coursier à Tachkent, et des services express comme BTS Express couvrent tout le pays ; le client paie à la réception, en espèces ou par transfert depuis son application.',
    en: 'In Uzbekistan, small sellers often deliver themselves or by courier in Tashkent, and express services such as BTS Express cover the whole country; customers pay on receipt, in cash or by transfer from their app.',
  },
}

export const CITIES_W3_CAUCASE: CityData[] = [
  { slug: 'tbilisi', name: 'Tbilissi', nameEn: 'Tbilisi', country: 'georgie', big: true, areas: ['Vake', 'Saburtalo', 'Vera', 'Mtatsminda', 'Didube', 'Dighomi', 'Gldani', 'Nadzaladevi', 'Isani', 'Samgori'], note: { fr: 'Capitale de la Géorgie, Tbilissi concentre une grande part de la population et des acheteurs en ligne du pays, et la plupart des services de livraison express.', en: 'Georgia’s capital, Tbilisi is home to a large share of the country’s population and online shoppers, and most express delivery services.' }, tip: { fr: 'La ville s’étire le long de la Koura : sépare le centre et l’ouest (Vake, Saburtalo, Vera) des quartiers du nord (Gldani, Nadzaladevi) et de l’est (Isani, Samgori) dans tes zones, et demande un repère pour les grands ensembles.', en: 'The city stretches along the Kura river: separate the centre and west (Vake, Saburtalo, Vera) from the northern districts (Gldani, Nadzaladevi) and the east (Isani, Samgori) in your zones, and ask for a landmark for large housing estates.' } },
  { slug: 'batumi', name: 'Batoumi', nameEn: 'Batumi', country: 'georgie', areas: ['Vieux Batoumi', 'Rustaveli', 'Khimshiashvili', 'Aghmashenebeli', 'Bagrationi', 'Javakhishvili', 'Boni-Gorodoki', 'Tamar'], note: { fr: 'Grand port de la mer Noire et capitale de l’Adjarie, Batoumi vit fortement du tourisme, avec une clientèle qui grossit en été.', en: 'A major Black Sea port and the capital of Adjara, Batumi lives strongly from tourism, with more customers in summer.' }, tip: { fr: 'En été, beaucoup de clients logent en location ou à l’hôtel : demande le nom de l’immeuble ou de l’hôtel et le numéro d’appartement, et confirme l’heure de passage.', en: 'In summer, many customers stay in rentals or hotels: ask for the building or hotel name and the apartment number, and confirm the delivery time.' } },
  { slug: 'yerevan', name: 'Erevan', nameEn: 'Yerevan', country: 'armenie', big: true, areas: ['Kentron', 'Arabkir', 'Davtashen', 'Ajapnyak', 'Malatia-Sebastia', 'Shengavit', 'Erebuni', 'Nor Nork', 'Kanaker-Zeytun', 'Avan'], note: { fr: 'Capitale de l’Arménie, Erevan réunit une grande partie de la population et de l’activité du commerce en ligne du pays.', en: 'Armenia’s capital, Yerevan gathers a large part of the country’s population and online commerce activity.' }, tip: { fr: 'Fais une zone pour le centre (Kentron, Arabkir) et des zones pour les districts éloignés comme Nor Nork, Avan ou Shengavit, avec un frais un peu plus élevé et des créneaux de livraison groupés.', en: 'Make one zone for the centre (Kentron, Arabkir) and zones for outlying districts such as Nor Nork, Avan or Shengavit, with a slightly higher fee and grouped delivery slots.' } },
  { slug: 'baku', name: 'Bakou', nameEn: 'Baku', country: 'azerbaidjan', big: true, areas: ['Sabail', 'Nasimi', 'Yasamal', 'Narimanov', 'Nizami', 'Khatai', 'Binagadi', 'Sabunchu', 'Surakhani', 'Khazar'], note: { fr: 'Capitale de l’Azerbaïdjan sur la mer Caspienne, Bakou concentre l’essentiel de l’activité économique et des acheteurs en ligne du pays.', en: 'Azerbaijan’s capital on the Caspian Sea, Baku concentrates most of the country’s economic activity and online shoppers.' }, tip: { fr: 'Sépare le centre (Sabail, Nasimi, Yasamal, Narimanov) des districts de la presqu’île d’Abşeron (Sabunchu, Surakhani, Khazar), plus éloignés : frais et délais ne sont pas les mêmes.', en: 'Separate the centre (Sabail, Nasimi, Yasamal, Narimanov) from the Absheron peninsula districts (Sabunchu, Surakhani, Khazar), which are farther away: fees and delays are different.' } },
  { slug: 'almaty', name: 'Almaty', country: 'kazakhstan', big: true, areas: ['Medeu', 'Bostandyk', 'Almaly', 'Auezov', 'Alatau', 'Zhetysu', 'Turksib', 'Nauryzbay'], note: { fr: 'Plus grande ville et capitale économique du Kazakhstan, Almaty est le premier marché du commerce en ligne du pays.', en: 'Kazakhstan’s largest city and economic capital, Almaty is the country’s leading online commerce market.' }, tip: { fr: 'La ville monte vers les montagnes au sud : fais une zone pour le centre (Almaly, Medeu, Bostandyk) et d’autres pour les districts du nord et de l’ouest (Turksib, Alatau, Nauryzbay), où les trajets sont plus longs.', en: 'The city rises towards the mountains in the south: make one zone for the centre (Almaly, Medeu, Bostandyk) and others for the northern and western districts (Turksib, Alatau, Nauryzbay), where trips take longer.' } },
  { slug: 'astana', name: 'Astana', country: 'kazakhstan', big: true, areas: ['Yesil', 'Almaty', 'Saryarka', 'Baikonur', 'Nura', 'Koktal', 'Ondiris'], note: { fr: 'Capitale du Kazakhstan, Astana est une ville administrative en forte croissance, avec une population jeune et de nombreux fonctionnaires.', en: 'Kazakhstan’s capital, Astana is a fast growing administrative city, with a young population and many civil servants.' }, tip: { fr: 'L’hiver est très froid : annonce des créneaux de livraison précis pour que le client ne t’attende pas dehors, et sépare la rive gauche (Yesil, Nura) de la rive droite dans tes zones.', en: 'Winters are very cold: announce precise delivery slots so customers do not wait outside, and separate the left bank (Yesil, Nura) from the right bank in your zones.' } },
  { slug: 'tashkent', name: 'Tachkent', nameEn: 'Tashkent', country: 'ouzbekistan', big: true, areas: ['Yunusabad', 'Chilanzar', 'Mirzo Ulugbek', 'Yakkasaray', 'Mirabad', 'Shaykhantahur', 'Sergeli', 'Uchtepa', 'Yashnabad', 'Almazar'], note: { fr: 'Capitale et plus grande ville d’Ouzbékistan, Tachkent concentre l’essentiel du commerce en ligne et des services de livraison du pays.', en: 'Uzbekistan’s capital and largest city, Tashkent concentrates most of the country’s online commerce and delivery services.' }, tip: { fr: 'Les distances sont grandes entre districts : groupe tes livraisons par secteur (Yunusabad et Mirzo Ulugbek au nord, Chilanzar et Sergeli au sud-ouest) et demande toujours un repère (orientir) avec l’adresse.', en: 'Distances between districts are large: group deliveries by sector (Yunusabad and Mirzo Ulugbek in the north, Chilanzar and Sergeli in the south west) and always ask for a landmark (orientir) with the address.' } },
]
