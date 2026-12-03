/**
 * Pages pays « vague 3 », Moyen-Orient : Turquie, Israël, Liban, Irak.
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée,
 * faits vérifiés (sources), formulations prudentes, ton neutre (on ne parle que de commerce).
 * Paiement : prix en devise locale (gérée par Zuri) ; paiement à la livraison possible quand le vendeur livre
 * lui-même ou passe par un livreur qui encaisse (rare en Turquie et en Israël, courant au Liban et en Irak) ;
 * paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_MOYEN_ORIENT: CountryPage[] = [
  {
    slug: 'turquie',
    iso: 'TR',
    name: { fr: 'Turquie', en: 'Turkey' },
    inName: 'en Turquie',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'TRY', label: { fr: 'livre turque', en: 'Turkish lira' } },
    cities: ['Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya', 'Adana'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Turquie : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Turkey: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Turquie : boutique gratuite en livres turques, commandes en 30 secondes, confirmation par WhatsApp, zones de livraison à Istanbul et Ankara.',
      en: 'Sell online in Turkey: free store in Turkish lira, 30 second orders, WhatsApp confirmation and delivery zones in Istanbul and Ankara.',
    },
    h1: {
      fr: 'Vendre en ligne en Turquie avec une boutique rapide',
      en: 'Sell online in Turkey with a fast store',
    },
    intro: {
      fr: 'En Turquie, la carte bancaire domine largement les achats en ligne et le paiement à la livraison (kapıda ödeme) n’y pèse plus beaucoup. Zuri a du sens si tu vends via Instagram, TikTok ou WhatsApp, si tu livres toi-même dans ta ville ou si tu confirmes chaque commande par message. Tes prix s’affichent en livres turques et le client commande en 30 secondes.',
      en: 'In Turkey, bank cards lead online shopping by far and cash on delivery (kapıda ödeme) no longer weighs much. Zuri makes sense if you sell through Instagram, TikTok or WhatsApp, deliver yourself in your city or confirm each order by message. Your prices show in Turkish lira and customers order in 30 seconds.',
    },
    market: [
      {
        fr: 'Selon le ministère turc du Commerce, le volume du e-commerce a atteint 4 567 milliards de livres en 2025, en hausse de 52,2 % sur un an, et environ deux tiers des paiements se font par carte. Le virement (havale, EFT) arrive ensuite, puis le paiement à la livraison, loin derrière. Le paiement en plusieurs fois par carte (taksit) est une habitude forte pour les achats plus chers.',
        en: 'According to Turkey’s Ministry of Trade, e-commerce volume reached 4,567 billion lira in 2025, up 52.2% in a year, and about two thirds of payments are made by card. Bank transfer (havale, EFT) comes next, then cash on delivery, far behind. Paying in instalments by card (taksit) is a strong habit for pricier purchases.',
      },
      {
        fr: 'Le paiement à la livraison existe toujours chez les transporteurs. Yurtiçi Kargo, premier transporteur des boutiques en ligne turques selon ECDB, propose un service d’encaissement à la livraison : le livreur encaisse en espèces ou par carte au terminal, et l’argent encaissé en espèces est reversé au vendeur sous trois jours ouvrés après contrôle. Il faut un contrat dédié et une intégration ou l’outil Self-Service. Aras, MNG Kargo (devenu DHL eCommerce) et PTT ont aussi des offres pour le e-commerce : compare leurs conditions d’encaissement avant de choisir.',
        en: 'Cash on delivery still exists with carriers. Yurtiçi Kargo, the leading carrier for Turkish online stores according to ECDB, offers a collect on delivery service: the courier collects cash or a card payment on a terminal, and cash collected is paid to the seller within three business days after checks. You need a dedicated contract and an integration or the Self-Service tool. Aras, MNG Kargo (now DHL eCommerce) and PTT also have e-commerce offers: compare their collection terms before choosing.',
      },
      {
        fr: 'Les places de marché comptent beaucoup : Trendyol arrive en tête des sites marchands turcs en 2025 selon ECDB, devant Hepsiburada. Les clients ont donc l’habitude de livraisons rapides et de prix comparés. Le ministère indique un délai moyen de livraison de 42,2 heures en 2025, avec 53 % des commandes livrées entre 24 et 48 heures, et seulement 17 % des envois du e-commerce restent dans la même ville.',
        en: 'Marketplaces matter a lot: Trendyol ranks first among Turkish online retailers in 2025 according to ECDB, ahead of Hepsiburada. Customers are used to fast delivery and compared prices. The ministry reports an average delivery time of 42.2 hours in 2025, with 53% of orders delivered within 24 to 48 hours, and only 17% of e-commerce shipments stay within the same city.',
      },
      {
        fr: 'Instagram, TikTok et WhatsApp servent beaucoup à découvrir des produits et à poser des questions avant d’acheter, surtout chez les petites marques. Ta boutique doit être en turc. Les temps forts : les promotions de novembre (Black Friday et 11.11), la fête de fin du Ramadan (Ramazan Bayramı), la fête du Sacrifice (Kurban Bayramı), la fête des mères en mai, la rentrée et le Nouvel An.',
        en: 'Instagram, TikTok and WhatsApp are widely used to discover products and ask questions before buying, especially with small brands. Your store should be in Turkish. Key periods: November sales (Black Friday and 11.11), the end of Ramadan holiday (Ramazan Bayramı), the Feast of Sacrifice (Kurban Bayramı), Mother’s Day in May, back to school and New Year.',
      },
    ],
    tips: [
      {
        fr: 'Sois honnête sur le paiement : avec Zuri en Turquie, tes prix s’affichent en livres turques et le client paie à la réception, à toi ou à un transporteur qui encaisse. Le paiement en ligne n’est pas encore proposé par Zuri en Turquie. Si ton client veut payer par carte en ligne, dis-le clairement.',
        en: 'Be honest about payment: with Zuri in Turkey, your prices show in Turkish lira and customers pay on receipt, to you or to a carrier that collects. Online payment is not offered by Zuri in Turkey yet. If your customer wants to pay by card online, say so clearly.',
      },
      {
        fr: 'Zuri marche bien pour la vente locale : crée une zone pour ton quartier ou ta ville, où tu livres toi-même ou proposes le retrait chez toi, et une zone « reste de la Turquie » avec un transporteur. Chaque zone a son prix et son délai, et tu peux offrir la livraison au-dessus d’un montant.',
        en: 'Zuri works well for local selling: create a zone for your district or city, where you deliver yourself or offer pickup, and a “rest of Turkey” zone with a carrier. Each zone has its own price and delay, and you can offer free delivery above a set amount.',
      },
      {
        fr: 'Écris ta boutique en turc : renomme les libellés du formulaire (« Ad Soyad », « Telefon », « Adres », « İlçe ») et le texte du bouton (« Sipariş Ver »). L’interface d’administration reste en français ou en anglais.',
        en: 'Write your store in Turkish: rename form labels (“Ad Soyad”, “Telefon”, “Adres”, “İlçe”) and the button text (“Sipariş Ver”). The admin interface stays in French or English.',
      },
      {
        fr: 'Confirme chaque commande par téléphone ou WhatsApp avant l’envoi. Tes closers voient les commandes dans Zuri et les passent en confirmée ou injoignable : avec un paiement à la réception, c’est ce qui limite les colis refusés.',
        en: 'Confirm each order by phone or WhatsApp before shipping. Your closers see orders in Zuri and mark them confirmed or unreachable: with payment on receipt, this is what limits refused parcels.',
      },
      {
        fr: 'Prépare novembre : packs de 2 ou 3 pièces, compte à rebours, code promo appliqué automatiquement dans le formulaire. Face aux prix des places de marché, une offre claire compte plus qu’une remise floue.',
        en: 'Get ready for November: 2 or 3 piece bundles, a countdown timer and a promo code applied automatically in the form. Next to marketplace prices, a clear offer matters more than a vague discount.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, puis relance les paniers abandonnés : tes pubs Instagram et TikTok apprennent à partir des vraies commandes.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, then recover abandoned carts: your Instagram and TikTok ads learn from real orders.',
      },
      {
        fr: 'Exporte tes commandes confirmées en CSV pour préparer tes envois chez ton transporteur, et branche ton propre domaine pour inspirer confiance.',
        en: 'Export your confirmed orders to CSV to prepare shipments with your carrier, and connect your own domain to build trust.',
      },
    ],
    productIdeas: [
      { fr: 'Mode et modest fashion (voiles, tuniques, abayas), souvent demandées sur Instagram.', en: 'Fashion and modest fashion (scarves, tunics, abayas), often requested on Instagram.' },
      { fr: 'Cosmétiques et soins de la peau, qui se montrent bien en vidéo.', en: 'Cosmetics and skin care, which show well on video.' },
      { fr: 'Linge de maison, serviettes et textiles, une spécialité locale.', en: 'Home textiles and towels, a local speciality.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Produits artisanaux et épicerie fine (café, loukoums, épices) pour la vente locale.', en: 'Crafts and fine food (coffee, Turkish delight, spices) for local selling.' },
      { fr: 'Idées cadeaux pour les fêtes du Ramadan et du Sacrifice et pour la fête des mères.', en: 'Gift ideas for the Ramadan and Sacrifice holidays and for Mother’s Day.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Turquie ?', en: 'Can I take online payments with Zuri in Turkey?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Turquie. Ton client paie à la réception : à toi si tu livres ou remets la commande en main propre, ou au transporteur qui encaisse et te reverse l’argent. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Turkey yet. Your customer pays on receipt: to you if you deliver or hand over the order, or to the carrier that collects and pays you back. If you ask for a deposit or a bank transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En livres turques (TRY). Zuri gère la livre turque et la propose quand tu crées ta boutique en choisissant la Turquie.',
          en: 'In Turkish lira (TRY). Zuri supports the Turkish lira and suggests it when you create your store and pick Turkey.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant en Turquie ?', en: 'Is cash on delivery common in Turkey?' },
        a: {
          fr: 'Il reste minoritaire : la carte et le virement dominent, selon le ministère du Commerce. Il garde un intérêt pour la vente sur les réseaux sociaux, pour un client qui découvre ta marque, ou quand tu livres toi-même. Des transporteurs comme Yurtiçi Kargo proposent l’encaissement à la livraison, sous contrat.',
          en: 'It is a minority: cards and bank transfers dominate, according to the Ministry of Trade. It still helps for social media selling, for a customer discovering your brand, or when you deliver yourself. Carriers such as Yurtiçi Kargo offer collect on delivery under contract.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en Turquie ?', en: 'Who is Zuri a good fit for in Turkey?' },
        a: {
          fr: 'Pour les petites marques qui vendent via Instagram, TikTok et WhatsApp, les vendeurs qui livrent dans leur ville et ceux qui confirment chaque commande par message. Si tes clients attendent surtout la carte en ligne et le taksit, Zuri ne le propose pas encore en Turquie.',
          en: 'Small brands selling through Instagram, TikTok and WhatsApp, sellers delivering in their own city and those confirming each order by message. If your customers mostly expect online card payment and taksit, Zuri does not offer it in Turkey yet.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en turc ?', en: 'Can I write my store in Turkish?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire peuvent être écrits en turc. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be written in Turkish. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Ministère turc du Commerce : le volume du e-commerce atteint 4 567 milliards de livres en 2025 (mai 2026)', url: 'https://ticaret.gov.tr/haberler/turkiyede-e-ticaret-hacmi-2025te-4-6-trilyon-liraya-ulasti' },
      { label: 'Antom : moyens de paiement en ligne en Turquie, part des cartes et taksit (données Worldpay 2025)', url: 'https://www.antom.com/markets/turkey' },
      { label: 'Yurtiçi Kargo : service d’encaissement à la livraison (espèces ou carte)', url: 'https://www.yurticikargo.com/en/products-services/exclusive-solutions/collect-on-delivery-service' },
      { label: 'ECDB : marché du e-commerce en Turquie, premiers sites marchands et transporteur principal (2025)', url: 'https://ecdb.com/resources/sample-data/market/tr/all' },
    ],
  },
  {
    slug: 'israel',
    iso: 'IL',
    name: { fr: 'Israël', en: 'Israel' },
    inName: 'en Israël',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'ILS', label: { fr: 'shekel', en: 'shekel' } },
    cities: ['Tel Aviv', 'Haïfa', 'Jérusalem', 'Rishon LeZion', 'Petah Tikva', 'Beer-Sheva'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Israël : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Israel: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Israël : boutique gratuite en shekels, commandes en 30 secondes, confirmation par WhatsApp, livraison locale à Tel Aviv et Haïfa.',
      en: 'Sell online in Israel: free store in shekels, 30 second orders, WhatsApp confirmation and local delivery in Tel Aviv and Haifa.',
    },
    h1: {
      fr: 'Vendre en ligne en Israël avec une boutique rapide',
      en: 'Sell online in Israel with a fast store',
    },
    intro: {
      fr: 'En Israël, on paie surtout par carte et avec des applis comme Bit, et le paiement à la livraison est rare. Zuri a du sens pour les vendeurs qui livrent eux-mêmes dans leur ville, vendent sur Instagram ou WhatsApp et confirment chaque commande par message, avec paiement à la remise ou retrait chez le vendeur. Tes prix s’affichent en shekels.',
      en: 'In Israel, people mostly pay by card and with apps such as Bit, and cash on delivery is rare. Zuri makes sense for sellers who deliver themselves in their city, sell on Instagram or WhatsApp and confirm each order by message, with payment on hand over or pickup at the seller’s. Your prices show in shekels.',
    },
    market: [
      {
        fr: 'La carte bancaire est le moyen de paiement habituel des achats en ligne, souvent avec la possibilité de payer en plusieurs fois. Les applis de paiement entre particuliers sont aussi très installées : d’après Globes (juillet 2024), Bit, l’appli de la banque Hapoalim, compte environ 3,5 millions de clients et PayBox, celle de la banque Discount, environ 1,4 million.',
        en: 'Bank cards are the usual way to pay for online purchases, often with the option to pay in instalments. Person to person payment apps are also well established: according to Globes (July 2024), Bit, Bank Hapoalim’s app, has about 3.5 million customers and PayBox, Discount Bank’s app, about 1.4 million.',
      },
      {
        fr: 'Le paiement à la livraison est peu courant dans le commerce en ligne. En 2024, le patron de l’appli de livraison Mashloha expliquait à Ynet qu’aucun supermarché en ligne du pays ne permettait de commander puis de payer en espèces, et qu’il venait seulement d’ouvrir cette option dans quelques villes du centre. Si tu encaisses à la remise, c’est donc surtout quand tu livres toi-même ou quand le client vient chercher sa commande.',
        en: 'Cash on delivery is uncommon in online commerce. In 2024, the head of the delivery app Mashloha told Ynet that no online supermarket in the country let customers order and then pay cash, and that he had only just opened this option in a few central cities. If you collect on hand over, it is mostly when you deliver yourself or when the customer picks up the order.',
      },
      {
        fr: 'Israel Post annonce plus de 1 400 points de retrait et de dépôt (PUDO), le plus grand réseau du pays, en plus de la livraison à domicile. Sa page dédiée aux entreprises ne mentionne pas d’encaissement à la livraison : vérifie ce point avec chaque société de livraison avant de promettre un paiement à la réception hors de ta zone. Pense aussi au Shabbat, du vendredi soir au samedi soir, pendant lequel beaucoup de services ne livrent pas.',
        en: 'Israel Post lists over 1,400 pickup and drop-off points (PUDO), the country’s largest network, on top of home delivery. Its business page does not mention cash on delivery: check this with each delivery company before promising payment on receipt outside your own area. Also plan around Shabbat, from Friday evening to Saturday evening, when many services do not deliver.',
      },
      {
        fr: 'Selon DataReportal (octobre 2025), Facebook et Instagram touchent chacun environ 5 millions de personnes en publicité, et TikTok environ 4,5 millions d’adultes. Tes clients peuvent écrire en hébreu, en arabe, en russe ou en anglais. Les temps forts : Rosh Hashana, Pessah, Hanoucca, le Black Friday et la rentrée.',
        en: 'According to DataReportal (October 2025), Facebook and Instagram each reach about 5 million people with ads, and TikTok about 4.5 million adults. Your customers may write in Hebrew, Arabic, Russian or English. Key periods: Rosh Hashanah, Passover, Hanukkah, Black Friday and back to school.',
      },
    ],
    tips: [
      {
        fr: 'Sois clair dès la page produit : avec Zuri en Israël, tes prix s’affichent en shekels et le client paie à la remise, en main propre ou au retrait. Le paiement en ligne n’est pas encore proposé par Zuri en Israël. Si ton client attend la carte en ligne, dis-le franchement.',
        en: 'Be clear right on the product page: with Zuri in Israel, your prices show in shekels and customers pay on hand over, in person or at pickup. Online payment is not offered by Zuri in Israel yet. If your customer expects online card payment, say so plainly.',
      },
      {
        fr: 'Crée une zone pour ta ville où tu livres toi-même, une zone « retrait chez moi » gratuite, et n’ouvre les autres régions que si tu as un livreur qui encaisse pour toi. Chaque zone a son prix et son délai.',
        en: 'Create a zone for your city where you deliver yourself, a free “pickup at my place” zone, and only open other regions if you have a courier who collects for you. Each zone has its own price and delay.',
      },
      {
        fr: 'Écris ton formulaire et ton bouton d’achat en hébreu ou en arabe selon ta clientèle : Zuri te laisse renommer chaque libellé. Ajoute un champ pour l’étage et le code de l’immeuble.',
        en: 'Write your form and buy button in Hebrew or Arabic depending on your customers: Zuri lets you rename every label. Add a field for the floor and the building code.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp et fixe le créneau de remise. Tes closers passent chaque commande en confirmée ou injoignable dans Zuri : tu ne te déplaces que pour des clients joignables.',
        en: 'Confirm each order on WhatsApp and set the hand over slot. Your closers mark each order confirmed or unreachable in Zuri: you only travel for reachable customers.',
      },
      {
        fr: 'Annonce tes jours de livraison en tenant compte du Shabbat et des fêtes, et utilise le compte à rebours de Zuri avant Rosh Hashana, Pessah ou Hanoucca.',
        en: 'Announce your delivery days around Shabbat and holidays, and use Zuri’s countdown timer before Rosh Hashanah, Passover or Hanukkah.',
      },
      {
        fr: 'Utilise le popup « code contre numéro WhatsApp » pour construire ta liste de clients, puis relance-les à chaque nouvelle collection.',
        en: 'Use the “code for a WhatsApp number” popup to build your customer list, then reach out at each new collection.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok pour que tes pubs Instagram et TikTok apprennent à partir des commandes réelles.',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels so your Instagram and TikTok ads learn from real orders.',
      },
    ],
    productIdeas: [
      { fr: 'Créations locales vendues sur Instagram : bijoux, céramique, bougies.', en: 'Local creations sold on Instagram: jewellery, ceramics, candles.' },
      { fr: 'Pâtisseries, plats faits maison et paniers cadeaux livrés dans ta ville.', en: 'Pastries, home made dishes and gift baskets delivered in your city.' },
      { fr: 'Cosmétiques et soins de la peau, souvent demandés en vidéo.', en: 'Cosmetics and skin care, often requested on video.' },
      { fr: 'Coffrets cadeaux pour Rosh Hashana, Pessah et Hanoucca.', en: 'Gift sets for Rosh Hashanah, Passover and Hanukkah.' },
      { fr: 'Plantes, fleurs et décoration livrées en main propre.', en: 'Plants, flowers and home decor delivered in person.' },
      { fr: 'Mode et accessoires de petites marques locales.', en: 'Fashion and accessories from small local brands.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Israël ?', en: 'Can I take online payments with Zuri in Israel?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Israël, ni par carte ni par Bit ou PayBox. Ton client paie à la remise : à toi si tu livres ou s’il vient chercher sa commande, ou à un livreur qui encaisse pour toi. Si tu demandes un virement ou un paiement Bit, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Israel yet, neither by card nor through Bit or PayBox. Your customer pays on hand over: to you if you deliver or if they pick up, or to a courier who collects for you. If you ask for a transfer or a Bit payment, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En shekels (ILS). Zuri gère le shekel et le propose quand tu crées ta boutique en choisissant Israël.',
          en: 'In shekels (ILS). Zuri supports the shekel and suggests it when you create your store and pick Israel.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il en Israël ?', en: 'Does cash on delivery exist in Israel?' },
        a: {
          fr: 'Il est rare : la carte et les applis comme Bit dominent. Il reste possible quand tu livres toi-même, quand le client paie au retrait chez toi, ou si un livreur accepte d’encaisser pour toi. Vérifie toujours ce point avec ta société de livraison.',
          en: 'It is rare: cards and apps such as Bit dominate. It is still possible when you deliver yourself, when customers pay at pickup at your place, or if a courier agrees to collect for you. Always check this with your delivery company.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en Israël ?', en: 'Who is Zuri a good fit for in Israel?' },
        a: {
          fr: 'Pour les vendeurs qui livrent dans leur ville, les créateurs qui vendent sur Instagram et WhatsApp et confirment chaque commande par message, et ceux qui proposent le retrait chez eux. Pour une boutique qui doit encaisser la carte en ligne dans tout le pays, Zuri n’est pas encore adapté.',
          en: 'Sellers who deliver in their own city, makers selling on Instagram and WhatsApp who confirm each order by message, and those offering pickup at their place. For a store that must take card payments online nationwide, Zuri is not a fit yet.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en hébreu ou en arabe ?', en: 'Can I write my store in Hebrew or Arabic?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire peuvent être écrits dans la langue de tes clients. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be written in your customers’ language. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Globes : Bit et PayBox, nombre de clients et frais (juillet 2024)', url: 'https://en.globes.co.il/en/article-payment-apps-bit-and-paybox-to-charge-fees-from-january-1001483104' },
      { label: 'Ynet : Mashloha ouvre le paiement en espèces, aucun supermarché en ligne ne le propose (2024)', url: 'https://www.ynet.co.il/economy/article/syh0t3mrc' },
      { label: 'Israel Post : livraison du dernier kilomètre et réseau de points de retrait', url: 'https://cloud.digital.israelpost.co.il/LastMile' },
      { label: 'International Trade Portal (Lloyds Bank) : réseaux sociaux en Israël, d’après DataReportal (octobre 2025)', url: 'https://www.lloydsbanktrade.com/en/market-potential/israel/ecommerce' },
    ],
  },
  {
    slug: 'liban',
    iso: 'LB',
    name: { fr: 'Liban', en: 'Lebanon' },
    inName: 'au Liban',
    region: 'moyen-orient',
    primaryLang: 'fr',
    currency: { code: 'USD', label: { fr: 'dollar américain', en: 'US dollar' } },
    cities: ['Beyrouth', 'Tripoli', 'Saïda', 'Jounieh', 'Zahlé', 'Tyr'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Liban : paiement à la livraison | Zuri',
      en: 'Sell online in Lebanon: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Liban : boutique gratuite en dollars, paiement à la livraison, commandes WhatsApp et Instagram, closers, zones à Beyrouth et dans les régions.',
      en: 'Sell online in Lebanon: free store in US dollars, cash on delivery, WhatsApp and Instagram orders, closers and delivery zones in Beirut and the regions.',
    },
    h1: {
      fr: 'Vendre en ligne au Liban avec le paiement à la livraison',
      en: 'Sell online in Lebanon with cash on delivery',
    },
    intro: {
      fr: 'Au Liban, une grande partie des achats en ligne se règle en espèces, à la livraison, et beaucoup de ventes partent d’Instagram ou de WhatsApp. Avec Zuri, tu crées une boutique légère, tes prix s’affichent en dollars américains, et ton client paie le livreur quand il reçoit sa commande.',
      en: 'In Lebanon, a large share of online purchases is paid in cash, on delivery, and many sales start on Instagram or WhatsApp. With Zuri, you build a light store, your prices show in US dollars, and your customer pays the courier when the order arrives.',
    },
    market: [
      {
        fr: 'Depuis la crise de 2019, l’économie libanaise fonctionne beaucoup en espèces et en dollars. La Banque mondiale estimait l’économie en espèces dollarisée à près de la moitié du PIB en 2022 (45,7 %), après une perte de confiance dans les banques et la monnaie nationale. La livre libanaise existe toujours, mais beaucoup de commerçants affichent leurs prix en dollars.',
        en: 'Since the 2019 crisis, Lebanon’s economy has run largely on cash and dollars. The World Bank estimated the dollarized cash economy at almost half of GDP in 2022 (45.7%), after a loss of confidence in banks and the national currency. The Lebanese pound still exists, but many retailers show prices in dollars.',
      },
      {
        fr: 'Le paiement à la livraison est le moyen le plus utilisé pour les achats en ligne, selon les guides spécialisés du secteur. LibanPost propose aux boutiques une livraison du dernier kilomètre avec paiement à la réception, en espèces ou par carte, et des sociétés comme Aramex ou des sociétés de livraison locales encaissent pour les vendeurs. Compare leurs frais, leur couverture des régions et leur délai de reversement.',
        en: 'Cash on delivery is the most used method for online purchases, according to industry guides. LibanPost offers stores last mile delivery with payment on receipt, in cash or by card, and companies such as Aramex or local delivery firms collect cash for sellers. Compare their fees, regional coverage and payout times.',
      },
      {
        fr: 'Les adresses se donnent souvent par quartier, rue, immeuble, étage et repère proche, et le livreur appelle presque toujours avant d’arriver. Un numéro joignable et une localisation partagée sur WhatsApp évitent beaucoup d’allers-retours. Les délais vers les régions (Nord, Békaa, Sud) sont plus longs que dans le Grand Beyrouth : annonce-les avec prudence.',
        en: 'Addresses are often given by area, street, building, floor and a nearby landmark, and couriers nearly always call before arriving. A reachable number and a location shared on WhatsApp save many trips. Delivery to the regions (North, Bekaa, South) takes longer than in Greater Beirut: announce delays carefully.',
      },
      {
        fr: 'Selon DataReportal (octobre 2025), Facebook touche environ 3,45 millions de personnes en publicité au Liban et Instagram environ 2,95 millions. WhatsApp sert à commander, à confirmer et à suivre la livraison. Tes clients écrivent en arabe, en français ou en anglais. Les temps forts : le Ramadan et l’Aïd, Noël et le Nouvel An, la fête des mères en mars et le Black Friday.',
        en: 'According to DataReportal (October 2025), Facebook reaches about 3.45 million people with ads in Lebanon and Instagram about 2.95 million. WhatsApp is used to order, confirm and follow delivery. Customers write in Arabic, French or English. Key periods: Ramadan and Eid, Christmas and New Year, Mother’s Day in March and Black Friday.',
      },
    ],
    tips: [
      {
        fr: 'Affiche tes prix en dollars dans Zuri et dis clairement sur ta page comment le client paie le livreur (en dollars en espèces, ou autrement selon ton livreur). Moins il y a de doute sur le montant, moins il y a de refus.',
        en: 'Show your prices in dollars in Zuri and state clearly on your page how customers pay the courier (cash in dollars, or otherwise depending on your courier). The less doubt about the amount, the fewer refusals.',
      },
      {
        fr: 'Crée tes zones : Beyrouth, Grand Beyrouth (Metn, Baabda, Kesrouan), et une zone par grande région avec son frais et son délai. Offre la livraison au-dessus d’un montant pour faire monter le panier.',
        en: 'Set up your zones: Beirut, Greater Beirut (Metn, Baabda, Keserwan), and one zone per main region with its own fee and delay. Offer free delivery above a set amount to raise basket size.',
      },
      {
        fr: 'Ajoute au formulaire un champ « immeuble, étage et repère » et écris tes libellés en arabe, en français ou en anglais selon ta clientèle.',
        en: 'Add a “building, floor and landmark” field to your form and write your labels in Arabic, French or English depending on your customers.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp avant de la remettre au livreur. Tes closers passent chaque commande en confirmée ou injoignable dans Zuri : tu évites de payer des courses pour rien.',
        en: 'Confirm each order on WhatsApp before handing it to the courier. Your closers mark each order confirmed or unreachable in Zuri: you avoid paying for pointless trips.',
      },
      {
        fr: 'Mets le bouton WhatsApp sur ta boutique et le lien de ta boutique dans ta bio Instagram : le client voit le produit, le prix en dollars et commande en 30 secondes.',
        en: 'Put the WhatsApp button on your store and your store link in your Instagram bio: customers see the product, the dollar price and order in 30 seconds.',
      },
      {
        fr: 'Utilise les packs de 2 ou 3 pièces et un code promo appliqué automatiquement pour la fête des mères, le Ramadan et Noël.',
        en: 'Use 2 or 3 piece bundles and an automatically applied promo code for Mother’s Day, Ramadan and Christmas.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok, et relance les paniers abandonnés.',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels, and recover abandoned carts.',
      },
    ],
    productIdeas: [
      { fr: 'Mode, sacs et accessoires, souvent demandés sur Instagram.', en: 'Fashion, bags and accessories, often requested on Instagram.' },
      { fr: 'Cosmétiques, parfums et soins de la peau.', en: 'Cosmetics, perfumes and skin care.' },
      { fr: 'Produits du terroir et douceurs faites maison, livrés localement.', en: 'Local produce and home made sweets, delivered locally.' },
      { fr: 'Petits équipements utiles au quotidien : lampes rechargeables, batteries externes, ventilateurs portables.', en: 'Useful everyday equipment: rechargeable lamps, power banks, portable fans.' },
      { fr: 'Coffrets cadeaux pour la fête des mères, le Ramadan et Noël.', en: 'Gift sets for Mother’s Day, Ramadan and Christmas.' },
      { fr: 'Accessoires téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Liban ?', en: 'Can I take online payments with Zuri in Lebanon?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri au Liban. Tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse et te reverse l’argent, ou ton client te paie en main propre. Si tu demandes un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Lebanon yet. You collect cash on delivery: the courier or delivery company collects and pays you back, or your customer pays you in person. If you ask for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars américains (USD), la devise dans laquelle beaucoup de commerçants libanais affichent leurs prix depuis la crise. La livre libanaise existe toujours : si tu acceptes un paiement en livres, précise le taux appliqué avec ton livreur et ton client.',
          en: 'In US dollars (USD), the currency many Lebanese retailers have used for prices since the crisis. The Lebanese pound still exists: if you accept payment in pounds, agree on the rate with your courier and customer.',
        },
      },
      {
        q: { fr: 'Quelle société de livraison choisir ?', en: 'Which delivery company should I use?' },
        a: {
          fr: 'Compare LibanPost, Aramex et les sociétés de livraison locales sur trois points : frais d’encaissement, régions couvertes et délai de reversement. Teste-en une ou deux avant de t’engager.',
          en: 'Compare LibanPost, Aramex and local delivery companies on three points: collection fees, regions covered and payout time. Test one or two before committing.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en arabe ou en français ?', en: 'Can I write my store in Arabic or French?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire s’écrivent dans la langue de tes clients. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be written in your customers’ language. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Banque mondiale : Lebanon Economic Monitor, l’économie en espèces dollarisée (mai 2023)', url: 'https://www.worldbank.org/en/news/press-release/2023/05/16/lebanon-normalization-of-crisis-is-no-road-to-stabilization' },
      { label: 'Union postale universelle : la stratégie e-commerce de LibanPost, paiement à la livraison (juin 2021)', url: 'https://upu.int/en/blogs/postal-solutions-libanposts-digital-journey-serving-customers-with-an-effective-ecommerce-strateg' },
      { label: 'eGrow : le paiement à la livraison dans le e-commerce libanais (guide d’un prestataire, mars 2026)', url: 'https://www.egrow.com/en/blog/cod-lebanon-ecommerce-2026' },
      { label: 'International Trade Portal (Lloyds Bank) : réseaux sociaux au Liban, d’après DataReportal (octobre 2025)', url: 'https://www.lloydsbanktrade.com/en/market-potential/lebanon/ecommerce' },
    ],
  },
  {
    slug: 'irak',
    iso: 'IQ',
    name: { fr: 'Irak', en: 'Iraq' },
    inName: 'en Irak',
    region: 'moyen-orient',
    primaryLang: 'en',
    currency: { code: 'IQD', label: { fr: 'dinar irakien', en: 'Iraqi dinar' } },
    cities: ['Bagdad', 'Erbil', 'Bassora', 'Mossoul', 'Souleimaniye', 'Nadjaf'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Irak : paiement à la livraison | Zuri',
      en: 'Sell online in Iraq: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Irak : boutique gratuite en dinars, paiement à la livraison, confirmation par WhatsApp, closers, zones à Bagdad, Erbil et Bassora.',
      en: 'Sell online in Iraq: free store in dinars, cash on delivery, WhatsApp confirmation, closers and delivery zones in Baghdad, Erbil and Basra.',
    },
    h1: {
      fr: 'Vendre en ligne en Irak avec le paiement à la livraison',
      en: 'Sell online in Iraq with cash on delivery',
    },
    intro: {
      fr: 'En Irak, le commerce en ligne repose largement sur le paiement à la livraison : le client commande sans carte et paie le livreur en dinars. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en dinars irakiens, et tes closers confirment chaque commande avant l’envoi.',
      en: 'In Iraq, online commerce relies heavily on cash on delivery: customers order without a card and pay the courier in dinars. With Zuri, you build a store that loads fast on phones, your prices show in Iraqi dinars, and your closers confirm each order before shipping.',
    },
    market: [
      {
        fr: 'Les Irakiens préfèrent payer en espèces, en partie par méfiance envers les banques et parce que les cartes de crédit restent peu répandues, selon l’International Trade Portal. Shafaq News (juin 2026) décrit un commerce en ligne qui repose fortement sur le paiement à la livraison, estimé par un analyste à 60 à 70 % des achats en ligne.',
        en: 'Iraqis prefer to pay in cash, partly out of distrust of banks and because credit cards remain scarce, according to the International Trade Portal. Shafaq News (June 2026) describes online commerce that relies heavily on cash on delivery, estimated by an analyst at 60 to 70% of online purchases.',
      },
      {
        fr: 'Les livreurs encaissent l’argent et le remettent aux sociétés de livraison, qui le reversent au vendeur contre leurs frais. Les refus sont un vrai sujet : la startup logistique Sandoog citait en 2023 un taux de retour national de 40 %. Confirmer la commande avant l’envoi et bien décrire le produit comptent donc beaucoup.',
        en: 'Couriers collect the cash and hand it to delivery companies, which pay sellers back minus their fees. Refusals are a real issue: the logistics startup Sandoog cited a national return rate of 40% in 2023. Confirming the order before shipping and describing the product accurately matter a lot.',
      },
      {
        fr: 'La région du Kurdistan (Erbil, Souleimaniye, Dohouk) forme un marché à part. Les envois entre le Kurdistan et le reste du pays passent des points de contrôle qui peuvent retarder les colis, et en octobre 2026 Shafaq News rapportait une hausse des frais de livraison entre provinces de 5 000 à 8 000 dinars par commande. Prévois des zones et des frais distincts.',
        en: 'The Kurdistan Region (Erbil, Sulaymaniyah, Duhok) is a market of its own. Shipments between Kurdistan and the rest of the country pass checkpoints that can delay parcels, and in October 2026 Shafaq News reported delivery fees between provinces rising from 5,000 to 8,000 dinars per order. Plan separate zones and fees.',
      },
      {
        fr: 'Une grande partie des ventes se fait sur Facebook, Instagram et WhatsApp, avec des petites annonces sur des sites comme OpenSooq. Les adresses se donnent par province, quartier et repère, avec un numéro de téléphone. Tes clients écrivent en arabe, et en kurde au Kurdistan. Les temps forts : le Ramadan, l’Aïd al-Fitr, l’Aïd al-Adha et la rentrée scolaire.',
        en: 'A large part of sales happens on Facebook, Instagram and WhatsApp, with classifieds on sites such as OpenSooq. Addresses are given by province, area and landmark, with a phone number. Customers write in Arabic, and in Kurdish in Kurdistan. Key periods: Ramadan, Eid al-Fitr, Eid al-Adha and back to school.',
      },
    ],
    tips: [
      {
        fr: 'Crée tes zones par province dans Zuri : Bagdad, Bassora, autres provinces du centre et du sud, et le Kurdistan à part, chacune avec son frais et son délai. Le client voit le vrai total avant de commander.',
        en: 'Set up zones by province in Zuri: Baghdad, Basra, other central and southern provinces, and Kurdistan on its own, each with its fee and delay. Customers see the real total before ordering.',
      },
      {
        fr: 'Fixe des prix ronds en dinars (le dinar s’utilise sans centimes) et inclus si possible une partie des frais dans le prix ou dans un pack de 2 ou 3 pièces.',
        en: 'Set round prices in dinars (the dinar is used without cents) and, where possible, fold part of the fee into the price or into a 2 or 3 piece bundle.',
      },
      {
        fr: 'Ajoute au formulaire les champs « province », « quartier » et « repère », écrits en arabe ou en kurde : Zuri te laisse renommer chaque libellé.',
        en: 'Add “province”, “area” and “landmark” fields to your form, written in Arabic or Kurdish: Zuri lets you rename every label.',
      },
      {
        fr: 'Confirme chaque commande par appel ou WhatsApp avant de la remettre au livreur. Avec des retours fréquents, les closers de Zuri, qui passent chaque commande en confirmée ou injoignable, te font économiser des courses.',
        en: 'Confirm each order by call or WhatsApp before handing it to the courier. With frequent returns, Zuri closers, who mark each order confirmed or unreachable, save you trips.',
      },
      {
        fr: 'Montre de vraies photos et une description précise : un client qui reçoit ce qu’il a vu ne refuse pas le colis. Le popup de ventes récentes et les avis aident à rassurer face à une boutique inconnue.',
        en: 'Show real photos and an accurate description: a customer who receives what they saw does not refuse the parcel. The recent sales popup and reviews help reassure buyers facing an unknown store.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok, et prépare ton compte à rebours et tes codes promo pour le Ramadan et les deux Aïd.',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels, and prepare your countdown timer and promo codes for Ramadan and both Eids.',
      },
      {
        fr: 'Exporte tes commandes confirmées en CSV pour les transmettre à ta société de livraison et suivre les retours par province.',
        en: 'Export your confirmed orders to CSV to send them to your delivery company and track returns by province.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements, abayas et accessoires, souvent demandés sur Facebook et Instagram.', en: 'Clothing, abayas and accessories, often requested on Facebook and Instagram.' },
      { fr: 'Parfums, cosmétiques et soins.', en: 'Perfumes, cosmetics and care products.' },
      { fr: 'Accessoires téléphone, écouteurs et chargeurs.', en: 'Phone accessories, earbuds and chargers.' },
      { fr: 'Petit électroménager et équipements utiles l’été : ventilateurs, glacières, batteries externes.', en: 'Small appliances and summer equipment: fans, cool boxes, power banks.' },
      { fr: 'Articles pour la maison et la cuisine.', en: 'Home and kitchen items.' },
      { fr: 'Cadeaux et tenues pour le Ramadan et les Aïd.', en: 'Gifts and outfits for Ramadan and Eid.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Irak ?', en: 'Can I take online payments with Zuri in Iraq?' },
        a: {
          fr: 'Le paiement en ligne n’est pas encore proposé par Zuri en Irak. Tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse en dinars et te reverse l’argent, ou ton client te paie en main propre. Si tu demandes un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Online payment is not offered by Zuri in Iraq yet. You collect cash on delivery: the courier or delivery company collects in dinars and pays you back, or your customer pays you in person. If you ask for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dinars irakiens (IQD), sans centimes. Zuri gère le dinar irakien et le propose quand tu crées ta boutique en choisissant l’Irak.',
          en: 'In Iraqi dinars (IQD), without cents. Zuri supports the Iraqi dinar and suggests it when you create your store and pick Iraq.',
        },
      },
      {
        q: { fr: 'Comment livrer au Kurdistan depuis Bagdad, ou l’inverse ?', en: 'How do I deliver to Kurdistan from Baghdad, or the other way round?' },
        a: {
          fr: 'Crée une zone à part avec un frais et un délai plus élevés : les colis passent des points de contrôle entre les régions, ce qui peut ajouter du temps et des frais. Le plus simple est souvent d’avoir une société de livraison de chaque côté.',
          en: 'Create a separate zone with a higher fee and delay: parcels pass checkpoints between regions, which can add time and cost. The simplest option is often to work with a delivery company on each side.',
        },
      },
      {
        q: { fr: 'Comment réduire les colis refusés ?', en: 'How do I reduce refused parcels?' },
        a: {
          fr: 'Confirme chaque commande avant l’envoi, montre de vraies photos, annonce le prix total livraison comprise et livre vite. Les closers de Zuri et le bouton WhatsApp t’aident à garder le contact avec le client jusqu’à la remise.',
          en: 'Confirm each order before shipping, show real photos, state the full price including delivery and deliver fast. Zuri closers and the WhatsApp button help you stay in touch with the customer until hand over.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en arabe ou en kurde ?', en: 'Can I write my store in Arabic or Kurdish?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire s’écrivent dans la langue de tes clients. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels can be written in your customers’ language. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Shafaq News : l’essor du e-commerce irakien et la place du paiement à la livraison (juin 2026)', url: 'https://shafaq.com/en/society/Iraq-s-e-commerce-boom-fuels-growth-fraud-and-consumer-mistrust' },
      { label: 'Shafaq News : hausse des frais de livraison entre provinces et points de contrôle (octobre 2026)', url: 'https://shafaq.com/en/society/Iraq-delivery-fees-rise-60-couriers-blame-customs' },
      { label: 'Wamda : Sandoog et la logistique du e-commerce en Irak (mars 2023)', url: 'https://www.wamda.com/en/2023/03/sandoog-enabling-e-commerce-iraq' },
      { label: 'International Trade Portal (Lloyds Bank) : e-commerce en Irak, paiement et sites marchands (novembre 2026)', url: 'https://www.lloydsbanktrade.com/en/market-potential/iraq/ecommerce' },
    ],
  },
]

export const DELIVERY_W3_MOYEN_ORIENT: Record<string, L10n> = {
  turquie: {
    fr: 'En Turquie, Yurtiçi Kargo, Aras, MNG Kargo (DHL eCommerce) et PTT livrent dans tout le pays, souvent en un ou deux jours ; Yurtiçi propose l’encaissement à la livraison sous contrat, mais ce mode de paiement reste minoritaire face à la carte.',
    en: 'In Turkey, Yurtiçi Kargo, Aras, MNG Kargo (DHL eCommerce) and PTT deliver nationwide, often within one or two days; Yurtiçi offers collect on delivery under contract, but this payment method remains a minority next to cards.',
  },
  israel: {
    fr: 'En Israël, Israel Post livre à domicile et via plus de 1 400 points de retrait ; le paiement à la livraison y est rare, donc il se pratique surtout quand le vendeur livre lui-même ou que le client paie au retrait. Beaucoup de services ne livrent pas pendant le Shabbat.',
    en: 'In Israel, Israel Post delivers to homes and through over 1,400 pickup points; cash on delivery is rare, so it mostly happens when sellers deliver themselves or customers pay at pickup. Many services do not deliver during Shabbat.',
  },
  liban: {
    fr: 'Au Liban, LibanPost, Aramex et des sociétés de livraison locales livrent avec encaissement à la réception, le plus souvent en espèces, et reversent l’argent au vendeur. Les régions hors du Grand Beyrouth demandent plus de délai.',
    en: 'In Lebanon, LibanPost, Aramex and local delivery companies deliver with payment on receipt, mostly in cash, and pay sellers back. Regions outside Greater Beirut take longer.',
  },
  irak: {
    fr: 'En Irak, des sociétés de livraison locales encaissent en dinars à la livraison et reversent l’argent au vendeur contre leurs frais. Les envois entre le Kurdistan et le reste du pays passent des points de contrôle qui peuvent ajouter du délai et des frais.',
    en: 'In Iraq, local delivery companies collect dinars on delivery and pay sellers back minus their fees. Shipments between Kurdistan and the rest of the country pass checkpoints that can add time and cost.',
  },
}

export const CITIES_W3_MOYEN_ORIENT: CityData[] = [
  { slug: 'istanbul', name: 'Istanbul', country: 'turquie', big: true, areas: ['Kadıköy', 'Üsküdar', 'Ataşehir', 'Ümraniye', 'Beşiktaş', 'Şişli', 'Fatih', 'Bakırköy', 'Esenyurt', 'Beylikdüzü'], note: { fr: 'Plus grande ville et capitale économique de la Turquie, Istanbul concentre une grande partie des acheteurs en ligne et des marques du pays.', en: 'Turkey’s largest city and economic capital, Istanbul is home to a large share of the country’s online shoppers and brands.' }, tip: { fr: 'Le Bosphore coupe la ville en deux : fais une zone pour la rive asiatique (Kadıköy, Üsküdar, Ataşehir, Ümraniye) et une pour la rive européenne, avec une zone à part pour les districts éloignés de l’ouest comme Esenyurt et Beylikdüzü.', en: 'The Bosphorus splits the city in two: make one zone for the Asian side (Kadıköy, Üsküdar, Ataşehir, Ümraniye) and one for the European side, with a separate zone for far western districts such as Esenyurt and Beylikdüzü.' } },
  { slug: 'ankara', name: 'Ankara', country: 'turquie', big: true, areas: ['Çankaya', 'Keçiören', 'Yenimahalle', 'Mamak', 'Etimesgut', 'Sincan', 'Altındağ', 'Gölbaşı'], note: { fr: 'Capitale de la Turquie, Ankara est une ville administrative et universitaire, avec beaucoup de fonctionnaires et d’étudiants.', en: 'Turkey’s capital, Ankara is an administrative and university city, with many civil servants and students.' }, tip: { fr: 'Si tu livres toi-même, garde Çankaya et les quartiers centraux dans une zone proche, et mets Sincan, Etimesgut et Gölbaşı, plus éloignés, dans une zone avec un frais plus élevé ou un transporteur.', en: 'If you deliver yourself, keep Çankaya and central districts in a nearby zone, and put Sincan, Etimesgut and Gölbaşı, further out, in a zone with a higher fee or a carrier.' } },
  { slug: 'izmir', name: 'Izmir', nameEn: 'İzmir', country: 'turquie', areas: ['Konak', 'Karşıyaka', 'Bornova', 'Buca', 'Bayraklı', 'Çiğli', 'Karabağlar', 'Gaziemir'], note: { fr: 'Troisième ville de Turquie et grand port de la mer Égée, Izmir est un centre commercial et industriel actif.', en: 'Turkey’s third city and a major Aegean port, İzmir is an active trading and industrial centre.' }, tip: { fr: 'La baie sépare le nord (Karşıyaka, Çiğli, Bayraklı) du sud (Konak, Karabağlar, Gaziemir) : organise tes tournées par côté de la baie.', en: 'The bay separates the north (Karşıyaka, Çiğli, Bayraklı) from the south (Konak, Karabağlar, Gaziemir): plan your rounds by side of the bay.' } },
  { slug: 'tel-aviv', name: 'Tel Aviv', country: 'israel', big: true, areas: ['Centre-ville', 'Vieux Nord', 'Florentin', 'Neve Tzedek', 'Jaffa', 'Ramat Aviv', 'Kerem HaTeimanim', 'Bavli', 'Ramat HaHayal', 'Hatikva'], note: { fr: 'Capitale économique d’Israël, Tel Aviv et sa métropole (le Gush Dan) concentrent une grande part des entreprises, des commerces et des acheteurs en ligne du pays.', en: 'Israel’s economic capital, Tel Aviv and its metro area (Gush Dan) gather a large share of the country’s businesses, shops and online shoppers.' }, tip: { fr: 'En ville, la livraison par le vendeur à vélo ou en scooter électrique est souvent plus rapide qu’en voiture : fais une zone Tel Aviv, une zone pour les villes voisines (Ramat Gan, Givatayim, Holon) et précise tes jours sans livraison pendant le Shabbat.', en: 'In town, delivering yourself by bike or e-scooter is often faster than by car: make one Tel Aviv zone, one for neighbouring cities (Ramat Gan, Givatayim, Holon) and state your no delivery days during Shabbat.' } },
  { slug: 'haifa', name: 'Haïfa', nameEn: 'Haifa', country: 'israel', areas: ['Hadar HaCarmel', 'Merkaz HaCarmel', 'Bat Galim', 'Wadi Nisnas', 'Moshava Germanit', 'Neve Sha’anan', 'Kiryat Haim', 'Ahuza'], note: { fr: 'Grand port et pôle industriel et technologique du nord, Haïfa est aussi une ville universitaire où vivent des clients hébréophones et arabophones.', en: 'A major port and northern industrial and tech hub, Haifa is also a university city with Hebrew and Arabic speaking customers.' }, tip: { fr: 'La ville est construite sur les pentes du mont Carmel : sépare le bas (Bat Galim, Hadar, Wadi Nisnas), les hauteurs du Carmel (Merkaz HaCarmel, Ahuza) et les Krayot au nord, et écris ton formulaire en hébreu et en arabe si ta clientèle est mixte.', en: 'The city is built on the slopes of Mount Carmel: separate the lower town (Bat Galim, Hadar, Wadi Nisnas), the Carmel heights (Merkaz HaCarmel, Ahuza) and the Krayot to the north, and write your form in Hebrew and Arabic if your customers are mixed.' } },
  { slug: 'beirut', name: 'Beyrouth', nameEn: 'Beirut', country: 'liban', big: true, areas: ['Hamra', 'Achrafieh', 'Mar Mikhael', 'Gemmayzeh', 'Verdun', 'Ras Beyrouth', 'Badaro', 'Mazraa', 'Sin el Fil', 'Dekwaneh'], note: { fr: 'Capitale du Liban, Beyrouth et son agglomération réunissent une grande partie de la population et de l’activité commerciale du pays, et beaucoup de marques qui vendent sur Instagram.', en: 'Lebanon’s capital, Beirut and its metro area gather a large part of the country’s population and trade, and many brands selling on Instagram.' }, tip: { fr: 'Les embouteillages rallongent les tournées : sépare Beyrouth administratif (Hamra, Achrafieh, Verdun) des banlieues (Sin el Fil, Dekwaneh, Metn, Baabda) et demande toujours l’immeuble, l’étage et un repère.', en: 'Traffic slows rounds down: separate Beirut proper (Hamra, Achrafieh, Verdun) from the suburbs (Sin el Fil, Dekwaneh, Metn, Baabda) and always ask for the building, floor and a landmark.' } },
  { slug: 'baghdad', name: 'Bagdad', nameEn: 'Baghdad', country: 'irak', big: true, areas: ['Karrada', 'Mansour', 'Adhamiya', 'Kadhimiya', 'Zayouna', 'Jadriya', 'Yarmouk', 'Dora', 'Sadr City', 'Bab al-Sharqi'], note: { fr: 'Capitale et plus grande ville de l’Irak, Bagdad est le premier marché du commerce en ligne du pays et celui où les sociétés de livraison sont les plus nombreuses.', en: 'Iraq’s capital and largest city, Baghdad is the country’s largest online market and the one with the most delivery companies.' }, tip: { fr: 'Le Tigre sépare Rusafa, à l’est (Karrada, Adhamiya, Zayouna, Sadr City), de Karkh, à l’ouest (Mansour, Kadhimiya, Yarmouk, Dora) : fais une zone par rive pour regrouper les livraisons.', en: 'The Tigris separates Rusafa in the east (Karrada, Adhamiya, Zayouna, Sadr City) from Karkh in the west (Mansour, Kadhimiya, Yarmouk, Dora): make one zone per bank to group deliveries.' } },
  { slug: 'erbil', name: 'Erbil', country: 'irak', big: true, areas: ['Ankawa', 'Centre et citadelle', 'Dream City', 'Empire', 'Bakhtiari', 'Iskan', 'Shorish', 'Raparin'], note: { fr: 'Capitale de la région du Kurdistan, Erbil est un centre commercial actif où l’on parle surtout kurde, et un marché distinct du reste de l’Irak.', en: 'The capital of the Kurdistan Region, Erbil is an active trading centre where Kurdish is mainly spoken, and a market distinct from the rest of Iraq.' }, tip: { fr: 'Si ton stock est à Erbil, fais une zone Kurdistan à part et une zone « reste de l’Irak » avec un frais et un délai plus élevés : les colis vers Bagdad passent des points de contrôle.', en: 'If your stock is in Erbil, make a separate Kurdistan zone and a “rest of Iraq” zone with a higher fee and delay: parcels to Baghdad pass checkpoints.' } },
  { slug: 'basra', name: 'Bassora', nameEn: 'Basra', country: 'irak', areas: ['Ashar', 'Al-Jazair', 'Al-Jubaila', 'Al-Maqil', 'Al-Hayaniya', 'Al-Tannumah', 'Al-Zubair', 'Abu al-Khasib'], note: { fr: 'Grande ville du sud et principal port de l’Irak, Bassora est un centre économique lié au commerce et au pétrole.', en: 'The main city in the south and Iraq’s main port, Basra is an economic centre tied to trade and oil.' }, tip: { fr: 'Al-Tannumah est de l’autre côté du Chatt al-Arab, et Al-Zubair et Abu al-Khasib sont des districts à part : prévois des zones distinctes du centre (Ashar, Al-Jazair) avec un frais adapté.', en: 'Al-Tannumah is across the Shatt al-Arab, and Al-Zubair and Abu al-Khasib are separate districts: set zones apart from the centre (Ashar, Al-Jazair) with a suitable fee.' } },
]
