/**
 * Pages pays « vague 3 », Europe de l’Ouest : Allemagne, Pays-Bas, Autriche, Irlande, Luxembourg.
 * Marchés où le paiement à la livraison est rare (facture, PayPal, iDEAL, carte et virement dominent) : codRare partout.
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée,
 * faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en euros (gérés par Zuri), paiement à la livraison seulement si le vendeur livre lui-même ou passe
 * par un transporteur qui encaisse ; paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_EUROPE_OUEST: CountryPage[] = [
  {
    slug: 'allemagne',
    iso: 'DE',
    name: { fr: 'Allemagne', en: 'Germany' },
    inName: 'en Allemagne',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Berlin', 'Hambourg', 'Munich', 'Cologne', 'Francfort', 'Stuttgart'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Allemagne : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Germany: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Allemagne : boutique rapide sur téléphone, prix en euros, commandes confirmées par WhatsApp, zones de livraison à Berlin, Munich, Hambourg.',
      en: 'Sell online in Germany: a fast mobile store, prices in euros, orders confirmed on WhatsApp, delivery zones in Berlin, Munich and Hamburg.',
    },
    h1: {
      fr: 'Vendre en ligne en Allemagne avec une boutique rapide',
      en: 'Sell online in Germany with a fast store',
    },
    intro: {
      fr: 'En Allemagne, on paie surtout en ligne avec PayPal ou sur facture, et le paiement à la livraison (la Nachnahme) est devenu marginal. Zuri a du sens si tu livres toi-même dans ta ville, si tu vends sur Instagram, TikTok ou WhatsApp, ou si tu remets les commandes en main propre. Tes prix s’affichent en euros, et tu confirmes chaque commande par message.',
      en: 'In Germany, people mostly pay online with PayPal or by invoice, and cash on delivery (Nachnahme) has become marginal. Zuri makes sense if you deliver yourself in your city, sell on Instagram, TikTok or WhatsApp, or hand orders over in person. Your prices show in euros, and you confirm each order by message.',
    },
    market: [
      {
        fr: 'Selon l’étude Online-Payment 2026 de l’EHI, reprise par Unzer, PayPal pèse 28,7 % du chiffre d’affaires du commerce en ligne allemand en 2025, juste devant l’achat sur facture (26,1 %), puis le prélèvement (14,4 %) et la carte (13,7 %). La Nachnahme n’a même plus de ligne à part : elle est rangée dans « autres », qui ne pèse que 0,9 % avec Google Pay. Les Allemands aiment payer après avoir reçu la marchandise, mais par facture plutôt qu’en espèces.',
        en: 'According to the EHI Online-Payment 2026 study, quoted by Unzer, PayPal makes up 28.7% of German e-commerce revenue in 2025, just ahead of buying on invoice (26.1%), then direct debit (14.4%) and cards (13.7%). Cash on delivery (Nachnahme) no longer has its own line: it sits in “other”, which weighs only 0.9% together with Google Pay. Germans like to pay after receiving the goods, but by invoice rather than in cash.',
      },
      {
        fr: 'La Nachnahme existe toujours chez DHL pour les clients professionnels : le livreur encaisse jusqu’à 3 500 euros, ne remet le colis qu’après paiement, et l’argent arrive en général sur ton compte un à deux jours ouvrés après la livraison, contre un supplément facturé à l’expéditeur. Selon la Verbraucherzentrale, le client paie en espèces, ou par carte seulement s’il retire le colis en agence. Pour une petite boutique, c’est une option ponctuelle plutôt qu’un mode de paiement principal.',
        en: 'Nachnahme still exists at DHL for business customers: the courier collects up to 3,500 euros, only hands over the parcel after payment, and the money usually reaches your account one to two working days after delivery, for a fee billed to the sender. According to the Verbraucherzentrale, customers pay in cash, or by card only when collecting the parcel at a branch. For a small store, it is an occasional option rather than a main payment method.',
      },
      {
        fr: 'Les Allemands sont habitués aux Packstation de DHL, aux points relais (Paketshops) et aux transporteurs comme Hermes, DPD, GLS et UPS. Les adresses sont bien structurées (rue, numéro, code postal, ville), mais dans les immeubles le nom doit figurer sur la sonnette ou la boîte aux lettres, sinon le colis repart.',
        en: 'Germans are used to DHL Packstation lockers, parcel shops (Paketshops) and carriers such as Hermes, DPD, GLS and UPS. Addresses are well structured (street, number, postcode, city), but in apartment buildings the name must be on the doorbell or mailbox, otherwise the parcel goes back.',
      },
      {
        fr: 'Amazon, Otto, Zalando et Kleinanzeigen occupent une grande place dans les achats en ligne. WhatsApp est la messagerie la plus utilisée du pays, Instagram et TikTok touchent les plus jeunes. Les grands rendez-vous sont le Black Friday, la période de l’Avent et de Noël avec ses marchés, la Saint-Nicolas le 6 décembre, Pâques et la rentrée.',
        en: 'Amazon, Otto, Zalando and Kleinanzeigen take a big place in online shopping. WhatsApp is the most used messaging app in the country, while Instagram and TikTok reach younger buyers. Key dates are Black Friday, Advent and Christmas with its markets, Saint Nicholas Day on 6 December, Easter and back to school.',
      },
    ],
    tips: [
      {
        fr: 'Sois clair sur le paiement : avec Zuri, tes prix s’affichent en euros, et le paiement en ligne n’est pas encore proposé par Zuri en Allemagne. Si ton client attend PayPal ou la facture, dis-le franchement sur ta page et propose le paiement à la remise en main propre ou au livreur que tu as choisi.',
        en: 'Be clear about payment: with Zuri, your prices show in euros, and online payment is not offered by Zuri in Germany yet. If your customer expects PayPal or an invoice, say so openly on your page and offer payment on handover or to the courier you chose.',
      },
      {
        fr: 'Crée des zones de livraison courtes dans Zuri : ton quartier, ta ville, ta région, avec un prix et un délai pour chacune, et la livraison offerte au-dessus d’un montant. Une livraison par toi-même en voiture ou à vélo dans ta ville est l’usage le plus simple.',
        en: 'Set up short delivery zones in Zuri: your district, your city, your region, each with its own price and delay, and free delivery above a set amount. Delivering yourself by car or bike in your city is the simplest use.',
      },
      {
        fr: 'Renomme les libellés du formulaire en allemand et ajoute un champ « nom sur la sonnette » (Name am Klingelschild) : c’est souvent ce qui manque quand un colis revient.',
        en: 'Rename the form labels in German and add a “name on the doorbell” field (Name am Klingelschild): it is often what is missing when a parcel comes back.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp avant de partir : tes closers voient les commandes dans Zuri et les passent en confirmée ou injoignable. Tu ne te déplaces que pour les clients joignables.',
        en: 'Confirm each order on WhatsApp before you head out: your closers see orders in Zuri and mark them confirmed or unreachable. You only travel for customers you could reach.',
      },
      {
        fr: 'Prépare le Black Friday et l’Avent avec un compte à rebours, des packs de 2 ou 3 pièces et un code promo. Le popup de sortie de page peut offrir un code contre un numéro WhatsApp.',
        en: 'Get ready for Black Friday and Advent with a countdown timer, 2 or 3 piece bundles and a promo code. The exit popup can offer a code in exchange for a WhatsApp number.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri pour que tes pubs apprennent à partir des commandes réelles.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri so your ads learn from real orders.',
      },
    ],
    productIdeas: [
      { fr: 'Produits d’une communauté vendus localement : épicerie, cosmétiques et tissus africains, souvent demandés par la diaspora.', en: 'Community products sold locally: groceries, cosmetics and African fabrics, often requested by the diaspora.' },
      { fr: 'Créations artisanales et petites séries : bijoux, bougies, céramique.', en: 'Handmade items and small batches: jewellery, candles, ceramics.' },
      { fr: 'Cosmétiques et soins naturels, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and natural skin care, often requested on Instagram and TikTok.' },
      { fr: 'Pâtisseries, coffrets et cadeaux pour l’Avent et Noël, livrés dans ta ville.', en: 'Pastries, gift boxes and presents for Advent and Christmas, delivered in your city.' },
      { fr: 'Mode et accessoires de petites marques locales.', en: 'Fashion and accessories from small local brands.' },
      { fr: 'Plantes et décoration livrées en main propre.', en: 'Plants and home decor delivered by hand.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Allemagne ?', en: 'Can I take online payments with Zuri in Germany?' },
        a: {
          fr: 'Non, le paiement en ligne n’est pas encore proposé par Zuri en Allemagne : ni PayPal, ni carte, ni facture. Tu peux encaisser à la livraison si tu livres toi-même ou si ton transporteur encaisse pour toi, ou à la remise en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No, online payment is not offered by Zuri in Germany yet: no PayPal, cards or invoice. You can collect on delivery if you deliver yourself or your carrier collects for you, or on handover. If you ask for a deposit or a bank transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Allemagne ?', en: 'Which currency are my prices shown in for Germany?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose quand tu crées ta boutique en choisissant l’Allemagne.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it when you create your store and pick Germany.',
        },
      },
      {
        q: { fr: 'La Nachnahme marche-t-elle encore en Allemagne ?', en: 'Does Nachnahme still work in Germany?' },
        a: {
          fr: 'Elle existe toujours chez DHL, avec un supplément par colis, mais elle est devenue marginale dans les achats en ligne. Attends-toi à ce que beaucoup de clients préfèrent payer autrement : Zuri sert surtout aux vendeurs qui livrent eux-mêmes ou remettent en main propre.',
          en: 'It still exists at DHL, with a fee per parcel, but it has become marginal in online shopping. Expect many customers to prefer other ways to pay: Zuri mostly suits sellers who deliver themselves or hand orders over in person.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en allemand ?', en: 'Can I write my store in German?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Unzer : moyens de paiement préférés en Allemagne, d’après les études EHI 2026 (données 2025)', url: 'https://www.unzer.com/en/knowledge/articles/preferred-payment-methods-germany-2026/' },
      { label: 'DHL : service Nachnahme pour les clients professionnels', url: 'https://www.dhl.de/de/geschaeftskunden/paket/leistungen-und-services/services/service-loesungen/nachnahme.html' },
      { label: 'Verbraucherzentrale : la Nachnahme, quand le livreur encaisse (août 2026)', url: 'https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/nachnahme-wenn-der-zusteller-das-geld-kassiert-27655' },
      { label: 'Statista : WhatsApp, messagerie la plus utilisée en Allemagne', url: 'https://de.statista.com/infografik/amp/3975/messenger-nutzung-in-deutschland' },
    ],
  },
  {
    slug: 'pays-bas',
    iso: 'NL',
    name: { fr: 'Pays-Bas', en: 'Netherlands' },
    inName: 'aux Pays-Bas',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Amsterdam', 'Rotterdam', 'La Haye', 'Utrecht', 'Eindhoven'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne aux Pays-Bas : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in the Netherlands: fast store, WhatsApp | Zuri',
    },
    description: {
      fr: 'Vendre en ligne aux Pays-Bas : boutique rapide sur téléphone, prix en euros, commandes confirmées par WhatsApp, livraison locale à Amsterdam et Rotterdam.',
      en: 'Sell online in the Netherlands: a fast mobile store, prices in euros, orders confirmed on WhatsApp, local delivery in Amsterdam and Rotterdam.',
    },
    h1: {
      fr: 'Vendre en ligne aux Pays-Bas avec une boutique rapide',
      en: 'Sell online in the Netherlands with a fast store',
    },
    intro: {
      fr: 'Aux Pays-Bas, presque tout le monde paie en ligne avec iDEAL, et le paiement à la livraison est rare. Zuri a du sens si tu livres toi-même à vélo ou en voiture dans ta ville, si tu vends sur Instagram, TikTok ou WhatsApp, ou si tu proposes le retrait chez toi. Tes prix s’affichent en euros et tu confirmes chaque commande par message.',
      en: 'In the Netherlands, almost everyone pays online with iDEAL, and cash on delivery is rare. Zuri makes sense if you deliver yourself by bike or car in your city, sell on Instagram, TikTok or WhatsApp, or offer pickup at your place. Your prices show in euros and you confirm each order by message.',
    },
    market: [
      {
        fr: 'iDEAL, le virement instantané des banques néerlandaises, est le moyen de paiement en ligne le plus utilisé du pays, devant PayPal, la carte et le paiement différé (Klarna, Riverty, ex AfterPay). Le paiement à la livraison est devenu rare : un client néerlandais s’attend à payer en quelques secondes depuis l’appli de sa banque.',
        en: 'iDEAL, the instant bank transfer of Dutch banks, is the most used online payment method in the country, ahead of PayPal, cards and pay later services (Klarna, Riverty, formerly AfterPay). Cash on delivery has become rare: Dutch customers expect to pay in a few seconds from their banking app.',
      },
      {
        fr: 'Les Néerlandais achètent beaucoup en ligne : selon le Bureau central de la statistique (CBS), cité par Ecommerce News, 81 % des 12 ans et plus ont fait un achat en ligne en 2024. Bol.com, Coolblue, Albert Heijn, Zalando et Wehkamp font partie des boutiques les plus connues.',
        en: 'The Dutch shop online a lot: according to Statistics Netherlands (CBS), quoted by Ecommerce News, 81% of people aged 12 and over bought something online in 2024. Bol.com, Coolblue, Albert Heijn, Zalando and Wehkamp are among the best known stores.',
      },
      {
        fr: 'PostNL et DHL dominent la livraison de colis, avec des points relais dans les supermarchés et les commerces et des casiers. DHL annonce environ 5 000 ServicePoints aux Pays-Bas, et ses casiers DHL Locker sont installés dans des supermarchés, des stations-service ou des clubs de sport. Le vélo est aussi un vrai moyen de livraison en ville.',
        en: 'PostNL and DHL lead parcel delivery, with pickup points in supermarkets and shops, and lockers. DHL reports about 5,000 ServicePoints in the Netherlands, and its DHL Locker units sit in supermarkets, petrol stations and sports clubs. Bikes are also a real delivery option in cities.',
      },
      {
        fr: 'WhatsApp est la messagerie de tous les jours, et Instagram et TikTok servent à découvrir les petites marques. Les temps forts : Sinterklaas (la Saint-Nicolas, le 5 décembre au soir, la grande fête des cadeaux), puis Noël, le Black Friday, la fête du Roi le 27 avril et la fête des mères.',
        en: 'WhatsApp is the everyday messaging app, and Instagram and TikTok help people discover small brands. Key dates: Sinterklaas (Saint Nicholas, on the evening of 5 December, the big gift giving day), then Christmas, Black Friday, King’s Day on 27 April and Mother’s Day.',
      },
    ],
    tips: [
      {
        fr: 'Dis-le clairement : le paiement en ligne n’est pas encore proposé par Zuri aux Pays-Bas, donc pas d’iDEAL sur ta boutique Zuri. Vise les clients qui veulent commander vite et payer à la remise, et écris-le sur ta page.',
        en: 'Say it clearly: online payment is not offered by Zuri in the Netherlands yet, so no iDEAL on your Zuri store. Target customers who want to order fast and pay on handover, and say so on your page.',
      },
      {
        fr: 'Crée des zones de livraison par quartier ou par ville dans Zuri, avec un prix et un délai pour chacune. Une tournée à vélo dans ton quartier et une zone « retrait chez moi » gratuite marchent bien.',
        en: 'Create delivery zones by district or city in Zuri, each with its own price and delay. A bike round in your district and a free “pickup at my place” zone work well.',
      },
      {
        fr: 'Prépare Sinterklaas dès novembre : packs cadeaux, compte à rebours avant le 5 décembre et popup de ventes récentes. Annonce une date limite de commande réaliste.',
        en: 'Prepare Sinterklaas from November: gift bundles, a countdown before 5 December and the recent sales popup. Announce a realistic order deadline.',
      },
      {
        fr: 'Renomme les libellés du formulaire en néerlandais et demande le code postal et le numéro de maison (huisnummer), avec l’éventuel complément (toevoeging) : c’est la base d’une adresse néerlandaise.',
        en: 'Rename the form labels in Dutch and ask for the postcode and house number (huisnummer), with any addition (toevoeging): that is the core of a Dutch address.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp : tes closers la passent en confirmée ou injoignable dans Zuri, et tu ne livres que les commandes sûres.',
        en: 'Confirm each order on WhatsApp: your closers mark it confirmed or unreachable in Zuri, and you only deliver safe orders.',
      },
      {
        fr: 'Relance les paniers abandonnés et utilise le popup « code contre numéro WhatsApp » pour garder le contact avec les visiteurs qui hésitent.',
        en: 'Follow up abandoned carts and use the “code for a WhatsApp number” popup to stay in touch with hesitant visitors.',
      },
    ],
    productIdeas: [
      { fr: 'Produits d’une diaspora vendus localement : épicerie, cosmétiques, tissus et mode, souvent demandés dans les grandes villes.', en: 'Diaspora products sold locally: groceries, cosmetics, fabrics and fashion, often requested in big cities.' },
      { fr: 'Cadeaux pour Sinterklaas et Noël : chocolats, coffrets, petits objets personnalisés.', en: 'Gifts for Sinterklaas and Christmas: chocolates, gift boxes, small personalised items.' },
      { fr: 'Fleurs, plantes et décoration livrées dans ta ville.', en: 'Flowers, plants and home decor delivered in your city.' },
      { fr: 'Pâtisseries et plats faits maison, livrés ou à retirer.', en: 'Homemade pastries and dishes, delivered or for pickup.' },
      { fr: 'Accessoires vélo et petits équipements pour la ville.', en: 'Bike accessories and small city gear.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri aux Pays-Bas ?', en: 'Can I take online payments with Zuri in the Netherlands?' },
        a: {
          fr: 'Non, le paiement en ligne n’est pas encore proposé par Zuri aux Pays-Bas : ni iDEAL, ni carte. Tu encaisses à la livraison si tu livres toi-même, ou à la remise en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No, online payment is not offered by Zuri in the Netherlands yet: no iDEAL, no cards. You collect on delivery if you deliver yourself, or on handover. If you ask for a deposit or a bank transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix aux Pays-Bas ?', en: 'Which currency are my prices shown in for the Netherlands?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose quand tu crées ta boutique en choisissant les Pays-Bas.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it when you create your store and pick the Netherlands.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il aux Pays-Bas ?', en: 'Does cash on delivery exist in the Netherlands?' },
        a: {
          fr: 'Il est rare, car iDEAL est devenu le réflexe. Il reste possible quand tu livres toi-même ou quand le client retire chez toi. Si tu veux passer par un transporteur, vérifie directement avec lui s’il propose un service d’encaissement à la livraison.',
          en: 'It is rare, because iDEAL has become the default. It is still possible when you deliver yourself or the customer picks up at your place. If you want to use a carrier, check with them directly whether they offer a cash on delivery service.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en néerlandais ?', en: 'Can I write my store in Dutch?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Adyen : guide des moyens de paiement aux Pays-Bas (iDEAL)', url: 'https://www.adyen.com/en_GB/payment-methods-guides/europe/netherlands' },
      { label: 'Ecommerce News : le commerce en ligne aux Pays-Bas (mise à jour août 2025)', url: 'https://ecommercenews.eu/ecommerce-in-europe/ecommerce-the-netherlands/' },
      { label: 'DHL eCommerce Pays-Bas : casiers DHL Locker et ServicePoints', url: 'https://www.dhlecommerce.nl/en/dhl-locker' },
    ],
  },
  {
    slug: 'autriche',
    iso: 'AT',
    name: { fr: 'Autriche', en: 'Austria' },
    inName: 'en Autriche',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Vienne', 'Graz', 'Linz', 'Salzbourg', 'Innsbruck'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Autriche : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Austria: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Autriche : boutique rapide sur téléphone, prix en euros, commandes confirmées par WhatsApp, zones de livraison à Vienne et dans ta région.',
      en: 'Sell online in Austria: a fast mobile store, prices in euros, orders confirmed on WhatsApp, delivery zones in Vienna and your region.',
    },
    h1: {
      fr: 'Vendre en ligne en Autriche avec une boutique rapide',
      en: 'Sell online in Austria with a fast store',
    },
    intro: {
      fr: 'En Autriche, on paie surtout en ligne sur facture, par eps (le virement des banques autrichiennes), par PayPal ou par carte. La Post propose encore la Nachnahme, mais elle reste un choix minoritaire. Zuri a du sens si tu livres toi-même, si tu vends sur Instagram, TikTok ou WhatsApp, ou si tu remets les commandes en main propre. Tes prix s’affichent en euros.',
      en: 'In Austria, people mostly pay online by invoice, by eps (the Austrian banks’ transfer), by PayPal or by card. The Post still offers cash on delivery (Nachnahme), but it remains a minority choice. Zuri makes sense if you deliver yourself, sell on Instagram, TikTok or WhatsApp, or hand orders over in person. Your prices show in euros.',
    },
    market: [
      {
        fr: 'Le portail officiel des entreprises (USP) présente les moyens de paiement courants en ligne : eps, le standard commun des grandes banques autrichiennes pour le virement en ligne, PayPal, la carte, le prélèvement et la facture, très utilisée. La facture et eps sont particulièrement appréciés des clients autrichiens selon Novalnet. Le même portail rappelle que la Post autrichienne propose aussi le paiement par Nachnahme.',
        en: 'The official business portal (USP) lists the common online payment methods: eps, the shared online transfer standard of the main Austrian banks, PayPal, cards, direct debit and invoice, which is widely used. Invoice and eps are especially liked by Austrian customers according to Novalnet. The same portal notes that Austrian Post also offers payment by Nachnahme.',
      },
      {
        fr: 'Chez la Post autrichienne, la Nachnahme figure dans la grille tarifaire des colis de juillet 2026 comme option payante, ajoutée au prix d’envoi. Elle reste donc possible pour une petite boutique, mais ce n’est pas le réflexe des acheteurs en ligne : prévois de l’expliquer et de confirmer chaque commande.',
        en: 'At Austrian Post, Nachnahme appears in the July 2026 parcel price list as a paid option on top of the shipping price. It is still possible for a small store, but it is not the default for online shoppers: plan to explain it and confirm every order.',
      },
      {
        fr: 'La Post livre partout dans le pays, avec ses agences, ses partenaires, ses stations de retrait (Abholstationen) et les boîtes de réception installées dans les immeubles (Post Empfangsbox). DHL, DPD, GLS et UPS sont aussi présents. Dans les Alpes et les vallées, les délais peuvent être plus longs qu’à Vienne.',
        en: 'The Post delivers across the country, with its branches, partners, pickup stations (Abholstationen) and parcel boxes installed in apartment buildings (Post Empfangsbox). DHL, DPD, GLS and UPS are also present. In the Alps and valleys, delays can be longer than in Vienna.',
      },
      {
        fr: 'Amazon, Zalando et la place de petites annonces willhaben sont très utilisés. WhatsApp est la messagerie la plus courante, Instagram et TikTok touchent les plus jeunes. Les temps forts : le Black Friday, l’Avent et Noël avec leurs marchés, la Saint-Nicolas le 6 décembre, Pâques et la rentrée.',
        en: 'Amazon, Zalando and the classifieds site willhaben are widely used. WhatsApp is the most common messaging app, while Instagram and TikTok reach younger buyers. Key dates: Black Friday, Advent and Christmas with their markets, Saint Nicholas Day on 6 December, Easter and back to school.',
      },
    ],
    tips: [
      {
        fr: 'Sois franc : le paiement en ligne n’est pas encore proposé par Zuri en Autriche, donc pas d’eps, de PayPal ni de carte sur ta boutique Zuri. Propose le paiement à la remise en main propre, à ta propre livraison ou en Nachnahme via la Post, et écris-le clairement.',
        en: 'Be upfront: online payment is not offered by Zuri in Austria yet, so no eps, PayPal or cards on your Zuri store. Offer payment on handover, on your own delivery or by Nachnahme through the Post, and say so clearly.',
      },
      {
        fr: 'Crée des zones dans Zuri : ta ville, ton Land, le reste de l’Autriche, avec un prix et un délai pour chacune. Mets un délai plus long pour les vallées alpines si tu passes par un transporteur.',
        en: 'Create zones in Zuri: your city, your state, the rest of Austria, each with its own price and delay. Set a longer delay for alpine valleys if you use a carrier.',
      },
      {
        fr: 'Renomme les libellés du formulaire en allemand et demande l’escalier et le numéro de porte (Stiege, Tür) : à Vienne, c’est souvent indispensable dans les grands immeubles.',
        en: 'Rename the form labels in German and ask for the staircase and door number (Stiege, Tür): in Vienna, it is often essential in large buildings.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp ou par téléphone : tes closers la passent en confirmée ou injoignable dans Zuri avant l’envoi.',
        en: 'Confirm each order on WhatsApp or by phone: your closers mark it confirmed or unreachable in Zuri before shipping.',
      },
      {
        fr: 'Pour l’Avent et Noël, prépare des packs cadeaux, un compte à rebours et un code promo appliqué automatiquement au formulaire.',
        en: 'For Advent and Christmas, prepare gift bundles, a countdown timer and a promo code applied automatically to the form.',
      },
      {
        fr: 'Exporte tes commandes confirmées en CSV pour préparer tes envois à la Post et suis les retours par zone.',
        en: 'Export your confirmed orders to CSV to prepare your Post shipments and track returns per zone.',
      },
    ],
    productIdeas: [
      { fr: 'Produits d’une communauté vendus localement : épicerie, cosmétiques, mode, souvent demandés à Vienne.', en: 'Community products sold locally: groceries, cosmetics, fashion, often requested in Vienna.' },
      { fr: 'Créations artisanales : bijoux, bougies, objets en bois ou en céramique.', en: 'Handmade items: jewellery, candles, wood or ceramic objects.' },
      { fr: 'Coffrets et cadeaux pour l’Avent et Noël.', en: 'Gift boxes and presents for Advent and Christmas.' },
      { fr: 'Cosmétiques et soins naturels, souvent demandés sur Instagram.', en: 'Cosmetics and natural skin care, often requested on Instagram.' },
      { fr: 'Équipement et accessoires pour la montagne et le ski de petites marques.', en: 'Mountain and ski gear and accessories from small brands.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Autriche ?', en: 'Can I take online payments with Zuri in Austria?' },
        a: {
          fr: 'Non, le paiement en ligne n’est pas encore proposé par Zuri en Autriche : ni eps, ni PayPal, ni carte. Tu encaisses à la livraison (toi-même ou via la Nachnahme de la Post) ou à la remise en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No, online payment is not offered by Zuri in Austria yet: no eps, PayPal or cards. You collect on delivery (yourself or through the Post’s Nachnahme) or on handover. If you ask for a deposit or a bank transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Autriche ?', en: 'Which currency are my prices shown in for Austria?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose quand tu crées ta boutique en choisissant l’Autriche.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it when you create your store and pick Austria.',
        },
      },
      {
        q: { fr: 'La Post autrichienne fait-elle encore la Nachnahme ?', en: 'Does Austrian Post still do cash on delivery?' },
        a: {
          fr: 'Oui, elle figure dans sa grille tarifaire des colis comme option payante. Vérifie les conditions et le délai de reversement dans ton espace professionnel avant de la proposer.',
          en: 'Yes, it appears in its parcel price list as a paid option. Check the terms and payout time in your business account before offering it.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en allemand ?', en: 'Can I write my store in German?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button and form labels. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'USP, portail des entreprises autrichiennes : moyens de paiement dans une boutique en ligne (mars 2026)', url: 'https://www.usp.gv.at/themen/betrieb-und-umwelt/laufender-betrieb/weitere-informationen-laufender-betrieb/e-commerce-kompetenz/anleitungen-um-einen-online-shop-aufzubauen/zahlungsarten-im-onlineshop.html' },
      { label: 'Post autrichienne : grille tarifaire des colis, option Nachnahme (juillet 2026)', url: 'https://assets.post.at/-/media/Dokumente/De/Produktblaetter-Folder-Infoblaetter/Folder-Paket-Tarifblatt-01072026.pdf' },
      { label: 'Novalnet : moyens de paiement en Autriche', url: 'https://www.novalnet.com/payment-countries/austria/' },
    ],
  },
  {
    slug: 'irlande',
    iso: 'IE',
    name: { fr: 'Irlande', en: 'Ireland' },
    inName: 'en Irlande',
    region: 'europe-ouest',
    primaryLang: 'en',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Dublin', 'Cork', 'Galway', 'Limerick', 'Waterford'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Irlande : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Ireland: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Irlande : boutique rapide sur téléphone, prix en euros, commandes confirmées par WhatsApp, zones de livraison à Dublin et dans ton comté.',
      en: 'Sell online in Ireland: a fast mobile store, prices in euros, orders confirmed on WhatsApp, delivery zones in Dublin and your county.',
    },
    h1: {
      fr: 'Vendre en ligne en Irlande avec une boutique rapide',
      en: 'Sell online in Ireland with a fast store',
    },
    intro: {
      fr: 'En Irlande, on paie en ligne surtout par carte et par portefeuille mobile, et le paiement à la livraison est rare. Zuri a du sens si tu livres toi-même dans ta ville ou ton comté, si tu vends sur Instagram, TikTok ou WhatsApp, ou si tu remets les commandes en main propre. Tes prix s’affichent en euros.',
      en: 'In Ireland, people mostly pay online by card and mobile wallet, and cash on delivery is rare. Zuri makes sense if you deliver yourself in your city or county, sell on Instagram, TikTok or WhatsApp, or hand orders over in person. Your prices show in euros.',
    },
    market: [
      {
        fr: 'La carte domine : selon les données de la Banque centrale d’Irlande, plus de 66 % des paiements hors espèces du premier semestre 2025 ont été faits par carte, et les portefeuilles comme Apple Pay, Google Pay ou les applis Revolut et N26 sont très répandus. Le paiement à la livraison n’est pas une habitude des acheteurs en ligne irlandais.',
        en: 'Cards lead: according to Central Bank of Ireland data, more than 66% of non cash payments in the first half of 2025 were made by card, and wallets such as Apple Pay, Google Pay or the Revolut and N26 apps are widespread. Cash on delivery is not a habit of Irish online shoppers.',
      },
      {
        fr: 'Les Irlandais achètent beaucoup en ligne : selon Ecommerce News, 96 % des internautes ont fait un achat en ligne en 2024, et Amazon.co.uk, Shein et Tesco étaient les trois premiers vendeurs en ligne du pays cette année-là. Depuis le Brexit, les achats au Royaume-Uni peuvent entraîner des frais de douane, ce qui donne un avantage aux vendeurs installés en Irlande.',
        en: 'The Irish shop online a lot: according to Ecommerce News, 96% of internet users bought something online in 2024, and Amazon.co.uk, Shein and Tesco were the country’s top three online sellers that year. Since Brexit, buying from the UK can bring customs charges, which gives sellers based in Ireland an edge.',
      },
      {
        fr: 'An Post livre partout et propose des casiers en libre service : le client reçoit un code par SMS et a 48 heures pour retirer son colis. Des transporteurs comme DPD et GLS sont aussi présents. Pour les adresses, l’Eircode est précieux : selon Eircode, plus de 35 % des adresses irlandaises sont partagées avec au moins un autre logement, et le code à 7 caractères identifie chaque adresse.',
        en: 'An Post delivers everywhere and offers self service lockers: customers get a code by text and have 48 hours to collect their parcel. Carriers such as DPD and GLS are also present. For addresses, the Eircode is vital: according to Eircode, more than 35% of Irish addresses are shared with at least one other property, and the 7 character code identifies each address.',
      },
      {
        fr: 'WhatsApp, Instagram, TikTok et Facebook sont très utilisés, et TikTok Shop est actif dans le pays. Les temps forts : le Black Friday, Noël, la Saint-Patrick le 17 mars, la fête des mères (en mars en Irlande) et la rentrée.',
        en: 'WhatsApp, Instagram, TikTok and Facebook are widely used, and TikTok Shop is active in the country. Key dates: Black Friday, Christmas, Saint Patrick’s Day on 17 March, Mother’s Day (in March in Ireland) and back to school.',
      },
    ],
    tips: [
      {
        fr: 'Sois clair : le paiement en ligne n’est pas encore proposé par Zuri en Irlande, donc pas de carte sur ta boutique Zuri. Si ton client attend la carte, dis-le franchement et propose le paiement à la remise ou à ta propre livraison.',
        en: 'Be clear: online payment is not offered by Zuri in Ireland yet, so no cards on your Zuri store. If your customer expects to pay by card, say so openly and offer payment on handover or on your own delivery.',
      },
      {
        fr: 'Renomme un champ du formulaire en « Eircode » et rends-le obligatoire : c’est le meilleur moyen de trouver une maison à la campagne ou dans un lotissement.',
        en: 'Rename a form field to “Eircode” and make it required: it is the best way to find a house in the countryside or in an estate.',
      },
      {
        fr: 'Crée des zones par comté dans Zuri (Dublin, ton comté, le reste du pays) avec un prix et un délai pour chacune, et la livraison offerte au-dessus d’un montant.',
        en: 'Create zones by county in Zuri (Dublin, your county, the rest of the country), each with its own price and delay, and free delivery above a set amount.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp : tes closers la passent en confirmée ou injoignable dans Zuri, et tu ne te déplaces que pour les clients joignables.',
        en: 'Confirm each order on WhatsApp: your closers mark it confirmed or unreachable in Zuri, and you only travel for customers you could reach.',
      },
      {
        fr: 'Prépare le Black Friday, Noël et la Saint-Patrick avec des packs, un compte à rebours et un code promo.',
        en: 'Get ready for Black Friday, Christmas and Saint Patrick’s Day with bundles, a countdown timer and a promo code.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok pour que tes pubs apprennent à partir des commandes confirmées.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel so your ads learn from confirmed orders.',
      },
    ],
    productIdeas: [
      { fr: 'Produits d’une communauté vendus localement : épicerie, cosmétiques et mode, souvent demandés à Dublin.', en: 'Community products sold locally: groceries, cosmetics and fashion, often requested in Dublin.' },
      { fr: 'Vêtements et accessoires de petites marques irlandaises.', en: 'Clothes and accessories from small Irish brands.' },
      { fr: 'Cadeaux et coffrets pour Noël et la fête des mères.', en: 'Gifts and boxes for Christmas and Mother’s Day.' },
      { fr: 'Pâtisseries et plats faits maison, livrés dans ta ville.', en: 'Homemade pastries and dishes, delivered in your city.' },
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and skin care, often requested on Instagram and TikTok.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Irlande ?', en: 'Can I take online payments with Zuri in Ireland?' },
        a: {
          fr: 'Non, le paiement en ligne n’est pas encore proposé par Zuri en Irlande. Tu encaisses à la livraison si tu livres toi-même, ou à la remise en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No, online payment is not offered by Zuri in Ireland yet. You collect on delivery if you deliver yourself, or on handover. If you ask for a deposit or a bank transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Irlande ?', en: 'Which currency are my prices shown in for Ireland?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose quand tu crées ta boutique en choisissant l’Irlande.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it when you create your store and pick Ireland.',
        },
      },
      {
        q: { fr: 'Puis-je passer par An Post et faire payer à la livraison ?', en: 'Can I use An Post and get paid on delivery?' },
        a: {
          fr: 'An Post met surtout en avant la livraison à domicile et les casiers, pas l’encaissement à la livraison. Si tu veux ce service, vérifie directement avec An Post ou ton transporteur. Le plus simple reste de livrer toi-même dans ta zone et d’encaisser à la remise.',
          en: 'An Post mainly promotes home delivery and lockers, not cash on delivery. If you want that service, check directly with An Post or your carrier. The simplest option is still to deliver yourself in your area and collect on handover.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en Irlande ?', en: 'Who is Zuri a good fit for in Ireland?' },
        a: {
          fr: 'Pour les vendeurs qui livrent eux-mêmes dans leur ville, qui vendent via Instagram, TikTok ou WhatsApp et confirment chaque commande par message, et pour les communautés qui vendent leurs produits localement.',
          en: 'For sellers who deliver themselves in their city, sell through Instagram, TikTok or WhatsApp and confirm each order by message, and for communities selling their products locally.',
        },
      },
    ],
    sources: [
      { label: 'Guide des paiements en Irlande, d’après les données de la Banque centrale d’Irlande (2025)', url: 'https://stripe.com/resources/more/payments-in-ireland' },
      { label: 'Ecommerce News : le commerce en ligne en Irlande (décembre 2025)', url: 'https://ecommercenews.eu/ecommerce-in-europe/ecommerce-in-ireland/' },
      { label: 'An Post : casiers à colis (Parcel Lockers)', url: 'https://www.anpost.com/Post-Parcels/Receiving/Parcel-Lockers' },
      { label: 'Eircode : présentation du code postal irlandais', url: 'https://www.eircode.ie/what-is-eircode' },
    ],
  },
  {
    slug: 'luxembourg',
    iso: 'LU',
    name: { fr: 'Luxembourg', en: 'Luxembourg' },
    inName: 'au Luxembourg',
    region: 'europe-ouest',
    primaryLang: 'fr',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Luxembourg', 'Esch-sur-Alzette', 'Differdange', 'Dudelange'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne au Luxembourg : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Luxembourg: fast store and WhatsApp | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Luxembourg : boutique rapide sur téléphone, prix en euros, commandes confirmées par WhatsApp, livraison locale dans tout le Grand-Duché.',
      en: 'Sell online in Luxembourg: a fast mobile store, prices in euros, orders confirmed on WhatsApp, local delivery across the Grand Duchy.',
    },
    h1: {
      fr: 'Vendre en ligne au Luxembourg avec une boutique rapide',
      en: 'Sell online in Luxembourg with a fast store',
    },
    intro: {
      fr: 'Au Luxembourg, on paie en ligne surtout par carte et par portefeuille mobile, et le paiement à la livraison est rare. Le pays est petit : Zuri a du sens si tu livres toi-même dans tout le Grand-Duché, si tu vends sur Instagram, TikTok ou WhatsApp, ou si tu remets les commandes en main propre. Tes prix s’affichent en euros.',
      en: 'In Luxembourg, people mostly pay online by card and mobile wallet, and cash on delivery is rare. The country is small: Zuri makes sense if you deliver yourself across the Grand Duchy, sell on Instagram, TikTok or WhatsApp, or hand orders over in person. Your prices show in euros.',
    },
    market: [
      {
        fr: 'La carte bancaire et les portefeuilles comme Apple Pay et Google Pay dominent les paiements, et l’usage des espèces recule. Le paiement à la livraison n’est pas une habitude des acheteurs en ligne luxembourgeois : la plupart s’attendent à payer en ligne.',
        en: 'Bank cards and wallets such as Apple Pay and Google Pay lead payments, and cash use is declining. Cash on delivery is not a habit of Luxembourg online shoppers: most expect to pay online.',
      },
      {
        fr: 'Le marché est petit mais aisé : selon Ecommerce News, les ventes en ligne ont atteint environ 1,1 milliard d’euros en 2024, et le téléphone représentait 45,5 % du commerce en ligne cette année-là. Beaucoup d’achats partent vers des boutiques françaises, allemandes ou belges, et des sites comme Amazon et Zalando.',
        en: 'The market is small but well off: according to Ecommerce News, online sales reached about 1.1 billion euros in 2024, and phones accounted for 45.5% of e-commerce that year. Many purchases go to French, German or Belgian stores, and to sites such as Amazon and Zalando.',
      },
      {
        fr: 'Post Luxembourg livre dans tout le pays et propose PackUp : des stations ouvertes 24 heures sur 24 présentes partout dans le pays, où le colis reste disponible 7 jours, et PackUp Home pour un dépôt à l’endroit choisi par le client. Les distances sont courtes, ce qui rend la livraison par le vendeur réaliste.',
        en: 'Post Luxembourg delivers nationwide and offers PackUp: stations open 24 hours a day across the country, where the parcel stays available for 7 days, and PackUp Home for drop off at a spot the customer chooses. Distances are short, which makes delivery by the seller realistic.',
      },
      {
        fr: 'Le pays est multilingue (luxembourgeois, français, allemand, et beaucoup d’anglais et de portugais) et une grande partie des actifs sont des frontaliers venus de France, de Belgique et d’Allemagne. WhatsApp, Instagram, Facebook et TikTok sont très utilisés. Les temps forts : la Saint-Nicolas le 6 décembre, Noël, le Black Friday et la fête nationale le 23 juin.',
        en: 'The country is multilingual (Luxembourgish, French, German, and plenty of English and Portuguese), and a large share of workers commute from France, Belgium and Germany. WhatsApp, Instagram, Facebook and TikTok are widely used. Key dates: Saint Nicholas Day on 6 December, Christmas, Black Friday and the National Day on 23 June.',
      },
    ],
    tips: [
      {
        fr: 'Sois franc : le paiement en ligne n’est pas encore proposé par Zuri au Luxembourg, donc pas de carte sur ta boutique Zuri. Propose le paiement à la remise en main propre ou à ta propre livraison, et écris-le sur ta page.',
        en: 'Be upfront: online payment is not offered by Zuri in Luxembourg yet, so no cards on your Zuri store. Offer payment on handover or on your own delivery, and say so on your page.',
      },
      {
        fr: 'Écris ta boutique en français et renomme les libellés du formulaire ; ajoute une phrase en allemand ou en portugais si ta clientèle le demande.',
        en: 'Write your store in French and rename the form labels; add a line in German or Portuguese if your customers need it.',
      },
      {
        fr: 'Crée peu de zones dans Zuri : la capitale, le sud (Esch-sur-Alzette, Differdange, Dudelange), le reste du pays. Le Grand-Duché se traverse vite en voiture, et la livraison offerte au-dessus d’un montant marche bien.',
        en: 'Create few zones in Zuri: the capital, the south (Esch-sur-Alzette, Differdange, Dudelange), the rest of the country. The Grand Duchy is quick to cross by car, and free delivery above a set amount works well.',
      },
      {
        fr: 'Propose une livraison en soirée ou un retrait près du lieu de travail : beaucoup de clients travaillent dans la capitale et rentrent chez eux le soir, parfois de l’autre côté de la frontière.',
        en: 'Offer evening delivery or pickup near the workplace: many customers work in the capital and go home in the evening, sometimes across the border.',
      },
      {
        fr: 'Confirme chaque commande par WhatsApp : tes closers la passent en confirmée ou injoignable dans Zuri.',
        en: 'Confirm each order on WhatsApp: your closers mark it confirmed or unreachable in Zuri.',
      },
      {
        fr: 'Prépare la Saint-Nicolas et Noël avec des packs cadeaux, un compte à rebours et un code promo.',
        en: 'Prepare Saint Nicholas Day and Christmas with gift bundles, a countdown timer and a promo code.',
      },
    ],
    productIdeas: [
      { fr: 'Produits d’une communauté vendus localement : épicerie portugaise, africaine ou capverdienne, souvent demandée.', en: 'Community products sold locally: Portuguese, African or Cape Verdean groceries, often requested.' },
      { fr: 'Pâtisseries, plats faits maison et coffrets gourmands livrés dans la journée.', en: 'Pastries, homemade dishes and food gift boxes delivered the same day.' },
      { fr: 'Cadeaux pour la Saint-Nicolas et Noël.', en: 'Gifts for Saint Nicholas Day and Christmas.' },
      { fr: 'Cosmétiques et soins de petites marques.', en: 'Cosmetics and skin care from small brands.' },
      { fr: 'Fleurs et plantes livrées au bureau ou à domicile.', en: 'Flowers and plants delivered to the office or home.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Luxembourg ?', en: 'Can I take online payments with Zuri in Luxembourg?' },
        a: {
          fr: 'Non, le paiement en ligne n’est pas encore proposé par Zuri au Luxembourg. Tu encaisses à la livraison si tu livres toi-même, ou à la remise en main propre. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No, online payment is not offered by Zuri in Luxembourg yet. You collect on delivery if you deliver yourself, or on handover. If you ask for a deposit or a bank transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix au Luxembourg ?', en: 'Which currency are my prices shown in for Luxembourg?' },
        a: {
          fr: 'En euros (EUR). Zuri gère l’euro et le propose quand tu crées ta boutique en choisissant le Luxembourg.',
          en: 'In euros (EUR). Zuri supports the euro and suggests it when you create your store and pick Luxembourg.',
        },
      },
      {
        q: { fr: 'Puis-je livrer moi-même dans tout le pays ?', en: 'Can I deliver myself across the whole country?' },
        a: {
          fr: 'Oui, c’est souvent réaliste vu la taille du Grand-Duché. Regroupe tes livraisons par zone et par jour, et annonce des créneaux clairs. Pour les envois par la poste, Post Luxembourg propose les stations PackUp.',
          en: 'Yes, it is often realistic given the size of the Grand Duchy. Group your deliveries by zone and by day, and announce clear time slots. For postal shipments, Post Luxembourg offers PackUp stations.',
        },
      },
      {
        q: { fr: 'Dans quelle langue écrire ma boutique ?', en: 'Which language should I write my store in?' },
        a: {
          fr: 'Le français fonctionne bien pour le commerce au Luxembourg, et tu peux écrire tes fiches et libellés dans la langue de tes clients. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'French works well for commerce in Luxembourg, and you can write your product pages and labels in your customers’ language. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Guide des paiements au Luxembourg, d’après les données de la BCE (2022)', url: 'https://stripe.com/resources/more/payments-in-luxembourg' },
      { label: 'Ecommerce News : le commerce en ligne au Luxembourg', url: 'https://ecommercenews.eu/ecommerce-in-europe/ecommerce-in-luxembourg/' },
      { label: 'Post Luxembourg : PackUp, stations 24h/24 et PackUp Home', url: 'https://www.post.lu/fr/particuliers/colis-courrier/packup' },
    ],
  },
]

export const DELIVERY_W3_EUROPE_OUEST: Record<string, L10n> = {
  allemagne: {
    fr: 'En Allemagne, DHL, Hermes, DPD, GLS et UPS livrent partout, avec les Packstation de DHL et de nombreux points relais ; la Nachnahme existe encore chez DHL contre un supplément, mais elle est devenue marginale, et la livraison par le vendeur dans sa ville reste la façon la plus simple d’encaisser à la remise.',
    en: 'In Germany, DHL, Hermes, DPD, GLS and UPS deliver everywhere, with DHL Packstation lockers and many parcel shops; Nachnahme still exists at DHL for a fee, but it has become marginal, and delivering yourself in your city remains the simplest way to collect on handover.',
  },
  'pays-bas': {
    fr: 'Aux Pays-Bas, PostNL et DHL livrent vite avec beaucoup de points relais et de casiers, mais le paiement à la livraison est rare face à iDEAL ; la livraison par le vendeur à vélo ou en voiture et le retrait chez lui sont les options les plus simples pour encaisser à la remise.',
    en: 'In the Netherlands, PostNL and DHL deliver fast with many pickup points and lockers, but cash on delivery is rare next to iDEAL; delivering yourself by bike or car and pickup at your place are the simplest ways to collect on handover.',
  },
  autriche: {
    fr: 'En Autriche, la Post livre partout avec ses stations de retrait et ses boîtes de réception, et propose la Nachnahme comme option payante ; DHL, DPD et GLS sont aussi présents, et les vallées alpines demandent plus de délai.',
    en: 'In Austria, the Post delivers everywhere with its pickup stations and parcel boxes, and offers Nachnahme as a paid option; DHL, DPD and GLS are also present, and alpine valleys take longer.',
  },
  irlande: {
    fr: 'En Irlande, An Post livre partout avec des casiers en libre service, et DPD ou GLS complètent l’offre ; l’encaissement à la livraison n’est pas mis en avant, donc le plus simple est de livrer toi-même dans ta zone, en demandant toujours l’Eircode.',
    en: 'In Ireland, An Post delivers everywhere with self service lockers, and DPD or GLS add to the offer; cash on delivery is not promoted, so the simplest option is to deliver yourself in your area, always asking for the Eircode.',
  },
  luxembourg: {
    fr: 'Au Luxembourg, Post Luxembourg livre dans tout le pays avec ses stations PackUp ouvertes 24 heures sur 24 ; le pays est petit, et la livraison par le vendeur, avec encaissement à la remise, y est réaliste.',
    en: 'In Luxembourg, Post Luxembourg delivers nationwide with PackUp stations open 24 hours a day; the country is small, and delivery by the seller, with payment on handover, is realistic.',
  },
}

export const CITIES_W3_EUROPE_OUEST: CityData[] = [
  { slug: 'berlin', name: 'Berlin', country: 'allemagne', big: true, areas: ['Mitte', 'Kreuzberg', 'Friedrichshain', 'Neukölln', 'Prenzlauer Berg', 'Charlottenburg', 'Schöneberg', 'Wedding', 'Spandau', 'Steglitz'], note: { fr: 'Capitale et plus grande ville d’Allemagne, Berlin est un grand centre de jeunes marques, de créateurs et de communautés venues du monde entier.', en: 'Germany’s capital and largest city, Berlin is a major hub for young brands, creators and communities from all over the world.' }, tip: { fr: 'La ville est très étendue : regroupe tes livraisons par arrondissement (Bezirk), et pense au vélo cargo ou aux transports en commun dans les quartiers centraux où se garer est difficile.', en: 'The city is very spread out: group deliveries by district (Bezirk), and consider a cargo bike or public transport in central areas where parking is hard.' } },
  { slug: 'munich', name: 'Munich', nameEn: 'Munich', country: 'allemagne', areas: ['Altstadt', 'Maxvorstadt', 'Schwabing', 'Haidhausen', 'Sendling', 'Neuhausen', 'Bogenhausen', 'Giesing', 'Pasing', 'Moosach'], note: { fr: 'Capitale de la Bavière, Munich est l’une des villes les plus riches d’Allemagne, avec un fort pouvoir d’achat.', en: 'The capital of Bavaria, Munich is one of Germany’s wealthiest cities, with strong purchasing power.' }, tip: { fr: 'Sépare le centre (Altstadt, Maxvorstadt, Schwabing) des quartiers plus éloignés comme Pasing ou Moosach, et demande toujours le nom sur la sonnette.', en: 'Separate the centre (Altstadt, Maxvorstadt, Schwabing) from outer districts such as Pasing or Moosach, and always ask for the name on the doorbell.' } },
  { slug: 'hamburg', name: 'Hambourg', nameEn: 'Hamburg', country: 'allemagne', areas: ['Altona', 'St. Pauli', 'Eimsbüttel', 'Winterhude', 'Eppendorf', 'Barmbek', 'Wandsbek', 'Harburg', 'Bergedorf', 'Ottensen'], note: { fr: 'Deuxième ville d’Allemagne et grand port, Hambourg est un centre du commerce et de la logistique.', en: 'Germany’s second city and a major port, Hamburg is a centre of trade and logistics.' }, tip: { fr: 'L’Elbe sépare Harburg du reste de la ville : fais-en une zone à part, comme Bergedorf à l’est, avec un prix et un délai adaptés.', en: 'The Elbe separates Harburg from the rest of the city: make it a separate zone, like Bergedorf in the east, with a suitable price and delay.' } },
  { slug: 'amsterdam', name: 'Amsterdam', country: 'pays-bas', big: true, areas: ['Centrum', 'Jordaan', 'De Pijp', 'Oost', 'West', 'Noord', 'Nieuw-West', 'Zuid', 'Zuidoost', 'IJburg'], note: { fr: 'Capitale des Pays-Bas, Amsterdam est une ville très internationale, avec de nombreuses communautés et de petites marques.', en: 'The capital of the Netherlands, Amsterdam is a very international city, with many communities and small brands.' }, tip: { fr: 'Le vélo est souvent plus rapide que la voiture dans le centre : livre à vélo dans Centrum, Jordaan et De Pijp, et fais une zone à part pour Noord, de l’autre côté de l’IJ.', en: 'Bikes are often faster than cars in the centre: deliver by bike in Centrum, Jordaan and De Pijp, and make a separate zone for Noord, across the IJ.' } },
  { slug: 'rotterdam', name: 'Rotterdam', country: 'pays-bas', areas: ['Centrum', 'Kralingen', 'Delfshaven', 'Feijenoord', 'Noord', 'Hillegersberg', 'Charlois', 'IJsselmonde', 'Prins Alexander', 'Overschie'], note: { fr: 'Deuxième ville des Pays-Bas et plus grand port d’Europe, Rotterdam est une ville jeune et diverse.', en: 'The Netherlands’ second city and Europe’s largest port, Rotterdam is a young and diverse city.' }, tip: { fr: 'La Meuse coupe la ville : regroupe le sud (Feijenoord, Charlois, IJsselmonde) et le nord (Centrum, Kralingen, Noord) dans des tournées séparées.', en: 'The Maas river cuts the city: group the south (Feijenoord, Charlois, IJsselmonde) and the north (Centrum, Kralingen, Noord) into separate rounds.' } },
  { slug: 'vienna', name: 'Vienne', nameEn: 'Vienna', country: 'autriche', big: true, areas: ['Innere Stadt', 'Leopoldstadt', 'Landstraße', 'Wieden', 'Margareten', 'Mariahilf', 'Favoriten', 'Ottakring', 'Floridsdorf', 'Donaustadt'], note: { fr: 'Capitale de l’Autriche, Vienne réunit une grande partie de la population et de l’activité économique du pays.', en: 'Austria’s capital, Vienna gathers a large share of the country’s population and economic activity.' }, tip: { fr: 'Floridsdorf et Donaustadt sont de l’autre côté du Danube : fais-en une zone à part, et demande l’escalier et le numéro de porte (Stiege, Tür) dans les grands immeubles.', en: 'Floridsdorf and Donaustadt are across the Danube: make them a separate zone, and ask for the staircase and door number (Stiege, Tür) in large buildings.' } },
  { slug: 'dublin', name: 'Dublin', country: 'irlande', big: true, areas: ['Dublin 1', 'Dublin 2', 'Rathmines', 'Ranelagh', 'Drumcondra', 'Phibsborough', 'Clontarf', 'Tallaght', 'Swords', 'Blanchardstown'], note: { fr: 'Capitale de l’Irlande, Dublin concentre une grande partie de la population, des entreprises et des acheteurs en ligne du pays.', en: 'Ireland’s capital, Dublin concentrates a large share of the country’s population, businesses and online shoppers.' }, tip: { fr: 'Utilise les codes postaux Dublin 1 à 24 pour tes zones, sépare la ville des grandes banlieues comme Tallaght, Swords et Blanchardstown, et demande toujours l’Eircode.', en: 'Use the Dublin 1 to 24 postal districts for your zones, separate the city from large suburbs such as Tallaght, Swords and Blanchardstown, and always ask for the Eircode.' } },
  { slug: 'luxembourg-city', name: 'Luxembourg', nameEn: 'Luxembourg City', country: 'luxembourg', big: true, areas: ['Ville-Haute', 'Gare', 'Kirchberg', 'Limpertsberg', 'Belair', 'Bonnevoie', 'Grund', 'Cessange', 'Merl', 'Hamm'], note: { fr: 'Capitale du Grand-Duché, Luxembourg est un centre financier et européen où travaillent chaque jour de nombreux frontaliers.', en: 'The capital of the Grand Duchy, Luxembourg City is a financial and European centre where many cross border workers come every day.' }, tip: { fr: 'Le Kirchberg et la Gare concentrent les bureaux : propose une livraison au travail à midi ou en fin de journée, et évite les heures de pointe sur les routes d’accès.', en: 'Kirchberg and the Gare district concentrate offices: offer delivery at work at lunchtime or late afternoon, and avoid rush hour on access roads.' } },
]
