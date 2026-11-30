/**
 * Pages pays « vague 2 », Europe de l’Est : Roumanie, Pologne, Tchéquie, Hongrie, Bulgarie.
 * Grands marchés du paiement à la livraison hors d’Afrique. Mêmes règles que countries.ts :
 * aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison ; paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

const YOUR_EUROPE = { label: 'Your Europe (Union européenne) : droit de rétractation de 14 jours pour les achats en ligne', url: 'https://europa.eu/youreurope/citizens/consumers/shopping/returns/index_en.htm' }

export const COUNTRIES_W2_EUROPE_EST: CountryPage[] = [
  {
    slug: 'roumanie',
    iso: 'RO',
    name: { fr: 'Roumanie', en: 'Romania' },
    inName: 'en Roumanie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'RON', label: { fr: 'leu roumain (RON)', en: 'Romanian leu (RON)' } },
    cities: ['Bucarest', 'Cluj-Napoca', 'Timișoara', 'Iași', 'Constanța', 'Brașov'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Roumanie : paiement à la livraison | Zuri',
      en: 'Sell online in Romania: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Roumanie : boutique gratuite, prix en lei, paiement à la livraison (ramburs) via Fan Courier ou Sameday, closers et pixels.',
      en: 'Sell online in Romania: free store, prices in lei, cash on delivery (ramburs) with Fan Courier or Sameday, a confirmation team and Facebook/TikTok pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Roumanie, de Bucarest à Cluj-Napoca',
      en: 'Sell online in Romania, from Bucharest to Cluj-Napoca',
    },
    intro: {
      fr: 'En Roumanie, le paiement à la livraison, le « ramburs », fait partie des habitudes d’achat en ligne : beaucoup de clients préfèrent payer le coursier quand le colis arrive. Avec Zuri, tu montes une boutique rapide en lei, tu reçois tes commandes en paiement à la livraison, ton équipe les confirme et la société de livraison encaisse pour toi.',
      en: 'In Romania, cash on delivery, called “ramburs”, is part of how people shop online: many customers prefer to pay the courier when the parcel arrives. With Zuri you build a fast store priced in lei, take cash on delivery orders, let your team confirm them and have the delivery company collect for you.',
    },
    market: [
      {
        fr: 'Le ramburs reste un pilier du e-commerce roumain. La base de données ECDB classe le paiement à la livraison comme le premier moyen de paiement proposé par les boutiques en ligne du pays en 2025, même si la carte progresse nettement, surtout chez les clients des grandes villes. Pour un premier achat chez une boutique inconnue, beaucoup de Roumains choisissent encore de payer à la porte, en espèces ou par carte auprès du coursier.',
        en: 'Ramburs is still a pillar of Romanian e-commerce. The ECDB database ranks cash on delivery as the top payment method offered by the country’s online stores in 2025, even though cards are clearly growing, especially among big city shoppers. For a first order from a store they do not know, many Romanians still choose to pay at the door, in cash or by card with the courier.',
      },
      {
        fr: 'Les sociétés de livraison sont bien rodées au ramburs : Fan Courier est le transporteur proposé par le plus grand nombre de boutiques selon ECDB, à côté de Sameday, Cargus, DPD et GLS. Elles encaissent à la porte et reversent l’argent au vendeur. Les casiers ont explosé : easybox de Sameday, FANbox de Fan Courier, les lockers et points Ship & Go de Cargus. Selon le régulateur ANCOM, cité par Forbes România, les casiers automatiques ont traité environ 19 % des colis reçus dans le pays en 2024. Un colis en ramburs peut aussi aller en casier, le client payant alors en général par carte au casier ou dans l’application du transporteur.',
        en: 'Delivery companies are used to ramburs: Fan Courier is the carrier offered by the most stores according to ECDB, alongside Sameday, Cargus, DPD and GLS. They collect at the door and pay the seller back. Lockers have boomed: Sameday’s easybox, Fan Courier’s FANbox, Cargus lockers and Ship & Go points. According to the regulator ANCOM, quoted by Forbes România, automated lockers handled about 19% of parcels received in the country in 2024. A ramburs parcel can also go to a locker, where the customer usually pays by card at the machine or in the carrier’s app.',
      },
      {
        fr: 'Les adresses sont numérotées et les codes postaux fiables, donc le livreur trouve la rue sans mal. Les vrais blocages sont ailleurs : l’étage, le numéro d’appartement, l’interphone, le bloc et la cage d’escalier dans les grands ensembles (« bloc », « scara »). Un client absent ou injoignable, c’est un colis qui repart. Comme partout dans l’Union européenne, le client qui achète à distance chez un professionnel a en principe 14 jours pour se rétracter : prévois ces retours dans tes calculs.',
        en: 'Addresses are numbered and postcodes are reliable, so the courier finds the street easily. The real blockers are elsewhere: the floor, the flat number, the intercom, and the block and staircase in large housing estates (“bloc”, “scara”). An absent or unreachable customer means a parcel going back. As everywhere in the European Union, a customer buying at a distance from a business generally has 14 days to withdraw: factor these returns into your numbers.',
      },
      {
        fr: 'Les clients découvrent les produits sur Facebook, Instagram et TikTok, et WhatsApp sert beaucoup pour poser une question avant de commander. Une page en roumain, avec des prix en lei bien visibles, rassure bien plus qu’un texte traduit. Les temps forts : le Black Friday, que eMAG lance tôt (le 6 novembre en 2026), Noël, le 1er mars avec le Mărțișor puis le 8 mars, fête des femmes, Pâques orthodoxes, la Saint-Valentin et Dragobete (24 février), et la rentrée de septembre.',
        en: 'Customers discover products on Facebook, Instagram and TikTok, and WhatsApp is widely used to ask a question before ordering. A page in Romanian, with prices in lei clearly shown, reassures far more than translated text. Peak moments: Black Friday, which eMAG starts early (6 November in 2026), Christmas, 1 March with Mărțișor then 8 March, Women’s Day, Orthodox Easter, Valentine’s Day and Dragobete (24 February), and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones de livraison dans Zuri : Bucarest, l’Ilfov autour de la capitale, les grandes villes (Cluj-Napoca, Timișoara, Iași, Constanța, Brașov) et « reste du pays », avec un prix par zone, et la livraison offerte au-dessus d’un montant pour pousser le panier.',
        en: 'Set up delivery zones in Zuri: Bucharest, Ilfov around the capital, the big cities (Cluj-Napoca, Timișoara, Iași, Constanța, Brașov) and “rest of the country”, with a price per zone, plus free delivery above a set amount to lift the basket.',
      },
      {
        fr: 'Mets tes closers dans Zuri : les commandes leur sont attribuées automatiquement, et chacun passe la commande en confirmée ou injoignable après un appel en roumain. Confirme le prix total en lei et la date de passage du coursier.',
        en: 'Add your closers in Zuri: orders are assigned to them automatically, and each one marks the order as confirmed or unreachable after a call in Romanian. Confirm the total price in lei and when the courier will come.',
      },
      {
        fr: 'Renomme les libellés du formulaire de commande en roumain et demande clairement le bloc, la cage d’escalier, l’étage, l’appartement et l’interphone dans le champ adresse. Ce sont ces détails qui font rater une livraison, pas la rue.',
        en: 'Rename the order form labels in Romanian and clearly ask for block, staircase, floor, flat and intercom in the address field. These details are what make a delivery fail, not the street.',
      },
      {
        fr: 'Point paiement, en toute honnêteté : avec Zuri en Roumanie, tes prix s’affichent en lei et tu encaisses en paiement à la livraison. La société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas proposé par Zuri dans ce pays pour l’instant.',
        en: 'An honest word on payment: with Zuri in Romania, your prices show in lei and you collect cash on delivery. The delivery company collects at the door and pays you back. Zuri does not offer online payment in this country for now.',
      },
      {
        fr: 'Prépare le 1er mars et le 8 mars dès février : bijoux, petits cadeaux et coffrets se vendent en packs. Utilise le compte à rebours et le stock limité de Zuri pour les derniers jours avant la fête.',
        en: 'Get ready for 1 March and 8 March in February: jewellery, small gifts and gift sets sell well in bundles. Use Zuri’s countdown timer and limited stock for the last days before the celebration.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et optimise tes campagnes sur les achats. Pendant le Black Friday, les enchères grimpent : vise des offres claires plutôt que des remises floues.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and optimize campaigns for purchases. Ad prices climb around Black Friday: go for clear offers rather than vague discounts.',
      },
      {
        fr: 'Relance les paniers abandonnés et suis ton taux de livraison par zone. Si une zone renvoie trop de colis, ajoute une confirmation WhatsApp en plus de l’appel ou relève le frais de livraison.',
        en: 'Follow up abandoned carts and track your delivery rate per zone. If one zone sends back too many parcels, add a WhatsApp confirmation on top of the call or raise the delivery fee.',
      },
    ],
    productIdeas: [
      { fr: 'Bijoux, petits cadeaux et coffrets pour le Mărțișor, le 8 mars et la Saint-Valentin.', en: 'Jewellery, small gifts and gift sets for Mărțișor, 8 March and Valentine’s Day.' },
      { fr: 'Produits de beauté et de soin, souvent commandés en paiement à la livraison.', en: 'Beauty and skincare products, often ordered with cash on delivery.' },
      { fr: 'Petits appareils de cuisine et ustensiles, qui se montrent bien en vidéo.', en: 'Small kitchen appliances and tools, which show well on video.' },
      { fr: 'Accessoires auto et outillage pour la maison, souvent demandés hors des grandes villes.', en: 'Car accessories and home tools, often requested outside the big cities.' },
      { fr: 'Décorations et cadeaux de Noël, à préparer dès octobre.', en: 'Christmas decorations and gifts, to prepare from October.' },
      { fr: 'Articles pour bébé et jouets éducatifs.', en: 'Baby products and educational toys.' },
      { fr: 'Fournitures et sacs de rentrée pour septembre.', en: 'School supplies and bags for September.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Roumanie ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Romania? Which payment methods?' },
        a: {
          fr: 'Pas pour l’instant : en Roumanie, Zuri fonctionne en paiement à la livraison. Le client paie le coursier (en espèces, ou par carte quand la société de livraison le permet) et la société de livraison te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays.',
          en: 'Not for now: in Romania, Zuri works with cash on delivery. The customer pays the courier (in cash, or by card when the delivery company allows it) and the delivery company pays you back. Zuri does not offer online payment in this country yet.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Roumanie ?', en: 'Which currency are my prices shown in for Romania?' },
        a: {
          fr: 'En lei roumains (RON). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour la Roumanie. Tes clients voient donc le montant exact à payer au coursier.',
          en: 'In Romanian lei (RON). Zuri handles this currency and suggests it automatically when you create your store for Romania. Your customers see the exact amount to pay the courier.',
        },
      },
      {
        q: { fr: 'Quelle société de livraison choisir pour le ramburs en Roumanie ?', en: 'Which delivery company should I use for ramburs in Romania?' },
        a: {
          fr: 'Fan Courier, Sameday, Cargus, DPD et GLS proposent tous le ramburs. Compare le délai, le frais de ramburs, la fréquence de reversement de l’argent et la présence de casiers (easybox, FANbox, Ship & Go) dans les villes où tu vends le plus.',
          en: 'Fan Courier, Sameday, Cargus, DPD and GLS all offer ramburs. Compare delivery time, the ramburs fee, how often they pay you back and whether they have lockers (easybox, FANbox, Ship & Go) in the cities where you sell most.',
        },
      },
      {
        q: { fr: 'Comment limiter les colis refusés en Roumanie ?', en: 'How do I reduce refused parcels in Romania?' },
        a: {
          fr: 'Appelle vite, confirme le total en lei, l’adresse complète avec bloc, étage et appartement, et le jour de livraison. Envoie un récapitulatif sur WhatsApp. Dans Zuri, suis les statuts injoignable et retournée pour repérer les produits ou les zones à problème.',
          en: 'Call fast, confirm the total in lei, the full address with block, floor and flat, and the delivery day. Send a WhatsApp summary. In Zuri, follow the unreachable and returned statuses to spot problem products or zones.',
        },
      },
      {
        q: { fr: 'Existe-t-il une boutique en ligne gratuite pour vendre en Roumanie ?', en: 'Is there a free online store builder to sell in Romania?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies ta pub, ta livraison et les frais de ramburs de ton transporteur.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You pay for your ads, your delivery and your carrier’s ramburs fees.',
        },
      },
    ],
    sources: [
      { label: 'ECDB : e-commerce en Roumanie, premier transporteur et premier moyen de paiement des boutiques (2025)', url: 'https://ecdb.com/resources/sample-data/market/ro/all' },
      { label: 'Forbes România : chiffres ANCOM sur les casiers automatiques en 2024 (septembre 2026)', url: 'https://www.forbes.ro/?p=518750' },
      { label: 'FAN Courier : casiers FANbox', url: 'https://www.fancourier.ro/' },
      { label: 'Cargus : réseau Ship & Go (points et lockers)', url: 'https://www.cargus.ro/' },
      { label: 'Euronews România : date du Black Friday eMAG 2026', url: 'https://www.euronews.ro/articole/black-friday-emag-2026-18-milioane-de-produse-la-cel-mai-mic-pret-din-an-bilete-l' },
      YOUR_EUROPE,
    ],
  },
  {
    slug: 'pologne',
    iso: 'PL',
    name: { fr: 'Pologne', en: 'Poland' },
    inName: 'en Pologne',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'PLN', label: { fr: 'złoty polonais (PLN)', en: 'Polish złoty (PLN)' } },
    cities: ['Varsovie', 'Cracovie', 'Wrocław', 'Łódź', 'Poznań', 'Gdańsk'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Pologne : paiement à la livraison | Zuri',
      en: 'Sell online in Poland: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Pologne : boutique gratuite, prix en złotys, paiement à la livraison (za pobraniem) en casier InPost ou par coursier, closers et pixels.',
      en: 'Sell online in Poland: free store, prices in złoty, cash on delivery (za pobraniem) via InPost lockers or courier, a confirmation team and ad pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Pologne, de Varsovie à Cracovie',
      en: 'Sell online in Poland, from Warsaw to Kraków',
    },
    intro: {
      fr: 'La Pologne est un grand marché du e-commerce, dominé par BLIK et les casiers InPost. Le paiement à la livraison, « za pobraniem », n’y est plus la norme, mais il reste une option appréciée d’une partie des clients, souvent pour un premier achat. Avec Zuri, tu vends en złotys et tu encaisses en paiement à la livraison, au casier ou à la porte.',
      en: 'Poland is a big e-commerce market, dominated by BLIK and InPost lockers. Cash on delivery, “za pobraniem”, is no longer the norm there, but it remains a valued option for part of the customers, often for a first purchase. With Zuri you sell in złoty and collect cash on delivery, at a locker or at the door.',
    },
    market: [
      {
        fr: 'Disons-le franchement : en Pologne, la plupart des achats en ligne se paient avant la livraison. Selon le rapport Gemius « E-commerce w Polsce 2025 », 72 % des acheteurs interrogés citent BLIK parmi leurs moyens de paiement, un code à six chiffres généré dans l’application bancaire. ECDB classe d’ailleurs la carte Visa en tête des moyens proposés par les boutiques en 2025. Le paiement à la livraison est donc un marché de niche, mais réel : il rassure les clients prudents, ceux qui ne connaissent pas encore ta marque, ou ceux qui veulent voir le colis avant de payer.',
        en: 'Let us be frank: in Poland, most online purchases are paid before delivery. According to Gemius’s “E-commerce w Polsce 2025” report, 72% of surveyed shoppers name BLIK among their payment methods, a six digit code generated in the banking app. ECDB also ranks Visa cards as the top method offered by stores in 2025. Cash on delivery is therefore a niche, but a real one: it reassures cautious customers, those who do not know your brand yet, or those who want to see the parcel before paying.',
      },
      {
        fr: 'La livraison passe d’abord par les casiers. Selon le même rapport Gemius, 83 % des acheteurs choisissent la livraison en casier, et 87 % d’entre eux utilisent les Paczkomaty d’InPost. Un colis « za pobraniem » peut y être envoyé : le client paie au casier, par BLIK ou par carte selon la machine, puis ouvre la case. DPD, transporteur proposé par le plus grand nombre de boutiques selon ECDB, DHL, Poczta Polska et Orlen Paczka livrent aussi en point relais ou à domicile, avec l’option de paiement à la livraison.',
        en: 'Delivery goes through lockers first. According to the same Gemius report, 83% of shoppers choose locker delivery, and 87% of them use InPost Paczkomaty. A “za pobraniem” parcel can be sent there: the customer pays at the locker, with BLIK or by card depending on the machine, then opens the box. DPD, the carrier offered by the most stores according to ECDB, DHL, Poczta Polska and Orlen Paczka also deliver to pickup points or homes, with a cash on delivery option.',
      },
      {
        fr: 'Les adresses polonaises sont précises : rue, numéro, appartement et code postal. Pour une livraison à domicile, le livreur a surtout besoin du numéro d’appartement, de l’étage et du code de l’interphone ou de la porte d’entrée de l’immeuble. Comme partout dans l’Union européenne, le client qui achète à distance chez un professionnel a en principe 14 jours pour se rétracter.',
        en: 'Polish addresses are precise: street, number, flat and postcode. For home delivery, the courier mostly needs the flat number, the floor and the intercom or building entrance code. As everywhere in the European Union, a customer buying at a distance from a business generally has 14 days to withdraw.',
      },
      {
        fr: 'Les clients découvrent les produits sur Facebook, Instagram et TikTok, et beaucoup comparent aussi sur Allegro, la grande place de marché du pays. Une page en polonais, des prix en złotys et un délai clair sont indispensables. Les temps forts : le Black Friday, la Saint-Nicolas (Mikołajki, 6 décembre) et Noël, la Saint-Valentin, la journée des femmes du 8 mars, Pâques, la fête des mères le 26 mai, la saison des communions au printemps et la rentrée de septembre.',
        en: 'Customers discover products on Facebook, Instagram and TikTok, and many also compare on Allegro, the country’s big marketplace. A page in Polish, prices in złoty and a clear delivery time are a must. Peak moments: Black Friday, St Nicholas Day (Mikołajki, 6 December) and Christmas, Valentine’s Day, Women’s Day on 8 March, Easter, Mother’s Day on 26 May, the spring first communion season and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Point paiement, en toute honnêteté : avec Zuri en Pologne, tes prix s’affichent en złotys et tu encaisses en paiement à la livraison (le transporteur encaisse au casier ou à la porte et te reverse l’argent). Le paiement en ligne, BLIK compris, n’est pas proposé par Zuri dans ce pays pour l’instant. Vise donc les clients qui préfèrent payer à réception.',
        en: 'An honest word on payment: with Zuri in Poland, your prices show in złoty and you collect cash on delivery (the carrier collects at the locker or the door and pays you back). Zuri does not offer online payment in this country for now, BLIK included. So target customers who prefer to pay on receipt.',
      },
      {
        fr: 'Renomme les libellés du formulaire en polonais et adapte le champ adresse : « adresse ou code du Paczkomat ». Beaucoup de clients connaissent par cœur le code de leur casier préféré.',
        en: 'Rename the form labels in Polish and adapt the address field: “address or Paczkomat code”. Many customers know their favourite locker’s code by heart.',
      },
      {
        fr: 'Crée des zones dans Zuri selon ton transporteur : un prix pour la livraison en casier, un autre pour le coursier à domicile, et la livraison offerte au-dessus d’un montant. Le client voit le vrai total avant de valider.',
        en: 'Create zones in Zuri based on your carrier: one price for locker delivery, another for home courier, and free delivery above a set amount. The customer sees the real total before ordering.',
      },
      {
        fr: 'Mets tes closers dans Zuri : les commandes leur sont attribuées automatiquement et chacun passe la commande en confirmée ou injoignable. Un appel ou un SMS en polonais qui rappelle le montant à payer au casier réduit les colis jamais retirés.',
        en: 'Add your closers in Zuri: orders are assigned automatically and each one marks the order as confirmed or unreachable. A call or text in Polish that restates the amount due at the locker cuts down on parcels never collected.',
      },
      {
        fr: 'Fais des packs (1, 2, 3 pièces) avec un prix dégressif : en paiement à la livraison, un panier plus gros absorbe mieux le frais de livraison et les éventuels retours.',
        en: 'Build bundles (1, 2, 3 pieces) with a lower unit price: with cash on delivery, a bigger basket better absorbs the delivery fee and possible returns.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et teste des messages qui mettent en avant le « paiement à réception » : c’est ton argument face aux boutiques qui exigent BLIK ou la carte.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and test messages that highlight “pay on receipt”: that is your edge over stores that require BLIK or a card.',
      },
    ],
    productIdeas: [
      { fr: 'Cadeaux pour la Saint-Nicolas, Noël et la fête des mères, souvent vendus en coffrets.', en: 'Gifts for St Nicholas Day, Christmas and Mother’s Day, often sold as gift sets.' },
      { fr: 'Produits de beauté et de soin, qui se montrent bien en vidéo courte.', en: 'Beauty and skincare products, which show well in short videos.' },
      { fr: 'Gadgets de maison et de cuisine qui règlent un petit problème visible.', en: 'Home and kitchen gadgets that solve a small, visible problem.' },
      { fr: 'Accessoires auto et de bricolage.', en: 'Car and DIY accessories.' },
      { fr: 'Articles pour bébé, souvent demandés par des parents qui veulent voir le produit avant de payer.', en: 'Baby products, often requested by parents who want to see the item before paying.' },
      { fr: 'Fournitures et sacs de rentrée pour septembre.', en: 'School supplies and bags for September.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Pologne ? BLIK est-il accepté ?', en: 'Can I collect online payments with Zuri in Poland? Is BLIK supported?' },
        a: {
          fr: 'Pas pour l’instant : en Pologne, Zuri fonctionne en paiement à la livraison. Le client paie au casier ou au coursier (souvent par BLIK ou par carte sur la machine du transporteur) et le transporteur te reverse l’argent. Zuri ne propose pas encore le paiement en ligne dans ce pays, ni BLIK sur ta boutique.',
          en: 'Not for now: in Poland, Zuri works with cash on delivery. The customer pays at the locker or the courier (often with BLIK or by card on the carrier’s machine) and the carrier pays you back. Zuri does not offer online payment in this country yet, nor BLIK on your store.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Pologne ?', en: 'Which currency are my prices shown in for Poland?' },
        a: {
          fr: 'En złotys polonais (PLN). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour la Pologne.',
          en: 'In Polish złoty (PLN). Zuri handles this currency and suggests it automatically when you create your store for Poland.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison a-t-il encore un sens en Pologne ?', en: 'Does cash on delivery still make sense in Poland?' },
        a: {
          fr: 'Oui, pour une partie des clients : ceux qui achètent pour la première fois chez une marque inconnue ou qui veulent voir le colis avant de payer. Mais la majorité paie en ligne, surtout par BLIK. Le paiement à la livraison est un complément, pas un marché de masse : sois réaliste sur tes volumes.',
          en: 'Yes, for part of the customers: those buying from an unknown brand for the first time or who want to see the parcel before paying. But most people pay online, mostly with BLIK. Cash on delivery is a complement, not a mass market: be realistic about your volumes.',
        },
      },
      {
        q: { fr: 'Peut-on envoyer un colis en paiement à la livraison dans un casier InPost ?', en: 'Can I send a cash on delivery parcel to an InPost locker?' },
        a: {
          fr: 'Oui, InPost propose l’envoi « za pobraniem » vers ses Paczkomaty : le client paie au casier avant d’ouvrir la case. Vérifie les conditions et les frais actuels dans ton contrat InPost.',
          en: 'Yes, InPost offers “za pobraniem” shipping to its Paczkomaty: the customer pays at the locker before opening the box. Check current terms and fees in your InPost contract.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit pour vendre en Pologne ?', en: 'Is Zuri free for selling in Poland?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies ta pub, ta livraison et les frais de paiement à la livraison de ton transporteur.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You pay for your ads, your delivery and your carrier’s cash on delivery fees.',
        },
      },
    ],
    sources: [
      { label: 'Przelewy24 : résultats du rapport Gemius E-commerce w Polsce 2025 (BLIK, casiers InPost)', url: 'https://www.przelewy24.pl/en/news/ecommerce-2025-online-shopping-trends-polish-consumers' },
      { label: 'Gemius : rapport E-commerce en Pologne 2024, BLIK premier moyen de paiement', url: 'https://gemius.com/blog/foreign-purchases-used-products-and-blik-payments-the-report-ecommerce-in-poland-2024/' },
      { label: 'ECDB : e-commerce en Pologne, premier transporteur et premier moyen de paiement des boutiques (2025)', url: 'https://ecdb.com/resources/sample-data/market/pl/all' },
      { label: 'Antyweb : paiement BLIK des colis à la livraison dans les Paczkomaty InPost', url: 'https://antyweb.pl/od-teraz-zaplacisz-za-pobraniem-blik-iem-w-paczkomatach-inpostu' },
      YOUR_EUROPE,
    ],
  },
  {
    slug: 'tchequie',
    iso: 'CZ',
    name: { fr: 'Tchéquie', en: 'Czechia' },
    inName: 'en Tchéquie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'CZK', label: { fr: 'couronne tchèque (CZK)', en: 'Czech koruna (CZK)' } },
    cities: ['Prague', 'Brno', 'Ostrava', 'Plzeň', 'Liberec', 'Olomouc'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Tchéquie : paiement à la livraison | Zuri',
      en: 'Sell online in Czechia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Tchéquie : boutique gratuite, prix en couronnes, paiement à la livraison (dobírka) en point Zásilkovna ou par coursier, closers et pixels.',
      en: 'Sell online in Czechia: free store, prices in koruna, cash on delivery (dobírka) via Zásilkovna points or courier, a confirmation team and ad pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Tchéquie, de Prague à Brno',
      en: 'Sell online in Czechia, from Prague to Brno',
    },
    intro: {
      fr: 'En Tchéquie, la « dobírka », le paiement à la livraison, recule face au paiement en ligne, mais une partie fidèle des clients la choisit toujours, surtout hors des grandes villes. Avec Zuri, tu vends en couronnes, tu reçois des commandes en paiement à la livraison et tu confirmes chaque commande avant l’envoi pour éviter les colis jamais retirés.',
      en: 'In Czechia, “dobírka”, cash on delivery, is losing ground to online payment, but a loyal share of customers still picks it, especially outside the big cities. With Zuri you sell in koruna, take cash on delivery orders and confirm each one before shipping to avoid parcels that are never collected.',
    },
    market: [
      {
        fr: 'Soyons honnêtes : la dobírka recule. Selon des données de la société Skip Pay publiées par MediaGuru en octobre 2026, environ 18 % des clients la choisissent encore, surtout les plus de quarante ans, les habitants des petites villes et les acheteurs prudents. ECDB la place malgré tout en tête des moyens de paiement proposés par les boutiques tchèques en 2025. C’est donc une option attendue sur une boutique, qui attire une clientèle précise, plutôt que la norme.',
        en: 'Let us be honest: dobírka is declining. According to data from the company Skip Pay published by MediaGuru in October 2026, about 18% of customers still choose it, mostly people over forty, residents of smaller towns and cautious shoppers. ECDB still ranks it first among payment methods offered by Czech stores in 2025. So it is an option people expect to see on a store, which attracts a specific audience, rather than the norm.',
      },
      {
        fr: 'Les points relais et les casiers dominent : le même article indique que 76 % des colis des acheteurs réguliers partent vers un casier ou un point de retrait. Zásilkovna (Packeta) est le transporteur proposé par le plus grand nombre de boutiques selon ECDB. Dans ses points de retrait, le client peut payer la dobírka en espèces ou par carte ; dans ses casiers Z-BOX, il doit payer avant dans l’application ou par le lien de suivi. PPL, DPD, GLS, Česká pošta et sa Balíkovna livrent aussi en paiement à la livraison.',
        en: 'Pickup points and lockers dominate: the same article says 76% of regular shoppers’ parcels go to a locker or pickup point. Zásilkovna (Packeta) is the carrier offered by the most stores according to ECDB. At its pickup points, customers can pay dobírka in cash or by card; at its Z-BOX lockers, they must pay beforehand in the app or via the tracking link. PPL, DPD, GLS, Česká pošta and its Balíkovna network also deliver with cash on delivery.',
      },
      {
        fr: 'Le vrai risque de la dobírka, ce sont les colis non retirés : un client qui a commandé sur un coup de tête ne va jamais chercher son colis au point relais. Les adresses sont précises (rue, numéro, code postal), donc pour la livraison à domicile, demande surtout l’étage, le nom sur la sonnette et le code d’entrée. Comme partout dans l’Union européenne, le client qui achète à distance chez un professionnel a en principe 14 jours pour se rétracter.',
        en: 'The real risk with dobírka is uncollected parcels: a customer who ordered on impulse never picks up the parcel at the pickup point. Addresses are precise (street, number, postcode), so for home delivery mostly ask for the floor, the name on the doorbell and the entry code. As everywhere in the European Union, a customer buying at a distance from a business generally has 14 days to withdraw.',
      },
      {
        fr: 'Les clients découvrent les produits sur Facebook, Instagram et TikTok, et comparent souvent les prix sur des comparateurs comme Heureka ou sur Alza. Une page en tchèque, des prix en couronnes et un délai clair inspirent confiance. Les temps forts : le Black Friday, la Saint-Nicolas (Mikuláš, 5 décembre) et surtout Noël, avec les cadeaux ouverts le 24 décembre, la Saint-Valentin, Pâques, la fête des mères en mai et la rentrée du 1er septembre.',
        en: 'Customers discover products on Facebook, Instagram and TikTok, and often compare prices on comparison sites like Heureka or on Alza. A page in Czech, prices in koruna and a clear delivery time build trust. Peak moments: Black Friday, St Nicholas Day (Mikuláš, 5 December) and above all Christmas, with presents opened on 24 December, Valentine’s Day, Easter, Mother’s Day in May and back to school on 1 September.',
      },
    ],
    tips: [
      {
        fr: 'Point paiement, en toute honnêteté : avec Zuri en Tchéquie, tes prix s’affichent en couronnes et tu encaisses en paiement à la livraison (le transporteur encaisse et te reverse l’argent). Le paiement en ligne n’est pas proposé par Zuri dans ce pays pour l’instant. Vise donc les clients qui aiment la dobírka plutôt que de lutter contre les boutiques qui encaissent en ligne.',
        en: 'An honest word on payment: with Zuri in Czechia, your prices show in koruna and you collect cash on delivery (the carrier collects and pays you back). Zuri does not offer online payment in this country for now. So target customers who like dobírka rather than fighting stores that take online payment.',
      },
      {
        fr: 'Confirme chaque commande avant l’envoi. Mets tes closers dans Zuri : les commandes leur sont attribuées automatiquement et chacun passe la commande en confirmée ou injoignable. Un rappel par SMS quand le colis arrive au point relais aide aussi à faire retirer le colis.',
        en: 'Confirm every order before shipping. Add your closers in Zuri: orders are assigned automatically and each one marks the order as confirmed or unreachable. A text reminder when the parcel reaches the pickup point also helps get it collected.',
      },
      {
        fr: 'Renomme les libellés du formulaire en tchèque et précise dans le champ adresse : « adresse ou point Zásilkovna ». Préviens que les casiers Z-BOX demandent un paiement préalable dans l’application du transporteur : pour un client attaché aux espèces, un point de retrait avec personnel convient mieux.',
        en: 'Rename the form labels in Czech and specify in the address field: “address or Zásilkovna point”. Mention that Z-BOX lockers require paying first in the carrier’s app: for a customer attached to cash, a staffed pickup point works better.',
      },
      {
        fr: 'Crée deux zones dans Zuri : point relais et livraison à domicile, chacune avec son prix, et la livraison offerte au-dessus d’un montant. Les clients tchèques comparent beaucoup les frais de port.',
        en: 'Create two zones in Zuri: pickup point and home delivery, each with its own price, plus free delivery above a set amount. Czech shoppers compare shipping fees closely.',
      },
      {
        fr: 'Prépare Noël dès octobre : packs cadeaux, compte à rebours et stock limité dans Zuri, et un message clair sur la date limite de commande pour recevoir avant le 24 décembre.',
        en: 'Prepare Christmas from October: gift bundles, countdown timer and limited stock in Zuri, and a clear message on the last order date to receive before 24 December.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, puis suis ton taux de retrait et de retour : un produit qui revient trop souvent en dobírka n’est pas rentable, même s’il se commande bien.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, then track your pickup and return rate: a product that keeps coming back on dobírka is not profitable, even if it sells well.',
      },
    ],
    productIdeas: [
      { fr: 'Cadeaux de Noël et de la Saint-Nicolas, souvent achetés en coffrets ou en packs.', en: 'Christmas and St Nicholas gifts, often bought as gift sets or bundles.' },
      { fr: 'Produits de soin et de beauté, avec des explications claires en tchèque.', en: 'Skincare and beauty products, with clear explanations in Czech.' },
      { fr: 'Gadgets de maison, de jardin et de cuisine.', en: 'Home, garden and kitchen gadgets.' },
      { fr: 'Accessoires auto et outillage.', en: 'Car accessories and tools.' },
      { fr: 'Produits de bien-être et de santé du dos, souvent demandés par une clientèle plus âgée.', en: 'Wellness and back care products, often requested by older customers.' },
      { fr: 'Fournitures et sacs de rentrée pour septembre.', en: 'School supplies and bags for September.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Tchéquie ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Czechia? Which payment methods?' },
        a: {
          fr: 'Pas pour l’instant : en Tchéquie, Zuri fonctionne en paiement à la livraison (dobírka). Le client paie au point relais ou au coursier, en espèces ou par carte selon le transporteur, et le transporteur te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays.',
          en: 'Not for now: in Czechia, Zuri works with cash on delivery (dobírka). The customer pays at the pickup point or the courier, in cash or by card depending on the carrier, and the carrier pays you back. Zuri does not offer online payment in this country yet.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Tchéquie ?', en: 'Which currency are my prices shown in for Czechia?' },
        a: {
          fr: 'En couronnes tchèques (CZK). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour la Tchéquie.',
          en: 'In Czech koruna (CZK). Zuri handles this currency and suggests it automatically when you create your store for Czechia.',
        },
      },
      {
        q: { fr: 'La dobírka vaut-elle encore le coup en Tchéquie ?', en: 'Is dobírka still worth it in Czechia?' },
        a: {
          fr: 'Oui, si tu vises les bons clients : une partie des acheteurs, souvent plus âgés ou hors des grandes villes, la préfère toujours. Mais elle recule et les colis non retirés coûtent cher. Confirme chaque commande et suis ton taux de retrait.',
          en: 'Yes, if you target the right customers: part of the buyers, often older or outside the big cities, still prefer it. But it is declining and uncollected parcels are costly. Confirm every order and track your pickup rate.',
        },
      },
      {
        q: { fr: 'Comment limiter les colis non retirés en Tchéquie ?', en: 'How do I reduce uncollected parcels in Czechia?' },
        a: {
          fr: 'Appelle ou écris au client pour confirmer, rappelle le montant exact en couronnes et le point de retrait choisi, et livre vite. Dans Zuri, suis les statuts injoignable et retournée pour repérer les produits à problème.',
          en: 'Call or message the customer to confirm, restate the exact amount in koruna and the chosen pickup point, and ship fast. In Zuri, follow the unreachable and returned statuses to spot problem products.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit pour vendre en Tchéquie ?', en: 'Is Zuri free for selling in Czechia?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies ta pub, ta livraison et les frais de dobírka de ton transporteur.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You pay for your ads, your delivery and your carrier’s dobírka fees.',
        },
      },
    ],
    sources: [
      { label: 'MediaGuru : part de la dobírka et des casiers en Tchéquie, données Skip Pay (octobre 2026)', url: 'https://www.mediaguru.cz/kuryra-nahradila-plechova-skrin-dobirka-tim-prisla-o-svou-posledni-vyhodu' },
      { label: 'Zásilkovna : paiement de la dobírka en point de retrait et en Z-BOX', url: 'https://www.zasilkovna.cz/dobirka' },
      { label: 'ECDB : e-commerce en Tchéquie, premier transporteur et premier moyen de paiement des boutiques (2025)', url: 'https://ecdb.com/en/markets/cz/all' },
      YOUR_EUROPE,
    ],
  },
  {
    slug: 'hongrie',
    iso: 'HU',
    name: { fr: 'Hongrie', en: 'Hungary' },
    inName: 'en Hongrie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'HUF', label: { fr: 'forint hongrois (HUF)', en: 'Hungarian forint (HUF)' } },
    cities: ['Budapest', 'Debrecen', 'Szeged', 'Miskolc', 'Pécs', 'Győr'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Hongrie : paiement à la livraison | Zuri',
      en: 'Sell online in Hungary: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Hongrie : boutique gratuite, prix en forints, paiement à la livraison (utánvét) par coursier ou casier Foxpost, closers et pixels.',
      en: 'Sell online in Hungary: free store, prices in forint, cash on delivery (utánvét) by courier or Foxpost locker, a confirmation team and ad pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Hongrie, de Budapest à Debrecen',
      en: 'Sell online in Hungary, from Budapest to Debrecen',
    },
    intro: {
      fr: 'En Hongrie, l’« utánvét », le paiement à la livraison, reste très courant, et de plus en plus de clients le règlent par carte au livreur plutôt qu’en espèces. Avec Zuri, tu vends en forints, tu reçois des commandes en paiement à la livraison, ton équipe les confirme et le transporteur encaisse pour toi.',
      en: 'In Hungary, “utánvét”, cash on delivery, is still very common, and more and more customers pay it by card to the courier rather than in cash. With Zuri you sell in forint, take cash on delivery orders, let your team confirm them and have the carrier collect for you.',
    },
    market: [
      {
        fr: 'L’utánvét garde une vraie place. Selon l’enquête PwC « Digitális Kereskedelmi Körkép » relayée par Economx en septembre 2026, 35 % des acheteurs utilisent le paiement par carte à la livraison et 30 % le paiement en espèces à la livraison. ECDB place d’ailleurs le paiement à la livraison en tête des moyens proposés par les boutiques hongroises en 2025. Le paiement en ligne progresse, mais beaucoup de clients veulent encore voir le colis avant de payer.',
        en: 'Utánvét still holds a real place. According to PwC’s “Digitális Kereskedelmi Körkép” survey reported by Economx in September 2026, 35% of shoppers use card payment on delivery and 30% use cash on delivery. ECDB also ranks cash on delivery first among methods offered by Hungarian stores in 2025. Online payment is growing, but many customers still want to see the parcel before paying.',
      },
      {
        fr: 'Côté livraison, Magyar Posta (MPL) est le transporteur proposé par le plus grand nombre de boutiques selon ECDB, à côté de GLS, DPD, Packeta, Sameday et Foxpost. Les casiers ont pris beaucoup de place : selon PwC, relayé par Economx en décembre 2025, 41 % des acheteurs interrogés ont choisi la livraison en casier en 2025. Foxpost revendique plus de 120 000 cases dans près de 500 localités. Vérifie auprès de ton transporteur comment le client paie l’utánvét au casier, souvent par carte sans contact.',
        en: 'For delivery, Magyar Posta (MPL) is the carrier offered by the most stores according to ECDB, alongside GLS, DPD, Packeta, Sameday and Foxpost. Lockers have taken a big place: according to PwC, reported by Economx in December 2025, 41% of surveyed shoppers chose locker delivery in 2025. Foxpost says it has over 120,000 compartments in nearly 500 towns. Check with your carrier how customers pay utánvét at a locker, often by contactless card.',
      },
      {
        fr: 'Les adresses hongroises sont fiables, avec le code postal et, à Budapest, l’arrondissement (kerület). Dans les immeubles anciens de Pest, le livreur a surtout besoin de l’étage, du numéro de porte et du code de l’interphone. Comme partout dans l’Union européenne, le client qui achète à distance chez un professionnel a en principe 14 jours pour se rétracter.',
        en: 'Hungarian addresses are reliable, with the postcode and, in Budapest, the district (kerület). In Pest’s older buildings, the courier mostly needs the floor, the door number and the intercom code. As everywhere in the European Union, a customer buying at a distance from a business generally has 14 days to withdraw.',
      },
      {
        fr: 'Les clients découvrent les produits sur Facebook, Instagram et TikTok, et Messenger sert beaucoup pour poser une question avant de commander. Une page en hongrois et des prix en forints sont indispensables, la langue étant peu proche de ses voisines. Les temps forts : le Black Friday, la Saint-Nicolas (Mikulás, 6 décembre) et Noël, la Saint-Valentin, la journée des femmes du 8 mars, Pâques, la fête des mères début mai et la rentrée de septembre.',
        en: 'Customers discover products on Facebook, Instagram and TikTok, and Messenger is widely used to ask a question before ordering. A page in Hungarian and prices in forint are a must, since the language is unlike its neighbours’. Peak moments: Black Friday, St Nicholas Day (Mikulás, 6 December) and Christmas, Valentine’s Day, Women’s Day on 8 March, Easter, Mother’s Day in early May and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Point paiement, en toute honnêteté : avec Zuri en Hongrie, tes prix s’affichent en forints et tu encaisses en paiement à la livraison. Le transporteur encaisse à la porte ou au casier, en espèces ou par carte selon le service, et te reverse l’argent. Le paiement en ligne n’est pas proposé par Zuri dans ce pays pour l’instant.',
        en: 'An honest word on payment: with Zuri in Hungary, your prices show in forint and you collect cash on delivery. The carrier collects at the door or the locker, in cash or by card depending on the service, and pays you back. Zuri does not offer online payment in this country for now.',
      },
      {
        fr: 'Écris dans ta page « paiement par carte ou en espèces à la livraison » si ton transporteur le permet : c’est rassurant pour les clients qui n’ont pas d’espèces sur eux.',
        en: 'Write “pay by card or cash on delivery” on your page if your carrier allows it: it reassures customers who do not carry cash.',
      },
      {
        fr: 'Crée tes zones dans Zuri : Budapest, l’agglomération autour (Pest megye), le reste du pays, et une option casier si ton transporteur la propose, chacune avec son prix. Ajoute la livraison offerte au-dessus d’un montant.',
        en: 'Set up your zones in Zuri: Budapest, the surrounding area (Pest county), the rest of the country, and a locker option if your carrier offers it, each with its own price. Add free delivery above a set amount.',
      },
      {
        fr: 'Mets tes closers dans Zuri : les commandes leur sont attribuées automatiquement et chacun passe la commande en confirmée ou injoignable après un appel en hongrois. Confirme le total en forints, l’adresse avec l’étage et la porte, et le mode de livraison.',
        en: 'Add your closers in Zuri: orders are assigned automatically and each one marks the order as confirmed or unreachable after a call in Hungarian. Confirm the total in forint, the address with floor and door, and the delivery method.',
      },
      {
        fr: 'Renomme les libellés du formulaire et le texte du bouton d’achat en hongrois. Garde le formulaire court : nom, téléphone, code postal, ville, adresse.',
        en: 'Rename the form labels and the buy button text in Hungarian. Keep the form short: name, phone, postcode, city, address.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et relance les paniers abandonnés. Avant la Saint-Nicolas et Noël, utilise les packs et le compte à rebours.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and follow up abandoned carts. Before St Nicholas Day and Christmas, use bundles and the countdown timer.',
      },
    ],
    productIdeas: [
      { fr: 'Cadeaux pour la Saint-Nicolas et Noël, souvent vendus en packs.', en: 'Gifts for St Nicholas Day and Christmas, often sold in bundles.' },
      { fr: 'Produits de beauté et de soin, avec des textes en hongrois.', en: 'Beauty and skincare products, with Hungarian copy.' },
      { fr: 'Petits appareils et ustensiles de cuisine.', en: 'Small kitchen appliances and tools.' },
      { fr: 'Accessoires auto, outillage et articles de jardin.', en: 'Car accessories, tools and garden items.' },
      { fr: 'Articles pour bébé et jouets.', en: 'Baby products and toys.' },
      { fr: 'Fournitures et sacs de rentrée pour septembre.', en: 'School supplies and bags for September.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Hongrie ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Hungary? Which payment methods?' },
        a: {
          fr: 'Pas pour l’instant : en Hongrie, Zuri fonctionne en paiement à la livraison (utánvét). Le client paie le livreur ou au casier, en espèces ou par carte selon le transporteur, et le transporteur te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays.',
          en: 'Not for now: in Hungary, Zuri works with cash on delivery (utánvét). The customer pays the courier or at the locker, in cash or by card depending on the carrier, and the carrier pays you back. Zuri does not offer online payment in this country yet.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Hongrie ?', en: 'Which currency are my prices shown in for Hungary?' },
        a: {
          fr: 'En forints hongrois (HUF). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour la Hongrie.',
          en: 'In Hungarian forint (HUF). Zuri handles this currency and suggests it automatically when you create your store for Hungary.',
        },
      },
      {
        q: { fr: 'Le client peut-il payer par carte à la livraison en Hongrie ?', en: 'Can customers pay by card on delivery in Hungary?' },
        a: {
          fr: 'Oui, c’est courant : selon PwC, le paiement par carte à la livraison est même un peu plus utilisé que les espèces. Vérifie que ton transporteur propose un terminal de paiement à ses livreurs ou sur ses casiers.',
          en: 'Yes, it is common: according to PwC, card payment on delivery is even slightly more used than cash. Check that your carrier gives its couriers or lockers a payment terminal.',
        },
      },
      {
        q: { fr: 'Comment limiter les colis refusés en Hongrie ?', en: 'How do I reduce refused parcels in Hungary?' },
        a: {
          fr: 'Appelle vite, confirme le total en forints et l’adresse complète, envoie un récapitulatif par Messenger ou SMS et livre en peu de jours. Dans Zuri, suis les statuts injoignable et retournée par produit et par zone.',
          en: 'Call fast, confirm the total in forint and the full address, send a summary by Messenger or text and deliver within a few days. In Zuri, follow the unreachable and returned statuses by product and zone.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit pour vendre en Hongrie ?', en: 'Is Zuri free for selling in Hungary?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies ta pub, ta livraison et les frais d’utánvét de ton transporteur.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You pay for your ads, your delivery and your carrier’s utánvét fees.',
        },
      },
    ],
    sources: [
      { label: 'Economx : enquête PwC, paiement à la livraison par carte et en espèces (septembre 2026)', url: 'https://www.economx.hu/magyar-gazdasag/pwc-digitalis-kereskedelmi-korkep-online-vasarlas-kina/' },
      { label: 'Economx : enquête PwC, livraison en casier et paiement en ligne (décembre 2025)', url: 'https://www.economx.hu/gazdasag/2025/12/18/pwc-e-kereskedelem-kina-821150/' },
      { label: 'ECDB : e-commerce en Hongrie, premier transporteur et premier moyen de paiement des boutiques (2025)', url: 'https://ecdb.com/resources/sample-data/market/hu/all' },
      { label: 'Foxpost : réseau de casiers en Hongrie', url: 'https://www.foxpost.hu/' },
      YOUR_EUROPE,
    ],
  },
  {
    slug: 'bulgarie',
    iso: 'BG',
    name: { fr: 'Bulgarie', en: 'Bulgaria' },
    inName: 'en Bulgarie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro (EUR), monnaie de la Bulgarie depuis le 1er janvier 2026', en: 'euro (EUR), Bulgaria’s currency since 1 January 2026' } },
    cities: ['Sofia', 'Plovdiv', 'Varna', 'Bourgas', 'Roussé', 'Stara Zagora'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Bulgarie : paiement à la livraison | Zuri',
      en: 'Sell online in Bulgaria: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Bulgarie : boutique gratuite, prix en euros, paiement à la livraison avec Econt ou Speedy (bureau, casier, domicile), closers et pixels.',
      en: 'Sell online in Bulgaria: free store, prices in euros, cash on delivery with Econt or Speedy (office, locker or home), a confirmation team and ad pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Bulgarie, de Sofia à Plovdiv',
      en: 'Sell online in Bulgaria, from Sofia to Plovdiv',
    },
    intro: {
      fr: 'En Bulgarie, le « наложен платеж » (nalozhen platezh), le paiement à la livraison, reste un réflexe pour beaucoup d’acheteurs, souvent avec un retrait au bureau du transporteur. Depuis le 1er janvier 2026, le pays utilise l’euro. Avec Zuri, tu vends en euros, tu reçois des commandes en paiement à la livraison et le transporteur encaisse pour toi.',
      en: 'In Bulgaria, “наложен платеж” (nalozhen platezh), cash on delivery, is still a habit for many shoppers, often with pickup at the carrier’s office. Since 1 January 2026, the country uses the euro. With Zuri you sell in euros, take cash on delivery orders and have the carrier collect for you.',
    },
    market: [
      {
        fr: 'La Bulgarie est passée à l’euro le 1er janvier 2026 et est devenue le 21e membre de la zone euro, comme l’a confirmé la Banque centrale européenne. Le taux de conversion a été fixé à 1,95583 lev pour un euro. Les montants à encaisser à la livraison se déclarent désormais en euros : Packeta, par exemple, a bloqué les montants en leva dans son système et reverse tout en euros. Certains clients convertissent encore de tête en leva, d’où l’intérêt de prix ronds et clairs en euros.',
        en: 'Bulgaria switched to the euro on 1 January 2026 and became the 21st member of the euro area, as confirmed by the European Central Bank. The conversion rate was fixed at 1.95583 lev per euro. Cash on delivery amounts are now declared in euros: Packeta, for example, blocked leva amounts in its system and pays everything out in euros. Some customers still convert to leva in their heads, so round, clear euro prices help.',
      },
      {
        fr: 'Le paiement à la livraison reste très présent : ECDB le classe premier moyen de paiement proposé par les boutiques bulgares en 2025. Mais la carte gagne du terrain : selon le rapport 2025 de la Commission de régulation des communications, relayé par l’agence BTA, moins d’un consommateur sur trois choisit désormais le paiement à la livraison. C’est encore une clientèle importante, en particulier pour un premier achat ou hors de Sofia.',
        en: 'Cash on delivery is still widespread: ECDB ranks it as the top payment method offered by Bulgarian stores in 2025. But cards are gaining ground: according to the 2025 report of the Communications Regulation Commission, reported by the BTA news agency, fewer than one in three consumers now choose cash on delivery. That is still a large audience, especially for a first purchase or outside Sofia.',
      },
      {
        fr: 'Le retrait au bureau du transporteur est une habitude bulgare : selon ce même rapport, 70,1 % des consommateurs préfèrent la livraison dans un bureau ou un casier, et le pays comptait 3 725 casiers. Speedy est le transporteur proposé par le plus grand nombre de boutiques selon ECDB, et Econt est l’autre grand nom, chacun avec un large réseau de bureaux. Box Now ne livre qu’en casiers, et Sameday a aussi ses easybox. Pour la livraison à domicile, les adresses sont fiables : demande surtout l’étage, l’appartement, le bloc (« блок ») et l’entrée (« вход ») dans les grands ensembles.',
        en: 'Picking up at the carrier’s office is a Bulgarian habit: according to the same report, 70.1% of consumers prefer delivery to an office or locker, and the country had 3,725 lockers. Speedy is the carrier offered by the most stores according to ECDB, and Econt is the other big name, each with a large office network. Box Now delivers only to lockers, and Sameday also has its easybox lockers. For home delivery, addresses are reliable: mostly ask for the floor, flat, block (“блок”) and entrance (“вход”) in large housing estates.',
      },
      {
        fr: 'Les clients découvrent les produits sur Facebook, Instagram et TikTok, et Viber est très utilisé pour échanger avec un vendeur. Une page en bulgare, en alphabet cyrillique, inspire bien plus confiance. Comme partout dans l’Union européenne, le client qui achète à distance chez un professionnel a en principe 14 jours pour se rétracter. Les temps forts : Baba Marta le 1er mars, avec les martenitsi, puis le 8 mars, Pâques orthodoxes, la Saint-Valentin, la rentrée du 15 septembre, le Black Friday et Noël.',
        en: 'Customers discover products on Facebook, Instagram and TikTok, and Viber is widely used to talk to a seller. A page in Bulgarian, in the Cyrillic alphabet, builds far more trust. As everywhere in the European Union, a customer buying at a distance from a business generally has 14 days to withdraw. Peak moments: Baba Marta on 1 March, with martenitsi, then 8 March, Orthodox Easter, Valentine’s Day, back to school on 15 September, Black Friday and Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Point paiement, en toute honnêteté : avec Zuri en Bulgarie, tes prix s’affichent en euros et tu encaisses en paiement à la livraison. Le transporteur encaisse au bureau, au casier ou à la porte et te reverse l’argent. Le paiement en ligne n’est pas proposé par Zuri dans ce pays pour l’instant.',
        en: 'An honest word on payment: with Zuri in Bulgaria, your prices show in euros and you collect cash on delivery. The carrier collects at the office, the locker or the door and pays you back. Zuri does not offer online payment in this country for now.',
      },
      {
        fr: 'Renomme le libellé du champ adresse en bulgare : « adresse ou bureau Econt / Speedy ». Beaucoup de clients préfèrent retirer leur colis au bureau le plus proche, à l’heure qui les arrange.',
        en: 'Rename the address field label in Bulgarian: “address or Econt / Speedy office”. Many customers prefer to pick up their parcel at the nearest office, when it suits them.',
      },
      {
        fr: 'Crée deux zones dans Zuri : « retrait au bureau ou casier » et « livraison à domicile », chacune avec son prix, et la livraison offerte au-dessus d’un montant. Le client voit le vrai total en euros avant de valider.',
        en: 'Create two zones in Zuri: “office or locker pickup” and “home delivery”, each with its own price, plus free delivery above a set amount. The customer sees the real total in euros before ordering.',
      },
      {
        fr: 'Mets tes closers dans Zuri : les commandes leur sont attribuées automatiquement et chacun passe la commande en confirmée ou injoignable. Un appel ou un message Viber en bulgare, qui rappelle le montant en euros et le bureau choisi, limite les colis jamais retirés.',
        en: 'Add your closers in Zuri: orders are assigned automatically and each one marks the order as confirmed or unreachable. A call or Viber message in Bulgarian that restates the euro amount and the chosen office cuts down on parcels never collected.',
      },
      {
        fr: 'Prépare Baba Marta dès février : martenitsi, bijoux et petits cadeaux se vendent bien en packs. Le compte à rebours et le stock limité de Zuri aident pour les derniers jours.',
        en: 'Get ready for Baba Marta in February: martenitsi, jewellery and small gifts sell well in bundles. Zuri’s countdown timer and limited stock help for the last few days.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et suis ton taux de retrait par produit : un colis non retiré au bureau te coûte l’aller et le retour.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and track your pickup rate per product: a parcel left uncollected at the office costs you both ways.',
      },
    ],
    productIdeas: [
      { fr: 'Martenitsi, bijoux et petits cadeaux pour Baba Marta et le 8 mars.', en: 'Martenitsi, jewellery and small gifts for Baba Marta and 8 March.' },
      { fr: 'Produits de beauté et de soin, souvent commandés en paiement à la livraison.', en: 'Beauty and skincare products, often ordered with cash on delivery.' },
      { fr: 'Petits appareils de cuisine et gadgets de maison.', en: 'Small kitchen appliances and home gadgets.' },
      { fr: 'Accessoires auto et outillage.', en: 'Car accessories and tools.' },
      { fr: 'Articles pour bébé et jouets éducatifs.', en: 'Baby products and educational toys.' },
      { fr: 'Fournitures et sacs de rentrée avant le 15 septembre.', en: 'School supplies and bags before 15 September.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Bulgarie ? Quels moyens de paiement ?', en: 'Can I collect online payments with Zuri in Bulgaria? Which payment methods?' },
        a: {
          fr: 'Pas pour l’instant : en Bulgarie, Zuri fonctionne en paiement à la livraison. Le client paie au bureau, au casier ou au livreur, en espèces ou par carte selon le transporteur, et le transporteur te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays.',
          en: 'Not for now: in Bulgaria, Zuri works with cash on delivery. The customer pays at the office, the locker or the courier, in cash or by card depending on the carrier, and the carrier pays you back. Zuri does not offer online payment in this country yet.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Bulgarie : leva ou euros ?', en: 'Which currency are my prices shown in for Bulgaria: leva or euros?' },
        a: {
          fr: 'En euros. La Bulgarie a adopté l’euro le 1er janvier 2026, au taux fixe de 1,95583 lev pour un euro, et les montants à encaisser à la livraison se déclarent en euros chez les transporteurs. Zuri te propose l’euro automatiquement quand tu crées ta boutique pour la Bulgarie.',
          en: 'In euros. Bulgaria adopted the euro on 1 January 2026, at a fixed rate of 1.95583 lev per euro, and cash on delivery amounts are declared in euros with carriers. Zuri suggests the euro automatically when you create your store for Bulgaria.',
        },
      },
      {
        q: { fr: 'Econt ou Speedy : lequel choisir pour le paiement à la livraison ?', en: 'Econt or Speedy: which one for cash on delivery?' },
        a: {
          fr: 'Les deux proposent le paiement à la livraison, avec de grands réseaux de bureaux. Compare les frais d’encaissement, la fréquence de reversement, la présence de bureaux et de casiers près de tes clients, et laisse si possible le client choisir son transporteur préféré.',
          en: 'Both offer cash on delivery, with large office networks. Compare collection fees, how often they pay you back and whether they have offices and lockers near your customers, and if you can, let customers pick their preferred carrier.',
        },
      },
      {
        q: { fr: 'Comment limiter les colis non retirés en Bulgarie ?', en: 'How do I reduce uncollected parcels in Bulgaria?' },
        a: {
          fr: 'Confirme chaque commande par appel ou Viber, rappelle le montant en euros et le bureau choisi, et expédie vite. Dans Zuri, suis les statuts injoignable et retournée pour repérer les produits ou les zones qui posent problème.',
          en: 'Confirm every order by call or Viber, restate the euro amount and the chosen office, and ship fast. In Zuri, follow the unreachable and returned statuses to spot problem products or zones.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit pour vendre en Bulgarie ?', en: 'Is Zuri free for selling in Bulgaria?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies ta pub, ta livraison et les frais de paiement à la livraison de ton transporteur.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You pay for your ads, your delivery and your carrier’s cash on delivery fees.',
        },
      },
    ],
    sources: [
      { label: 'Banque centrale européenne : la Bulgarie adopte l’euro (Bulletin économique 8/2025)', url: 'https://ecb.europa.eu/press/economic-bulletin/focus/2026/html/ecb.ebbox202508_01~b4379b735b.en.html' },
      { label: 'Packeta : passage à l’euro en Bulgarie et montants de paiement à la livraison', url: 'https://blog.packeta.com/bulgaria-currency-change-from-1-january-2026/' },
      { label: 'BTA : rapport 2025 de la Commission de régulation des communications, bureaux et casiers (août 2026)', url: 'https://www.bta.bg/en/news/1190687-online-shoppers-increasingly-turn-to-parcel-lockers-and-courier-offices' },
      { label: 'ECDB : e-commerce en Bulgarie, premier transporteur et premier moyen de paiement des boutiques (2025)', url: 'https://ecdb.com/resources/sample-data/market/bg/all' },
      YOUR_EUROPE,
    ],
  },
]

export const DELIVERY_W2_EUROPE_EST: Record<string, L10n> = {
  roumanie: {
    fr: 'En Roumanie, Fan Courier, Sameday, Cargus, DPD et GLS livrent en ramburs : le coursier encaisse à la porte, ou le client paie au casier easybox ou FANbox, et l’argent est reversé au vendeur.',
    en: 'In Romania, Fan Courier, Sameday, Cargus, DPD and GLS deliver with ramburs: the courier collects at the door, or the customer pays at an easybox or FANbox locker, and the money is paid back to the seller.',
  },
  pologne: {
    fr: 'En Pologne, la plupart des colis vont en casier InPost ou en point relais, et le paiement à la livraison (za pobraniem) y reste possible : le client paie au casier ou au coursier, souvent par BLIK ou par carte.',
    en: 'In Poland, most parcels go to InPost lockers or pickup points, and cash on delivery (za pobraniem) is still possible there: the customer pays at the locker or the courier, often with BLIK or by card.',
  },
  tchequie: {
    fr: 'En Tchéquie, Zásilkovna (Packeta), PPL, DPD, GLS et Česká pošta livrent en dobírka : le client paie en point de retrait ou au coursier, en espèces ou par carte, mais doit payer à l’avance pour un casier Z-BOX.',
    en: 'In Czechia, Zásilkovna (Packeta), PPL, DPD, GLS and Česká pošta deliver with dobírka: the customer pays at a pickup point or the courier, in cash or by card, but must pay in advance for a Z-BOX locker.',
  },
  hongrie: {
    fr: 'En Hongrie, Magyar Posta (MPL), GLS, DPD, Packeta, Sameday et Foxpost livrent en utánvét, à domicile ou en casier, et beaucoup de clients paient par carte au livreur plutôt qu’en espèces.',
    en: 'In Hungary, Magyar Posta (MPL), GLS, DPD, Packeta, Sameday and Foxpost deliver with utánvét, to homes or lockers, and many customers pay the courier by card rather than in cash.',
  },
  bulgarie: {
    fr: 'En Bulgarie, Econt et Speedy dominent la livraison avec paiement à la livraison, souvent retiré au bureau du transporteur ou en casier, et les montants s’encaissent en euros depuis le 1er janvier 2026.',
    en: 'In Bulgaria, Econt and Speedy lead cash on delivery shipping, often picked up at the carrier’s office or a locker, and amounts are collected in euros since 1 January 2026.',
  },
}

export const CITIES_W2_EUROPE_EST: CityData[] = [
  { slug: 'bucharest', name: 'Bucarest', nameEn: 'Bucharest', country: 'roumanie', big: true, areas: ['Pipera', 'Floreasca', 'Băneasa', 'Titan', 'Drumul Taberei', 'Militari', 'Berceni', 'Colentina', 'Rahova', 'Dristor'], note: { fr: 'Capitale de la Roumanie, Bucarest concentre une grande partie des acheteurs en ligne du pays et la plupart des sièges des sociétés de livraison.', en: 'Romania’s capital, Bucharest is home to a large share of the country’s online shoppers and most delivery companies’ headquarters.' }, tip: { fr: 'La ville est découpée en six secteurs et la circulation est dense : crée une zone Bucarest et une zone Ilfov à part pour les communes autour (Voluntari, Otopeni, Popești-Leordeni, Chiajna), et demande le bloc, la cage et l’étage dans les grands ensembles comme Titan ou Drumul Taberei.', en: 'The city is split into six sectors and traffic is heavy: create a Bucharest zone and a separate Ilfov zone for the surrounding towns (Voluntari, Otopeni, Popești-Leordeni, Chiajna), and ask for block, staircase and floor in large estates like Titan or Drumul Taberei.' } },
  { slug: 'cluj-napoca', name: 'Cluj-Napoca', country: 'roumanie', areas: ['Centru', 'Mănăștur', 'Gheorgheni', 'Mărăști', 'Zorilor', 'Grigorescu', 'Bună Ziua', 'Someșeni', 'Florești'], note: { fr: 'Grand centre universitaire et technologique de Transylvanie, Cluj-Napoca attire une population jeune et connectée.', en: 'A major university and tech hub in Transylvania, Cluj-Napoca draws a young, connected population.' }, tip: { fr: 'Florești, à l’ouest, s’est beaucoup peuplée et souffre d’embouteillages vers le centre : traite-la comme une zone à part, et propose le casier aux étudiants souvent absents en journée.', en: 'Florești, to the west, has grown fast and suffers traffic jams towards the centre: treat it as a separate zone, and offer locker delivery to students who are often out during the day.' } },
  { slug: 'warsaw', name: 'Varsovie', nameEn: 'Warsaw', country: 'pologne', big: true, areas: ['Śródmieście', 'Mokotów', 'Wola', 'Praga-Południe', 'Praga-Północ', 'Ursynów', 'Bielany', 'Bemowo', 'Białołęka', 'Wilanów'], note: { fr: 'Capitale et premier centre économique de la Pologne, Varsovie est très bien couverte par les casiers et les points relais.', en: 'Poland’s capital and main economic centre, Warsaw is very well covered by lockers and pickup points.' }, tip: { fr: 'La Vistule coupe la ville en deux : sépare la rive gauche (Śródmieście, Mokotów, Wola) et la rive droite (Praga, Białołęka) si tu livres toi-même, et pour les clients qui veulent payer à réception, propose le casier près de chez eux.', en: 'The Vistula splits the city in two: separate the left bank (Śródmieście, Mokotów, Wola) from the right bank (Praga, Białołęka) if you deliver yourself, and for customers who want to pay on receipt, offer a locker near their home.' } },
  { slug: 'krakow', name: 'Cracovie', nameEn: 'Kraków', country: 'pologne', areas: ['Stare Miasto', 'Kazimierz', 'Podgórze', 'Krowodrza', 'Nowa Huta', 'Bronowice', 'Prądnik Biały', 'Dębniki', 'Czyżyny'], note: { fr: 'Deuxième ville de Pologne et grande ville étudiante, Cracovie mêle centre historique touristique et grands quartiers résidentiels.', en: 'Poland’s second city and a big student town, Kraków mixes a tourist old town with large residential districts.' }, tip: { fr: 'L’accès en voiture au centre historique est très limité : pour Stare Miasto et Kazimierz, privilégie le casier ou le point relais, et garde la livraison à domicile pour Nowa Huta, Krowodrza ou Prądnik Biały.', en: 'Car access to the old town is very limited: for Stare Miasto and Kazimierz, favour lockers or pickup points, and keep home delivery for Nowa Huta, Krowodrza or Prądnik Biały.' } },
  { slug: 'prague', name: 'Prague', country: 'tchequie', big: true, areas: ['Staré Město', 'Nové Město', 'Vinohrady', 'Žižkov', 'Smíchov', 'Karlín', 'Holešovice', 'Dejvice', 'Chodov', 'Stodůlky'], note: { fr: 'Capitale et premier marché de Tchéquie, Prague a un pouvoir d’achat plus élevé que le reste du pays et un réseau très dense de points de retrait.', en: 'Czechia’s capital and largest market, Prague has higher purchasing power than the rest of the country and a very dense network of pickup points.' }, tip: { fr: 'Dans les quartiers anciens comme Vinohrady ou Žižkov, les immeubles ont souvent des interphones avec des dizaines de noms : demande le nom exact sur la sonnette et l’étage, ou oriente vers un point Zásilkovna proche.', en: 'In older districts like Vinohrady or Žižkov, buildings often have intercoms with dozens of names: ask for the exact name on the bell and the floor, or point the customer to a nearby Zásilkovna point.' } },
  { slug: 'brno', name: 'Brno', country: 'tchequie', areas: ['Brno-střed', 'Královo Pole', 'Žabovřesky', 'Židenice', 'Líšeň', 'Bystrc', 'Bohunice', 'Starý Lískovec'], note: { fr: 'Deuxième ville de Tchéquie et capitale de la Moravie, Brno est une grande ville universitaire et un pôle industriel et technologique.', en: 'Czechia’s second city and the capital of Moravia, Brno is a big university town and an industrial and tech hub.' }, tip: { fr: 'Les grands ensembles de Líšeň, Bystrc ou Bohunice sont éloignés du centre : regroupe les livraisons par quartier, et rappelle aux étudiants de Královo Pole de retirer leur colis avant les vacances.', en: 'The large estates of Líšeň, Bystrc or Bohunice are far from the centre: group deliveries by district, and remind students in Královo Pole to pick up their parcel before the holidays.' } },
  { slug: 'budapest', name: 'Budapest', country: 'hongrie', big: true, areas: ['Belváros-Lipótváros', 'Terézváros', 'Erzsébetváros', 'Józsefváros', 'Újbuda', 'Angyalföld', 'Zugló', 'Kőbánya', 'Óbuda', 'Kispest'], note: { fr: 'Capitale de la Hongrie, Budapest concentre une grande part de la population et du pouvoir d’achat du pays.', en: 'Hungary’s capital, Budapest is home to a large share of the country’s population and purchasing power.' }, tip: { fr: 'La ville compte 23 arrondissements de part et d’autre du Danube, et les ponts ralentissent les trajets : regroupe les livraisons côté Buda et côté Pest, et demande toujours l’arrondissement, l’étage, la porte et le code de l’interphone.', en: 'The city has 23 districts on both sides of the Danube, and the bridges slow trips down: group deliveries on the Buda side and the Pest side, and always ask for the district, floor, door and intercom code.' } },
  { slug: 'sofia', name: 'Sofia', country: 'bulgarie', big: true, areas: ['Lozenets', 'Mladost', 'Lyulin', 'Studentski grad', 'Nadezhda', 'Oborishte', 'Krasno selo', 'Druzhba', 'Iztok', 'Vitosha'], note: { fr: 'Capitale de la Bulgarie, Sofia concentre une grande part des acheteurs en ligne et des bureaux et casiers des transporteurs.', en: 'Bulgaria’s capital, Sofia is home to a large share of online shoppers and of carriers’ offices and lockers.' }, tip: { fr: 'Les grands ensembles comme Mladost, Lyulin ou Druzhba ont des dizaines de blocs numérotés : demande le bloc, l’entrée et l’étage, ou propose le retrait au bureau Econt ou Speedy le plus proche.', en: 'Large estates like Mladost, Lyulin or Druzhba have dozens of numbered blocks: ask for block, entrance and floor, or offer pickup at the nearest Econt or Speedy office.' } },
  { slug: 'plovdiv', name: 'Plovdiv', country: 'bulgarie', areas: ['Tsentralen', 'Trakia', 'Kamenitsa', 'Kyuchuk Parizh', 'Smirnenski', 'Karshiyaka', 'Yuzhen', 'Zapaden'], note: { fr: 'Deuxième ville de Bulgarie, Plovdiv est un centre commercial et industriel important du sud du pays.', en: 'Bulgaria’s second city, Plovdiv is an important commercial and industrial centre in the south of the country.' }, tip: { fr: 'Trakia, à l’est, est un immense quartier de blocs : regroupe ses livraisons, demande le numéro de bloc et l’entrée, et propose le retrait au bureau pour les clients absents en journée.', en: 'Trakia, in the east, is a huge district of housing blocks: group its deliveries, ask for block number and entrance, and offer office pickup for customers who are out during the day.' } },
]
