/**
 * Pages pays « vague 3 », autres pays d’Asie : Népal, Sri Lanka, Cambodge, Laos, Mongolie.
 * Paiement à la livraison courant au Népal, au Sri Lanka, au Cambodge et au Laos (pas de `codRare`) ;
 * minoritaire en Mongolie, où le paiement en ligne par QR domine (`codRare: true`).
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée,
 * faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison quand le vendeur ou son livreur encaisse ;
 * paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_ASIE_AUTRES: CountryPage[] = [
  {
    slug: 'nepal',
    iso: 'NP',
    name: { fr: 'Népal', en: 'Nepal' },
    inName: 'au Népal',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'NPR', label: { fr: 'roupie népalaise', en: 'Nepalese rupee' } },
    cities: ['Katmandou', 'Pokhara', 'Lalitpur', 'Biratnagar', 'Bharatpur'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Népal avec paiement à la livraison | Zuri',
      en: 'Sell online in Nepal with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Népal : boutique gratuite, prix en roupies, paiement à la livraison, confirmation WhatsApp, zones à Katmandou et Pokhara.',
      en: 'Sell online in Nepal: free store, prices in rupees, cash on delivery, WhatsApp confirmation, delivery zones in Kathmandu and Pokhara.',
    },
    h1: {
      fr: 'Vendre en ligne au Népal, de Katmandou à Pokhara',
      en: 'Sell online in Nepal, from Kathmandu to Pokhara',
    },
    intro: {
      fr: 'Au Népal, beaucoup d’acheteurs découvrent les produits sur Facebook, Instagram ou TikTok et préfèrent payer à la réception. Avec Zuri, tu montes une boutique rapide en roupies népalaises, tu reçois des commandes en paiement à la livraison, ton équipe les confirme par appel ou WhatsApp, et ton livreur encaisse à la porte.',
      en: 'In Nepal, many shoppers discover products on Facebook, Instagram or TikTok and prefer to pay on receipt. With Zuri you build a fast store in Nepalese rupees, take cash on delivery orders, let your team confirm them by call or WhatsApp, and your courier collects at the door.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison reste très présent, même si les portefeuilles progressent. En novembre 2020, le directeur de Daraz Népal expliquait au Kathmandu Post que près de 40 % du volume de ventes était payé par carte et par le portefeuille eSewa, contre 13 % un an plus tôt : le reste se payait donc encore surtout à la livraison. Khalti décrivait alors un passage progressif du paiement à la livraison vers le paiement numérique.',
        en: 'Cash on delivery is still very present, even as wallets grow. In November 2020, Daraz Nepal’s managing director told the Kathmandu Post that close to 40% of sales volume was paid by card and the eSewa wallet, up from 13% a year earlier: the rest was still mostly paid on delivery. Khalti then described a gradual shift from cash on delivery to digital payments.',
      },
      {
        fr: 'Les portefeuilles eSewa, Khalti et IME Pay sont très connus. Le Nepali Times rapportait en novembre 2023 que leurs transactions mensuelles étaient passées de 7 à 21 milliards de roupies entre septembre 2020 et septembre 2023, et présentait Daraz comme la première plateforme d’achat en ligne du pays. Un client peut donc te proposer de payer par portefeuille, mais Zuri ne l’encaisse pas.',
        en: 'The eSewa, Khalti and IME Pay wallets are well known. The Nepali Times reported in November 2023 that their monthly transactions rose from Rs7 billion to Rs21 billion between September 2020 and September 2023, and described Daraz as the country’s largest online shopping platform. A customer may offer to pay by wallet, but Zuri does not process it.',
      },
      {
        fr: 'Le commerce passe beaucoup par les réseaux sociaux. Dans le Kathmandu Post d’août 2026, le patron de Pathao Népal estime que le commerce social représente environ 90 % des ventes en ligne en Asie du Sud, et explique que sa boîte de réception unifiée relie Facebook, Instagram et TikTok. Selon le Département du commerce, plus de 90 % des marchands actifs sont concentrés dans la vallée de Katmandou.',
        en: 'Commerce runs largely through social media. In the Kathmandu Post of August 2026, Pathao Nepal’s CEO estimates that social commerce accounts for about 90% of online retail in South Asia, and explains that its unified inbox connects Facebook, Instagram and TikTok. According to the Department of Commerce, over 90% of active merchants are concentrated in the Kathmandu Valley.',
      },
      {
        fr: 'Côté livraison, des sociétés comme Nepal Can Move proposent l’encaissement à la livraison pour les vendeurs en ligne et revendiquent plus de 650 points de réseau dans le pays, et Pathao a lancé en août 2026 une offre qui combine boutique, livraison et paiement. Le Département du commerce demande aussi aux plateformes de vente en ligne de s’enregistrer : vérifie si cela te concerne.',
        en: 'On delivery, companies such as Nepal Can Move offer cash collection for online sellers and claim more than 650 network points across the country, and Pathao launched in August 2026 an offer combining storefront, delivery and payment. The Department of Commerce also asks online selling platforms to register: check whether it applies to you.',
      },
      {
        fr: 'La grande saison d’achat, c’est l’automne des fêtes : Dashain puis Tihar, pendant lesquelles les vêtements, les cadeaux et l’électronique sont très demandés. Teej, en fin d’été, est aussi un moment fort pour les saris, les kurtas et les bijoux.',
        en: 'The big shopping season is the autumn festive period: Dashain then Tihar, when clothes, gifts and electronics are in high demand. Teej, at the end of summer, is also a strong moment for saris, kurtas and jewellery.',
      },
    ],
    tips: [
      {
        fr: 'Avec Zuri, au Népal, tu encaisses en paiement à la livraison : toi ou ta société de livraison encaissez à la porte, et elle te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri au Népal. Tes prix s’affichent en roupies népalaises.',
        en: 'With Zuri in Nepal, you collect with cash on delivery: you or your delivery company collect at the door, and the company pays you back. Online payment is not offered by Zuri in Nepal yet. Your prices are shown in Nepalese rupees.',
      },
      {
        fr: 'Crée tes zones de livraison dans Zuri : Katmandou, Lalitpur et Bhaktapur dans la vallée, puis Pokhara, puis le reste du pays avec un délai plus long. Ajoute la livraison offerte au-dessus d’un montant pour pousser les paniers plus gros.',
        en: 'Set up delivery zones in Zuri: Kathmandu, Lalitpur and Bhaktapur in the valley, then Pokhara, then the rest of the country with a longer delay. Add free delivery above an amount to push bigger baskets.',
      },
      {
        fr: 'Les adresses se donnent souvent par quartier (tole) et par carrefour (chowk) : renomme les champs du formulaire en « Tole / quartier » et « Repère proche », en népali ou en anglais.',
        en: 'Addresses are often given by neighbourhood (tole) and junction (chowk): rename your form fields to “Tole / area” and “Nearby landmark”, in Nepali or English.',
      },
      {
        fr: 'Confirme chaque commande avant l’envoi. Ajoute tes closers dans Zuri : ils appellent ou écrivent sur WhatsApp, puis passent la commande en confirmée ou injoignable. Tu évites ainsi de payer un aller et retour pour un colis refusé.',
        en: 'Confirm every order before shipping. Add your closers in Zuri: they call or message on WhatsApp, then mark the order confirmed or unreachable. You avoid paying a round trip for a refused parcel.',
      },
      {
        fr: 'Fais tes pubs sur Facebook, Instagram et TikTok avec le pixel Facebook, l’API Conversions et le pixel TikTok installés dans Zuri, et optimise sur les achats.',
        en: 'Run your ads on Facebook, Instagram and TikTok with the Facebook pixel, Conversions API and TikTok pixel set up in Zuri, and optimize for purchases.',
      },
      {
        fr: 'Prépare Dashain et Tihar à l’avance : packs de 2 ou 3 pièces, codes promo, compte à rebours et stock limité. Les clients comparent beaucoup à cette période, ton offre doit être claire.',
        en: 'Prepare Dashain and Tihar early: 2 or 3 piece bundles, promo codes, countdown timer and limited stock. Customers compare a lot at that time, so your offer must be clear.',
      },
      {
        fr: 'Active la relance des paniers abandonnés et la popup de sortie avec un code promo appliqué automatiquement : beaucoup de visiteurs arrivent depuis une pub et repartent vite.',
        en: 'Turn on abandoned cart recovery and the exit popup with a promo code applied automatically: many visitors come from an ad and leave quickly.',
      },
    ],
    productIdeas: [
      { fr: 'Saris, kurtas et tenues de fête, souvent demandés avant Teej, Dashain et Tihar.', en: 'Saris, kurtas and festive outfits, often requested before Teej, Dashain and Tihar.' },
      { fr: 'Vêtements chauds et accessoires d’hiver, utiles dans la vallée et en altitude.', en: 'Warm clothes and winter accessories, useful in the valley and at altitude.' },
      { fr: 'Accessoires de téléphone : écouteurs, chargeurs, coques, batteries externes.', en: 'Phone accessories: earbuds, chargers, cases, power banks.' },
      { fr: 'Soins de la peau et cosmétiques, avec des démonstrations courtes en vidéo.', en: 'Skin care and cosmetics, with short video demos.' },
      { fr: 'Petits ustensiles de cuisine et articles pour la maison.', en: 'Small kitchen tools and home items.' },
      { fr: 'Coffrets cadeaux pour Tihar (décoration, lampes, douceurs emballées).', en: 'Gift boxes for Tihar (decor, lamps, packaged sweets).' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Népal ?', en: 'Can I collect online with Zuri in Nepal?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri au Népal. Tu encaisses en paiement à la livraison, toi-même ou par ta société de livraison qui te reverse l’argent. eSewa et Khalti sont très utilisés, mais Zuri ne les encaisse pas : si tu demandes un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Nepal yet. You collect with cash on delivery, yourself or through your delivery company, which pays you back. eSewa and Khalti are widely used, but Zuri does not process them: if you ask for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En roupies népalaises (NPR). Zuri gère cette devise : le client voit le prix exact qu’il paiera à la livraison, frais de livraison compris.',
          en: 'In Nepalese rupees (NPR). Zuri supports this currency: customers see the exact price they will pay on delivery, delivery fee included.',
        },
      },
      {
        q: { fr: 'Peut-on livrer hors de la vallée de Katmandou ?', en: 'Can I deliver outside the Kathmandu Valley?' },
        a: {
          fr: 'Oui, si ta société de livraison couvre la zone. Des réseaux comme Nepal Can Move annoncent une couverture dans tout le pays avec encaissement à la livraison. Crée une zone à part avec un délai plus long et confirme le numéro du client avant l’envoi.',
          en: 'Yes, if your delivery company covers the area. Networks like Nepal Can Move advertise nationwide coverage with cash collection. Create a separate zone with a longer delay and confirm the customer’s number before shipping.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit au Népal ?', en: 'Is Zuri free in Nepal?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies ta publicité et ta livraison selon les conditions de ton transporteur.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You pay for your ads and delivery on your carrier’s terms.',
        },
      },
    ],
    sources: [
      { label: 'Kathmandu Post : les paiements numériques gagnent du terrain chez les acheteurs en ligne (novembre 2020)', url: 'https://kathmandupost.com/money/2020/11/22/digital-payments-gain-popularity-among-nepali-online-shoppers' },
      { label: 'Kathmandu Post : la livraison rapide change la donne pour les vendeurs en ligne (août 2026)', url: 'https://kathmandupost.com/money/2026/08/27/fast-delivery-changes-the-game-for-nepal-s-online-sellers' },
      { label: 'Nepali Times : portefeuilles numériques et achats de fêtes (novembre 2023)', url: 'https://nepalitimes.com/no-cash-this-tihar-no-problem' },
      { label: 'Nepal Can Move : livraison avec encaissement pour les vendeurs en ligne (novembre 2026)', url: 'https://www.nepalcanmove.com/' },
    ],
  },
  {
    slug: 'sri-lanka',
    iso: 'LK',
    name: { fr: 'Sri Lanka', en: 'Sri Lanka' },
    inName: 'au Sri Lanka',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'LKR', label: { fr: 'roupie srilankaise', en: 'Sri Lankan rupee' } },
    cities: ['Colombo', 'Kandy', 'Galle', 'Negombo', 'Jaffna'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Sri Lanka avec paiement à la livraison | Zuri',
      en: 'Sell online in Sri Lanka with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Sri Lanka : boutique gratuite, prix en roupies, paiement à la livraison, confirmation WhatsApp, zones à Colombo et Kandy.',
      en: 'Sell online in Sri Lanka: free store, prices in rupees, cash on delivery, WhatsApp confirmation, delivery zones in Colombo and Kandy.',
    },
    h1: {
      fr: 'Vendre en ligne au Sri Lanka, de Colombo à Kandy',
      en: 'Sell online in Sri Lanka, from Colombo to Kandy',
    },
    intro: {
      fr: 'Au Sri Lanka, le paiement à la livraison reste le premier choix des acheteurs en ligne. Avec Zuri, tu montes une boutique rapide en roupies srilankaises, tu reçois tes commandes en paiement à la livraison, ton équipe les confirme sur WhatsApp ou par appel, et ton coursier encaisse à la porte.',
      en: 'In Sri Lanka, cash on delivery is still online shoppers’ first choice. With Zuri you build a fast store in Sri Lankan rupees, take cash on delivery orders, let your team confirm them on WhatsApp or by phone, and your courier collects at the door.',
    },
    market: [
      {
        fr: 'Le paiement à la livraison domine. Selon le rapport Digital Outlook Sri Lanka 2025 de l’APIDM et de l’université de Kelaniya, cité par le Daily Mirror en mai 2025, 52 % des acheteurs en ligne préfèrent payer à la livraison (48 % un an plus tôt), contre 35 % pour la carte, 8 % pour le virement en ligne et 1 % ou moins pour les portefeuilles électroniques.',
        en: 'Cash on delivery dominates. According to the Digital Outlook Sri Lanka 2025 report by APIDM and the University of Kelaniya, quoted by the Daily Mirror in May 2025, 52% of online shoppers prefer to pay on delivery (48% a year earlier), against 35% for cards, 8% for online bank transfers and 1% or less for e-wallets.',
      },
      {
        fr: 'Les acheteurs citent la peur des arnaques, le refus de donner leur carte et la liberté d’annuler. Le même rapport note que les avis et les influenceurs pèsent lourd dans la découverte des produits, sans changer les habitudes de paiement. Le revers : un client peut refuser le colis à la porte, et le vendeur paie le retour.',
        en: 'Shoppers mention fear of scams, not wanting to share card details and the freedom to cancel. The same report notes that reviews and influencers weigh heavily in product discovery, without changing payment habits. The downside: a customer can refuse the parcel at the door, and the seller pays for the return.',
      },
      {
        fr: 'Les grandes plateformes s’adaptent sans abandonner le paiement à la livraison. Depuis juillet 2026, les clients de Daraz peuvent régler une commande en paiement à la livraison avec Dialog Pay, en scannant un QR code présenté par le livreur. Le client paie à la réception, mais plus forcément en espèces.',
        en: 'Large platforms adapt without dropping cash on delivery. Since July 2026, Daraz customers can settle a cash on delivery order with Dialog Pay by scanning a QR code shown by the rider. Customers pay on receipt, but not necessarily in cash.',
      },
      {
        fr: 'Côté livraison, des coursiers privés comme Domex proposent un service e-commerce avec encaissement à la livraison et reversement tous les 15 jours, et une livraison le jour même dans Colombo 1 à 15. Les numéros postaux de Colombo (Colombo 3, Colombo 7…) servent de repère pour découper la capitale.',
        en: 'For delivery, private couriers such as Domex offer an e-commerce service with cash collection and settlement every 15 days, plus same day delivery within Colombo 1 to 15. Colombo’s postal numbers (Colombo 3, Colombo 7…) are handy for splitting the capital into zones.',
      },
      {
        fr: 'Les temps forts commerciaux sont le Nouvel An cinghalais et tamoul en avril, Vesak en mai et la fin d’année. Le pays est trilingue (cinghalais, tamoul, anglais) : écris ta boutique dans la langue de ta clientèle.',
        en: 'Key selling moments are the Sinhala and Tamil New Year in April, Vesak in May and the end of the year. The country is trilingual (Sinhala, Tamil, English): write your store in your customers’ language.',
      },
    ],
    tips: [
      {
        fr: 'Avec Zuri, au Sri Lanka, tu encaisses en paiement à la livraison : toi ou ton coursier encaissez à la porte, et il te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri au Sri Lanka. Tes prix s’affichent en roupies srilankaises.',
        en: 'With Zuri in Sri Lanka, you collect with cash on delivery: you or your courier collect at the door, and the courier pays you back. Online payment is not offered by Zuri in Sri Lanka yet. Your prices are shown in Sri Lankan rupees.',
      },
      {
        fr: 'Crée tes zones dans Zuri à partir des numéros postaux de Colombo (centre, sud jusqu’à Dehiwala, banlieues comme Nugegoda), puis Kandy, Galle et le reste de l’île, chacune avec son prix et son délai.',
        en: 'Set up zones in Zuri from Colombo’s postal numbers (centre, south to Dehiwala, suburbs like Nugegoda), then Kandy, Galle and the rest of the island, each with its own fee and delay.',
      },
      {
        fr: 'Renomme les libellés du formulaire en cinghalais ou en tamoul si ta clientèle le préfère, et ajoute un champ « Repère » : ton coursier trouve le client du premier coup.',
        en: 'Rename your form labels in Sinhala or Tamil if your customers prefer it, and add a “Landmark” field: your courier finds the customer first time.',
      },
      {
        fr: 'Confirme chaque commande avant l’envoi : tes closers appellent ou écrivent sur WhatsApp, puis passent la commande en confirmée ou injoignable dans Zuri. C’est ce qui limite les refus à la porte.',
        en: 'Confirm every order before shipping: your closers call or message on WhatsApp, then mark the order confirmed or unreachable in Zuri. That is what limits refusals at the door.',
      },
      {
        fr: 'Les avis comptent beaucoup : active la popup de ventes récentes et montre des photos de clients sur ta page produit.',
        en: 'Reviews matter a lot: turn on the recent sales popup and show customer photos on your product page.',
      },
      {
        fr: 'Fais tes pubs sur Facebook, Instagram et TikTok avec le pixel Facebook, l’API Conversions et le pixel TikTok de Zuri, et prépare des packs et des codes promo pour le Nouvel An d’avril.',
        en: 'Run your ads on Facebook, Instagram and TikTok with Zuri’s Facebook pixel, Conversions API and TikTok pixel, and prepare bundles and promo codes for the April New Year.',
      },
      {
        fr: 'Exporte tes commandes en CSV pour rapprocher les reversements de ton coursier avec les colis livrés et repérer les zones qui refusent trop.',
        en: 'Export your orders to CSV to match your courier’s settlements with delivered parcels and spot the zones that refuse too often.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et tenues de fête, souvent demandés avant le Nouvel An d’avril.', en: 'Clothing and festive outfits, often requested before the April New Year.' },
      { fr: 'Produits de beauté et soins de la peau, à montrer en vidéo courte.', en: 'Beauty and skin care products, shown in short videos.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Articles pour la maison et la cuisine.', en: 'Home and kitchen items.' },
      { fr: 'Produits pour bébés et enfants.', en: 'Baby and kids products.' },
      { fr: 'Coffrets cadeaux pour les fêtes de fin d’année.', en: 'Gift boxes for the end of year holidays.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Sri Lanka ?', en: 'Can I collect online with Zuri in Sri Lanka?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri au Sri Lanka. Tu encaisses en paiement à la livraison, toi-même ou par ton coursier qui te reverse l’argent. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Sri Lanka yet. You collect with cash on delivery, yourself or through your courier, who pays you back. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En roupies srilankaises (LKR). Zuri gère cette devise : le client voit le montant exact à payer à la livraison.',
          en: 'In Sri Lankan rupees (LKR). Zuri supports this currency: customers see the exact amount to pay on delivery.',
        },
      },
      {
        q: { fr: 'Comment limiter les colis refusés au Sri Lanka ?', en: 'How do I limit refused parcels in Sri Lanka?' },
        a: {
          fr: 'Confirme chaque commande par appel ou WhatsApp, demande un repère dans le formulaire, annonce un délai réaliste et préviens le client la veille de la livraison. Suis les statuts injoignable par zone dans Zuri.',
          en: 'Confirm every order by call or WhatsApp, ask for a landmark in the form, announce a realistic delay and warn the customer the day before delivery. Track unreachable statuses per zone in Zuri.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en cinghalais ou en tamoul ?', en: 'Can I write my store in Sinhala or Tamil?' },
        a: {
          fr: 'Oui. L’interface d’administration de Zuri est en français et en anglais, mais le contenu de ta boutique et les libellés du formulaire peuvent être écrits dans la langue de ton choix.',
          en: 'Yes. Zuri’s admin interface is in French and English, but your store content and form labels can be written in the language of your choice.',
        },
      },
    ],
    sources: [
      { label: 'Daily Mirror : les acheteurs en ligne srilankais restent fidèles au paiement à la livraison, rapport Digital Outlook 2025 (mai 2025)', url: 'https://www.dailymirror.lk/breaking-news/Sri-Lankan-online-shoppers-stick-to-cash-on-delivery-amid-digital-payment-hesitation/108-307888' },
      { label: 'Daily Mirror : Daraz Sri Lanka rejoint Dialog Pay pour les commandes payées à la livraison (juillet 2026)', url: 'https://www.dailymirror.lk/business-news/Daraz-Sri-Lanka-joins-Dialog-Pay-merchant-ecosystem/273-345742' },
      { label: 'Domex : livraison e-commerce avec encaissement et reversement tous les 15 jours (novembre 2026)', url: 'https://domex.lk/services.php' },
    ],
  },
  {
    slug: 'cambodge',
    iso: 'KH',
    name: { fr: 'Cambodge', en: 'Cambodia' },
    inName: 'au Cambodge',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'USD', label: { fr: 'dollar américain', en: 'US dollar' } },
    cities: ['Phnom Penh', 'Siem Reap', 'Battambang', 'Sihanoukville'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Cambodge avec paiement à la livraison | Zuri',
      en: 'Sell online in Cambodia with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Cambodge : boutique gratuite, prix en dollars ou en riels, paiement à la livraison, confirmation des commandes, zones à Phnom Penh.',
      en: 'Sell online in Cambodia: free store, prices in dollars or riels, cash on delivery, order confirmation, delivery zones in Phnom Penh.',
    },
    h1: {
      fr: 'Vendre en ligne au Cambodge, de Phnom Penh à Siem Reap',
      en: 'Sell online in Cambodia, from Phnom Penh to Siem Reap',
    },
    intro: {
      fr: 'Au Cambodge, on vend surtout sur Facebook, TikTok et Telegram, et beaucoup de clients paient encore à la réception. Avec Zuri, tu donnes à tes pubs une vraie page de commande en dollars, tu reçois les commandes en paiement à la livraison, et ton équipe les confirme par appel ou message avant l’envoi.',
      en: 'In Cambodia, selling happens mostly on Facebook, TikTok and Telegram, and many customers still pay on receipt. With Zuri you give your ads a real order page in dollars, take cash on delivery orders, and let your team confirm them by call or message before shipping.',
    },
    market: [
      {
        fr: 'Le commerce en ligne cambodgien est avant tout social. Une dépêche Xinhua reprise par The Star en février 2025 explique que beaucoup d’entreprises vendent sur Facebook, TikTok et Telegram, et que le paiement mobile et le commerce social dépassent 50 % de pénétration. La commande se conclut souvent en message privé.',
        en: 'Cambodian e-commerce is above all social. A Xinhua report carried by The Star in February 2025 explains that many businesses sell on Facebook, TikTok and Telegram, and that mobile payments and social commerce exceed 50% penetration. Orders are often closed in private messages.',
      },
      {
        fr: 'Le paiement à la livraison reste important. Selon le rapport Ecommerce 2022 de Profitence, cité par DHL, le paiement en espèces représente un peu plus de 40 % des achats en ligne, le reste se faisant par paiement mobile. Les applications bancaires comme ABA et les QR codes KHQR sont très répandues : la Banque nationale du Cambodge comptait environ 30 millions de comptes de portefeuille électronique en 2024, selon la même dépêche Xinhua.',
        en: 'Cash on delivery remains important. According to Profitence’s Ecommerce 2022 report, quoted by DHL, cash accounts for slightly over 40% of online purchases, the rest being paid by mobile payment. Banking apps such as ABA and KHQR codes are widespread: the National Bank of Cambodia counted about 30 million e-wallet accounts in 2024, according to the same Xinhua report.',
      },
      {
        fr: 'Le dollar domine les prix. L’AMRO estimait en septembre 2026 que le dollar représentait 83,4 % de la masse monétaire fin 2025. Dans le commerce, les prix s’affichent le plus souvent en dollars, et le riel sert pour les petites sommes et la monnaie. La Banque nationale mène une politique de dédollarisation : tu peux aussi afficher tes prix en riels.',
        en: 'The dollar dominates prices. AMRO estimated in September 2026 that the dollar made up 83.4% of broad money at the end of 2025. In shops, prices are usually shown in dollars, and the riel is used for small amounts and change. The National Bank runs a de-dollarisation policy: you can also show your prices in riels.',
      },
      {
        fr: 'Pour la livraison, de grands réseaux comme Vireak Buntham Express, qui revendique plus de 1 300 agences au Cambodge, au Laos, au Vietnam et en Chine, acheminent les colis entre les provinces, et de nombreux livreurs locaux couvrent Phnom Penh. Vérifie toujours avec ton livreur s’il encaisse à la livraison et quand il te reverse l’argent.',
        en: 'For delivery, large networks such as Vireak Buntham Express, which claims more than 1,300 agencies across Cambodia, Laos, Vietnam and China, move parcels between provinces, and many local couriers cover Phnom Penh. Always check with your courier whether they collect cash on delivery and when they pay you back.',
      },
      {
        fr: 'Les temps forts sont le Nouvel An khmer en avril, Pchum Ben en septembre ou octobre et la fête des Eaux en novembre. Écris ta boutique en khmer pour la clientèle locale, avec l’anglais en appui pour les expatriés.',
        en: 'Key moments are Khmer New Year in April, Pchum Ben in September or October and the Water Festival in November. Write your store in Khmer for local customers, with English as support for expats.',
      },
    ],
    tips: [
      {
        fr: 'Avec Zuri, au Cambodge, tu encaisses en paiement à la livraison : toi ou ton livreur encaissez à la porte, et il te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri au Cambodge. Tes prix s’affichent en dollars américains, ou en riels si tu préfères.',
        en: 'With Zuri in Cambodia, you collect with cash on delivery: you or your courier collect at the door, and the courier pays you back. Online payment is not offered by Zuri in Cambodia yet. Your prices are shown in US dollars, or in riels if you prefer.',
      },
      {
        fr: 'Zuri n’a pas de bouton Telegram : son bouton de contact est un bouton WhatsApp. Si tes clients préfèrent Telegram, garde ton lien Telegram dans ta page Facebook, et laisse tes closers les recontacter sur l’application de leur choix à partir du numéro laissé dans le formulaire.',
        en: 'Zuri has no Telegram button: its contact button is a WhatsApp button. If your customers prefer Telegram, keep your Telegram link on your Facebook page, and let your closers reach them on the app of their choice using the number left in the form.',
      },
      {
        fr: 'Remplace les longues discussions en message privé par un lien vers ta page Zuri : le client choisit sa taille ou sa couleur et commande en 30 secondes, et tu ne perds plus de commande dans tes conversations.',
        en: 'Replace long private message threads with a link to your Zuri page: customers pick their size or colour and order in 30 seconds, and you no longer lose orders in your chats.',
      },
      {
        fr: 'Renomme les libellés du formulaire en khmer et ajoute un champ « Repère » ou « Lien de localisation » : à Phnom Penh, les numéros de rue ne suffisent pas toujours au livreur.',
        en: 'Rename your form labels in Khmer and add a “Landmark” or “Location link” field: in Phnom Penh, street numbers are not always enough for the courier.',
      },
      {
        fr: 'Crée tes zones dans Zuri : Phnom Penh centre, Phnom Penh périphérie, puis les provinces avec un délai plus long, et la livraison offerte au-dessus d’un montant.',
        en: 'Set up zones in Zuri: central Phnom Penh, outer Phnom Penh, then the provinces with a longer delay, plus free delivery above an amount.',
      },
      {
        fr: 'Fais tes pubs sur Facebook et TikTok avec le pixel Facebook, l’API Conversions et le pixel TikTok installés dans Zuri, pour optimiser sur les vraies commandes et pas seulement sur les messages.',
        en: 'Run your ads on Facebook and TikTok with the Facebook pixel, Conversions API and TikTok pixel set up in Zuri, to optimize for real orders rather than just messages.',
      },
      {
        fr: 'Prépare le Nouvel An khmer avec des packs de 2 ou 3 pièces, un compte à rebours et des codes promo appliqués automatiquement.',
        en: 'Prepare Khmer New Year with 2 or 3 piece bundles, a countdown timer and promo codes applied automatically.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et chaussures, souvent demandés avant le Nouvel An khmer.', en: 'Clothing and shoes, often requested before Khmer New Year.' },
      { fr: 'Cosmétiques et soins de la peau, avec des démonstrations en vidéo courte.', en: 'Cosmetics and skin care, with short video demos.' },
      { fr: 'Accessoires de téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Articles pour la maison et la cuisine.', en: 'Home and kitchen items.' },
      { fr: 'Produits alimentaires emballés et spécialités locales.', en: 'Packaged food and local specialities.' },
      { fr: 'Produits pour bébés et enfants.', en: 'Baby and kids products.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Cambodge ?', en: 'Can I collect online with Zuri in Cambodia?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri au Cambodge. Tu encaisses en paiement à la livraison, toi-même ou par ton livreur. ABA et KHQR sont très utilisés, mais Zuri ne les encaisse pas : si un client te paie par virement ou QR code, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Cambodia yet. You collect with cash on delivery, yourself or through your courier. ABA and KHQR are widely used, but Zuri does not process them: if a customer pays you by transfer or QR code, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars américains (USD), la devise la plus utilisée dans le commerce au Cambodge. Zuri gère aussi le riel (KHR) si tu préfères afficher tes prix en monnaie locale.',
          en: 'In US dollars (USD), the most used currency in Cambodian commerce. Zuri also supports the riel (KHR) if you prefer to show your prices in local currency.',
        },
      },
      {
        q: { fr: 'Mes clients écrivent sur Telegram : Zuri peut-il s’y connecter ?', en: 'My customers message on Telegram: can Zuri connect to it?' },
        a: {
          fr: 'Non, Zuri n’a pas d’intégration Telegram : le bouton de la boutique est un bouton WhatsApp. Tu peux continuer à répondre sur Telegram, mais envoie le lien de ta page Zuri pour que la commande soit enregistrée avec l’adresse et le numéro du client.',
          en: 'No, Zuri has no Telegram integration: the store button is a WhatsApp button. You can keep answering on Telegram, but send your Zuri page link so the order is recorded with the customer’s address and number.',
        },
      },
      {
        q: { fr: 'Peut-on livrer dans les provinces ?', en: 'Can I deliver to the provinces?' },
        a: {
          fr: 'Oui, en passant par un réseau de transport de colis. Crée une zone par grande région avec un délai réaliste, et vérifie si ton transporteur encaisse à la livraison ou si le client récupère le colis en agence.',
          en: 'Yes, through a parcel transport network. Create one zone per large region with a realistic delay, and check whether your carrier collects cash on delivery or the customer picks up the parcel at an agency.',
        },
      },
    ],
    sources: [
      { label: 'The Star (dépêche Xinhua) : l’essor de l’économie des plateformes au Cambodge (février 2025)', url: 'https://www.thestar.com.my/aseanplus/aseanplus-news/2025/02/22/booming-platform-economy-offers-convenience-to-consumers-in-cambodia' },
      { label: 'DHL : l’écosystème du e-commerce au Cambodge, chiffres du rapport Profitence Ecommerce 2022', url: 'https://www.dhl.com/discover/en-kh/e-commerce-advice/e-commerce-best-practice/e-commerce-in-cambodia' },
      { label: 'Vietstock (Khmer Times) : l’AMRO et la part du dollar dans la masse monétaire cambodgienne (septembre 2026)', url: 'https://en.vietstock.vn/2026/09/amro-warns-over-cambodias-834-dollarised-broad-money-52000-642458.htm' },
      { label: 'Cambodge Mag : Vireak Buntham Express et son réseau d’agences', url: 'https://www.cambodgemag.com/en/post/vireak-buntham-express-partners-with-asendia-a-subsidiary-of-la-poste-to-support-the-growth-of-cam' },
    ],
  },
  {
    slug: 'laos',
    iso: 'LA',
    name: { fr: 'Laos', en: 'Laos' },
    inName: 'au Laos',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'LAK', label: { fr: 'kip laotien', en: 'Lao kip' } },
    cities: ['Vientiane', 'Luang Prabang', 'Savannakhet', 'Paksé'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Laos : boutique rapide et commandes | Zuri',
      en: 'Sell online in Laos: fast store and easy orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Laos : boutique gratuite, prix en kips, commandes depuis Facebook, paiement à la livraison possible, confirmation et zones à Vientiane.',
      en: 'Sell online in Laos: free store, prices in kip, orders from Facebook, cash on delivery possible, order confirmation and delivery zones in Vientiane.',
    },
    h1: {
      fr: 'Vendre en ligne au Laos, à Vientiane et au-delà',
      en: 'Sell online in Laos, in Vientiane and beyond',
    },
    intro: {
      fr: 'Au Laos, la vente en ligne se fait surtout sur Facebook, et le marché reste petit et très local. Avec Zuri, tu donnes à tes publications une page de commande claire en kips, le client commande en 30 secondes, et tu confirmes avant de livrer, contre paiement à la réception ou selon l’arrangement que tu proposes.',
      en: 'In Laos, online selling happens mostly on Facebook, and the market is still small and very local. With Zuri you give your posts a clear order page in kip, customers order in 30 seconds, and you confirm before delivering, with payment on receipt or under the arrangement you offer.',
    },
    market: [
      {
        fr: 'Facebook est le cœur de la vente en ligne laotienne. Un article de mai 2024 relayé par Tourism Laos décrit des vendeuses qui écoulent vêtements et électroménager depuis leur compte Facebook personnel, parce que c’est la plateforme la plus utilisée, et cite aussi TikTok comme vitrine. Le marché reste modeste et beaucoup d’activités sont informelles.',
        en: 'Facebook is the heart of Lao online selling. A May 2024 article carried by Tourism Laos describes sellers moving clothes and home appliances from their personal Facebook accounts, because it is the most used platform, and also mentions TikTok as a shop window. The market is still modest and much of the activity is informal.',
      },
      {
        fr: 'Pour le paiement, deux habitudes coexistent : le virement sur le compte bancaire du vendeur et le paiement en espèces à la réception. Le guide commercial du gouvernement américain sur le Laos décrit des vendeurs sur Facebook, WeChat et WhatsApp qui s’appuient sur le virement ou le paiement à la livraison. Le virement se fait de plus en plus par QR code : selon The Fintech Times (mai 2026), le paiement par QR progresse vite avec le standard Lao QR et des applis bancaires comme BCEL One. Dès 2014, le Vientiane Times décrivait des acheteurs qui attendent chez eux, l’argent prêt, en vérifiant le produit avant de payer.',
        en: 'For payment, two habits coexist: a transfer to the seller’s bank account and cash payment on receipt. The US government commercial guide on Laos describes sellers on Facebook, WeChat and WhatsApp relying on bank transfers or cash on delivery. Transfers are more and more often made by QR code: according to The Fintech Times (May 2026), QR payments are growing fast with the Lao QR standard and banking apps such as BCEL One. As early as 2014, the Vientiane Times described buyers waiting at home with the cash ready, checking the product before paying.',
      },
      {
        fr: 'La confiance est le point sensible : le même article du Vientiane Times conseillait de bien vérifier la qualité du produit avant de payer et de se méfier des arnaques. Une page de commande claire, des photos réelles et la possibilité de payer à la réception rassurent.',
        en: 'Trust is the sensitive point: the same Vientiane Times article advised checking product quality carefully before paying and watching out for scams. A clear order page, real photos and the option to pay on receipt reassure customers.',
      },
      {
        fr: 'Depuis le 1er février 2026, le ministère de l’Industrie et du Commerce demande aux personnes et entreprises qui vendent en ligne, y compris sur Facebook et TikTok, de s’enregistrer, en personne ou via le système en ligne E-Trust. Renseigne-toi avant de lancer ta boutique.',
        en: 'Since 1 February 2026, the Ministry of Industry and Commerce requires individuals and companies selling online, including on Facebook and TikTok, to register, in person or through the online E-Trust system. Check the rules before launching your store.',
      },
      {
        fr: 'Le Nouvel An lao (Pi Mai) en avril et la fête du That Luang en novembre sont des moments forts pour les tenues et les cadeaux. Écris ta boutique en lao : le kip n’utilise pas de centimes, affiche des prix ronds.',
        en: 'Lao New Year (Pi Mai) in April and the That Luang festival in November are strong moments for outfits and gifts. Write your store in Lao: the kip has no cents, so show round prices.',
      },
    ],
    tips: [
      {
        fr: 'Avec Zuri, au Laos, tu peux encaisser en paiement à la livraison si tu livres toi-même ou si ton livreur encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri au Laos. Tes prix s’affichent en kips.',
        en: 'With Zuri in Laos, you can collect cash on delivery if you deliver yourself or your courier collects and pays you back. Online payment is not offered by Zuri in Laos yet. Your prices are shown in kip.',
      },
      {
        fr: 'Mets le lien de ta page Zuri dans chaque publication Facebook : le client commande sans attendre ta réponse en message, et tu retrouves toutes tes commandes au même endroit.',
        en: 'Put your Zuri page link in every Facebook post: customers order without waiting for your reply in messages, and you find all your orders in one place.',
      },
      {
        fr: 'Renomme les libellés du formulaire en lao et ajoute un champ « Village (ban) » et « Repère » : à Vientiane, on se repère par village et par lieu connu.',
        en: 'Rename your form labels in Lao and add “Village (ban)” and “Landmark” fields: in Vientiane, people find their way by village and well known places.',
      },
      {
        fr: 'Confirme chaque commande par appel ou WhatsApp avant de livrer, et passe-la en confirmée ou injoignable dans Zuri. Sur un petit marché, chaque course inutile coûte cher.',
        en: 'Confirm every order by call or WhatsApp before delivering, and mark it confirmed or unreachable in Zuri. In a small market, every wasted trip is costly.',
      },
      {
        fr: 'Crée une zone pour Vientiane avec ton prix de livraison, et une zone « Provinces » avec un délai plus long si tu expédies par une société de transport de colis.',
        en: 'Create a zone for Vientiane with your delivery fee, and a “Provinces” zone with a longer delay if you ship through a parcel transport company.',
      },
      {
        fr: 'Rassure avec la preuve sociale : popup de ventes récentes, avis clients, et photos réelles de tes produits.',
        en: 'Reassure with social proof: recent sales popup, customer reviews and real photos of your products.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et tenues de fête, souvent demandés avant Pi Mai.', en: 'Clothing and festive outfits, often requested before Pi Mai.' },
      { fr: 'Petit électroménager et articles pour la maison.', en: 'Small home appliances and household items.' },
      { fr: 'Cosmétiques et soins de la peau.', en: 'Cosmetics and skin care.' },
      { fr: 'Accessoires de téléphone.', en: 'Phone accessories.' },
      { fr: 'Produits alimentaires emballés et spécialités locales.', en: 'Packaged food and local specialities.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Laos ?', en: 'Can I collect online with Zuri in Laos?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri au Laos. Tu peux encaisser à la livraison, toi-même ou par ton livreur. Si tu demandes un virement ou un acompte, c’est sur ton propre compte bancaire, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Laos yet. You can collect on delivery, yourself or through your courier. If you ask for a transfer or a deposit, it goes to your own bank account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En kips laotiens (LAK). Zuri gère cette devise, sans centimes : le client voit le montant exact à payer.',
          en: 'In Lao kip (LAK). Zuri supports this currency, without cents: customers see the exact amount to pay.',
        },
      },
      {
        q: { fr: 'Faut-il s’enregistrer pour vendre en ligne au Laos ?', en: 'Do I need to register to sell online in Laos?' },
        a: {
          fr: 'Depuis février 2026, les autorités demandent aux vendeurs en ligne, y compris sur Facebook et TikTok, de s’enregistrer auprès du ministère de l’Industrie et du Commerce. Vérifie ta situation auprès du ministère avant de lancer ta boutique.',
          en: 'Since February 2026, the authorities require online sellers, including on Facebook and TikTok, to register with the Ministry of Industry and Commerce. Check your situation with the ministry before launching your store.',
        },
      },
      {
        q: { fr: 'Zuri remplace-t-il ma page Facebook ?', en: 'Does Zuri replace my Facebook page?' },
        a: {
          fr: 'Non, il la complète. Tu continues à publier sur Facebook, et tu ajoutes le lien de ta page Zuri pour que la commande soit prise proprement, avec le nom, le numéro et l’adresse du client.',
          en: 'No, it complements it. You keep posting on Facebook, and you add your Zuri page link so orders are taken properly, with the customer’s name, number and address.',
        },
      },
    ],
    sources: [
      { label: 'Tourism Laos : le Laos adopte l’achat en ligne via les réseaux sociaux (mai 2024)', url: 'https://www.tourismlaos.org/2024/05/14/laos-embraces-online-shopping-via-social-media-cross-border-innovation' },
      { label: 'The Star : obligation d’enregistrement des vendeurs en ligne au Laos à partir de février 2026 (janvier 2026)', url: 'https://www.thestar.com.my/aseanplus/aseanplus-news/2026/01/03/laos-to-require-online-businesses-to-register-under-new-e-commerce-rules-starting-february' },
      { label: 'Vietstock (Vientiane Times) : la vente en ligne se développe à Vientiane (février 2014)', url: 'https://en.vietstock.vn/2014/02/online-sales-flourish-in-vientiane-71-167582.htm' },
      { label: 'International Trade Administration (États-Unis) : guide commercial Laos, e-commerce', url: 'https://www.trade.gov/country-commercial-guides/laos-ecommerce' },
      { label: 'Tilleke & Gibbins : le Laos lance l’enregistrement électronique E-Trust des vendeurs en ligne (avis du 17 décembre 2025, en vigueur le 1er février 2026)', url: 'https://www.tilleke.com/insights/laos-launches-electronic-registration-system-for-e-commerce-businesses/' },
      { label: 'The Fintech Times : l’écosystème fintech du Laos en 2026, paiement par QR et BCEL One (mai 2026)', url: 'https://thefintechtimes.com/the-fintech-ecosystem-of-laos-in-2026/' },
    ],
  },
  {
    slug: 'mongolie',
    iso: 'MN',
    name: { fr: 'Mongolie', en: 'Mongolia' },
    inName: 'en Mongolie',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'MNT', label: { fr: 'tugrik mongol', en: 'Mongolian tugrik' } },
    cities: ['Oulan-Bator', 'Erdenet', 'Darkhan'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Mongolie : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Mongolia: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Mongolie : boutique gratuite, prix en tugriks, commandes rapides, confirmation par message et zones de livraison à Oulan-Bator.',
      en: 'Sell online in Mongolia: free store, prices in tugrik, quick orders, confirmation by message and delivery zones in Ulaanbaatar.',
    },
    h1: {
      fr: 'Vendre en ligne en Mongolie, depuis Oulan-Bator',
      en: 'Sell online in Mongolia, from Ulaanbaatar',
    },
    intro: {
      fr: 'En Mongolie, la plupart des acheteurs en ligne paient par QR code ou application bancaire, et le paiement à la livraison reste minoritaire. Zuri a du sens si tu livres toi-même à Oulan-Bator, si tu vends depuis Facebook ou Instagram et confirmes chaque commande par message, ou si tes clients préfèrent payer à la réception.',
      en: 'In Mongolia, most online shoppers pay by QR code or banking app, and cash on delivery is a minority. Zuri makes sense if you deliver yourself in Ulaanbaatar, sell from Facebook or Instagram and confirm each order by message, or if your customers prefer to pay on receipt.',
    },
    market: [
      {
        fr: 'Le paiement en ligne domine. Dans l’enquête Global Findex 2025 de la Banque mondiale (données Mongolie 2024), parmi les 536 répondants concernés par la question, environ 87 % déclarent payer en ligne leurs achats, environ 9 % en espèces à la livraison et environ 4 % les deux. Le paiement à la livraison existe donc, mais il est minoritaire.',
        en: 'Online payment dominates. In the World Bank Global Findex 2025 survey (Mongolia data, 2024), among the 536 respondents asked the question, about 87% say they pay online for their purchases, about 9% pay cash on delivery and about 4% do both. Cash on delivery exists, but it is a minority.',
      },
      {
        fr: 'QPay est au centre des paiements : Wise le décrit comme un système de QR code interopérable qui permet de payer depuis n’importe quelle application bancaire mongole. Les cartes sont largement acceptées à Oulan-Bator, et les espèces restent utilisées, même si le QR progresse. Zuri n’encaisse ni QPay ni la carte en Mongolie.',
        en: 'QPay is at the centre of payments: Wise describes it as an interoperable QR code system that lets people pay from any Mongolian banking app. Cards are widely accepted in Ulaanbaatar, and cash is still used, even as QR grows. Zuri processes neither QPay nor cards in Mongolia.',
      },
      {
        fr: 'L’achat en ligne a progressé vite : selon la CNUCED, citant la Banque mondiale, la part des Mongols de 15 ans et plus qui achètent en ligne est passée de 7 % à 42 % entre 2017 et 2021. La CNUCED souligne aussi les limites : routes souvent non goudronnées, absence de système d’adresses unifié, climat rude et territoire immense et peu peuplé.',
        en: 'Online shopping grew fast: according to UNCTAD, quoting the World Bank, the share of Mongolians aged 15 and over who shop online rose from 7% to 42% between 2017 and 2021. UNCTAD also points to the limits: often unpaved roads, no unified address system, harsh weather and a vast, sparsely populated territory.',
      },
      {
        fr: 'L’adresse est le vrai défi de la livraison. Pour y répondre, Mongol Post s’est associé à what3words afin que chaque lieu du pays ait une adresse en trois mots, et des marchands en ligne l’ont ajoutée à leur formulaire de commande. À Oulan-Bator, beaucoup de vendeurs livrent eux-mêmes ou avec un livreur de confiance.',
        en: 'Addresses are the real delivery challenge. To address this, Mongol Post partnered with what3words so every place in the country has a three word address, and online merchants added it to their checkout. In Ulaanbaatar, many sellers deliver themselves or with a trusted courier.',
      },
      {
        fr: 'Les temps forts sont Tsagaan Sar, le Nouvel An lunaire, en hiver, et le Naadam en juillet. Écris ta boutique en mongol, en cyrillique, pour ta clientèle locale.',
        en: 'Key moments are Tsagaan Sar, the Lunar New Year, in winter, and Naadam in July. Write your store in Mongolian, in Cyrillic, for local customers.',
      },
    ],
    tips: [
      {
        fr: 'Le paiement en ligne n’est pas encore proposé par Zuri en Mongolie, et la plupart des clients y paient par QR code. Zuri convient si tu livres toi-même ou avec un livreur qui encaisse à la réception, ou si tu remets les commandes en main propre. Tes prix s’affichent en tugriks.',
        en: 'Online payment is not offered by Zuri in Mongolia yet, and most customers there pay by QR code. Zuri fits if you deliver yourself or with a courier who collects on receipt, or if you hand orders over in person. Your prices are shown in tugrik.',
      },
      {
        fr: 'Dis clairement sur ta page que le paiement se fait à la réception : un client qui attend le QR code en ligne doit le savoir avant de commander.',
        en: 'State clearly on your page that payment happens on receipt: a customer expecting to pay by QR code online should know before ordering.',
      },
      {
        fr: 'Renomme les libellés du formulaire en mongol et ajoute un champ « Repère » ou « Adresse what3words » : sans système d’adresses unifié, ces précisions évitent les courses perdues.',
        en: 'Rename your form labels in Mongolian and add a “Landmark” or “what3words address” field: without a unified address system, these details avoid wasted trips.',
      },
      {
        fr: 'Crée tes zones dans Zuri par district d’Oulan-Bator (centre, puis districts plus éloignés), et une zone à part pour Erdenet ou Darkhan si tu y expédies, avec un délai réaliste.',
        en: 'Set up zones in Zuri by Ulaanbaatar district (centre, then outer districts), and a separate zone for Erdenet or Darkhan if you ship there, with a realistic delay.',
      },
      {
        fr: 'Confirme chaque commande par appel ou WhatsApp, puis passe-la en confirmée ou injoignable dans Zuri. En hiver, les trajets sont plus longs : regroupe tes livraisons.',
        en: 'Confirm every order by call or WhatsApp, then mark it confirmed or unreachable in Zuri. In winter, trips take longer: group your deliveries.',
      },
      {
        fr: 'Fais tes pubs sur Facebook et Instagram avec le pixel Facebook et l’API Conversions installés dans Zuri, et prépare des packs et des codes promo pour Tsagaan Sar.',
        en: 'Run your ads on Facebook and Instagram with the Facebook pixel and Conversions API set up in Zuri, and prepare bundles and promo codes for Tsagaan Sar.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements chauds, bottes et accessoires d’hiver.', en: 'Warm clothes, boots and winter accessories.' },
      { fr: 'Coffrets cadeaux pour Tsagaan Sar.', en: 'Gift boxes for Tsagaan Sar.' },
      { fr: 'Cosmétiques et soins de la peau adaptés au climat sec.', en: 'Cosmetics and skin care suited to the dry climate.' },
      { fr: 'Accessoires de téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Articles pour la maison et la cuisine.', en: 'Home and kitchen items.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Mongolie ?', en: 'Can I collect online with Zuri in Mongolia?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri en Mongolie. Le paiement à la livraison n’est possible que si tu livres toi-même ou passes par un livreur qui encaisse et te reverse l’argent, et il reste peu courant dans le pays. Si un client te paie par QPay ou virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Mongolia yet. Cash on delivery is only possible if you deliver yourself or use a courier who collects and pays you back, and it remains uncommon in the country. If a customer pays you by QPay or transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En tugriks mongols (MNT). Zuri gère cette devise : le client voit le montant exact à payer à la réception.',
          en: 'In Mongolian tugrik (MNT). Zuri supports this currency: customers see the exact amount to pay on receipt.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en Mongolie ?', en: 'Who is Zuri a good fit for in Mongolia?' },
        a: {
          fr: 'Pour le vendeur qui livre lui-même à Oulan-Bator, la petite marque qui vend sur Facebook ou Instagram et confirme chaque commande par message, et la remise en main propre ou le retrait chez toi. Si tes clients attendent de payer par QR code en ligne, sache que Zuri ne le propose pas encore en Mongolie.',
          en: 'For sellers who deliver themselves in Ulaanbaatar, small brands selling on Facebook or Instagram that confirm each order by message, and hand delivery or pickup at your place. If your customers expect to pay by QR code online, note that Zuri does not offer it in Mongolia yet.',
        },
      },
      {
        q: { fr: 'Comment éviter les livraisons perdues à Oulan-Bator ?', en: 'How do I avoid failed deliveries in Ulaanbaatar?' },
        a: {
          fr: 'Demande le district, le khoroo, l’immeuble, l’entrée et un repère, ou une adresse what3words, puis appelle le client avant de partir.',
          en: 'Ask for the district, khoroo, building, entrance and a landmark, or a what3words address, then call the customer before you set off.',
        },
      },
    ],
    sources: [
      { label: 'Banque mondiale : Global Findex 2025, Mongolie 2024, mode de paiement des achats en ligne', url: 'https://microdata.worldbank.org/catalog/7947/variable/F1/V95?name=fin27' },
      { label: 'CNUCED : la Mongolie mise sur le e-commerce pour diversifier son économie', url: 'https://unctad.org/news/mongolia-eyes-e-commerce-diversify-its-economy' },
      { label: 'Wise : moyens de paiement en Mongolie, QPay et cartes (2026)', url: 'https://wise.com/gb/hub/payment-methods/mongolia' },
      { label: 'what3words : Mongol Post et l’adressage en trois mots pour le e-commerce (décembre 2016)', url: 'https://what3words.com/news/logistics/mmarket/' },
    ],
  },
]

export const DELIVERY_W3_ASIE_AUTRES: Record<string, L10n> = {
  nepal: {
    fr: 'Au Népal, des sociétés comme Nepal Can Move livrent dans une grande partie du pays et encaissent à la livraison pour les vendeurs en ligne. Hors de la vallée de Katmandou et dans les zones de montagne, compte un délai plus long.',
    en: 'In Nepal, companies such as Nepal Can Move deliver across much of the country and collect cash on delivery for online sellers. Outside the Kathmandu Valley and in mountain areas, expect a longer delay.',
  },
  'sri-lanka': {
    fr: 'Au Sri Lanka, des coursiers privés comme Domex livrent avec encaissement à la livraison et reversent l’argent au vendeur, avec une livraison le jour même possible dans Colombo. Le nord et l’est de l’île demandent plus de délai.',
    en: 'In Sri Lanka, private couriers such as Domex deliver with cash collection and pay the seller back, with same day delivery possible within Colombo. The north and east of the island take longer.',
  },
  cambodge: {
    fr: 'Au Cambodge, des livreurs locaux couvrent Phnom Penh et des réseaux comme Vireak Buntham Express relient les provinces ; vérifie avec chacun s’il encaisse à la livraison et quand il te reverse l’argent.',
    en: 'In Cambodia, local couriers cover Phnom Penh and networks such as Vireak Buntham Express link the provinces; check with each one whether they collect cash on delivery and when they pay you back.',
  },
  laos: {
    fr: 'Au Laos, beaucoup de vendeurs livrent eux-mêmes à Vientiane et passent par des sociétés de transport de colis pour les provinces ; le paiement à la réception est possible quand le vendeur ou son livreur encaisse.',
    en: 'In Laos, many sellers deliver themselves in Vientiane and use parcel transport companies for the provinces; payment on receipt is possible when the seller or their courier collects.',
  },
  mongolie: {
    fr: 'En Mongolie, la livraison se concentre à Oulan-Bator, souvent assurée par le vendeur ou un livreur de confiance ; hors de la capitale, les distances, l’hiver et l’absence d’adresses unifiées allongent fortement les délais.',
    en: 'In Mongolia, delivery is concentrated in Ulaanbaatar, often handled by the seller or a trusted courier; outside the capital, distances, winter and the lack of unified addresses make delays much longer.',
  },
}

export const CITIES_W3_ASIE_AUTRES: CityData[] = [
  { slug: 'kathmandu', name: 'Katmandou', nameEn: 'Kathmandu', country: 'nepal', big: true, areas: ['Thamel', 'New Baneshwor', 'Koteshwor', 'Kalanki', 'Baluwatar', 'Maharajgunj', 'Chabahil', 'Boudha', 'Patan (Lalitpur)', 'Bhaktapur'], note: { fr: 'Capitale du Népal, Katmandou et sa vallée regroupent l’essentiel des marchands en ligne actifs du pays et une grande partie des acheteurs.', en: 'Nepal’s capital, Kathmandu and its valley are home to most of the country’s active online merchants and a large share of its shoppers.' }, tip: { fr: 'La vallée réunit trois villes : fais des zones séparées pour Katmandou, Lalitpur et Bhaktapur, et demande le tole et un repère proche, car les numéros de maison sont rarement utilisés.', en: 'The valley joins three cities: make separate zones for Kathmandu, Lalitpur and Bhaktapur, and ask for the tole and a nearby landmark, as house numbers are rarely used.' } },
  { slug: 'pokhara', name: 'Pokhara', country: 'nepal', areas: ['Lakeside', 'Mahendrapul', 'Chipledhunga', 'Prithvi Chowk', 'Bagar', 'Lamachaur', 'Srijana Chowk', 'Birauta'], note: { fr: 'Deuxième ville du Népal et porte des Annapurnas, Pokhara vit du tourisme et du commerce, avec une clientèle locale de plus en plus habituée à commander en ligne.', en: 'Nepal’s second city and gateway to the Annapurnas, Pokhara lives on tourism and trade, with local customers increasingly used to ordering online.' }, tip: { fr: 'Si ton stock est à Katmandou, annonce un délai honnête pour Pokhara ; si tu livres sur place, sépare Lakeside et le centre (Mahendrapul, Chipledhunga) des quartiers périphériques comme Lamachaur.', en: 'If your stock is in Kathmandu, give an honest delay for Pokhara; if you deliver locally, separate Lakeside and the centre (Mahendrapul, Chipledhunga) from outer areas like Lamachaur.' } },
  { slug: 'colombo', name: 'Colombo', country: 'sri-lanka', big: true, areas: ['Fort', 'Pettah', 'Kollupitiya', 'Bambalapitiya', 'Wellawatte', 'Cinnamon Gardens', 'Borella', 'Dehiwala', 'Nugegoda', 'Rajagiriya'], note: { fr: 'Capitale économique du Sri Lanka, Colombo concentre les grandes entreprises, les coursiers et une grande partie des acheteurs en ligne du pays.', en: 'Sri Lanka’s commercial capital, Colombo concentrates the big companies, couriers and a large share of the country’s online shoppers.' }, tip: { fr: 'Utilise les numéros postaux (Colombo 1 à 15) pour tes zones dans Zuri, et fais une zone à part pour les banlieues comme Dehiwala, Nugegoda et Rajagiriya.', en: 'Use the postal numbers (Colombo 1 to 15) for your zones in Zuri, and make a separate zone for suburbs such as Dehiwala, Nugegoda and Rajagiriya.' } },
  { slug: 'kandy', name: 'Kandy', country: 'sri-lanka', areas: ['Kandy centre', 'Peradeniya', 'Katugastota', 'Ampitiya', 'Kundasale', 'Tennekumbura', 'Gatambe', 'Mahaiyawa'], note: { fr: 'Grande ville des collines du centre et ancienne capitale royale, Kandy est un centre commercial et universitaire, avec le campus de Peradeniya.', en: 'The main city of the central hills and a former royal capital, Kandy is a commercial and university centre, with the Peradeniya campus.' }, tip: { fr: 'La ville est vallonnée et le centre souvent encombré : regroupe tes livraisons par axe (Peradeniya, Katugastota, Kundasale) et prévois un délai à part si tu expédies depuis Colombo.', en: 'The city is hilly and the centre often congested: group deliveries by road (Peradeniya, Katugastota, Kundasale) and set a separate delay if you ship from Colombo.' } },
  { slug: 'phnom-penh', name: 'Phnom Penh', country: 'cambodge', big: true, areas: ['Daun Penh', 'Chamkar Mon', 'Boeung Keng Kang', 'Toul Kork', '7 Makara', 'Sen Sok', 'Chroy Changvar', 'Meanchey', 'Russey Keo', 'Por Senchey'], note: { fr: 'Capitale du Cambodge, Phnom Penh concentre une grande partie des vendeurs en ligne, des livreurs et des acheteurs du pays.', en: 'Cambodia’s capital, Phnom Penh is home to a large share of the country’s online sellers, couriers and shoppers.' }, tip: { fr: 'Les numéros de rue ne suffisent pas toujours : demande le khan, le numéro de rue et un repère, ou un lien de localisation, et fais une zone à part pour Chroy Changvar, de l’autre côté du fleuve, et pour Por Senchey.', en: 'Street numbers are not always enough: ask for the khan, street number and a landmark, or a location link, and make a separate zone for Chroy Changvar, across the river, and for Por Senchey.' } },
  { slug: 'siem-reap', name: 'Siem Reap', country: 'cambodge', areas: ['Svay Dangkum', 'Sala Kamreuk', 'Wat Bo', 'Sla Kram', 'Kouk Chak', 'Chreav', 'Krabei Riel'], note: { fr: 'Porte d’entrée des temples d’Angkor, Siem Reap vit beaucoup du tourisme, avec une clientèle locale et des commerces qui vendent aussi sur Facebook et Telegram.', en: 'Gateway to the Angkor temples, Siem Reap lives largely on tourism, with local customers and shops that also sell on Facebook and Telegram.' }, tip: { fr: 'Si ton stock est à Phnom Penh, envoie tes colis par un réseau de transport et annonce un délai réaliste ; sur place, sépare le centre (Svay Dangkum, Wat Bo) des communes plus rurales comme Chreav.', en: 'If your stock is in Phnom Penh, send parcels through a transport network and announce a realistic delay; locally, separate the centre (Svay Dangkum, Wat Bo) from more rural communes such as Chreav.' } },
  { slug: 'vientiane', name: 'Vientiane', country: 'laos', big: true, areas: ['Chanthabouly', 'Sisattanak', 'Xaysettha', 'Sikhottabong', 'Hadxayfong', 'Xaythany', 'Naxaythong'], note: { fr: 'Capitale du Laos, Vientiane est le principal marché de la vente en ligne du pays, surtout via Facebook.', en: 'Laos’s capital, Vientiane is the country’s main online selling market, mostly through Facebook.' }, tip: { fr: 'Demande le district et le village (ban) avec un repère connu, et fais une zone centre (Chanthabouly, Sisattanak, Xaysettha) et une zone plus éloignée (Xaythany, Naxaythong, Hadxayfong).', en: 'Ask for the district and village (ban) with a known landmark, and make a central zone (Chanthabouly, Sisattanak, Xaysettha) and an outer zone (Xaythany, Naxaythong, Hadxayfong).' } },
  { slug: 'ulaanbaatar', name: 'Oulan-Bator', nameEn: 'Ulaanbaatar', country: 'mongolie', big: true, areas: ['Sükhbaatar', 'Chingeltei', 'Bayangol', 'Bayanzürkh', 'Khan-Uul', 'Songino Khairkhan', 'Zaisan', 'Nalaikh'], note: { fr: 'Capitale de la Mongolie, Oulan-Bator concentre une grande partie de la population, des commerces et des acheteurs en ligne du pays.', en: 'Mongolia’s capital, Ulaanbaatar concentrates a large share of the country’s population, businesses and online shoppers.' }, tip: { fr: 'Demande le district, le khoroo, l’immeuble et l’entrée, ou une adresse what3words ; les embouteillages et l’hiver rallongent les trajets, alors regroupe tes livraisons par district et fais une zone à part pour Nalaikh.', en: 'Ask for the district, khoroo, building and entrance, or a what3words address; traffic and winter lengthen trips, so group deliveries by district and make a separate zone for Nalaikh.' } },
]
