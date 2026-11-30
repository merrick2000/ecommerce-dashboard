/**
 * Pages pays « vague 3 », Balkans et Moldavie : Albanie, Macédoine du Nord, Bosnie-Herzégovine, Monténégro, Moldavie.
 * Marchés où le paiement à la livraison reste courant (d’où l’absence de `codRare`). Mêmes règles que countries.ts :
 * aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison ; paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_BALKANS: CountryPage[] = [
  {
    slug: 'albanie',
    iso: 'AL',
    name: { fr: 'Albanie', en: 'Albania' },
    inName: 'en Albanie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'ALL', label: { fr: 'lek albanais', en: 'Albanian lek' } },
    cities: ['Tirana', 'Durrës', 'Vlorë', 'Elbasan', 'Shkodër', 'Korçë'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Albanie : paiement à la livraison | Zuri',
      en: 'Sell online in Albania: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Albanie : boutique gratuite en leks, paiement à la livraison, closers, commandes WhatsApp et zones de livraison à Tirana et Durrës.',
      en: 'Sell online in Albania: free store in lek, cash on delivery, closers, WhatsApp orders and delivery zones in Tirana and Durrës.',
    },
    h1: {
      fr: 'Vendre en ligne en Albanie avec le paiement à la livraison',
      en: 'Sell online in Albania with cash on delivery',
    },
    intro: {
      fr: 'En Albanie, la plupart des acheteurs en ligne paient encore le livreur à la réception. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en leks, et tu confirmes chaque commande par appel ou WhatsApp avant l’envoi.',
      en: 'In Albania, most online shoppers still pay the courier on receipt. With Zuri, you build a store that loads fast on phones, your prices show in lek, and you confirm each order by call or WhatsApp before shipping.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison reste le premier moyen de payer un achat en ligne en Albanie, même si la carte progresse. Un audit de la Cour des comptes albanaise (KLSH) publié en 2025 note que les livreurs servent souvent aussi d’agents d’encaissement, et que beaucoup de ventes passent par les pages des vendeurs sur les réseaux sociaux.',
        en: 'Cash on delivery is still the main way to pay for an online purchase in Albania, even though cards are growing. A 2025 audit by Albania’s Supreme State Audit (KLSH) notes that couriers often double as cash collectors, and that many sales go through sellers’ pages on social media.',
      },
      {
        fr: 'Posta Shqiptare propose un pack pour le commerce en ligne : enlèvement chez le vendeur, livraison en 2 heures dans la même ville pour l’urgent, en 24 heures vers les autres villes et en 48 heures en zone rurale, suivi en temps réel et paiement à la livraison par l’acheteur. Des sociétés de coursiers privées livrent aussi les boutiques, surtout autour de Tirana et Durrës.',
        en: 'Posta Shqiptare offers a package for online sellers: pickup at the seller, 2 hour delivery within the same city for urgent parcels, 24 hours to other cities and 48 hours in rural areas, real time tracking and cash on delivery paid by the buyer. Private courier companies also serve online stores, especially around Tirana and Durrës.',
      },
      {
        fr: 'Facebook dépasse largement les 2 millions d’utilisateurs début 2026 et Instagram en compte environ 1,4 million, selon E-commerce Germany. TikTok, suspendu un temps, a été rétabli en 2026. WhatsApp et Messenger servent beaucoup à discuter avec les vendeurs, et les acheteurs albanais cherchent activement les promotions.',
        en: 'Facebook has well over 2 million users in early 2026 and Instagram about 1.4 million, according to E-commerce Germany. TikTok, suspended for a while, was restored in 2026. WhatsApp and Messenger are widely used to talk with sellers, and Albanian shoppers actively look for promotions.',
      },
      {
        fr: 'Les adresses ne sont pas toujours précises, surtout hors du centre des villes : un repère connu et un numéro joignable aident beaucoup le livreur. Les temps forts : le Black Friday, Noël et le Nouvel An, les deux Bajram, et l’été, quand la diaspora revient et que la côte (Durrës, Vlorë, Sarandë) se remplit.',
        en: 'Addresses are not always precise, especially outside city centres: a known landmark and a reachable number help the courier a lot. Key periods: Black Friday, Christmas and New Year, both Bajram holidays, and summer, when the diaspora comes back and the coast (Durrës, Vlorë, Sarandë) fills up.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones dans Zuri : Tirana, Durrës, autres grandes villes (Vlorë, Elbasan, Shkodër, Korçë) et zones rurales, chacune avec son frais et son délai.',
        en: 'Set up zones in Zuri: Tirana, Durrës, other big cities (Vlorë, Elbasan, Shkodër, Korçë) and rural areas, each with its own fee and delay.',
      },
      {
        fr: 'Écris ton formulaire en albanais (« Porosit », « Paguaj në dorëzim ») et ajoute un champ « repère » pour l’adresse. Zuri te laisse renommer les libellés et le bouton.',
        en: 'Write your form in Albanian (“Porosit”, “Paguaj në dorëzim”) and add a “landmark” field for the address. Zuri lets you rename the labels and the button.',
      },
      {
        fr: 'Confirme chaque commande avant l’envoi. Tes closers dans Zuri reçoivent les commandes automatiquement et les passent en confirmée ou injoignable : tu limites les colis refusés.',
        en: 'Confirm every order before shipping. Your closers in Zuri receive orders automatically and mark them confirmed or unreachable: you cut down on refused parcels.',
      },
      {
        fr: 'Dis clairement comment on paie : avec Zuri en Albanie, tes prix s’affichent en leks (ALL) et tu encaisses en paiement à la livraison (toi, ton livreur ou le transporteur encaisse, puis te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri en Albanie.',
        en: 'Be clear about payment: with Zuri in Albania, your prices show in lek (ALL) and you collect cash on delivery (you, your rider or the carrier collects, then pays you back). Online payment is not offered by Zuri in Albania yet.',
      },
      {
        fr: 'Les clients viennent souvent de Facebook et Instagram : installe ton pixel Facebook avec l’API Conversions, et ton pixel TikTok, pour que tes pubs apprennent des vraies commandes.',
        en: 'Customers often come from Facebook and Instagram: set up your Facebook pixel with the Conversions API, and your TikTok pixel, so your ads learn from real orders.',
      },
      {
        fr: 'Les acheteurs aiment les promotions : utilise les codes promo, la popup de sortie de page et les packs 2 ou 3 pièces, surtout avant les fêtes et le Black Friday.',
        en: 'Shoppers love promotions: use promo codes, the exit popup and 2 or 3 piece bundles, especially before the holidays and Black Friday.',
      },
      {
        fr: 'Prépare l’été : la diaspora et les vacanciers commandent depuis la côte. Demande l’adresse exacte du logement et un numéro joignable sur place.',
        en: 'Get ready for summer: the diaspora and holidaymakers order from the coast. Ask for the exact address of the stay and a number reachable on site.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et chaussures, souvent achetés via Instagram et Facebook.', en: 'Clothing and shoes, often bought through Instagram and Facebook.' },
      { fr: 'Cosmétiques, soins et parfums.', en: 'Cosmetics, skin care and perfume.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Objets pratiques pour la maison et la cuisine.', en: 'Practical home and kitchen items.' },
      { fr: 'Articles d’été et de plage, à préparer avant la saison.', en: 'Summer and beach items, to prepare before the season.' },
      { fr: 'Cadeaux pour le Nouvel An et les Bajram.', en: 'Gifts for New Year and the Bajram holidays.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Albanie ?', en: 'Can I take online payments with Zuri in Albania?' },
        a: {
          fr: 'Non. Avec Zuri en Albanie, tu encaisses en paiement à la livraison : toi, ton livreur ou le transporteur encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en Albanie. Si un vendeur demande un acompte, c’est sur son propre compte, en dehors de Zuri.',
          en: 'No. With Zuri in Albania, you collect cash on delivery: you, your rider or the carrier collects at the door and pays you back. Online payment is not offered by Zuri in Albania yet. If a seller asks for a deposit, it goes to their own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Albanie ?', en: 'Which currency are my prices shown in for Albania?' },
        a: {
          fr: 'En leks albanais (ALL). Zuri gère le lek et le propose automatiquement quand tu crées ta boutique en choisissant l’Albanie.',
          en: 'In Albanian lek (ALL). Zuri supports the lek and suggests it automatically when you create your store and pick Albania.',
        },
      },
      {
        q: { fr: 'Quel transporteur choisir pour le paiement à la livraison ?', en: 'Which carrier should I use for cash on delivery?' },
        a: {
          fr: 'Posta Shqiptare a une offre dédiée aux boutiques en ligne avec paiement à la livraison, et des coursiers privés travaillent aussi avec les vendeurs. Compare les frais, le délai de reversement de l’argent et la couverture des zones rurales avant de choisir.',
          en: 'Posta Shqiptare has an offer for online stores with cash on delivery, and private couriers also work with sellers. Compare fees, how fast the money is paid back and rural coverage before you choose.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en albanais ?', en: 'Can I write my store in Albanian?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, texte du bouton et libellés du formulaire peuvent être en albanais. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, button text and form labels can be in Albanian. Zuri’s admin interface itself is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'E-commerce Germany : panorama du e-commerce en Albanie (février 2026)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-albania/' },
      { label: 'Posta Shqiptare : pack de services e-commerce (livraison express, paiement à la livraison)', url: 'https://www.postashqiptare.al/c/161/paketa-e-shrbimeve-e-commerce' },
      { label: 'KLSH : audit « Les achats en ligne en Albanie, les taxes et le service au citoyen » (2025)', url: 'https://klsh.org.al/wp-content/uploads/2025/11/Raporti-final-Blerjet-online-web-.pdf' },
    ],
  },
  {
    slug: 'macedoine-du-nord',
    iso: 'MK',
    name: { fr: 'Macédoine du Nord', en: 'North Macedonia' },
    inName: 'en Macédoine du Nord',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'MKD', label: { fr: 'denar macédonien', en: 'Macedonian denar' } },
    cities: ['Skopje', 'Bitola', 'Kumanovo', 'Prilep', 'Tetovo', 'Ohrid'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Macédoine du Nord : paiement livraison | Zuri',
      en: 'Sell online in North Macedonia: cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Macédoine du Nord : boutique gratuite en denars, paiement à la livraison, closers, Viber et WhatsApp, zones de livraison à Skopje.',
      en: 'Sell online in North Macedonia: free store in denars, cash on delivery, closers, Viber and WhatsApp, delivery zones in Skopje.',
    },
    h1: {
      fr: 'Vendre en ligne en Macédoine du Nord, paiement à la réception',
      en: 'Sell online in North Macedonia, payment on receipt',
    },
    intro: {
      fr: 'En Macédoine du Nord, les acheteurs en ligne paient le plus souvent en espèces à la livraison et préfèrent les vendeurs du pays. Avec Zuri, tu crées une boutique légère, tes prix s’affichent en denars, et tu confirmes chaque commande avant l’envoi.',
      en: 'In North Macedonia, online shoppers usually pay cash on delivery and prefer local sellers. With Zuri, you build a light store, your prices show in denars, and you confirm each order before shipping.',
    },
    market: [
      {
        fr: 'Selon l’agence de presse MIA (novembre 2024), qui rapporte les échanges d’une conférence régionale de l’Association du e-commerce, les acheteurs macédoniens paient en général en espèces à la livraison et préfèrent acheter à des vendeurs du pays. Les achats tournent le plus souvent autour de 50 euros maximum, surtout des vêtements.',
        en: 'According to the MIA news agency (November 2024), reporting from a regional conference of the E-commerce Association, Macedonian shoppers generally pay cash on delivery and prefer to buy from local sellers. Purchases are usually up to about 50 euros, mostly clothing.',
      },
      {
        fr: 'La poste nationale (Пошта на Северна Македонија) propose le service « откупнина » (ОТК) : le colis n’est remis au destinataire qu’après paiement du montant fixé par l’expéditeur, puis l’argent lui est reversé. Des sociétés de coursiers privées font aussi la livraison contre remboursement pour les boutiques en ligne.',
        en: 'The national post (Post of North Macedonia) offers the “otkupnina” (OTK) service: the parcel is handed over only after the recipient pays the amount set by the sender, and the money is then paid back to the sender. Private courier companies also deliver with cash on delivery for online stores.',
      },
      {
        fr: 'Le pays comptait 1 908 points de vente en ligne en avril 2023, selon le rapport de l’Association du e-commerce cité par le cabinet CMS. Facebook et Instagram restent les grands canaux pour trouver des clients, et Viber et WhatsApp servent beaucoup à confirmer une commande.',
        en: 'The country had 1,908 online selling points in April 2023, according to the E-commerce Association report quoted by the law firm CMS. Facebook and Instagram are the main channels to find customers, and Viber and WhatsApp are widely used to confirm an order.',
      },
      {
        fr: 'Le macédonien (en alphabet cyrillique) est la langue principale, et l’albanais est très parlé, notamment à Tetovo et dans l’ouest du pays. Les temps forts : le Black Friday, le Nouvel An, Noël orthodoxe le 7 janvier, la Pâque orthodoxe, les Bajram, et l’été à Ohrid.',
        en: 'Macedonian (in Cyrillic script) is the main language, and Albanian is widely spoken, especially in Tetovo and the west of the country. Key periods: Black Friday, New Year, Orthodox Christmas on 7 January, Orthodox Easter, the Bajram holidays, and summer in Ohrid.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones dans Zuri : Skopje, grandes villes (Bitola, Kumanovo, Prilep, Tetovo, Ohrid) et reste du pays, avec un frais et un délai pour chacune.',
        en: 'Set up zones in Zuri: Skopje, big cities (Bitola, Kumanovo, Prilep, Tetovo, Ohrid) and the rest of the country, with a fee and delay for each.',
      },
      {
        fr: 'Écris ta page dans la langue de tes clients : macédonien (« Нарачај », « Плаќање при достава ») ou albanais selon ta cible. Zuri te laisse renommer les libellés et le bouton.',
        en: 'Write your page in your customers’ language: Macedonian (“Нарачај”, “Плаќање при достава”) or Albanian depending on your audience. Zuri lets you rename the labels and the button.',
      },
      {
        fr: 'Appelle ou écris sur Viber ou WhatsApp à chaque client avant l’envoi. Tes closers dans Zuri passent chaque commande en confirmée ou injoignable.',
        en: 'Call or message each customer on Viber or WhatsApp before shipping. Your closers in Zuri mark each order confirmed or unreachable.',
      },
      {
        fr: 'Sois honnête sur le paiement : avec Zuri en Macédoine du Nord, tes prix s’affichent en denars (MKD) et tu encaisses en paiement à la livraison (le livreur ou la poste encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri en Macédoine du Nord.',
        en: 'Be honest about payment: with Zuri in North Macedonia, your prices show in denars (MKD) and you collect cash on delivery (the courier or the post collects and pays you back). Online payment is not offered by Zuri in North Macedonia yet.',
      },
      {
        fr: 'Les paniers restent modestes : propose des packs 2 ou 3 pièces et la livraison offerte au-dessus d’un montant pour faire monter la commande.',
        en: 'Baskets stay modest: offer 2 or 3 piece bundles and free delivery above a set amount to raise the order value.',
      },
      {
        fr: 'Les clients préfèrent les vendeurs locaux : mets en avant ton stock dans le pays et ton délai court, et affiche les ventes récentes avec la popup de preuve sociale.',
        en: 'Customers prefer local sellers: highlight your stock in the country and your short delay, and show recent sales with the social proof popup.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et chaussures, souvent achetés en ligne.', en: 'Clothing and shoes, often bought online.' },
      { fr: 'Cosmétiques et soins à petit prix.', en: 'Affordable cosmetics and skin care.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Objets pratiques pour la maison.', en: 'Practical home items.' },
      { fr: 'Jouets et produits pour enfants.', en: 'Toys and children’s products.' },
      { fr: 'Cadeaux pour le Nouvel An et les fêtes.', en: 'Gifts for New Year and the holidays.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Macédoine du Nord ?', en: 'Can I take online payments with Zuri in North Macedonia?' },
        a: {
          fr: 'Non. Avec Zuri en Macédoine du Nord, tu encaisses en paiement à la livraison : le livreur, la poste ou toi-même encaissez à la porte. Le paiement en ligne n’est pas encore proposé par Zuri en Macédoine du Nord. Si un vendeur demande un acompte, c’est sur son propre compte, en dehors de Zuri.',
          en: 'No. With Zuri in North Macedonia, you collect cash on delivery: the courier, the post or you collect at the door. Online payment is not offered by Zuri in North Macedonia yet. If a seller asks for a deposit, it goes to their own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Macédoine du Nord ?', en: 'Which currency are my prices shown in for North Macedonia?' },
        a: {
          fr: 'En denars macédoniens (MKD). Zuri gère le denar et le propose automatiquement quand tu crées ta boutique en choisissant la Macédoine du Nord.',
          en: 'In Macedonian denars (MKD). Zuri supports the denar and suggests it automatically when you create your store and pick North Macedonia.',
        },
      },
      {
        q: { fr: 'Comment fonctionne l’envoi contre remboursement à la poste ?', en: 'How does cash on delivery work with the post?' },
        a: {
          fr: 'Avec le service « откупнина », tu indiques le montant à encaisser à l’envoi (avec le formulaire de paiement prévu par la poste). Le colis n’est remis qu’après paiement et l’argent t’est reversé. Demande les tarifs et délais à jour au guichet.',
          en: 'With the “otkupnina” service, you state the amount to collect when you ship (with the payment form the post provides). The parcel is handed over only after payment and the money is paid back to you. Ask for current fees and delays at the counter.',
        },
      },
      {
        q: { fr: 'Ma boutique peut-elle être en macédonien et en albanais ?', en: 'Can my store be in Macedonian and Albanian?' },
        a: {
          fr: 'Tu peux écrire tes fiches produit et ton formulaire dans la langue de ton choix. Si tu vises les deux publics, le plus simple est souvent une boutique par langue, ou des textes courts dans les deux langues. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'You can write product pages and your form in the language you choose. If you target both audiences, the simplest is often one store per language, or short texts in both languages. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'MIA : les acheteurs en ligne macédoniens paient surtout à la livraison (novembre 2024)', url: 'https://mia.mk/story/macedonian-online-buyers-spend-up-to-%E2%82%AC50-use-internet-mostly-for-social-media-and-phone-calls' },
      { label: 'Poste de Macédoine du Nord : services complémentaires, dont l’откупнина (contre remboursement)', url: 'https://www.posta.com.mk/%d0%b4%d0%be%d0%bf%d0%be%d0%bb%d0%bd%d0%b8%d1%82%d0%b5%d0%bb%d0%bd%d0%b8-%d1%83%d1%81%d0%bb%d1%83%d0%b3%d0%b8/' },
      { label: 'CMS : guide du e-commerce en Macédoine du Nord (février 2025)', url: 'https://cms.law/en/int/expert-guides/ecommerce-in-cee/north-macedonia' },
    ],
  },
  {
    slug: 'bosnie-herzegovine',
    iso: 'BA',
    name: { fr: 'Bosnie-Herzégovine', en: 'Bosnia and Herzegovina' },
    inName: 'en Bosnie-Herzégovine',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'BAM', label: { fr: 'mark convertible', en: 'convertible mark' } },
    cities: ['Sarajevo', 'Banja Luka', 'Tuzla', 'Zenica', 'Mostar', 'Bijeljina'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Bosnie-Herzégovine : pouzećem | Zuri',
      en: 'Sell online in Bosnia and Herzegovina: COD store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Bosnie-Herzégovine : boutique gratuite en marks (KM), paiement pouzećem à la livraison, closers, zones à Sarajevo et Banja Luka.',
      en: 'Sell online in Bosnia and Herzegovina: free store in marks (KM), cash on delivery (pouzećem), closers, zones in Sarajevo and Banja Luka.',
    },
    h1: {
      fr: 'Vendre en ligne en Bosnie-Herzégovine avec le paiement pouzećem',
      en: 'Sell online in Bosnia and Herzegovina with cash on delivery',
    },
    intro: {
      fr: 'En Bosnie-Herzégovine, le paiement pouzećem, à la livraison, reste le moyen le plus utilisé pour les achats en ligne, même si la carte gagne du terrain. Avec Zuri, tes prix s’affichent en marks convertibles et tu confirmes chaque commande avant l’envoi.',
      en: 'In Bosnia and Herzegovina, cash on delivery (pouzećem) is still the most used way to pay for online purchases, even though cards are gaining ground. With Zuri, your prices show in convertible marks and you confirm each order before shipping.',
    },
    market: [
      {
        fr: 'Selon la troisième enquête nationale de l’Association du e-commerce de Bosnie-Herzégovine (avril 2025), le paiement à la livraison reste le moyen le plus utilisé, avec 46,4 % en 2024. La carte progresse vite : 43,1 % en 2024, contre 32,8 % en 2023. Tu as donc deux publics, et le paiement à la livraison rassure ceux qui découvrent ta boutique.',
        en: 'According to the third national survey by the E-commerce Association of Bosnia and Herzegovina (April 2025), cash on delivery is still the most used method, at 46.4% in 2024. Cards are growing fast: 43.1% in 2024, up from 32.8% in 2023. So you have two audiences, and cash on delivery reassures people who are new to your store.',
      },
      {
        fr: 'BH Pošta propose une offre pour le commerce en ligne avec paiement pouzećem : l’argent encaissé est versé sur le compte du vendeur, avec une livraison six jours sur sept, du lundi au samedi. EuroExpress, basé à Banja Luka, couvre toutes les villes du pays et a été le premier à installer des casiers à colis (paketomati). Pošte Srpske et HP Mostar livrent aussi dans leurs zones.',
        en: 'BH Pošta has an offer for online sellers with cash on delivery: the money collected is paid into the seller’s account, with delivery six days a week, Monday to Saturday. EuroExpress, based in Banja Luka, covers every town in the country and was the first to install parcel lockers (paketomati). Pošte Srpske and HP Mostar also deliver in their areas.',
      },
      {
        fr: 'Facebook, Instagram et TikTok sont les réseaux utilisés pour vendre, et Facebook Marketplace sert beaucoup pour l’achat et la vente entre particuliers. WhatsApp, Viber et Messenger servent au service client. Les plateformes étrangères (surtout chinoises) attirent aussi beaucoup d’acheteurs.',
        en: 'Facebook, Instagram and TikTok are the networks used to sell, and Facebook Marketplace is widely used for local buying and selling. WhatsApp, Viber and Messenger are used for customer service. Foreign platforms (especially Chinese ones) also attract many shoppers.',
      },
      {
        fr: 'Le pays est découpé en deux entités et le district de Brčko, et chaque transporteur n’y a pas le même réseau : compare la couverture avant de choisir. Les temps forts : le Black Friday, le Nouvel An, Noël catholique et orthodoxe, les Bajram et la rentrée de septembre.',
        en: 'The country is split into two entities and the Brčko district, and carriers do not have the same network everywhere: compare coverage before choosing. Key periods: Black Friday, New Year, Catholic and Orthodox Christmas, the Bajram holidays and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones dans Zuri : Sarajevo, Banja Luka, autres villes (Tuzla, Zenica, Mostar, Bijeljina) et reste du pays, chacune avec son frais et son délai.',
        en: 'Set up zones in Zuri: Sarajevo, Banja Luka, other cities (Tuzla, Zenica, Mostar, Bijeljina) and the rest of the country, each with its own fee and delay.',
      },
      {
        fr: 'Écris ton formulaire en bosnien, croate ou serbe (« Naruči », « Plaćanje pouzećem ») : ces langues se comprennent entre elles. Zuri te laisse renommer les libellés et le bouton.',
        en: 'Write your form in Bosnian, Croatian or Serbian (“Naruči”, “Plaćanje pouzećem”): these languages are mutually understood. Zuri lets you rename the labels and the button.',
      },
      {
        fr: 'Confirme chaque commande sur Viber, WhatsApp ou par appel. Tes closers dans Zuri reçoivent les commandes automatiquement et les passent en confirmée ou injoignable.',
        en: 'Confirm each order on Viber, WhatsApp or by call. Your closers in Zuri receive orders automatically and mark them confirmed or unreachable.',
      },
      {
        fr: 'Dis clairement comment on paie : avec Zuri en Bosnie-Herzégovine, tes prix s’affichent en marks convertibles (BAM, KM) et tu encaisses pouzećem (le transporteur encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri en Bosnie-Herzégovine.',
        en: 'Be clear about payment: with Zuri in Bosnia and Herzegovina, your prices show in convertible marks (BAM, KM) and you collect cash on delivery (the carrier collects and pays you back). Online payment is not offered by Zuri in Bosnia and Herzegovina yet.',
      },
      {
        fr: 'Face aux plateformes étrangères, joue la carte du stock local : livraison rapide, échange simple, numéro WhatsApp visible avec le bouton de Zuri.',
        en: 'Against foreign platforms, play the local stock card: fast delivery, easy exchange, a visible WhatsApp number with Zuri’s button.',
      },
      {
        fr: 'Utilise les packs et la livraison offerte au-dessus d’un montant, et prépare le Black Friday et le Nouvel An avec un compte à rebours et des codes promo.',
        en: 'Use bundles and free delivery above a set amount, and prepare Black Friday and New Year with a countdown timer and promo codes.',
      },
      {
        fr: 'Relance les paniers abandonnés et installe tes pixels Facebook (avec l’API Conversions) et TikTok pour récupérer des ventes.',
        en: 'Recover abandoned carts and set up your Facebook (with the Conversions API) and TikTok pixels to win back sales.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements, chaussures et accessoires de mode.', en: 'Clothing, shoes and fashion accessories.' },
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and skin care, often requested on Instagram and TikTok.' },
      { fr: 'Petit électroménager et objets pratiques pour la maison.', en: 'Small appliances and practical home items.' },
      { fr: 'Accessoires téléphone, auto et petits outils.', en: 'Phone and car accessories and small tools.' },
      { fr: 'Cadeaux pour le Nouvel An, Noël et les Bajram.', en: 'Gifts for New Year, Christmas and the Bajram holidays.' },
      { fr: 'Produits pour bébé et fournitures de rentrée.', en: 'Baby products and back to school supplies.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Bosnie-Herzégovine ?', en: 'Can I take online payments with Zuri in Bosnia and Herzegovina?' },
        a: {
          fr: 'Non. Avec Zuri en Bosnie-Herzégovine, tu encaisses pouzećem, à la livraison : le transporteur ou ton livreur encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en Bosnie-Herzégovine. Si un vendeur demande un acompte ou un virement, c’est sur son propre compte, en dehors de Zuri.',
          en: 'No. With Zuri in Bosnia and Herzegovina, you collect cash on delivery: the carrier or your rider collects and pays you back. Online payment is not offered by Zuri in Bosnia and Herzegovina yet. If a seller asks for a deposit or a transfer, it goes to their own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Bosnie-Herzégovine ?', en: 'Which currency are my prices shown in for Bosnia and Herzegovina?' },
        a: {
          fr: 'En marks convertibles (BAM), notés KM dans le pays. Zuri gère le mark convertible et le propose automatiquement quand tu crées ta boutique en choisissant la Bosnie-Herzégovine.',
          en: 'In convertible marks (BAM), written KM locally. Zuri supports the convertible mark and suggests it automatically when you create your store and pick Bosnia and Herzegovina.',
        },
      },
      {
        q: { fr: 'Quel transporteur choisir pour le paiement pouzećem ?', en: 'Which carrier should I use for cash on delivery?' },
        a: {
          fr: 'Compare BH Pošta, EuroExpress, Pošte Srpske et HP Mostar sur la couverture de tes zones, les frais d’encaissement et le délai de reversement. Demande leurs conditions pour ton volume.',
          en: 'Compare BH Pošta, EuroExpress, Pošte Srpske and HP Mostar on coverage of your zones, collection fees and payout time. Ask for their terms for your volume.',
        },
      },
      {
        q: { fr: 'Beaucoup de clients paient par carte : Zuri est-il adapté ?', en: 'Many customers pay by card: is Zuri a good fit?' },
        a: {
          fr: 'Zuri convient surtout si tes clients commandent depuis Facebook, Instagram ou TikTok et aiment payer à la réception. Les clients qui veulent payer par carte en ligne ne pourront pas le faire avec Zuri dans ce pays pour l’instant : dis-le clairement sur ta page.',
          en: 'Zuri fits best if your customers order from Facebook, Instagram or TikTok and like to pay on receipt. Customers who want to pay by card online cannot do so with Zuri in this country for now: say it clearly on your page.',
        },
      },
    ],
    sources: [
      { label: 'Ecommerce News : enquête nationale sur les achats en ligne en Bosnie-Herzégovine (avril 2025)', url: 'https://ecommercenews.eu/card-payments-getting-more-popular-in-bosnia-and-herzegovina/' },
      { label: 'E-commerce Germany : panorama du e-commerce en Bosnie-Herzégovine (mars 2026)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-bosnia-and-herzegovina/' },
      { label: 'BH Pošta : solution pour le commerce en ligne, avec paiement pouzećem', url: 'https://www.posta.ba/e-trgovina/' },
      { label: 'Delta Planet : présentation des casiers à colis EuroExpress', url: 'https://deltaplanet.ba/shopping/services/euroexpress-brza-posta-paketomat/?lang=en' },
    ],
  },
  {
    slug: 'montenegro',
    iso: 'ME',
    name: { fr: 'Monténégro', en: 'Montenegro' },
    inName: 'au Monténégro',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Podgorica', 'Nikšić', 'Bar', 'Budva', 'Herceg Novi', 'Bijelo Polje'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Monténégro : paiement à la livraison | Zuri',
      en: 'Sell online in Montenegro: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Monténégro : boutique gratuite en euros, paiement pouzećem à la livraison, closers, zones à Podgorica et sur la côte.',
      en: 'Sell online in Montenegro: free store in euros, cash on delivery (pouzećem), closers, zones in Podgorica and on the coast.',
    },
    h1: {
      fr: 'Vendre en ligne au Monténégro, de Podgorica à la côte',
      en: 'Sell online in Montenegro, from Podgorica to the coast',
    },
    intro: {
      fr: 'Au Monténégro, le paiement à la livraison reste très courant pour les achats en ligne. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en euros, et tes clients paient le livreur à la réception.',
      en: 'In Montenegro, cash on delivery is still very common for online purchases. With Zuri, you build a store that loads fast on phones, your prices show in euros, and customers pay the courier on receipt.',
    },
    market: [
      {
        fr: 'Le guide du cabinet CMS (février 2025) note que le paiement à la livraison reste courant au Monténégro, même si les cartes et les virements sont disponibles. Selon une analyse qu’il cite, la vente en ligne pèse environ 6,4 % du commerce de détail : le marché est petit mais en croissance, et la confiance compte beaucoup.',
        en: 'The CMS law firm’s guide (February 2025) notes that cash on delivery is still common in Montenegro, even though cards and transfers are available. According to an analysis it quotes, online sales make up about 6.4% of retail: the market is small but growing, and trust matters a lot.',
      },
      {
        fr: 'Pošta Crne Gore livre les commandes en ligne dans tout le pays le lendemain de l’envoi, et son service Post Express peut encaisser la valeur du colis auprès du destinataire au moment de la livraison. Des coursiers privés livrent aussi les boutiques, surtout entre Podgorica et la côte.',
        en: 'Pošta Crne Gore delivers online orders across the country the day after shipping, and its Post Express service can collect the parcel’s value from the recipient at delivery. Private couriers also serve online stores, especially between Podgorica and the coast.',
      },
      {
        fr: 'Le Monténégro utilise l’euro sans faire partie de l’Union européenne : un produit commandé hors du pays passe la douane, d’où l’intérêt d’un stock local. Facebook et Instagram servent beaucoup à vendre, et Viber et WhatsApp à confirmer les commandes.',
        en: 'Montenegro uses the euro without being in the European Union: a product ordered from outside the country goes through customs, hence the value of local stock. Facebook and Instagram are widely used to sell, and Viber and WhatsApp to confirm orders.',
      },
      {
        fr: 'La côte (Budva, Bar, Herceg Novi, Kotor) vit au rythme du tourisme l’été, et le nord montagneux demande plus de temps de livraison. Les temps forts : le Black Friday, le Nouvel An, Noël orthodoxe et catholique, les Bajram et la saison d’été.',
        en: 'The coast (Budva, Bar, Herceg Novi, Kotor) lives to the rhythm of summer tourism, and the mountainous north takes longer to reach. Key periods: Black Friday, New Year, Orthodox and Catholic Christmas, the Bajram holidays and the summer season.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones dans Zuri : Podgorica, la côte (Budva, Bar, Herceg Novi, Kotor), Nikšić et le nord, chacune avec son frais et son délai.',
        en: 'Set up zones in Zuri: Podgorica, the coast (Budva, Bar, Herceg Novi, Kotor), Nikšić and the north, each with its own fee and delay.',
      },
      {
        fr: 'Écris ton formulaire en monténégrin (« Poruči », « Plaćanje pouzećem ») : il est compris aussi par les clients qui parlent serbe, bosnien ou croate. Zuri te laisse renommer les libellés et le bouton.',
        en: 'Write your form in Montenegrin (“Poruči”, “Plaćanje pouzećem”): customers who speak Serbian, Bosnian or Croatian understand it too. Zuri lets you rename the labels and the button.',
      },
      {
        fr: 'Confirme chaque commande sur Viber, WhatsApp ou par appel : tes closers dans Zuri passent chaque commande en confirmée ou injoignable.',
        en: 'Confirm each order on Viber, WhatsApp or by call: your closers in Zuri mark each order confirmed or unreachable.',
      },
      {
        fr: 'Sois transparent sur le paiement : avec Zuri au Monténégro, tes prix s’affichent en euros et tu encaisses en paiement à la livraison (le livreur ou le transporteur encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri au Monténégro.',
        en: 'Be upfront about payment: with Zuri in Montenegro, your prices show in euros and you collect cash on delivery (the courier or carrier collects and pays you back). Online payment is not offered by Zuri in Montenegro yet.',
      },
      {
        fr: 'L’été, sur la côte, demande l’adresse exacte du logement et un numéro joignable sur place : un vacancier peut partir avant l’arrivée du colis.',
        en: 'In summer on the coast, ask for the exact address of the stay and a number reachable on site: a visitor may leave before the parcel arrives.',
      },
      {
        fr: 'Le marché est petit : soigne tes clients fidèles avec un code promo pour le visiteur de retour et des packs 2 ou 3 pièces.',
        en: 'The market is small: look after loyal customers with a returning visitor promo code and 2 or 3 piece bundles.',
      },
    ],
    productIdeas: [
      { fr: 'Articles d’été et de plage, à préparer avant la saison.', en: 'Summer and beach items, to prepare before the season.' },
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram.', en: 'Cosmetics and skin care, often requested on Instagram.' },
      { fr: 'Vêtements et accessoires de mode.', en: 'Clothing and fashion accessories.' },
      { fr: 'Objets pratiques pour la maison et les locations saisonnières.', en: 'Practical items for homes and holiday rentals.' },
      { fr: 'Accessoires téléphone et voiture.', en: 'Phone and car accessories.' },
      { fr: 'Cadeaux pour le Nouvel An et les fêtes.', en: 'Gifts for New Year and the holidays.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Monténégro ?', en: 'Can I take online payments with Zuri in Montenegro?' },
        a: {
          fr: 'Non. Avec Zuri au Monténégro, tu encaisses en paiement à la livraison : le livreur ou le transporteur encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri au Monténégro. Si un vendeur demande un acompte, c’est sur son propre compte, en dehors de Zuri.',
          en: 'No. With Zuri in Montenegro, you collect cash on delivery: the courier or carrier collects at the door and pays you back. Online payment is not offered by Zuri in Montenegro yet. If a seller asks for a deposit, it goes to their own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix au Monténégro ?', en: 'Which currency are my prices shown in for Montenegro?' },
        a: {
          fr: 'En euros (EUR), la monnaie utilisée au Monténégro. Zuri gère l’euro et le propose automatiquement quand tu crées ta boutique en choisissant le Monténégro.',
          en: 'In euros (EUR), the currency used in Montenegro. Zuri supports the euro and suggests it automatically when you create your store and pick Montenegro.',
        },
      },
      {
        q: { fr: 'Quel transporteur pour encaisser à la livraison ?', en: 'Which carrier can collect payment on delivery?' },
        a: {
          fr: 'Le service Post Express de Pošta Crne Gore peut encaisser la valeur du colis auprès du destinataire, et des coursiers privés le font aussi. Compare les frais, le délai de reversement et la couverture du nord avant de choisir.',
          en: 'Pošta Crne Gore’s Post Express service can collect the parcel’s value from the recipient, and private couriers do too. Compare fees, payout time and coverage of the north before you choose.',
        },
      },
      {
        q: { fr: 'Puis-je vendre depuis la Serbie ou la Croatie vers le Monténégro ?', en: 'Can I sell from Serbia or Croatia to Montenegro?' },
        a: {
          fr: 'C’est possible, mais le colis passe la douane, ce qui rallonge les délais et peut faire monter les refus en paiement à la livraison. Un petit stock au Monténégro marche bien mieux.',
          en: 'It is possible, but the parcel goes through customs, which adds delay and can push refusals up with cash on delivery. A small stock in Montenegro works much better.',
        },
      },
    ],
    sources: [
      { label: 'CMS : guide du e-commerce au Monténégro (février 2025)', url: 'https://cms.law/en/int/expert-guides/ecommerce-in-cee/montenegro' },
      { label: 'Pošta Crne Gore : Post Express en Crna Gora, encaissement de la valeur du colis à la livraison', url: 'https://www.postacg.me/usluge/express-usluge/crna-gora/' },
      { label: 'Pošta Crne Gore : livraison des commandes en ligne', url: 'https://www.postacg.me/usluge/express-usluge/dostava-onlajn-porudzbi/' },
    ],
  },
  {
    slug: 'moldavie',
    iso: 'MD',
    name: { fr: 'Moldavie', en: 'Moldova' },
    inName: 'en Moldavie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'MDL', label: { fr: 'leu moldave', en: 'Moldovan leu' } },
    cities: ['Chișinău', 'Bălți', 'Cahul', 'Ungheni', 'Orhei', 'Comrat'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Moldavie : paiement à la livraison | Zuri',
      en: 'Sell online in Moldova: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Moldavie : boutique gratuite en lei, paiement à la livraison, closers qui confirment chaque commande, zones à Chișinău et Bălți.',
      en: 'Sell online in Moldova: free store in lei, cash on delivery, closers who confirm every order, delivery zones in Chișinău and Bălți.',
    },
    h1: {
      fr: 'Vendre en ligne en Moldavie avec le paiement à la livraison',
      en: 'Sell online in Moldova with cash on delivery',
    },
    intro: {
      fr: 'En Moldavie, la plupart des achats en ligne de produits se paient à la livraison, en espèces ou par carte au livreur. Avec Zuri, tu montes une boutique rapide, tes prix s’affichent en lei moldaves, et tes closers confirment chaque commande avant l’envoi.',
      en: 'In Moldova, most online product purchases are paid on delivery, in cash or by card to the courier. With Zuri, you build a fast store, your prices show in Moldovan lei, and your closers confirm each order before shipping.',
    },
    market: [
      {
        fr: 'Selon l’étude d’AmCham Moldova (novembre 2025), le paiement à la livraison, en espèces ou par carte, représentait 65,4 % de la valeur des achats en ligne de produits en 2024, contre 11,9 % pour la carte en ligne. L’étude explique que beaucoup de clients préfèrent payer après avoir vu la marchandise, et que les vendeurs ont souvent un service d’appel pour confirmer les commandes.',
        en: 'According to AmCham Moldova’s study (November 2025), payment on delivery, in cash or by card, made up 65.4% of the value of online product purchases in 2024, against 11.9% for online card payments. The study explains that many customers prefer to pay after seeing the goods, and that sellers often run a call team to confirm orders.',
      },
      {
        fr: 'Nova Post, Poșta Moldovei et Fan Courier proposent l’encaissement pour le compte des vendeurs. Nova Post offre aussi le retrait en agence, en casier (poștomat) et en point relais. À Chișinău, beaucoup de boutiques livrent encore elles-mêmes ou font retirer les commandes en magasin. Le service de paiement instantané Mia, lancé à l’automne 2024, commence à se répandre.',
        en: 'Nova Post, Poșta Moldovei and Fan Courier offer cash collection on behalf of sellers. Nova Post also offers pickup at branches, parcel lockers (poștomat) and pickup points. In Chișinău, many stores still deliver themselves or let customers collect in store. The Mia instant payment service, launched in autumn 2024, is starting to spread.',
      },
      {
        fr: 'Chișinău pèse 62 % de l’audience du e-commerce et les clients roumanophones en représentent 66 %, selon AmCham : prévois des textes en roumain, et en russe si tu vises aussi les russophones. Facebook dépasse 2 millions d’utilisateurs fin 2025 et Instagram en compte environ 1,17 million, selon E-commerce Germany.',
        en: 'Chișinău accounts for 62% of the e-commerce audience and Romanian speakers for 66%, according to AmCham: plan texts in Romanian, and in Russian if you also target Russian speakers. Facebook has over 2 million users at the end of 2025 and Instagram about 1.17 million, according to E-commerce Germany.',
      },
      {
        fr: 'Les plateformes étrangères à bas prix attirent beaucoup d’acheteurs, ce qui pousse les vendeurs locaux à miser sur la rapidité et le contact. Les temps forts : le Black Friday, Noël (le 25 décembre et le 7 janvier), le Nouvel An, le Mărțișor le 1er mars, le 8 mars et Pâques.',
        en: 'Low cost foreign platforms attract many shoppers, which pushes local sellers to bet on speed and personal contact. Key periods: Black Friday, Christmas (25 December and 7 January), New Year, Mărțișor on 1 March, 8 March and Easter.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones dans Zuri : Chișinău (livraison par toi ou ton livreur), Bălți et les autres villes (par transporteur), et le reste du pays, chacune avec son frais et son délai.',
        en: 'Set up zones in Zuri: Chișinău (delivered by you or your rider), Bălți and other towns (by carrier), and the rest of the country, each with its own fee and delay.',
      },
      {
        fr: 'Écris ton formulaire en roumain (« Comandă », « Plata la livrare ») ou en russe (« Заказать ») selon ta clientèle. Zuri te laisse renommer les libellés et le bouton.',
        en: 'Write your form in Romanian (“Comandă”, “Plata la livrare”) or Russian (“Заказать”) depending on your customers. Zuri lets you rename the labels and the button.',
      },
      {
        fr: 'Les commandes changent souvent avant la livraison : confirme vite chaque commande. Tes closers dans Zuri reçoivent les commandes automatiquement et les passent en confirmée ou injoignable.',
        en: 'Orders often change before delivery: confirm each order quickly. Your closers in Zuri receive orders automatically and mark them confirmed or unreachable.',
      },
      {
        fr: 'Dis clairement comment on paie : avec Zuri en Moldavie, tes prix s’affichent en lei (MDL) et tu encaisses à la livraison (toi, ton livreur ou le transporteur encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri en Moldavie.',
        en: 'Be clear about payment: with Zuri in Moldova, your prices show in lei (MDL) and you collect on delivery (you, your rider or the carrier collects and pays you back). Online payment is not offered by Zuri in Moldova yet.',
      },
      {
        fr: 'Affiche un stock limité seulement s’il est réel, et tiens-le à jour : en Moldavie, les commandes annulées faute de stock découragent les clients.',
        en: 'Show limited stock only when it is real, and keep it up to date: in Moldova, orders cancelled for lack of stock put customers off.',
      },
      {
        fr: 'Prépare le Mărțișor, le 8 mars et le Nouvel An avec des packs cadeaux, un compte à rebours et un code promo contre le numéro WhatsApp.',
        en: 'Prepare Mărțișor, 8 March and New Year with gift bundles, a countdown timer and a promo code in exchange for a WhatsApp number.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok, et relance les paniers abandonnés.',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels, and recover abandoned carts.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, un segment en forte croissance selon AmCham.', en: 'Cosmetics and skin care, a fast growing segment according to AmCham.' },
      { fr: 'Cadeaux et coffrets, surtout pour le Mărțișor, le 8 mars et les fêtes.', en: 'Gifts and gift sets, especially for Mărțișor, 8 March and the holidays.' },
      { fr: 'Petit électroménager et accessoires pour la maison.', en: 'Small appliances and home accessories.' },
      { fr: 'Vêtements et accessoires de mode.', en: 'Clothing and fashion accessories.' },
      { fr: 'Accessoires téléphone et gadgets.', en: 'Phone accessories and gadgets.' },
      { fr: 'Produits pour enfants et jouets.', en: 'Children’s products and toys.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Moldavie ?', en: 'Can I take online payments with Zuri in Moldova?' },
        a: {
          fr: 'Non. Avec Zuri en Moldavie, tu encaisses à la livraison : toi, ton livreur ou le transporteur encaisse et te reverse l’argent. Selon le transporteur, le client peut parfois payer le livreur par carte, mais c’est un service du transporteur. Le paiement en ligne n’est pas encore proposé par Zuri en Moldavie.',
          en: 'No. With Zuri in Moldova, you collect on delivery: you, your rider or the carrier collects and pays you back. Depending on the carrier, customers can sometimes pay the courier by card, but that is the carrier’s service. Online payment is not offered by Zuri in Moldova yet.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Moldavie ?', en: 'Which currency are my prices shown in for Moldova?' },
        a: {
          fr: 'En lei moldaves (MDL). Zuri gère le leu moldave et le propose automatiquement quand tu crées ta boutique en choisissant la Moldavie.',
          en: 'In Moldovan lei (MDL). Zuri supports the Moldovan leu and suggests it automatically when you create your store and pick Moldova.',
        },
      },
      {
        q: { fr: 'Quels transporteurs encaissent à la livraison en Moldavie ?', en: 'Which carriers collect payment on delivery in Moldova?' },
        a: {
          fr: 'Nova Post, Poșta Moldovei et Fan Courier proposent l’encaissement pour le compte des vendeurs. Compare leurs frais, leur délai de reversement et leur réseau de points de retrait avant de choisir.',
          en: 'Nova Post, Poșta Moldovei and Fan Courier offer cash collection on behalf of sellers. Compare their fees, payout time and pickup network before you choose.',
        },
      },
      {
        q: { fr: 'Ma boutique doit-elle être en roumain ou en russe ?', en: 'Should my store be in Romanian or Russian?' },
        a: {
          fr: 'Le roumain touche la majorité des acheteurs en ligne, et le russe reste utile pour une partie de la clientèle. Tu peux écrire tes fiches et ton formulaire dans la langue de ton choix. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Romanian reaches most online shoppers, and Russian is still useful for part of the customer base. You can write your product pages and form in the language you choose. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'AmCham Moldova : le marché du e-commerce en Moldavie en 2025 (novembre 2025)', url: 'https://www.amcham.md/st_files/2025/11/25/eCommerce%20Market%20in%20Moldova%20in%202025.pdf' },
      { label: 'E-commerce Germany : panorama du e-commerce en Moldavie (mars 2026)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-moldova/' },
      { label: 'Nova Post Moldova : services, remboursement (ramburs), casiers et points relais', url: 'https://novapost.com/ro-md/' },
    ],
  },
]

export const DELIVERY_W3_BALKANS: Record<string, L10n> = {
  albanie: {
    fr: 'En Albanie, Posta Shqiptare propose aux boutiques en ligne la livraison express avec paiement à la livraison, et des coursiers privés livrent aussi, surtout autour de Tirana et Durrës. Les zones rurales demandent plus de délai et un repère précis.',
    en: 'In Albania, Posta Shqiptare offers online stores express delivery with cash on delivery, and private couriers also deliver, especially around Tirana and Durrës. Rural areas take longer and need a precise landmark.',
  },
  'macedoine-du-nord': {
    fr: 'En Macédoine du Nord, la poste nationale livre contre remboursement avec son service « откупнина », et des coursiers privés encaissent aussi à la livraison pour les boutiques en ligne.',
    en: 'In North Macedonia, the national post delivers with cash on delivery through its “otkupnina” service, and private couriers also collect on delivery for online stores.',
  },
  'bosnie-herzegovine': {
    fr: 'En Bosnie-Herzégovine, BH Pošta livre les boutiques en ligne avec paiement pouzećem et verse l’argent sur le compte du vendeur, et EuroExpress couvre tout le pays, avec des casiers à colis. Compare la couverture de chaque transporteur selon l’entité.',
    en: 'In Bosnia and Herzegovina, BH Pošta delivers for online stores with cash on delivery and pays the money into the seller’s account, and EuroExpress covers the whole country, with parcel lockers. Compare each carrier’s coverage by entity.',
  },
  montenegro: {
    fr: 'Au Monténégro, Pošta Crne Gore livre les commandes en ligne le lendemain dans tout le pays et son service Post Express peut encaisser la valeur du colis à la livraison. Le nord montagneux et la côte en été demandent plus d’organisation.',
    en: 'In Montenegro, Pošta Crne Gore delivers online orders the next day across the country and its Post Express service can collect the parcel’s value on delivery. The mountainous north and the coast in summer need more planning.',
  },
  moldavie: {
    fr: 'En Moldavie, Nova Post, Poșta Moldovei et Fan Courier encaissent à la livraison pour les vendeurs, et Nova Post propose aussi casiers et points relais. À Chișinău, beaucoup de boutiques livrent elles-mêmes.',
    en: 'In Moldova, Nova Post, Poșta Moldovei and Fan Courier collect payment on delivery for sellers, and Nova Post also offers lockers and pickup points. In Chișinău, many stores deliver themselves.',
  },
}

export const CITIES_W3_BALKANS: CityData[] = [
  { slug: 'tirana', name: 'Tirana', country: 'albanie', big: true, areas: ['Qendër', 'Blloku', 'Don Bosko', 'Laprakë', 'Kombinat', 'Ali Demi', 'Selitë', 'Yzberisht', 'Fresku', 'Kamëz'], note: { fr: 'Capitale de l’Albanie, Tirana concentre une grande partie de la population, des entreprises et des acheteurs en ligne du pays.', en: 'Albania’s capital, Tirana is home to a large part of the country’s population, businesses and online shoppers.' }, tip: { fr: 'Les adresses manquent parfois de précision : ajoute un champ « repère » au formulaire et sépare le centre (Qendër, Blloku) des quartiers périphériques comme Kamëz et Yzberisht, où le délai est plus long.', en: 'Addresses sometimes lack detail: add a “landmark” field to the form and separate the centre (Qendër, Blloku) from outer areas such as Kamëz and Yzberisht, where delivery takes longer.' } },
  { slug: 'skopje', name: 'Skopje', country: 'macedoine-du-nord', big: true, areas: ['Centar', 'Karpoš', 'Aerodrom', 'Kisela Voda', 'Čair', 'Gazi Baba', 'Butel', 'Gjorče Petrov', 'Šuto Orizari', 'Saraj'], note: { fr: 'Capitale et première ville de Macédoine du Nord, Skopje réunit une grande partie de l’activité économique et des acheteurs en ligne du pays.', en: 'North Macedonia’s capital and largest city, Skopje gathers a large part of the country’s economic activity and online shoppers.' }, tip: { fr: 'Le Vardar coupe la ville en deux : regroupe tes tournées par rive, et prévois une zone à part pour les communes éloignées comme Saraj et Šuto Orizari.', en: 'The Vardar river splits the city: group rounds by river bank, and set a separate zone for outlying municipalities such as Saraj and Šuto Orizari.' } },
  { slug: 'sarajevo', name: 'Sarajevo', country: 'bosnie-herzegovine', big: true, areas: ['Stari Grad', 'Centar', 'Novo Sarajevo', 'Novi Grad', 'Ilidža', 'Vogošća', 'Hadžići', 'Ilijaš', 'Istočno Sarajevo'], note: { fr: 'Capitale de la Bosnie-Herzégovine, Sarajevo est le premier centre économique du pays et un marché important pour les boutiques en ligne.', en: 'The capital of Bosnia and Herzegovina, Sarajevo is the country’s main economic centre and a key market for online stores.' }, tip: { fr: 'La ville s’étire dans une vallée d’est en ouest : sépare le centre (Stari Grad, Centar, Novo Sarajevo) de l’ouest (Novi Grad, Ilidža) et des communes plus loin comme Vogošća, Hadžići ou Ilijaš.', en: 'The city stretches east to west along a valley: separate the centre (Stari Grad, Centar, Novo Sarajevo) from the west (Novi Grad, Ilidža) and further towns such as Vogošća, Hadžići or Ilijaš.' } },
  { slug: 'banja-luka', name: 'Banja Luka', country: 'bosnie-herzegovine', big: true, areas: ['Centar', 'Borik', 'Starčevica', 'Lauš', 'Obilićevo', 'Rosulje', 'Paprikovac', 'Mejdan', 'Lazarevo', 'Budžak'], note: { fr: 'Deuxième ville de Bosnie-Herzégovine et centre administratif de la Republika Srpska, Banja Luka est aussi le siège de plusieurs sociétés de livraison.', en: 'The second city of Bosnia and Herzegovina and the administrative centre of Republika Srpska, Banja Luka is also home to several delivery companies.' }, tip: { fr: 'Fais une zone pour le centre et les quartiers proches (Borik, Starčevica, Mejdan), et une autre pour les quartiers plus éloignés comme Lazarevo ou Budžak.', en: 'Make one zone for the centre and nearby districts (Borik, Starčevica, Mejdan), and another for further districts such as Lazarevo or Budžak.' } },
  { slug: 'podgorica', name: 'Podgorica', country: 'montenegro', big: true, areas: ['Centar', 'Stara Varoš', 'Preko Morače', 'Blok 5', 'Zabjelo', 'Konik', 'Tološi', 'Gorica', 'Masline', 'Momišići'], note: { fr: 'Capitale et première ville du Monténégro, Podgorica est le centre administratif et commercial du pays, à mi-chemin entre la côte et le nord.', en: 'Montenegro’s capital and largest city, Podgorica is the country’s administrative and trading centre, halfway between the coast and the north.' }, tip: { fr: 'Livre toi-même dans Podgorica si tu peux, et passe par un transporteur pour la côte et le nord, avec un délai et un frais à part dans tes zones.', en: 'Deliver yourself within Podgorica if you can, and use a carrier for the coast and the north, with a separate delay and fee in your zones.' } },
  { slug: 'chisinau', name: 'Chișinău', nameEn: 'Chisinau', country: 'moldavie', big: true, areas: ['Centru', 'Botanica', 'Buiucani', 'Ciocana', 'Râșcani', 'Telecentru', 'Sculeni', 'Durlești', 'Codru', 'Stăuceni'], note: { fr: 'Capitale de la Moldavie, Chișinău pèse 62 % de l’audience du e-commerce du pays selon AmCham, et beaucoup de boutiques y livrent avec leurs propres livreurs.', en: 'Moldova’s capital, Chișinău accounts for 62% of the country’s e-commerce audience according to AmCham, and many stores deliver there with their own couriers.' }, tip: { fr: 'Fais tes zones par secteur (Centru, Botanica, Buiucani, Ciocana, Râșcani) et une zone à part pour les communes autour comme Durlești, Codru ou Stăuceni. Propose aussi le retrait chez toi.', en: 'Build zones by sector (Centru, Botanica, Buiucani, Ciocana, Râșcani) and a separate zone for surrounding towns such as Durlești, Codru or Stăuceni. Offer pickup at your place too.' } },
]
