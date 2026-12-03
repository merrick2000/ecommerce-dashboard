/**
 * Pages pays (vague 1, Afrique du Nord, Afrique de l’Est et océan Indien) : Égypte, Mauritanie, Éthiopie,
 * Somalie, Maurice, Seychelles. Même structure que countries.ts.
 * Règles : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits locaux prudents.
 * Aucune de ces devises n’est gérée à l’affichage par Zuri : les pages le disent honnêtement.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W1_NORD_EST: CountryPage[] = [
  {
    slug: 'egypte',
    iso: 'EG',
    name: { fr: 'Égypte', en: 'Egypt' },
    inName: 'en Égypte',
    region: 'afrique-nord',
    primaryLang: 'en',
    currency: { code: 'EGP', label: { fr: 'livre égyptienne (EGP), prix affichés en USD sur Zuri', en: 'Egyptian pound (EGP), prices shown in USD on Zuri' } },
    cities: ['Le Caire', 'Alexandrie', 'Gizeh', 'Port-Saïd', 'Mansourah', 'Tanta'],
    mobileMoney: ['Vodafone Cash', 'Orange Cash', 'InstaPay', 'Fawry'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Égypte : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Egypt: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Égypte : boutique en ligne gratuite, paiement à la livraison au Caire et à Alexandrie, closers, zones de livraison et pixels Facebook/TikTok.',
      en: 'Sell online in Egypt: free online store, cash on delivery in Cairo and Alexandria, a confirmation team, delivery zones and Facebook/TikTok pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Égypte, du Caire à Alexandrie',
      en: 'Sell online in Egypt, from Cairo to Alexandria',
    },
    intro: {
      fr: 'En Égypte, une grande partie des achats en ligne se paie encore en espèces, à la livraison ou dans un point Fawry. Avec Zuri, tu montes une boutique rapide, tu reçois tes commandes en paiement à la livraison, ton équipe les confirme par téléphone et tu suis ce qui est vraiment encaissé.',
      en: 'In Egypt, a large share of online purchases is still paid in cash, on delivery or at a Fawry outlet. With Zuri you build a fast store, take cash on delivery orders, let your team confirm them by phone and track the money you actually collect.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison est très installé dans le e-commerce égyptien. Plusieurs prestataires de paiement qui suivent le marché placent le cash, à la porte ou dans les points de paiement Fawry présents dans tout le pays, devant les autres moyens de paiement en ligne. Beaucoup de clients n’ont pas de carte bancaire, ou préfèrent ne pas l’utiliser sur un site qu’ils ne connaissent pas.',
        en: 'Cash on delivery is deeply rooted in Egyptian e-commerce. Several payment companies that track the market put cash, paid at the door or at Fawry outlets found across the country, ahead of other online payment methods. Many customers have no bank card, or would rather not use it on a site they do not know.',
      },
      {
        fr: 'Le paiement mobile progresse quand même : Vodafone Cash et les portefeuilles des autres opérateurs servent aux transferts du quotidien, et InstaPay permet des virements instantanés depuis le téléphone. Pour un client déjà fidèle, un acompte par Vodafone Cash ou InstaPay peut rassurer les deux côtés. Pour un premier achat, le paiement à la livraison reste le plus simple.',
        en: 'Mobile payment is still growing: Vodafone Cash and the other operators’ wallets handle everyday transfers, and InstaPay allows instant transfers from a phone. For a returning customer, a deposit by Vodafone Cash or InstaPay can reassure both sides. For a first purchase, cash on delivery remains the simplest option.',
      },
      {
        fr: 'Le Caire et Gizeh forment un immense marché, mais aussi un casse-tête de livraison : embouteillages, distances entre Nasr City, Maadi, le Nouveau Caire ou Sheikh Zayed. Des sociétés de livraison spécialisées dans le e-commerce, comme Bosta, collectent l’argent à la porte, gèrent les retours et reversent les fonds aux vendeurs. Alexandrie, Mansourah, Tanta et les villes du Delta se livrent aussi, avec des délais un peu plus longs.',
        en: 'Cairo and Giza make up a huge market, but also a delivery puzzle: traffic jams and long distances between Nasr City, Maadi, New Cairo or Sheikh Zayed. Delivery companies built for e-commerce, such as Bosta, collect cash at the door, handle returns and pay sellers back. Alexandria, Mansoura, Tanta and the Delta cities are covered too, with slightly longer delays.',
      },
      {
        fr: 'Les clients découvrent les produits sur Facebook, Instagram et de plus en plus sur TikTok, et beaucoup posent leurs questions sur WhatsApp ou Messenger avant de commander. Une page et des vidéos en arabe égyptien parlent bien mieux qu’un texte traduit. Les temps forts : le Ramadan, l’Aïd al-Fitr et l’Aïd al-Adha, la rentrée scolaire, la fête des mères du 21 mars et les promotions de novembre, souvent appelées White Friday dans la région.',
        en: 'Customers discover products on Facebook, Instagram and more and more on TikTok, and many ask questions on WhatsApp or Messenger before ordering. A page and videos in Egyptian Arabic land far better than translated text. Peak moments: Ramadan, Eid al-Fitr and Eid al-Adha, back to school, Mother’s Day on 21 March and the November sales, often called White Friday in the region.',
      },
    ],
    tips: [
      {
        fr: 'La livre égyptienne n’est pas encore gérée à l’affichage sur Zuri : affiche tes prix en USD et écris clairement le montant en livres dans ta page et pendant l’appel de confirmation. Tes clients pensent en livres, ne les fais pas calculer.',
        en: 'Zuri does not display Egyptian pounds yet: price in USD and clearly state the amount in pounds on your page and during the confirmation call. Your customers think in pounds, so do not make them do the maths.',
      },
      {
        fr: 'Découpe Le Caire en zones de livraison dans Zuri (centre, Nasr City et Héliopolis, Maadi, Nouveau Caire, Gizeh et Sheikh Zayed) avec un frais par zone, puis ajoute Alexandrie et les autres gouvernorats à part.',
        en: 'Split Cairo into delivery zones in Zuri (downtown, Nasr City and Heliopolis, Maadi, New Cairo, Giza and Sheikh Zayed) with a fee per zone, then add Alexandria and the other governorates separately.',
      },
      {
        fr: 'Appelle chaque commande vite, en arabe égyptien. Mets tes closers dans Zuri : les commandes leur sont attribuées automatiquement, et chacun passe le statut en confirmée ou injoignable. Un client rappelé rapidement refuse beaucoup moins le colis.',
        en: 'Call every order fast, in Egyptian Arabic. Add your closers in Zuri: orders are assigned automatically, and each one marks the order as confirmed or unreachable. A customer called back quickly refuses the parcel far less often.',
      },
      {
        fr: 'Aucun prestataire de paiement intégré à Zuri ne couvre encore l’Égypte. Le paiement à la livraison fonctionne partout ; pour un acompte par Vodafone Cash ou InstaPay, donne ton numéro ou ton identifiant au client en dehors de Zuri et note le paiement dans la commande.',
        en: 'None of Zuri’s built-in payment providers covers Egypt yet. Cash on delivery works everywhere; for a Vodafone Cash or InstaPay deposit, share your number or handle with the customer outside Zuri and note the payment on the order.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri. Optimise tes campagnes sur les achats, pas sur les clics, pour que l’algorithme trouve des clients qui confirment.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri. Optimize campaigns for purchases, not clicks, so the algorithm finds customers who confirm.',
      },
      {
        fr: 'Pendant le Ramadan, les gens sont sur leur téléphone le soir et tard dans la nuit : programme tes pubs et tes appels de confirmation sur ces horaires, et prépare ton stock avant l’Aïd.',
        en: 'During Ramadan, people are on their phones in the evening and late at night: schedule your ads and confirmation calls for those hours, and prepare stock before Eid.',
      },
      {
        fr: 'Suis ton taux de livraison par zone dans Zuri. Si une zone renvoie trop de colis, augmente le frais, demande un acompte ou ajoute une confirmation WhatsApp en plus de l’appel.',
        en: 'Track your delivery rate per zone in Zuri. If one area sends back too many parcels, raise the fee, ask for a deposit or add a WhatsApp confirmation on top of the call.',
      },
    ],
    productIdeas: [
      { fr: 'Produits de beauté et soins du cheveu, souvent demandés en paiement à la livraison.', en: 'Beauty and hair care products, often ordered with cash on delivery.' },
      { fr: 'Ustensiles et petits appareils de cuisine, surtout avant le Ramadan.', en: 'Kitchen tools and small appliances, especially before Ramadan.' },
      { fr: 'Mode modeste, abayas et tenues de fête pour l’Aïd.', en: 'Modest fashion, abayas and festive outfits for Eid.' },
      { fr: 'Accessoires de téléphone et petits gadgets électroniques.', en: 'Phone accessories and small electronic gadgets.' },
      { fr: 'Articles pour bébé et jouets éducatifs, avec des explications rassurantes.', en: 'Baby products and educational toys, with reassuring explanations.' },
      { fr: 'Fournitures et sacs scolaires au moment de la rentrée.', en: 'School supplies and bags around back to school.' },
      { fr: 'Formations et produits digitaux en arabe, livrés par lien après paiement.', en: 'Courses and digital products in Arabic, delivered by link after payment.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Égypte ?', en: 'How do I sell online in Egypt?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits avec des textes en arabe, règle tes zones de livraison au Caire, à Gizeh et à Alexandrie, puis lance une pub Facebook, Instagram ou TikTok. Les commandes arrivent en paiement à la livraison, tes closers les confirment et ta société de livraison encaisse à la porte.',
          en: 'Create your Zuri store, add products with Arabic copy, set delivery zones in Cairo, Giza and Alexandria, then run a Facebook, Instagram or TikTok ad. Orders arrive as cash on delivery, your closers confirm them and your delivery company collects at the door.',
        },
      },
      {
        q: { fr: 'Zuri accepte-t-il Vodafone Cash ou InstaPay en Égypte ?', en: 'Does Zuri support Vodafone Cash or InstaPay in Egypt?' },
        a: {
          fr: 'Pas directement : aucun prestataire intégré à Zuri ne couvre l’Égypte pour l’instant, et Zuri n’encaisse pas la carte bancaire. Le paiement à la livraison fonctionne entièrement. Pour le paiement en ligne, il faudra un prestataire qui couvre le pays.',
          en: 'Not directly: none of Zuri’s built-in providers covers Egypt for now, and Zuri does not process bank cards. Cash on delivery works fully. For online payment, you would need a provider that covers the country.',
        },
      },
      {
        q: { fr: 'En quelle devise afficher mes prix en Égypte ?', en: 'Which currency should I show in Egypt?' },
        a: {
          fr: 'La livre égyptienne n’est pas encore gérée à l’affichage sur Zuri. Affiche en USD et précise le montant en livres dans la description et à la confirmation, pour que le client sache exactement combien il paiera au livreur.',
          en: 'Zuri does not display Egyptian pounds yet. Show USD and state the pound amount in the description and on the confirmation call, so the customer knows exactly what to pay the rider.',
        },
      },
      {
        q: { fr: 'Comment réduire les colis refusés en Égypte ?', en: 'How do I reduce refused parcels in Egypt?' },
        a: {
          fr: 'Appelle vite, confirme le prix total en livres et l’adresse, envoie un récapitulatif WhatsApp et livre en un ou deux jours. Dans Zuri, suis les statuts injoignable et retournée pour repérer les produits ou les zones qui posent problème.',
          en: 'Call fast, confirm the total price in pounds and the address, send a WhatsApp summary and deliver within a day or two. In Zuri, follow the unreachable and returned statuses to spot problem products or areas.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Égypte ?', en: 'Is there a free online store builder in Egypt?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes. Tu paies seulement ta pub et ta livraison.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales. You only pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'Checkout.com : Fawry, paiement en espèces en Égypte', url: 'https://www.checkout.com/payment-methods/fawry' },
      { label: 'Statista : moyens de paiement en Égypte', url: 'https://statista.com/topics/12186/payment-methods-in-egypt' },
      { label: 'Techpoint Africa : Bosta, livraison du dernier kilomètre en Égypte', url: 'https://techpoint.africa/news/bosta-raises-6-4m-series-a/' },
      { label: 'Zawya : valU, Bosta et PayTabs, paiement échelonné à la livraison', url: 'https://www.zawya.com/en/business/retail-and-consumer/valu-bosta-paytabs-partner-to-provide-instalment-on-delivery-in-egypt-uqubbq21' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'mauritanie',
    iso: 'MR',
    name: { fr: 'Mauritanie', en: 'Mauritania' },
    inName: 'en Mauritanie',
    region: 'afrique-nord',
    primaryLang: 'fr',
    currency: { code: 'MRU', label: { fr: 'ouguiya (MRU), prix affichés en USD ou EUR sur Zuri', en: 'Mauritanian ouguiya (MRU), prices shown in USD or EUR on Zuri' } },
    cities: ['Nouakchott', 'Nouadhibou', 'Kiffa', 'Rosso', 'Kaédi', 'Zouérate'],
    mobileMoney: ['Bankily', 'Masrvi', 'Sedad'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Mauritanie : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Mauritania: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Mauritanie : boutique en ligne gratuite, paiement à la livraison à Nouakchott, Bankily et Masrvi, closers et bouton WhatsApp.',
      en: 'Sell online in Mauritania: free online store, cash on delivery in Nouakchott, Bankily and Masrvi deposits, closers and a WhatsApp button.',
    },
    h1: {
      fr: 'Vendre en ligne en Mauritanie, de Nouakchott à Nouadhibou',
      en: 'Sell online in Mauritania, from Nouakchott to Nouadhibou',
    },
    intro: {
      fr: 'En Mauritanie, on paie de plus en plus avec son téléphone grâce à Bankily, Masrvi ou Sedad, mais pour un achat en ligne, le client veut d’abord voir le produit. Zuri te donne une boutique simple, des commandes en paiement à la livraison, des closers qui confirment et un bouton WhatsApp pour répondre aux questions.',
      en: 'In Mauritania, people pay more and more by phone with Bankily, Masrvi or Sedad, but for an online purchase, buyers want to see the product first. Zuri gives you a simple store, cash on delivery orders, closers who confirm, and a WhatsApp button to answer questions.',
    },
    market: [
      {
        fr: 'Nouakchott concentre l’essentiel des acheteurs en ligne du pays. Les quartiers comme Tevragh Zeina, Ksar, Arafat, Dar Naim ou Teyarett sont éloignés les uns des autres, et les adresses se donnent souvent par repères. Nouadhibou, la capitale économique du nord, forme un second marché. Les autres villes se servent surtout par transport routier, avec des délais plus longs.',
        en: 'Nouakchott holds most of the country’s online buyers. Districts like Tevragh Zeina, Ksar, Arafat, Dar Naim or Teyarett are far apart, and addresses are often given by landmarks. Nouadhibou, the economic capital of the north, is a second market. Other towns are mostly served by road transport, with longer delays.',
      },
      {
        fr: 'Le paiement mobile en Mauritanie passe surtout par des applications de banques. Bankily, de la Banque Populaire de Mauritanie, fonctionne par application ou par code USSD, donc même sur un téléphone simple, et sert à payer chez les commerçants et à régler les factures. Masrvi, lancé par la BMCI, et Sedad, de la BMI, sont aussi utilisés. Pour un client fidèle, un acompte par Bankily ou Masrvi est un bon moyen d’éviter les déplacements pour rien.',
        en: 'Mobile payment in Mauritania mostly runs through bank apps. Bankily, from Banque Populaire de Mauritanie, works by app or USSD code, so even on a basic phone, and is used to pay merchants and bills. Masrvi, launched by BMCI, and Sedad, from BMI, are also used. For a returning customer, a Bankily or Masrvi deposit is a good way to avoid wasted trips.',
      },
      {
        fr: 'Soyons honnêtes : aucun prestataire de paiement intégré à Zuri ne couvre la Mauritanie, et l’ouguiya n’est pas encore gérée à l’affichage. Le paiement à la livraison, lui, fonctionne parfaitement avec Zuri : formulaire de commande, confirmation, livraison, retour. Les acomptes Bankily ou Masrvi se font sur ton propre compte, en dehors de Zuri.',
        en: 'To be honest: none of Zuri’s built-in payment providers covers Mauritania, and the ouguiya is not displayed by Zuri yet. Cash on delivery works perfectly with Zuri: order form, confirmation, delivery, return. Bankily or Masrvi deposits go to your own account, outside Zuri.',
      },
      {
        fr: 'Les échanges commerciaux passent beaucoup par WhatsApp et Facebook, et les vidéos courtes gagnent du terrain. Écrire en arabe et en français, avec le hassaniya à l’oral pour les appels, aide à toucher plus de monde. Les temps forts suivent le Ramadan, l’Aïd al-Fitr, l’Aïd al-Adha et la fête de l’Indépendance du 28 novembre.',
        en: 'Trade happens a lot on WhatsApp and Facebook, and short videos are gaining ground. Writing in Arabic and French, and speaking Hassaniya on calls, helps you reach more people. Peak moments follow Ramadan, Eid al-Fitr, Eid al-Adha and Independence Day on 28 November.',
      },
    ],
    tips: [
      {
        fr: 'L’ouguiya n’est pas encore gérée à l’affichage sur Zuri : affiche tes prix en USD ou en EUR et écris le montant en ouguiyas dans ta page et à la confirmation.',
        en: 'Zuri does not display ouguiyas yet: price in USD or EUR and write the ouguiya amount on your page and on the confirmation call.',
      },
      {
        fr: 'Ajoute un champ « repère » dans ton formulaire (mosquée, carrefour, pharmacie). À Nouakchott, c’est souvent la seule façon pour le livreur de trouver le client.',
        en: 'Add a “landmark” field to your form (mosque, junction, pharmacy). In Nouakchott, it is often the only way for the rider to find the customer.',
      },
      {
        fr: 'Crée des zones de livraison : Tevragh Zeina et Ksar, les quartiers plus éloignés comme Arafat, Dar Naim ou Toujounine, Nouadhibou, puis l’intérieur du pays avec acompte.',
        en: 'Create delivery zones: Tevragh Zeina and Ksar, the outer districts like Arafat, Dar Naim or Toujounine, Nouadhibou, then inland towns with a deposit.',
      },
      {
        fr: 'Fais confirmer chaque commande par un closer, en hassaniya si possible. Dans Zuri, les commandes sont attribuées automatiquement à ton équipe, et chacun suit ses statuts.',
        en: 'Have a closer confirm every order, in Hassaniya if possible. In Zuri, orders are assigned automatically to your team, and each person tracks their statuses.',
      },
      {
        fr: 'Pour les envois hors de Nouakchott, demande un acompte par Bankily ou Masrvi sur ton numéro avant d’expédier, et dis-le clairement dans le formulaire.',
        en: 'For shipments outside Nouakchott, ask for a Bankily or Masrvi deposit to your number before shipping, and say so clearly on the form.',
      },
      {
        fr: 'Active le bouton WhatsApp sur ta boutique : beaucoup de clients veulent poser une question avant de commander, et une réponse rapide transforme la question en commande.',
        en: 'Turn on the WhatsApp button on your store: many customers want to ask a question before ordering, and a quick reply turns that question into an order.',
      },
      {
        fr: 'Prépare ton stock avant le Ramadan et l’Aïd : vêtements, parfums et articles de maison sont souvent plus demandés à ces périodes.',
        en: 'Build stock before Ramadan and Eid: clothes, perfume and household items are often in higher demand then.',
      },
    ],
    productIdeas: [
      { fr: 'Voiles, melhfas et tenues de fête, surtout avant l’Aïd.', en: 'Veils, melhfas and festive outfits, especially before Eid.' },
      { fr: 'Parfums, encens et produits de beauté.', en: 'Perfumes, incense and beauty products.' },
      { fr: 'Accessoires de téléphone, power banks et petits gadgets électroniques.', en: 'Phone accessories, power banks and small electronic gadgets.' },
      { fr: 'Ustensiles de cuisine et articles pour le thé.', en: 'Kitchen tools and tea sets.' },
      { fr: 'Articles pour bébé et pour la maison.', en: 'Baby and household products.' },
      { fr: 'Fournitures scolaires au moment de la rentrée.', en: 'School supplies around back to school.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Mauritanie ?', en: 'How do I sell online in Mauritania?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits en arabe et en français, règle tes zones de livraison à Nouakchott et lance une pub Facebook ou TikTok. Les commandes arrivent en paiement à la livraison, tes closers les confirment et ton livreur encaisse à la porte.',
          en: 'Create your Zuri store, add products in Arabic and French, set delivery zones in Nouakchott and run a Facebook or TikTok ad. Orders come in as cash on delivery, your closers confirm them and your rider collects at the door.',
        },
      },
      {
        q: { fr: 'Zuri accepte-t-il Bankily ou Masrvi ?', en: 'Does Zuri support Bankily or Masrvi?' },
        a: {
          fr: 'Pas directement : aucun prestataire intégré à Zuri ne couvre la Mauritanie pour l’instant. Le paiement à la livraison fonctionne partout. Pour un acompte, le client paie sur ton numéro Bankily ou Masrvi, en dehors de Zuri, et tu le notes dans la commande.',
          en: 'Not directly: none of Zuri’s built-in providers covers Mauritania for now. Cash on delivery works everywhere. For a deposit, the customer pays to your Bankily or Masrvi number, outside Zuri, and you note it on the order.',
        },
      },
      {
        q: { fr: 'En quelle devise afficher mes prix en Mauritanie ?', en: 'Which currency should I show in Mauritania?' },
        a: {
          fr: 'L’ouguiya n’est pas encore gérée à l’affichage sur Zuri. Affiche en USD ou en EUR et précise le montant en ouguiyas, pour que le client sache combien il paiera au livreur.',
          en: 'Zuri does not display ouguiyas yet. Show USD or EUR and state the ouguiya amount, so the customer knows what to pay the rider.',
        },
      },
      {
        q: { fr: 'Comment livrer à Nouakchott ?', en: 'How do I deliver in Nouakchott?' },
        a: {
          fr: 'Travaille avec un livreur ou une petite société de livraison, regroupe tes courses par quartier et demande toujours un repère précis. Appelle le client avant de partir pour être sûr qu’il est là.',
          en: 'Work with a rider or a small delivery company, group trips by district and always ask for a precise landmark. Call the customer before leaving to make sure they are there.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Mauritanie ?', en: 'Is there a free online store builder in Mauritania?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, sans commission sur tes ventes, avec un sous-domaine offert.',
          en: 'Zuri is free during launch, with no commission on your sales and a free subdomain.',
        },
      },
    ],
    sources: [
      { label: 'Comviva : Bankily, banque mobile de la BPM', url: 'https://www.comviva.com/resources/success-stories/inclusive-banking-to-transform-mauritania-towards-a-digital-economy/' },
      { label: 'App Store : Bankily', url: 'https://apps.apple.com/us/app/bankily/id1460115201' },
      { label: 'Financial Afrik : Masrvi', url: 'https://www.financialafrik.com/en/?p=471230' },
      { label: 'App Store : Sedad (BMI)', url: 'https://apps.apple.com/af/app/sedad/id1613951511' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'ethiopie',
    iso: 'ET',
    name: { fr: 'Éthiopie', en: 'Ethiopia' },
    inName: 'en Éthiopie',
    region: 'afrique-est',
    primaryLang: 'en',
    currency: { code: 'ETB', label: { fr: 'birr éthiopien (ETB)', en: 'Ethiopian birr (ETB)' } },
    cities: ['Addis-Abeba', 'Dire Dawa', 'Adama', 'Hawassa', 'Bahir Dar', 'Mekele'],
    mobileMoney: ['telebirr', 'M-Pesa (Safaricom Ethiopia)', 'CBE Birr'],
    zuriPsps: ['PawaPay'],
    title: {
      fr: 'Vendre en ligne en Éthiopie : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Ethiopia: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Éthiopie : boutique en ligne gratuite, paiement à la livraison à Addis-Abeba, telebirr au livreur, closers et zones de livraison.',
      en: 'Sell online in Ethiopia: free online store, cash on delivery in Addis Ababa, telebirr paid to the rider, closers and delivery zones.',
    },
    h1: {
      fr: 'Vendre en ligne en Éthiopie, d’Addis-Abeba à Hawassa',
      en: 'Sell online in Ethiopia, from Addis Ababa to Hawassa',
    },
    intro: {
      fr: 'En Éthiopie, une grande partie du commerce en ligne se fait sur Telegram, et le paiement à la livraison reste le réflexe pour un premier achat. Avec Zuri, tu gardes tes canaux et tu ajoutes une vraie boutique : formulaire de commande, closers, zones de livraison et paiement à la livraison, réglé en cash ou en telebirr au livreur.',
      en: 'In Ethiopia, a lot of online selling happens on Telegram, and cash on delivery is still the default for a first purchase. With Zuri you keep your channels and add a real store: order form, closers, delivery zones and cash on delivery, paid in cash or with telebirr to the rider.',
    },
    market: [
      {
        fr: 'Le commerce en ligne éthiopien est encore jeune et très concentré à Addis-Abeba. Telegram y joue un rôle central : beaucoup de vendeurs publient leurs produits dans des canaux (cosmétiques, téléphones, cuisine, vêtements) et concluent en message privé. La presse locale signale aussi une hausse des arnaques sur Telegram, ce qui rend les clients méfiants envers les vendeurs qu’ils ne connaissent pas.',
        en: 'Ethiopian online commerce is still young and heavily concentrated in Addis Ababa. Telegram plays a central role: many sellers post products in channels (cosmetics, phones, kitchen items, clothes) and close sales in private messages. Local press also reports rising Telegram scams, which makes buyers wary of sellers they do not know.',
      },
      {
        fr: 'C’est pour ça que le paiement à la livraison compte autant : le client paie quand il a le produit en main. Mais les portefeuilles mobiles progressent vite. telebirr, lancé par Ethio telecom, est très répandu, tout comme CBE Birr de la Commercial Bank of Ethiopia et M-Pesa de Safaricom Ethiopia. Ethio telecom a même lancé sa propre place de marché, Zemen Gebeya, payée par telebirr.',
        en: 'That is why cash on delivery matters so much: the buyer pays with the product in hand. But mobile wallets are growing fast. telebirr, launched by Ethio telecom, is widespread, as are CBE Birr from the Commercial Bank of Ethiopia and M-Pesa from Safaricom Ethiopia. Ethio telecom even launched its own marketplace, Zemen Gebeya, paid with telebirr.',
      },
      {
        fr: 'Tu encaisses en paiement à la livraison : le client paie le livreur en cash, en telebirr, en M-Pesa ou en CBE Birr. Si pawaPay ouvre l’Éthiopie pour ton compte (à confirmer avec pawaPay), branche-le dans Zuri : le client pourra aussi payer en ligne par telebirr ou M-Pesa. Tes prix s’affichent directement en birr.',
        en: 'You collect with cash on delivery: the customer pays the rider in cash, with telebirr, M-Pesa or CBE Birr. If pawaPay opens Ethiopia for your account (check with pawaPay), connect it in Zuri: customers can then also pay online with telebirr or M-Pesa. Your prices show directly in birr.',
      },
      {
        fr: 'À Addis-Abeba, les livraisons se font souvent à moto, quartier par quartier : Bole, Kirkos, Arada, Yeka ou le grand marché de Merkato. Les autres villes, comme Adama, Hawassa, Bahir Dar ou Dire Dawa, se servent avec plus de délai. Les temps forts suivent le calendrier éthiopien : le Nouvel An (Enkutatash) en septembre, Meskel, Noël éthiopien (Genna) début janvier, Timkat, Pâques (Fasika), ainsi que le Ramadan et l’Aïd.',
        en: 'In Addis Ababa, deliveries often go by motorbike, district by district: Bole, Kirkos, Arada, Yeka or the huge Merkato market. Other cities, like Adama, Hawassa, Bahir Dar or Dire Dawa, are served with longer delays. Peak moments follow the Ethiopian calendar: New Year (Enkutatash) in September, Meskel, Ethiopian Christmas (Genna) in early January, Timkat, Easter (Fasika), plus Ramadan and Eid.',
      },
    ],
    tips: [
      {
        fr: 'Affiche tes prix directement en birr (ETB) sur Zuri. La devise est proposée automatiquement à la création de ta boutique, et tu répètes le montant exact pendant l’appel de confirmation.',
        en: 'Show your prices directly in birr (ETB) on Zuri. The currency is suggested automatically when you create your store, and you repeat the exact amount during the confirmation call.',
      },
      {
        fr: 'Mets le lien de ta boutique Zuri dans tes canaux Telegram et ta bio TikTok. Le client voit le prix, les photos et commande seul, et toi tu ne perds plus de commandes dans les messages.',
        en: 'Put your Zuri store link in your Telegram channels and TikTok bio. Buyers see the price and photos and order alone, and you stop losing orders in your messages.',
      },
      {
        fr: 'Rassure dès le départ : paiement à la livraison, vraies photos de ton stock, numéro joignable et bouton WhatsApp. Avec les arnaques sur Telegram, la confiance fait vendre.',
        en: 'Reassure from the start: cash on delivery, real photos of your stock, a reachable number and a WhatsApp button. With Telegram scams around, trust is what sells.',
      },
      {
        fr: 'Précise sur ta page que le client peut payer le livreur en telebirr, M-Pesa ou CBE Birr. Pour un acompte envoyé sur ton numéro, vérifie la réception puis confirme la commande à la main.',
        en: 'Say on your page that customers can pay the rider with telebirr, M-Pesa or CBE Birr. For a deposit sent to your number, check it arrived, then confirm the order by hand.',
      },
      {
        fr: 'Écris tes titres et ton formulaire en amharique, et garde l’anglais pour une partie de la clientèle d’Addis-Abeba. Fais confirmer chaque commande par un closer qui parle la langue du client.',
        en: 'Write your headlines and order form in Amharic, and keep English for part of the Addis Ababa audience. Have every order confirmed by a closer who speaks the customer’s language.',
      },
      {
        fr: 'Découpe Addis-Abeba en zones (Bole, Kirkos et Kazanchis, Arada et Piassa, Yeka, quartiers éloignés) avec un frais par zone, puis ajoute les autres villes avec acompte.',
        en: 'Split Addis Ababa into zones (Bole, Kirkos and Kazanchis, Arada and Piassa, Yeka, outer areas) with a fee per zone, then add other cities with a deposit.',
      },
      {
        fr: 'Prépare tes offres avant Enkutatash, Meskel et Genna : vêtements traditionnels, cadeaux et articles de maison sont souvent plus demandés à ces périodes.',
        en: 'Prepare offers before Enkutatash, Meskel and Genna: traditional clothing, gifts and household items are often in higher demand then.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins du cheveu, très présents dans les canaux Telegram.', en: 'Cosmetics and hair care, very present in Telegram channels.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Ustensiles de cuisine et articles pour la cérémonie du café.', en: 'Kitchen tools and coffee ceremony items.' },
      { fr: 'Vêtements, y compris tenues traditionnelles pour les fêtes.', en: 'Clothing, including traditional outfits for holidays.' },
      { fr: 'Articles pour bébé et jouets éducatifs.', en: 'Baby products and educational toys.' },
      { fr: 'Formations et produits digitaux en amharique.', en: 'Courses and digital products in Amharic.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Éthiopie ?', en: 'How do I sell online in Ethiopia?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits avec des textes en amharique, règle tes zones de livraison à Addis-Abeba et partage ton lien sur Telegram, TikTok ou Facebook. Les commandes arrivent en paiement à la livraison, et tes closers les confirment.',
          en: 'Create your Zuri store, add products with Amharic copy, set delivery zones in Addis Ababa and share your link on Telegram, TikTok or Facebook. Orders arrive as cash on delivery, and your closers confirm them.',
        },
      },
      {
        q: { fr: 'Comment encaisser telebirr en Éthiopie ?', en: 'How do I accept telebirr in Ethiopia?' },
        a: {
          fr: 'Si pawaPay ouvre l’Éthiopie pour ton compte (la disponibilité est à confirmer avec pawaPay), branche ce compte dans Zuri (Paramètres, Paiements). Le client peut alors payer en ligne par telebirr ou M-Pesa, et l’argent arrive sur ton compte pawaPay, jamais chez Zuri. Sinon, le client paie le livreur en telebirr à la réception.',
          en: 'If pawaPay opens Ethiopia for your account (availability to be confirmed with pawaPay), connect that account in Zuri (Settings, Payments). Customers can then pay online with telebirr or M-Pesa, and the money lands in your pawaPay account, never with Zuri. Otherwise, the customer pays the rider with telebirr on delivery.',
        },
      },
      {
        q: { fr: 'En quelle devise afficher mes prix en Éthiopie ?', en: 'Which currency should I show in Ethiopia?' },
        a: {
          fr: 'Affiche-les directement en birr (ETB). Zuri propose cette devise automatiquement quand tu crées ta boutique en Éthiopie.',
          en: 'Show them directly in birr (ETB). Zuri suggests this currency automatically when you create your store in Ethiopia.',
        },
      },
      {
        q: { fr: 'Faut-il quitter Telegram pour vendre avec Zuri ?', en: 'Do I have to leave Telegram to sell with Zuri?' },
        a: {
          fr: 'Non. Garde tes canaux Telegram pour montrer tes produits, et envoie tes clients vers ta boutique pour commander. Tu centralises les commandes, les statuts et le chiffre encaissé au même endroit.',
          en: 'No. Keep your Telegram channels to show products, and send customers to your store to order. You keep orders, statuses and cash collected in one place.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Éthiopie ?', en: 'Is there a free online store builder in Ethiopia?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, sans commission sur tes ventes, avec un sous-domaine offert. Tu gardes tout ce que tu encaisses à la livraison.',
          en: 'Zuri is free during launch, with 0% commission on your sales and a free subdomain. You keep everything you collect on delivery.',
        },
      },
    ],
    sources: [
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
      { label: 'pawaPay : offres et pays (novembre 2026)', url: 'https://pawapay.io/plans' },
      { label: 'Ethio telecom : Zemen Gebeya, paiement par telebirr', url: 'https://www.ethiotelecom.et/zemengebeya/' },
      { label: 'Addis Fortune : portefeuilles mobiles et commerce en ligne', url: 'https://addisfortune.news/digital-wallet-boom-still-waits-for-a-marketplace' },
      { label: 'The Reporter Ethiopia : acheter en ligne via les réseaux sociaux', url: 'https://www.thereporterethiopia.com/6458/' },
      { label: 'The Reporter Ethiopia : hausse des arnaques sur Telegram', url: 'https://www.thereporterethiopia.com/26781/' },
    ],
  },
  {
    slug: 'somalie',
    iso: 'SO',
    name: { fr: 'Somalie', en: 'Somalia' },
    inName: 'en Somalie',
    region: 'afrique-est',
    primaryLang: 'en',
    currency: { code: 'SOS', label: { fr: 'shilling somalien (SOS), dollar très utilisé, prix affichés en USD sur Zuri', en: 'Somali shilling (SOS), US dollar widely used, prices shown in USD on Zuri' } },
    cities: ['Mogadiscio', 'Hargeisa', 'Bosaso', 'Garowe', 'Kismayo', 'Baidoa'],
    mobileMoney: ['EVC Plus', 'ZAAD', 'Sahal', 'eDahab'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Somalie : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Somalia: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Somalie : boutique en ligne gratuite en dollars, paiement à la livraison à Mogadiscio et Hargeisa, EVC Plus et ZAAD, closers et WhatsApp.',
      en: 'Sell online in Somalia: free online store in US dollars, cash on delivery in Mogadishu and Hargeisa, EVC Plus and ZAAD, closers and WhatsApp.',
    },
    h1: {
      fr: 'Vendre en ligne en Somalie, à Mogadiscio et à Hargeisa',
      en: 'Sell online in Somalia, in Mogadishu and Hargeisa',
    },
    intro: {
      fr: 'En Somalie, le téléphone sert de portefeuille : EVC Plus, ZAAD ou Sahal permettent de payer presque partout, souvent en dollars. Avec Zuri, tu montes une boutique en USD, tu prends les commandes, ton équipe les confirme par téléphone, et le client paie à la livraison ou par Mobile Money sur ton numéro.',
      en: 'In Somalia, the phone is the wallet: EVC Plus, ZAAD or Sahal let people pay almost everywhere, often in US dollars. With Zuri you build a store in USD, take orders, let your team confirm them by phone, and customers pay on delivery or by Mobile Money to your number.',
    },
    market: [
      {
        fr: 'La Somalie est l’un des pays où le paiement mobile est le plus ancré dans la vie quotidienne. Chaque région a son service principal : EVC Plus d’Hormuud dans le centre et le sud, autour de Mogadiscio, ZAAD de Telesom au Somaliland, autour de Hargeisa, et Sahal de Golis au Puntland. À Mogadiscio, même les petits commerçants acceptent souvent le paiement par téléphone.',
        en: 'Somalia is one of the countries where mobile payment is most rooted in daily life. Each region has its main service: Hormuud’s EVC Plus in the centre and south, around Mogadishu, Telesom’s ZAAD in Somaliland, around Hargeisa, and Golis’s Sahal in Puntland. In Mogadishu, even small traders often accept payment by phone.',
      },
      {
        fr: 'Le dollar américain est très utilisé : les services de Mobile Money fonctionnent en USD, et certains, comme ZAAD ou eDahab, proposent aussi le shilling. C’est une bonne nouvelle pour toi, car Zuri affiche les prix en USD. Le shilling somalien, lui, n’est pas géré à l’affichage. À Hargeisa, la monnaie locale est le shilling du Somaliland, mais le dollar circule aussi.',
        en: 'The US dollar is widely used: Mobile Money services run in USD, and some, like ZAAD or eDahab, also offer shillings. That is good news for you, because Zuri can display prices in USD. The Somali shilling is not displayed by Zuri. In Hargeisa, the local currency is the Somaliland shilling, but dollars circulate too.',
      },
      {
        fr: 'Point honnête : aucun prestataire de paiement intégré à Zuri ne couvre la Somalie. Le paiement à la livraison fonctionne partout avec Zuri, et le client peut payer le livreur en espèces ou par EVC Plus ou ZAAD au moment de la livraison, sur ton numéro, en dehors de Zuri.',
        en: 'To be honest: none of Zuri’s built-in payment providers covers Somalia. Cash on delivery works everywhere with Zuri, and customers can pay the rider in cash or by EVC Plus or ZAAD at the door, to your number, outside Zuri.',
      },
      {
        fr: 'Pour la livraison, reste prudent et local. La situation sécuritaire varie selon les villes et les quartiers, et les livraisons entre régions peuvent être longues ou compliquées. Commence par les quartiers de Mogadiscio ou de Hargeisa que ton livreur connaît bien, à moto ou en bajaj, avant d’élargir. Les temps forts suivent le Ramadan, l’Aïd al-Fitr et l’Aïd al-Adha.',
        en: 'For delivery, stay careful and local. Security varies by city and district, and deliveries between regions can be slow or difficult. Start with the Mogadishu or Hargeisa districts your rider knows well, by motorbike or bajaj, before expanding. Peak moments follow Ramadan, Eid al-Fitr and Eid al-Adha.',
      },
    ],
    tips: [
      {
        fr: 'Affiche tes prix en USD : c’est la devise que beaucoup de clients utilisent déjà, et Zuri la gère. Si tu vends en shillings, précise le montant dans la description et à la confirmation, car le shilling n’est pas encore géré à l’affichage.',
        en: 'Show prices in USD: many customers already use it, and Zuri supports it. If you sell in shillings, state the amount in the description and on the confirmation call, since Zuri does not display shillings yet.',
      },
      {
        fr: 'Propose le paiement par EVC Plus ou ZAAD à la livraison : le client paie devant le livreur, sur ton numéro, sans manipuler d’espèces. Note le paiement dans la commande Zuri.',
        en: 'Offer EVC Plus or ZAAD payment on delivery: the customer pays in front of the rider, to your number, with no cash involved. Record the payment on the Zuri order.',
      },
      {
        fr: 'Limite d’abord tes zones de livraison aux quartiers sûrs et bien connus de ton livreur (par exemple Hodan, Wadajir ou Hawlwadag à Mogadiscio), puis élargis petit à petit.',
        en: 'Start by limiting delivery zones to safe districts your rider knows well (for example Hodan, Wadajir or Hawlwadag in Mogadishu), then expand step by step.',
      },
      {
        fr: 'Écris tes pages et tes pubs en somali. Fais confirmer chaque commande par un closer en somali : dans Zuri, les commandes sont attribuées automatiquement à ton équipe.',
        en: 'Write your pages and ads in Somali. Have a closer confirm every order in Somali: in Zuri, orders are assigned automatically to your team.',
      },
      {
        fr: 'Pour les envois vers une autre région, demande le paiement Mobile Money avant l’expédition et annonce un délai honnête.',
        en: 'For shipments to another region, ask for Mobile Money payment before shipping and announce an honest delay.',
      },
      {
        fr: 'Active le bouton WhatsApp : beaucoup de clients veulent parler au vendeur avant d’acheter, surtout pour un premier achat.',
        en: 'Turn on the WhatsApp button: many customers want to talk to the seller before buying, especially the first time.',
      },
      {
        fr: 'Prépare tes offres avant le Ramadan et l’Aïd : vêtements, parfums et cadeaux sont souvent plus demandés à ces périodes.',
        en: 'Prepare offers before Ramadan and Eid: clothes, perfume and gifts are often in higher demand then.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements, voiles et tenues de fête pour l’Aïd.', en: 'Clothing, headscarves and festive outfits for Eid.' },
      { fr: 'Parfums, encens (unsi) et produits de beauté.', en: 'Perfumes, incense (unsi) and beauty products.' },
      { fr: 'Accessoires de téléphone, power banks et produits solaires.', en: 'Phone accessories, power banks and solar products.' },
      { fr: 'Ustensiles de cuisine et articles pour la maison.', en: 'Kitchen tools and household items.' },
      { fr: 'Articles pour bébé.', en: 'Baby products.' },
      { fr: 'Formations et produits digitaux en somali, payés par Mobile Money.', en: 'Courses and digital products in Somali, paid by Mobile Money.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Somalie ?', en: 'How do I sell online in Somalia?' },
        a: {
          fr: 'Crée ta boutique Zuri en USD, ajoute tes produits avec des textes en somali, règle tes zones de livraison dans ta ville et partage ton lien sur Facebook, TikTok ou WhatsApp. Tes closers confirment chaque commande, et le client paie à la livraison.',
          en: 'Create your Zuri store in USD, add products with Somali copy, set delivery zones in your city and share your link on Facebook, TikTok or WhatsApp. Your closers confirm every order, and the customer pays on delivery.',
        },
      },
      {
        q: { fr: 'Zuri accepte-t-il EVC Plus ou ZAAD ?', en: 'Does Zuri support EVC Plus or ZAAD?' },
        a: {
          fr: 'Pas directement : aucun prestataire intégré à Zuri ne couvre la Somalie. Le paiement à la livraison fonctionne partout, et le client peut payer par EVC Plus ou ZAAD sur ton numéro au moment de la livraison, en dehors de Zuri.',
          en: 'Not directly: none of Zuri’s built-in providers covers Somalia. Cash on delivery works everywhere, and customers can pay by EVC Plus or ZAAD to your number at the door, outside Zuri.',
        },
      },
      {
        q: { fr: 'En quelle devise vendre en Somalie ?', en: 'Which currency should I use in Somalia?' },
        a: {
          fr: 'Le dollar américain est très utilisé, y compris sur le Mobile Money, et Zuri affiche les prix en USD. Le shilling somalien n’est pas encore géré à l’affichage.',
          en: 'The US dollar is widely used, including on Mobile Money, and Zuri displays prices in USD. The Somali shilling is not displayed by Zuri yet.',
        },
      },
      {
        q: { fr: 'Peut-on livrer partout en Somalie ?', en: 'Can I deliver everywhere in Somalia?' },
        a: {
          fr: 'Mieux vaut commencer petit. Livre d’abord dans ta ville, dans les quartiers que ton livreur connaît, et ne t’engage sur d’autres régions qu’avec un transporteur fiable et un paiement d’avance.',
          en: 'Better to start small. Deliver in your own city first, in districts your rider knows, and only commit to other regions with a reliable carrier and payment upfront.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Somalie ?', en: 'Is there a free online store builder in Somalia?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, sans commission sur tes ventes, avec un sous-domaine offert et l’affichage en dollars.',
          en: 'Zuri is free during launch, with no commission on your sales, a free subdomain and prices in US dollars.',
        },
      },
    ],
    sources: [
      { label: 'GSMA : EVC Plus, ZAAD et Sahal par région', url: 'https://www.gsma.com/mobilefordevelopment/wp-content/uploads/2021/05/6_SOP-Recommendation-6_Web.pdf' },
      { label: 'Altai Consulting : Mobile Money en Somalie, USD et shilling', url: 'https://www.altaiconsulting.com/_files/ugd/fe5272_ca563cba0f4c4f8285f2ae38409642e8.pdf' },
      { label: 'Quartz : paiement mobile à Mogadiscio', url: 'https://qz.com/625258/more-phones-few-banks-and-years-of-instability-are-transforming-somalia-to-a-cashless-society' },
      { label: 'WorldRemit : comptes Mobile Money en Somalie (USD)', url: 'https://www.worldremit.com/en/somalia/mobile-money' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'maurice',
    iso: 'MU',
    name: { fr: 'Maurice', en: 'Mauritius' },
    inName: 'à Maurice',
    region: 'ocean-indien',
    primaryLang: 'fr',
    currency: { code: 'MUR', label: { fr: 'roupie mauricienne (MUR), prix affichés en EUR ou USD sur Zuri', en: 'Mauritian rupee (MUR), prices shown in EUR or USD on Zuri' } },
    cities: ['Port-Louis', 'Curepipe', 'Quatre Bornes', 'Vacoas-Phoenix', 'Beau Bassin-Rose Hill', 'Mahébourg'],
    mobileMoney: ['Juice (MCB)', 'my.t money', 'blink (Emtel)'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne à Maurice : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Mauritius: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Maurice : boutique en ligne gratuite, paiement à la livraison dans toute l’île, Juice et my.t money hors plateforme, closers et WhatsApp.',
      en: 'Sell online in Mauritius: free online store, cash on delivery across the island, Juice and my.t money off platform, closers and a WhatsApp button.',
    },
    h1: {
      fr: 'Vendre en ligne à Maurice, de Port-Louis à Curepipe',
      en: 'Sell online in Mauritius, from Port Louis to Curepipe',
    },
    intro: {
      fr: 'À Maurice, les clients jonglent entre carte bancaire, Juice, my.t money et paiement à la livraison. Avec Zuri, tu montes une boutique claire, tu reçois tes commandes en paiement à la livraison, ton équipe les confirme et tu livres partout sur l’île avec des zones et des frais nets.',
      en: 'In Mauritius, buyers switch between bank cards, Juice, my.t money and cash on delivery. With Zuri you build a clear store, take cash on delivery orders, let your team confirm them and deliver across the island with clear zones and fees.',
    },
    market: [
      {
        fr: 'Maurice a un système bancaire développé, et les paiements numériques font partie du quotidien. Juice, l’application de la MCB, se présente comme le premier portefeuille numérique du pays. my.t money de Mauritius Telecom et blink d’Emtel sont aussi utilisés, et ces applications permettent de payer en scannant les QR codes MauCAS. blink fonctionne avec un compte dans une banque locale.',
        en: 'Mauritius has a developed banking system, and digital payments are part of daily life. Juice, MCB’s app, presents itself as the country’s leading digital wallet. Mauritius Telecom’s my.t money and Emtel’s blink are also used, and these apps can pay by scanning MauCAS QR codes. blink works with a local bank account.',
      },
      {
        fr: 'Le paiement à la livraison garde sa place pour un premier achat chez un vendeur inconnu, et le guide commercial du gouvernement américain conseille d’ailleurs de proposer à la fois les portefeuilles mobiles et le paiement à la livraison. Soyons honnêtes : aucun prestataire intégré à Zuri ne couvre Maurice, et Zuri n’encaisse pas la carte bancaire. Le paiement à la livraison fonctionne pleinement ; un virement Juice ou un scan MauCAS se fait sur ton compte, en dehors de Zuri.',
        en: 'Cash on delivery still matters for a first purchase from an unknown seller, and the US government’s commercial guide advises offering both mobile wallets and cash on delivery. To be honest: none of Zuri’s built-in providers covers Mauritius, and Zuri does not process bank cards. Cash on delivery works fully; a Juice transfer or MauCAS scan goes to your account, outside Zuri.',
      },
      {
        fr: 'L’île est petite, mais les trajets prennent du temps aux heures de pointe, surtout entre Port-Louis et les villes du plateau central comme Quatre Bornes, Rose-Hill, Vacoas ou Curepipe. Beaucoup de vendeurs livrent eux-mêmes ou passent par un coursier, et regroupent les livraisons par région : nord, plateau, sud, est, ouest. Rodrigues demande une organisation à part.',
        en: 'The island is small, but trips take time at rush hour, especially between Port Louis and central plateau towns like Quatre Bornes, Rose Hill, Vacoas or Curepipe. Many sellers deliver themselves or use a courier, and group deliveries by region: north, plateau, south, east, west. Rodrigues needs separate handling.',
      },
      {
        fr: 'Les clients découvrent les produits sur Facebook, Instagram et TikTok, et posent leurs questions sur WhatsApp ou Messenger. Un texte en français ou en kreol morisien, avec l’anglais en appui, parle à tout le monde. Les temps forts : Noël et la fin d’année, la fête de l’Indépendance du 12 mars, Divali, la fête du Printemps, l’Aïd et la rentrée de janvier.',
        en: 'Customers discover products on Facebook, Instagram and TikTok, and ask questions on WhatsApp or Messenger. Copy in French or Mauritian Creole, backed by English, speaks to everyone. Peak moments: Christmas and year end, Independence Day on 12 March, Divali, Spring Festival, Eid and back to school in January.',
      },
    ],
    tips: [
      {
        fr: 'La roupie mauricienne n’est pas encore gérée à l’affichage sur Zuri : affiche tes prix en EUR ou en USD et écris le montant en roupies dans ta page et à la confirmation.',
        en: 'Zuri does not display Mauritian rupees yet: price in EUR or USD and write the rupee amount on your page and on the confirmation call.',
      },
      {
        fr: 'Crée des zones de livraison par région (Port-Louis, plateau central, nord, sud, est, ouest) avec un frais par zone, et Rodrigues à part.',
        en: 'Create delivery zones by region (Port Louis, central plateau, north, south, east, west) with a fee per zone, and Rodrigues separately.',
      },
      {
        fr: 'Propose deux options claires : paiement à la livraison, ou paiement Juice ou MauCAS sur ton compte avant l’envoi pour les clients qui préfèrent. Note le paiement dans la commande Zuri.',
        en: 'Offer two clear options: cash on delivery, or Juice or MauCAS payment to your account before shipping for those who prefer it. Record the payment on the Zuri order.',
      },
      {
        fr: 'Fais confirmer chaque commande par un closer, en kreol ou en français. Dans Zuri, les commandes sont attribuées automatiquement et chacun suit ses statuts.',
        en: 'Have a closer confirm every order, in Creole or French. In Zuri, orders are assigned automatically and each person tracks their statuses.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok pour optimiser tes pubs sur les commandes, pas sur les clics.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel to optimize ads for orders, not clicks.',
      },
      {
        fr: 'Propose des créneaux de livraison (matin, après-midi, soir) : beaucoup de clients travaillent et veulent être livrés au bureau ou après le travail.',
        en: 'Offer delivery slots (morning, afternoon, evening): many customers work and want delivery at the office or after work.',
      },
      {
        fr: 'Prépare ton calendrier autour de Divali, de la fête du Printemps, de l’Aïd et de Noël : chaque communauté a ses temps forts d’achat.',
        en: 'Plan your calendar around Divali, Spring Festival, Eid and Christmas: each community has its own buying moments.',
      },
    ],
    productIdeas: [
      { fr: 'Produits de beauté et soins de la peau adaptés au climat tropical.', en: 'Beauty and skincare suited to a tropical climate.' },
      { fr: 'Mode, maillots de bain et accessoires de plage.', en: 'Fashion, swimwear and beach accessories.' },
      { fr: 'Décoration et cadeaux pour Divali, l’Aïd et Noël.', en: 'Decor and gifts for Divali, Eid and Christmas.' },
      { fr: 'Accessoires de téléphone et petits gadgets électroniques.', en: 'Phone accessories and small electronic gadgets.' },
      { fr: 'Articles pour bébé et jouets éducatifs.', en: 'Baby products and educational toys.' },
      { fr: 'Formations et produits digitaux en français.', en: 'Courses and digital products in French.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne à Maurice ?', en: 'How do I sell online in Mauritius?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits, règle tes zones de livraison par région et lance une pub Facebook, Instagram ou TikTok. Les commandes arrivent en paiement à la livraison, tes closers les confirment et tu livres partout sur l’île.',
          en: 'Create your Zuri store, add your products, set delivery zones by region and run a Facebook, Instagram or TikTok ad. Orders come in as cash on delivery, your closers confirm them and you deliver across the island.',
        },
      },
      {
        q: { fr: 'Zuri accepte-t-il Juice ou la carte bancaire à Maurice ?', en: 'Does Zuri support Juice or bank cards in Mauritius?' },
        a: {
          fr: 'Non : aucun prestataire intégré à Zuri ne couvre Maurice pour l’instant, et Zuri n’encaisse pas la carte bancaire. Le paiement à la livraison fonctionne partout. Pour le paiement en ligne, il faudra un prestataire qui couvre le pays.',
          en: 'No: none of Zuri’s built-in providers covers Mauritius for now, and Zuri does not process bank cards. Cash on delivery works everywhere. For online payment, you would need a provider that covers the country.',
        },
      },
      {
        q: { fr: 'En quelle devise afficher mes prix à Maurice ?', en: 'Which currency should I show in Mauritius?' },
        a: {
          fr: 'La roupie mauricienne n’est pas encore gérée à l’affichage sur Zuri. Affiche en EUR ou en USD et précise le montant en roupies dans la description et à la confirmation.',
          en: 'Zuri does not display Mauritian rupees yet. Show EUR or USD and state the rupee amount in the description and on the confirmation call.',
        },
      },
      {
        q: { fr: 'Comment organiser la livraison à Maurice ?', en: 'How do I organise delivery in Mauritius?' },
        a: {
          fr: 'Regroupe tes livraisons par région et par jour, propose des créneaux horaires et appelle le client avant de passer. Pour Rodrigues, annonce un délai et un frais à part.',
          en: 'Group deliveries by region and day, offer time slots and call the customer before coming. For Rodrigues, announce a separate delay and fee.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit à Maurice ?', en: 'Is there a free online store builder in Mauritius?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, sans commission sur tes ventes, avec un sous-domaine offert.',
          en: 'Zuri is free during launch, with no commission on your sales and a free subdomain.',
        },
      },
    ],
    sources: [
      { label: 'Peach Payments : MCB Juice, premier portefeuille numérique de Maurice', url: 'https://www.peachpayments.com/mcb-juice' },
      { label: 'blink by Emtel : fonctionnement et QR MauCAS', url: 'https://blink.emtel.com' },
      { label: 'my.t : assistance my.t money', url: 'https://www.myt.mu/support/mytmoney/1/money' },
      { label: 'trade.gov : guide commercial Maurice, paiements', url: 'https://trade.gov/country-commercial-guides/mauritius-trade-financing' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'seychelles',
    iso: 'SC',
    name: { fr: 'Seychelles', en: 'Seychelles' },
    inName: 'aux Seychelles',
    region: 'ocean-indien',
    primaryLang: 'fr',
    currency: { code: 'SCR', label: { fr: 'roupie seychelloise (SCR), prix affichés en EUR ou USD sur Zuri', en: 'Seychellois rupee (SCR), prices shown in EUR or USD on Zuri' } },
    cities: ['Victoria', 'Beau Vallon', 'Anse Royale', 'Praslin', 'La Digue'],
    mobileMoney: ['Airtel Money'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne aux Seychelles : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Seychelles: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne aux Seychelles : boutique en ligne gratuite, paiement à la livraison à Mahé, zones pour Praslin et La Digue, closers et bouton WhatsApp.',
      en: 'Sell online in Seychelles: free online store, cash on delivery on Mahé, zones for Praslin and La Digue, closers and a WhatsApp button.',
    },
    h1: {
      fr: 'Vendre en ligne aux Seychelles, de Victoria à Praslin',
      en: 'Sell online in Seychelles, from Victoria to Praslin',
    },
    intro: {
      fr: 'Aux Seychelles, le marché est petit, tout le monde se connaît, et la confiance fait la vente. Avec Zuri, tu montes une boutique propre, tu prends les commandes en paiement à la livraison sur Mahé, tu organises tes envois vers Praslin et La Digue, et tu réponds aux clients sur WhatsApp.',
      en: 'In Seychelles, the market is small, everyone knows each other, and trust makes the sale. With Zuri you build a clean store, take cash on delivery orders on Mahé, organise shipments to Praslin and La Digue, and answer customers on WhatsApp.',
    },
    market: [
      {
        fr: 'Victoria, sur l’île de Mahé, est le centre commercial et financier du pays, et la plupart des acheteurs vivent sur Mahé. Praslin et La Digue forment deux petits marchés à part, reliés à Mahé par bateau : les envois y demandent plus d’organisation et un délai annoncé clairement.',
        en: 'Victoria, on Mahé island, is the country’s commercial and financial centre, and most buyers live on Mahé. Praslin and La Digue are two small separate markets, linked to Mahé by boat: shipments there need more planning and a clearly stated delay.',
      },
      {
        fr: 'Côté paiement, la carte bancaire est courante dans les commerces de Victoria, et Airtel Money, autorisé par la Banque centrale des Seychelles depuis 2014, permet les transferts, le paiement de factures et certains paiements chez les commerçants. Soyons honnêtes : aucun prestataire intégré à Zuri ne couvre les Seychelles, et Zuri n’encaisse pas la carte bancaire. Le paiement à la livraison fonctionne pleinement.',
        en: 'On payments, bank cards are common in Victoria’s shops, and Airtel Money, licensed by the Central Bank of Seychelles since 2014, handles transfers, bill payments and some merchant payments. To be honest: none of Zuri’s built-in providers covers Seychelles, and Zuri does not process bank cards. Cash on delivery works fully.',
      },
      {
        fr: 'Dans un petit pays, le bouche à oreille compte énormément. Les clients suivent les pages Facebook et Instagram des vendeurs, regardent les avis et posent leurs questions sur WhatsApp. Un service rapide, une livraison à l’heure et un échange facile valent plus qu’une grosse campagne de pub.',
        en: 'In a small country, word of mouth matters a lot. Customers follow sellers’ Facebook and Instagram pages, check reviews and ask questions on WhatsApp. Fast service, on-time delivery and easy exchanges are worth more than a big ad campaign.',
      },
      {
        fr: 'Le créole seychellois, l’anglais et le français sont les trois langues officielles : une page en français ou en anglais, avec quelques mots de kreol seselwa dans tes vidéos, parle à tout le monde. Les temps forts : Noël et la fin d’année, la fête nationale du 29 juin et la rentrée scolaire.',
        en: 'Seychellois Creole, English and French are the three official languages: a page in English or French, with a few words of Kreol Seselwa in your videos, speaks to everyone. Peak moments: Christmas and year end, National Day on 29 June and back to school.',
      },
    ],
    tips: [
      {
        fr: 'La roupie seychelloise n’est pas encore gérée à l’affichage sur Zuri : affiche tes prix en EUR ou en USD et écris le montant en roupies dans ta page et à la confirmation.',
        en: 'Zuri does not display Seychellois rupees yet: price in EUR or USD and write the rupee amount on your page and on the confirmation call.',
      },
      {
        fr: 'Crée des zones de livraison : Victoria et ses environs, le reste de Mahé (nord, sud, côte ouest), puis Praslin et La Digue avec un frais et un délai à part.',
        en: 'Create delivery zones: Victoria and surroundings, the rest of Mahé (north, south, west coast), then Praslin and La Digue with a separate fee and delay.',
      },
      {
        fr: 'Pour Praslin et La Digue, demande un paiement avant l’envoi (virement ou Airtel Money sur ton compte, en dehors de Zuri) : un colis refusé coûte cher en bateau.',
        en: 'For Praslin and La Digue, ask for payment before shipping (transfer or Airtel Money to your account, outside Zuri): a refused parcel is expensive by boat.',
      },
      {
        fr: 'Active le bouton WhatsApp et réponds vite. Dans un petit marché, chaque client satisfait en ramène d’autres.',
        en: 'Turn on the WhatsApp button and reply fast. In a small market, every happy customer brings others.',
      },
      {
        fr: 'Confirme chaque commande par téléphone avant de livrer. Même avec une petite équipe, les closers dans Zuri t’aident à ne rien oublier.',
        en: 'Confirm every order by phone before delivering. Even with a small team, closers in Zuri help you forget nothing.',
      },
      {
        fr: 'Montre tes vrais produits et partage les avis de tes clients. La confiance se construit vite, et se perd vite aussi.',
        en: 'Show your real products and share customer reviews. Trust builds fast, and is lost fast too.',
      },
    ],
    productIdeas: [
      { fr: 'Mode, maillots de bain et accessoires de plage.', en: 'Fashion, swimwear and beach accessories.' },
      { fr: 'Produits de beauté et soins adaptés au soleil.', en: 'Beauty and sun care products.' },
      { fr: 'Accessoires de téléphone et petits gadgets électroniques.', en: 'Phone accessories and small electronic gadgets.' },
      { fr: 'Articles de maison et de décoration.', en: 'Home and decor items.' },
      { fr: 'Cadeaux et articles de fête pour Noël et la fête nationale.', en: 'Gifts and party items for Christmas and National Day.' },
      { fr: 'Formations et produits digitaux en français ou en anglais.', en: 'Courses and digital products in French or English.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne aux Seychelles ?', en: 'How do I sell online in Seychelles?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits, règle tes zones de livraison sur Mahé, Praslin et La Digue, et partage ton lien sur Facebook, Instagram et WhatsApp. Les commandes arrivent en paiement à la livraison et tu les confirmes avant de livrer.',
          en: 'Create your Zuri store, add your products, set delivery zones on Mahé, Praslin and La Digue, and share your link on Facebook, Instagram and WhatsApp. Orders come in as cash on delivery and you confirm them before delivering.',
        },
      },
      {
        q: { fr: 'Zuri accepte-t-il Airtel Money ou la carte bancaire aux Seychelles ?', en: 'Does Zuri support Airtel Money or bank cards in Seychelles?' },
        a: {
          fr: 'Non : aucun prestataire intégré à Zuri ne couvre les Seychelles pour l’instant, et Zuri n’encaisse pas la carte bancaire. Le paiement à la livraison fonctionne partout. Pour le paiement en ligne, il faudra un prestataire qui couvre le pays.',
          en: 'No: none of Zuri’s built-in providers covers Seychelles for now, and Zuri does not process bank cards. Cash on delivery works everywhere. For online payment, you would need a provider that covers the country.',
        },
      },
      {
        q: { fr: 'En quelle devise afficher mes prix aux Seychelles ?', en: 'Which currency should I show in Seychelles?' },
        a: {
          fr: 'La roupie seychelloise n’est pas encore gérée à l’affichage sur Zuri. Affiche en EUR ou en USD et précise le montant en roupies dans la description et à la confirmation.',
          en: 'Zuri does not display Seychellois rupees yet. Show EUR or USD and state the rupee amount in the description and on the confirmation call.',
        },
      },
      {
        q: { fr: 'Comment livrer à Praslin et La Digue ?', en: 'How do I deliver to Praslin and La Digue?' },
        a: {
          fr: 'Envoie tes colis par bateau depuis Mahé, annonce un délai honnête et demande le paiement avant l’envoi. Crée une zone à part dans Zuri avec le vrai frais, pour que le client le voie avant de commander.',
          en: 'Ship parcels by boat from Mahé, announce an honest delay and ask for payment before shipping. Create a separate zone in Zuri with the real fee, so the customer sees it before ordering.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit aux Seychelles ?', en: 'Is there a free online store builder in Seychelles?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, sans commission sur tes ventes, avec un sous-domaine offert.',
          en: 'Zuri is free during launch, with no commission on your sales and a free subdomain.',
        },
      },
    ],
    sources: [
      { label: 'Nation (Seychelles) : Airtel Money pour les paiements de factures', url: 'https://nation.sc/articles/25072/airtel-money-platform-for-bill-payments-at-all-skychef-servair-outlets' },
      { label: 'Mobile Money Africa : lancement d’Airtel Money aux Seychelles', url: 'https://mobilemoneyafrica.com/blog/airtel-introduces-mobile-money-transfer-in-seychelles' },
      { label: 'TransFi : moyens de paiement aux Seychelles', url: 'https://www.transfi.com/blog/seychelles-payment-rails-how-they-work---instant-transfers-cards-mobile-wallet-adoption' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
]

export const DELIVERY_W1_NORD_EST: Record<string, L10n> = {
  egypte: {
    fr: 'En Égypte, des sociétés de livraison spécialisées dans le e-commerce, comme Bosta, livrent au Caire, à Gizeh, à Alexandrie et dans les gouvernorats, encaissent à la porte et reversent l’argent aux vendeurs. Les embouteillages du Caire rallongent les délais entre les quartiers éloignés.',
    en: 'In Egypt, delivery companies built for e-commerce, such as Bosta, deliver in Cairo, Giza, Alexandria and the governorates, collect cash at the door and pay sellers back. Cairo traffic lengthens delays between distant districts.',
  },
  mauritanie: {
    fr: 'En Mauritanie, l’essentiel des livraisons se fait à Nouakchott, par des livreurs indépendants, avec des adresses souvent données par repères. Pour les autres villes, les colis voyagent par la route, souvent avec un acompte Bankily ou Masrvi.',
    en: 'In Mauritania, most deliveries happen in Nouakchott, through independent riders, with addresses often given by landmarks. For other towns, parcels travel by road, often with a Bankily or Masrvi deposit.',
  },
  ethiopie: {
    fr: 'En Éthiopie, les livraisons en ligne se concentrent à Addis-Abeba, souvent à moto et quartier par quartier. Les autres villes sont servies avec plus de délai, et beaucoup de clients préfèrent payer à la livraison ou par telebirr.',
    en: 'In Ethiopia, online deliveries are concentrated in Addis Ababa, often by motorbike and district by district. Other cities are served with longer delays, and many customers prefer to pay on delivery or with telebirr.',
  },
  somalie: {
    fr: 'En Somalie, les livraisons restent surtout locales, à Mogadiscio ou à Hargeisa, à moto ou en bajaj, dans les quartiers que le livreur connaît bien. Le client paie souvent par EVC Plus ou ZAAD, et les envois entre régions demandent prudence et paiement d’avance.',
    en: 'In Somalia, deliveries stay mostly local, in Mogadishu or Hargeisa, by motorbike or bajaj, in districts the rider knows well. Customers often pay by EVC Plus or ZAAD, and shipments between regions call for caution and payment upfront.',
  },
  maurice: {
    fr: 'À Maurice, les vendeurs livrent eux-mêmes ou passent par un coursier, en regroupant les tournées par région de l’île. Les heures de pointe entre Port-Louis et le plateau central rallongent les trajets, et Rodrigues demande une organisation à part.',
    en: 'In Mauritius, sellers deliver themselves or use a courier, grouping rounds by region of the island. Rush hour between Port Louis and the central plateau lengthens trips, and Rodrigues needs separate handling.',
  },
  seychelles: {
    fr: 'Aux Seychelles, la plupart des livraisons se font sur Mahé, autour de Victoria. Praslin et La Digue se servent par bateau depuis Mahé, avec un délai plus long et, le plus souvent, un paiement avant l’envoi.',
    en: 'In Seychelles, most deliveries happen on Mahé, around Victoria. Praslin and La Digue are served by boat from Mahé, with a longer delay and, most often, payment before shipping.',
  },
}

export const CITIES_W1_NORD_EST: CityData[] = [
  { slug: 'le-caire', name: 'Le Caire', country: 'egypte', big: true, areas: ['Centre-ville', 'Nasr City', 'Héliopolis', 'Maadi', 'Zamalek', 'Nouveau Caire', 'Mohandessin', 'Dokki', 'Sheikh Zayed', '6 Octobre'], note: { fr: 'Capitale de l’Égypte, Le Caire forme avec Gizeh l’un des plus grands marchés urbains d’Afrique, où le paiement à la livraison reste très répandu.', en: 'Egypt’s capital, Cairo forms with Giza one of Africa’s largest urban markets, where cash on delivery is still very common.' }, tip: { fr: 'Les distances et les embouteillages sont énormes : sépare le centre, Nasr City et Héliopolis, Maadi, le Nouveau Caire et la rive de Gizeh en zones avec des frais différents.', en: 'Distances and traffic are huge: split downtown, Nasr City and Heliopolis, Maadi, New Cairo and the Giza side into zones with different fees.' } },
  { slug: 'alexandrie', name: 'Alexandrie', country: 'egypte', big: true, areas: ['Smouha', 'Sidi Gaber', 'Raml Station', 'Stanley', 'Gleem', 'Sporting', 'Miami', 'Montaza', 'Mandara', 'Agami'], note: { fr: 'Deuxième ville d’Égypte et grand port méditerranéen, Alexandrie s’étire le long de la côte, ce qui allonge les trajets d’un bout à l’autre.', en: 'Egypt’s second city and a major Mediterranean port, Alexandria stretches along the coast, which lengthens trips from one end to the other.' }, tip: { fr: 'Organise tes tournées d’est en ouest le long de la corniche (Montaza et Mandara d’un côté, Agami de l’autre) et annonce un frais plus élevé pour les extrémités.', en: 'Plan rounds east to west along the corniche (Montaza and Mandara on one end, Agami on the other) and set a higher fee for the far ends.' } },
  { slug: 'nouakchott', name: 'Nouakchott', country: 'mauritanie', big: true, areas: ['Tevragh Zeina', 'Ksar', 'Sebkha', 'El Mina', 'Arafat', 'Dar Naim', 'Teyarett', 'Toujounine', 'Riyad'], note: { fr: 'Capitale de la Mauritanie, Nouakchott concentre l’essentiel des acheteurs en ligne du pays, et Bankily y est très utilisé pour payer.', en: 'Mauritania’s capital, Nouakchott is home to most of the country’s online buyers, and Bankily is widely used to pay.' }, tip: { fr: 'Les quartiers sont étendus et les adresses se donnent par repères : ajoute un champ « repère » et regroupe tes livraisons par moughataa.', en: 'Districts are spread out and addresses are given by landmarks: add a “landmark” field and group deliveries by moughataa.' } },
  { slug: 'addis-abeba', name: 'Addis-Abeba', country: 'ethiopie', big: true, areas: ['Bole', 'Kirkos', 'Arada', 'Yeka', 'Lideta', 'Gulele', 'Kolfe Keranio', 'Nifas Silk-Lafto', 'Akaky Kaliti', 'Addis Ketema'], note: { fr: 'Capitale de l’Éthiopie, Addis-Abeba concentre l’essentiel du commerce en ligne du pays, avec le grand marché de Merkato et beaucoup de vendeurs actifs sur Telegram.', en: 'Ethiopia’s capital, Addis Ababa holds most of the country’s online commerce, with the huge Merkato market and many sellers active on Telegram.' }, tip: { fr: 'Découpe la ville par sous-ville (Bole, Kirkos, Arada, Yeka…) et propose le paiement telebirr à la livraison pour les clients qui ne veulent pas d’espèces.', en: 'Split the city by sub-city (Bole, Kirkos, Arada, Yeka and so on) and offer telebirr payment on delivery for customers who do not want cash.' } },
  { slug: 'mogadiscio', name: 'Mogadiscio', country: 'somalie', big: true, areas: ['Hodan', 'Wadajir', 'Hawlwadag', 'Wardhigley', 'Dharkenley', 'Karaan', 'Yaqshid', 'Hamar Weyne', 'Shibis', 'Bondhere'], note: { fr: 'Capitale de la Somalie, Mogadiscio est une ville où presque tout se paie par téléphone avec EVC Plus, souvent en dollars.', en: 'Somalia’s capital, Mogadishu is a city where almost everything is paid by phone with EVC Plus, often in US dollars.' }, tip: { fr: 'Commence par les districts que ton livreur connaît bien et où il circule en sécurité, et propose le paiement EVC Plus à la livraison.', en: 'Start with the districts your rider knows well and moves around safely in, and offer EVC Plus payment on delivery.' } },
  { slug: 'hargeisa', name: 'Hargeisa', country: 'somalie', areas: ['Ahmed Dhagah', 'Gacan Libaax', 'Ibrahim Koodbuur', 'Mohamed Mooge', 'Mohamoud Haybe', '26 June'], note: { fr: 'Plus grande ville du Somaliland, qui s’administre de façon autonome, Hargeisa est un centre commercial où ZAAD est très utilisé pour payer.', en: 'The largest city of Somaliland, which runs its own administration, Hargeisa is a trading centre where ZAAD is widely used for payments.' }, tip: { fr: 'Affiche tes prix en dollars et propose le paiement ZAAD à la livraison : le client paie devant le livreur, sans espèces.', en: 'Show prices in US dollars and offer ZAAD payment on delivery: the customer pays in front of the rider, without cash.' } },
  { slug: 'port-louis', name: 'Port-Louis', country: 'maurice', big: true, areas: ['Centre-ville', 'Caudan', 'Plaine Verte', 'Roche Bois', 'Vallée Pitot', 'Cassis', 'Sainte-Croix', 'Pointe aux Sables', 'Tranquebar', 'Bell Village'], note: { fr: 'Capitale de Maurice et centre des affaires, Port-Louis attire chaque jour des travailleurs venus de toute l’île, ce qui en fait un bon point de livraison au bureau.', en: 'Mauritius’s capital and business centre, Port Louis draws workers from across the island every day, which makes it a good place for office deliveries.' }, tip: { fr: 'Évite les heures de pointe vers le plateau central et propose la livraison au bureau à midi pour les clients qui travaillent en ville.', en: 'Avoid rush hour towards the central plateau and offer lunchtime office delivery for customers who work in town.' } },
  { slug: 'victoria', name: 'Victoria', country: 'seychelles', big: true, areas: ['Centre-ville', 'Mont Fleuri', 'Bel Air', 'English River', 'Saint Louis', 'Plaisance', 'Mont Buxton', 'Roche Caïman', 'Les Mamelles', 'Beau Vallon'], note: { fr: 'Capitale des Seychelles, sur l’île de Mahé, Victoria est le centre commercial du pays et le point de départ des envois vers Praslin et La Digue.', en: 'The capital of Seychelles, on Mahé island, Victoria is the country’s commercial centre and the starting point for shipments to Praslin and La Digue.' }, tip: { fr: 'Livre Victoria et ses environs à prix fixe, et crée une zone à part avec paiement avant l’envoi pour Praslin et La Digue.', en: 'Deliver Victoria and surroundings at a fixed price, and create a separate zone with payment before shipping for Praslin and La Digue.' } },
]
