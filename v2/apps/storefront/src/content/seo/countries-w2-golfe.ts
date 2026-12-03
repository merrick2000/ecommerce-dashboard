/**
 * Pages pays « vague 2 », Moyen-Orient : Émirats arabes unis, Arabie saoudite, Koweït, Qatar, Oman, Bahreïn, Jordanie.
 * Grands marchés du paiement à la livraison hors d’Afrique. Mêmes règles que countries.ts :
 * aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison ; paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W2_GOLFE: CountryPage[] = [
  {
    slug: 'emirats-arabes-unis',
    iso: 'AE',
    name: { fr: 'Émirats arabes unis', en: 'United Arab Emirates' },
    inName: 'aux Émirats arabes unis',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'AED', label: { fr: 'dirham des Émirats (AED)', en: 'UAE dirham (AED)' } },
    cities: ['Dubaï', 'Abou Dabi', 'Charjah', 'Ajman', 'Al-Aïn', 'Ras el Khaïmah'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne aux Émirats : paiement à la livraison | Zuri',
      en: 'Sell online in the UAE: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne aux Émirats arabes unis : boutique gratuite en dirhams, paiement à la livraison à Dubaï et Abou Dabi, closers, zones et pixels.',
      en: 'Sell online in the UAE: free store priced in dirhams, cash on delivery in Dubai and Abu Dhabi, a confirmation team, delivery zones and pixels.',
    },
    h1: {
      fr: 'Vendre en ligne aux Émirats arabes unis, de Dubaï à Abou Dabi',
      en: 'Sell online in the UAE, from Dubai to Abu Dhabi',
    },
    intro: {
      fr: 'Aux Émirats, les clients achètent sur leur téléphone, découvrent les produits sur Instagram, TikTok ou Snapchat et posent leurs questions sur WhatsApp, en arabe ou en anglais. Avec Zuri, tu montes une boutique rapide avec tes prix en dirhams, tu reçois tes commandes en paiement à la livraison et ton équipe les confirme avant l’envoi.',
      en: 'In the UAE, shoppers buy on their phones, discover products on Instagram, TikTok or Snapchat and ask questions on WhatsApp, in Arabic or English. With Zuri you build a fast store priced in dirhams, take cash on delivery orders and let your team confirm them before shipping.',
    },
    market: [
      {
        fr: 'Les Émirats font partie des marchés où les paiements numériques avancent le plus vite. Selon Checkout.com, la préférence pour le paiement à la livraison dans la région est passée de 41 % en 2020 à 20 % en 2023. Sur les grands sites, beaucoup de clients paient par carte, Apple Pay ou en plusieurs fois avec Tabby ou Tamara. Mais face à une petite boutique qu’il découvre dans une pub, une partie des clients préfère encore payer à la porte, après avoir vu le colis.',
        en: 'The UAE is one of the markets where digital payments are moving fastest. According to Checkout.com, the regional preference for cash on delivery dropped from 41% in 2020 to 20% in 2023. On big sites, many shoppers pay by card, Apple Pay or in instalments with Tabby or Tamara. But faced with a small store they just saw in an ad, part of the customers still prefer to pay at the door, after seeing the parcel.',
      },
      {
        fr: 'Pour livrer et encaisser, plusieurs sociétés travaillent avec les vendeurs en ligne : Aramex propose un service de paiement à la livraison, Naqel Express livre les clients des boutiques en ligne aux Émirats et en Arabie saoudite avec paiement à la réception, et Quiqup propose des livraisons le jour même ou le lendemain avec reversement de l’argent encaissé. Les tarifs et les délais de reversement se négocient avec chaque société.',
        en: 'For delivery and cash collection, several companies work with online sellers: Aramex offers a cash on delivery service, Naqel Express delivers online shoppers in the UAE and Saudi Arabia with payment on delivery, and Quiqup offers same-day or next-day delivery and remits the cash it collects. Rates and payout schedules are negotiated with each company.',
      },
      {
        fr: 'Il n’y a pas de code postal aux Émirats : les adresses se donnent par quartier, tour, numéro d’appartement et repères. À Dubaï, le numéro Makani, un code à 10 chiffres affiché à l’entrée des bâtiments, indique l’entrée exacte de l’immeuble. Demander ce numéro ou un lien de localisation WhatsApp fait gagner beaucoup de temps au livreur.',
        en: 'There are no postcodes in the UAE: addresses are given by area, tower, flat number and landmarks. In Dubai, the Makani number, a 10 digit code shown at building entrances, points to the exact entrance. Asking for this number or a WhatsApp location pin saves the courier a lot of time.',
      },
      {
        fr: 'La population est très internationale : tes clients peuvent écrire en arabe, en anglais, et parfois dans d’autres langues. Les temps forts commerciaux sont le Ramadan et l’Aïd al-Fitr, l’Aïd al-Adha, le White Friday de novembre (le nom local du Black Friday, lancé par Souq.com en 2014 et repris par Amazon.ae), la fête nationale du 2 décembre et le Dubai Shopping Festival, prévu du 4 décembre 2026 au 17 janvier 2027.',
        en: 'The population is very international: customers may write in Arabic, English and sometimes other languages. Peak sales moments are Ramadan and Eid al-Fitr, Eid al-Adha, White Friday in November (the local name for Black Friday, started by Souq.com in 2014 and kept by Amazon.ae), National Day on 2 December and the Dubai Shopping Festival, scheduled from 4 December 2026 to 17 January 2027.',
      },
    ],
    tips: [
      {
        fr: 'Crée des zones de livraison par émirat dans Zuri (Dubaï, Charjah et Ajman, Abou Dabi, Al-Aïn, émirats du nord) avec un frais par zone, et la livraison offerte au-dessus d’un montant. Le client voit le vrai total avant de commander.',
        en: 'Create delivery zones by emirate in Zuri (Dubai, Sharjah and Ajman, Abu Dhabi, Al Ain, northern emirates) with a fee per zone, and free delivery above a set amount. Customers see the real total before ordering.',
      },
      {
        fr: 'Écris ta page, les libellés du formulaire et le texte du bouton dans la langue de tes clients, en arabe ou en anglais. Ajoute un champ « numéro Makani ou repère » pour Dubaï.',
        en: 'Write your page, form labels and button text in your customers’ language, Arabic or English. Add a “Makani number or landmark” field for Dubai.',
      },
      {
        fr: 'Mets tes closers dans Zuri : chaque commande leur est attribuée automatiquement, et ils la passent en confirmée ou injoignable. Un appel ou un message WhatsApp rapide, en arabe ou en anglais selon le client, limite les colis refusés.',
        en: 'Add your closers in Zuri: each order is assigned automatically, and they mark it confirmed or unreachable. A quick call or WhatsApp message, in Arabic or English depending on the customer, cuts refused parcels.',
      },
      {
        fr: 'Côté paiement, sois clair : Zuri affiche tes prix en dirhams, et tu encaisses en paiement à la livraison, par la société de livraison qui te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri aux Émirats.',
        en: 'Be clear about payment: Zuri shows your prices in dirhams, and you collect cash on delivery through your delivery company, which pays you back. Online payment is not offered by Zuri in the UAE yet.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, pour que tes pubs Instagram et TikTok optimisent sur les commandes et pas sur les clics.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, so your Instagram and TikTok ads optimize for orders, not clicks.',
      },
      {
        fr: 'Prépare tes offres avant le White Friday et le Dubai Shopping Festival : packs 1, 2 ou 3 pièces, codes promo et compte à rebours, à lancer quelques jours avant le début.',
        en: 'Prepare offers before White Friday and the Dubai Shopping Festival: 1, 2 or 3 piece bundles, promo codes and a countdown, launched a few days before the start.',
      },
    ],
    productIdeas: [
      { fr: 'Parfums, oud et bakhoor, souvent demandés avant le Ramadan et l’Aïd.', en: 'Perfumes, oud and bakhoor, often requested before Ramadan and Eid.' },
      { fr: 'Abayas, mode modeste et tenues de fête.', en: 'Abayas, modest fashion and festive outfits.' },
      { fr: 'Soins de la peau et du cheveu, adaptés à la chaleur et à l’air climatisé.', en: 'Skin and hair care suited to heat and air conditioning.' },
      { fr: 'Accessoires téléphone et voiture : chargeurs, supports, petits gadgets.', en: 'Phone and car accessories: chargers, mounts, small gadgets.' },
      { fr: 'Articles maison et cuisine, appréciés pour les démonstrations vidéo.', en: 'Home and kitchen items that work well in video demos.' },
      { fr: 'Jouets et articles pour enfants, souvent achetés comme cadeaux pour l’Aïd.', en: 'Toys and kids’ items, often bought as Eid gifts.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri aux Émirats ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in the UAE? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, aux Émirats, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Les cartes, Apple Pay, Tabby ou Tamara existent sur le marché, mais Zuri ne les encaisse pas.',
          en: 'With Zuri in the UAE, you collect cash on delivery: the courier or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. Cards, Apple Pay, Tabby or Tamara exist on the market, but Zuri does not process them.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix aux Émirats ?', en: 'Which currency are my prices shown in for the UAE?' },
        a: {
          fr: 'En dirhams des Émirats (AED). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour les Émirats.',
          en: 'In UAE dirhams (AED). Zuri supports this currency and suggests it automatically when you create a store for the UAE.',
        },
      },
      {
        q: { fr: 'Comment vendre en ligne aux Émirats ?', en: 'How do I sell online in the UAE?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits en arabe ou en anglais, règle tes zones par émirat, puis lance une pub Instagram, TikTok ou Snapchat. Les commandes arrivent en paiement à la livraison, tes closers les confirment, et ta société de livraison encaisse à la porte.',
          en: 'Create your Zuri store, add products in Arabic or English, set zones by emirate, then run an Instagram, TikTok or Snapchat ad. Orders arrive as cash on delivery, your closers confirm them and your delivery company collects at the door.',
        },
      },
      {
        q: { fr: 'Comment éviter les livraisons ratées à Dubaï ?', en: 'How do I avoid failed deliveries in Dubai?' },
        a: {
          fr: 'Demande le nom de la tour, le numéro d’appartement et, si possible, le numéro Makani ou une localisation WhatsApp. Confirme l’heure de passage par message : beaucoup de clients travaillent loin de chez eux en journée.',
          en: 'Ask for the tower name, flat number and, if possible, the Makani number or a WhatsApp location. Confirm the delivery time by message: many customers work far from home during the day.',
        },
      },
      {
        q: { fr: 'Zuri prend-il une commission aux Émirats ?', en: 'Does Zuri take a commission in the UAE?' },
        a: {
          fr: 'Non : Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies ta pub et ta société de livraison.',
          en: 'No: Zuri is free during launch, with 0% commission on your sales. You pay for your ads and your delivery company.',
        },
      },
    ],
    sources: [
      { label: 'Checkout.com : rapport MENA, recul du paiement à la livraison (mai 2024)', url: 'https://www.checkout.com/newsroom/checkout-coms-4th-annual-mena-report-finds-cash-on-delivery-usage-halved-amongst-maturing-digital-economy' },
      { label: 'Naqel Express : livraison e-commerce aux Émirats et en Arabie saoudite', url: 'https://naqelexpress.com/en/sa/services/Ecommerce' },
      { label: 'Quiqup : livraison et reversement du paiement à la livraison aux Émirats', url: 'https://quiqup.com/' },
      { label: 'Gulf News : le numéro Makani expliqué', url: 'https://gulfnews.com/living-in-uae/housing/makani-number-what-is-it-and-why-do-you-need-it-1.1606302505909' },
      { label: 'Tbreak : White Friday et Yellow Friday aux Émirats (novembre 2026)', url: 'https://tbreak.com/black-friday-uae-2026/' },
      { label: 'WAM : dates du Dubai Shopping Festival 2026 et 2027', url: 'https://www.wam.ae/en/article/c36ot7t-dubai-shopping-festival-launch-32nd-edition-4th' },
    ],
  },
  {
    slug: 'arabie-saoudite',
    iso: 'SA',
    name: { fr: 'Arabie saoudite', en: 'Saudi Arabia' },
    inName: 'en Arabie saoudite',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'SAR', label: { fr: 'riyal saoudien (SAR)', en: 'Saudi riyal (SAR)' } },
    cities: ['Riyad', 'Djeddah', 'La Mecque', 'Médine', 'Dammam', 'Khobar'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Arabie saoudite : paiement à la livraison | Zuri',
      en: 'Sell online in Saudi Arabia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Arabie saoudite : boutique gratuite en riyals, paiement à la livraison à Riyad et Djeddah, closers, zones, pixels Snapchat et TikTok.',
      en: 'Sell online in Saudi Arabia: free store priced in riyals, cash on delivery in Riyadh and Jeddah, a confirmation team, delivery zones and pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Arabie saoudite, de Riyad à Djeddah',
      en: 'Sell online in Saudi Arabia, from Riyadh to Jeddah',
    },
    intro: {
      fr: 'L’Arabie saoudite est un marché jeune et très connecté, où Snapchat, TikTok et Instagram font découvrir les produits et où les clients écrivent surtout en arabe, parfois en anglais. Avec Zuri, tu montes une boutique rapide en riyals, tu reçois tes commandes en paiement à la livraison et tes closers les confirment avant l’envoi.',
      en: 'Saudi Arabia is a young, highly connected market where Snapchat, TikTok and Instagram drive product discovery and customers mostly write in Arabic, sometimes in English. With Zuri you build a fast store priced in riyals, take cash on delivery orders and let your closers confirm them before shipping.',
    },
    market: [
      {
        fr: 'Les paiements numériques progressent très vite dans le royaume : Mada, le réseau national de cartes de débit, Apple Pay et le paiement en plusieurs fois avec Tabby ou Tamara sont devenus courants. Tabby, valorisée 3,3 milliards de dollars en février 2025, a d’ailleurs installé son siège à Riyad. Le paiement à la livraison recule, mais il reste proposé par les sociétés de livraison et attendu par une partie des clients qui achètent chez un vendeur qu’ils ne connaissent pas.',
        en: 'Digital payments are growing fast in the kingdom: Mada, the national debit card network, Apple Pay and instalments with Tabby or Tamara have become common. Tabby, valued at 3.3 billion dollars in February 2025, has moved its headquarters to Riyadh. Cash on delivery is shrinking, but delivery companies still offer it and part of the customers still expect it when buying from a seller they do not know.',
      },
      {
        fr: 'Plusieurs transporteurs encaissent à la livraison pour les boutiques en ligne : Aramex et SMSA proposent le paiement à la livraison, selon les plateformes saoudiennes qui les intègrent, et Naqel Express livre les clients des boutiques en ligne avec paiement à la réception. D’autres acteurs comme J&T Express, iMile ou SPL (la poste saoudienne) livrent aussi les colis du e-commerce : vérifie leurs conditions d’encaissement avant de t’engager.',
        en: 'Several carriers collect cash for online stores: Aramex and SMSA offer cash on delivery, according to the Saudi platforms that integrate them, and Naqel Express delivers online shoppers with payment on delivery. Other players such as J&T Express, iMile or SPL (Saudi Post) also deliver e-commerce parcels: check their cash collection terms before committing.',
      },
      {
        fr: 'Depuis le 1er janvier 2026, l’Autorité générale des transports impose l’adresse nationale sur tous les colis : les sociétés de livraison ne doivent plus accepter un envoi sans adresse nationale. Le client l’obtient via la plateforme de l’adresse nationale, Absher, Tawakkalna ou SPL, et la donne souvent sous forme de code court. Demande-la dès le formulaire de commande.',
        en: 'Since 1 January 2026, the Transport General Authority requires the national address on every parcel: delivery companies must not accept a shipment without it. Customers get it through the National Address platform, Absher, Tawakkalna or SPL, and often share it as a short code. Ask for it right in the order form.',
      },
      {
        fr: 'Snapchat est un canal majeur : DataReportal estime son audience publicitaire en Arabie saoudite à 26,6 millions de personnes en octobre 2026. TikTok et Instagram comptent aussi beaucoup, et WhatsApp sert à poser les questions avant d’acheter. Les temps forts : le Ramadan et l’Aïd al-Fitr, l’Aïd al-Adha, la journée de la Fondation du 22 février, la fête nationale du 23 septembre et le White Friday de novembre.',
        en: 'Snapchat is a major channel: DataReportal puts its ad audience in Saudi Arabia at 26.6 million people in October 2026. TikTok and Instagram matter too, and WhatsApp is where people ask questions before buying. Peak moments: Ramadan and Eid al-Fitr, Eid al-Adha, Founding Day on 22 February, National Day on 23 September and White Friday in November.',
      },
    ],
    tips: [
      {
        fr: 'Ajoute un champ « adresse nationale ou code court » dans ton formulaire Zuri et rends-le obligatoire. Sans elle, ta société de livraison peut refuser le colis.',
        en: 'Add a “national address or short code” field to your Zuri form and make it required. Without it, your delivery company may refuse the parcel.',
      },
      {
        fr: 'Découpe le royaume en zones dans Zuri : Riyad, Djeddah, La Mecque et Médine, la province de l’Est (Dammam, Khobar, Dhahran), puis le reste du pays, avec un frais et un délai par zone.',
        en: 'Split the kingdom into zones in Zuri: Riyadh, Jeddah, Mecca and Medina, the Eastern Province (Dammam, Khobar, Dhahran), then the rest of the country, each with its own fee and delay.',
      },
      {
        fr: 'Rédige ta page, le bouton d’achat et les libellés du formulaire en arabe : la plupart des clients écrivent en arabe, certains en anglais. Tes closers doivent pouvoir répondre dans les deux langues.',
        en: 'Write your page, buy button and form labels in Arabic: most customers write in Arabic, some in English. Your closers should be able to answer in both.',
      },
      {
        fr: 'Confirme chaque commande vite, par appel ou WhatsApp. Dans Zuri, les commandes sont attribuées automatiquement à tes closers, qui les passent en confirmée ou injoignable.',
        en: 'Confirm every order fast, by call or WhatsApp. In Zuri, orders are assigned automatically to your closers, who mark them confirmed or unreachable.',
      },
      {
        fr: 'Point paiement : Zuri affiche tes prix en riyals et tu encaisses en paiement à la livraison, par ta société de livraison qui te reverse l’argent. Mada, Apple Pay, Tabby et Tamara sont très utilisés dans le pays, mais le paiement en ligne n’est pas encore proposé par Zuri en Arabie saoudite.',
        en: 'Payment: Zuri shows your prices in riyals and you collect cash on delivery through your delivery company, which pays you back. Mada, Apple Pay, Tabby and Tamara are widely used in the country, but online payment is not offered by Zuri in Saudi Arabia yet.',
      },
      {
        fr: 'Installe ton pixel TikTok et ton pixel Facebook avec l’API Conversions dans Zuri, et teste aussi Snapchat avec des vidéos verticales tournées en arabe.',
        en: 'Set up your TikTok pixel and your Facebook pixel with the Conversions API in Zuri, and also test Snapchat with vertical videos shot in Arabic.',
      },
      {
        fr: 'Pendant le Ramadan, les clients sont actifs tard le soir : programme tes pubs et tes appels de confirmation après la rupture du jeûne, et prépare tes packs avant l’Aïd.',
        en: 'During Ramadan, customers are active late in the evening: schedule ads and confirmation calls after iftar, and prepare your bundles before Eid.',
      },
    ],
    productIdeas: [
      { fr: 'Parfums, oud, bakhoor et brûle-encens, souvent demandés avant le Ramadan et l’Aïd.', en: 'Perfumes, oud, bakhoor and incense burners, often requested before Ramadan and Eid.' },
      { fr: 'Abayas, tenues modestes et accessoires de mode.', en: 'Abayas, modest outfits and fashion accessories.' },
      { fr: 'Soins de la peau et du cheveu.', en: 'Skin and hair care.' },
      { fr: 'Accessoires de voiture et de téléphone.', en: 'Car and phone accessories.' },
      { fr: 'Ustensiles de cuisine, cafetières et sets pour le café arabe.', en: 'Kitchen tools, coffee makers and Arabic coffee sets.' },
      { fr: 'Articles de sport et de bien-être à domicile.', en: 'Home fitness and wellness items.' },
      { fr: 'Jouets et cadeaux pour enfants pendant l’Aïd.', en: 'Toys and kids’ gifts for Eid.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Arabie saoudite ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Saudi Arabia? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, en Arabie saoudite, tu encaisses en paiement à la livraison : la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Mada, Apple Pay, Tabby ou Tamara sont courants sur le marché, mais Zuri ne les encaisse pas.',
          en: 'With Zuri in Saudi Arabia, you collect cash on delivery: the delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. Mada, Apple Pay, Tabby or Tamara are common on the market, but Zuri does not process them.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Arabie saoudite ?', en: 'Which currency are my prices shown in for Saudi Arabia?' },
        a: {
          fr: 'En riyals saoudiens (SAR). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour l’Arabie saoudite.',
          en: 'In Saudi riyals (SAR). Zuri supports this currency and suggests it automatically when you create a store for Saudi Arabia.',
        },
      },
      {
        q: { fr: 'L’adresse nationale est-elle obligatoire pour livrer ?', en: 'Is the national address required for delivery?' },
        a: {
          fr: 'Oui : depuis le 1er janvier 2026, les sociétés de livraison doivent l’indiquer sur chaque colis. Demande-la dans ton formulaire de commande, puis vérifie-la pendant l’appel de confirmation.',
          en: 'Yes: since 1 January 2026, delivery companies must include it on every parcel. Ask for it in your order form, then check it during the confirmation call.',
        },
      },
      {
        q: { fr: 'Quels réseaux utiliser pour vendre en Arabie saoudite ?', en: 'Which social networks should I use in Saudi Arabia?' },
        a: {
          fr: 'Snapchat, TikTok et Instagram pour faire découvrir le produit, WhatsApp pour répondre et confirmer. Dans Zuri, tu installes le pixel TikTok et le pixel Facebook avec l’API Conversions.',
          en: 'Snapchat, TikTok and Instagram for discovery, WhatsApp to answer and confirm. In Zuri, you set up the TikTok pixel and the Facebook pixel with the Conversions API.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Arabie saoudite ?', en: 'Is there a free online store builder for Saudi Arabia?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission. Tu paies ta pub et ta livraison.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission. You pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'TechCrunch : Tabby lève 160 millions de dollars, siège à Riyad (février 2025)', url: 'https://techcrunch.com/2025/02/11/tabby-lands-160m-at-a-3-3b-valuation-as-it-expands-beyond-bnpl' },
      { label: 'Zid : transporteurs et paiement à la livraison (Aramex, SMSA, SPL)', url: 'https://zid.sa/en/solutions/shipping' },
      { label: 'Naqel Express : livraison e-commerce avec paiement à la réception', url: 'https://naqelexpress.com/en/sa/services/Ecommerce' },
      { label: 'Zawya : l’adresse nationale obligatoire sur les colis au 1er janvier 2026', url: 'https://www.zawya.com/en/world/middle-east/saudi-tga-mandates-national-address-for-all-parcel-shipments-by-january-2026-y8e5temg' },
      { label: 'DataReportal : audience publicitaire de Snapchat par pays (novembre 2026)', url: 'https://datareportal.com/essential-snapchat-stats' },
    ],
  },
  {
    slug: 'koweit',
    iso: 'KW',
    name: { fr: 'Koweït', en: 'Kuwait' },
    inName: 'au Koweït',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'KWD', label: { fr: 'dinar koweïtien (KWD)', en: 'Kuwaiti dinar (KWD)' } },
    cities: ['Koweït', 'Hawalli', 'Salmiya', 'Farwaniya', 'Ahmadi', 'Jahra'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Koweït : paiement à la livraison | Zuri',
      en: 'Sell online in Kuwait: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Koweït : boutique gratuite en dinars, paiement à la livraison, closers, zones par gouvernorat, pixels Facebook et TikTok.',
      en: 'Sell online in Kuwait: free store priced in dinars, cash on delivery, a confirmation team, zones by governorate, Facebook and TikTok pixels.',
    },
    h1: {
      fr: 'Vendre en ligne au Koweït, de Salmiya à Jahra',
      en: 'Sell online in Kuwait, from Salmiya to Jahra',
    },
    intro: {
      fr: 'Au Koweït, beaucoup de petites marques vendent depuis Instagram et WhatsApp, et les clients écrivent en arabe ou en anglais. Avec Zuri, tu passes d’une vente en messages privés à une vraie boutique en dinars, avec des commandes en paiement à la livraison confirmées par ton équipe.',
      en: 'In Kuwait, many small brands sell through Instagram and WhatsApp, and customers write in Arabic or English. With Zuri you move from selling in DMs to a real store priced in dinars, with cash on delivery orders confirmed by your team.',
    },
    market: [
      {
        fr: 'Le Koweït paie beaucoup par carte : selon Checkout.com, près de 80 % des transactions en ligne passent par une carte KNET, le réseau de débit local. Le même prestataire note que la préférence pour le paiement en espèces y est tombée à environ 10 % dans son étude régionale. Le paiement à la livraison reste pourtant utile pour une petite marque inconnue, qui doit d’abord gagner la confiance du client.',
        en: 'Kuwait pays a lot by card: according to Checkout.com, nearly 80% of online transactions go through a KNET card, the local debit network. The same company notes that the preference for cash fell to around 10% in its regional study. Cash on delivery is still useful for a small, unknown brand that first needs to earn the customer’s trust.',
      },
      {
        fr: 'Pour livrer, Aramex est très présent et propose l’encaissement à la livraison, et des coursiers locaux livrent le jour même ou le lendemain. Le pays est petit, mais la circulation aux heures de pointe allonge les tournées entre Koweït City, Hawalli, Farwaniya, Ahmadi et Jahra.',
        en: 'For delivery, Aramex is well established and offers cash collection, and local couriers deliver same day or next day. The country is small, but rush hour traffic slows rounds between Kuwait City, Hawalli, Farwaniya, Ahmadi and Jahra.',
      },
      {
        fr: 'Les adresses se donnent par zone, bloc, rue et numéro de bâtiment. Chaque logement a aussi un numéro PACI, que l’application officielle Kuwait Finder permet de retrouver sur la carte. Demander le bloc, la rue et le bâtiment, ou une localisation WhatsApp, évite les appels perdus du livreur.',
        en: 'Addresses are given by area, block, street and building number. Each home also has a PACI number, which the official Kuwait Finder app can locate on the map. Asking for block, street and building, or a WhatsApp location, saves the courier wasted calls.',
      },
      {
        fr: 'Instagram et TikTok servent à faire découvrir les produits, WhatsApp à discuter et commander. Les temps forts sont le Ramadan et l’Aïd, l’Aïd al-Adha, les fêtes nationales des 25 et 26 février et le White Friday de novembre.',
        en: 'Instagram and TikTok drive product discovery, WhatsApp is where people chat and order. Peak moments are Ramadan and Eid, Eid al-Adha, the national holidays on 25 and 26 February and White Friday in November.',
      },
    ],
    tips: [
      {
        fr: 'Dans ton formulaire Zuri, remplace « adresse » par des champs simples : zone, bloc, rue, bâtiment, étage ou appartement. Tu peux changer les libellés et les écrire en arabe ou en anglais.',
        en: 'In your Zuri form, replace “address” with simple fields: area, block, street, building, floor or flat. You can rename the labels and write them in Arabic or English.',
      },
      {
        fr: 'Crée une zone de livraison par gouvernorat (Capitale, Hawalli, Farwaniya, Moubarak al-Kabir, Ahmadi, Jahra) avec un frais adapté, et la livraison offerte au-dessus d’un montant.',
        en: 'Create a delivery zone per governorate (Capital, Hawalli, Farwaniya, Mubarak Al-Kabeer, Ahmadi, Jahra) with a suitable fee, and free delivery above a set amount.',
      },
      {
        fr: 'Si tu vends déjà sur Instagram, mets le lien de ta boutique Zuri dans ta bio et dans tes stories : le client commande seul, et la commande arrive directement chez tes closers.',
        en: 'If you already sell on Instagram, put your Zuri store link in your bio and stories: customers order on their own, and the order goes straight to your closers.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp ou par appel dans la langue du client. Les statuts confirmée et injoignable dans Zuri te montrent vite qui relancer.',
        en: 'Confirm every order by WhatsApp or call in the customer’s language. The confirmed and unreachable statuses in Zuri quickly show you who to follow up.',
      },
      {
        fr: 'Point paiement : Zuri affiche tes prix en dinars koweïtiens et tu encaisses en paiement à la livraison, par ta société de livraison qui te reverse l’argent. KNET est très utilisé au Koweït, mais le paiement en ligne n’est pas encore proposé par Zuri dans le pays.',
        en: 'Payment: Zuri shows your prices in Kuwaiti dinars and you collect cash on delivery through your delivery company, which pays you back. KNET is widely used in Kuwait, but online payment is not offered by Zuri in the country yet.',
      },
      {
        fr: 'Pour un pays de cette taille, la relance des paniers abandonnés et les codes promo font une vraie différence : un client qui hésite revient souvent avec un petit rappel.',
        en: 'In a market this size, abandoned cart reminders and promo codes make a real difference: a hesitant customer often comes back after a small nudge.',
      },
    ],
    productIdeas: [
      { fr: 'Parfums, oud et bakhoor, souvent offerts pendant l’Aïd.', en: 'Perfumes, oud and bakhoor, often given as Eid gifts.' },
      { fr: 'Abayas, mode modeste et accessoires.', en: 'Abayas, modest fashion and accessories.' },
      { fr: 'Soins de la peau, du cheveu et maquillage.', en: 'Skin care, hair care and makeup.' },
      { fr: 'Gâteaux, chocolats et coffrets cadeaux préparés localement.', en: 'Locally made cakes, chocolates and gift boxes.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Décoration et articles pour la maison, surtout avant le Ramadan.', en: 'Home decor and household items, especially before Ramadan.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Koweït ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Kuwait? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, au Koweït, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. KNET est le moyen de paiement local le plus courant, mais Zuri ne l’encaisse pas.',
          en: 'With Zuri in Kuwait, you collect cash on delivery: the courier or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. KNET is the most common local payment method, but Zuri does not process it.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix au Koweït ?', en: 'Which currency are my prices shown in for Kuwait?' },
        a: {
          fr: 'En dinars koweïtiens (KWD). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour le Koweït.',
          en: 'In Kuwaiti dinars (KWD). Zuri supports this currency and suggests it automatically when you create a store for Kuwait.',
        },
      },
      {
        q: { fr: 'Je vends déjà sur Instagram, pourquoi une boutique ?', en: 'I already sell on Instagram, why do I need a store?' },
        a: {
          fr: 'Parce que tu ne réponds plus à chaque message pour prendre une commande : le client choisit, remplit le formulaire et la commande arrive chez tes closers. Tu gardes Instagram pour la découverte et WhatsApp pour la confirmation.',
          en: 'Because you stop answering every message to take an order: customers choose, fill in the form and the order reaches your closers. You keep Instagram for discovery and WhatsApp for confirmation.',
        },
      },
      {
        q: { fr: 'Comment écrire une adresse de livraison au Koweït ?', en: 'How should a delivery address be written in Kuwait?' },
        a: {
          fr: 'Zone, bloc, rue, numéro de bâtiment, puis étage et appartement. Le numéro PACI ou une localisation WhatsApp aide encore plus le livreur.',
          en: 'Area, block, street, building number, then floor and flat. The PACI number or a WhatsApp location helps the courier even more.',
        },
      },
    ],
    sources: [
      { label: 'Checkout.com : KNET, part des paiements en ligne au Koweït', url: 'https://www.checkout.com/payment-methods/knet' },
      { label: 'Checkout.com : rapport MENA, recul du paiement à la livraison (mai 2024)', url: 'https://www.checkout.com/newsroom/checkout-coms-4th-annual-mena-report-finds-cash-on-delivery-usage-halved-amongst-maturing-digital-economy' },
      { label: 'EasySell : livraison et paiement à la livraison au Koweït (2026)', url: 'https://easysellapp.com/blogs/wiki/kuwait-ecommerce-cod-shopify-market-entry-2026' },
      { label: 'App Store : Kuwait Finder, application de la PACI (recherche par numéro PACI, bloc, rue)', url: 'https://apps.apple.com/us/app/id593476960' },
    ],
  },
  {
    slug: 'qatar',
    iso: 'QA',
    name: { fr: 'Qatar', en: 'Qatar' },
    inName: 'au Qatar',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'QAR', label: { fr: 'riyal qatari (QAR)', en: 'Qatari riyal (QAR)' } },
    cities: ['Doha', 'Al Rayyan', 'Al Wakrah', 'Lusail', 'Al Khor', 'Umm Salal'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Qatar : paiement à la livraison | Zuri',
      en: 'Sell online in Qatar: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Qatar : boutique gratuite en riyals qataris, paiement à la livraison à Doha, closers, zones de livraison et pixels Facebook et TikTok.',
      en: 'Sell online in Qatar: free store priced in Qatari riyals, cash on delivery in Doha, a confirmation team, delivery zones and Facebook and TikTok pixels.',
    },
    h1: {
      fr: 'Vendre en ligne au Qatar, de Doha à Al Wakrah',
      en: 'Sell online in Qatar, from Doha to Al Wakrah',
    },
    intro: {
      fr: 'Au Qatar, presque tout se joue autour de Doha, avec des clients qui écrivent en arabe ou en anglais et commandent depuis Instagram, TikTok ou WhatsApp. Avec Zuri, tu montes une boutique rapide en riyals qataris, tu reçois tes commandes en paiement à la livraison et ton équipe les confirme.',
      en: 'In Qatar, nearly everything happens around Doha, with customers who write in Arabic or English and order from Instagram, TikTok or WhatsApp. With Zuri you build a fast store priced in Qatari riyals, take cash on delivery orders and let your team confirm them.',
    },
    market: [
      {
        fr: 'Comme ailleurs dans le Golfe, la carte et le paiement mobile progressent, mais le paiement à la livraison reste proposé par les sociétés de livraison. Qatar Post l’offre aux vendeurs en ligne : la valeur des produits est encaissée à la livraison puis reversée au vendeur par virement. Depuis 2021, ses livreurs peuvent aussi accepter la carte au moment de la remise du colis, grâce à un terminal lancé avec la banque QIB.',
        en: 'As elsewhere in the Gulf, cards and mobile payment are growing, but delivery companies still offer cash on delivery. Qatar Post offers it to online sellers: the value of the goods is collected on delivery and paid back to the seller by bank transfer. Since 2021, its couriers can also take cards when handing over the parcel, with a terminal launched with QIB bank.',
      },
      {
        fr: 'D’autres sociétés, comme Aramex ou des coursiers locaux, livrent les boutiques en ligne à Doha et autour. Les distances restent courtes, mais Lusail, Al Wakrah, Al Khor ou les zones industrielles demandent un frais ou un délai à part.',
        en: 'Other companies, such as Aramex or local couriers, deliver for online stores in and around Doha. Distances are short, but Lusail, Al Wakrah, Al Khor or the industrial areas need a separate fee or delay.',
      },
      {
        fr: 'Les adresses suivent le système Anwani : une plaque bleue à l’extérieur de chaque bâtiment indique le numéro de zone, de rue et de bâtiment. Demander ces trois numéros dans le formulaire rend la livraison beaucoup plus simple.',
        en: 'Addresses follow the Anwani system: a blue plate outside each building shows the zone, street and building numbers. Asking for these three numbers in the form makes delivery much simpler.',
      },
      {
        fr: 'Instagram, TikTok et Snapchat font découvrir les produits, et WhatsApp sert à poser les questions. Les temps forts sont le Ramadan et l’Aïd al-Fitr, l’Aïd al-Adha, la fête nationale du 18 décembre et les promotions de novembre.',
        en: 'Instagram, TikTok and Snapchat drive discovery, and WhatsApp is where people ask questions. Peak moments are Ramadan and Eid al-Fitr, Eid al-Adha, National Day on 18 December and the November sales.',
      },
    ],
    tips: [
      {
        fr: 'Change les libellés de ton formulaire Zuri pour demander « numéro de zone », « numéro de rue » et « numéro de bâtiment », les trois chiffres de la plaque bleue.',
        en: 'Rename your Zuri form labels to ask for “zone number”, “street number” and “building number”, the three numbers on the blue plate.',
      },
      {
        fr: 'Crée une zone Doha et une ou deux zones pour Lusail, Al Wakrah, Al Khor et le nord, avec un frais par zone et la livraison offerte au-dessus d’un montant.',
        en: 'Create a Doha zone and one or two zones for Lusail, Al Wakrah, Al Khor and the north, with a fee per zone and free delivery above a set amount.',
      },
      {
        fr: 'Confirme chaque commande en arabe ou en anglais selon le client. Tes closers reçoivent les commandes automatiquement et les passent en confirmée ou injoignable.',
        en: 'Confirm every order in Arabic or English depending on the customer. Your closers receive orders automatically and mark them confirmed or unreachable.',
      },
      {
        fr: 'Point paiement : Zuri affiche tes prix en riyals qataris et tu encaisses en paiement à la livraison, par ta société de livraison qui te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri au Qatar.',
        en: 'Payment: Zuri shows your prices in Qatari riyals and you collect cash on delivery through your delivery company, which pays you back. Online payment is not offered by Zuri in Qatar yet.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et cible bien le Qatar dans tes campagnes pour ne pas payer des clics venus des pays voisins.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and target Qatar precisely so you do not pay for clicks from neighbouring countries.',
      },
      {
        fr: 'Prépare des packs cadeaux pour l’Aïd et la fête nationale, avec un compte à rebours et un stock limité affichés sur la page.',
        en: 'Prepare gift bundles for Eid and National Day, with a countdown and limited stock shown on the page.',
      },
    ],
    productIdeas: [
      { fr: 'Parfums, oud et coffrets cadeaux.', en: 'Perfumes, oud and gift sets.' },
      { fr: 'Abayas et mode modeste.', en: 'Abayas and modest fashion.' },
      { fr: 'Soins de la peau et du cheveu.', en: 'Skin and hair care.' },
      { fr: 'Accessoires téléphone, voiture et petits gadgets.', en: 'Phone and car accessories, small gadgets.' },
      { fr: 'Articles maison et cuisine, souvent demandés avant le Ramadan.', en: 'Home and kitchen items, often requested before Ramadan.' },
      { fr: 'Jouets et articles pour enfants.', en: 'Toys and kids’ items.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Qatar ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Qatar? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, au Qatar, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays.',
          en: 'With Zuri in Qatar, you collect cash on delivery: the courier or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix au Qatar ?', en: 'Which currency are my prices shown in for Qatar?' },
        a: {
          fr: 'En riyals qataris (QAR). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour le Qatar.',
          en: 'In Qatari riyals (QAR). Zuri supports this currency and suggests it automatically when you create a store for Qatar.',
        },
      },
      {
        q: { fr: 'Le livreur peut-il accepter la carte à la porte ?', en: 'Can the courier take a card at the door?' },
        a: {
          fr: 'Certaines sociétés le font, comme Qatar Post avec ses terminaux de paiement. C’est un service de ta société de livraison, pas de Zuri : renseigne-toi sur ses conditions et ses frais.',
          en: 'Some companies do, such as Qatar Post with its card terminals. It is a service of your delivery company, not of Zuri: check its terms and fees.',
        },
      },
      {
        q: { fr: 'Comment vendre en ligne au Qatar ?', en: 'How do I sell online in Qatar?' },
        a: {
          fr: 'Crée ta boutique Zuri, écris tes fiches en arabe ou en anglais, règle tes zones autour de Doha et lance une pub Instagram, TikTok ou Snapchat. Tes closers confirment, ta société de livraison encaisse.',
          en: 'Create your Zuri store, write product pages in Arabic or English, set zones around Doha and run an Instagram, TikTok or Snapchat ad. Your closers confirm, your delivery company collects.',
        },
      },
    ],
    sources: [
      { label: 'Qatar Post : solutions pour vendeurs en ligne, paiement à la livraison', url: 'https://web.qatarpost.qa/B2B/FulfillmentSolutions' },
      { label: 'Qatar Living : QIB et Qatar Post lancent le paiement par carte à la livraison (2021)', url: 'https://www.qatarliving.com/en/article/qib-qatar-post-introduces-qatars-first-ever-cashless-payment-option' },
      { label: 'Qatar Post : normes d’adressage, plaques bleues Anwani', url: 'https://qatarpost.qa/Home/PostalStandards' },
      { label: 'Gulf Times : Qatar Post relance CONNECTED avec paiement à la livraison (juin 2026)', url: 'https://www.gulf-times.com/article/728061/qatar/qatar-post-launches-new-version-of-connected-for-international-shopping-and-shipping' },
    ],
  },
  {
    slug: 'oman',
    iso: 'OM',
    name: { fr: 'Oman', en: 'Oman' },
    inName: 'à Oman',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'OMR', label: { fr: 'rial omanais (OMR)', en: 'Omani rial (OMR)' } },
    cities: ['Mascate', 'Salalah', 'Sohar', 'Nizwa', 'Sour', 'Seeb'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne à Oman : paiement à la livraison | Zuri',
      en: 'Sell online in Oman: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Oman : boutique gratuite en rials omanais, paiement à la livraison à Mascate et dans le pays, closers, zones et pixels.',
      en: 'Sell online in Oman: free store priced in Omani rials, cash on delivery in Muscat and nationwide, a confirmation team, zones and pixels.',
    },
    h1: {
      fr: 'Vendre en ligne à Oman, de Mascate à Salalah',
      en: 'Sell online in Oman, from Muscat to Salalah',
    },
    intro: {
      fr: 'À Oman, le commerce en ligne est encore jeune et le paiement à la livraison rassure beaucoup de clients, qui écrivent en arabe ou en anglais. Avec Zuri, tu montes une boutique rapide en rials omanais, tu reçois tes commandes en paiement à la livraison et ton équipe les confirme avant l’envoi.',
      en: 'In Oman, online retail is still young and cash on delivery reassures many customers, who write in Arabic or English. With Zuri you build a fast store priced in Omani rials, take cash on delivery orders and let your team confirm them before shipping.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison a toute sa place à Oman : même Temu a ajouté cette option pour ses clients omanais en décembre 2024, en s’appuyant sur Asyad Express. Pour une boutique que le client ne connaît pas, payer à la porte reste le moyen le plus simple de lever le doute.',
        en: 'Cash on delivery has a real place in Oman: even Temu added this option for its Omani customers in December 2024, relying on Asyad Express. For a store the customer does not know, paying at the door remains the simplest way to remove doubt.',
      },
      {
        fr: 'Asyad Express, la filiale de livraison du groupe Asyad liée à la poste omanaise, livre tous les gouvernorats, propose la livraison le jour même à Mascate et jusqu’à 72 heures ailleurs, avec l’encaissement à la livraison et la gestion des retours en option. Aramex et des coursiers locaux livrent aussi les boutiques en ligne.',
        en: 'Asyad Express, the delivery arm of the Asyad group linked to Oman Post, covers every governorate, offers same-day delivery in Muscat and up to 72 hours elsewhere, with cash collection and returns handling as options. Aramex and local couriers also deliver for online stores.',
      },
      {
        fr: 'Mascate s’étire le long de la côte, de Seeb à Mutrah et Qurum, et les autres villes sont loin : Sohar au nord, Nizwa à l’intérieur, Salalah tout au sud. Les adresses se donnent souvent par quartier, rue, numéro de maison et repères : une localisation WhatsApp aide beaucoup le livreur.',
        en: 'Muscat stretches along the coast, from Seeb to Muttrah and Qurum, and other cities are far: Sohar to the north, Nizwa inland, Salalah in the far south. Addresses are often given by area, street, house number and landmarks: a WhatsApp location helps the courier a lot.',
      },
      {
        fr: 'Instagram, TikTok et Snapchat font découvrir les produits, et WhatsApp reste le canal de discussion. Les temps forts sont le Ramadan et l’Aïd al-Fitr, l’Aïd al-Adha, la fête nationale du 20 novembre et les promotions de fin novembre.',
        en: 'Instagram, TikTok and Snapchat drive discovery, and WhatsApp remains the chat channel. Peak moments are Ramadan and Eid al-Fitr, Eid al-Adha, National Day on 20 November and the late November sales.',
      },
    ],
    tips: [
      {
        fr: 'Crée une zone Mascate (avec Seeb et Bawshar), puis des zones pour le nord (Sohar), l’intérieur (Nizwa), l’est (Sour) et Salalah, chacune avec son frais et son délai annoncé.',
        en: 'Create a Muscat zone (with Seeb and Bawshar), then zones for the north (Sohar), the interior (Nizwa), the east (Sur) and Salalah, each with its own fee and stated delay.',
      },
      {
        fr: 'Ajoute un champ « repère ou localisation » dans ton formulaire Zuri, et demande au client d’envoyer sa position WhatsApp pendant la confirmation.',
        en: 'Add a “landmark or location” field to your Zuri form, and ask the customer to send their WhatsApp location during confirmation.',
      },
      {
        fr: 'Confirme chaque commande, surtout hors de Mascate : un colis refusé à Salalah coûte cher en retour. Tes closers passent chaque commande en confirmée ou injoignable dans Zuri.',
        en: 'Confirm every order, especially outside Muscat: a refused parcel in Salalah is expensive to return. Your closers mark each order confirmed or unreachable in Zuri.',
      },
      {
        fr: 'Point paiement : Zuri affiche tes prix en rials omanais et tu encaisses en paiement à la livraison, par ta société de livraison qui te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri à Oman.',
        en: 'Payment: Zuri shows your prices in Omani rials and you collect cash on delivery through your delivery company, which pays you back. Online payment is not offered by Zuri in Oman yet.',
      },
      {
        fr: 'Écris ta page, le bouton et le formulaire en arabe ou en anglais selon ton public, et propose des packs 1, 2 ou 3 pièces pour amortir la livraison vers les villes éloignées.',
        en: 'Write your page, button and form in Arabic or English depending on your audience, and offer 1, 2 or 3 piece bundles to absorb delivery costs to distant cities.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri pour que tes pubs trouvent des acheteurs qui confirment.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri so your ads find buyers who confirm.',
      },
    ],
    productIdeas: [
      { fr: 'Parfums, encens, oud et bakhoor, très liés aux habitudes locales.', en: 'Perfumes, frankincense, oud and bakhoor, closely tied to local habits.' },
      { fr: 'Abayas, dishdashas et accessoires de fête.', en: 'Abayas, dishdashas and festive accessories.' },
      { fr: 'Soins de la peau et du cheveu.', en: 'Skin and hair care.' },
      { fr: 'Accessoires téléphone et voiture.', en: 'Phone and car accessories.' },
      { fr: 'Ustensiles de cuisine, souvent demandés avant le Ramadan.', en: 'Kitchen tools, often requested before Ramadan.' },
      { fr: 'Jouets et cadeaux pour enfants pour l’Aïd.', en: 'Toys and kids’ gifts for Eid.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri à Oman ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Oman? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, à Oman, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays.',
          en: 'With Zuri in Oman, you collect cash on delivery: the courier or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix à Oman ?', en: 'Which currency are my prices shown in for Oman?' },
        a: {
          fr: 'En rials omanais (OMR). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour Oman.',
          en: 'In Omani rials (OMR). Zuri supports this currency and suggests it automatically when you create a store for Oman.',
        },
      },
      {
        q: { fr: 'Peut-on livrer partout à Oman en paiement à la livraison ?', en: 'Can I deliver everywhere in Oman with cash on delivery?' },
        a: {
          fr: 'Des sociétés comme Asyad Express couvrent tous les gouvernorats et proposent l’encaissement à la livraison. Annonce un délai honnête hors de Mascate et confirme bien chaque commande avant l’envoi.',
          en: 'Companies such as Asyad Express cover every governorate and offer cash collection. State an honest delay outside Muscat and confirm every order before shipping.',
        },
      },
      {
        q: { fr: 'Comment vendre en ligne à Oman ?', en: 'How do I sell online in Oman?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits en arabe ou en anglais, règle tes zones (Mascate et régions), puis lance une pub Instagram, TikTok ou Snapchat. Tes closers confirment, ta société de livraison encaisse et te reverse l’argent.',
          en: 'Create your Zuri store, add products in Arabic or English, set zones (Muscat and regions), then run an Instagram, TikTok or Snapchat ad. Your closers confirm, your delivery company collects and pays you back.',
        },
      },
    ],
    sources: [
      { label: 'PR Newswire : Temu et Asyad Express ajoutent le paiement à la livraison à Oman (décembre 2024)', url: 'https://www.prnewswire.com/ae/news-releases/temu-and-asyad-express-in-strategic-partnership-to-elevate-e-commerce-fulfillment-in-oman-302325528.html' },
      { label: 'Asyad : Asyad Express, livraison à domicile et options', url: 'https://www.asyad.com/freight/asyad-express' },
      { label: 'Oman Observer : Asyad Express, livraison le jour même à Mascate', url: 'https://www.omanobserver.om/article/1181615/business/economy/asyad-express-strengthens-last-mile-delivery-leadership' },
      { label: 'Oman Observer : la fête nationale fixée au 20 novembre (novembre 2026)', url: 'https://www.omanobserver.om/article/1199868/oman/oman-to-mark-national-day-on-friday-nov-20' },
    ],
  },
  {
    slug: 'bahrein',
    iso: 'BH',
    name: { fr: 'Bahreïn', en: 'Bahrain' },
    inName: 'à Bahreïn',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'BHD', label: { fr: 'dinar bahreïni (BHD)', en: 'Bahraini dinar (BHD)' } },
    cities: ['Manama', 'Muharraq', 'Riffa', 'Hamad Town', 'Isa Town', 'Sitra'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne à Bahreïn : paiement à la livraison | Zuri',
      en: 'Sell online in Bahrain: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Bahreïn : boutique gratuite en dinars, paiement à la livraison à Manama et dans tout le royaume, closers, zones et pixels.',
      en: 'Sell online in Bahrain: free store priced in dinars, cash on delivery in Manama and across the kingdom, a confirmation team, zones and pixels.',
    },
    h1: {
      fr: 'Vendre en ligne à Bahreïn, de Manama à Riffa',
      en: 'Sell online in Bahrain, from Manama to Riffa',
    },
    intro: {
      fr: 'Bahreïn est un petit royaume où l’on peut livrer presque partout en une journée, avec des clients qui écrivent en arabe ou en anglais. Avec Zuri, tu montes une boutique rapide en dinars bahreïnis, tu reçois tes commandes en paiement à la livraison et ton équipe les confirme sur WhatsApp.',
      en: 'Bahrain is a small kingdom where you can deliver almost anywhere within a day, to customers who write in Arabic or English. With Zuri you build a fast store priced in Bahraini dinars, take cash on delivery orders and let your team confirm them on WhatsApp.',
    },
    market: [
      {
        fr: 'Les Bahreïnis paient beaucoup par carte et par BenefitPay, le portefeuille électronique national. Le paiement à la livraison est devenu minoritaire, mais il reste un vrai atout pour une nouvelle marque que le client ne connaît pas encore : il voit le produit avant de payer.',
        en: 'Bahrainis pay a lot by card and with BenefitPay, the national e-wallet. Cash on delivery has become a minority option, but it remains a real asset for a new brand customers do not know yet: they see the product before paying.',
      },
      {
        fr: 'Aramex est présent de longue date dans le royaume, et des coursiers locaux livrent les boutiques en ligne, souvent le jour même à Manama et le lendemain ailleurs. Vérifie avec chaque société si elle encaisse à la livraison, à quel coût et à quel rythme elle te reverse l’argent.',
        en: 'Aramex has long been present in the kingdom, and local couriers deliver for online stores, often same day in Manama and next day elsewhere. Check with each company whether it collects cash on delivery, at what cost and how often it pays you back.',
      },
      {
        fr: 'Les adresses se donnent par numéro de bâtiment, de route et de bloc, plus l’appartement. Demander ces trois numéros dans le formulaire évite la plupart des livraisons ratées, même sur un territoire aussi petit.',
        en: 'Addresses are given by building, road and block numbers, plus the flat. Asking for these three numbers in the form avoids most failed deliveries, even in such a small territory.',
      },
      {
        fr: 'Instagram et TikTok sont les principaux canaux de découverte, et WhatsApp sert à discuter avant d’acheter. Les temps forts sont le Ramadan et l’Aïd, l’Aïd al-Adha, la fête nationale du 16 décembre et les promotions de novembre.',
        en: 'Instagram and TikTok are the main discovery channels, and WhatsApp is where people chat before buying. Peak moments are Ramadan and Eid, Eid al-Adha, National Day on 16 December and the November sales.',
      },
    ],
    tips: [
      {
        fr: 'Change les libellés de ton formulaire Zuri pour demander « bâtiment », « route », « bloc » et « appartement », en arabe ou en anglais.',
        en: 'Rename your Zuri form labels to ask for “building”, “road”, “block” and “flat”, in Arabic or English.',
      },
      {
        fr: 'Deux ou trois zones suffisent souvent : Manama et ses environs, Muharraq, puis Riffa et le sud. Ajoute la livraison offerte au-dessus d’un montant pour augmenter le panier.',
        en: 'Two or three zones are often enough: Manama and around, Muharraq, then Riffa and the south. Add free delivery above a set amount to raise the basket.',
      },
      {
        fr: 'Confirme chaque commande sur WhatsApp ou par appel. Dans Zuri, les commandes vont automatiquement à tes closers, qui les passent en confirmée ou injoignable.',
        en: 'Confirm every order on WhatsApp or by phone. In Zuri, orders go automatically to your closers, who mark them confirmed or unreachable.',
      },
      {
        fr: 'Point paiement : Zuri affiche tes prix en dinars bahreïnis et tu encaisses en paiement à la livraison, par ta société de livraison qui te reverse l’argent. BenefitPay est très utilisé à Bahreïn, mais Zuri ne l’encaisse pas, et le paiement en ligne n’est pas encore proposé par Zuri dans le pays.',
        en: 'Payment: Zuri shows your prices in Bahraini dinars and you collect cash on delivery through your delivery company, which pays you back. BenefitPay is widely used in Bahrain, but Zuri does not process it, and online payment is not offered by Zuri in the country yet.',
      },
      {
        fr: 'Cible bien Bahreïn dans tes pubs Instagram et TikTok, et installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri.',
        en: 'Target Bahrain precisely in your Instagram and TikTok ads, and set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri.',
      },
      {
        fr: 'Sur un petit marché, la fidélité compte : utilise les codes promo et la relance des paniers abandonnés pour faire revenir les clients.',
        en: 'In a small market, loyalty matters: use promo codes and abandoned cart reminders to bring customers back.',
      },
    ],
    productIdeas: [
      { fr: 'Parfums, oud et bakhoor.', en: 'Perfumes, oud and bakhoor.' },
      { fr: 'Abayas et mode modeste.', en: 'Abayas and modest fashion.' },
      { fr: 'Soins de la peau, du cheveu et maquillage.', en: 'Skin care, hair care and makeup.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Articles maison et cuisine.', en: 'Home and kitchen items.' },
      { fr: 'Coffrets cadeaux pour l’Aïd et la fête nationale.', en: 'Gift boxes for Eid and National Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri à Bahreïn ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Bahrain? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, à Bahreïn, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. BenefitPay existe sur le marché, mais Zuri ne l’encaisse pas.',
          en: 'With Zuri in Bahrain, you collect cash on delivery: the courier or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. BenefitPay exists on the market, but Zuri does not process it.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix à Bahreïn ?', en: 'Which currency are my prices shown in for Bahrain?' },
        a: {
          fr: 'En dinars bahreïnis (BHD). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour Bahreïn.',
          en: 'In Bahraini dinars (BHD). Zuri supports this currency and suggests it automatically when you create a store for Bahrain.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison a-t-il encore un sens à Bahreïn ?', en: 'Does cash on delivery still make sense in Bahrain?' },
        a: {
          fr: 'Oui pour une nouvelle marque : le client qui ne te connaît pas préfère voir le produit avant de payer. Confirme bien chaque commande pour limiter les refus.',
          en: 'Yes for a new brand: customers who do not know you prefer to see the product before paying. Confirm every order to limit refusals.',
        },
      },
      {
        q: { fr: 'Comment vendre en ligne à Bahreïn ?', en: 'How do I sell online in Bahrain?' },
        a: {
          fr: 'Crée ta boutique Zuri, écris tes fiches en arabe ou en anglais, règle deux ou trois zones et lance une pub Instagram ou TikTok. Tes closers confirment, ta société de livraison encaisse.',
          en: 'Create your Zuri store, write product pages in Arabic or English, set two or three zones and run an Instagram or TikTok ad. Your closers confirm, your delivery company collects.',
        },
      },
    ],
    sources: [
      { label: 'EasySell : paiement à la livraison et livraison à Bahreïn (2026)', url: 'https://easysellapp.com/blogs/wiki/bahrain-ecommerce-cod-shopify-market-entry-2026' },
      { label: 'Checkout.com : passerelle Benefit, paiement par carte de débit à Bahreïn', url: 'https://www.checkout.com/payment-methods/accept/benefitpay' },
      { label: 'Checkout.com : rapport MENA, recul du paiement à la livraison (mai 2024)', url: 'https://www.checkout.com/newsroom/checkout-coms-4th-annual-mena-report-finds-cash-on-delivery-usage-halved-amongst-maturing-digital-economy' },
    ],
  },
  {
    slug: 'jordanie',
    iso: 'JO',
    name: { fr: 'Jordanie', en: 'Jordan' },
    inName: 'en Jordanie',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'JOD', label: { fr: 'dinar jordanien (JOD)', en: 'Jordanian dinar (JOD)' } },
    cities: ['Amman', 'Zarqa', 'Irbid', 'Aqaba', 'Salt', 'Madaba'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Jordanie : paiement à la livraison | Zuri',
      en: 'Sell online in Jordan: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Jordanie : boutique gratuite en dinars, paiement à la livraison à Amman, Zarqa et Irbid, closers, zones et pixels Facebook et TikTok.',
      en: 'Sell online in Jordan: free store priced in dinars, cash on delivery in Amman, Zarqa and Irbid, a confirmation team, zones and Facebook and TikTok pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Jordanie, d’Amman à Irbid',
      en: 'Sell online in Jordan, from Amman to Irbid',
    },
    intro: {
      fr: 'En Jordanie, le paiement à la livraison reste le moyen préféré pour acheter en ligne, et beaucoup de vendeurs passent par Instagram, Facebook et WhatsApp. Avec Zuri, tu montes une boutique rapide en dinars jordaniens, tu reçois tes commandes en paiement à la livraison et ton équipe les confirme, en arabe ou en anglais.',
      en: 'In Jordan, cash on delivery is still the preferred way to buy online, and many sellers work through Instagram, Facebook and WhatsApp. With Zuri you build a fast store priced in Jordanian dinars, take cash on delivery orders and let your team confirm them, in Arabic or English.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison reste le moyen de paiement le plus utilisé pour les achats en ligne en Jordanie, même si la confiance dans le paiement électronique progresse, notamment avec la numérisation des services publics. Les virements instantanés CliQ se développent aussi entre particuliers. Pour un premier achat chez un vendeur inconnu, payer à la porte reste la norme.',
        en: 'Cash on delivery remains the most used payment method for online purchases in Jordan, even though trust in e-payments is growing, helped by the digitisation of public services. CliQ instant transfers are also spreading between individuals. For a first purchase from an unknown seller, paying at the door is still the norm.',
      },
      {
        fr: 'Aramex est né à Amman en 1982 et reste un acteur majeur de la livraison dans le pays. Naqel Express propose aussi la livraison avec encaissement en Jordanie, et des coursiers locaux livrent à Amman et dans les villes voisines. Hors d’Amman, les délais sont plus longs et les refus coûtent plus cher.',
        en: 'Aramex was founded in Amman in 1982 and remains a major delivery player in the country. Naqel Express also offers delivery with cash collection in Jordan, and local couriers deliver in Amman and nearby cities. Outside Amman, delays are longer and refusals cost more.',
      },
      {
        fr: 'Les adresses se donnent surtout par quartier, rue, nom ou numéro d’immeuble et repères (une pharmacie, une mosquée, un rond-point). Amman est vallonnée et organisée autour de ses « cercles » : un repère précis et un numéro joignable comptent autant que l’adresse.',
        en: 'Addresses are mostly given by area, street, building name or number and landmarks (a pharmacy, a mosque, a roundabout). Amman is hilly and organised around its “circles”: a precise landmark and a reachable phone number matter as much as the address.',
      },
      {
        fr: 'Facebook et Instagram restent très utilisés pour vendre, TikTok monte, et WhatsApp sert à discuter et confirmer. Les temps forts sont le Ramadan et l’Aïd al-Fitr, l’Aïd al-Adha, la rentrée scolaire, la fête de l’Indépendance du 25 mai et les promotions de fin novembre.',
        en: 'Facebook and Instagram are still widely used to sell, TikTok is growing, and WhatsApp is used to chat and confirm. Peak moments are Ramadan and Eid al-Fitr, Eid al-Adha, back to school, Independence Day on 25 May and the late November sales.',
      },
    ],
    tips: [
      {
        fr: 'Crée des zones dans Zuri : Amman ouest, Amman est, Zarqa, Irbid et le nord, puis Aqaba et le sud, avec un frais et un délai par zone.',
        en: 'Create zones in Zuri: west Amman, east Amman, Zarqa, Irbid and the north, then Aqaba and the south, each with a fee and delay.',
      },
      {
        fr: 'Ajoute un champ « repère » dans ton formulaire et demande une localisation WhatsApp à la confirmation : c’est souvent ce qui fait la différence pour le livreur.',
        en: 'Add a “landmark” field to your form and ask for a WhatsApp location at confirmation: it often makes the difference for the courier.',
      },
      {
        fr: 'Appelle chaque commande vite, en arabe jordanien. Tes closers reçoivent les commandes automatiquement dans Zuri et les passent en confirmée ou injoignable.',
        en: 'Call every order fast, in Jordanian Arabic. Your closers receive orders automatically in Zuri and mark them confirmed or unreachable.',
      },
      {
        fr: 'Point paiement : Zuri affiche tes prix en dinars jordaniens et tu encaisses en paiement à la livraison, par ta société de livraison qui te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en Jordanie. Si tu demandes un acompte par CliQ pour une ville éloignée, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Payment: Zuri shows your prices in Jordanian dinars and you collect cash on delivery through your delivery company, which pays you back. Online payment is not offered by Zuri in Jordan yet. If you ask for a CliQ deposit for a distant city, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Fais des packs 1, 2 ou 3 pièces avec un prix dégressif : ils aident à couvrir la livraison et augmentent le panier sans baisser ta marge unitaire.',
        en: 'Build 1, 2 or 3 piece bundles with a lower unit price: they help cover delivery and raise the basket without cutting your margin per unit.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et suis ton taux de livraison par zone pour couper les zones qui renvoient trop de colis.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and track your delivery rate per zone to drop areas that send back too many parcels.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau et du cheveu, souvent demandés en paiement à la livraison.', en: 'Skin and hair care, often ordered with cash on delivery.' },
      { fr: 'Mode, abayas et tenues pour l’Aïd.', en: 'Fashion, abayas and Eid outfits.' },
      { fr: 'Parfums et coffrets cadeaux.', en: 'Perfumes and gift sets.' },
      { fr: 'Ustensiles et petits appareils de cuisine, surtout avant le Ramadan.', en: 'Kitchen tools and small appliances, especially before Ramadan.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Fournitures et sacs scolaires à la rentrée.', en: 'School supplies and bags at back to school.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Jordanie ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Jordan? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, en Jordanie, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. CliQ existe sur le marché, mais Zuri ne l’encaisse pas.',
          en: 'With Zuri in Jordan, you collect cash on delivery: the courier or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. CliQ exists on the market, but Zuri does not process it.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Jordanie ?', en: 'Which currency are my prices shown in for Jordan?' },
        a: {
          fr: 'En dinars jordaniens (JOD). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour la Jordanie.',
          en: 'In Jordanian dinars (JOD). Zuri supports this currency and suggests it automatically when you create a store for Jordan.',
        },
      },
      {
        q: { fr: 'Comment réduire les colis refusés en Jordanie ?', en: 'How do I reduce refused parcels in Jordan?' },
        a: {
          fr: 'Appelle vite, confirme le prix total et un repère précis, envoie un récapitulatif WhatsApp et livre en un ou deux jours. Dans Zuri, suis les statuts injoignable et retournée par zone.',
          en: 'Call fast, confirm the total price and a precise landmark, send a WhatsApp summary and deliver within a day or two. In Zuri, follow the unreachable and returned statuses per zone.',
        },
      },
      {
        q: { fr: 'Comment vendre en ligne en Jordanie ?', en: 'How do I sell online in Jordan?' },
        a: {
          fr: 'Crée ta boutique Zuri, écris tes fiches en arabe ou en anglais, règle tes zones à Amman et dans les autres villes, puis lance une pub Facebook, Instagram ou TikTok. Tes closers confirment, ta société de livraison encaisse.',
          en: 'Create your Zuri store, write product pages in Arabic or English, set zones in Amman and other cities, then run a Facebook, Instagram or TikTok ad. Your closers confirm, your delivery company collects.',
        },
      },
    ],
    sources: [
      { label: 'Zawya : le paiement à la livraison reste le plus utilisé en Jordanie', url: 'https://www.zawya.com/en/business/fintech/online-payments-surge-in-wake-of-e-governance-jordan-yxdyczqs' },
      { label: 'Wikipédia : Aramex, fondée à Amman en 1982', url: 'https://en.wikipedia.org/wiki/Aramex' },
      { label: 'eGrow : transporteurs et paiement à la livraison en Jordanie (mars 2026)', url: 'https://www.egrow.com/en/blog/cod-jordan-ecommerce-2026' },
      { label: 'Wamda : alternatives au paiement à la livraison en Jordanie (2016)', url: 'https://www.wamda.com/2016/04/cash-before-delivery-the-cod-alternative' },
    ],
  },
]

export const DELIVERY_W2_GOLFE: Record<string, L10n> = {
  'emirats-arabes-unis': {
    fr: 'Aux Émirats, des sociétés comme Aramex, Naqel Express ou Quiqup livrent les boutiques en ligne et encaissent à la livraison avant de reverser l’argent au vendeur. Sans code postal, l’adresse se donne par tour, appartement et repères, avec le numéro Makani à Dubaï.',
    en: 'In the UAE, companies such as Aramex, Naqel Express or Quiqup deliver for online stores and collect cash on delivery before paying the seller back. With no postcodes, addresses are given by tower, flat and landmarks, plus the Makani number in Dubai.',
  },
  'arabie-saoudite': {
    fr: 'En Arabie saoudite, Aramex, SMSA ou Naqel Express livrent les boutiques en ligne avec encaissement à la livraison. Depuis le 1er janvier 2026, chaque colis doit porter l’adresse nationale du client.',
    en: 'In Saudi Arabia, Aramex, SMSA or Naqel Express deliver for online stores with cash collection. Since 1 January 2026, every parcel must carry the customer’s national address.',
  },
  koweit: {
    fr: 'Au Koweït, Aramex et des coursiers locaux livrent souvent le jour même ou le lendemain et peuvent encaisser à la livraison. Les adresses se donnent par zone, bloc, rue et bâtiment.',
    en: 'In Kuwait, Aramex and local couriers often deliver same day or next day and can collect cash on delivery. Addresses are given by area, block, street and building.',
  },
  qatar: {
    fr: 'Au Qatar, Qatar Post encaisse à la livraison pour les vendeurs en ligne et reverse l’argent par virement, et d’autres coursiers livrent aussi autour de Doha. Les plaques bleues indiquent la zone, la rue et le bâtiment.',
    en: 'In Qatar, Qatar Post collects cash on delivery for online sellers and pays them back by bank transfer, and other couriers also deliver around Doha. Blue plates show the zone, street and building.',
  },
  oman: {
    fr: 'À Oman, Asyad Express livre tous les gouvernorats, le jour même à Mascate, avec l’encaissement à la livraison en option. Les villes éloignées comme Salalah demandent un délai plus long.',
    en: 'In Oman, Asyad Express covers every governorate, same day in Muscat, with cash collection as an option. Distant cities such as Salalah need a longer delay.',
  },
  bahrein: {
    fr: 'À Bahreïn, Aramex et des coursiers locaux livrent souvent le jour même à Manama et le lendemain ailleurs. Vérifie avec ta société si elle encaisse à la livraison et quand elle te reverse l’argent.',
    en: 'In Bahrain, Aramex and local couriers often deliver same day in Manama and next day elsewhere. Check with your company whether it collects cash on delivery and when it pays you back.',
  },
  jordanie: {
    fr: 'En Jordanie, Aramex, né à Amman, Naqel Express et des coursiers locaux livrent avec encaissement à la livraison. Les adresses reposent beaucoup sur les repères, surtout à Amman.',
    en: 'In Jordan, Aramex, founded in Amman, Naqel Express and local couriers deliver with cash collection. Addresses rely heavily on landmarks, especially in Amman.',
  },
}

export const CITIES_W2_GOLFE: CityData[] = [
  { slug: 'dubai', name: 'Dubaï', nameEn: 'Dubai', country: 'emirats-arabes-unis', big: true, areas: ['Deira', 'Bur Dubai', 'Al Barsha', 'Jumeirah', 'Dubai Marina', 'JLT', 'Business Bay', 'Al Qusais', 'International City', 'Mirdif'], note: { fr: 'Plus grande ville et capitale économique des Émirats, Dubaï concentre une population très internationale, qui écrit en arabe, en anglais et parfois dans d’autres langues.', en: 'The UAE’s largest city and economic capital, Dubai has a very international population that writes in Arabic, English and sometimes other languages.' }, tip: { fr: 'La ville s’étire sur des dizaines de kilomètres le long de Sheikh Zayed Road : sépare Deira et Bur Dubai, le centre (Business Bay, Jumeirah), Marina et JLT, puis les quartiers éloignés comme International City, et demande le numéro Makani de l’immeuble.', en: 'The city stretches for dozens of kilometres along Sheikh Zayed Road: split Deira and Bur Dubai, the centre (Business Bay, Jumeirah), Marina and JLT, then outlying areas like International City, and ask for the building’s Makani number.' } },
  { slug: 'abu-dhabi', name: 'Abou Dabi', nameEn: 'Abu Dhabi', country: 'emirats-arabes-unis', big: true, areas: ['Al Khalidiyah', 'Al Reem Island', 'Al Muroor', 'Khalifa City', 'Mohammed Bin Zayed City', 'Mussafah', 'Yas Island', 'Al Raha', 'Al Mushrif'], note: { fr: 'Capitale des Émirats, Abou Dabi est une ville administrative et résidentielle, avec un centre sur l’île et de grands quartiers en expansion sur le continent.', en: 'The UAE’s capital, Abu Dhabi is an administrative and residential city, with a centre on the island and large growing districts on the mainland.' }, tip: { fr: 'Distingue l’île (Al Khalidiyah, Al Reem, Al Muroor) et le continent (Khalifa City, Mohammed Bin Zayed City, Mussafah) dans tes zones : les ponts et les distances changent les délais.', en: 'Separate the island (Al Khalidiyah, Al Reem, Al Muroor) and the mainland (Khalifa City, Mohammed Bin Zayed City, Mussafah) in your zones: bridges and distances change delivery times.' } },
  { slug: 'sharjah', name: 'Charjah', nameEn: 'Sharjah', country: 'emirats-arabes-unis', areas: ['Al Majaz', 'Al Nahda', 'Al Taawun', 'Al Khan', 'Al Qasimia', 'Rolla', 'Muwaileh', 'Al Butina'], note: { fr: 'Voisine de Dubaï, Charjah accueille beaucoup de familles qui travaillent à Dubaï, ce qui en fait un marché résidentiel important.', en: 'Next to Dubai, Sharjah is home to many families who work in Dubai, which makes it a major residential market.' }, tip: { fr: 'Les bouchons entre Charjah et Dubaï aux heures de pointe sont réputés : programme tes livraisons en milieu de journée ou le soir, et confirme l’heure de passage par WhatsApp.', en: 'Rush hour traffic between Sharjah and Dubai is notorious: schedule deliveries around midday or in the evening, and confirm the time slot on WhatsApp.' } },
  { slug: 'riyadh', name: 'Riyad', nameEn: 'Riyadh', country: 'arabie-saoudite', big: true, areas: ['Al Olaya', 'Al Malaz', 'Al Sulimaniyah', 'Al Yasmin', 'Al Narjis', 'Al Naseem', 'Al Rawdah', 'Al Shifa', 'Al Aziziyah', 'Al Suwaidi'], note: { fr: 'Capitale de l’Arabie saoudite, Riyad est la plus grande ville du royaume et le siège de nombreuses entreprises, dont des fintechs comme Tabby.', en: 'Saudi Arabia’s capital, Riyadh is the kingdom’s largest city and home to many companies, including fintechs such as Tabby.' }, tip: { fr: 'La ville est immense et se parcourt en voiture : découpe-la en nord (Al Yasmin, Al Narjis), centre (Al Olaya, Al Malaz), est (Al Naseem, Al Rawdah) et sud (Al Shifa, Al Aziziyah), et exige l’adresse nationale dans le formulaire.', en: 'The city is huge and car based: split it into north (Al Yasmin, Al Narjis), centre (Al Olaya, Al Malaz), east (Al Naseem, Al Rawdah) and south (Al Shifa, Al Aziziyah), and require the national address in the form.' } },
  { slug: 'jeddah', name: 'Djeddah', nameEn: 'Jeddah', country: 'arabie-saoudite', big: true, areas: ['Al Rawdah', 'Al Hamra', 'Al Safa', 'Al Salamah', 'Al Aziziyah', 'Al Naeem', 'Al Marwah', 'Obhur', 'Al Balad'], note: { fr: 'Grand port de la mer Rouge et porte d’entrée vers La Mecque, Djeddah est la capitale commerciale de l’ouest du royaume.', en: 'A major Red Sea port and gateway to Mecca, Jeddah is the commercial capital of the kingdom’s west.' }, tip: { fr: 'Djeddah s’étire du nord au sud le long de la côte : sépare le nord (Obhur, Al Naeem), le centre (Al Rawdah, Al Salamah, Al Hamra) et le sud (Al Balad et au-delà), et prévois une zone à part pour La Mecque.', en: 'Jeddah stretches north to south along the coast: split the north (Obhur, Al Naeem), the centre (Al Rawdah, Al Salamah, Al Hamra) and the south (Al Balad and beyond), and set a separate zone for Mecca.' } },
  { slug: 'dammam', name: 'Dammam', country: 'arabie-saoudite', areas: ['Al Faisaliyah', 'Al Shati', 'Al Mazruiyah', 'Al Adamah', 'Al Nakheel', 'Al Badiyah', 'Al Muraikabat', 'Al Jalawiyah'], note: { fr: 'Capitale de la province de l’Est, Dammam forme avec Khobar et Dhahran une grande agglomération liée à l’industrie pétrolière.', en: 'Capital of the Eastern Province, Dammam forms a large urban area with Khobar and Dhahran, tied to the oil industry.' }, tip: { fr: 'Traite Dammam, Khobar et Dhahran comme une seule zone si ta société de livraison les couvre ensemble, et annonce un délai plus long si ton stock est à Riyad ou à Djeddah.', en: 'Treat Dammam, Khobar and Dhahran as one zone if your delivery company covers them together, and state a longer delay if your stock is in Riyadh or Jeddah.' } },
  { slug: 'kuwait-city', name: 'Koweït', nameEn: 'Kuwait City', country: 'koweit', big: true, areas: ['Sharq', 'Salmiya', 'Hawalli', 'Jabriya', 'Rumaithiya', 'Farwaniya', 'Khaitan', 'Fintas', 'Mangaf', 'Jahra'], note: { fr: 'Capitale du Koweït, la ville et ses gouvernorats voisins forment une seule agglomération où vit l’essentiel de la population du pays.', en: 'Kuwait’s capital, the city and its neighbouring governorates form a single urban area where most of the country’s population lives.' }, tip: { fr: 'Raisonne par gouvernorat (Capitale, Hawalli, Farwaniya, Ahmadi, Jahra) et demande toujours le bloc, la rue et le bâtiment : c’est ainsi que les livreurs trouvent les adresses.', en: 'Think in governorates (Capital, Hawalli, Farwaniya, Ahmadi, Jahra) and always ask for block, street and building: that is how couriers find addresses.' } },
  { slug: 'doha', name: 'Doha', country: 'qatar', big: true, areas: ['West Bay', 'Al Sadd', 'Bin Mahmoud', 'Najma', 'Old Airport', 'Al Waab', 'Al Gharrafa', 'Al Rayyan', 'Lusail', 'Al Wakrah'], note: { fr: 'Capitale du Qatar, Doha et ses communes voisines regroupent la grande majorité des habitants et des acheteurs en ligne du pays.', en: 'Qatar’s capital, Doha and its neighbouring municipalities are home to the vast majority of the country’s residents and online shoppers.' }, tip: { fr: 'Demande les numéros de zone, de rue et de bâtiment de la plaque bleue, et sépare le centre (West Bay, Al Sadd, Najma) des zones plus loin comme Lusail, Al Wakrah ou Al Rayyan.', en: 'Ask for the zone, street and building numbers from the blue plate, and separate the centre (West Bay, Al Sadd, Najma) from farther areas such as Lusail, Al Wakrah or Al Rayyan.' } },
  { slug: 'muscat', name: 'Mascate', nameEn: 'Muscat', country: 'oman', big: true, areas: ['Ruwi', 'Muttrah', 'Qurum', 'Al Khuwair', 'Al Ghubra', 'Bawshar', 'Madinat Sultan Qaboos', 'Al Mawaleh', 'Seeb', 'Al Amerat'], note: { fr: 'Capitale d’Oman, Mascate concentre une grande partie de l’activité économique du pays et bénéficie de la livraison le jour même chez des sociétés comme Asyad Express.', en: 'Oman’s capital, Muscat concentrates much of the country’s economic activity and gets same-day delivery from companies such as Asyad Express.' }, tip: { fr: 'Mascate est une longue bande entre la mer et les montagnes : groupe tes livraisons d’est en ouest (Muttrah et Ruwi, puis Qurum et Al Khuwair, puis Al Mawaleh et Seeb), et mets Al Amerat dans une zone à part.', en: 'Muscat is a long strip between sea and mountains: group deliveries east to west (Muttrah and Ruwi, then Qurum and Al Khuwair, then Al Mawaleh and Seeb), and put Al Amerat in its own zone.' } },
  { slug: 'manama', name: 'Manama', country: 'bahrein', big: true, areas: ['Seef', 'Juffair', 'Adliya', 'Gudaibiya', 'Hoora', 'Sanabis', 'Muharraq', 'Riffa', 'Isa Town', 'Hamad Town'], note: { fr: 'Capitale de Bahreïn et place financière, Manama est au cœur d’un petit royaume où presque tout le pays se livre en une journée.', en: 'Bahrain’s capital and financial hub, Manama sits at the heart of a small kingdom where nearly the whole country can be reached within a day.' }, tip: { fr: 'Demande le bâtiment, la route et le bloc, et regroupe tes tournées : Manama et Seef d’un côté, Muharraq de l’autre côté du pont, puis Riffa, Isa Town et Hamad Town au sud.', en: 'Ask for building, road and block, and group your rounds: Manama and Seef on one side, Muharraq across the bridge, then Riffa, Isa Town and Hamad Town to the south.' } },
  { slug: 'amman', name: 'Amman', country: 'jordanie', big: true, areas: ['Abdoun', 'Sweifieh', 'Shmeisani', 'Jabal Amman', 'Khalda', 'Tla’ al-Ali', 'Al Jubeiha', 'Abu Nseir', 'Marka', 'Wadi Saqra'], note: { fr: 'Capitale de la Jordanie et ville où Aramex est né, Amman concentre une grande partie des acheteurs en ligne du pays.', en: 'Jordan’s capital and the city where Aramex was founded, Amman is home to a large share of the country’s online shoppers.' }, tip: { fr: 'La ville est vallonnée et les adresses passent par les repères et les « cercles » : sépare Amman ouest (Abdoun, Sweifieh, Khalda) et Amman est (Marka, Jabal Amman), et demande toujours un repère précis.', en: 'The city is hilly and addresses rely on landmarks and the “circles”: split west Amman (Abdoun, Sweifieh, Khalda) and east Amman (Marka, Jabal Amman), and always ask for a precise landmark.' } },
]
