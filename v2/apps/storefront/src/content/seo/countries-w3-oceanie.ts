/**
 * Pages pays « vague 3 », Océanie : Australie, Nouvelle-Zélande.
 * Marchés où le paiement à la livraison est rare (carte, portefeuilles numériques, paiement fractionné et virement instantané dominent).
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés (sources),
 * formulations prudentes. Paiement : prix en devise locale (gérée par Zuri) ; paiement en ligne pas encore proposé dans ces pays ;
 * paiement à la livraison seulement si le vendeur livre lui-même, remet en main propre ou passe par un livreur qui encaisse.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_OCEANIE: CountryPage[] = [
  {
    slug: 'australie',
    iso: 'AU',
    name: { fr: 'Australie', en: 'Australia' },
    inName: 'en Australie',
    region: 'oceanie',
    primaryLang: 'en',
    currency: { code: 'AUD', label: { fr: 'dollar australien', en: 'Australian dollar' } },
    cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adélaïde', 'Canberra'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Australie : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Australia: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Australie : boutique rapide en dollars australiens, commandes confirmées par message, livraison locale par zones et retrait chez toi.',
      en: 'Sell online in Australia: fast store in Australian dollars, orders confirmed by message, local delivery zones and pickup from you.',
    },
    h1: {
      fr: 'Vendre en ligne en Australie avec une boutique rapide et des commandes confirmées',
      en: 'Sell online in Australia with a fast store and confirmed orders',
    },
    intro: {
      fr: 'En Australie, on paie en ligne par carte, avec un portefeuille sur téléphone, en paiement fractionné comme Afterpay ou par virement PayID. Le paiement à la livraison y est rare. Zuri a du sens si tu vends sur Instagram, TikTok ou WhatsApp, si tu livres toi-même dans ta ville ou si tes clients passent récupérer leur commande : ta page se charge vite sur téléphone, tes prix s’affichent en dollars australiens et chaque commande arrive dans ton tableau de bord pour être confirmée.',
      en: 'In Australia, people pay online by card, with a phone wallet, with buy now pay later services such as Afterpay or by PayID transfer. Cash on delivery is rare. Zuri makes sense if you sell on Instagram, TikTok or WhatsApp, deliver yourself in your city or let customers collect their order: your page loads fast on phones, your prices show in Australian dollars and every order lands in your dashboard to be confirmed.',
    },
    market: [
      {
        fr: 'Les Australiens paient surtout par carte. Selon l’enquête 2025 de la Reserve Bank of Australia (bulletin de mai 2026), les paiements en ligne représentent environ 20 % des paiements des consommateurs, l’espèce s’est stabilisée autour de 15 % de l’ensemble des paiements, et environ la moitié des personnes interrogées ont utilisé PayID dans l’année. Le paiement à la livraison n’apparaît pas parmi les habitudes courantes : il faut le savoir avant de te lancer.',
        en: 'Australians mostly pay by card. According to the Reserve Bank of Australia’s 2025 survey (May 2026 bulletin), online payments make up about 20% of consumer payments, cash has settled at around 15% of all payments, and about half of respondents used PayID during the year. Cash on delivery is not among common habits: keep that in mind before you start.',
      },
      {
        fr: 'Le marché en ligne est grand. D’après le rapport e-commerce 2026 d’Australia Post, environ 9,8 millions de foyers ont acheté en ligne en 2025, pour un total record de 82,6 milliards de dollars australiens, et les places de marché, la mode et la maison arrivent en tête. Le panier moyen recule, mais les achats sont plus fréquents.',
        en: 'The online market is large. According to Australia Post’s 2026 eCommerce Report, about 9.8 million households shopped online in 2025, for a record total of 82.6 billion Australian dollars, with marketplaces, fashion and home leading. The average basket is shrinking, but people buy more often.',
      },
      {
        fr: 'Pour livrer, Australia Post couvre tout le pays et propose des casiers Parcel Lockers gratuits et accessibles 24 h sur 24 ; le colis doit être déposé chez Australia Post pour y arriver. Sendle, plateforme d’envoi pensée pour les petites entreprises, propose de venir chercher le colis chez toi ou de le déposer dans un point de son réseau. Les distances sont énormes : un envoi entre la côte est et Perth, ou vers une zone rurale, prend plus de temps qu’une livraison en ville.',
        en: 'For delivery, Australia Post covers the whole country and offers free Parcel Lockers open 24/7; the parcel must be lodged with Australia Post to get there. Sendle, a shipping platform built for small businesses, can pick parcels up from your place or take them at a drop off point in its network. Distances are huge: a parcel between the east coast and Perth, or to a rural area, takes longer than a city delivery.',
      },
      {
        fr: 'Instagram, Facebook et TikTok servent beaucoup à découvrir des petites marques, et les clients posent souvent leurs questions en message avant d’acheter. Les temps forts : le Black Friday et le Cyber Monday, Noël en plein été, le Boxing Day, les soldes de fin d’année fiscale en juin et la fête des Mères en mai.',
        en: 'Instagram, Facebook and TikTok are widely used to discover small brands, and customers often ask questions by message before buying. Key periods: Black Friday and Cyber Monday, Christmas in the middle of summer, Boxing Day, end of financial year sales in June and Mother’s Day in May.',
      },
    ],
    tips: [
      {
        fr: 'Sois franc sur le paiement : avec Zuri en Australie, tes prix s’affichent en dollars australiens, et le paiement en ligne n’est pas encore proposé par Zuri en Australie. Si tes clients veulent payer par carte au moment de commander, Zuri n’est pas le bon outil pour eux aujourd’hui. Si un client règle par virement, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be upfront about payment: with Zuri in Australia, your prices show in Australian dollars, and online payment is not offered by Zuri in Australia yet. If your customers want to pay by card when ordering, Zuri is not the right tool for them today. If a customer pays by bank transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Zuri marche bien si tu livres toi-même en voiture dans ta ville, si tu fais de la remise en main propre ou si le client passe chercher sa commande. Crée tes zones de livraison (par exemple ton quartier, le reste de la ville, la banlieue éloignée) avec un prix et un délai pour chacune, et une zone « retrait » gratuite.',
        en: 'Zuri works well if you deliver yourself by car in your city, hand orders over in person or let customers collect. Set up your delivery zones (for example your suburb, the rest of the city, the outer suburbs) with a price and a delay for each, plus a free “pickup” zone.',
      },
      {
        fr: 'Tu vends via Instagram ou TikTok ? Mets le lien de ta boutique Zuri en bio : le client commande en 30 secondes sur son téléphone, puis tu confirmes par WhatsApp ou par message l’heure de livraison ou de retrait. Tes closers passent chaque commande en confirmée ou injoignable.',
        en: 'Selling through Instagram or TikTok? Put your Zuri store link in your bio: customers order in 30 seconds on their phone, then you confirm the delivery or pickup time by WhatsApp or message. Your closers mark each order confirmed or unreachable.',
      },
      {
        fr: 'Renomme les libellés du formulaire en anglais simple et ajoute un champ « suburb et code postal » : les adresses australiennes s’organisent par suburb, et ce détail facilite tes tournées.',
        en: 'Rename your form labels in plain English and add a “suburb and postcode” field: Australian addresses are organised by suburb, and that detail makes your rounds easier.',
      },
      {
        fr: 'Si tu expédies plus loin, exporte tes commandes confirmées en CSV pour préparer tes envois avec Australia Post ou Sendle, et propose au client de se faire livrer dans un casier Parcel Locker s’il est souvent absent.',
        en: 'If you ship further, export your confirmed orders to CSV to prepare shipments with Australia Post or Sendle, and suggest a Parcel Locker to customers who are often away.',
      },
      {
        fr: 'Prépare tes packs, ton compte à rebours et tes codes promo pour le Black Friday, Noël et les soldes de juin. Un pack de 2 ou 3 pièces aide à amortir tes frais de livraison.',
        en: 'Prepare your bundles, countdown timer and promo codes for Black Friday, Christmas and the June sales. A 2 or 3 piece bundle helps cover your delivery costs.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et cible ta ville si tu livres toi-même : inutile de payer des pubs vues à l’autre bout du pays.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and target your city if you deliver yourself: no point paying for ads seen across the country.',
      },
    ],
    productIdeas: [
      { fr: 'Produits faits main et petites séries locales (bougies, savons, bijoux), souvent vendus via Instagram.', en: 'Handmade goods and small local batches (candles, soaps, jewellery), often sold through Instagram.' },
      { fr: 'Plats, pâtisseries et produits d’épicerie d’une communauté, livrés ou retirés le jour même, en respectant les règles d’hygiène locales.', en: 'Community dishes, cakes and grocery items, delivered or collected the same day, following local food safety rules.' },
      { fr: 'Mode et accessoires de petites marques, souvent découverts sur TikTok.', en: 'Fashion and accessories from small brands, often discovered on TikTok.' },
      { fr: 'Produits de beauté et soins capillaires pour des besoins précis, souvent demandés en message.', en: 'Beauty and hair care products for specific needs, often requested by message.' },
      { fr: 'Plantes, fleurs et cadeaux pour la fête des Mères et Noël, livrés localement.', en: 'Plants, flowers and gifts for Mother’s Day and Christmas, delivered locally.' },
      { fr: 'Articles d’été et de plein air, adaptés à un Noël en pleine saison chaude.', en: 'Summer and outdoor items, suited to a Christmas in the hot season.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Australie ?', en: 'Can I take online payments with Zuri in Australia?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Australie. Avec Zuri, ton client paie à la réception quand tu livres toi-même, lors d’une remise en main propre ou au retrait. Si tu demandes un acompte ou un virement PayID, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Australia yet. With Zuri, customers pay on receipt when you deliver yourself, hand the order over in person or at pickup. If you ask for a deposit or a PayID transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars australiens (AUD). Zuri gère cette devise : tes prix, tes frais de livraison et tes packs s’affichent en AUD.',
          en: 'In Australian dollars (AUD). Zuri supports this currency: your prices, delivery fees and bundles show in AUD.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant en Australie ?', en: 'Is cash on delivery common in Australia?' },
        a: {
          fr: 'Non, il est rare : la carte, les portefeuilles sur téléphone, le paiement fractionné et PayID dominent. Il reste possible quand tu livres toi-même ou que le client paie au retrait, mais ne compte pas sur un transporteur grand public pour encaisser à ta place sans l’avoir vérifié avec lui.',
          en: 'No, it is rare: cards, phone wallets, buy now pay later and PayID lead. It is still possible when you deliver yourself or the customer pays at pickup, but do not count on a mainstream carrier to collect for you without checking with them first.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en Australie ?', en: 'Who is Zuri a good fit for in Australia?' },
        a: {
          fr: 'Pour le vendeur qui livre dans sa ville, qui vend surtout via Instagram, TikTok, Facebook ou WhatsApp, qui confirme chaque commande par message, ou qui propose le retrait chez lui. Pour une boutique qui doit encaisser la carte en ligne partout en Australie, Zuri n’est pas adapté aujourd’hui.',
          en: 'For sellers who deliver in their city, sell mostly through Instagram, TikTok, Facebook or WhatsApp, confirm each order by message, or offer pickup. For a store that must take card payments online across Australia, Zuri is not a fit today.',
        },
      },
      {
        q: { fr: 'Puis-je expédier dans toute l’Australie ?', en: 'Can I ship across Australia?' },
        a: {
          fr: 'Oui, avec Australia Post, Sendle ou un autre transporteur, mais le client devra te payer hors de Zuri avant l’envoi, sur ton propre compte. Crée une zone « reste de l’Australie » avec un délai honnête : les distances rallongent les délais vers l’ouest et les zones rurales.',
          en: 'Yes, with Australia Post, Sendle or another carrier, but the customer will have to pay you outside Zuri before shipping, into your own account. Create a “rest of Australia” zone with an honest delay: distances add time towards the west and rural areas.',
        },
      },
    ],
    sources: [
      { label: 'Reserve Bank of Australia : comportements de paiement des consommateurs, enquête 2025 (bulletin de mai 2026)', url: 'https://rba.gov.au/publications/bulletin/2026/may/consumer-payment-behaviour-in-australia.html' },
      { label: 'IPC : rapport e-commerce 2026 d’Australia Post, 82,6 milliards de dollars dépensés en ligne en 2025 (mars 2026)', url: 'https://www.ipc.be/news-portal/e-commerce/2026/03/18/16/03/aussies-add-82-6-billion-to-cart' },
      { label: 'Australia Post : casiers Parcel Lockers gratuits et accessibles 24 h sur 24', url: 'https://auspost.com.au/parcellockers' },
      { label: 'Sendle : fonctionnement de l’envoi de colis pour les petites entreprises en Australie', url: 'https://try.sendle.com/en-au/how-sendle-works' },
    ],
  },
  {
    slug: 'nouvelle-zelande',
    iso: 'NZ',
    name: { fr: 'Nouvelle-Zélande', en: 'New Zealand' },
    inName: 'en Nouvelle-Zélande',
    region: 'oceanie',
    primaryLang: 'en',
    currency: { code: 'NZD', label: { fr: 'dollar néo-zélandais', en: 'New Zealand dollar' } },
    cities: ['Auckland', 'Wellington', 'Christchurch', 'Hamilton', 'Tauranga', 'Dunedin'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Nouvelle-Zélande : boutique rapide | Zuri',
      en: 'Sell online in New Zealand: fast store, WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Nouvelle-Zélande : boutique rapide en dollars néo-zélandais, commandes confirmées par message, livraison par zones et retrait chez toi.',
      en: 'Sell online in New Zealand: fast store in New Zealand dollars, orders confirmed by message, delivery zones and pickup from you.',
    },
    h1: {
      fr: 'Vendre en ligne en Nouvelle-Zélande, de ta ville à tes clients',
      en: 'Sell online in New Zealand, from your town to your customers',
    },
    intro: {
      fr: 'En Nouvelle-Zélande, les achats en ligne se paient surtout par carte, portefeuille sur téléphone ou paiement fractionné, et le paiement à la livraison est rare. Mais une habitude locale compte : sur Trade Me, beaucoup d’échanges se règlent en espèces au retrait. Zuri te donne une boutique rapide sur téléphone, tes prix en dollars néo-zélandais et un suivi de chaque commande, pour livrer toi-même ou faire venir le client.',
      en: 'In New Zealand, online purchases are mostly paid by card, phone wallet or buy now pay later, and cash on delivery is rare. But one local habit matters: on Trade Me, many trades are settled in cash at pickup. Zuri gives you a store that loads fast on phones, prices in New Zealand dollars and tracking for every order, so you can deliver yourself or have customers collect.',
    },
    market: [
      {
        fr: 'D’après le Global Payments Report repris par eCommerceNews en juillet 2026, les portefeuilles numériques pèsent 29 % de la valeur des achats en ligne en Nouvelle-Zélande en 2025, les cartes 46 % au total, le paiement fractionné 13 % et le virement de compte à compte 11 %. Le paiement à la livraison n’apparaît pas dans ces chiffres : il reste marginal.',
        en: 'According to the Global Payments Report, quoted by eCommerceNews in July 2026, digital wallets made up 29% of online spending value in New Zealand in 2025, cards 46% in total, buy now pay later 13% and account to account transfers 11%. Cash on delivery does not appear in these figures: it remains marginal.',
      },
      {
        fr: 'Le commerce en ligne progresse. Selon le rapport de NZ Post publié en juillet 2026, près d’un dollar sur quatre des dépenses de détail se fait désormais en ligne, et les transactions en ligne ont augmenté d’environ 6 % en 2025. Le même rapport souligne que les acheteurs cherchent des signes de sérieux avant de payer : avis d’autres clients, présence sur les réseaux sociaux, livraison claire.',
        en: 'Online shopping is growing. According to NZ Post’s report published in July 2026, almost one in four dollars of retail spending now happens online, and online transactions grew about 6% in 2025. The same report notes that shoppers look for signs of trust before paying: other customers’ reviews, a social media presence, clear delivery.',
      },
      {
        fr: 'Trade Me est la grande place de marché du pays. Depuis le 3 novembre 2025, ses vendeurs professionnels n’ont plus que trois options de paiement : Ping, Afterpay et les espèces, le virement bancaire ayant été retiré. Les espèces servent surtout au retrait en personne, où l’acheteur voit l’article avant de payer.',
        en: 'Trade Me is the country’s main marketplace. Since 3 November 2025, its in trade sellers only have three payment options: Ping, Afterpay and cash, with bank transfer removed. Cash is mostly used for pickup in person, where buyers see the item before paying.',
      },
      {
        fr: 'NZ Post livre partout avec des options comme la signature à la livraison, la livraison le samedi (sauf adresses rurales) et une option pour les adresses rurales (RD). Ses offres d’envoi pour les entreprises ne présentent pas de service de paiement à la livraison. Les clients peuvent aussi faire livrer leur colis dans un point Collect my parcel, chez des commerces partenaires. Les temps forts : le Black Friday, Noël en été, le Boxing Day et la fête des Mères en mai.',
        en: 'NZ Post delivers nationwide with options such as signature on delivery, Saturday delivery (except rural addresses) and a rural delivery (RD) option. Its business shipping offers do not include a cash on delivery service. Customers can also have parcels sent to a Collect my parcel point at partner stores. Key periods: Black Friday, Christmas in summer, Boxing Day and Mother’s Day in May.',
      },
    ],
    tips: [
      {
        fr: 'Sois clair sur le paiement : avec Zuri en Nouvelle-Zélande, tes prix s’affichent en dollars néo-zélandais, et le paiement en ligne n’est pas encore proposé par Zuri en Nouvelle-Zélande. Ton client paie à la réception, au retrait ou, s’il préfère le virement, sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: with Zuri in New Zealand, your prices show in New Zealand dollars, and online payment is not offered by Zuri in New Zealand yet. Customers pay on receipt, at pickup or, if they prefer a bank transfer, into your own account, outside Zuri.',
      },
      {
        fr: 'Inspire-toi de l’habitude Trade Me du retrait payé en espèces : crée dans Zuri une zone « retrait » gratuite avec ton adresse ou ton point de rendez-vous, et une zone de livraison payante pour ta ville.',
        en: 'Build on the Trade Me habit of cash at pickup: create a free “pickup” zone in Zuri with your address or meeting point, and a paid delivery zone for your city.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp, SMS ou appel avant de prendre la route. Tes closers passent la commande en confirmée ou injoignable, et tu ne te déplaces que pour des clients joignables.',
        en: 'Confirm each order by WhatsApp, text or call before you drive out. Your closers mark orders confirmed or unreachable, and you only travel for customers you can reach.',
      },
      {
        fr: 'Les acheteurs néo-zélandais cherchent des preuves de sérieux : active la popup de ventes récentes, montre ton stock limité quand c’est vrai, et ajoute ton lien Instagram ou Facebook sur ta page.',
        en: 'New Zealand shoppers look for signs of trust: turn on the recent sales popup, show limited stock when it is true, and add your Instagram or Facebook link to your page.',
      },
      {
        fr: 'Renomme les libellés du formulaire en anglais et ajoute un champ « suburb, ville et numéro RD si rural » : cela évite les erreurs d’adresse hors des centres.',
        en: 'Rename your form labels in English and add a “suburb, town and RD number if rural” field: it avoids address mistakes outside town centres.',
      },
      {
        fr: 'Utilise la relance des paniers abandonnés et la popup de formulaire abandonné avec un code promo : le code est vérifié et appliqué automatiquement au formulaire.',
        en: 'Use abandoned cart reminders and the abandoned form popup with a promo code: the code is checked and applied to the form automatically.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et limite tes pubs à la région où tu livres.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and limit your ads to the region you deliver to.',
      },
    ],
    productIdeas: [
      { fr: 'Produits faits main et créations locales, souvent mis en avant sur Instagram.', en: 'Handmade goods and local creations, often promoted on Instagram.' },
      { fr: 'Plats, pâtisseries et épicerie d’une communauté, livrés ou retirés le jour même, dans le respect des règles d’hygiène.', en: 'Community dishes, cakes and groceries, delivered or collected the same day, following food safety rules.' },
      { fr: 'Plantes, fleurs et coffrets cadeaux livrés dans ta ville pour la fête des Mères et Noël.', en: 'Plants, flowers and gift boxes delivered in your city for Mother’s Day and Christmas.' },
      { fr: 'Vêtements et accessoires de petites marques, souvent découverts sur TikTok.', en: 'Clothes and accessories from small brands, often discovered on TikTok.' },
      { fr: 'Produits de beauté et soins capillaires spécialisés, souvent demandés en message.', en: 'Specialised beauty and hair care products, often requested by message.' },
      { fr: 'Articles d’occasion de qualité ou reconditionnés, vendus avec retrait en personne.', en: 'Quality second hand or refurbished items, sold with pickup in person.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Nouvelle-Zélande ?', en: 'Can I take online payments with Zuri in New Zealand?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Nouvelle-Zélande. Ton client paie à la réception quand tu livres toi-même, ou au retrait. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in New Zealand yet. Customers pay on receipt when you deliver yourself, or at pickup. If you ask for a deposit or a bank transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars néo-zélandais (NZD). Zuri gère cette devise pour tes prix, tes frais de livraison et tes packs.',
          en: 'In New Zealand dollars (NZD). Zuri supports this currency for your prices, delivery fees and bundles.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il en Nouvelle-Zélande ?', en: 'Does cash on delivery exist in New Zealand?' },
        a: {
          fr: 'Il est rare : la carte, les portefeuilles et le paiement fractionné dominent, et les offres d’envoi de NZ Post pour les entreprises ne présentent pas de paiement à la livraison. En revanche, payer en espèces au retrait est une habitude connue, notamment sur Trade Me. Avec Zuri, c’est possible quand tu livres toi-même ou que le client vient chercher sa commande.',
          en: 'It is rare: cards, wallets and buy now pay later lead, and NZ Post’s business shipping offers do not include cash on delivery. Paying cash at pickup, however, is a familiar habit, especially on Trade Me. With Zuri, it works when you deliver yourself or the customer collects the order.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en Nouvelle-Zélande ?', en: 'Who is Zuri a good fit for in New Zealand?' },
        a: {
          fr: 'Pour le vendeur qui livre dans sa ville, qui propose le retrait, qui vend via Instagram, TikTok, Facebook ou WhatsApp et confirme chaque commande par message. Pour une boutique qui doit encaisser la carte en ligne dans tout le pays, Zuri n’est pas adapté aujourd’hui.',
          en: 'For sellers who deliver in their city, offer pickup, sell through Instagram, TikTok, Facebook or WhatsApp and confirm each order by message. For a store that must take card payments online nationwide, Zuri is not a fit today.',
        },
      },
    ],
    sources: [
      { label: 'eCommerceNews : les portefeuilles numériques en tête des paiements en ligne en Nouvelle-Zélande, d’après le Global Payments Report (juillet 2026)', url: 'https://ecommercenews.asia/story/digital-wallets-top-online-payments-in-new-zealand' },
      { label: 'NZ Post : près d’un dollar sur quatre des dépenses de détail se fait en ligne (communiqué du 11 juillet 2026)', url: 'https://www.nzpost.co.nz/about-us/media-centre/media-release/retail-spend-online-fuelled-by-strong-domestic-spending' },
      { label: 'Trade Me : changements des options de paiement pour les vendeurs professionnels (octobre 2025)', url: 'https://www.trademe.co.nz/c/community/news/changes-to-payment-options-for-professional-sellers' },
      { label: 'NZ Post : options d’envoi en Nouvelle-Zélande pour les entreprises', url: 'https://www.nzpost.co.nz/business/shipping-in-nz' },
      { label: 'NZ Post : points de retrait Collect my parcel', url: 'https://www.nzpost.co.nz/personal/receiving/delivery-options/collect-my-parcel' },
    ],
  },
]

export const DELIVERY_W3_OCEANIE: Record<string, L10n> = {
  australie: {
    fr: 'En Australie, Australia Post livre dans tout le pays avec des casiers Parcel Lockers gratuits, et Sendle vient chercher les colis des petites entreprises ; le paiement à la livraison y est rare, donc il passe surtout par ta propre livraison ou le retrait. Les envois vers l’ouest et les zones rurales demandent plus de délai.',
    en: 'In Australia, Australia Post delivers nationwide with free Parcel Lockers, and Sendle picks up parcels for small businesses; cash on delivery is rare, so it mostly works through your own delivery or pickup. Parcels to the west and rural areas take longer.',
  },
  'nouvelle-zelande': {
    fr: 'En Nouvelle-Zélande, NZ Post livre partout, avec une option pour les adresses rurales et des points Collect my parcel, mais sans service de paiement à la livraison dans ses offres pour entreprises ; le paiement à la réception passe par ta propre livraison ou le retrait.',
    en: 'In New Zealand, NZ Post delivers nationwide, with a rural delivery option and Collect my parcel points, but no cash on delivery service in its business offers; payment on receipt works through your own delivery or pickup.',
  },
}

export const CITIES_W3_OCEANIE: CityData[] = [
  { slug: 'sydney', name: 'Sydney', country: 'australie', big: true, areas: ['CBD', 'Parramatta', 'Bondi', 'Surry Hills', 'Newtown', 'Chatswood', 'Blacktown', 'Liverpool', 'Bankstown', 'Manly'], note: { fr: 'Première ville d’Australie et grand centre financier du pays, Sydney réunit un très large bassin d’acheteurs en ligne.', en: 'Australia’s largest city and main financial centre, Sydney gathers a very large pool of online shoppers.' }, tip: { fr: 'L’agglomération est immense : sépare le centre et l’est (CBD, Surry Hills, Bondi), le nord (Chatswood, Manly) et l’ouest (Parramatta, Blacktown, Liverpool) en zones, avec un prix et un délai propres.', en: 'The metro area is huge: split the centre and east (CBD, Surry Hills, Bondi), the north (Chatswood, Manly) and the west (Parramatta, Blacktown, Liverpool) into zones, each with its own price and delay.' } },
  { slug: 'melbourne', name: 'Melbourne', country: 'australie', areas: ['CBD', 'Fitzroy', 'St Kilda', 'Richmond', 'Brunswick', 'Footscray', 'Box Hill', 'Dandenong', 'Frankston', 'Werribee'], note: { fr: 'Deuxième ville d’Australie et capitale du Victoria, Melbourne a une scène créative et culinaire très active, pratique pour les petites marques.', en: 'Australia’s second city and the capital of Victoria, Melbourne has a lively creative and food scene, handy for small brands.' }, tip: { fr: 'Fais une zone pour les quartiers proches du centre (Fitzroy, Richmond, Brunswick, St Kilda) et une autre, plus chère, pour la grande banlieue (Dandenong, Frankston, Werribee).', en: 'Make one zone for inner suburbs (Fitzroy, Richmond, Brunswick, St Kilda) and a pricier one for outer suburbs (Dandenong, Frankston, Werribee).' } },
  { slug: 'brisbane', name: 'Brisbane', country: 'australie', areas: ['CBD', 'Fortitude Valley', 'South Brisbane', 'West End', 'Paddington', 'Chermside', 'Carindale', 'Indooroopilly', 'Logan', 'Ipswich'], note: { fr: 'Capitale du Queensland, Brisbane est une métropole en croissance au climat chaud, où la vie en extérieur dure presque toute l’année.', en: 'The capital of Queensland, Brisbane is a growing metro area with a warm climate, where outdoor life lasts most of the year.' }, tip: { fr: 'La rivière serpente dans la ville : organise tes tournées par rive, et crée une zone à part pour Logan et Ipswich, plus éloignées.', en: 'The river winds through the city: plan rounds by river bank, and create a separate zone for Logan and Ipswich, which are further out.' } },
  { slug: 'auckland', name: 'Auckland', country: 'nouvelle-zelande', big: true, areas: ['CBD', 'Ponsonby', 'Parnell', 'Newmarket', 'Mount Eden', 'North Shore', 'Henderson', 'Manukau', 'Papakura', 'Howick'], note: { fr: 'Première ville et capitale économique de la Nouvelle-Zélande, Auckland concentre une grande part des acheteurs et des entreprises du pays.', en: 'New Zealand’s largest city and economic capital, Auckland is home to a large share of the country’s shoppers and businesses.' }, tip: { fr: 'Les ponts et les axes rapides structurent la ville : fais des zones séparées pour le centre et l’isthme, North Shore, l’ouest (Henderson) et le sud (Manukau, Papakura).', en: 'Bridges and motorways shape the city: make separate zones for the centre and isthmus, the North Shore, the west (Henderson) and the south (Manukau, Papakura).' } },
  { slug: 'wellington', name: 'Wellington', country: 'nouvelle-zelande', big: true, areas: ['Te Aro', 'Thorndon', 'Kelburn', 'Newtown', 'Miramar', 'Karori', 'Johnsonville', 'Lower Hutt', 'Upper Hutt', 'Porirua'], note: { fr: 'Capitale de la Nouvelle-Zélande, Wellington est une ville compacte où travaillent beaucoup de fonctionnaires et d’entreprises de services.', en: 'New Zealand’s capital, Wellington is a compact city with many public servants and service businesses.' }, tip: { fr: 'Le centre se livre facilement, même à pied ou à vélo ; crée une zone à part pour la vallée de la Hutt et Porirua, accessibles par la route côtière.', en: 'The centre is easy to cover, even on foot or by bike; create a separate zone for the Hutt Valley and Porirua, reached by the coastal roads.' } },
]
