/**
 * Pages pays « vague 2 », Asie du Sud : Inde, Pakistan, Bangladesh.
 * Grands marchés du paiement à la livraison hors d’Afrique. Mêmes règles que countries.ts :
 * aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison ; paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W2_ASIE_SUD: CountryPage[] = [
  {
    slug: 'inde',
    iso: 'IN',
    name: { fr: 'Inde', en: 'India' },
    inName: 'en Inde',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'INR', label: { fr: 'roupie indienne', en: 'Indian rupee' } },
    cities: ['Bombay', 'Delhi', 'Bangalore', 'Calcutta', 'Chennai', 'Hyderabad'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Inde avec paiement à la livraison | Zuri',
      en: 'Sell online in India with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Inde : boutique gratuite, prix en roupies, paiement à la livraison, confirmation des commandes, zones par PIN code et closers.',
      en: 'Sell online in India: free store, prices in rupees, cash on delivery, order confirmation, PIN code delivery zones and a closer team.',
    },
    h1: {
      fr: 'Vendre en ligne en Inde, de Bombay à Bangalore',
      en: 'Sell online in India, from Mumbai to Bengaluru',
    },
    intro: {
      fr: 'En Inde, des millions d’acheteurs en ligne choisissent encore de payer à la livraison, surtout hors des grandes villes. Avec Zuri, tu montes une boutique légère en roupies, tu reçois tes commandes en paiement à la livraison, ton équipe les confirme par appel ou WhatsApp avant l’envoi, et tu limites les colis qui reviennent (RTO).',
      en: 'In India, millions of online shoppers still choose to pay on delivery, especially outside the big cities. With Zuri you build a light store in rupees, take cash on delivery orders, let your team confirm them by call or WhatsApp before shipping, and cut the parcels that come back (RTO).',
    },
    market: [
      {
        fr: 'Le paiement à la livraison reste très présent malgré l’essor d’UPI. Le rapport Internet in India 2024 de l’IAMAI et de Kantar, cité par Outlook Business en janvier 2025, estime à environ 105 millions le nombre d’utilisateurs qui choisissent le paiement à la livraison pour leurs achats en ligne. Dans les petites villes et à la campagne, beaucoup se méfient de payer d’avance, et certains jeunes n’ont pas d’accès direct à UPI.',
        en: 'Cash on delivery is still very present despite the rise of UPI. The IAMAI and Kantar Internet in India 2024 report, quoted by Outlook Business in January 2025, puts at about 105 million the number of users who choose cash on delivery for online shopping. In small towns and rural areas many people are wary of paying upfront, and some young buyers have no direct UPI access.',
      },
      {
        fr: 'Le revers du paiement à la livraison, c’est le RTO (return to origin) : le colis revient au vendeur avant même que le client l’ait reçu. Amazon Shipping explique que les causes principales sont le refus à la porte (achat sur un coup de tête, client qui a changé d’avis), les adresses incomplètes et les clients injoignables. Le vendeur paie l’aller et le retour sans rien encaisser. D’où l’habitude de confirmer chaque commande par appel, SMS ou WhatsApp avant l’expédition.',
        en: 'The downside of cash on delivery is RTO (return to origin): the parcel goes back to the seller before the customer ever receives it. Amazon Shipping explains that the main causes are refusal at the door (impulse buys, changed minds), incomplete addresses and unreachable customers. The seller pays both ways and collects nothing. Hence the habit of confirming each order by call, SMS or WhatsApp before shipping.',
      },
      {
        fr: 'Les sociétés de livraison pour le e-commerce encaissent à la porte et reversent l’argent. Delhivery indique reverser le montant encaissé sur le compte du vendeur sous 48 heures, Shadowfax annonce un reversement à J+2, et des agrégateurs comme Shiprocket permettent d’expédier avec Delhivery et une quinzaine d’autres transporteurs depuis une seule interface. Delhivery a racheté Ecom Express en 2025. Les PIN codes à 6 chiffres structurent tout : ces réseaux annoncent leur couverture en nombre de PIN codes.',
        en: 'E-commerce delivery companies collect cash at the door and pay you back. Delhivery says it transfers the collected amount to the seller’s account within 48 hours, Shadowfax advertises D+2 remittance, and aggregators like Shiprocket let you ship with Delhivery and around fifteen other carriers from one dashboard. Delhivery bought Ecom Express in 2025. Six digit PIN codes structure everything: these networks state their coverage in number of PIN codes.',
      },
      {
        fr: 'Les adresses sont souvent imprécises : on se repère avec « near » tel temple, telle école ou telle station de métro. Amazon Shipping conseille de rendre obligatoires le numéro de maison, la rue ou le quartier, un point de repère et le PIN code. Côté réseaux, WhatsApp est au cœur des échanges, et Instagram (Reels), YouTube (Shorts) et Facebook servent à faire connaître les produits. TikTok est bloqué en Inde depuis la décision du gouvernement du 29 juin 2020 : ne compte pas dessus.',
        en: 'Addresses are often vague: people guide you with “near” a temple, a school or a metro station. Amazon Shipping advises making the house number, street or locality, a landmark and the PIN code mandatory. On social media, WhatsApp sits at the heart of conversations, while Instagram (Reels), YouTube (Shorts) and Facebook help people discover products. TikTok has been blocked in India since the government decision of 29 June 2020, so do not count on it.',
      },
      {
        fr: 'La grande saison commerciale, c’est l’automne des fêtes : Navratri, Dussehra puis Diwali, période où les grandes places de marché lancent leurs soldes géantes (Big Billion Days chez Flipkart, Great Indian Festival chez Amazon). Holi au printemps et Raksha Bandhan en été sont aussi des moments forts pour les cadeaux, les tenues et les produits de fête.',
        en: 'The big selling season is the autumn festive period: Navratri, Dussehra then Diwali, when the large marketplaces run their huge sales (Big Billion Days on Flipkart, Great Indian Festival on Amazon). Holi in spring and Raksha Bandhan in summer are also strong moments for gifts, outfits and festive products.',
      },
    ],
    tips: [
      {
        fr: 'Avec Zuri, en Inde, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Tes prix s’affichent en roupies, proposées automatiquement à la création de la boutique.',
        en: 'With Zuri in India, you collect with cash on delivery: the rider or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. Your prices are shown in rupees, suggested automatically when you create the store.',
      },
      {
        fr: 'Crée tes zones de livraison dans Zuri par ville et par groupe de PIN codes (centre de Bombay, banlieues, Navi Mumbai, autres États) avec un prix par zone, et la livraison offerte au-dessus d’un montant pour pousser les paniers plus gros.',
        en: 'Set up delivery zones in Zuri by city and PIN code group (central Mumbai, suburbs, Navi Mumbai, other states) with a fee per zone, plus free delivery above an amount to push bigger baskets.',
      },
      {
        fr: 'Renomme les champs de ton formulaire : « Adresse complète », « Repère (near…) » et « PIN code ». Un client qui écrit « near Shiv Mandir, opposite school » et son PIN code donne au livreur de quoi le trouver du premier coup.',
        en: 'Rename your form fields: “Full address”, “Landmark (near…)” and “PIN code”. A customer who writes “near Shiv Mandir, opposite school” plus their PIN code gives the rider enough to find them first time.',
      },
      {
        fr: 'Confirme chaque commande avant de l’expédier. Ajoute tes closers dans Zuri : les commandes leur sont attribuées automatiquement, ils appellent ou écrivent sur WhatsApp en hindi, en anglais ou dans la langue de la région, puis passent le statut en confirmée ou injoignable. C’est ta meilleure arme contre le RTO.',
        en: 'Confirm every order before shipping. Add your closers in Zuri: orders are assigned automatically, they call or message on WhatsApp in Hindi, English or the regional language, then mark the order confirmed or unreachable. It is your best weapon against RTO.',
      },
      {
        fr: 'Fais tes pubs sur Facebook et Instagram (Reels) avec le pixel Facebook et l’API Conversions installés dans Zuri, et optimise sur les achats. N’utilise pas le pixel TikTok pour l’Inde, l’application y est bloquée.',
        en: 'Run your ads on Facebook and Instagram (Reels) with the Facebook pixel and Conversions API set up in Zuri, and optimize for purchases. Skip the TikTok pixel for India, the app is blocked there.',
      },
      {
        fr: 'Prépare la saison de Navratri à Diwali à l’avance : packs cadeaux (1, 2, 3 pièces), codes promo, compte à rebours et stock limité. Les grandes places de marché font du bruit à ce moment, ton offre doit être claire et livrée vite.',
        en: 'Prepare the Navratri to Diwali season early: gift bundles (1, 2, 3 pieces), promo codes, countdown timer and limited stock. The big marketplaces make noise at that time, so your offer must be clear and delivered fast.',
      },
      {
        fr: 'Suis ton RTO par zone dans Zuri avec l’export CSV. Si un groupe de PIN codes renvoie trop de colis, augmente le prix de livraison, ajoute une confirmation WhatsApp en plus de l’appel, ou arrête d’y livrer.',
        en: 'Track RTO per zone in Zuri with the CSV export. If one PIN code group sends back too many parcels, raise the delivery fee, add a WhatsApp confirmation on top of the call, or stop delivering there.',
      },
    ],
    productIdeas: [
      { fr: 'Tenues de fête et bijoux fantaisie, souvent demandés avant Navratri, Diwali et la saison des mariages.', en: 'Festive outfits and fashion jewellery, often requested before Navratri, Diwali and the wedding season.' },
      { fr: 'Soins de la peau et du cheveu, avec des démonstrations courtes en vidéo.', en: 'Skin and hair care, with short video demos.' },
      { fr: 'Petits ustensiles et gadgets de cuisine qui font gagner du temps.', en: 'Small kitchen tools and time saving gadgets.' },
      { fr: 'Accessoires de téléphone : écouteurs, chargeurs, coques, power banks.', en: 'Phone accessories: earbuds, chargers, cases, power banks.' },
      { fr: 'Coffrets cadeaux pour Raksha Bandhan et Diwali (décoration, lampes, douceurs emballées).', en: 'Gift boxes for Raksha Bandhan and Diwali (decor, lamps, packaged sweets).' },
      { fr: 'Articles pour la maison et le rangement, faciles à montrer en Reels.', en: 'Home and storage items, easy to show in Reels.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Inde ? Quels moyens de paiement ?', en: 'Can I collect online with Zuri in India? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, en Inde, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. UPI est très répandu en Inde, mais Zuri ne l’encaisse pas : si tu demandes un acompte à un client, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'With Zuri in India, you collect with cash on delivery: the rider or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. UPI is very widespread in India, but Zuri does not process it: if you ask a customer for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Inde ?', en: 'Which currency are my prices shown in for India?' },
        a: {
          fr: 'En roupies indiennes (INR). Zuri gère cette devise et la propose automatiquement quand tu crées ta boutique depuis l’Inde. Le client voit le prix exact qu’il paiera au livreur, livraison comprise.',
          en: 'In Indian rupees (INR). Zuri supports this currency and suggests it automatically when you create your store from India. Customers see the exact price they will pay the rider, delivery included.',
        },
      },
      {
        q: { fr: 'Comment réduire le RTO en Inde ?', en: 'How do I reduce RTO in India?' },
        a: {
          fr: 'Confirme chaque commande par appel ou WhatsApp, exige un repère et le PIN code dans le formulaire, expédie vite, et rappelle le client dans la journée si le livreur n’a pas réussi. Dans Zuri, suis les statuts injoignable et retournée par zone pour repérer les PIN codes à risque.',
          en: 'Confirm every order by call or WhatsApp, require a landmark and the PIN code in the form, ship fast, and call the customer the same day if the rider failed. In Zuri, follow unreachable and returned statuses per zone to spot risky PIN codes.',
        },
      },
      {
        q: { fr: 'Peut-on faire de la pub TikTok pour vendre en Inde ?', en: 'Can I run TikTok ads to sell in India?' },
        a: {
          fr: 'Non : TikTok est bloqué en Inde depuis juin 2020. Mise plutôt sur Instagram Reels, Facebook et YouTube Shorts, et sur WhatsApp pour répondre aux questions et confirmer les commandes.',
          en: 'No: TikTok has been blocked in India since June 2020. Focus on Instagram Reels, Facebook and YouTube Shorts, and on WhatsApp to answer questions and confirm orders.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Inde ?', en: 'Is there a free online store builder for India?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies ta publicité et ta société de livraison, qui facture ses frais d’expédition et d’encaissement selon ses propres conditions.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You pay for your ads and your delivery company, which charges its shipping and collection fees on its own terms.',
        },
      },
    ],
    sources: [
      { label: 'Outlook Business : 105 millions d’acheteurs paient à la livraison, rapport IAMAI et Kantar (janvier 2025)', url: 'https://www.outlookbusiness.com/news/105-million-use-cod-while-shopping-online-says-report' },
      { label: 'Amazon Shipping India : le RTO et comment le réduire', url: 'https://shipping.amazon.in/blog/what-is-rto-how-to-reduce-return-to-origin' },
      { label: 'Delhivery : reversement des montants encaissés à la livraison', url: 'https://help.delhivery.com/docs/cod-remittance' },
      { label: 'Shadowfax : livraison e-commerce et reversement à J+2 (novembre 2026)', url: 'https://www.shadowfax.in/' },
      { label: 'Shiprocket : expédier avec Delhivery et d’autres transporteurs', url: 'https://shiprocket.in/carrier-integrations/delhivery' },
      { label: 'PIB, gouvernement indien : blocage de 59 applications dont TikTok (29 juin 2020)', url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1635206' },
    ],
  },
  {
    slug: 'pakistan',
    iso: 'PK',
    name: { fr: 'Pakistan', en: 'Pakistan' },
    inName: 'au Pakistan',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'PKR', label: { fr: 'roupie pakistanaise', en: 'Pakistani rupee' } },
    cities: ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Peshawar'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Pakistan avec paiement à la livraison | Zuri',
      en: 'Sell online in Pakistan with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Pakistan : boutique gratuite, prix en roupies, paiement à la livraison, confirmation WhatsApp, zones à Karachi et Lahore.',
      en: 'Sell online in Pakistan: free store, prices in rupees, cash on delivery, WhatsApp confirmation, delivery zones in Karachi and Lahore.',
    },
    h1: {
      fr: 'Vendre en ligne au Pakistan, de Karachi à Lahore',
      en: 'Sell online in Pakistan, from Karachi to Lahore',
    },
    intro: {
      fr: 'Au Pakistan, la très grande majorité des commandes en ligne se paie à la livraison. Avec Zuri, tu montes une boutique rapide en roupies, tu reçois tes commandes en paiement à la livraison, ton équipe les confirme sur WhatsApp ou par appel, et ta société de livraison encaisse à la porte.',
      en: 'In Pakistan, the vast majority of online orders are paid on delivery. With Zuri you build a fast store in rupees, take cash on delivery orders, let your team confirm them on WhatsApp or by phone, and your delivery company collects at the door.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison domine. TechCrunch rapportait en août 2024 que 95 % des transactions du e-commerce pakistanais se paient à la livraison, et un sondage Gallup et Gilani cité par Dawn en décembre 2025 indique que six répondants sur dix préfèrent ce mode de paiement pour acheter en ligne. Les portefeuilles mobiles comme JazzCash et Easypaisa sont très connus, mais pour un premier achat auprès d’une boutique inconnue, le client veut voir le colis avant de payer.',
        en: 'Cash on delivery dominates. TechCrunch reported in August 2024 that 95% of Pakistani e-commerce transactions are paid on delivery, and a Gallup and Gilani survey quoted by Dawn in December 2025 found that six out of ten respondents prefer this method to shop online. Mobile wallets like JazzCash and Easypaisa are well known, but for a first purchase from an unknown store, buyers want to see the parcel before paying.',
      },
      {
        fr: 'Des sociétés de livraison encaissent à la porte et reversent l’argent aux vendeurs. Leopards Courier se présente comme un grand spécialiste du paiement à la livraison pour le e-commerce, avec livraison dans tout le pays, suivi et gestion des retours. PostEx, qui a racheté Call Courier en 2022, avance l’argent des commandes aux vendeurs qui utilisent sa logistique. TCS est l’un des noms historiques du colis dans le pays. Selon TechCrunch, le reversement de l’argent encaissé peut prendre 10 à 15 jours chez certains transporteurs : compare les délais avant de choisir.',
        en: 'Delivery companies collect cash at the door and pay sellers back. Leopards Courier presents itself as a major cash on delivery specialist for e-commerce, with nationwide delivery, tracking and returns handling. PostEx, which bought Call Courier in 2022, advances order money to sellers who use its logistics. TCS is one of the long established parcel names in the country. According to TechCrunch, getting the collected cash back can take 10 to 15 days with some couriers, so compare payout times before you choose.',
      },
      {
        fr: 'Le risque principal, ce sont les colis refusés : commande impulsive, client qui ne répond plus, adresse floue. À Karachi comme à Lahore, on donne souvent son adresse par bloc, phase ou secteur, avec un repère (mosquée, école, marché). Une confirmation rapide sur WhatsApp, avec le prix total et l’adresse, réduit beaucoup les surprises à la porte.',
        en: 'The main risk is refused parcels: impulse orders, customers who stop answering, vague addresses. In Karachi as in Lahore, people often give their address by block, phase or sector, with a landmark (mosque, school, market). A quick WhatsApp confirmation with the total price and the address cuts most surprises at the door.',
      },
      {
        fr: 'WhatsApp et Facebook sont au centre de la vente : on découvre le produit dans le fil Facebook ou Instagram, on pose ses questions sur WhatsApp. TikTok et YouTube servent aussi à montrer les produits. Les textes en ourdou, en anglais ou en ourdou écrit en lettres latines (Roman Urdu) parlent mieux qu’une traduction approximative.',
        en: 'WhatsApp and Facebook sit at the centre of selling: people discover the product in their Facebook or Instagram feed and ask questions on WhatsApp. TikTok and YouTube are also used to show products. Copy in Urdu, English or Urdu written in Latin letters (Roman Urdu) works better than a rough translation.',
      },
      {
        fr: 'Les temps forts : le Ramadan, l’Aïd el-Fitr (tenues, chaussures, mehndi, cadeaux) et l’Aïd al-Adha, puis le 11.11 en novembre, que Daraz présente comme sa plus grande vente de l’année. Le 14 août, fête de l’Indépendance, et la rentrée scolaire sont aussi des moments utiles.',
        en: 'Peak moments: Ramadan, Eid al-Fitr (outfits, shoes, mehndi, gifts) and Eid al-Adha, then 11.11 in November, which Daraz bills as its biggest sale of the year. Independence Day on 14 August and back to school are useful moments too.',
      },
    ],
    tips: [
      {
        fr: 'Avec Zuri, au Pakistan, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Tes prix s’affichent en roupies pakistanaises, proposées automatiquement à la création de la boutique.',
        en: 'With Zuri in Pakistan, you collect with cash on delivery: the rider or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. Your prices are shown in Pakistani rupees, suggested automatically when you create the store.',
      },
      {
        fr: 'Découpe tes zones dans Zuri : ta ville (par exemple Karachi ou Lahore), les autres grandes villes, puis le reste du pays, avec un prix par zone. Ajoute la livraison offerte au-dessus d’un montant pour encourager les packs.',
        en: 'Split your zones in Zuri: your city (Karachi or Lahore for example), the other big cities, then the rest of the country, with a fee per zone. Add free delivery above an amount to encourage bundles.',
      },
      {
        fr: 'Mets tes closers dans Zuri : chaque commande leur est attribuée automatiquement. Ils écrivent sur WhatsApp ou appellent en ourdou, confirment le prix total et l’adresse, puis passent le statut en confirmée ou injoignable. N’expédie que les commandes confirmées.',
        en: 'Add your closers in Zuri: each order is assigned to them automatically. They message on WhatsApp or call in Urdu, confirm the total price and the address, then mark the order confirmed or unreachable. Only ship confirmed orders.',
      },
      {
        fr: 'Personnalise les libellés du formulaire : « Adresse (block, phase, secteur) », « Repère proche », « Ville ». Écris le bouton d’achat dans la langue de tes clients, par exemple en ourdou ou en Roman Urdu.',
        en: 'Customize your form labels: “Address (block, phase, sector)”, “Nearby landmark”, “City”. Write the buy button in your customers’ language, for example in Urdu or Roman Urdu.',
      },
      {
        fr: 'Installe le pixel Facebook avec l’API Conversions et le pixel TikTok dans Zuri, et optimise tes campagnes sur les achats. Ajoute le bouton WhatsApp sur ta page : beaucoup de clients veulent poser une question avant de commander.',
        en: 'Set up the Facebook pixel with the Conversions API and the TikTok pixel in Zuri, and optimize campaigns for purchases. Add the WhatsApp button to your page: many customers want to ask a question before ordering.',
      },
      {
        fr: 'Avant l’Aïd el-Fitr, prépare des packs (1, 2, 3 pièces), un compte à rebours et un stock limité, et commande ta marchandise tôt : les transporteurs sont débordés les derniers jours.',
        en: 'Before Eid al-Fitr, prepare bundles (1, 2, 3 pieces), a countdown timer and limited stock, and order your goods early: couriers are swamped in the last days.',
      },
      {
        fr: 'Relance les paniers abandonnés et suis ton taux de livraison par zone avec l’export CSV de Zuri. Si une ville renvoie trop de colis, augmente le prix de livraison ou demande un acompte, sur ton propre compte et en dehors de Zuri.',
        en: 'Recover abandoned carts and track your delivery rate per zone with Zuri’s CSV export. If one city sends back too many parcels, raise the delivery fee or ask for a deposit, on your own account and outside Zuri.',
      },
    ],
    productIdeas: [
      { fr: 'Tenues brodées, lawn et vêtements de fête, souvent demandés avant l’Aïd et la saison des mariages.', en: 'Embroidered outfits, lawn suits and festive clothing, often requested before Eid and the wedding season.' },
      { fr: 'Soins de la peau et du cheveu, avec des vidéos de démonstration.', en: 'Skin and hair care, with demo videos.' },
      { fr: 'Accessoires de téléphone et petits gadgets électroniques.', en: 'Phone accessories and small electronic gadgets.' },
      { fr: 'Ustensiles et petits appareils de cuisine, surtout avant le Ramadan.', en: 'Kitchen tools and small appliances, especially before Ramadan.' },
      { fr: 'Montres, bijoux et coffrets cadeaux pour l’Aïd.', en: 'Watches, jewellery and gift boxes for Eid.' },
      { fr: 'Articles pour bébé et jouets, avec des explications claires.', en: 'Baby products and toys, with clear explanations.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Pakistan ? Quels moyens de paiement ?', en: 'Can I collect online with Zuri in Pakistan? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, au Pakistan, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. JazzCash et Easypaisa sont très utilisés au Pakistan, mais Zuri ne les encaisse pas : un éventuel acompte se fait sur ton propre compte, en dehors de Zuri.',
          en: 'With Zuri in Pakistan, you collect with cash on delivery: the rider or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. JazzCash and Easypaisa are widely used in Pakistan, but Zuri does not process them: any deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix au Pakistan ?', en: 'Which currency are my prices shown in for Pakistan?' },
        a: {
          fr: 'En roupies pakistanaises (PKR). Zuri gère cette devise et la propose automatiquement à la création de ta boutique. Le client voit le montant exact à payer au livreur.',
          en: 'In Pakistani rupees (PKR). Zuri supports this currency and suggests it automatically when you create your store. Customers see the exact amount to pay the rider.',
        },
      },
      {
        q: { fr: 'Quelle société de livraison choisir au Pakistan ?', en: 'Which delivery company should I use in Pakistan?' },
        a: {
          fr: 'Compare la couverture, le prix, la gestion des retours et surtout le délai de reversement de l’argent encaissé. Leopards Courier, PostEx ou TCS sont des noms connus ; PostEx propose d’avancer l’argent des commandes aux vendeurs qui utilisent sa logistique. Teste sur quelques dizaines de colis avant de t’engager.',
          en: 'Compare coverage, price, returns handling and above all how fast collected cash comes back. Leopards Courier, PostEx or TCS are known names; PostEx offers to advance order money to sellers who use its logistics. Test on a few dozen parcels before committing.',
        },
      },
      {
        q: { fr: 'Comment réduire les colis refusés au Pakistan ?', en: 'How do I reduce refused parcels in Pakistan?' },
        a: {
          fr: 'Confirme chaque commande sur WhatsApp ou par appel, demande un repère dans l’adresse, expédie vite et préviens le client le jour de la livraison. Dans Zuri, suis les statuts injoignable et retournée pour repérer les produits et les villes qui posent problème.',
          en: 'Confirm every order on WhatsApp or by phone, ask for a landmark in the address, ship fast and warn the customer on delivery day. In Zuri, follow unreachable and returned statuses to spot problem products and cities.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit au Pakistan ?', en: 'Is there a free online store builder for Pakistan?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies seulement ta publicité et ta société de livraison.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You only pay for your ads and your delivery company.',
        },
      },
    ],
    sources: [
      { label: 'TechCrunch : PostEx et le paiement à la livraison au Pakistan (août 2024)', url: 'https://techcrunch.com/2024/08/19/pakistans-postex-to-enter-new-markets-starting-with-saudi-arabia' },
      { label: 'Dawn : sondage Gallup et Gilani, préférence pour le paiement à la livraison (décembre 2025)', url: 'https://www.dawn.com/news/1962597' },
      { label: 'Leopards Courier : services e-commerce et paiement à la livraison', url: 'https://pk.leopardscourier.com/business/ecommerce-economy' },
      { label: 'PostEx : site officiel', url: 'https://postex.pk/' },
    ],
  },
  {
    slug: 'bangladesh',
    iso: 'BD',
    name: { fr: 'Bangladesh', en: 'Bangladesh' },
    inName: 'au Bangladesh',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'BDT', label: { fr: 'taka bangladais', en: 'Bangladeshi taka' } },
    cities: ['Dacca', 'Chittagong', 'Khulna', 'Sylhet', 'Rajshahi'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Bangladesh avec paiement à la livraison | Zuri',
      en: 'Sell online in Bangladesh with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Bangladesh : boutique gratuite, prix en taka, paiement à la livraison, confirmation des commandes et zones à Dacca et Chittagong.',
      en: 'Sell online in Bangladesh: free store, prices in taka, cash on delivery, order confirmation and delivery zones in Dhaka and Chattogram.',
    },
    h1: {
      fr: 'Vendre en ligne au Bangladesh, de Dacca à Chittagong',
      en: 'Sell online in Bangladesh, from Dhaka to Chattogram',
    },
    intro: {
      fr: 'Au Bangladesh, une grande partie de la vente en ligne passe par des pages Facebook, et le client paie le plus souvent à la livraison. Avec Zuri, tu passes d’une page Facebook à une vraie boutique en taka, avec un formulaire de commande court, des closers qui confirment, et une société de livraison qui encaisse à la porte.',
      en: 'In Bangladesh, a big part of online selling runs through Facebook pages, and customers usually pay on delivery. With Zuri you move from a Facebook page to a real store in taka, with a short order form, closers who confirm, and a delivery company that collects at the door.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison est le mode de paiement dominant. Selon PCMI (données mises à jour en novembre 2024), il représente environ 75 % du volume du e-commerce bangladais, loin devant les portefeuilles numériques et les cartes. bKash et Nagad sont très utilisés au quotidien, mais pour une boutique inconnue, le client préfère payer quand il a le colis en main.',
        en: 'Cash on delivery is the dominant payment method. According to PCMI (data updated in November 2024), it accounts for about 75% of Bangladeshi e-commerce volume, far ahead of digital wallets and cards. bKash and Nagad are used every day, but with an unknown store, customers prefer to pay once the parcel is in their hands.',
      },
      {
        fr: 'Des sociétés de livraison privées ont pris le relais d’une poste peu fiable pour le e-commerce, comme le rappelait The Daily Star en juillet 2025 : Pathao, Steadfast, RedX, Paperfly ou Sundarban. Pathao annonce le paiement à la livraison partout au Bangladesh, la livraison dans les 64 districts et des reversements plusieurs fois par jour. Steadfast indique couvrir les 64 districts et 495 upazilas, avec une commission d’encaissement de 1 %.',
        en: 'Private delivery companies stepped in for e-commerce where the postal service fell short, as The Daily Star noted in July 2025: Pathao, Steadfast, RedX, Paperfly or Sundarban. Pathao advertises cash on delivery anywhere in Bangladesh, delivery in all 64 districts and several payouts a day. Steadfast says it covers all 64 districts and 495 upazilas, with a 1% cash collection charge.',
      },
      {
        fr: 'Les adresses se donnent souvent par quartier, numéro de route et de maison, avec un repère (mosquée, école, marché). À Dacca, les embouteillages rallongent tout : mieux vaut annoncer un délai honnête, différent pour Dacca et pour le reste du pays. Une confirmation par appel avant l’envoi évite beaucoup de colis refusés ou de clients injoignables.',
        en: 'Addresses are often given by area, road and house number, with a landmark (mosque, school, market). In Dhaka, traffic slows everything down, so announce an honest delay, different for Dhaka and for the rest of the country. A confirmation call before shipping avoids many refused parcels and unreachable customers.',
      },
      {
        fr: 'Facebook est le cœur du commerce en ligne (on parle de « f-commerce ») : pages, groupes, lives et Messenger. WhatsApp sert à confirmer et à suivre les commandes, et YouTube, Instagram et TikTok à montrer les produits. Des textes en bengali, simples et clairs, donnent confiance.',
        en: 'Facebook is the heart of online selling (people call it “f-commerce”): pages, groups, lives and Messenger. WhatsApp is used to confirm and follow up orders, while YouTube, Instagram and TikTok help show products. Simple, clear copy in Bengali builds trust.',
      },
      {
        fr: 'Les temps forts : le Ramadan et l’Aïd el-Fitr, de loin la plus grande saison d’achats (vêtements, chaussures, cadeaux), l’Aïd al-Adha, Pohela Boishakh (le Nouvel An bengali, à la mi-avril) et le 11.11, que Daraz présente comme la plus grande vente de l’année au Bangladesh.',
        en: 'Peak moments: Ramadan and Eid al-Fitr, by far the biggest shopping season (clothing, shoes, gifts), Eid al-Adha, Pohela Boishakh (Bengali New Year, mid April) and 11.11, which Daraz bills as the biggest sale of the year in Bangladesh.',
      },
    ],
    tips: [
      {
        fr: 'Avec Zuri, au Bangladesh, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Tes prix s’affichent en taka, proposé automatiquement à la création de la boutique.',
        en: 'With Zuri in Bangladesh, you collect with cash on delivery: the rider or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. Your prices are shown in taka, suggested automatically when you create the store.',
      },
      {
        fr: 'Crée deux zones de base dans Zuri, « Dacca » et « hors Dacca », avec un prix chacune, comme le font beaucoup de vendeurs, puis affine (Chittagong, autres divisions). Ajoute la livraison offerte au-dessus d’un montant.',
        en: 'Create two basic zones in Zuri, “Inside Dhaka” and “Outside Dhaka”, with a fee each, as many sellers do, then refine (Chattogram, other divisions). Add free delivery above an amount.',
      },
      {
        fr: 'Remplace les commandes en message privé par ta page Zuri : le client remplit un formulaire court (nom, téléphone, adresse, repère), et tu n’as plus à recopier les adresses depuis Messenger. Écris les libellés et le bouton en bengali si tes clients le préfèrent.',
        en: 'Replace orders by private message with your Zuri page: customers fill a short form (name, phone, address, landmark), and you no longer copy addresses from Messenger. Write labels and the button in Bengali if your customers prefer it.',
      },
      {
        fr: 'Ajoute tes closers dans Zuri : les commandes leur sont attribuées automatiquement, ils appellent ou écrivent sur WhatsApp, puis passent la commande en confirmée ou injoignable. N’envoie au transporteur que les commandes confirmées.',
        en: 'Add your closers in Zuri: orders are assigned automatically, they call or message on WhatsApp, then mark the order confirmed or unreachable. Only hand confirmed orders to the courier.',
      },
      {
        fr: 'Installe le pixel Facebook avec l’API Conversions dans Zuri, et le pixel TikTok si tu fais aussi de la pub sur TikTok. Tes campagnes apprennent alors sur les vraies commandes, pas sur les messages.',
        en: 'Set up the Facebook pixel with the Conversions API in Zuri, and the TikTok pixel if you also advertise on TikTok. Your campaigns then learn from real orders, not from messages.',
      },
      {
        fr: 'Prépare l’Aïd el-Fitr dès le début du Ramadan : packs (1, 2, 3 pièces), codes promo, compte à rebours et stock limité. Annonce une date limite de commande pour être livré avant l’Aïd.',
        en: 'Prepare Eid al-Fitr from the start of Ramadan: bundles (1, 2, 3 pieces), promo codes, countdown timer and limited stock. Announce an order deadline for delivery before Eid.',
      },
      {
        fr: 'Compare les délais de reversement et les frais d’encaissement des transporteurs, et suis ton taux de livraison par zone avec l’export CSV de Zuri. Si une zone renvoie trop de colis, augmente le prix de livraison ou demande une avance, sur ton propre compte et en dehors de Zuri.',
        en: 'Compare couriers’ payout times and collection fees, and track your delivery rate per zone with Zuri’s CSV export. If one zone sends back too many parcels, raise the delivery fee or ask for an advance, on your own account and outside Zuri.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements de fête, saris, panjabis et tenues pour l’Aïd et Pohela Boishakh, souvent demandés.', en: 'Festive clothing, saris, panjabis and outfits for Eid and Pohela Boishakh, often requested.' },
      { fr: 'Cosmétiques et soins de la peau, avec des vidéos de démonstration.', en: 'Cosmetics and skin care, with demo videos.' },
      { fr: 'Accessoires de téléphone et petits gadgets électroniques.', en: 'Phone accessories and small electronic gadgets.' },
      { fr: 'Ustensiles et petits appareils de cuisine.', en: 'Kitchen tools and small appliances.' },
      { fr: 'Bijoux fantaisie, montres et coffrets cadeaux.', en: 'Fashion jewellery, watches and gift boxes.' },
      { fr: 'Articles pour bébé et jouets éducatifs.', en: 'Baby products and educational toys.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Bangladesh ? Quels moyens de paiement ?', en: 'Can I collect online with Zuri in Bangladesh? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, au Bangladesh, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. bKash et Nagad sont très utilisés au Bangladesh, mais Zuri ne les encaisse pas : si tu demandes une avance, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'With Zuri in Bangladesh, you collect with cash on delivery: the rider or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. bKash and Nagad are widely used in Bangladesh, but Zuri does not process them: if you ask for an advance, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix au Bangladesh ?', en: 'Which currency are my prices shown in for Bangladesh?' },
        a: {
          fr: 'En taka bangladais (BDT). Zuri gère cette devise et la propose automatiquement à la création de ta boutique. Le client voit le montant exact à payer au livreur, livraison comprise.',
          en: 'In Bangladeshi taka (BDT). Zuri supports this currency and suggests it automatically when you create your store. Customers see the exact amount to pay the rider, delivery included.',
        },
      },
      {
        q: { fr: 'J’ai déjà une page Facebook : pourquoi une boutique Zuri ?', en: 'I already have a Facebook page: why a Zuri store?' },
        a: {
          fr: 'Ta page Facebook attire les clients ; ta boutique Zuri prend la commande proprement. Le client choisit sa variante et son pack, remplit son adresse, voit le prix de livraison de sa zone, et la commande arrive chez tes closers. Tu gardes ta page et tes lives, et tu y mets le lien de ta boutique.',
          en: 'Your Facebook page attracts customers; your Zuri store takes the order cleanly. The customer picks a variant and bundle, fills in the address, sees the delivery fee for their zone, and the order goes to your closers. You keep your page and lives, and add your store link to them.',
        },
      },
      {
        q: { fr: 'Quelle société de livraison choisir au Bangladesh ?', en: 'Which delivery company should I use in Bangladesh?' },
        a: {
          fr: 'Pathao, Steadfast, RedX ou Paperfly sont des noms connus du e-commerce. Compare la couverture hors de Dacca, les frais de livraison et d’encaissement, la gestion des retours et la rapidité du reversement. Teste-en deux sur quelques semaines avant de choisir.',
          en: 'Pathao, Steadfast, RedX or Paperfly are well known e-commerce names. Compare coverage outside Dhaka, delivery and collection fees, returns handling and payout speed. Test two of them over a few weeks before choosing.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit au Bangladesh ?', en: 'Is there a free online store builder for Bangladesh?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies seulement ta publicité et ta société de livraison.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You only pay for your ads and your delivery company.',
        },
      },
    ],
    sources: [
      { label: 'PCMI : le e-commerce au Bangladesh, moyens de paiement (novembre 2024)', url: 'https://paymentscmi.com/insights/bangladesh-ecommerce-market-insights/' },
      { label: 'The Daily Star : les sociétés de livraison et le e-commerce (juillet 2025)', url: 'https://www.thedailystar.net/business/business-plus/news/how-couriers-are-powering-e-commerce-everyday-life-3932681' },
      { label: 'Pathao Courier : paiement à la livraison et reversements', url: 'https://pathao.com/courier/' },
      { label: 'Steadfast Courier : conditions, couverture et frais d’encaissement', url: 'https://steadfast.com.bd/terms-and-condition' },
      { label: 'The Financial Express : Daraz 11.11 au Bangladesh (novembre 2026)', url: 'https://thefinancialexpress.com.bd/trade/daraz-1111-sale-returns-on-10-november' },
    ],
  },
]

export const DELIVERY_W2_ASIE_SUD: Record<string, L10n> = {
  inde: {
    fr: 'En Inde, des sociétés de livraison e-commerce comme Delhivery ou Shadowfax, et des agrégateurs comme Shiprocket, livrent par PIN code, encaissent à la porte et reversent l’argent en quelques jours. Le vrai risque est le RTO : colis refusés ou clients introuvables, d’où l’importance de la confirmation et du repère dans l’adresse.',
    en: 'In India, e-commerce delivery companies like Delhivery or Shadowfax, and aggregators like Shiprocket, deliver by PIN code, collect cash at the door and pay you back within a few days. The real risk is RTO: refused parcels or customers who cannot be found, which is why confirmation and a landmark in the address matter.',
  },
  pakistan: {
    fr: 'Au Pakistan, des sociétés comme Leopards Courier, PostEx ou TCS livrent dans tout le pays et encaissent à la porte. Les délais de reversement varient selon le transporteur, et PostEx propose d’avancer l’argent des commandes aux vendeurs qui utilisent sa logistique.',
    en: 'In Pakistan, companies like Leopards Courier, PostEx or TCS deliver nationwide and collect cash at the door. Payout times vary by courier, and PostEx offers to advance order money to sellers who use its logistics.',
  },
  bangladesh: {
    fr: 'Au Bangladesh, Pathao, Steadfast, RedX ou Paperfly livrent dans tout le pays, encaissent à la porte et reversent l’argent aux vendeurs. Les vendeurs distinguent souvent un prix « Dacca » et un prix « hors Dacca », avec des délais plus longs hors de la capitale.',
    en: 'In Bangladesh, Pathao, Steadfast, RedX or Paperfly deliver nationwide, collect cash at the door and pay sellers back. Sellers often use one price for inside Dhaka and another for outside Dhaka, with longer delays outside the capital.',
  },
}

export const CITIES_W2_ASIE_SUD: CityData[] = [
  {
    slug: 'mumbai',
    name: 'Bombay',
    nameEn: 'Mumbai',
    country: 'inde',
    big: true,
    areas: ['Colaba', 'Lower Parel', 'Dadar', 'Bandra', 'Andheri', 'Goregaon', 'Malad', 'Borivali', 'Powai', 'Navi Mumbai'],
    note: {
      fr: 'Capitale économique de l’Inde, Bombay concentre la finance, les médias et de nombreuses marques, sur une agglomération très étendue et très dense.',
      en: 'India’s economic capital, Mumbai is home to finance, media and many brands, across a very large and dense metro area.',
    },
    tip: {
      fr: 'La ville s’étire du sud (Colaba, Lower Parel) vers les banlieues ouest et est, puis Navi Mumbai et Thane : fais une zone par grand secteur avec son prix, et demande toujours le PIN code et le nom de la gare ou du repère le plus proche.',
      en: 'The city stretches from the south (Colaba, Lower Parel) to the western and eastern suburbs, then Navi Mumbai and Thane: make one zone per large sector with its own fee, and always ask for the PIN code and the nearest station or landmark.',
    },
  },
  {
    slug: 'delhi',
    name: 'Delhi',
    country: 'inde',
    big: true,
    areas: ['Connaught Place', 'Karol Bagh', 'Lajpat Nagar', 'Saket', 'Dwarka', 'Rohini', 'Janakpuri', 'Laxmi Nagar', 'Gurugram', 'Noida'],
    note: {
      fr: 'Capitale de l’Inde, Delhi forme avec Gurugram et Noida une immense région urbaine, avec de grands marchés comme Karol Bagh ou Lajpat Nagar.',
      en: 'India’s capital, Delhi forms a huge urban region with Gurugram and Noida, with big markets like Karol Bagh or Lajpat Nagar.',
    },
    tip: {
      fr: 'Gurugram et Noida sont dans d’autres États : crée des zones séparées pour Delhi, Gurugram et Noida, et demande dans le formulaire le secteur ou le bloc et un repère proche (station de métro, temple, école).',
      en: 'Gurugram and Noida are in other states: create separate zones for Delhi, Gurugram and Noida, and ask in the form for the sector or block and a nearby landmark (metro station, temple, school).',
    },
  },
  {
    slug: 'bengaluru',
    name: 'Bangalore',
    nameEn: 'Bengaluru',
    country: 'inde',
    areas: ['Koramangala', 'Indiranagar', 'Whitefield', 'HSR Layout', 'Jayanagar', 'Electronic City', 'Marathahalli', 'Malleshwaram', 'Hebbal', 'BTM Layout'],
    note: {
      fr: 'Grand pôle des technologies en Inde, Bangalore compte beaucoup de jeunes actifs habitués à acheter en ligne.',
      en: 'A major technology hub in India, Bengaluru has many young professionals used to shopping online.',
    },
    tip: {
      fr: 'Les embouteillages entre le centre, Whitefield et Electronic City sont célèbres : regroupe tes livraisons par secteur et annonce un délai un peu plus long pour les zones périphériques.',
      en: 'Traffic between the centre, Whitefield and Electronic City is notorious: group deliveries by sector and announce a slightly longer delay for outlying areas.',
    },
  },
  {
    slug: 'karachi',
    name: 'Karachi',
    country: 'pakistan',
    big: true,
    areas: ['Clifton', 'DHA', 'Saddar', 'PECHS', 'Gulshan-e-Iqbal', 'Gulistan-e-Jauhar', 'North Nazimabad', 'Nazimabad', 'Korangi', 'Malir'],
    note: {
      fr: 'Plus grande ville et capitale économique du Pakistan, Karachi est le premier port du pays et un grand centre du commerce de gros.',
      en: 'Pakistan’s largest city and economic capital, Karachi is the country’s main port and a major wholesale trading centre.',
    },
    tip: {
      fr: 'Les adresses se donnent par phase, bloc ou secteur (DHA Phase 6, Block 13 Gulshan) : ajoute ces champs dans ton formulaire, et fais des zones séparées pour le sud (Clifton, DHA, Saddar) et l’est ou le nord (Gulshan, Malir, North Nazimabad).',
      en: 'Addresses are given by phase, block or sector (DHA Phase 6, Block 13 Gulshan): add these fields to your form, and make separate zones for the south (Clifton, DHA, Saddar) and the east or north (Gulshan, Malir, North Nazimabad).',
    },
  },
  {
    slug: 'lahore',
    name: 'Lahore',
    country: 'pakistan',
    areas: ['Gulberg', 'DHA', 'Johar Town', 'Model Town', 'Bahria Town', 'Iqbal Town', 'Garden Town', 'Wapda Town', 'Cantt', 'Anarkali'],
    note: {
      fr: 'Deuxième ville du Pakistan et capitale du Pendjab, Lahore est un grand marché de la mode et des tenues de fête.',
      en: 'Pakistan’s second city and the capital of Punjab, Lahore is a big market for fashion and festive wear.',
    },
    tip: {
      fr: 'Les grandes sociétés résidentielles (DHA, Bahria Town, Johar Town) ont leurs propres phases et blocs : demande-les dans le formulaire et prévois un prix plus élevé pour Bahria Town et les zones éloignées du centre.',
      en: 'Large housing societies (DHA, Bahria Town, Johar Town) have their own phases and blocks: ask for them in the form and set a higher fee for Bahria Town and areas far from the centre.',
    },
  },
  {
    slug: 'dhaka',
    name: 'Dacca',
    nameEn: 'Dhaka',
    country: 'bangladesh',
    big: true,
    areas: ['Gulshan', 'Banani', 'Dhanmondi', 'Mirpur', 'Uttara', 'Mohammadpur', 'Motijheel', 'Badda', 'Bashundhara', 'Old Dhaka'],
    note: {
      fr: 'Capitale du Bangladesh, Dacca est une métropole très dense qui concentre une grande partie des acheteurs en ligne et des sociétés de livraison du pays.',
      en: 'Bangladesh’s capital, Dhaka is a very dense metropolis home to a large share of the country’s online shoppers and delivery companies.',
    },
    tip: {
      fr: 'Les embouteillages sont lourds : demande la zone, le numéro de route et de maison et un repère, groupe les livraisons par secteur (Uttara et Mirpur au nord, Dhanmondi et Mohammadpur à l’ouest, Old Dhaka au sud) et appelle le client juste avant l’arrivée du livreur.',
      en: 'Traffic is heavy: ask for the area, road and house number plus a landmark, group deliveries by sector (Uttara and Mirpur in the north, Dhanmondi and Mohammadpur in the west, Old Dhaka in the south) and call the customer just before the rider arrives.',
    },
  },
  {
    slug: 'chattogram',
    name: 'Chittagong',
    nameEn: 'Chattogram',
    country: 'bangladesh',
    big: true,
    areas: ['Agrabad', 'Nasirabad', 'GEC Circle', 'Khulshi', 'Panchlaish', 'Chawkbazar', 'Halishahar', 'Bahaddarhat', 'Pahartali', 'Patenga'],
    note: {
      fr: 'Deuxième ville du Bangladesh et principal port du pays, Chittagong est un grand centre du commerce et de l’industrie.',
      en: 'Bangladesh’s second city and main port, Chattogram is a major trading and industrial centre.',
    },
    tip: {
      fr: 'Si ton stock est à Dacca, crée une zone Chittagong à part avec un prix et un délai réalistes, et confirme la commande la veille de l’envoi. Pour des volumes réguliers, un stock local près d’Agrabad ou de GEC Circle raccourcit les délais.',
      en: 'If your stock is in Dhaka, create a separate Chattogram zone with a realistic fee and delay, and confirm the order the day before shipping. For regular volumes, local stock near Agrabad or GEC Circle shortens delays.',
    },
  },
]
