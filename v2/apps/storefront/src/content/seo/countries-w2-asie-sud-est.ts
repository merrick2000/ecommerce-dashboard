/**
 * Pages pays « vague 2 », Asie du Sud-Est : Philippines, Indonésie, Malaisie, Vietnam, Thaïlande.
 * Grands marchés du paiement à la livraison hors d’Afrique. Mêmes règles que countries.ts :
 * aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison ; paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W2_ASIE_SUD_EST: CountryPage[] = [
  {
    slug: 'philippines',
    iso: 'PH',
    name: { fr: 'Philippines', en: 'Philippines' },
    inName: 'aux Philippines',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'PHP', label: { fr: 'peso philippin', en: 'Philippine peso' } },
    cities: ['Manille', 'Quezon City', 'Cebu', 'Davao', 'Cagayan de Oro', 'Iloilo'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne aux Philippines : paiement à la livraison | Zuri',
      en: 'Sell online in the Philippines with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne aux Philippines : boutique gratuite en pesos, paiement à la livraison, closers et zones de livraison à Manille et Cebu.',
      en: 'Sell online in the Philippines: free store in pesos, cash on delivery, a confirmation team, delivery zones in Manila and Cebu, Facebook and TikTok pixels.',
    },
    h1: {
      fr: 'Vendre en ligne aux Philippines, de Manille à Cebu',
      en: 'Sell online in the Philippines, from Manila to Cebu',
    },
    intro: {
      fr: 'Aux Philippines, le paiement à la livraison reste plus présent dans le e-commerce que chez les voisins d’Asie du Sud-Est, et beaucoup de clients découvrent les produits sur Facebook puis posent leurs questions sur Messenger. Avec Zuri, tu montes une boutique rapide en pesos, tu reçois tes commandes en paiement à la livraison, ton équipe les confirme et ta société de livraison encaisse à la porte.',
      en: 'In the Philippines, cash on delivery still weighs more in e-commerce than in neighbouring Southeast Asian countries, and many shoppers find products on Facebook then ask questions on Messenger. With Zuri you build a fast store in pesos, take cash on delivery orders, let your team confirm them and have your delivery company collect at the door.',
    },
    market: [
      {
        fr: 'Selon le rapport 2026 de Xendit sur les paiements du e-commerce, le paiement à la livraison pèse environ 23 % de la valeur des transactions e-commerce passées par sa plateforme aux Philippines, le niveau le plus élevé des six marchés d’Asie du Sud-Est étudiés. Les paiements par QR Ph et InstaPay progressent vite, et GCash ou Maya font partie du quotidien de beaucoup de Philippins, mais pour un premier achat chez un vendeur inconnu, beaucoup préfèrent encore payer en espèces au livreur.',
        en: 'According to Xendit’s 2026 e-commerce payments report, cash on delivery makes up about 23% of e-commerce transaction value on its platform in the Philippines, the highest of the six Southeast Asian markets it studied. QR Ph and InstaPay payments are growing fast, and GCash or Maya are part of daily life for many Filipinos, but for a first purchase from an unknown seller, many still prefer to pay the rider in cash.',
      },
      {
        fr: 'Plusieurs sociétés de livraison encaissent à la porte et reversent l’argent aux vendeurs : J&T Express, Ninja Van ou LBC, entre autres. Ninja Van rappelle qu’une partie importante des adultes philippins n’a pas de compte bancaire, ce qui explique en partie la place du paiement à la livraison. L’archipel compte des milliers d’îles : une livraison dans Metro Manila n’a ni le même délai ni le même prix qu’un envoi vers Mindanao ou les Visayas.',
        en: 'Several delivery companies collect cash at the door and pay sellers back: J&T Express, Ninja Van or LBC, among others. Ninja Van points out that a large share of Filipino adults has no bank account, which partly explains why cash on delivery holds on. The country spans thousands of islands: a delivery inside Metro Manila does not have the same delay or price as a shipment to Mindanao or the Visayas.',
      },
      {
        fr: 'Shopee, Lazada et TikTok Shop occupent une grande place dans les achats en ligne, ce qui habitue les clients à commander depuis leur téléphone et à payer à la livraison. Toi, tu vends sur ta propre boutique, avec tes pubs et tes réseaux : tu gardes ta marge, tes clients et leurs numéros. Facebook reste le réseau central, et Messenger est souvent le premier réflexe du client pour poser une question ou confirmer.',
        en: 'Shopee, Lazada and TikTok Shop take a big place in online shopping, which gets customers used to ordering from their phone and paying on delivery. You sell on your own store, with your own ads and social media: you keep your margin, your customers and their numbers. Facebook remains the central network, and Messenger is often the customer’s first reflex to ask a question or confirm.',
      },
      {
        fr: 'Les grandes dates : les soldes des dates doubles (9.9, 10.10, 11.11, 12.12), et surtout une saison de Noël très longue qui démarre dès septembre, les « ber months ». Le treizième mois versé aux salariés avant Noël et les cadeaux de fin d’année font de novembre et décembre des mois forts. La rentrée scolaire, la Saint-Valentin et la fête des mères comptent aussi.',
        en: 'Key dates: the double-date sales (9.9, 10.10, 11.11, 12.12), and above all a very long Christmas season that starts in September, the “ber months”. The 13th month pay that employees receive before Christmas and year end gifts make November and December strong months. Back to school, Valentine’s Day and Mother’s Day matter too.',
      },
    ],
    tips: [
      {
        fr: 'Découpe Metro Manila en zones de livraison dans Zuri (Manille, Quezon City, Makati et Taguig, Pasig et Mandaluyong, sud de Metro Manila), puis ajoute Luzon, les Visayas et Mindanao avec un frais et un délai à part. Le client voit le vrai prix avant de valider.',
        en: 'Split Metro Manila into delivery zones in Zuri (Manila, Quezon City, Makati and Taguig, Pasig and Mandaluyong, southern Metro Manila), then add Luzon, the Visayas and Mindanao with their own fee and delay. Buyers see the real price before ordering.',
      },
      {
        fr: 'Confirme chaque commande vite. Mets tes closers dans Zuri : les commandes leur sont attribuées automatiquement, et chacun passe le statut en confirmée, injoignable, etc. Beaucoup de clients répondent plus vite sur Messenger que par appel : ton équipe peut leur écrire là, à la main, puis mettre à jour le statut dans Zuri.',
        en: 'Confirm every order fast. Add your closers in Zuri: orders are assigned automatically, and each one marks the order as confirmed, unreachable and so on. Many customers answer faster on Messenger than on a call: your team can message them there by hand, then update the status in Zuri.',
      },
      {
        fr: 'Le bouton WhatsApp de Zuri reste utile pour les clients qui l’utilisent, mais ne compte pas que sur lui ici : mets aussi le lien de ta page Facebook dans ta description pour ceux qui préfèrent Messenger.',
        en: 'Zuri’s WhatsApp button is still useful for customers who use it, but do not rely on it alone here: also add your Facebook page link to your description for people who prefer Messenger.',
      },
      {
        fr: 'Point paiement, en toute honnêteté : tes prix s’affichent en pesos, et avec Zuri tu encaisses aux Philippines en paiement à la livraison (le livreur encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri dans le pays. Si un client fidèle veut verser un acompte par GCash ou Maya, ça se fait sur ton propre compte, en dehors de Zuri.',
        en: 'Payment, honestly: your prices show in pesos, and with Zuri you collect in the Philippines through cash on delivery (the rider collects and pays you back). Zuri does not offer online payment in the country yet. If a loyal customer wants to send a deposit by GCash or Maya, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Fais des packs « 1, 2 ou 3 pièces » avec un prix dégressif, et utilise la livraison offerte au-dessus d’un montant : ça absorbe le frais de livraison vers les provinces et augmente le panier moyen.',
        en: 'Build “1, 2 or 3 pieces” bundles with a lower unit price, and use free delivery above a set amount: it absorbs the shipping fee to the provinces and raises the average order.',
      },
      {
        fr: 'Écris tes fiches produit, le texte du bouton d’achat et les libellés du formulaire en anglais simple ou en taglish si c’est ainsi que parlent tes clients. Ajoute un champ « repère » (landmark) : il aide beaucoup le livreur dans les barangays.',
        en: 'Write your product pages, buy button text and form labels in simple English or Taglish if that is how your customers talk. Add a “landmark” field: it helps riders a lot inside barangays.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et prépare tes campagnes dès septembre pour la longue saison de Noël.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and prepare your campaigns from September for the long Christmas season.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau et beauté, souvent demandés en paiement à la livraison.', en: 'Skincare and beauty products, often ordered with cash on delivery.' },
      { fr: 'Petits appareils de cuisine et de maison, faciles à montrer en vidéo.', en: 'Small kitchen and home appliances, easy to show on video.' },
      { fr: 'Ventilateurs portables et produits contre la chaleur, recherchés pendant la saison sèche.', en: 'Portable fans and heat relief products, popular in the dry season.' },
      { fr: 'Accessoires de téléphone : power banks, écouteurs, chargeurs.', en: 'Phone accessories: power banks, earbuds, chargers.' },
      { fr: 'Coffrets cadeaux et décorations pour la longue saison de Noël.', en: 'Gift sets and decorations for the long Christmas season.' },
      { fr: 'Articles pour bébé et fournitures scolaires au moment de la rentrée.', en: 'Baby products and school supplies around back to school.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne aux Philippines ?', en: 'How do I sell online in the Philippines?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits, règle tes zones de livraison à Metro Manila et en province, puis lance une pub Facebook ou TikTok vers ta page de vente. Les commandes arrivent en paiement à la livraison, tes closers les confirment, et ta société de livraison encaisse à la porte.',
          en: 'Create your Zuri store, add your products, set delivery zones in Metro Manila and the provinces, then run a Facebook or TikTok ad to your sales page. Orders come in as cash on delivery, your closers confirm them, and your delivery company collects at the door.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri aux Philippines ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in the Philippines? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, aux Philippines, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans le pays, donc Zuri n’accepte ni GCash, ni Maya, ni la carte. Si tu demandes un acompte à un client, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'With Zuri in the Philippines, you collect through cash on delivery: the rider or delivery company collects at the door and pays you back. Zuri does not offer online payment in the country yet, so Zuri does not accept GCash, Maya or cards. If you ask a customer for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix aux Philippines ?', en: 'Which currency are my prices shown in, in the Philippines?' },
        a: {
          fr: 'En pesos philippins (PHP). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique depuis les Philippines.',
          en: 'In Philippine pesos (PHP). Zuri supports this currency and suggests it automatically when you create your store from the Philippines.',
        },
      },
      {
        q: { fr: 'Mes clients préfèrent Messenger : comment confirmer les commandes ?', en: 'My customers prefer Messenger: how do I confirm orders?' },
        a: {
          fr: 'Zuri a un bouton WhatsApp, pas de bouton Messenger. Tes closers voient chaque commande dans Zuri, contactent le client par appel, SMS ou Messenger à la main, puis passent la commande en confirmée ou injoignable.',
          en: 'Zuri has a WhatsApp button, not a Messenger button. Your closers see every order in Zuri, reach the customer by call, text or Messenger by hand, then mark the order as confirmed or unreachable.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit aux Philippines ?', en: 'Is Zuri free in the Philippines?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies seulement ta pub et ta livraison.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You only pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'Daily Tribune : le paiement à la livraison domine encore les achats en ligne aux Philippines (rapport Xendit, octobre 2026)', url: 'https://tribune.net.ph/2026/10/20/cash-on-delivery-still-dominates-phl-online-shopping' },
      { label: 'Context.ph : le cash représente encore environ un quart des ventes e-commerce (octobre 2026)', url: 'https://context.ph/2026/10/15/cash-still-accounts-for-a-fourth-of-ph-e-commerce-sales/' },
      { label: 'Ninja Van Philippines : le paiement à la livraison et les clients philippins', url: 'https://blog.ninjavan.co/en-ph/cash-on-delivery-covid-19/' },
      { label: 'J&T Express Philippines : pourquoi les clients choisissent le paiement à la livraison', url: 'https://www.jtexpress.ph/blogs/cash-on-delivery-philippines-reasons-consumers-choose' },
    ],
  },
  {
    slug: 'indonesie',
    iso: 'ID',
    name: { fr: 'Indonésie', en: 'Indonesia' },
    inName: 'en Indonésie',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'IDR', label: { fr: 'roupie indonésienne', en: 'Indonesian rupiah' } },
    cities: ['Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang', 'Makassar'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Indonésie : paiement à la livraison | Zuri',
      en: 'Sell online in Indonesia with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Indonésie : boutique gratuite en roupies, paiement à la livraison (bayar di tempat), closers et confirmation WhatsApp.',
      en: 'Sell online in Indonesia: free store in rupiah, cash on delivery (bayar di tempat), a confirmation team and WhatsApp confirmation.',
    },
    h1: {
      fr: 'Vendre en ligne en Indonésie, de Jakarta à Surabaya',
      en: 'Sell online in Indonesia, from Jakarta to Surabaya',
    },
    intro: {
      fr: 'En Indonésie, le paiement à la livraison, « bayar di tempat » ou simplement COD, fait partie des habitudes d’achat en ligne, et WhatsApp est le canal naturel pour parler à un vendeur. Avec Zuri, tu montes une boutique légère en roupies, tu reçois tes commandes en paiement à la livraison, tes closers les confirment sur WhatsApp et ta société de livraison encaisse à la porte.',
      en: 'In Indonesia, cash on delivery, “bayar di tempat” or simply COD, is part of online shopping habits, and WhatsApp is the natural way to talk to a seller. With Zuri you build a light store in rupiah, take cash on delivery orders, let your closers confirm them on WhatsApp and have your delivery company collect at the door.',
    },
    market: [
      {
        fr: 'Le COD reste un réflexe pour beaucoup d’Indonésiens : des économistes interrogés par la presse locale expliquent que ce n’est pas forcément un manque de culture numérique, mais un besoin de sécurité, puisque le client paie après avoir reçu le colis. Les portefeuilles comme GoPay, OVO, DANA ou ShopeePay et les paiements QRIS sont très répandus, et certains livreurs acceptent d’ailleurs le QRIS à la porte. Mais face à une boutique qu’il ne connaît pas, le client choisit souvent le paiement à la livraison.',
        en: 'COD remains a reflex for many Indonesians: economists quoted by the local press explain it is not necessarily a lack of digital skills, but a need for safety, since the customer pays after receiving the parcel. Wallets like GoPay, OVO, DANA or ShopeePay and QRIS payments are very widespread, and some couriers even accept QRIS at the door. But with a store they do not know, customers often pick cash on delivery.',
      },
      {
        fr: 'Les sociétés de livraison qui encaissent à la porte sont nombreuses : J&T Express, SiCepat, AnterAja, ID Express ou JNE, entre autres, selon les services et les zones. Les conditions (services éligibles, zones couvertes, frais) changent d’une société à l’autre : vérifie-les avant d’annoncer le COD partout. Java est bien desservie ; les îles plus éloignées demandent plus de délai.',
        en: 'Many delivery companies collect cash at the door: J&T Express, SiCepat, AnterAja, ID Express or JNE, among others, depending on the service and the area. Conditions (eligible services, covered areas, fees) vary from one company to another: check them before offering COD everywhere. Java is well served; more distant islands take longer.',
      },
      {
        fr: 'Shopee, Tokopedia et TikTok Shop (associé à Tokopedia) dominent les achats en ligne et ont installé le COD comme une option normale. Toi, tu vends sur ta propre boutique, avec tes pubs et tes réseaux. Les clients découvrent les produits sur TikTok, Instagram et Facebook, et beaucoup veulent poser une question sur WhatsApp avant de commander.',
        en: 'Shopee, Tokopedia and TikTok Shop (linked to Tokopedia) lead online shopping and made COD a normal option. You sell on your own store, with your own ads and social media. Customers discover products on TikTok, Instagram and Facebook, and many want to ask a question on WhatsApp before ordering.',
      },
      {
        fr: 'Les temps forts : le Ramadan et Lebaran (Idul Fitri), de loin la plus grande période d’achats de l’année, puis les dates doubles (9.9, 10.10, 11.11) et Harbolnas, la journée nationale des achats en ligne autour du 12.12, que le gouvernement a organisée du 10 au 16 décembre en 2025. La rentrée scolaire et la fin d’année comptent aussi.',
        en: 'Peak moments: Ramadan and Lebaran (Eid al-Fitr), by far the biggest shopping period of the year, then the double dates (9.9, 10.10, 11.11) and Harbolnas, the national online shopping day around 12.12, which the government ran from 10 to 16 December in 2025. Back to school and year end matter too.',
      },
    ],
    tips: [
      {
        fr: 'Découpe Jabodetabek en zones dans Zuri (Jakarta centre et sud, Jakarta nord et ouest, Jakarta est, Bekasi, Tangerang, Depok et Bogor), puis ajoute le reste de Java et les autres îles avec un frais et un délai à part.',
        en: 'Split Greater Jakarta (Jabodetabek) into zones in Zuri (central and south Jakarta, north and west Jakarta, east Jakarta, Bekasi, Tangerang, Depok and Bogor), then add the rest of Java and the other islands with their own fee and delay.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp : c’est le canal que tes clients utilisent tous les jours. Mets tes closers dans Zuri, les commandes leur sont attribuées automatiquement, ils écrivent au client et passent le statut en confirmée ou injoignable.',
        en: 'Confirm every order on WhatsApp: it is the channel your customers use every day. Add your closers in Zuri, orders are assigned automatically, they message the customer and mark the order as confirmed or unreachable.',
      },
      {
        fr: 'Écris tes fiches produit, le texte du bouton d’achat (par exemple « Pesan Sekarang, Bayar di Tempat ») et les libellés du formulaire en indonésien : tes clients commandent plus facilement dans leur langue.',
        en: 'Write your product pages, buy button text (for example “Pesan Sekarang, Bayar di Tempat”) and form labels in Indonesian: customers order more easily in their own language.',
      },
      {
        fr: 'Point paiement, en toute honnêteté : tes prix s’affichent en roupies, et avec Zuri tu encaisses en Indonésie en paiement à la livraison. Le paiement en ligne n’est pas encore proposé par Zuri dans le pays. Si un client veut payer un acompte par virement, QRIS ou portefeuille, ça se fait sur ton propre compte, en dehors de Zuri.',
        en: 'Payment, honestly: your prices show in rupiah, and with Zuri you collect in Indonesia through cash on delivery. Zuri does not offer online payment in the country yet. If a customer wants to pay a deposit by transfer, QRIS or wallet, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Prépare le Ramadan à l’avance : stock, packs « 1, 2, 3 pièces », compte à rebours et codes promo. Les gens sont souvent sur leur téléphone le soir, après la rupture du jeûne : programme tes pubs et tes confirmations à ces heures-là.',
        en: 'Prepare Ramadan in advance: stock, “1, 2, 3 pieces” bundles, countdown timers and promo codes. People are often on their phones in the evening, after breaking the fast: schedule your ads and confirmations for those hours.',
      },
      {
        fr: 'Annonce un délai honnête avant Lebaran : beaucoup de sociétés de livraison sont saturées juste avant les vacances, et un colis qui arrive après la fête est souvent refusé.',
        en: 'Announce an honest delay before Lebaran: many delivery companies are overloaded right before the holiday, and a parcel arriving after the celebration is often refused.',
      },
      {
        fr: 'Installe ton pixel TikTok et ton pixel Facebook avec l’API Conversions dans Zuri, et relance les paniers abandonnés : beaucoup de clients hésitent avant de valider.',
        en: 'Set up your TikTok pixel and your Facebook pixel with the Conversions API in Zuri, and follow up on abandoned carts: many customers hesitate before ordering.',
      },
    ],
    productIdeas: [
      { fr: 'Mode musulmane : hijabs, tuniques et tenues pour Lebaran, très recherchées avant la fête.', en: 'Muslim fashion: hijabs, tunics and outfits for Lebaran, in high demand before the holiday.' },
      { fr: 'Soins de la peau et cosmétiques, souvent demandés sur TikTok.', en: 'Skincare and cosmetics, often requested on TikTok.' },
      { fr: 'Ustensiles et petits appareils de cuisine, utiles avant le Ramadan.', en: 'Kitchen tools and small appliances, useful before Ramadan.' },
      { fr: 'Accessoires de téléphone et de moto du quotidien.', en: 'Everyday phone and motorbike accessories.' },
      { fr: 'Articles pour bébé et pour la maison.', en: 'Baby and household products.' },
      { fr: 'Coffrets et colis cadeaux pour Lebaran.', en: 'Gift sets and hampers for Lebaran.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Indonésie ?', en: 'How do I sell online in Indonesia?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits en indonésien, règle tes zones de livraison à Jakarta, à Surabaya et dans le reste du pays, puis lance une pub TikTok ou Facebook. Les commandes arrivent en paiement à la livraison, tes closers les confirment sur WhatsApp et ta société de livraison encaisse à la porte.',
          en: 'Create your Zuri store, add your products in Indonesian, set delivery zones in Jakarta, Surabaya and the rest of the country, then run a TikTok or Facebook ad. Orders come in as cash on delivery, your closers confirm them on WhatsApp and your delivery company collects at the door.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Indonésie ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Indonesia? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, en Indonésie, tu encaisses en paiement à la livraison (bayar di tempat) : le livreur ou la société de livraison encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans le pays, donc Zuri n’accepte ni GoPay, ni OVO, ni DANA, ni QRIS. Un acompte éventuel se fait sur ton propre compte, en dehors de Zuri.',
          en: 'With Zuri in Indonesia, you collect through cash on delivery (bayar di tempat): the rider or delivery company collects and pays you back. Zuri does not offer online payment in the country yet, so Zuri does not accept GoPay, OVO, DANA or QRIS. Any deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Indonésie ?', en: 'Which currency are my prices shown in, in Indonesia?' },
        a: {
          fr: 'En roupies indonésiennes (IDR). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique depuis l’Indonésie.',
          en: 'In Indonesian rupiah (IDR). Zuri supports this currency and suggests it automatically when you create your store from Indonesia.',
        },
      },
      {
        q: { fr: 'Quelle société de livraison choisir pour le COD en Indonésie ?', en: 'Which delivery company should I use for COD in Indonesia?' },
        a: {
          fr: 'J&T Express, SiCepat, AnterAja, ID Express ou JNE proposent l’encaissement à la livraison selon les services et les zones. Compare la couverture de tes villes, le délai de reversement de l’argent et la gestion des retours, puis teste sur quelques commandes.',
          en: 'J&T Express, SiCepat, AnterAja, ID Express or JNE offer cash collection depending on the service and the area. Compare coverage of your cities, how fast they pay you back and how they handle returns, then test on a few orders.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit en Indonésie ?', en: 'Is Zuri free in Indonesia?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies seulement ta pub et ta livraison.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You only pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'Shopee Indonésie : le paiement à la livraison (COD) et les sociétés de livraison compatibles', url: 'https://shopee.co.id/inspirasi-shopee/shopee-bayar-di-tempat/' },
      { label: 'Liputan6 : le COD reste choisi pour la sécurité, avis d’une économiste de l’INDEF (mai 2024)', url: 'https://www.liputan6.com/bisnis/read/5586180/social-commerce-makin-populer-tren-metode-pembayaran-cod-ongkir-meningkat' },
      { label: 'Kontan : Harbolnas 2025, du 10 au 16 décembre', url: 'https://industri.kontan.co.id/news/transaksi-harbolnas-2025-ditargetkan-mencapai-rp-35-triliun' },
      { label: 'JNE : questions fréquentes, paiement COD', url: 'https://jne.co.id/faq' },
    ],
  },
  {
    slug: 'malaisie',
    iso: 'MY',
    name: { fr: 'Malaisie', en: 'Malaysia' },
    inName: 'en Malaisie',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'MYR', label: { fr: 'ringgit malaisien', en: 'Malaysian ringgit' } },
    cities: ['Kuala Lumpur', 'George Town', 'Johor Bahru', 'Ipoh', 'Shah Alam', 'Kota Kinabalu'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Malaisie : paiement à la livraison | Zuri',
      en: 'Sell online in Malaysia with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Malaisie : boutique gratuite en ringgit, paiement à la livraison, confirmation WhatsApp, closers et zones de livraison à Kuala Lumpur.',
      en: 'Sell online in Malaysia: free store in ringgit, cash on delivery, WhatsApp confirmation, a confirmation team and delivery zones across Kuala Lumpur.',
    },
    h1: {
      fr: 'Vendre en ligne en Malaisie, de Kuala Lumpur à Johor Bahru',
      en: 'Sell online in Malaysia, from Kuala Lumpur to Johor Bahru',
    },
    intro: {
      fr: 'En Malaisie, les paiements numériques avancent vite, mais le paiement à la livraison garde une vraie place, surtout hors de la vallée de Klang et pour un premier achat. Avec Zuri, tu montes une boutique rapide en ringgit, tu reçois tes commandes en paiement à la livraison, tes closers les confirment sur WhatsApp et ta société de livraison encaisse à la porte.',
      en: 'In Malaysia, digital payments are moving fast, but cash on delivery keeps a real place, especially outside the Klang Valley and for a first purchase. With Zuri you build a fast store in ringgit, take cash on delivery orders, let your closers confirm them on WhatsApp and have your delivery company collect at the door.',
    },
    market: [
      {
        fr: 'Selon des chiffres de GlobalData repris par Pos Malaysia, le paiement à la livraison représentait encore environ 14 % des paiements e-commerce en Malaisie en 2024. Touch ’n Go eWallet, DuitNow QR, les virements bancaires en ligne et les cartes sont très utilisés, mais une partie des clients, notamment plus âgés ou en zone rurale, préfère payer en recevant le colis.',
        en: 'According to GlobalData figures quoted by Pos Malaysia, cash on delivery still made up about 14% of e-commerce payments in Malaysia in 2024. Touch ’n Go eWallet, DuitNow QR, online bank transfers and cards are widely used, but some customers, especially older ones or in rural areas, prefer to pay when the parcel arrives.',
      },
      {
        fr: 'Plusieurs sociétés de livraison proposent l’encaissement à la porte : Pos Malaysia (avec plusieurs tentatives de livraison et un reversement rapide annoncé), Ninja Van ou J&T Express, entre autres. Le livreur peut souvent accepter le cash ou un paiement par QR à la porte. La péninsule est bien desservie ; Sabah et Sarawak, sur Bornéo, demandent plus de délai et la couverture varie selon la société.',
        en: 'Several delivery companies collect cash at the door: Pos Malaysia (with several delivery attempts and fast payouts announced), Ninja Van or J&T Express, among others. Riders can often take cash or a QR payment at the door. The peninsula is well served; Sabah and Sarawak, on Borneo, take longer and coverage depends on the company.',
      },
      {
        fr: 'Shopee, Lazada et TikTok Shop occupent une grande place dans les achats en ligne. Toi, tu vends sur ta propre boutique, avec tes pubs et tes réseaux. Facebook, Instagram et TikTok servent à découvrir les produits, et WhatsApp est le canal habituel pour poser une question à un vendeur ou confirmer une commande. Le marché est multilingue : malais, anglais et chinois selon tes clients.',
        en: 'Shopee, Lazada and TikTok Shop take a big place in online shopping. You sell on your own store, with your own ads and social media. Facebook, Instagram and TikTok are where people discover products, and WhatsApp is the usual way to ask a seller a question or confirm an order. The market is multilingual: Malay, English and Chinese depending on your customers.',
      },
      {
        fr: 'Les temps forts : le Ramadan et Hari Raya Aidilfitri, la plus grande période d’achats pour beaucoup de familles, le Nouvel An chinois, Deepavali, les dates doubles (9.9, 10.10, 11.11, 12.12) et la fin d’année. Pos Malaysia note d’ailleurs que les achats de dernière minute avant Raya passent volontiers par le paiement à la livraison.',
        en: 'Peak moments: Ramadan and Hari Raya Aidilfitri, the biggest shopping period for many families, Chinese New Year, Deepavali, the double dates (9.9, 10.10, 11.11, 12.12) and year end. Pos Malaysia also notes that last minute shopping before Raya often goes through cash on delivery.',
      },
    ],
    tips: [
      {
        fr: 'Découpe la vallée de Klang en zones dans Zuri (Kuala Lumpur centre, Petaling Jaya et Subang, Shah Alam et Klang, Cheras et Kajang), puis ajoute le reste de la péninsule, et une zone à part pour Sabah et Sarawak avec un délai plus long.',
        en: 'Split the Klang Valley into zones in Zuri (central Kuala Lumpur, Petaling Jaya and Subang, Shah Alam and Klang, Cheras and Kajang), then add the rest of the peninsula, plus a separate zone for Sabah and Sarawak with a longer delay.',
      },
      {
        fr: 'Confirme chaque commande sur WhatsApp, le canal que tes clients utilisent déjà. Avec tes closers dans Zuri, les commandes sont attribuées automatiquement, et chacun passe le statut en confirmée ou injoignable.',
        en: 'Confirm every order on WhatsApp, the channel your customers already use. With your closers in Zuri, orders are assigned automatically, and each one marks the order as confirmed or unreachable.',
      },
      {
        fr: 'Écris ta page dans la langue de tes clients : malais pour une large partie du marché, anglais ou chinois selon ta cible. Le texte du bouton d’achat et les libellés du formulaire se personnalisent dans Zuri.',
        en: 'Write your page in your customers’ language: Malay for a large part of the market, English or Chinese depending on your audience. Buy button text and form labels can be customized in Zuri.',
      },
      {
        fr: 'Point paiement, en toute honnêteté : tes prix s’affichent en ringgit, et avec Zuri tu encaisses en Malaisie en paiement à la livraison. Le paiement en ligne n’est pas encore proposé par Zuri dans le pays. Si un client veut payer un acompte par Touch ’n Go ou DuitNow, ça se fait sur ton propre compte, en dehors de Zuri.',
        en: 'Payment, honestly: your prices show in ringgit, and with Zuri you collect in Malaysia through cash on delivery. Zuri does not offer online payment in the country yet. If a customer wants to pay a deposit by Touch ’n Go or DuitNow, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Prépare Hari Raya plusieurs semaines à l’avance : packs « 1, 2, 3 pièces », compte à rebours, stock limité affiché et codes promo. Arrête d’accepter les envois lointains quand la date limite de livraison avant la fête approche.',
        en: 'Prepare Hari Raya several weeks ahead: “1, 2, 3 pieces” bundles, countdown timers, limited stock display and promo codes. Stop taking far-away orders when the last delivery date before the holiday gets close.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et utilise les popups marketing pour récupérer le numéro des visiteurs qui hésitent.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and use marketing popups to capture the number of visitors who hesitate.',
      },
    ],
    productIdeas: [
      { fr: 'Mode modeste, baju kurung et tudung, très recherchés avant Hari Raya.', en: 'Modest fashion, baju kurung and tudung, in high demand before Hari Raya.' },
      { fr: 'Soins de la peau et parfums, souvent demandés en ligne.', en: 'Skincare and perfumes, often ordered online.' },
      { fr: 'Petits appareils de cuisine et articles pour la maison.', en: 'Small kitchen appliances and home products.' },
      { fr: 'Accessoires de téléphone et de voiture.', en: 'Phone and car accessories.' },
      { fr: 'Coffrets cadeaux pour Raya, le Nouvel An chinois ou Deepavali.', en: 'Gift sets for Raya, Chinese New Year or Deepavali.' },
      { fr: 'Articles pour bébé et pour enfants.', en: 'Baby and children’s products.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Malaisie ?', en: 'How do I sell online in Malaysia?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits dans la langue de tes clients, règle tes zones de livraison dans la vallée de Klang et le reste du pays, puis lance une pub Facebook ou TikTok. Les commandes arrivent en paiement à la livraison, tes closers les confirment sur WhatsApp et ta société de livraison encaisse à la porte.',
          en: 'Create your Zuri store, add products in your customers’ language, set delivery zones in the Klang Valley and the rest of the country, then run a Facebook or TikTok ad. Orders come in as cash on delivery, your closers confirm them on WhatsApp and your delivery company collects at the door.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Malaisie ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Malaysia? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, en Malaisie, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans le pays, donc Zuri n’accepte ni Touch ’n Go, ni DuitNow, ni la carte. Un acompte éventuel se fait sur ton propre compte, en dehors de Zuri.',
          en: 'With Zuri in Malaysia, you collect through cash on delivery: the rider or delivery company collects and pays you back. Zuri does not offer online payment in the country yet, so Zuri does not accept Touch ’n Go, DuitNow or cards. Any deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Malaisie ?', en: 'Which currency are my prices shown in, in Malaysia?' },
        a: {
          fr: 'En ringgit malaisiens (MYR). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique depuis la Malaisie.',
          en: 'In Malaysian ringgit (MYR). Zuri supports this currency and suggests it automatically when you create your store from Malaysia.',
        },
      },
      {
        q: { fr: 'Peut-on livrer en COD à Sabah et Sarawak ?', en: 'Can I ship COD to Sabah and Sarawak?' },
        a: {
          fr: 'Souvent oui, mais la couverture dépend de la société de livraison et le délai est plus long que dans la péninsule. Crée une zone à part dans Zuri avec son propre frais, et vérifie la couverture de ton transporteur avant d’accepter la commande.',
          en: 'Often yes, but coverage depends on the delivery company and it takes longer than on the peninsula. Create a separate zone in Zuri with its own fee, and check your carrier’s coverage before accepting the order.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit en Malaisie ?', en: 'Is Zuri free in Malaysia?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies seulement ta pub et ta livraison.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You only pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'Pos Malaysia : les Malaisiens et le paiement à la livraison (chiffres GlobalData 2024)', url: 'https://www.pos.com.my/knowledge-hub/malaysians-prefer-cash-on-delivery-cod' },
      { label: 'Pos Malaysia : les achats de dernière minute avant Raya en paiement à la livraison', url: 'https://www.pos.com.my/knowledge-hub/last-minute-raya-shoppers-love-cod' },
      { label: 'Ninja Van Malaisie : le paiement à la livraison face aux paiements numériques', url: 'https://blog.ninjavan.co/en-my/is-cash-on-delivery-dying-in-malaysias-booming-e-commerce/' },
      { label: 'Ninja Van Malaisie : guide de l’encaissement à la livraison', url: 'https://blog.ninjavan.co/en-my/cod-in-malaysia-the-ultimate-guide-to-safe-efficient-cash-collection/' },
    ],
  },
  {
    slug: 'vietnam',
    iso: 'VN',
    name: { fr: 'Vietnam', en: 'Vietnam' },
    inName: 'au Vietnam',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'VND', label: { fr: 'dong vietnamien', en: 'Vietnamese dong' } },
    cities: ['Hô Chi Minh-Ville', 'Hanoï', 'Da Nang', 'Haïphong', 'Cân Tho'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Vietnam : paiement à la livraison | Zuri',
      en: 'Sell online in Vietnam with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Vietnam : boutique gratuite en dongs, paiement à la livraison, closers, confirmation par Zalo, zones à Hô Chi Minh-Ville et Hanoï.',
      en: 'Sell online in Vietnam: free store in dong, cash on delivery, a confirmation team, Zalo confirmation, zones in Ho Chi Minh City and Hanoi.',
    },
    h1: {
      fr: 'Vendre en ligne au Vietnam, de Hô Chi Minh-Ville à Hanoï',
      en: 'Sell online in Vietnam, from Ho Chi Minh City to Hanoi',
    },
    intro: {
      fr: 'Au Vietnam, le paiement à la livraison, « thanh toán khi nhận hàng », reste une option attendue par beaucoup de clients, et Zalo est la messagerie du quotidien. Avec Zuri, tu montes une boutique légère en dongs, tu reçois tes commandes en paiement à la livraison, tes closers les confirment et ta société de livraison encaisse à la porte.',
      en: 'In Vietnam, cash on delivery, “thanh toán khi nhận hàng”, is still an option many customers expect, and Zalo is the everyday messaging app. With Zuri you build a light store in dong, take cash on delivery orders, let your closers confirm them and have your delivery company collect at the door.',
    },
    market: [
      {
        fr: 'Selon les données d’Antom (groupe Ant), le paiement à la livraison représentait environ 16 % des paiements e-commerce au Vietnam en 2025, derrière les portefeuilles comme MoMo, ZaloPay ou ShopeePay et les virements bancaires par VietQR. La part du COD baisse, mais il reste très présent pour un premier achat chez un vendeur inconnu, en particulier hors des grandes villes.',
        en: 'According to Antom (Ant Group) data, cash on delivery made up about 16% of e-commerce payments in Vietnam in 2025, behind wallets like MoMo, ZaloPay or ShopeePay and bank transfers through VietQR. COD’s share is falling, but it is still very common for a first purchase from an unknown seller, especially outside the big cities.',
      },
      {
        fr: 'Le « ship COD » est un service courant : Giao Hàng Nhanh (GHN), Giao Hàng Tiết Kiệm (GHTK) ou Viettel Post, entre autres, livrent, encaissent à la porte et reversent l’argent au vendeur sur son compte bancaire selon un calendrier. GHN et GHTK annoncent même un encaissement sans frais de collecte sur leurs pages, mais vérifie les conditions et les frais de transfert du moment.',
        en: '“Ship COD” is a common service: Giao Hàng Nhanh (GHN), Giao Hàng Tiết Kiệm (GHTK) or Viettel Post, among others, deliver, collect cash at the door and pay the seller back to a bank account on a schedule. GHN and GHTK even advertise no collection fee on their pages, but check current conditions and transfer fees.',
      },
      {
        fr: 'Shopee, TikTok Shop et Lazada occupent une grande place dans les achats en ligne. Toi, tu vends sur ta propre boutique, avec tes pubs et tes réseaux. Facebook et TikTok servent à découvrir les produits, et Zalo est la messagerie que les clients utilisent pour parler à un vendeur, bien plus que WhatsApp.',
        en: 'Shopee, TikTok Shop and Lazada take a big place in online shopping. You sell on your own store, with your own ads and social media. Facebook and TikTok are where people discover products, and Zalo is the app customers use to talk to a seller, far more than WhatsApp.',
      },
      {
        fr: 'Les temps forts : le Têt (Nouvel An lunaire), la plus grande période d’achats et de cadeaux de l’année, les dates doubles (9.9, 10.10, 11.11, 12.12), la fête de la mi-automne et la fin d’année. Attention, les sociétés de livraison ralentissent ou s’arrêtent quelques jours autour du Têt.',
        en: 'Peak moments: Tết (Lunar New Year), the biggest shopping and gifting period of the year, the double dates (9.9, 10.10, 11.11, 12.12), the Mid-Autumn Festival and year end. Note that delivery companies slow down or stop for a few days around Tết.',
      },
    ],
    tips: [
      {
        fr: 'Découpe Hô Chi Minh-Ville et Hanoï en zones dans Zuri (centre, quartiers proches, périphérie), puis ajoute une zone « autres provinces » avec un délai plus long. Le client voit le vrai prix de livraison avant de valider.',
        en: 'Split Ho Chi Minh City and Hanoi into zones in Zuri (centre, nearby districts, outskirts), then add an “other provinces” zone with a longer delay. Buyers see the real delivery price before ordering.',
      },
      {
        fr: 'Confirme chaque commande. Zuri a un bouton WhatsApp, mais pas de bouton Zalo : au Vietnam, tes closers voient les commandes qui leur sont attribuées automatiquement dans Zuri, contactent le client par appel ou par Zalo à la main, puis passent le statut en confirmée ou injoignable.',
        en: 'Confirm every order. Zuri has a WhatsApp button, but no Zalo button: in Vietnam, your closers see the orders automatically assigned to them in Zuri, reach the customer by call or by Zalo by hand, then mark the order as confirmed or unreachable.',
      },
      {
        fr: 'Écris tes fiches produit, le texte du bouton d’achat (par exemple « Đặt hàng, thanh toán khi nhận hàng ») et les libellés du formulaire en vietnamien. Ajoute ton numéro Zalo dans la description pour les clients qui veulent poser une question.',
        en: 'Write your product pages, buy button text (for example “Đặt hàng, thanh toán khi nhận hàng”) and form labels in Vietnamese. Add your Zalo number to the description for customers who want to ask a question.',
      },
      {
        fr: 'Point paiement, en toute honnêteté : tes prix s’affichent en dongs, et avec Zuri tu encaisses au Vietnam en paiement à la livraison. Le paiement en ligne n’est pas encore proposé par Zuri dans le pays. Si un client veut payer un acompte par virement VietQR ou MoMo, ça se fait sur ton propre compte, en dehors de Zuri.',
        en: 'Payment, honestly: your prices show in dong, and with Zuri you collect in Vietnam through cash on delivery. Zuri does not offer online payment in the country yet. If a customer wants to pay a deposit by VietQR transfer or MoMo, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Prépare le Têt tôt : stock, coffrets, packs « 1, 2, 3 pièces » et compte à rebours. Annonce clairement la dernière date de commande livrée avant la fête, sinon tu risques des colis refusés à la reprise.',
        en: 'Prepare Tết early: stock, gift boxes, “1, 2, 3 pieces” bundles and countdown timers. Clearly state the last order date for delivery before the holiday, or you risk refused parcels when things restart.',
      },
      {
        fr: 'Installe ton pixel TikTok et ton pixel Facebook avec l’API Conversions dans Zuri, et relance les paniers abandonnés avec un petit code promo.',
        en: 'Set up your TikTok pixel and your Facebook pixel with the Conversions API in Zuri, and follow up on abandoned carts with a small promo code.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau et cosmétiques, souvent demandés sur TikTok.', en: 'Skincare and cosmetics, often requested on TikTok.' },
      { fr: 'Mode et accessoires, surtout avant le Têt.', en: 'Fashion and accessories, especially before Tết.' },
      { fr: 'Petits appareils de cuisine et articles pour la maison.', en: 'Small kitchen appliances and home products.' },
      { fr: 'Accessoires de téléphone et de moto.', en: 'Phone and motorbike accessories.' },
      { fr: 'Coffrets cadeaux pour le Têt et la fête de la mi-automne.', en: 'Gift boxes for Tết and the Mid-Autumn Festival.' },
      { fr: 'Articles pour bébé et pour enfants.', en: 'Baby and children’s products.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne au Vietnam ?', en: 'How do I sell online in Vietnam?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits en vietnamien, règle tes zones de livraison à Hô Chi Minh-Ville, à Hanoï et en province, puis lance une pub TikTok ou Facebook. Les commandes arrivent en paiement à la livraison, tes closers les confirment par appel ou Zalo, et ta société de livraison encaisse à la porte.',
          en: 'Create your Zuri store, add your products in Vietnamese, set delivery zones in Ho Chi Minh City, Hanoi and the provinces, then run a TikTok or Facebook ad. Orders come in as cash on delivery, your closers confirm them by call or Zalo, and your delivery company collects at the door.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Vietnam ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Vietnam? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, au Vietnam, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans le pays, donc Zuri n’accepte ni MoMo, ni ZaloPay, ni VietQR. Un acompte éventuel se fait sur ton propre compte, en dehors de Zuri.',
          en: 'With Zuri in Vietnam, you collect through cash on delivery: the rider or delivery company collects and pays you back. Zuri does not offer online payment in the country yet, so Zuri does not accept MoMo, ZaloPay or VietQR. Any deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix au Vietnam ?', en: 'Which currency are my prices shown in, in Vietnam?' },
        a: {
          fr: 'En dongs vietnamiens (VND). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique depuis le Vietnam.',
          en: 'In Vietnamese dong (VND). Zuri supports this currency and suggests it automatically when you create your store from Vietnam.',
        },
      },
      {
        q: { fr: 'Zuri a-t-il un bouton Zalo ?', en: 'Does Zuri have a Zalo button?' },
        a: {
          fr: 'Non. Zuri a un bouton WhatsApp, pas de bouton Zalo. Ta confirmation par Zalo se fait par ton équipe de closers, à la main : ils voient la commande dans Zuri, écrivent ou appellent le client, puis mettent à jour le statut.',
          en: 'No. Zuri has a WhatsApp button, not a Zalo button. Zalo confirmation is done by your team of closers, by hand: they see the order in Zuri, message or call the customer, then update the status.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit au Vietnam ?', en: 'Is Zuri free in Vietnam?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies seulement ta pub et ta livraison.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You only pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'Antom : moyens de paiement du e-commerce au Vietnam (2025)', url: 'https://www.antom.com/markets/vietnam' },
      { label: 'Giao Hàng Nhanh (GHN) : le service de collecte à la livraison (thu hộ)', url: 'https://ghn.vn/blogs/thong-tin-giao-hang/thu-ho-la-gi-phi-thu-ho-cua-giao-hang-nhanh-la-bao-nhieu' },
      { label: 'Giao Hàng Tiết Kiệm (GHTK) : le ship COD pour les vendeurs', url: 'https://ghtk.vn/blog/ship-cod/' },
    ],
  },
  {
    slug: 'thailande',
    iso: 'TH',
    name: { fr: 'Thaïlande', en: 'Thailand' },
    inName: 'en Thaïlande',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'THB', label: { fr: 'baht thaïlandais', en: 'Thai baht' } },
    cities: ['Bangkok', 'Chiang Mai', 'Nonthaburi', 'Pattaya', 'Khon Kaen', 'Hat Yai'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Thaïlande : paiement à la livraison | Zuri',
      en: 'Sell online in Thailand with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Thaïlande : boutique gratuite en bahts, paiement à la livraison, closers, confirmation par LINE, zones de livraison à Bangkok.',
      en: 'Sell online in Thailand: free store in baht, cash on delivery, a confirmation team, LINE confirmation and delivery zones across Bangkok.',
    },
    h1: {
      fr: 'Vendre en ligne en Thaïlande, de Bangkok à Chiang Mai',
      en: 'Sell online in Thailand, from Bangkok to Chiang Mai',
    },
    intro: {
      fr: 'En Thaïlande, beaucoup de ventes en ligne se concluent en discutant sur LINE, et le paiement à la livraison, « เก็บเงินปลายทาง », reste proposé par les grandes sociétés de livraison. Avec Zuri, tu montes une boutique rapide en bahts, tu reçois tes commandes en paiement à la livraison, tes closers les confirment et ta société de livraison encaisse à la porte.',
      en: 'In Thailand, many online sales are closed while chatting on LINE, and cash on delivery, “เก็บเงินปลายทาง”, is still offered by the major delivery companies. With Zuri you build a fast store in baht, take cash on delivery orders, let your closers confirm them and have your delivery company collect at the door.',
    },
    market: [
      {
        fr: 'PromptPay, les applis bancaires et les portefeuilles comme TrueMoney sont très utilisés en Thaïlande, et beaucoup de clients paient par virement. Le paiement à la livraison garde pourtant sa place, surtout pour un premier achat ou hors de Bangkok. Depuis 2024, une notification du Comité de protection des consommateurs encadre le COD : la société de livraison doit remettre un reçu au client, garder l’argent quelques jours avant de le reverser au vendeur, et rembourser le client si le produit est défectueux, non conforme ou jamais commandé.',
        en: 'PromptPay, banking apps and wallets like TrueMoney are widely used in Thailand, and many customers pay by transfer. Cash on delivery still keeps its place, especially for a first purchase or outside Bangkok. Since 2024, a Consumer Protection Board notification regulates COD: the delivery company must give the customer a receipt, hold the money for a few days before paying the seller, and refund the customer if the product is defective, does not match or was never ordered.',
      },
      {
        fr: 'Plusieurs sociétés de livraison encaissent à la porte : Thailand Post (avec son service COD), Flash Express ou KEX (ex-Kerry Express), entre autres. Les conditions de reversement et les frais changent selon la société, et la règle de 2024 sur la retenue de l’argent compte dans ta trésorerie : vends des produits conformes à ta page.',
        en: 'Several delivery companies collect cash at the door: Thailand Post (with its COD service), Flash Express or KEX (formerly Kerry Express), among others. Payout terms and fees vary by company, and the 2024 holding rule affects your cash flow: sell products that match your page.',
      },
      {
        fr: 'LINE est la messagerie centrale : en 2023, LINE annonçait 54 millions d’utilisateurs en Thaïlande, et le « chat commerce » y pèse lourd. Facebook et TikTok servent à découvrir les produits, puis le client écrit au vendeur sur LINE ou Messenger. Shopee, Lazada et TikTok Shop occupent aussi une grande place. Toi, tu vends sur ta propre boutique, avec tes pubs et tes réseaux.',
        en: 'LINE is the central messaging app: in 2023, LINE reported 54 million users in Thailand, and chat commerce is big there. Facebook and TikTok are where people discover products, then customers message the seller on LINE or Messenger. Shopee, Lazada and TikTok Shop also take a big place. You sell on your own store, with your own ads and social media.',
      },
      {
        fr: 'Les temps forts : les dates doubles (9.9, 10.10, 11.11, 12.12), Songkran (le Nouvel An thaï en avril, avec beaucoup de voyages en province), le Nouvel An chinois, la fête des mères en août et la fin d’année.',
        en: 'Peak moments: the double dates (9.9, 10.10, 11.11, 12.12), Songkran (Thai New Year in April, with a lot of travel to the provinces), Chinese New Year, Mother’s Day in August and year end.',
      },
    ],
    tips: [
      {
        fr: 'Découpe Bangkok en zones dans Zuri (centre, Sukhumvit et Bang Na, nord de Bangkok, Thonburi), ajoute Nonthaburi et Samut Prakan, puis une zone « provinces » avec un délai plus long.',
        en: 'Split Bangkok into zones in Zuri (centre, Sukhumvit and Bang Na, north Bangkok, Thonburi), add Nonthaburi and Samut Prakan, then a “provinces” zone with a longer delay.',
      },
      {
        fr: 'Confirme chaque commande. Zuri a un bouton WhatsApp, mais pas de bouton LINE : en Thaïlande, tes closers voient les commandes qui leur sont attribuées automatiquement dans Zuri, contactent le client par appel ou par LINE à la main, puis passent le statut en confirmée ou injoignable.',
        en: 'Confirm every order. Zuri has a WhatsApp button, but no LINE button: in Thailand, your closers see the orders automatically assigned to them in Zuri, reach the customer by call or by LINE by hand, then mark the order as confirmed or unreachable.',
      },
      {
        fr: 'Écris tes fiches produit, le texte du bouton d’achat (par exemple « สั่งซื้อ เก็บเงินปลายทาง ») et les libellés du formulaire en thaï. Ajoute ton identifiant LINE dans la description pour les clients qui veulent poser une question.',
        en: 'Write your product pages, buy button text (for example “สั่งซื้อ เก็บเงินปลายทาง”) and form labels in Thai. Add your LINE ID to the description for customers who want to ask a question.',
      },
      {
        fr: 'Point paiement, en toute honnêteté : tes prix s’affichent en bahts, et avec Zuri tu encaisses en Thaïlande en paiement à la livraison. Le paiement en ligne n’est pas encore proposé par Zuri dans le pays. Si un client veut payer d’avance par PromptPay, ça se fait sur ton propre compte, en dehors de Zuri.',
        en: 'Payment, honestly: your prices show in baht, and with Zuri you collect in Thailand through cash on delivery. Zuri does not offer online payment in the country yet. If a customer wants to pay upfront by PromptPay, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Décris ton produit honnêtement, avec de vraies photos : le client peut demander un remboursement si le produit ne correspond pas, et l’argent n’arrive pas tout de suite. Moins de litiges, c’est plus d’argent encaissé.',
        en: 'Describe your product honestly, with real photos: customers can ask for a refund if the product does not match, and the money does not reach you right away. Fewer disputes means more cash collected.',
      },
      {
        fr: 'Avant Songkran, annonce la dernière date de livraison : beaucoup de gens rentrent en province et ne sont plus à l’adresse donnée.',
        en: 'Before Songkran, announce the last delivery date: many people travel back to the provinces and are no longer at the address they gave.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et fais des packs « 1, 2, 3 pièces » pour les dates doubles.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and build “1, 2, 3 pieces” bundles for the double dates.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau, crèmes solaires et cosmétiques, souvent demandés en ligne.', en: 'Skincare, sunscreen and cosmetics, often ordered online.' },
      { fr: 'Ventilateurs portables et produits contre la chaleur.', en: 'Portable fans and heat relief products.' },
      { fr: 'Mode et accessoires, avec des vidéos portées.', en: 'Fashion and accessories, with try-on videos.' },
      { fr: 'Petits appareils de cuisine et articles pour la maison.', en: 'Small kitchen appliances and home products.' },
      { fr: 'Accessoires de téléphone, de voiture et de moto.', en: 'Phone, car and motorbike accessories.' },
      { fr: 'Cadeaux pour la fête des mères et la fin d’année.', en: 'Gifts for Mother’s Day and year end.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Thaïlande ?', en: 'How do I sell online in Thailand?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits en thaï, règle tes zones de livraison à Bangkok et en province, puis lance une pub Facebook ou TikTok. Les commandes arrivent en paiement à la livraison, tes closers les confirment par appel ou LINE, et ta société de livraison encaisse à la porte.',
          en: 'Create your Zuri store, add your products in Thai, set delivery zones in Bangkok and the provinces, then run a Facebook or TikTok ad. Orders come in as cash on delivery, your closers confirm them by call or LINE, and your delivery company collects at the door.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Thaïlande ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Thailand? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, en Thaïlande, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans le pays, donc Zuri n’accepte ni PromptPay, ni TrueMoney, ni la carte. Un paiement d’avance éventuel se fait sur ton propre compte, en dehors de Zuri.',
          en: 'With Zuri in Thailand, you collect through cash on delivery: the rider or delivery company collects and pays you back. Zuri does not offer online payment in the country yet, so Zuri does not accept PromptPay, TrueMoney or cards. Any upfront payment goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Thaïlande ?', en: 'Which currency are my prices shown in, in Thailand?' },
        a: {
          fr: 'En bahts thaïlandais (THB). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique depuis la Thaïlande.',
          en: 'In Thai baht (THB). Zuri supports this currency and suggests it automatically when you create your store from Thailand.',
        },
      },
      {
        q: { fr: 'Zuri a-t-il un bouton LINE ?', en: 'Does Zuri have a LINE button?' },
        a: {
          fr: 'Non. Zuri a un bouton WhatsApp, pas de bouton LINE. Ta confirmation par LINE se fait par ton équipe de closers, à la main : ils voient la commande dans Zuri, écrivent ou appellent le client, puis mettent à jour le statut.',
          en: 'No. Zuri has a WhatsApp button, not a LINE button. LINE confirmation is done by your team of closers, by hand: they see the order in Zuri, message or call the customer, then update the status.',
        },
      },
      {
        q: { fr: 'Quand reçois-je l’argent d’une commande COD en Thaïlande ?', en: 'When do I get the money from a COD order in Thailand?' },
        a: {
          fr: 'Ça dépend de ta société de livraison, mais la réglementation de 2024 prévoit que l’argent soit retenu quelques jours avant d’être reversé, le temps que le client puisse signaler un problème. Prévois ce délai dans ta trésorerie.',
          en: 'It depends on your delivery company, but the 2024 rules require the money to be held for a few days before it is paid out, so the customer can report a problem. Plan for that delay in your cash flow.',
        },
      },
    ],
    sources: [
      { label: 'Tilleke & Gibbins : la Thaïlande encadre les services de livraison contre remboursement (juillet 2024)', url: 'https://www.tilleke.com/insights/thailand-regulates-cash-on-delivery-logistics-services/' },
      { label: 'The Nation : Thailand Post lance son service de paiement à la livraison (janvier 2019)', url: 'https://www.nationthailand.com/business/30362465' },
      { label: 'The Thaiger : LINE et le chat commerce en Thaïlande (janvier 2024)', url: 'https://thethaiger.com/news/business/thailands-chat-commerce-predicted-to-hit-1-14-trillion-baht-by-2028' },
      { label: 'Stripe : moyens de paiement du e-commerce en Thaïlande (PromptPay, TrueMoney, paiement à la livraison)', url: 'https://stripe.com/en-cy/resources/more/ecommerce-payment-methods-in-thailand' },
    ],
  },
]

export const DELIVERY_W2_ASIE_SUD_EST: Record<string, L10n> = {
  philippines: {
    fr: 'Aux Philippines, des sociétés comme J&T Express, Ninja Van ou LBC livrent en paiement à la livraison, encaissent à la porte et reversent l’argent aux vendeurs. Metro Manila se livre vite ; les envois vers les Visayas et Mindanao, entre les îles, prennent plus de temps.',
    en: 'In the Philippines, companies like J&T Express, Ninja Van or LBC deliver with cash on delivery, collect at the door and pay sellers back. Metro Manila is delivered fast; shipments to the Visayas and Mindanao, across islands, take longer.',
  },
  indonesie: {
    fr: 'En Indonésie, le COD (bayar di tempat) est proposé par des sociétés comme J&T Express, SiCepat, AnterAja, ID Express ou JNE, selon les services et les zones. Java est bien desservie ; les autres îles demandent plus de délai.',
    en: 'In Indonesia, COD (bayar di tempat) is offered by companies like J&T Express, SiCepat, AnterAja, ID Express or JNE, depending on the service and area. Java is well served; the other islands take longer.',
  },
  malaisie: {
    fr: 'En Malaisie, Pos Malaysia, Ninja Van ou J&T Express proposent l’encaissement à la livraison, souvent en espèces ou par QR à la porte. La péninsule est bien couverte ; Sabah et Sarawak demandent plus de délai et la couverture varie selon la société.',
    en: 'In Malaysia, Pos Malaysia, Ninja Van or J&T Express offer cash collection on delivery, often in cash or by QR at the door. The peninsula is well covered; Sabah and Sarawak take longer and coverage depends on the company.',
  },
  vietnam: {
    fr: 'Au Vietnam, le « ship COD » est courant : Giao Hàng Nhanh (GHN), Giao Hàng Tiết Kiệm (GHTK) ou Viettel Post livrent, encaissent à la porte et reversent l’argent sur le compte bancaire du vendeur selon un calendrier.',
    en: 'In Vietnam, “ship COD” is common: Giao Hàng Nhanh (GHN), Giao Hàng Tiết Kiệm (GHTK) or Viettel Post deliver, collect at the door and pay the seller back to a bank account on a schedule.',
  },
  thailande: {
    fr: 'En Thaïlande, Thailand Post, Flash Express ou KEX (ex-Kerry Express) encaissent à la porte. Depuis 2024, la réglementation prévoit un reçu pour le client et une retenue de l’argent quelques jours avant son reversement au vendeur.',
    en: 'In Thailand, Thailand Post, Flash Express or KEX (formerly Kerry Express) collect cash at the door. Since 2024, the rules require a receipt for the customer and a hold of a few days before the money is paid to the seller.',
  },
}

export const CITIES_W2_ASIE_SUD_EST: CityData[] = [
  { slug: 'manila', name: 'Manille', nameEn: 'Manila', country: 'philippines', big: true, areas: ['Makati', 'Taguig', 'Quezon City', 'Pasig', 'Mandaluyong', 'Parañaque', 'Caloocan', 'Tondo', 'Ermita', 'Las Piñas'], note: { fr: 'Capitale des Philippines, Manille forme avec les autres villes de Metro Manila le plus grand marché du pays, où se concentrent une grande partie des acheteurs en ligne et des sociétés de livraison.', en: 'The capital of the Philippines, Manila forms with the other Metro Manila cities the country’s largest market, home to a big share of online shoppers and delivery companies.' }, tip: { fr: 'Les embouteillages sur EDSA rallongent beaucoup les trajets : crée des zones par ville de Metro Manila (Quezon City, Makati et Taguig, Pasig, sud de Metro Manila) plutôt qu’un seul prix, et demande le barangay et un repère dans le formulaire.', en: 'Traffic on EDSA makes trips much longer: create zones by Metro Manila city (Quezon City, Makati and Taguig, Pasig, southern Metro Manila) rather than one price, and ask for the barangay and a landmark in the form.' } },
  { slug: 'cebu', name: 'Cebu', country: 'philippines', areas: ['Lahug', 'Banilad', 'Mabolo', 'Guadalupe', 'Talamban', 'Colon', 'Mandaue', 'Lapu-Lapu', 'Talisay'], note: { fr: 'Grand centre économique des Visayas, la métropole de Cebu réunit Cebu City, Mandaue et Lapu-Lapu, et sert de point d’entrée pour une partie des envois vers les îles voisines.', en: 'The main economic centre of the Visayas, Metro Cebu brings together Cebu City, Mandaue and Lapu-Lapu, and is a gateway for part of the shipments to nearby islands.' }, tip: { fr: 'Lapu-Lapu est sur l’île de Mactan, reliée par des ponts souvent chargés : fais-en une zone à part, et si ton stock est à Manille, annonce un délai honnête pour l’envoi vers Cebu.', en: 'Lapu-Lapu is on Mactan island, linked by often busy bridges: make it a separate zone, and if your stock is in Manila, announce an honest delay for shipping to Cebu.' } },
  { slug: 'jakarta', name: 'Jakarta', country: 'indonesie', big: true, areas: ['Menteng', 'Kebayoran Baru', 'Tanah Abang', 'Kelapa Gading', 'Cengkareng', 'Pluit', 'Cilandak', 'Jatinegara', 'Bekasi', 'Tangerang'], note: { fr: 'Capitale économique de l’Indonésie, Jakarta forme avec Bogor, Depok, Tangerang et Bekasi (Jabodetabek) l’une des plus grandes agglomérations d’Asie, et le premier marché du commerce en ligne du pays.', en: 'Indonesia’s economic capital, Jakarta forms with Bogor, Depok, Tangerang and Bekasi (Jabodetabek) one of Asia’s largest urban areas, and the country’s top online shopping market.' }, tip: { fr: 'Les trajets entre Jakarta et les villes de banlieue prennent du temps aux heures de pointe : sépare Jakarta intra-muros de Bekasi, Tangerang, Depok et Bogor dans tes zones, avec un frais et un délai à part.', en: 'Trips between Jakarta and the satellite cities take time at rush hour: separate Jakarta proper from Bekasi, Tangerang, Depok and Bogor in your zones, with their own fee and delay.' } },
  { slug: 'surabaya', name: 'Surabaya', country: 'indonesie', areas: ['Gubeng', 'Tegalsari', 'Genteng', 'Wonokromo', 'Rungkut', 'Sukolilo', 'Tambaksari', 'Kenjeran', 'Wiyung', 'Sidoarjo'], note: { fr: 'Deuxième ville d’Indonésie et grand port de Java-Est, Surabaya est un centre commercial important pour l’est de l’archipel.', en: 'Indonesia’s second city and the main port of East Java, Surabaya is a major trading hub for the eastern part of the archipelago.' }, tip: { fr: 'Sidoarjo, au sud, est collée à Surabaya mais forme une autre commune : crée-lui une zone à part, et si ton stock est à Jakarta, compare le délai d’envoi avant d’annoncer une livraison rapide.', en: 'Sidoarjo, to the south, touches Surabaya but is a separate regency: give it its own zone, and if your stock is in Jakarta, compare shipping times before promising fast delivery.' } },
  { slug: 'kuala-lumpur', name: 'Kuala Lumpur', country: 'malaisie', big: true, areas: ['Bukit Bintang', 'KLCC', 'Bangsar', 'Mont Kiara', 'Cheras', 'Kepong', 'Setapak', 'Sentul', 'Petaling Jaya', 'Shah Alam'], note: { fr: 'Capitale de la Malaisie, Kuala Lumpur est le cœur de la vallée de Klang, la zone la plus peuplée et la plus connectée du pays.', en: 'Malaysia’s capital, Kuala Lumpur is the heart of the Klang Valley, the country’s most populated and most connected area.' }, tip: { fr: 'Petaling Jaya et Shah Alam sont dans l’État de Selangor, pas à Kuala Lumpur même : sépare KL ville, PJ et Subang, Shah Alam et Klang en zones, et demande le nom de la résidence ou du condo dans l’adresse.', en: 'Petaling Jaya and Shah Alam are in Selangor state, not in Kuala Lumpur itself: split KL city, PJ and Subang, Shah Alam and Klang into zones, and ask for the residence or condo name in the address.' } },
  { slug: 'ho-chi-minh-city', name: 'Hô Chi Minh-Ville', nameEn: 'Ho Chi Minh City', country: 'vietnam', big: true, areas: ['Quận 1', 'Quận 3', 'Quận 7', 'Bình Thạnh', 'Phú Nhuận', 'Tân Bình', 'Gò Vấp', 'Bình Tân', 'Tân Phú', 'Thủ Đức'], note: { fr: 'Capitale économique du Vietnam, Hô Chi Minh-Ville est la plus grande ville du pays et son premier marché du commerce en ligne.', en: 'Vietnam’s economic capital, Ho Chi Minh City is the country’s largest city and its top online shopping market.' }, tip: { fr: 'Les clients se repèrent encore beaucoup avec les anciens noms de quartiers (Quận 1, Bình Thạnh, Thủ Đức…) malgré la réforme administrative : demande le numéro, la rue, le quartier et un repère, et regroupe tes livraisons par secteur.', en: 'Customers still often use the old district names (District 1, Bình Thạnh, Thủ Đức and so on) despite the administrative reform: ask for the house number, street, ward and a landmark, and group deliveries by area.' } },
  { slug: 'hanoi', name: 'Hanoï', nameEn: 'Hanoi', country: 'vietnam', big: true, areas: ['Hoàn Kiếm', 'Ba Đình', 'Đống Đa', 'Hai Bà Trưng', 'Cầu Giấy', 'Thanh Xuân', 'Tây Hồ', 'Long Biên', 'Hoàng Mai', 'Hà Đông'], note: { fr: 'Capitale du Vietnam, Hanoï est le grand marché du nord du pays, avec une forte population d’étudiants et d’employés de bureau.', en: 'Vietnam’s capital, Hanoi is the main market in the north of the country, with a large population of students and office workers.' }, tip: { fr: 'Long Biên est de l’autre côté du fleuve Rouge et Hà Đông loin à l’ouest : fais-en des zones à part, et évite de promettre une livraison le jour même dans les ruelles étroites du vieux quartier aux heures de pointe.', en: 'Long Biên is across the Red River and Hà Đông far to the west: make them separate zones, and avoid promising same-day delivery in the narrow alleys of the Old Quarter at rush hour.' } },
  { slug: 'bangkok', name: 'Bangkok', country: 'thailande', big: true, areas: ['Sukhumvit', 'Silom', 'Sathorn', 'Ratchathewi', 'Chatuchak', 'Lat Phrao', 'Bang Kapi', 'Bang Na', 'Thonburi', 'Nonthaburi'], note: { fr: 'Capitale de la Thaïlande, Bangkok concentre une grande partie de l’activité économique du pays et de ses acheteurs en ligne.', en: 'Thailand’s capital, Bangkok holds a large share of the country’s economic activity and online shoppers.' }, tip: { fr: 'Les embouteillages sont lourds : regroupe tes livraisons par secteur (Sukhumvit et Bang Na, Silom et Sathorn, nord autour de Chatuchak, Thonburi de l’autre côté du fleuve) et demande le nom du soi et du condo dans l’adresse.', en: 'Traffic is heavy: group deliveries by area (Sukhumvit and Bang Na, Silom and Sathorn, the north around Chatuchak, Thonburi across the river) and ask for the soi and condo name in the address.' } },
]
