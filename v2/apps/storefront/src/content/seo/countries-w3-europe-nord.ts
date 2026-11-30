/**
 * Pages pays « vague 3 », Europe du Nord (pays nordiques) : Danemark, Suède, Norvège, Finlande, Islande.
 * Marchés où le paiement à la livraison est rare : portefeuilles mobiles (MobilePay, Swish, Vipps), carte, facture
 * et paiement bancaire dominent. Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune
 * statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri) ; paiement en ligne pas encore proposé dans ces pays. Le paiement
 * à la réception n’est possible que si le vendeur livre lui-même ou passe par un transporteur qui encaisse pour lui.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_EUROPE_NORD: CountryPage[] = [
  {
    slug: 'danemark',
    iso: 'DK',
    name: { fr: 'Danemark', en: 'Denmark' },
    inName: 'au Danemark',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'DKK', label: { fr: 'couronne danoise', en: 'Danish krone' } },
    cities: ['Copenhague', 'Aarhus', 'Odense', 'Aalborg', 'Esbjerg'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne au Danemark : boutique rapide | Zuri',
      en: 'Sell online in Denmark: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Danemark : boutique rapide sur téléphone, prix en couronnes danoises, commandes confirmées par message, zones de livraison à Copenhague et Aarhus.',
      en: 'Sell online in Denmark: fast mobile store, prices in Danish kroner, orders confirmed by message, delivery zones in Copenhagen and Aarhus.',
    },
    h1: {
      fr: 'Vendre en ligne au Danemark avec une boutique rapide',
      en: 'Sell online in Denmark with a fast store',
    },
    intro: {
      fr: 'Au Danemark, on paie en ligne avec MobilePay, la carte ou Apple Pay, et le paiement à la livraison est rare. Zuri a surtout du sens si tu livres toi-même dans ta ville, si tu vends via Instagram, TikTok ou WhatsApp et que tu confirmes chaque commande par message, ou si tu proposes la remise en main propre. Tes prix s’affichent en couronnes danoises. Le paiement en ligne n’est pas encore proposé par Zuri au Danemark.',
      en: 'In Denmark, people pay online with MobilePay, cards or Apple Pay, and cash on delivery is rare. Zuri makes most sense if you deliver yourself in your city, sell through Instagram, TikTok or WhatsApp and confirm each order by message, or offer hand delivery. Your prices show in Danish kroner. Online payment is not offered by Zuri in Denmark yet.',
    },
    market: [
      {
        fr: 'Le paiement en ligne au Danemark passe surtout par MobilePay, la carte (souvent via Apple Pay) et des solutions comme Klarna. Selon Checkout.com (novembre 2025), Apple Pay a même dépassé MobilePay en popularité pour les achats en ligne, et l’identité numérique MitID est souvent intégrée au paiement. MobilePay compte 4,8 millions d’utilisateurs au Danemark et doit prendre le nom de Vipps à partir de janvier 2027, selon The Paypers (octobre 2026).',
        en: 'Online payment in Denmark mostly goes through MobilePay, cards (often via Apple Pay) and options such as Klarna. According to Checkout.com (November 2025), Apple Pay has even overtaken MobilePay in popularity for online purchases, and the MitID digital identity is often built into checkout. MobilePay has 4.8 million users in Denmark and is due to take the Vipps name from January 2027, according to The Paypers (October 2026).',
      },
      {
        fr: 'Le paiement à la livraison n’y est pas une habitude. Dans toute la région nordique, les portefeuilles mobiles comme MobilePay, Swish et Vipps sont devenus en 2026 le moyen de paiement en ligne le plus utilisé, avec 23 %, selon le rapport E-commerce in the Nordics de PostNord. Si tu veux faire payer à la réception par un transporteur, demande-lui s’il propose un service contre remboursement (efterkrav) ; sinon, livre toi-même ou propose le retrait chez toi.',
        en: 'Cash on delivery is not a habit there. Across the Nordic region, mobile wallets such as MobilePay, Swish and Vipps became the most used online payment method in 2026, at 23%, according to PostNord’s E-commerce in the Nordics report. If you want a carrier to collect payment on delivery, ask whether it offers a cash on delivery service (efterkrav); otherwise, deliver yourself or offer pickup at your place.',
      },
      {
        fr: 'Côté livraison, PostNord a arrêté la distribution des lettres au Danemark fin 2025 pour se concentrer sur les colis, et d’autres transporteurs comme GLS ou DAO livrent aussi. Les Nordiques aiment les points de retrait : c’est le mode de livraison le plus courant dans la région, avec 33 % en 2026 selon PostNord, à côté des casiers et de la livraison à domicile.',
        en: 'On the delivery side, PostNord stopped delivering letters in Denmark at the end of 2025 to focus on parcels, and other carriers such as GLS and DAO also deliver. Nordic shoppers like pickup points: it is the most common delivery method in the region, at 33% in 2026 according to PostNord, next to lockers and home delivery.',
      },
      {
        fr: 'Instagram, Facebook, Messenger et TikTok servent à découvrir des marques et à poser des questions avant d’acheter. Les temps forts commerciaux sont le Black Friday fin novembre, Noël, les soldes de janvier, puis l’été. La plupart des Danois lisent l’anglais, mais une boutique écrite en danois inspire plus confiance.',
        en: 'Instagram, Facebook, Messenger and TikTok are used to discover brands and ask questions before buying. The key retail periods are Black Friday at the end of November, Christmas, the January sales, then summer. Most Danes read English, but a store written in Danish builds more trust.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones de livraison dans Zuri : ta ville en livraison par toi-même (en voiture ou à vélo), ta région, puis une zone « reste du Danemark » si tu expédies. Le client voit le prix et le délai avant de commander, et tu peux offrir la livraison au-dessus d’un montant.',
        en: 'Set up your delivery zones in Zuri: your city with your own delivery (by car or bike), your region, then a “rest of Denmark” zone if you ship. Buyers see the price and delay before ordering, and you can offer free delivery above a set amount.',
      },
      {
        fr: 'Écris ta page et les libellés du formulaire en danois : dans Zuri, tu peux renommer chaque champ (nom, adresse, étage, code de porte). L’interface d’administration reste en français ou en anglais.',
        en: 'Write your page and form labels in Danish: in Zuri, you can rename every field (name, address, floor, door code). The admin interface stays in French or English.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp, Messenger ou téléphone. Tes closers reçoivent les commandes dans Zuri et les passent en confirmée ou injoignable : tu fixes avec le client l’heure de remise et la façon de payer.',
        en: 'Confirm each order by WhatsApp, Messenger or phone. Your closers receive orders in Zuri and mark them confirmed or unreachable: you agree with the buyer on the hand-over time and how to pay.',
      },
      {
        fr: 'Sois transparent sur le paiement : le paiement en ligne n’est pas encore proposé par Zuri au Danemark. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri : écris-le clairement sur ta page.',
        en: 'Be transparent about payment: online payment is not offered by Zuri in Denmark yet. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri: say so clearly on your page.',
      },
      {
        fr: 'Prépare le Black Friday et Noël avec des packs de 2 ou 3 pièces, un compte à rebours et un code promo que Zuri applique automatiquement au formulaire.',
        en: 'Get ready for Black Friday and Christmas with 2 or 3 piece bundles, a countdown timer and a promo code that Zuri applies automatically to the form.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et relance les paniers abandonnés : sur un petit marché, chaque visiteur compte.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and follow up on abandoned carts: in a small market, every visitor counts.',
      },
    ],
    productIdeas: [
      { fr: 'Décoration et objets pour la maison au style simple, souvent demandés sur Instagram.', en: 'Simple style home decor and objects, often requested on Instagram.' },
      { fr: 'Vêtements de pluie, accessoires d’hiver et équipement pour le vélo.', en: 'Rain wear, winter accessories and cycling gear.' },
      { fr: 'Cosmétiques et soins de la peau de petites marques, présentés en vidéo.', en: 'Cosmetics and skin care from small brands, shown on video.' },
      { fr: 'Produits alimentaires et épicerie d’une diaspora, vendus localement avec livraison en ville.', en: 'Food and grocery products from a diaspora community, sold locally with city delivery.' },
      { fr: 'Cadeaux de Noël faits main : bougies, bijoux, coffrets.', en: 'Handmade Christmas gifts: candles, jewellery, gift sets.' },
      { fr: 'Plantes, pots et accessoires de jardinage pour le printemps et l’été.', en: 'Plants, pots and gardening accessories for spring and summer.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Danemark ?', en: 'Can I take online payments with Zuri in Denmark?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri au Danemark (ni carte, ni MobilePay). Tu peux encaisser à la remise si tu livres toi-même ou si ton transporteur encaisse pour toi. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Denmark yet (neither cards nor MobilePay). You can collect payment on hand-over if you deliver yourself or if your carrier collects for you. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'Tes prix s’affichent en couronnes danoises (DKK). Zuri gère cette devise quand tu crées ta boutique pour le Danemark.',
          en: 'Your prices show in Danish kroner (DKK). Zuri supports this currency when you create your store for Denmark.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant au Danemark ?', en: 'Is cash on delivery common in Denmark?' },
        a: {
          fr: 'Non, il est rare : les Danois paient surtout avec MobilePay, la carte ou Apple Pay. Zuri convient surtout aux vendeurs qui livrent eux-mêmes, qui vendent via les réseaux sociaux et confirment par message, ou qui proposent la remise en main propre.',
          en: 'No, it is rare: Danes mostly pay with MobilePay, cards or Apple Pay. Zuri is best suited to sellers who deliver themselves, sell through social media and confirm by message, or offer hand delivery.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en danois ?', en: 'Can I write my store in Danish?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
      {
        q: { fr: 'Combien coûte Zuri ?', en: 'How much does Zuri cost?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, sans commission sur tes ventes.',
          en: 'Zuri is free during the launch period, with no commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'The Paypers : MobilePay prend le nom de Vipps dans les pays nordiques, 4,8 millions d’utilisateurs au Danemark (octobre 2026)', url: 'https://thepaypers.com/payments/news/mobilepay-to-be-rebranded-as-vipps-across-the-nordics' },
      { label: 'Ecommerce News : les consommateurs nordiques utilisent surtout des moyens de paiement locaux, d’après PostNord (mai 2026)', url: 'https://ecommercenews.eu/nordic-consumers-mostly-use-local-payment-methods/' },
      { label: 'PostNord : tendances du e-commerce nordique, E-commerce in the Nordics 2026', url: 'https://www.postnord.com/insights/nordics/nordics-spring-2026/nordic-e-commerce-behavior-trends-2026/' },
      { label: 'Checkout.com : maîtriser les paiements dans les pays nordiques (novembre 2025)', url: 'https://www.checkout.com/blog/how-to-master-payments-in-the-nordics' },
      { label: 'PostNord Danemark : fin de la distribution des lettres fin 2025', url: 'https://www.postnord.dk/en/postnord-will-deliver-its-final-letter-at-the-end-of-2025' },
    ],
  },
  {
    slug: 'suede',
    iso: 'SE',
    name: { fr: 'Suède', en: 'Sweden' },
    inName: 'en Suède',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'SEK', label: { fr: 'couronne suédoise', en: 'Swedish krona' } },
    cities: ['Stockholm', 'Göteborg', 'Malmö', 'Uppsala', 'Linköping', 'Örebro'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Suède : boutique rapide | Zuri',
      en: 'Sell online in Sweden: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Suède : boutique rapide sur téléphone, prix en couronnes suédoises, commandes confirmées par message, zones de livraison à Stockholm et Göteborg.',
      en: 'Sell online in Sweden: fast mobile store, prices in Swedish kronor, orders confirmed by message, delivery zones in Stockholm and Gothenburg.',
    },
    h1: {
      fr: 'Vendre en ligne en Suède avec une boutique rapide',
      en: 'Sell online in Sweden with a fast store',
    },
    intro: {
      fr: 'En Suède, on paie en ligne par facture, avec Swish ou par carte, et le paiement à la livraison reste rare. Zuri a du sens si tu livres toi-même à Stockholm, Göteborg ou dans ta ville, si tu vends via Instagram, TikTok ou WhatsApp et confirmes chaque commande par message, ou si tu proposes la remise en main propre. Tes prix s’affichent en couronnes suédoises. Le paiement en ligne n’est pas encore proposé par Zuri en Suède.',
      en: 'In Sweden, people pay online by invoice, with Swish or by card, and cash on delivery is rare. Zuri makes sense if you deliver yourself in Stockholm, Gothenburg or your own city, sell through Instagram, TikTok or WhatsApp and confirm each order by message, or offer hand delivery. Your prices show in Swedish kronor. Online payment is not offered by Zuri in Sweden yet.',
    },
    market: [
      {
        fr: 'La Suède a une particularité : le paiement par facture y est le moyen de paiement en ligne le plus utilisé, en grande partie grâce à Klarna, et c’est le seul pays nordique où la facture figure dans le trio de tête, selon PostNord (printemps 2025). Swish, l’application de paiement mobile, reste le moyen préféré et gagne encore en popularité. Checkout.com (novembre 2025) l’estime utilisée par près de 9 millions de personnes.',
        en: 'Sweden has one special feature: invoice is the most used online payment method, largely thanks to Klarna, and it is the only Nordic country where invoice ranks in the top three, according to PostNord (spring 2025). Swish, the mobile payment app, is still the preferred method and keeps growing. Checkout.com (November 2025) estimates it is used by nearly 9 million people.',
      },
      {
        fr: 'Le paiement à la livraison est donc rare. PostNord propose toutefois un service de postförskott (contre remboursement) en option pour ses clients professionnels : selon ses conditions de 2023, le montant est encaissé à la remise et versé sur le compte bancaire indiqué par l’expéditeur. Vérifie les conditions et les produits concernés avec PostNord avant de l’annoncer.',
        en: 'Cash on delivery is therefore rare. PostNord does offer a postförskott (cash on delivery) option for business customers: according to its 2023 terms, the amount is collected on hand-over and paid into the bank account given by the sender. Check the terms and the products it applies to with PostNord before you advertise it.',
      },
      {
        fr: 'Les Suédois retirent souvent leurs colis en point de retrait (ombud) ou en casier : à l’échelle nordique, le point de retrait est le mode de livraison le plus courant, avec 33 % en 2026 selon PostNord. À côté de PostNord, des acteurs comme Instabox et Budbee livrent en casier ou à domicile, surtout dans les grandes villes.',
        en: 'Swedes often collect parcels at a pickup point (ombud) or a locker: across the Nordics, the pickup point is the most common delivery method, at 33% in 2026 according to PostNord. Next to PostNord, players such as Instabox and Budbee deliver to lockers or homes, mostly in big cities.',
      },
      {
        fr: 'Instagram, TikTok, Facebook et Messenger servent à découvrir des produits et à échanger avec les marques. Les temps forts : le Black Friday et le Singles Day (11 novembre), Noël et la Sainte-Lucie en décembre, les soldes d’après Noël, puis la Midsommar en juin. Beaucoup de Suédois parlent anglais, mais une page en suédois inspire plus confiance.',
        en: 'Instagram, TikTok, Facebook and Messenger are used to discover products and talk to brands. Key periods: Black Friday and Singles Day (11 November), Christmas and Lucia in December, the after Christmas sales, then Midsummer in June. Many Swedes speak English, but a page in Swedish builds more trust.',
      },
    ],
    tips: [
      {
        fr: 'Dans Zuri, crée une zone pour ta ville avec ta propre livraison (en voiture ou à vélo), une zone pour les communes voisines, puis une zone « reste de la Suède » avec un délai plus long. Offre la livraison au-dessus d’un montant pour pousser le panier.',
        en: 'In Zuri, create a zone for your city with your own delivery (by car or bike), one for neighbouring towns, then a “rest of Sweden” zone with a longer delay. Offer free delivery above a set amount to grow the basket.',
      },
      {
        fr: 'Renomme les champs du formulaire en suédois et ajoute « code de porte » (portkod) et « étage » : dans les immeubles, c’est souvent ce qui manque pour livrer du premier coup.',
        en: 'Rename the form fields in Swedish and add “door code” (portkod) and “floor”: in apartment buildings, that is often what is missing to deliver first time.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp, Messenger ou téléphone. Tes closers les passent en confirmée ou injoignable dans Zuri, et tu conviens avec le client du moment de la remise.',
        en: 'Confirm each order by WhatsApp, Messenger or phone. Your closers mark them confirmed or unreachable in Zuri, and you agree with the buyer on the hand-over time.',
      },
      {
        fr: 'Dis clairement que le paiement en ligne n’est pas encore proposé par Zuri en Suède. Si tu demandes un virement ou un paiement Swish, c’est sur ton propre compte, en dehors de Zuri : écris-le sur ta page.',
        en: 'Say clearly that online payment is not offered by Zuri in Sweden yet. If you ask for a transfer or a Swish payment, it goes to your own account, outside Zuri: say so on your page.',
      },
      {
        fr: 'Pour le Black Friday et le Singles Day, prépare un pack de 2 ou 3 pièces, un compte à rebours et une popup de sortie de page avec un code promo appliqué automatiquement.',
        en: 'For Black Friday and Singles Day, prepare a 2 or 3 piece bundle, a countdown timer and an exit popup with a promo code applied automatically.',
      },
      {
        fr: 'Connecte ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et exporte tes commandes confirmées en CSV pour préparer tes envois chez ton transporteur.',
        en: 'Connect your Facebook pixel with the Conversions API and your TikTok pixel, and export your confirmed orders to CSV to prepare shipments with your carrier.',
      },
    ],
    productIdeas: [
      { fr: 'Mode et accessoires de petites marques, souvent découverts sur Instagram et TikTok.', en: 'Fashion and accessories from small brands, often discovered on Instagram and TikTok.' },
      { fr: 'Produits de bien-être et soins de la peau, présentés en vidéo.', en: 'Wellness and skin care products, shown on video.' },
      { fr: 'Épicerie et produits d’une diaspora, vendus localement avec livraison en ville.', en: 'Grocery and diaspora products, sold locally with city delivery.' },
      { fr: 'Décoration de Noël et bougies pour l’hiver.', en: 'Christmas decorations and candles for winter.' },
      { fr: 'Vêtements chauds et accessoires d’hiver.', en: 'Warm clothing and winter accessories.' },
      { fr: 'Articles pour la Midsommar et l’été : pique-nique, extérieur, jardin.', en: 'Items for Midsummer and summer: picnic, outdoor, garden.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Suède ?', en: 'Can I take online payments with Zuri in Sweden?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Suède (ni carte, ni Swish, ni facture). Tu peux encaisser à la remise si tu livres toi-même, ou passer par un transporteur qui propose le contre remboursement. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Sweden yet (no cards, Swish or invoice). You can collect payment on hand-over if you deliver yourself, or use a carrier that offers cash on delivery. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'Tes prix s’affichent en couronnes suédoises (SEK). Zuri gère cette devise pour les boutiques en Suède.',
          en: 'Your prices show in Swedish kronor (SEK). Zuri supports this currency for stores in Sweden.',
        },
      },
      {
        q: { fr: 'Le contre remboursement existe-t-il encore en Suède ?', en: 'Does cash on delivery still exist in Sweden?' },
        a: {
          fr: 'Oui, PostNord propose un service de postförskott pour ses clients professionnels, mais il reste peu utilisé : les Suédois paient surtout par facture, avec Swish ou par carte. Vérifie les conditions avec PostNord.',
          en: 'Yes, PostNord offers a postförskott service for business customers, but it is little used: Swedes mostly pay by invoice, with Swish or by card. Check the terms with PostNord.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en suédois ?', en: 'Can I write my store in Swedish?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en Suède ?', en: 'Who is Zuri a good fit for in Sweden?' },
        a: {
          fr: 'Pour le vendeur qui livre lui-même dans sa ville, les petites marques qui vendent via Instagram, TikTok ou WhatsApp et confirment chaque commande par message, et les commerces de communauté. Si tes clients attendent un paiement par carte ou Swish en ligne, sache que Zuri ne le propose pas encore en Suède.',
          en: 'For sellers who deliver themselves in their city, small brands selling through Instagram, TikTok or WhatsApp who confirm each order by message, and community shops. If your buyers expect to pay online by card or Swish, note that Zuri does not offer it in Sweden yet.',
        },
      },
    ],
    sources: [
      { label: 'PostNord : moyens de paiement en Suède, E-commerce in the Nordics printemps 2025', url: 'https://www.postnord.com/insights/sweden/spring-2025/payment-methods-sweden-spring-2025/' },
      { label: 'PostNord : conditions du service 1:a-klassbrev avec option postförskott (2023)', url: 'https://www.avropa.se/contentassets/0446244ab2f941a5b9ddf5fd9f44de8c/sarskilda-villkor-1a-klassbrev-inrikes-maj-2023.pdf' },
      { label: 'PostNord : tendances du e-commerce nordique, E-commerce in the Nordics 2026', url: 'https://www.postnord.com/insights/nordics/nordics-spring-2026/nordic-e-commerce-behavior-trends-2026/' },
      { label: 'Checkout.com : maîtriser les paiements dans les pays nordiques (novembre 2025)', url: 'https://www.checkout.com/blog/how-to-master-payments-in-the-nordics' },
    ],
  },
  {
    slug: 'norvege',
    iso: 'NO',
    name: { fr: 'Norvège', en: 'Norway' },
    inName: 'en Norvège',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'NOK', label: { fr: 'couronne norvégienne', en: 'Norwegian krone' } },
    cities: ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Kristiansand', 'Tromsø'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Norvège : boutique rapide | Zuri',
      en: 'Sell online in Norway: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Norvège : boutique rapide sur téléphone, prix en couronnes norvégiennes, commandes confirmées par message, zones de livraison à Oslo et Bergen.',
      en: 'Sell online in Norway: fast mobile store, prices in Norwegian kroner, orders confirmed by message, delivery zones in Oslo and Bergen.',
    },
    h1: {
      fr: 'Vendre en ligne en Norvège avec une boutique rapide',
      en: 'Sell online in Norway with a fast store',
    },
    intro: {
      fr: 'En Norvège, Vipps et la carte dominent le paiement en ligne, et le paiement à la livraison est rare. Zuri a du sens si tu livres toi-même à Oslo, Bergen ou dans ta région, si tu vends via Instagram, TikTok ou WhatsApp et confirmes chaque commande par message, ou si tu proposes la remise en main propre. Tes prix s’affichent en couronnes norvégiennes. Le paiement en ligne n’est pas encore proposé par Zuri en Norvège.',
      en: 'In Norway, Vipps and cards lead online payment, and cash on delivery is rare. Zuri makes sense if you deliver yourself in Oslo, Bergen or your region, sell through Instagram, TikTok or WhatsApp and confirm each order by message, or offer hand delivery. Your prices show in Norwegian kroner. Online payment is not offered by Zuri in Norway yet.',
    },
    market: [
      {
        fr: 'Vipps, soutenu par les banques norvégiennes, est le portefeuille de référence pour la plupart des Norvégiens, en magasin comme en ligne, et l’usage de la carte reste élevé, selon Checkout.com (novembre 2025). Les plus jeunes utilisent aussi des solutions de paiement fractionné comme Klarna ou Walley.',
        en: 'Vipps, backed by Norwegian banks, is the go-to wallet for most Norwegians, both in store and online, and card use remains high, according to Checkout.com (November 2025). Younger buyers also use split payment options such as Klarna or Walley.',
      },
      {
        fr: 'Le paiement à la livraison est rare. Posten propose toutefois la Norgespakke avec paiement à la réception (oppkrav), que l’on retrouve parmi les envois que l’expéditeur peut encore modifier. Si tu veux l’utiliser, vérifie le prix et les conditions avec Posten Bring.',
        en: 'Cash on delivery is rare. Posten does offer Norgespakke with cash on delivery (oppkrav), listed among the shipments a sender can still change. If you want to use it, check the price and terms with Posten Bring.',
      },
      {
        fr: 'Posten Bring livre dans tout le pays, avec des points de retrait et des casiers à colis, et d’autres réseaux comme Helthjem livrent aussi. À l’échelle nordique, le point de retrait est le mode de livraison le plus courant, avec 33 % en 2026 selon PostNord. Le pays est long et montagneux : le nord et les zones isolées demandent plus de temps.',
        en: 'Posten Bring delivers nationwide, with pickup points and parcel lockers, and other networks such as Helthjem also deliver. Across the Nordics, the pickup point is the most common delivery method, at 33% in 2026 according to PostNord. The country is long and mountainous: the north and remote areas take longer.',
      },
      {
        fr: 'Instagram, Facebook, Messenger et TikTok servent à découvrir des marques. Les temps forts : le Black Friday, Noël, les soldes de janvier et le 17 mai (fête nationale), avec ses tenues et ses accessoires. Les Norvégiens parlent très souvent anglais, mais une boutique en norvégien rassure davantage.',
        en: 'Instagram, Facebook, Messenger and TikTok are used to discover brands. Key periods: Black Friday, Christmas, the January sales and 17 May (national day), with its outfits and accessories. Norwegians very often speak English, but a store in Norwegian is more reassuring.',
      },
    ],
    tips: [
      {
        fr: 'Crée dans Zuri une zone pour ta ville (livraison par toi-même en voiture), une pour les communes autour, puis une zone « reste de la Norvège » et une zone « nord » avec des délais plus longs.',
        en: 'In Zuri, create a zone for your city (your own delivery by car), one for the surrounding towns, then a “rest of Norway” zone and a “north” zone with longer delays.',
      },
      {
        fr: 'Renomme les libellés du formulaire en norvégien et demande l’étage et le nom sur la sonnette : c’est utile dans les immeubles des grandes villes.',
        en: 'Rename the form labels in Norwegian and ask for the floor and the name on the doorbell: it helps in big city apartment buildings.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp, Messenger ou téléphone. Tes closers la passent en confirmée ou injoignable dans Zuri et fixent avec le client la remise et le paiement.',
        en: 'Confirm each order by WhatsApp, Messenger or phone. Your closers mark it confirmed or unreachable in Zuri and agree with the buyer on hand-over and payment.',
      },
      {
        fr: 'Écris sur ta page que le paiement en ligne n’est pas encore proposé par Zuri en Norvège. Si tu demandes un virement ou un paiement Vipps, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'State on your page that online payment is not offered by Zuri in Norway yet. If you ask for a transfer or a Vipps payment, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Les prix sont élevés en Norvège : les packs de 2 ou 3 pièces et la livraison offerte au-dessus d’un montant aident à décider. Ajoute un compte à rebours pour le Black Friday et Noël.',
        en: 'Prices are high in Norway: 2 or 3 piece bundles and free delivery above a set amount help buyers decide. Add a countdown timer for Black Friday and Christmas.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et relance les paniers abandonnés avec un code promo contre numéro WhatsApp.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and follow up on abandoned carts with a promo code in exchange for a WhatsApp number.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et équipement pour le plein air et l’hiver.', en: 'Outdoor and winter clothing and gear.' },
      { fr: 'Accessoires et tenues pour le 17 mai et les fêtes.', en: 'Accessories and outfits for 17 May and celebrations.' },
      { fr: 'Cosmétiques et soins de la peau adaptés au froid.', en: 'Cosmetics and skin care suited to cold weather.' },
      { fr: 'Épicerie et produits d’une diaspora, vendus localement.', en: 'Grocery and diaspora products, sold locally.' },
      { fr: 'Décoration intérieure et bougies pour les longues soirées d’hiver.', en: 'Home decor and candles for long winter evenings.' },
      { fr: 'Cadeaux de Noël et coffrets faits main.', en: 'Christmas gifts and handmade gift sets.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Norvège ?', en: 'Can I take online payments with Zuri in Norway?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Norvège (ni carte, ni Vipps). Tu peux encaisser à la remise si tu livres toi-même, ou utiliser la Norgespakke avec oppkrav de Posten. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Norway yet (neither cards nor Vipps). You can collect payment on hand-over if you deliver yourself, or use Posten’s Norgespakke with oppkrav. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'Tes prix s’affichent en couronnes norvégiennes (NOK). Zuri gère cette devise pour les boutiques en Norvège.',
          en: 'Your prices show in Norwegian kroner (NOK). Zuri supports this currency for stores in Norway.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il en Norvège ?', en: 'Does cash on delivery exist in Norway?' },
        a: {
          fr: 'Oui, Posten propose la Norgespakke avec oppkrav, mais l’usage reste rare : la plupart des Norvégiens paient avec Vipps ou par carte. Vérifie le prix et les conditions avec Posten Bring.',
          en: 'Yes, Posten offers Norgespakke with oppkrav, but it is rarely used: most Norwegians pay with Vipps or by card. Check the price and terms with Posten Bring.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en norvégien ?', en: 'Can I write my store in Norwegian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Posten : demande d’arrêt ou de modification d’envoi, Norgespakke avec paiement à la réception', url: 'https://www.posten.no/en/sending/domestic/stop-request' },
      { label: 'Checkout.com : maîtriser les paiements dans les pays nordiques (novembre 2025)', url: 'https://www.checkout.com/blog/how-to-master-payments-in-the-nordics' },
      { label: 'PostNord : tendances du e-commerce nordique, E-commerce in the Nordics 2026', url: 'https://www.postnord.com/insights/nordics/nordics-spring-2026/nordic-e-commerce-behavior-trends-2026/' },
      { label: 'Ecommerce News : les consommateurs nordiques utilisent surtout des moyens de paiement locaux, d’après PostNord (mai 2026)', url: 'https://ecommercenews.eu/nordic-consumers-mostly-use-local-payment-methods/' },
    ],
  },
  {
    slug: 'finlande',
    iso: 'FI',
    name: { fr: 'Finlande', en: 'Finland' },
    inName: 'en Finlande',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Helsinki', 'Espoo', 'Tampere', 'Vantaa', 'Oulu', 'Turku'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Finlande : boutique rapide | Zuri',
      en: 'Sell online in Finland: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Finlande : boutique rapide sur téléphone, prix en euros, commandes confirmées par message, zones de livraison à Helsinki et dans le Grand Helsinki.',
      en: 'Sell online in Finland: fast mobile store, prices in euros, orders confirmed by message, delivery zones in Helsinki and the wider capital area.',
    },
    h1: {
      fr: 'Vendre en ligne en Finlande avec une boutique rapide',
      en: 'Sell online in Finland with a fast store',
    },
    intro: {
      fr: 'En Finlande, on paie surtout en ligne directement depuis sa banque ou avec MobilePay, et le paiement à la livraison est rare, même si Posti propose un colis contre remboursement. Zuri a du sens si tu livres toi-même dans ta ville, si tu vends via Instagram, TikTok ou WhatsApp et confirmes chaque commande par message, ou si tu proposes la remise en main propre. Tes prix s’affichent en euros. Le paiement en ligne n’est pas encore proposé par Zuri en Finlande.',
      en: 'In Finland, people mostly pay online straight from their bank or with MobilePay, and cash on delivery is rare, even though Posti offers a cash on delivery parcel. Zuri makes sense if you deliver yourself in your city, sell through Instagram, TikTok or WhatsApp and confirm each order by message, or offer hand delivery. Your prices show in euros. Online payment is not offered by Zuri in Finland yet.',
    },
    market: [
      {
        fr: 'Les Finlandais préfèrent payer en ligne directement depuis leur compte bancaire, reflet d’une culture du paiement très bancaire, et MobilePay fait partie des moyens les plus utilisés, selon Checkout.com (novembre 2025). MobilePay compte 3 millions d’utilisateurs en Finlande et doit prendre le nom de Vipps à partir de janvier 2027, selon The Paypers (octobre 2026).',
        en: 'Finns prefer to pay online straight from their bank account, reflecting a strongly bank based payment culture, and MobilePay is among the most used methods, according to Checkout.com (November 2025). MobilePay has 3 million users in Finland and is due to take the Vipps name from January 2027, according to The Paypers (October 2026).',
      },
      {
        fr: 'Le paiement à la livraison est rare, mais il existe chez Posti : le colis contre remboursement (postiennakko) est une option à 9,90 € en plus de l’envoi, jusqu’à 2 000 €. Le client paie au bureau Posti ou, pour un casier, via un lien reçu par SMS avant d’obtenir le code d’ouverture, et l’argent arrive sur ton compte finlandais sous 4 jours ouvrés, selon Posti.',
        en: 'Cash on delivery is rare, but Posti offers it: the cash on delivery parcel (postiennakko) is a 9.90 € add-on to the shipment, up to 2,000 €. The buyer pays at a Posti outlet or, for a locker, through a link sent by SMS before getting the opening code, and the money reaches your Finnish account within 4 business days, according to Posti.',
      },
      {
        fr: 'Les casiers à colis Posti sont très présents, et d’autres réseaux comme Matkahuolto livrent aussi en points de retrait. À l’échelle nordique, le point de retrait est le mode de livraison le plus courant, avec 33 % en 2026 selon PostNord. Le nord du pays, la Laponie, demande plus de délai.',
        en: 'Posti parcel lockers are widespread, and other networks such as Matkahuolto also deliver to pickup points. Across the Nordics, the pickup point is the most common delivery method, at 33% in 2026 according to PostNord. The north of the country, Lapland, takes longer.',
      },
      {
        fr: 'Instagram, TikTok, Facebook et Messenger servent à découvrir des produits. Les temps forts : le Black Friday, Noël, les soldes de janvier et la Saint-Jean (juhannus) en juin. Le finnois et le suédois sont les deux langues officielles : écris ta boutique en finnois, l’anglais en complément.',
        en: 'Instagram, TikTok, Facebook and Messenger are used to discover products. Key periods: Black Friday, Christmas, the January sales and Midsummer (juhannus) in June. Finnish and Swedish are the two official languages: write your store in Finnish, with English as an extra.',
      },
    ],
    tips: [
      {
        fr: 'Crée dans Zuri une zone « Grand Helsinki » (Helsinki, Espoo, Vantaa) ou ta ville avec ta propre livraison, puis une zone « reste de la Finlande » et une zone « Laponie » avec des délais plus longs.',
        en: 'In Zuri, create a “Greater Helsinki” zone (Helsinki, Espoo, Vantaa) or your city with your own delivery, then a “rest of Finland” zone and a “Lapland” zone with longer delays.',
      },
      {
        fr: 'Si tu utilises le colis contre remboursement de Posti, intègre son coût dans ton frais de livraison par zone, et confirme la commande avant l’envoi pour éviter un colis non retiré.',
        en: 'If you use Posti’s cash on delivery parcel, include its cost in your delivery fee per zone, and confirm the order before shipping to avoid an uncollected parcel.',
      },
      {
        fr: 'Renomme les libellés du formulaire en finnois. Tes closers confirment chaque commande par WhatsApp, Messenger ou téléphone et la passent en confirmée ou injoignable dans Zuri.',
        en: 'Rename the form labels in Finnish. Your closers confirm each order by WhatsApp, Messenger or phone and mark it confirmed or unreachable in Zuri.',
      },
      {
        fr: 'Écris clairement que le paiement en ligne n’est pas encore proposé par Zuri en Finlande. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'State clearly that online payment is not offered by Zuri in Finland yet. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Prépare le Black Friday et Noël avec des packs, un compte à rebours et une popup de ventes récentes pour rassurer les nouveaux clients.',
        en: 'Get ready for Black Friday and Christmas with bundles, a countdown timer and a recent sales popup to reassure new buyers.',
      },
      {
        fr: 'Exporte tes commandes confirmées en CSV pour préparer tes envois, et installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok.',
        en: 'Export your confirmed orders to CSV to prepare your shipments, and set up your Facebook pixel with the Conversions API and your TikTok pixel.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements chauds, accessoires d’hiver et articles pour le sauna.', en: 'Warm clothing, winter accessories and sauna items.' },
      { fr: 'Cosmétiques et soins de la peau adaptés au froid.', en: 'Cosmetics and skin care suited to cold weather.' },
      { fr: 'Épicerie et produits d’une diaspora, vendus localement.', en: 'Grocery and diaspora products, sold locally.' },
      { fr: 'Décoration intérieure, bougies et luminaires pour l’hiver.', en: 'Home decor, candles and lights for winter.' },
      { fr: 'Cadeaux de Noël faits main et coffrets.', en: 'Handmade Christmas gifts and gift sets.' },
      { fr: 'Articles pour l’été et le chalet (mökki) : extérieur, pique-nique.', en: 'Summer and cottage (mökki) items: outdoor, picnic.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Finlande ?', en: 'Can I take online payments with Zuri in Finland?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Finlande (ni carte, ni banque en ligne, ni MobilePay). Tu peux encaisser à la remise si tu livres toi-même, ou utiliser le colis contre remboursement de Posti. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Finland yet (no cards, online banking or MobilePay). You can collect payment on hand-over if you deliver yourself, or use Posti’s cash on delivery parcel. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'Tes prix s’affichent en euros (EUR). Zuri gère l’euro pour les boutiques en Finlande.',
          en: 'Your prices show in euros (EUR). Zuri supports the euro for stores in Finland.',
        },
      },
      {
        q: { fr: 'Comment marche le contre remboursement chez Posti ?', en: 'How does cash on delivery work with Posti?' },
        a: {
          fr: 'Tu ajoutes l’option à l’envoi (9,90 € de plus selon Posti) et tu indiques ton IBAN finlandais. Le client paie avant de récupérer le colis, au bureau ou par SMS pour un casier, et l’argent t’est versé sous 4 jours ouvrés.',
          en: 'You add the option to the shipment (9.90 € extra according to Posti) and give your Finnish IBAN. The buyer pays before collecting the parcel, at the outlet or by SMS for a locker, and the money is paid to you within 4 business days.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en finnois ?', en: 'Can I write my store in Finnish?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Posti : colis contre remboursement, prix et conditions', url: 'https://posti.fi/en/sending/parcels/cash-on-delivery-parcel' },
      { label: 'Checkout.com : maîtriser les paiements dans les pays nordiques (novembre 2025)', url: 'https://www.checkout.com/blog/how-to-master-payments-in-the-nordics' },
      { label: 'The Paypers : MobilePay prend le nom de Vipps, 3 millions d’utilisateurs en Finlande (octobre 2026)', url: 'https://thepaypers.com/payments/news/mobilepay-to-be-rebranded-as-vipps-across-the-nordics' },
      { label: 'PostNord : tendances du e-commerce nordique, E-commerce in the Nordics 2026', url: 'https://www.postnord.com/insights/nordics/nordics-spring-2026/nordic-e-commerce-behavior-trends-2026/' },
    ],
  },
  {
    slug: 'islande',
    iso: 'IS',
    name: { fr: 'Islande', en: 'Iceland' },
    inName: 'en Islande',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'ISK', label: { fr: 'couronne islandaise', en: 'Icelandic króna' } },
    cities: ['Reykjavik', 'Kópavogur', 'Hafnarfjörður', 'Akureyri', 'Reykjanesbær'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Islande : boutique rapide | Zuri',
      en: 'Sell online in Iceland: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Islande : boutique rapide sur téléphone, prix en couronnes islandaises, commandes confirmées par message, zones de livraison à Reykjavik.',
      en: 'Sell online in Iceland: fast mobile store, prices in Icelandic krónur, orders confirmed by message, delivery zones in Reykjavik.',
    },
    h1: {
      fr: 'Vendre en ligne en Islande avec une boutique rapide',
      en: 'Sell online in Iceland with a fast store',
    },
    intro: {
      fr: 'En Islande, presque tout se paie par carte et le paiement à la livraison est rare. Zuri a du sens si tu livres toi-même dans la région de Reykjavik, si tu vends via Instagram, TikTok ou WhatsApp et confirmes chaque commande par message, ou si tu proposes la remise en main propre. Tes prix s’affichent en couronnes islandaises. Le paiement en ligne n’est pas encore proposé par Zuri en Islande.',
      en: 'In Iceland, almost everything is paid by card and cash on delivery is rare. Zuri makes sense if you deliver yourself in the Reykjavik area, sell through Instagram, TikTok or WhatsApp and confirm each order by message, or offer hand delivery. Your prices show in Icelandic krónur. Online payment is not offered by Zuri in Iceland yet.',
    },
    market: [
      {
        fr: 'L’Islande est presque sans espèces. Dans une enquête Rapyd menée en 2022, 78 % des Islandais avaient utilisé une carte de crédit pour un achat en ligne récent, 46 % en faisaient leur premier choix, et moins de 1 % choisissaient les espèces en priorité. Des applications locales comme Aur ou Netgíró complètent la carte.',
        en: 'Iceland is almost cashless. In a Rapyd survey carried out in 2022, 78% of Icelanders had used a credit card for a recent online purchase, 46% made it their first choice, and less than 1% picked cash first. Local apps such as Aur or Netgíró complement cards.',
      },
      {
        fr: 'Le paiement à la livraison n’est donc pas une habitude. Si tu veux faire payer à la réception par un transporteur, renseigne-toi auprès de Pósturinn ou de ton prestataire sur un service contre remboursement (póstkrafa) ; sinon, livre toi-même ou propose le retrait.',
        en: 'Cash on delivery is therefore not a habit. If you want a carrier to collect payment on delivery, ask Pósturinn or your provider about a cash on delivery service (póstkrafa); otherwise, deliver yourself or offer pickup.',
      },
      {
        fr: 'Pósturinn, la poste nationale, a lancé son réseau de casiers Póstbox dans les grandes villes et dans des stations-service. Dropp livre à domicile et en points de retrait, qui portent environ 90 % de ses colis, et a ouvert ses premiers casiers en 2026, selon Bloq.it (septembre 2026). Hors de la région de Reykjavik, les distances et la météo d’hiver rallongent les délais.',
        en: 'Pósturinn, the national post, launched its Póstbox locker network in the main towns and at petrol stations. Dropp delivers to homes and pickup points, which carry about 90% of its parcels, and opened its first lockers in 2026, according to Bloq.it (September 2026). Outside the Reykjavik area, distances and winter weather make delays longer.',
      },
      {
        fr: 'Instagram, Facebook, Messenger et TikTok servent à découvrir des produits. Les temps forts : le Black Friday, Noël et ses treize nuits de cadeaux, puis l’été. La couronne islandaise n’a pas de centimes : affiche des prix ronds. L’islandais rassure, et l’anglais est très bien compris.',
        en: 'Instagram, Facebook, Messenger and TikTok are used to discover products. Key periods: Black Friday, Christmas with its thirteen nights of small gifts, then summer. The Icelandic króna has no cents: show round prices. Icelandic is reassuring, and English is very widely understood.',
      },
    ],
    tips: [
      {
        fr: 'Crée dans Zuri une zone « région de Reykjavik » (Reykjavik, Kópavogur, Hafnarfjörður, Garðabær) avec ta propre livraison, puis une zone « reste de l’Islande » avec un délai plus long.',
        en: 'In Zuri, create a “Reykjavik area” zone (Reykjavik, Kópavogur, Hafnarfjörður, Garðabær) with your own delivery, then a “rest of Iceland” zone with a longer delay.',
      },
      {
        fr: 'Fixe des prix ronds en couronnes, sans décimales, et offre la livraison au-dessus d’un montant pour faire monter le panier.',
        en: 'Set round prices in krónur, without decimals, and offer free delivery above a set amount to grow the basket.',
      },
      {
        fr: 'Renomme les libellés du formulaire en islandais. Tes closers confirment chaque commande par WhatsApp, Messenger ou téléphone et la passent en confirmée ou injoignable dans Zuri.',
        en: 'Rename the form labels in Icelandic. Your closers confirm each order by WhatsApp, Messenger or phone and mark it confirmed or unreachable in Zuri.',
      },
      {
        fr: 'Dis sur ta page que le paiement en ligne n’est pas encore proposé par Zuri en Islande. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'State on your page that online payment is not offered by Zuri in Iceland yet. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Sur un petit marché, la relance des paniers abandonnés et la popup de visiteur de retour comptent : chaque client gagné parle de toi autour de lui.',
        en: 'In a small market, abandoned cart follow-ups and the returning visitor popup matter: every buyer you win talks about you to others.',
      },
      {
        fr: 'Prépare Noël tôt avec des packs et un compte à rebours, et installe tes pixels Facebook et TikTok pour suivre tes pubs.',
        en: 'Prepare Christmas early with bundles and a countdown timer, and set up your Facebook and TikTok pixels to track your ads.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements chauds et accessoires contre le vent et la pluie.', en: 'Warm clothing and accessories for wind and rain.' },
      { fr: 'Cosmétiques et soins de la peau adaptés au froid.', en: 'Cosmetics and skin care suited to cold weather.' },
      { fr: 'Épicerie et produits d’une diaspora, vendus localement à Reykjavik.', en: 'Grocery and diaspora products, sold locally in Reykjavik.' },
      { fr: 'Petits cadeaux pour les fêtes de fin d’année et coffrets.', en: 'Small gifts for the end of year holidays and gift sets.' },
      { fr: 'Décoration intérieure et luminaires pour les longues nuits d’hiver.', en: 'Home decor and lights for long winter nights.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Islande ?', en: 'Can I take online payments with Zuri in Iceland?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Islande. Tu peux encaisser à la remise si tu livres toi-même. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Iceland yet. You can collect payment on hand-over if you deliver yourself. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'Tes prix s’affichent en couronnes islandaises (ISK), sans centimes. Zuri gère cette devise pour les boutiques en Islande.',
          en: 'Your prices show in Icelandic krónur (ISK), without cents. Zuri supports this currency for stores in Iceland.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant en Islande ?', en: 'Is cash on delivery common in Iceland?' },
        a: {
          fr: 'Non : les Islandais paient presque tout par carte. Zuri convient surtout aux vendeurs qui livrent eux-mêmes dans la région de Reykjavik, qui vendent via les réseaux sociaux et confirment par message, ou qui proposent le retrait.',
          en: 'No: Icelanders pay for almost everything by card. Zuri is best suited to sellers who deliver themselves in the Reykjavik area, sell through social media and confirm by message, or offer pickup.',
        },
      },
      {
        q: { fr: 'Comment livrer hors de Reykjavik ?', en: 'How do I deliver outside Reykjavik?' },
        a: {
          fr: 'Passe par Pósturinn ou Dropp, avec livraison à domicile, en point de retrait ou en casier, et crée une zone « reste de l’Islande » avec un délai plus long dans Zuri.',
          en: 'Use Pósturinn or Dropp, with home delivery, pickup points or lockers, and create a “rest of Iceland” zone with a longer delay in Zuri.',
        },
      },
    ],
    sources: [
      { label: 'Rapyd : tendances du e-commerce et du paiement en Islande, enquête 2022 (mise à jour mars 2024)', url: 'https://www.rapyd.net/blog/the-top-ecommerce-and-payment-trends-iceland/' },
      { label: 'Bloq.it : Dropp étend son réseau de casiers en Islande (septembre 2026)', url: 'https://bloq.it/newsroom/bloq-it-powers-dropps-smart-locker-expansion' },
      { label: 'Post and Parcel : Pósturinn lance son réseau national de casiers Póstbox (janvier 2015)', url: 'https://postandparcel.info/63854/news/iceland-post-launches-national-network-of-parcel-lockers' },
      { label: 'Dropp : livraison à domicile et en points de retrait', url: 'https://dropp.is/en' },
    ],
  },
]

export const DELIVERY_W3_EUROPE_NORD: Record<string, L10n> = {
  danemark: {
    fr: 'Au Danemark, PostNord se concentre sur les colis depuis l’arrêt des lettres fin 2025, et GLS ou DAO livrent aussi, souvent en point de retrait. Le paiement à la livraison est rare : livre toi-même ou demande à ton transporteur s’il propose l’efterkrav.',
    en: 'In Denmark, PostNord has focused on parcels since letters stopped at the end of 2025, and GLS or DAO also deliver, often to pickup points. Cash on delivery is rare: deliver yourself or ask your carrier whether it offers efterkrav.',
  },
  suede: {
    fr: 'En Suède, PostNord livre en point de retrait (ombud), en casier et à domicile, et Instabox ou Budbee livrent surtout dans les grandes villes. PostNord propose un postförskott pour ses clients professionnels, mais le paiement à la livraison reste rare.',
    en: 'In Sweden, PostNord delivers to pickup points (ombud), lockers and homes, and Instabox or Budbee deliver mostly in big cities. PostNord offers postförskott for business customers, but cash on delivery remains rare.',
  },
  norvege: {
    fr: 'En Norvège, Posten Bring livre partout, en point de retrait, en casier ou à domicile, et propose la Norgespakke avec oppkrav, peu utilisée. Le nord et les zones isolées demandent plus de délai.',
    en: 'In Norway, Posten Bring delivers nationwide, to pickup points, lockers or homes, and offers Norgespakke with oppkrav, which is little used. The north and remote areas take longer.',
  },
  finlande: {
    fr: 'En Finlande, Posti livre en bureau, en casier et à domicile, et propose un colis contre remboursement que le client paie avant le retrait, au bureau ou par SMS. La Laponie demande plus de délai.',
    en: 'In Finland, Posti delivers to outlets, lockers and homes, and offers a cash on delivery parcel that the buyer pays before pickup, at the outlet or by SMS. Lapland takes longer.',
  },
  islande: {
    fr: 'En Islande, Pósturinn (casiers Póstbox) et Dropp (points de retrait, casiers, domicile) livrent les colis ; hors de la région de Reykjavik, les délais sont plus longs. Le paiement à la livraison est rare : la livraison par le vendeur reste le plus simple.',
    en: 'In Iceland, Pósturinn (Póstbox lockers) and Dropp (pickup points, lockers, home) deliver parcels; outside the Reykjavik area, delays are longer. Cash on delivery is rare: seller delivery remains the simplest option.',
  },
}

export const CITIES_W3_EUROPE_NORD: CityData[] = [
  { slug: 'copenhagen', name: 'Copenhague', nameEn: 'Copenhagen', country: 'danemark', big: true, areas: ['Indre By', 'Østerbro', 'Nørrebro', 'Vesterbro', 'Amager', 'Valby', 'Frederiksberg', 'Hellerup', 'Brønshøj', 'Ørestad'], note: { fr: 'Capitale du Danemark, Copenhague et son agglomération concentrent une grande partie des acheteurs et des marques du pays.', en: 'Denmark’s capital, Copenhagen and its metro area gather a large share of the country’s shoppers and brands.' }, tip: { fr: 'Le vélo est roi à Copenhague : une livraison à vélo ou en vélo cargo marche bien dans le centre. Sépare la ville et Frederiksberg des communes du nord comme Hellerup dans tes zones, et demande l’étage et le nom sur la sonnette.', en: 'Bikes rule in Copenhagen: delivery by bike or cargo bike works well in the centre. Split the city and Frederiksberg from northern suburbs such as Hellerup in your zones, and ask for the floor and the name on the doorbell.' } },
  { slug: 'aarhus', name: 'Aarhus', country: 'danemark', areas: ['Midtbyen', 'Frederiksbjerg', 'Trøjborg', 'Vesterbro', 'Aarhus N', 'Risskov', 'Viby', 'Brabrand', 'Åbyhøj', 'Højbjerg'], note: { fr: 'Deuxième ville du Danemark et grande ville étudiante du Jutland, Aarhus a une population jeune et connectée.', en: 'Denmark’s second city and a major student city in Jutland, Aarhus has a young, connected population.' }, tip: { fr: 'Fais une zone pour le centre (Midtbyen, Frederiksbjerg, Trøjborg) et une pour les quartiers extérieurs comme Viby, Brabrand ou Risskov, où une livraison en voiture est plus pratique.', en: 'Make one zone for the centre (Midtbyen, Frederiksbjerg, Trøjborg) and one for outer districts such as Viby, Brabrand or Risskov, where car delivery is more practical.' } },
  { slug: 'stockholm', name: 'Stockholm', country: 'suede', big: true, areas: ['Norrmalm', 'Östermalm', 'Södermalm', 'Kungsholmen', 'Vasastan', 'Hammarby sjöstad', 'Bromma', 'Solna', 'Sundbyberg', 'Nacka'], note: { fr: 'Capitale de la Suède, Stockholm est le premier marché du pays et le siège de nombreuses entreprises du e-commerce et de la mode.', en: 'Sweden’s capital, Stockholm is the country’s largest market and home to many e-commerce and fashion companies.' }, tip: { fr: 'La ville est bâtie sur des îles reliées par des ponts : sépare le centre (Norrmalm, Östermalm, Södermalm, Kungsholmen) et les communes voisines comme Solna ou Nacka dans tes zones, et demande toujours le portkod.', en: 'The city is built on islands linked by bridges: split the centre (Norrmalm, Östermalm, Södermalm, Kungsholmen) from nearby towns such as Solna or Nacka in your zones, and always ask for the door code.' } },
  { slug: 'gothenburg', name: 'Göteborg', nameEn: 'Gothenburg', country: 'suede', areas: ['Inom Vallgraven', 'Vasastaden', 'Linnéstaden', 'Majorna', 'Haga', 'Hisingen', 'Örgryte', 'Johanneberg', 'Frölunda', 'Mölndal'], note: { fr: 'Deuxième ville de Suède et grand port de la côte ouest, Göteborg est un centre industriel et étudiant important.', en: 'Sweden’s second city and the main west coast port, Gothenburg is a major industrial and student centre.' }, tip: { fr: 'Hisingen est de l’autre côté du fleuve Göta älv et Mölndal est une commune à part : prévois-leur une zone distincte du centre.', en: 'Hisingen is across the Göta älv river and Mölndal is a separate town: give them a zone distinct from the centre.' } },
  { slug: 'oslo', name: 'Oslo', country: 'norvege', big: true, areas: ['Sentrum', 'Grünerløkka', 'Frogner', 'Majorstuen', 'Gamle Oslo', 'Sagene', 'St. Hanshaugen', 'Nordre Aker', 'Grorud', 'Bærum'], note: { fr: 'Capitale de la Norvège, Oslo concentre une grande partie de l’activité économique et des acheteurs en ligne du pays.', en: 'Norway’s capital, Oslo concentrates a large share of the country’s economic activity and online shoppers.' }, tip: { fr: 'Sépare le centre (Sentrum, Grünerløkka, Frogner) des quartiers de l’est comme Grorud et de la commune voisine de Bærum dans tes zones, et prévois plus de temps quand il neige.', en: 'Split the centre (Sentrum, Grünerløkka, Frogner) from eastern districts such as Grorud and the neighbouring town of Bærum in your zones, and allow more time when it snows.' } },
  { slug: 'bergen', name: 'Bergen', country: 'norvege', areas: ['Sentrum', 'Bryggen', 'Nordnes', 'Sandviken', 'Møhlenpris', 'Årstad', 'Fana', 'Laksevåg', 'Åsane', 'Fyllingsdalen'], note: { fr: 'Deuxième ville de Norvège et porte des fjords, Bergen est une ville portuaire, universitaire et touristique.', en: 'Norway’s second city and the gateway to the fjords, Bergen is a port, university and tourist city.' }, tip: { fr: 'Bergen est entourée de montagnes et très pluvieuse : protège bien tes colis et fais une zone à part pour les quartiers éloignés comme Åsane, Fana ou Laksevåg.', en: 'Bergen is surrounded by mountains and very rainy: protect your parcels well and make a separate zone for outer districts such as Åsane, Fana or Laksevåg.' } },
  { slug: 'helsinki', name: 'Helsinki', country: 'finlande', big: true, areas: ['Kamppi', 'Kallio', 'Punavuori', 'Töölö', 'Kruununhaka', 'Pasila', 'Vuosaari', 'Itäkeskus', 'Espoo', 'Vantaa'], note: { fr: 'Capitale de la Finlande, Helsinki forme avec Espoo et Vantaa la plus grande agglomération du pays.', en: 'Finland’s capital, Helsinki forms the country’s largest metro area together with Espoo and Vantaa.' }, tip: { fr: 'Crée une zone pour le centre (Kamppi, Kallio, Punavuori, Töölö), une pour l’est (Vuosaari, Itäkeskus) et une pour Espoo et Vantaa. En hiver, prévois des délais un peu plus longs.', en: 'Create a zone for the centre (Kamppi, Kallio, Punavuori, Töölö), one for the east (Vuosaari, Itäkeskus) and one for Espoo and Vantaa. In winter, allow slightly longer delays.' } },
  { slug: 'reykjavik', name: 'Reykjavik', country: 'islande', big: true, areas: ['Miðborg', 'Vesturbær', 'Hlíðar', 'Laugardalur', 'Háaleiti', 'Breiðholt', 'Árbær', 'Grafarvogur', 'Kópavogur', 'Hafnarfjörður'], note: { fr: 'Capitale de l’Islande, Reykjavik et les communes voisines réunissent une grande partie de la population et des acheteurs du pays.', en: 'Iceland’s capital, Reykjavik and its neighbouring towns gather a large part of the country’s population and shoppers.' }, tip: { fr: 'Livre toi-même dans la région de la capitale en regroupant le centre et Vesturbær, l’est (Breiðholt, Árbær, Grafarvogur) et les communes du sud (Kópavogur, Hafnarfjörður). Surveille la météo en hiver.', en: 'Deliver yourself in the capital area by grouping the centre and Vesturbær, the east (Breiðholt, Árbær, Grafarvogur) and the southern towns (Kópavogur, Hafnarfjörður). Watch the weather in winter.' } },
]
