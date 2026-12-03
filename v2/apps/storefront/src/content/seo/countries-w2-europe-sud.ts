/**
 * Pages pays « vague 2 », Europe du Sud et Balkans : Grèce, Croatie, Serbie, Portugal.
 * Grands marchés du paiement à la livraison hors d’Afrique. Mêmes règles que countries.ts :
 * aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison ; paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W2_EUROPE_SUD: CountryPage[] = [
  {
    slug: 'grece',
    iso: 'GR',
    name: { fr: 'Grèce', en: 'Greece' },
    inName: 'en Grèce',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Athènes', 'Thessalonique', 'Patras', 'Héraklion', 'Larissa', 'Le Pirée'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Grèce : paiement à la livraison | Zuri',
      en: 'Sell online in Greece: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Grèce : boutique gratuite en euros, paiement à la livraison (antikatavoli), confirmation des commandes, zones à Athènes et Thessalonique.',
      en: 'Sell online in Greece: free store in euros, cash on delivery (antikatavoli), order confirmation and delivery zones in Athens and Thessaloniki.',
    },
    h1: {
      fr: 'Vendre en ligne en Grèce avec le paiement à la livraison',
      en: 'Sell online in Greece with cash on delivery',
    },
    intro: {
      fr: 'En Grèce, la carte bancaire domine les achats en ligne, mais le paiement à la livraison, l’antikatavoli, reste une habitude solide, surtout pour un premier achat et hors des grandes villes. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en euros, et tes clients paient au livreur ou au casier quand le colis arrive.',
      en: 'In Greece, bank cards lead online shopping, but cash on delivery, called antikatavoli, is still a solid habit, especially for a first order and outside the big cities. With Zuri, you build a store that loads fast on phones, your prices show in euros, and customers pay the courier or the locker when the parcel arrives.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison n’est plus le premier moyen de paiement en ligne en Grèce, mais il garde une vraie place. Selon le Nexi eCommerce Report 2024, repris par Naftemporiki, l’antikatavoli conserve environ 21 % des paiements en ligne. Il rassure surtout les clients qui achètent pour la première fois chez une petite boutique, les personnes plus âgées et les régions rurales.',
        en: 'Cash on delivery is no longer the top online payment method in Greece, but it still holds a real place. According to the Nexi eCommerce Report 2024, quoted by Naftemporiki, antikatavoli keeps about 21% of online payments. It mostly reassures people buying from a small store for the first time, older customers and rural areas.',
      },
      {
        fr: 'Les grands réseaux de livraison sont ACS, ELTA Courier, Speedex et Geniki Taxydromiki, avec en plus des réseaux de casiers comme les ACS Smartpoint ou Box Now. Chez ACS, le client peut régler le montant de l’antikatavoli au terminal de paiement intégré au casier Smartpoint avant de récupérer son colis, et le service d’antikatavoli est facturé à l’expéditeur. Vérifie les conditions et les délais de reversement avec ton transporteur.',
        en: 'The main delivery networks are ACS, ELTA Courier, Speedex and Geniki Taxydromiki, plus locker networks such as ACS Smartpoint and Box Now. With ACS, customers can pay the cash on delivery amount at the payment terminal built into the Smartpoint locker before taking their parcel, and the cash on delivery service is billed to the sender. Check terms and payout times with your carrier.',
      },
      {
        fr: 'Les adresses grecques sont structurées : rue, numéro, code postal et ville. Les échecs de livraison viennent surtout des immeubles : étage manquant, nom absent de l’interphone ou de la boîte aux lettres, client absent en journée. Les îles et les zones de montagne demandent plus de temps : un colis pour la Crète, les Cyclades ou le Dodécanèse met souvent plus longtemps qu’une livraison à Athènes.',
        en: 'Greek addresses are structured: street, number, postcode and city. Failed deliveries mostly come from apartment buildings: missing floor, name not on the intercom or mailbox, customer away during the day. Islands and mountain areas take longer: a parcel to Crete, the Cyclades or the Dodecanese often takes more time than a delivery in Athens.',
      },
      {
        fr: 'Facebook reste très utilisé, surtout par les plus de 35 ans, tandis qu’Instagram et TikTok touchent les plus jeunes. Viber est très présent en Grèce, au point que certains transporteurs envoient leurs avis de livraison par SMS ou Viber. Skroutz, comparateur et place de marché très connu, a habitué les Grecs à comparer les prix : ton offre doit être claire.',
        en: 'Facebook is still widely used, especially by people over 35, while Instagram and TikTok reach younger buyers. Viber is very common in Greece, so much that some carriers send delivery notices by SMS or Viber. Skroutz, a well known price comparison site and marketplace, has taught Greeks to compare prices: your offer must be clear.',
      },
      {
        fr: 'Les temps forts : le Black Friday et le Cyber Monday, Noël et le Nouvel An, la Pâque orthodoxe (souvent à une autre date que la Pâque catholique), les soldes d’hiver en janvier et d’été en juillet, et la rentrée de septembre. Les fêtes du prénom, très suivies en Grèce, sont aussi une occasion d’offrir.',
        en: 'Key periods: Black Friday and Cyber Monday, Christmas and New Year, Orthodox Easter (often on a different date from Catholic Easter), winter sales in January and summer sales in July, and back to school in September. Name days, widely celebrated in Greece, are also a time for gifts.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones de livraison dans Zuri : Attique, Thessalonique, reste de la Grèce continentale, et une zone « îles » avec un frais et un délai à part. Le client voit le vrai prix avant de commander, et tu peux offrir la livraison au-dessus d’un montant.',
        en: 'Set up your delivery zones in Zuri: Attica, Thessaloniki, rest of mainland Greece, and an “islands” zone with its own fee and delay. Buyers see the real price before ordering, and you can offer free delivery above a set amount.',
      },
      {
        fr: 'Ajoute dans ton formulaire de commande un champ « étage et nom sur l’interphone ». Tu peux renommer les libellés des champs dans Zuri et les écrire en grec. C’est souvent ce détail qui évite un colis retourné.',
        en: 'Add a “floor and name on the intercom” field to your order form. You can rename field labels in Zuri and write them in Greek. That small detail often saves a returned parcel.',
      },
      {
        fr: 'Confirme chaque commande par téléphone, WhatsApp ou Viber avant l’envoi. Tes closers reçoivent les commandes automatiquement dans Zuri et les passent en confirmée ou injoignable : tu n’expédies que ce qui a de bonnes chances d’être payé.',
        en: 'Confirm each order by phone, WhatsApp or Viber before shipping. Your closers receive orders automatically in Zuri and mark them confirmed or unreachable: you only ship what is likely to be paid for.',
      },
      {
        fr: 'Sois clair sur le paiement : avec Zuri en Grèce, tes prix s’affichent en euros et tu encaisses en paiement à la livraison (le transporteur encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri en Grèce. Écris-le sur ta page pour éviter les questions.',
        en: 'Be clear about payment: with Zuri in Greece, your prices show in euros and you collect cash on delivery (the carrier collects and pays you back). Online payment is not offered by Zuri in Greece yet. Say so on your page to avoid questions.',
      },
      {
        fr: 'Prépare tes packs et ton compte à rebours pour le Black Friday, Noël et la Pâque orthodoxe. Un pack de 2 ou 3 pièces aide à absorber les frais de livraison vers les îles.',
        en: 'Prepare your bundles and countdown timer for Black Friday, Christmas and Orthodox Easter. A 2 or 3 piece bundle helps absorb delivery fees to the islands.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, pour que tes pubs apprennent à partir des vraies commandes.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, so your ads learn from real orders.',
      },
      {
        fr: 'Exporte tes commandes confirmées en CSV pour préparer tes envois chez ton transporteur, et suis le taux de livraison par zone : si une zone renvoie trop de colis, ajuste le frais ou la confirmation.',
        en: 'Export your confirmed orders to CSV to prepare shipments with your carrier, and track the delivery rate per zone: if one zone sends back too many parcels, adjust the fee or the confirmation step.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau et cosmétiques, souvent demandés sur Instagram et TikTok.', en: 'Skin care and cosmetics, often requested on Instagram and TikTok.' },
      { fr: 'Petit électroménager de cuisine qui se montre bien en vidéo : friteuses sans air, blenders, machines à café.', en: 'Small kitchen appliances that show well on video: air fryers, blenders, coffee machines.' },
      { fr: 'Accessoires pour l’été et la plage : sacs, chapeaux, ventilateurs portables, produits solaires.', en: 'Summer and beach accessories: bags, hats, portable fans, sun care.' },
      { fr: 'Accessoires téléphone et petits gadgets : écouteurs, chargeurs, supports pour voiture.', en: 'Phone accessories and small gadgets: earbuds, chargers, car mounts.' },
      { fr: 'Idées cadeaux pour Noël, la Pâque orthodoxe et les fêtes du prénom : bijoux, coffrets, décoration.', en: 'Gift ideas for Christmas, Orthodox Easter and name days: jewellery, gift sets, home decor.' },
      { fr: 'Articles pour bébé et pour la rentrée scolaire.', en: 'Baby products and back to school items.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Grèce ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Greece? Which payment methods?' },
        a: {
          fr: 'Avec Zuri en Grèce, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte (ou au casier) et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en Grèce. Si un vendeur demande un acompte, c’est sur son propre compte, en dehors de Zuri.',
          en: 'With Zuri in Greece, you collect cash on delivery: the courier or delivery company collects at the door (or at the locker) and pays you back. Online payment is not offered by Zuri in Greece yet. If a seller asks for a deposit, it goes to their own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Grèce ?', en: 'Which currency are my prices shown in for Greece?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose automatiquement quand tu crées ta boutique en choisissant la Grèce.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store and pick Greece.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison marche-t-il encore en Grèce ?', en: 'Does cash on delivery still work in Greece?' },
        a: {
          fr: 'Oui, même si la carte domine. L’antikatavoli garde une part réelle des paiements en ligne, surtout pour les premiers achats, les clients plus âgés et les régions rurales. Pour une petite boutique encore peu connue, c’est souvent ce qui fait passer le client à l’acte.',
          en: 'Yes, even though cards lead. Antikatavoli keeps a real share of online payments, especially for first orders, older customers and rural areas. For a small store people do not know yet, it is often what makes a buyer go ahead.',
        },
      },
      {
        q: { fr: 'Comment livrer dans les îles grecques ?', en: 'How do I deliver to the Greek islands?' },
        a: {
          fr: 'Crée une zone « îles » dans Zuri avec un frais et un délai plus longs, annonce-les clairement sur ta page et confirme l’adresse complète avant l’envoi. Les transporteurs nationaux desservent les îles, mais les délais dépendent des liaisons.',
          en: 'Create an “islands” zone in Zuri with a higher fee and longer delay, show them clearly on your page and confirm the full address before shipping. National carriers serve the islands, but delays depend on the connections.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en grec ?', en: 'Can I write my store in Greek?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, texte du bouton d’achat et libellés du formulaire peuvent être écrits en grec. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button text and form labels can be written in Greek. Zuri’s admin interface itself is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Naftemporiki : moyens de paiement préférés des Grecs, d’après le Nexi eCommerce Report 2024 (octobre 2025)', url: 'https://www.naftemporiki.gr/english/2019547/payment-methods-in-e-commerce-what-do-greek-consumers-prefer/' },
      { label: 'ACS Courier : conditions du service de livraison en casier Smartpoint, avec antikatavoli (2022)', url: 'https://www.acscourier.net/media/xx1hjb0i/uperesia-acs-smart-point-paradose-2022.pdf' },
      { label: 'Box Now : offre pour les boutiques en ligne', url: 'https://www.boxnow.gr/en/e-shops' },
      { label: 'E-commerce Germany : panorama du e-commerce en Grèce (novembre 2025)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-greece/' },
    ],
  },
  {
    slug: 'croatie',
    iso: 'HR',
    name: { fr: 'Croatie', en: 'Croatia' },
    inName: 'en Croatie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Zagreb', 'Split', 'Rijeka', 'Osijek', 'Zadar'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Croatie : paiement à la livraison | Zuri',
      en: 'Sell online in Croatia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Croatie : boutique gratuite en euros, paiement pouzećem à la livraison, closers, zones de livraison à Zagreb, Split et sur les îles.',
      en: 'Sell online in Croatia: free store in euros, cash on delivery (pouzećem), closers, delivery zones in Zagreb, Split and on the islands.',
    },
    h1: {
      fr: 'Vendre en ligne en Croatie, de Zagreb à la Dalmatie',
      en: 'Sell online in Croatia, from Zagreb to Dalmatia',
    },
    intro: {
      fr: 'En Croatie, payer pouzećem, c’est-à-dire à la livraison, reste une habitude très répandue pour les achats en ligne. Avec Zuri, tu crées une boutique légère, tes prix s’affichent en euros, et tes clients paient le livreur quand le colis arrive.',
      en: 'In Croatia, paying pouzećem, meaning on delivery, is still a very common habit for online shopping. With Zuri, you build a light store, your prices show in euros, and customers pay the courier when the parcel arrives.',
    },
    market: [
      {
        fr: 'Selon le guide des moyens de paiement d’Adyen, environ la moitié des Croates préfèrent payer à la livraison leurs achats en ligne. DPD Croatie le décrit aussi comme un moyen très courant de payer une commande en ligne. Beaucoup de clients ont une carte bancaire, mais préfèrent ne pas la saisir sur un site qu’ils découvrent.',
        en: 'According to Adyen’s payment methods guide, about half of Croatians prefer to pay on delivery for online purchases. DPD Croatia also describes it as a very common way to pay for online orders. Many customers own a bank card but would rather not type it on a site they have just found.',
      },
      {
        fr: 'Les transporteurs les plus connus sont Hrvatska pošta, GLS, DPD et Overseas Express. GLS encaisse le montant indiqué sur l’étiquette et le reverse automatiquement à l’expéditeur, et le client peut payer son colis par carte. DPD propose aussi le paiement sans contact au livreur là où le service est disponible. Hrvatska pošta et GLS ont des paketomats (casiers à colis) où le client peut payer puis retirer son colis.',
        en: 'The best known carriers are Hrvatska pošta, GLS, DPD and Overseas Express. GLS collects the amount on the label and pays it back to the sender automatically, and customers can pay for their parcel by card. DPD also offers contactless card payment to the courier where the service is available. Hrvatska pošta and GLS run parcel lockers (paketomats) where customers can pay and then collect their parcel.',
      },
      {
        fr: 'Les adresses sont classiques : rue, numéro, code postal et ville. Dans les immeubles, le nom sur la boîte aux lettres et l’interphone compte. Les îles de l’Adriatique et certaines zones de l’intérieur demandent plus de temps de livraison, et la saison touristique sur la côte peut changer les délais et les adresses (locations, résidences secondaires).',
        en: 'Addresses are standard: street, number, postcode and city. In apartment buildings, the name on the mailbox and intercom matters. Adriatic islands and some inland areas take longer to reach, and the tourist season on the coast can change delays and addresses (rentals, holiday homes).',
      },
      {
        fr: 'Instagram et Facebook pèsent beaucoup dans les décisions d’achat, et TikTok progresse. WhatsApp et Viber servent souvent à joindre le client. Les temps forts : le Black Friday, Noël et l’Avent, Pâques, les soldes saisonnières (hiver et été) et la rentrée de septembre.',
        en: 'Instagram and Facebook weigh heavily on buying decisions, and TikTok is growing. WhatsApp and Viber are often used to reach customers. Key periods: Black Friday, Christmas and Advent, Easter, seasonal sales (winter and summer) and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Découpe tes zones de livraison dans Zuri : Zagreb, grandes villes (Split, Rijeka, Osijek), reste du continent, et une zone « îles » avec un frais et un délai à part.',
        en: 'Split your delivery zones in Zuri: Zagreb, big cities (Split, Rijeka, Osijek), rest of the mainland, and an “islands” zone with its own fee and delay.',
      },
      {
        fr: 'Écris ton formulaire et ton bouton d’achat en croate (« Naruči », « Plaćanje pouzećem »). Zuri te laisse renommer les libellés et le texte du bouton.',
        en: 'Write your form and buy button in Croatian (“Naruči”, “Plaćanje pouzećem”). Zuri lets you rename field labels and the button text.',
      },
      {
        fr: 'Confirme chaque commande avant l’envoi. Avec les closers de Zuri, les commandes sont attribuées automatiquement et chacune passe en confirmée ou injoignable : tu évites de payer des retours pour rien.',
        en: 'Confirm every order before shipping. With Zuri closers, orders are assigned automatically and each one is marked confirmed or unreachable: you avoid paying for pointless returns.',
      },
      {
        fr: 'Sois transparent sur le paiement : avec Zuri en Croatie, tes prix s’affichent en euros et tu encaisses en paiement à la livraison (le transporteur encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri en Croatie.',
        en: 'Be upfront about payment: with Zuri in Croatia, your prices show in euros and you collect cash on delivery (the carrier collects and pays you back). Online payment is not offered by Zuri in Croatia yet.',
      },
      {
        fr: 'Utilise les packs (1, 2, 3 pièces) et la livraison offerte au-dessus d’un montant pour faire monter le panier, surtout pour les envois vers les îles.',
        en: 'Use bundles (1, 2, 3 pieces) and free delivery above a set amount to raise basket size, especially for island shipments.',
      },
      {
        fr: 'Relance les paniers abandonnés et installe tes pixels Facebook (avec l’API Conversions) et TikTok : tu récupères des ventes et tes pubs apprennent des vraies commandes.',
        en: 'Recover abandoned carts and set up your Facebook (with the Conversions API) and TikTok pixels: you win back sales and your ads learn from real orders.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram.', en: 'Cosmetics and skin care, often requested on Instagram.' },
      { fr: 'Articles d’été et de plage, à préparer avant la saison.', en: 'Summer and beach items, to prepare before the season.' },
      { fr: 'Petit électroménager de cuisine et objets pratiques pour la maison.', en: 'Small kitchen appliances and practical home items.' },
      { fr: 'Accessoires téléphone et voiture.', en: 'Phone and car accessories.' },
      { fr: 'Cadeaux et décoration pour l’Avent et Noël.', en: 'Gifts and decor for Advent and Christmas.' },
      { fr: 'Produits pour bébé et fournitures de rentrée.', en: 'Baby products and back to school supplies.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Croatie ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Croatia? Which payment methods?' },
        a: {
          fr: 'Avec Zuri en Croatie, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Selon le transporteur, ton client peut parfois régler le livreur par carte, mais c’est un service du transporteur. Le paiement en ligne n’est pas encore proposé par Zuri en Croatie.',
          en: 'With Zuri in Croatia, you collect cash on delivery: the courier or delivery company collects at the door and pays you back. Depending on the carrier, your customer can sometimes pay the courier by card, but that is the carrier’s service. Online payment is not offered by Zuri in Croatia yet.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Croatie ?', en: 'Which currency are my prices shown in for Croatia?' },
        a: {
          fr: 'En euros (EUR), la monnaie de la Croatie depuis 2023. Zuri gère l’euro et le propose automatiquement à la création de ta boutique.',
          en: 'In euros (EUR), Croatia’s currency since 2023. Zuri supports the euro and suggests it automatically when you create your store.',
        },
      },
      {
        q: { fr: 'Quel transporteur choisir pour le paiement pouzećem ?', en: 'Which carrier should I use for cash on delivery?' },
        a: {
          fr: 'Compare Hrvatska pošta, GLS, DPD et Overseas Express sur trois points : frais d’encaissement, délai de reversement et couverture des îles. Demande leurs conditions pour ton volume avant de choisir.',
          en: 'Compare Hrvatska pošta, GLS, DPD and Overseas Express on three points: collection fees, payout time and island coverage. Ask for their terms for your volume before you choose.',
        },
      },
      {
        q: { fr: 'Comment vendre aux touristes l’été ?', en: 'How do I sell to tourists in summer?' },
        a: {
          fr: 'Si tu livres sur la côte en saison, demande l’adresse exacte de location et un numéro joignable, et confirme le créneau : un client de passage peut partir avant l’arrivée du colis.',
          en: 'If you deliver on the coast in season, ask for the exact rental address and a reachable number, and confirm the time slot: a visitor may leave before the parcel arrives.',
        },
      },
    ],
    sources: [
      { label: 'Adyen : moyens de paiement en Croatie', url: 'https://www.adyen.com/payment-methods-guides/europe/croatia' },
      { label: 'DPD Croatie : paiement sans contact du colis livré contre remboursement', url: 'https://dpd.com/hr/en/beskontaktno-placanje-pouzecem' },
      { label: 'GLS Croatie : réception des colis, paketomats et modes de paiement du pouzeće', url: 'https://gls-group.com/HR/hr/privatni-korisnici/primanje-paketa/' },
      { label: 'Overseas Express : livraison en Croatie et envois contre remboursement', url: 'https://overseas.hr/en/business-customers/delivery-within-croatia' },
      { label: 'E-commerce Germany : panorama du e-commerce en Croatie (décembre 2025)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-croatia/' },
    ],
  },
  {
    slug: 'serbie',
    iso: 'RS',
    name: { fr: 'Serbie', en: 'Serbia' },
    inName: 'en Serbie',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'RSD', label: { fr: 'dinar serbe', en: 'Serbian dinar' } },
    cities: ['Belgrade', 'Novi Sad', 'Niš', 'Kragujevac', 'Subotica'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Serbie : paiement à la livraison | Zuri',
      en: 'Sell online in Serbia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Serbie : boutique gratuite en dinars, paiement pouzećem à la livraison, closers, zones de livraison à Belgrade et Novi Sad.',
      en: 'Sell online in Serbia: free store in dinars, cash on delivery (pouzećem), closers, delivery zones in Belgrade and Novi Sad.',
    },
    h1: {
      fr: 'Vendre en ligne en Serbie avec le paiement pouzećem',
      en: 'Sell online in Serbia with cash on delivery',
    },
    intro: {
      fr: 'En Serbie, le paiement à la livraison, pouzećem, reste très présent dans le e-commerce, surtout pour un premier achat. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en dinars, et tes clients paient le coursier à la porte.',
      en: 'In Serbia, cash on delivery, pouzećem, is still very present in e-commerce, especially for a first order. With Zuri, you build a store that loads fast on phones, your prices show in dinars, and customers pay the courier at the door.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison reste bien installé en Serbie, en particulier chez les clients qui achètent pour la première fois et dans les régions éloignées des grandes villes, même si la carte et les paiements numériques progressent. La confiance joue beaucoup : face à une boutique inconnue, beaucoup préfèrent payer en voyant le colis.',
        en: 'Cash on delivery is still well rooted in Serbia, especially among first time buyers and in areas far from the big cities, even though cards and digital payments are growing. Trust plays a big part: facing an unknown store, many people prefer to pay when they see the parcel.',
      },
      {
        fr: 'Les principaux services express sont AKS, BEX, City Express, D Express et Post Express (Pošta Srbije), qui proposent l’envoi contre remboursement (otkupna pošiljka) : le coursier encaisse et l’argent est reversé sur ton compte. Dans l’étude de l’autorité RATEL sur la fin 2023, environ 80,5 % des colis ont été livrés en un jour. Selon les conditions générales des coursiers, le client paie et signe avant de pouvoir ouvrir le colis, en espèces ou par carte selon le mode de livraison.',
        en: 'The main express services are AKS, BEX, City Express, D Express and Post Express (Pošta Srbije), which offer cash on delivery shipments (otkupna pošiljka): the courier collects and the money is paid back to your account. In the RATEL regulator’s study of late 2023, about 80.5% of parcels were delivered within one day. Under couriers’ general terms, customers pay and sign before they can open the parcel, in cash or by card depending on the delivery option.',
      },
      {
        fr: 'Les adresses suivent le schéma rue, numéro, code postal et ville, avec souvent un numéro d’appartement et un étage dans les immeubles de Belgrade et de Novi Sad. La Serbie ne fait pas partie de l’Union européenne : un produit expédié depuis l’étranger passe la douane, donc un stock local livre bien plus vite.',
        en: 'Addresses follow the street, number, postcode and city pattern, often with a flat number and floor in Belgrade and Novi Sad buildings. Serbia is not in the European Union: a product shipped from abroad goes through customs, so local stock delivers much faster.',
      },
      {
        fr: 'Facebook et Instagram sont les grands réseaux sociaux du pays, et TikTok monte chez les jeunes. Viber est très utilisé pour échanger avec les clients. Les temps forts : le Black Friday, le Nouvel An (le grand moment des cadeaux), Noël orthodoxe le 7 janvier, la Pâque orthodoxe, les soldes saisonnières et la rentrée de septembre.',
        en: 'Facebook and Instagram are the country’s main social networks, and TikTok is growing with young people. Viber is widely used to talk with customers. Key periods: Black Friday, New Year (the big gift moment), Orthodox Christmas on 7 January, Orthodox Easter, seasonal sales and back to school in September.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones dans Zuri : Belgrade, Novi Sad, autres grandes villes (Niš, Kragujevac) et reste du pays, chacune avec son frais. Ajoute la livraison offerte au-dessus d’un montant pour pousser les packs.',
        en: 'Set up zones in Zuri: Belgrade, Novi Sad, other big cities (Niš, Kragujevac) and the rest of the country, each with its own fee. Add free delivery above a set amount to push bundles.',
      },
      {
        fr: 'Écris ton formulaire en serbe (« Poruči », « Plaćanje pouzećem ») et ajoute un champ « étage et numéro d’appartement ». Zuri te laisse renommer les libellés et le bouton.',
        en: 'Write your form in Serbian (“Poruči”, “Plaćanje pouzećem”) and add a “floor and flat number” field. Zuri lets you rename the labels and the button.',
      },
      {
        fr: 'Appelle ou écris sur Viber ou WhatsApp à chaque nouveau client avant l’envoi. Tes closers dans Zuri reçoivent les commandes automatiquement et les passent en confirmée ou injoignable.',
        en: 'Call or message each new customer on Viber or WhatsApp before shipping. Your closers in Zuri receive orders automatically and mark them confirmed or unreachable.',
      },
      {
        fr: 'Dis honnêtement comment on paie : avec Zuri en Serbie, tes prix s’affichent en dinars (RSD) et tu encaisses en paiement à la livraison (le coursier encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri en Serbie.',
        en: 'Be honest about payment: with Zuri in Serbia, your prices show in dinars (RSD) and you collect cash on delivery (the courier collects and pays you back). Online payment is not offered by Zuri in Serbia yet.',
      },
      {
        fr: 'Comme le client paie avant d’ouvrir le colis, rassure-le à la confirmation : envoie une photo ou une courte vidéo du produit sur Viber ou WhatsApp avant l’envoi.',
        en: 'Since customers pay before opening the parcel, reassure them at confirmation: send a photo or short video of the product on Viber or WhatsApp before shipping.',
      },
      {
        fr: 'Garde ton stock en Serbie : avec la douane, un colis venu de l’étranger arrive trop tard et le client refuse plus souvent.',
        en: 'Keep your stock in Serbia: with customs, a parcel from abroad arrives too late and customers refuse it more often.',
      },
      {
        fr: 'Prépare tes offres du Nouvel An dès novembre, avec un compte à rebours et un stock limité affiché, et installe tes pixels Facebook (API Conversions) et TikTok.',
        en: 'Prepare your New Year offers from November, with a countdown timer and limited stock shown, and set up your Facebook (Conversions API) and TikTok pixels.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and skin care, often requested on Instagram and TikTok.' },
      { fr: 'Petit électroménager et objets pratiques pour la cuisine.', en: 'Small appliances and practical kitchen items.' },
      { fr: 'Accessoires téléphone, auto et petits outils.', en: 'Phone and car accessories and small tools.' },
      { fr: 'Cadeaux du Nouvel An : coffrets, bijoux, jouets.', en: 'New Year gifts: gift sets, jewellery, toys.' },
      { fr: 'Articles de sport et de bien-être à domicile.', en: 'Sport and home wellness items.' },
      { fr: 'Produits pour bébé et fournitures de rentrée.', en: 'Baby products and back to school supplies.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Serbie ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Serbia? Which payment methods?' },
        a: {
          fr: 'Avec Zuri en Serbie, tu encaisses en paiement à la livraison : le coursier ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en Serbie. Si un vendeur demande un acompte, c’est sur son propre compte, en dehors de Zuri.',
          en: 'With Zuri in Serbia, you collect cash on delivery: the courier or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in Serbia yet. If a seller asks for a deposit, it goes to their own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Serbie ?', en: 'Which currency are my prices shown in for Serbia?' },
        a: {
          fr: 'En dinars serbes (RSD). Zuri gère le dinar et le propose automatiquement quand tu crées ta boutique en choisissant la Serbie.',
          en: 'In Serbian dinars (RSD). Zuri supports the dinar and suggests it automatically when you create your store and pick Serbia.',
        },
      },
      {
        q: { fr: 'Quels coursiers livrent contre remboursement en Serbie ?', en: 'Which couriers deliver with cash on delivery in Serbia?' },
        a: {
          fr: 'Les grands services express sont AKS, BEX, City Express, D Express et Post Express. Compare leurs frais d’encaissement, leur délai de reversement et leur service client avant de choisir.',
          en: 'The main express services are AKS, BEX, City Express, D Express and Post Express. Compare their collection fees, payout time and customer service before choosing.',
        },
      },
      {
        q: { fr: 'Puis-je faire du dropshipping depuis la Chine vers la Serbie ?', en: 'Can I dropship from China to Serbia?' },
        a: {
          fr: 'C’est risqué en paiement à la livraison : la douane et les délais font monter les refus. Un petit stock local, livré en un ou deux jours, marche beaucoup mieux.',
          en: 'It is risky with cash on delivery: customs and delays push refusals up. A small local stock, delivered in a day or two, works much better.',
        },
      },
    ],
    sources: [
      { label: 'E-commerce Germany : panorama du e-commerce en Serbie (mars 2026)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-serbia/' },
      { label: 'N1 : analyse RATEL des services express en Serbie (mai 2024)', url: 'https://n1info.rs/biznis/koliko-posiljaka-je-uruceno-na-vreme-a-koliko-je-izgubljeno-analiza-kurirskih-usluga-u-srbiji/' },
      { label: 'Novosti : règles de remise des colis contre remboursement en Serbie (février 2026)', url: 'https://www.novosti.rs/ekonomija/vesti/1578112/nedoumice-oko-posiljki-postar-otkrio-nesto-sto-malo-zna-razbesneo-srbe' },
    ],
  },
  {
    slug: 'portugal',
    iso: 'PT',
    name: { fr: 'Portugal', en: 'Portugal' },
    inName: 'au Portugal',
    region: 'europe',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Lisbonne', 'Porto', 'Braga', 'Coimbra', 'Faro', 'Funchal'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Portugal : paiement à la livraison | Zuri',
      en: 'Sell online in Portugal: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Portugal : boutique gratuite en euros, paiement à la livraison (cobrança) pour les clients qui le préfèrent, zones à Lisbonne et Porto.',
      en: 'Sell online in Portugal: free store in euros, cash on delivery for customers who prefer it, delivery zones in Lisbon and Porto.',
    },
    h1: {
      fr: 'Vendre en ligne au Portugal avec le paiement à la livraison',
      en: 'Sell online in Portugal with cash on delivery',
    },
    intro: {
      fr: 'Soyons honnêtes : au Portugal, la plupart des achats en ligne se paient par MB WAY, par référence Multibanco ou par carte. Le paiement à la livraison, la cobrança, reste minoritaire, mais il sert une partie des clients et beaucoup de petites boutiques qui vendent sur Instagram et Facebook. Avec Zuri, tes prix s’affichent en euros et tu encaisses à la livraison.',
      en: 'To be honest: in Portugal, most online purchases are paid with MB WAY, a Multibanco reference or a card. Cash on delivery, called cobrança, is a minority, but it serves part of the market and many small stores selling on Instagram and Facebook. With Zuri, your prices show in euros and you collect on delivery.',
    },
    market: [
      {
        fr: 'Le Portugal a ses propres moyens de paiement : MB WAY, le portefeuille mobile national, très répandu, et Multibanco, qui permet de payer un achat en ligne avec une référence au distributeur ou dans sa banque en ligne. Ce sont des faits du marché : ils ne passent pas par Zuri. Le paiement à la livraison y est donc moins central que dans les Balkans ou en Grèce.',
        en: 'Portugal has its own payment methods: MB WAY, the national mobile wallet, which is widespread, and Multibanco, which lets people pay an online purchase with a reference at an ATM or in their online banking. These are market facts: they do not go through Zuri. Cash on delivery is therefore less central than in the Balkans or Greece.',
      },
      {
        fr: 'La cobrança garde pourtant son public : clients qui ne veulent pas payer avant de voir le produit, personnes plus âgées, acheteurs qui découvrent une petite marque sur les réseaux. Des transporteurs la proposent aux vendeurs, comme GLS avec son Cash Service : le livreur encaisse et GLS reverse l’argent sur ton compte. CTT, l’opérateur postal national, est aussi un acteur central de la livraison de colis.',
        en: 'Cobrança still has its audience: customers who will not pay before seeing the product, older people, buyers discovering a small brand on social media. Carriers offer it to sellers, such as GLS with its Cash Service: the driver collects the money and GLS pays it into your account. CTT, the national postal operator, is also a central player in parcel delivery.',
      },
      {
        fr: 'Les adresses sont structurées (rue, numéro, étage, code postal à 7 chiffres) et l’étage se note souvent avec le côté, par exemple « 2.º Esq. » ou « 3.º Dto. ». Madère et les Açores sont des îles : les délais et les frais d’envoi y sont plus élevés qu’entre Lisbonne et Porto.',
        en: 'Addresses are structured (street, number, floor, 7 digit postcode) and the floor often comes with the side, for example “2.º Esq.” or “3.º Dto.”. Madeira and the Azores are islands: delivery times and fees are higher there than between Lisbon and Porto.',
      },
      {
        fr: 'WhatsApp est utilisé par une très grande partie de la population, suivi d’Instagram et de Facebook, et TikTok touche une bonne partie des adultes. Les temps forts : le Black Friday, Noël, les soldes (saldos) de janvier et d’été, la rentrée des classes en septembre et les fêtes populaires de juin à Lisbonne et Porto.',
        en: 'WhatsApp is used by a very large share of the population, followed by Instagram and Facebook, and TikTok reaches a good share of adults. Key periods: Black Friday, Christmas, January and summer sales (saldos), back to school in September and the popular June festivals in Lisbon and Porto.',
      },
    ],
    tips: [
      {
        fr: 'Dis les choses clairement sur ta page : avec Zuri au Portugal, tes prix s’affichent en euros et tu encaisses en paiement à la livraison (le transporteur encaisse et te reverse l’argent). Le paiement en ligne n’est pas encore proposé par Zuri au Portugal, donc MB WAY et Multibanco ne sont pas disponibles sur ta boutique Zuri.',
        en: 'Say it clearly on your page: with Zuri in Portugal, your prices show in euros and you collect cash on delivery (the carrier collects and pays you back). Online payment is not offered by Zuri in Portugal yet, so MB WAY and Multibanco are not available on your Zuri store.',
      },
      {
        fr: 'Vise les clients pour qui la cobrança rassure : produits découverts en vidéo, petite marque encore inconnue, premier achat. Mets « Pagamento na entrega » bien en vue dans ton bouton d’achat, que tu peux renommer dans Zuri.',
        en: 'Target customers for whom cobrança is reassuring: products discovered on video, a small brand nobody knows yet, a first order. Put “Pagamento na entrega” clearly in your buy button, which you can rename in Zuri.',
      },
      {
        fr: 'Crée tes zones dans Zuri : Grand Lisbonne, Grand Porto, reste du continent, et Madère et Açores à part (ou pas du tout si ton transporteur n’y fait pas la cobrança).',
        en: 'Set up zones in Zuri: Greater Lisbon, Greater Porto, rest of the mainland, and Madeira and the Azores separately (or not at all if your carrier does not offer cobrança there).',
      },
      {
        fr: 'Confirme chaque commande sur WhatsApp avant l’envoi. Les closers de Zuri reçoivent les commandes automatiquement et les passent en confirmée ou injoignable : le transporteur facture souvent les retours, autant les éviter.',
        en: 'Confirm each order on WhatsApp before shipping. Zuri closers receive orders automatically and mark them confirmed or unreachable: carriers often charge for returns, so it pays to avoid them.',
      },
      {
        fr: 'Ajoute dans ton formulaire un champ « étage et côté » (Esq., Dto.) : c’est le détail qui manque le plus souvent dans les immeubles.',
        en: 'Add a “floor and side” field (Esq., Dto.) to your form: it is the detail most often missing in apartment buildings.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok, et utilise les codes promo et les packs pour le Black Friday et Noël.',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels, and use promo codes and bundles for Black Friday and Christmas.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and skin care, often requested on Instagram and TikTok.' },
      { fr: 'Gadgets et petit électroménager qui se montrent bien en vidéo.', en: 'Gadgets and small appliances that show well on video.' },
      { fr: 'Accessoires de mode et bijoux fantaisie.', en: 'Fashion accessories and costume jewellery.' },
      { fr: 'Produits pratiques pour la maison et la voiture.', en: 'Practical home and car products.' },
      { fr: 'Idées cadeaux pour Noël et la fête des mères.', en: 'Gift ideas for Christmas and Mother’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Portugal ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Portugal? Which payment methods?' },
        a: {
          fr: 'Avec Zuri au Portugal, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri au Portugal : MB WAY, Multibanco et la carte ne sont pas disponibles sur ta boutique Zuri.',
          en: 'With Zuri in Portugal, you collect cash on delivery: the courier or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in Portugal yet: MB WAY, Multibanco and cards are not available on your Zuri store.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix au Portugal ?', en: 'Which currency are my prices shown in for Portugal?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose automatiquement quand tu crées ta boutique en choisissant le Portugal.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it automatically when you create your store and pick Portugal.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison vaut-il le coup au Portugal ?', en: 'Is cash on delivery worth it in Portugal?' },
        a: {
          fr: 'Il est minoritaire face à MB WAY et Multibanco, mais il reste utile pour une partie des clients et pour les petites boutiques qui vendent sur les réseaux sociaux. Si tes clients sont surtout jeunes et habitués à MB WAY, attends-toi à moins de commandes qu’en Grèce ou en Serbie, et confirme bien chaque commande.',
          en: 'It is a minority next to MB WAY and Multibanco, but it is still useful for part of the market and for small stores selling on social media. If your customers are mostly young and used to MB WAY, expect fewer orders than in Greece or Serbia, and confirm each order carefully.',
        },
      },
      {
        q: { fr: 'Quel transporteur pour la cobrança au Portugal ?', en: 'Which carrier for cash on delivery in Portugal?' },
        a: {
          fr: 'GLS propose un Cash Service où le livreur encaisse pour toi, et d’autres transporteurs ont des offres similaires. Compare les frais, le plafond par colis et le délai de reversement, et vérifie la couverture de Madère et des Açores.',
          en: 'GLS offers a Cash Service where the driver collects for you, and other carriers have similar offers. Compare fees, the per parcel cap and payout time, and check coverage for Madeira and the Azores.',
        },
      },
    ],
    sources: [
      { label: 'Stripe : les paiements au Portugal (MB WAY, Multibanco)', url: 'https://stripe.com/resources/more/payments-in-portugal' },
      { label: 'E-commerce Germany : panorama du e-commerce au Portugal (avril 2026)', url: 'https://ecommercegermany.com/blog/european-ecommerce-overview-portugal/' },
      { label: 'GLS Portugal : Cash Service (paiement à la livraison)', url: 'https://gls-group.com/PT/pt/cash-service/' },
    ],
  },
]

export const DELIVERY_W2_EUROPE_SUD: Record<string, L10n> = {
  grece: {
    fr: 'En Grèce, ACS, ELTA Courier, Speedex et Geniki Taxydromiki livrent dans tout le pays, et des casiers comme ACS Smartpoint ou Box Now complètent la livraison à domicile ; l’antikatavoli est encaissée à la porte ou au casier. Les îles demandent un délai plus long.',
    en: 'In Greece, ACS, ELTA Courier, Speedex and Geniki Taxydromiki deliver nationwide, and lockers such as ACS Smartpoint or Box Now complement home delivery; cash on delivery is collected at the door or at the locker. Islands take longer.',
  },
  croatie: {
    fr: 'En Croatie, Hrvatska pošta, GLS, DPD et Overseas Express livrent contre remboursement (pouzećem) et reversent l’argent au vendeur ; chez certains transporteurs, le client peut même payer le livreur par carte. Les îles de l’Adriatique demandent plus de délai.',
    en: 'In Croatia, Hrvatska pošta, GLS, DPD and Overseas Express deliver with cash on delivery (pouzećem) and pay sellers back; with some carriers, customers can even pay the courier by card. Adriatic islands take longer.',
  },
  serbie: {
    fr: 'En Serbie, les services express AKS, BEX, City Express, D Express et Post Express livrent contre remboursement et reversent l’argent au vendeur, avec une grande partie des colis livrés en un jour.',
    en: 'In Serbia, the express services AKS, BEX, City Express, D Express and Post Express deliver with cash on delivery and pay sellers back, with a large share of parcels delivered within one day.',
  },
  portugal: {
    fr: 'Au Portugal, CTT et des transporteurs comme GLS livrent partout sur le continent, et la cobrança (paiement à la livraison) existe mais reste minoritaire face à MB WAY et Multibanco. Madère et les Açores demandent plus de délai.',
    en: 'In Portugal, CTT and carriers such as GLS deliver across the mainland, and cobrança (cash on delivery) exists but remains a minority next to MB WAY and Multibanco. Madeira and the Azores take longer.',
  },
}

export const CITIES_W2_EUROPE_SUD: CityData[] = [
  { slug: 'athens', name: 'Athènes', nameEn: 'Athens', country: 'grece', big: true, areas: ['Kolonaki', 'Pagrati', 'Kypseli', 'Nea Smyrni', 'Glyfada', 'Marousi', 'Kifisia', 'Chalandri', 'Peristeri', 'Le Pirée'], note: { fr: 'Capitale de la Grèce, Athènes et l’Attique réunissent une grande partie de la population et de l’activité économique du pays, et donc beaucoup d’acheteurs en ligne.', en: 'Greece’s capital, Athens and Attica gather a large part of the country’s population and economic activity, and so many online shoppers.' }, tip: { fr: 'L’agglomération est vaste : sépare le centre, les banlieues nord (Marousi, Kifisia, Chalandri), le sud côtier (Glyfada) et l’ouest (Peristeri, Le Pirée) en zones, et demande l’étage et le nom sur l’interphone.', en: 'The metro area is large: split the centre, the northern suburbs (Marousi, Kifisia, Chalandri), the southern coast (Glyfada) and the west (Peristeri, Piraeus) into zones, and ask for the floor and the name on the intercom.' } },
  { slug: 'thessaloniki', name: 'Thessalonique', nameEn: 'Thessaloniki', country: 'grece', areas: ['Ladadika', 'Ano Poli', 'Toumba', 'Charilaou', 'Kalamaria', 'Pylaia', 'Panorama', 'Neapoli', 'Stavroupoli', 'Evosmos'], note: { fr: 'Deuxième ville de Grèce et grand port du nord, Thessalonique est le centre commercial de la Macédoine grecque, avec une importante population étudiante.', en: 'Greece’s second city and the main northern port, Thessaloniki is the trading centre of Greek Macedonia, with a large student population.' }, tip: { fr: 'La ville s’étire le long du golfe : regroupe l’est (Kalamaria, Pylaia, Panorama) et l’ouest (Neapoli, Stavroupoli, Evosmos) dans des tournées séparées.', en: 'The city stretches along the gulf: group the east (Kalamaria, Pylaia, Panorama) and the west (Neapoli, Stavroupoli, Evosmos) into separate rounds.' } },
  { slug: 'zagreb', name: 'Zagreb', country: 'croatie', big: true, areas: ['Donji grad', 'Gornji grad', 'Trnje', 'Trešnjevka', 'Črnomerec', 'Maksimir', 'Dubrava', 'Novi Zagreb', 'Špansko', 'Sesvete'], note: { fr: 'Capitale et première ville de Croatie, Zagreb concentre une grande part de l’activité économique et des acheteurs en ligne du pays.', en: 'Croatia’s capital and largest city, Zagreb concentrates a large share of the country’s economic activity and online shoppers.' }, tip: { fr: 'La Save coupe la ville en deux : fais une zone pour Novi Zagreb au sud du fleuve et une autre pour les quartiers éloignés de l’est comme Sesvete et Dubrava.', en: 'The Sava river cuts the city in two: make one zone for Novi Zagreb south of the river and another for the far eastern districts such as Sesvete and Dubrava.' } },
  { slug: 'split', name: 'Split', country: 'croatie', areas: ['Varoš', 'Lučac', 'Bačvice', 'Meje', 'Split 3', 'Pujanke', 'Žnjan', 'Mertojak', 'Kman'], note: { fr: 'Deuxième ville de Croatie et grand port de Dalmatie, Split est la porte d’entrée vers de nombreuses îles et vit fortement au rythme du tourisme.', en: 'Croatia’s second city and Dalmatia’s main port, Split is the gateway to many islands and lives strongly to the rhythm of tourism.' }, tip: { fr: 'Sépare Split ville et les îles voisines (Brač, Hvar, Šolta) dans tes zones : les colis passent par le ferry, donc le délai et le frais sont plus élevés.', en: 'Separate Split itself from nearby islands (Brač, Hvar, Šolta) in your zones: parcels go by ferry, so delay and fee are higher.' } },
  { slug: 'belgrade', name: 'Belgrade', country: 'serbie', big: true, areas: ['Stari grad', 'Vračar', 'Savski venac', 'Novi Beograd', 'Zemun', 'Zvezdara', 'Voždovac', 'Čukarica', 'Palilula', 'Rakovica'], note: { fr: 'Capitale de la Serbie, Belgrade est le premier marché du pays et le centre de la plupart des entreprises de commerce en ligne et de livraison.', en: 'Serbia’s capital, Belgrade is the country’s largest market and home to most e-commerce and delivery companies.' }, tip: { fr: 'La Save et le Danube séparent Novi Beograd et Zemun du centre : fais-en une zone à part, et demande toujours l’étage et le numéro d’appartement.', en: 'The Sava and the Danube separate New Belgrade and Zemun from the centre: make them a separate zone, and always ask for the floor and flat number.' } },
  { slug: 'novi-sad', name: 'Novi Sad', country: 'serbie', areas: ['Centar', 'Liman', 'Grbavica', 'Podbara', 'Detelinara', 'Novo naselje', 'Telep', 'Klisa', 'Petrovaradin', 'Sremska Kamenica'], note: { fr: 'Deuxième ville de Serbie et capitale de la Voïvodine, Novi Sad est un centre universitaire et industriel dynamique.', en: 'Serbia’s second city and the capital of Vojvodina, Novi Sad is a lively university and industrial centre.' }, tip: { fr: 'Petrovaradin et Sremska Kamenica sont sur l’autre rive du Danube : prévois une zone à part avec un délai un peu plus long.', en: 'Petrovaradin and Sremska Kamenica are across the Danube: set a separate zone with a slightly longer delay.' } },
  { slug: 'lisbon', name: 'Lisbonne', nameEn: 'Lisbon', country: 'portugal', big: true, areas: ['Baixa', 'Alfama', 'Avenidas Novas', 'Campo de Ourique', 'Belém', 'Benfica', 'Lumiar', 'Parque das Nações', 'Amadora', 'Odivelas'], note: { fr: 'Capitale du Portugal, Lisbonne et son agglomération forment le premier bassin économique du pays.', en: 'Portugal’s capital, Lisbon and its metro area form the country’s largest economic hub.' }, tip: { fr: 'Les quartiers historiques ont des rues étroites et en pente : demande l’étage et le côté (Esq., Dto.), et sépare Lisbonne ville des communes voisines comme Amadora et Odivelas dans tes zones.', en: 'Historic districts have narrow, steep streets: ask for the floor and side (Esq., Dto.), and split Lisbon city from neighbouring towns such as Amadora and Odivelas in your zones.' } },
  { slug: 'porto', name: 'Porto', country: 'portugal', big: true, areas: ['Baixa', 'Boavista', 'Foz do Douro', 'Paranhos', 'Bonfim', 'Campanhã', 'Matosinhos', 'Vila Nova de Gaia', 'Maia', 'Gondomar'], note: { fr: 'Deuxième ville du Portugal, Porto est le centre économique du nord du pays, avec une agglomération qui dépasse largement la ville elle-même.', en: 'Portugal’s second city, Porto is the economic centre of the north, with a metro area much larger than the city itself.' }, tip: { fr: 'Vila Nova de Gaia est de l’autre côté du Douro et Matosinhos, Maia et Gondomar sont des communes à part : crée une zone « Grand Porto » distincte de Porto ville.', en: 'Vila Nova de Gaia is across the Douro, and Matosinhos, Maia and Gondomar are separate towns: create a “Greater Porto” zone distinct from Porto city.' } },
]
