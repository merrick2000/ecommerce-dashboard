/**
 * Pages pays « vague 3 », Amérique du Nord : États-Unis et Canada, version « vendre en ligne sur place » (clients dans le pays).
 * Ces deux pays ont déjà une page diaspora (vendre en Afrique depuis ce pays) dans countries-w1-diaspora.ts : `localOf` relie
 * les deux pages, et le contenu ici suit un autre angle (clients locaux, livraison locale, retrait).
 * Marchés où le paiement à la livraison est rare (carte et portefeuilles dominent), même si des transporteurs nationaux proposent un
 * service contre remboursement aux entreprises. Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune
 * statistique inventée, faits vérifiés (sources), formulations prudentes. Paiement : prix en devise locale (gérée par Zuri) ;
 * paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_AMERIQUE_NORD: CountryPage[] = [
  {
    slug: 'etats-unis-local',
    iso: 'US',
    name: { fr: 'États-Unis', en: 'United States' },
    inName: 'aux États-Unis',
    region: 'amerique-nord',
    primaryLang: 'en',
    currency: { code: 'USD', label: { fr: 'dollar américain', en: 'US dollar' } },
    cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Atlanta', 'Miami'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    localOf: 'etats-unis',
    title: {
      fr: 'Vendre en ligne aux États-Unis : commandes WhatsApp | Zuri',
      en: 'Sell online in the United States: WhatsApp order store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne aux États-Unis à des clients américains : boutique rapide en dollars, commandes confirmées par message, livraison locale et retrait.',
      en: 'Sell online to customers in the United States: fast store in US dollars, orders confirmed by message, local delivery and pickup.',
    },
    h1: {
      fr: 'Vendre en ligne aux États-Unis, à des clients près de chez toi',
      en: 'Sell online in the United States, to customers near you',
    },
    intro: {
      fr: 'Aux États-Unis, presque tout le monde paie en ligne par carte ou avec un portefeuille sur téléphone, et le paiement à la livraison y est rare. Zuri a sa place si tu vends dans ta ville via Instagram, TikTok, Facebook ou WhatsApp, si tu livres toi-même ou si tes clients passent chercher leur commande : ta page se charge vite sur téléphone, tes prix s’affichent en dollars américains et chaque commande est suivie jusqu’à la remise.',
      en: 'In the United States, almost everyone pays online by card or with a phone wallet, and cash on delivery is rare. Zuri fits if you sell in your city through Instagram, TikTok, Facebook or WhatsApp, deliver yourself or let customers collect: your page loads fast on phones, your prices show in US dollars and every order is tracked until hand over.',
    },
    market: [
      {
        fr: 'Selon le Global Payments Report publié en mars 2026, l’usage direct de la carte représente 49 % des dépenses en ligne aux États-Unis en 2025, et les portefeuilles numériques 40 %. Le paiement à la livraison ne figure pas parmi les grands moyens de paiement : pour la plupart des clients américains, commander sans payer tout de suite n’est pas un réflexe.',
        en: 'According to the Global Payments Report published in March 2026, direct card use made up 49% of online spending in the United States in 2025, and digital wallets 40%. Cash on delivery is not among the main payment methods: for most American shoppers, ordering without paying right away is not a habit.',
      },
      {
        fr: 'Le contre-remboursement existe pourtant chez les transporteurs. USPS propose un service Collect on Delivery jusqu’à 1 000 dollars par colis, réglé par le destinataire en espèces, par chèque personnel ou par mandat (Domestic Mail Manual, novembre 2025). Chez UPS, le livreur accepte un mandat ou un chèque, et UPS Capital vire les fonds sur ton compte en deux à trois jours ouvrés après la livraison. Ces services sont surtout utilisés entre entreprises : pour un particulier, ils restent inhabituels.',
        en: 'Carriers do offer collect on delivery, though. USPS has a Collect on Delivery service up to 1,000 dollars per parcel, paid by the recipient in cash, by personal check or by money order (Domestic Mail Manual, November 2025). With UPS, the driver accepts a money order or a check, and UPS Capital sends the funds to your account two to three business days after delivery. These services are mostly used between businesses: for consumers, they remain unusual.',
      },
      {
        fr: 'Pour une petite marque locale, le terrain de jeu est ailleurs : Instagram, TikTok et Facebook pour se faire connaître, les messages pour répondre aux questions, puis une livraison par toi-même ou un retrait. C’est là que la confirmation de chaque commande et les zones de livraison font la différence, surtout auprès de communautés qui ont l’habitude de commander par message.',
        en: 'For a small local brand, the game is elsewhere: Instagram, TikTok and Facebook to get known, messages to answer questions, then your own delivery or a pickup. That is where confirming each order and setting delivery zones make a difference, especially with communities used to ordering by message.',
      },
      {
        fr: 'Les temps forts : Thanksgiving, le Black Friday et le Cyber Monday, Noël, la Saint-Valentin, la fête des Mères en mai, la rentrée scolaire en août et les week-ends de Memorial Day et Labor Day. La taxe de vente change selon l’État et la ville, et les prix s’affichent souvent hors taxe : renseigne-toi sur tes obligations avant de fixer tes prix.',
        en: 'Key periods: Thanksgiving, Black Friday and Cyber Monday, Christmas, Valentine’s Day, Mother’s Day in May, back to school in August and the Memorial Day and Labor Day weekends. Sales tax varies by state and city, and prices are often shown before tax: check your obligations before setting your prices.',
      },
    ],
    tips: [
      {
        fr: 'Sois franc sur le paiement : avec Zuri aux États-Unis, tes prix s’affichent en dollars américains, et le paiement en ligne n’est pas encore proposé par Zuri aux États-Unis. Si tes clients veulent payer par carte au moment de commander, Zuri n’est pas le bon outil pour eux aujourd’hui. Si un client te règle par virement, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be upfront about payment: with Zuri in the United States, your prices show in US dollars, and online payment is not offered by Zuri in the United States yet. If your customers want to pay by card when ordering, Zuri is not the right tool for them today. If a customer pays you by transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée tes zones de livraison par quartier ou par code ZIP autour de chez toi, avec un prix et un délai pour chacune, une zone « retrait » gratuite, et la livraison offerte au-dessus d’un montant pour faire monter le panier.',
        en: 'Set up delivery zones by neighborhood or ZIP code around you, with a price and delay for each, a free “pickup” zone, and free delivery above a set amount to grow the basket.',
      },
      {
        fr: 'Confirme chaque commande par SMS, appel ou WhatsApp selon les habitudes de ta clientèle. Tes closers passent la commande en confirmée ou injoignable, et tu ne prends la route que pour des clients joignables.',
        en: 'Confirm each order by text, call or WhatsApp, depending on your customers’ habits. Your closers mark orders confirmed or unreachable, and you only drive out for customers you can reach.',
      },
      {
        fr: 'Ta clientèle parle espagnol ou une autre langue ? Renomme les libellés du formulaire et écris tes fiches produit dans sa langue. Ajoute aussi un champ « numéro d’appartement (Apt) » : il évite bien des colis perdus en immeuble.',
        en: 'Do your customers speak Spanish or another language? Rename the form labels and write your product pages in their language. Also add an “Apt number” field: it saves many lost parcels in apartment buildings.',
      },
      {
        fr: 'Prépare tes packs, ton compte à rebours et tes codes promo pour Thanksgiving, le Black Friday et Noël. La popup de sortie de page peut offrir un code contre un numéro WhatsApp pour relancer plus tard.',
        en: 'Prepare your bundles, countdown timer and promo codes for Thanksgiving, Black Friday and Christmas. The exit popup can offer a code in exchange for a WhatsApp number so you can follow up later.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et cible ta zone de livraison : le pays est immense, inutile de payer des pubs vues à l’autre bout du continent.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and target your delivery area: the country is huge, no point paying for ads seen across the continent.',
      },
      {
        fr: 'Exporte tes commandes en CSV pour suivre tes ventes et tes tournées, et branche ton domaine personnalisé pour inspirer confiance aux clients qui découvrent ta marque.',
        en: 'Export your orders to CSV to track sales and rounds, and connect your custom domain to build trust with customers discovering your brand.',
      },
    ],
    productIdeas: [
      { fr: 'Plats, pâtisseries et épicerie d’une communauté, livrés ou retirés le jour même, dans le respect des règles locales.', en: 'Community dishes, cakes and groceries, delivered or collected the same day, following local rules.' },
      { fr: 'Soins capillaires, perruques et produits de beauté spécialisés, souvent demandés en message.', en: 'Hair care, wigs and specialised beauty products, often requested by message.' },
      { fr: 'Vêtements et accessoires de petites marques locales, souvent découverts sur TikTok et Instagram.', en: 'Clothes and accessories from small local brands, often discovered on TikTok and Instagram.' },
      { fr: 'Fleurs, ballons et coffrets cadeaux livrés dans ta ville pour la Saint-Valentin et la fête des Mères.', en: 'Flowers, balloons and gift boxes delivered in your city for Valentine’s Day and Mother’s Day.' },
      { fr: 'Produits faits main (bougies, bijoux, déco), vendus avec retrait ou remise en main propre.', en: 'Handmade goods (candles, jewellery, decor), sold with pickup or hand delivery.' },
      { fr: 'Tissus et tenues traditionnelles pour les fêtes et les mariages d’une communauté.', en: 'Fabrics and traditional outfits for a community’s celebrations and weddings.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri aux États-Unis ?', en: 'Can I take online payments with Zuri in the United States?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri aux États-Unis. Ton client paie à la réception quand tu livres toi-même, à la remise en main propre ou au retrait. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in the United States yet. Customers pay on receipt when you deliver yourself, on hand over or at pickup. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars américains (USD). Zuri gère cette devise pour tes prix, tes frais de livraison et tes packs.',
          en: 'In US dollars (USD). Zuri supports this currency for your prices, delivery fees and bundles.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il aux États-Unis ?', en: 'Does cash on delivery exist in the United States?' },
        a: {
          fr: 'Oui, mais il est rare. USPS et UPS proposent un service contre remboursement aux expéditeurs, avec des frais et des conditions (chèque, mandat, plafond chez USPS). Pour les particuliers, la carte et les portefeuilles dominent largement. Avec Zuri, le paiement à la réception marche surtout quand tu livres toi-même ou que le client vient chercher sa commande.',
          en: 'Yes, but it is rare. USPS and UPS offer a collect on delivery service to shippers, with fees and conditions (check, money order, a cap at USPS). For consumers, cards and wallets lead by far. With Zuri, payment on receipt works best when you deliver yourself or the customer collects the order.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens aux États-Unis ?', en: 'Who is Zuri a good fit for in the United States?' },
        a: {
          fr: 'Pour le vendeur qui livre dans sa ville, qui vend via Instagram, TikTok, Facebook ou WhatsApp, qui confirme chaque commande par message ou qui propose le retrait, par exemple pour des produits d’une communauté vendus localement. Pour une boutique qui doit encaisser la carte en ligne dans tout le pays, Zuri n’est pas adapté aujourd’hui.',
          en: 'For sellers who deliver in their city, sell through Instagram, TikTok, Facebook or WhatsApp, confirm each order by message or offer pickup, for example community products sold locally. For a store that must take card payments online nationwide, Zuri is not a fit today.',
        },
      },
      {
        q: { fr: 'Et si je veux vendre en Afrique depuis les États-Unis ?', en: 'What if I want to sell in Africa from the United States?' },
        a: {
          fr: 'C’est un autre usage de Zuri, expliqué sur notre page dédiée à la vente en Afrique depuis les États-Unis.',
          en: 'That is a different way to use Zuri, explained on our page about selling in Africa from the United States.',
        },
      },
    ],
    sources: [
      { label: 'Global Payments : la génération Z accélère le passage de la carte aux portefeuilles, chiffres du Global Payments Report (31 mars 2026)', url: 'https://investors.globalpayments.com/news-events/press-releases/detail/504/gen-z-driving-the-shift-from-cards-to-digital-wallets-new' },
      { label: 'USPS : Domestic Mail Manual, section 503 (Collect on Delivery), version du 3 novembre 2025', url: 'https://pe.usps.com/Archive/NHTML/DMMArchive20251103/503.htm' },
      { label: 'UPS Capital : services C.O.D. (encaissement à la livraison) pour les expéditeurs', url: 'https://cod.ups.com' },
    ],
  },
  {
    slug: 'canada-local',
    iso: 'CA',
    name: { fr: 'Canada', en: 'Canada' },
    inName: 'au Canada',
    region: 'amerique-nord',
    primaryLang: 'en',
    currency: { code: 'CAD', label: { fr: 'dollar canadien', en: 'Canadian dollar' } },
    cities: ['Toronto', 'Montréal', 'Vancouver', 'Calgary', 'Ottawa', 'Québec'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    localOf: 'canada',
    title: {
      fr: 'Vendre en ligne au Canada : boutique rapide en dollars | Zuri',
      en: 'Sell online in Canada: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Canada à des clients canadiens : boutique rapide en dollars canadiens, en français ou en anglais, commandes confirmées, livraison et retrait.',
      en: 'Sell online to customers in Canada: fast store in Canadian dollars, in English or French, confirmed orders, local delivery and pickup.',
    },
    h1: {
      fr: 'Vendre en ligne au Canada, en français comme en anglais',
      en: 'Sell online in Canada, in English and in French',
    },
    intro: {
      fr: 'Au Canada, on paie surtout par carte, et on s’envoie de l’argent par virement Interac. Le paiement à la livraison existe chez Postes Canada, mais il reste rare et le client doit payer au comptoir du bureau de poste. Zuri a du sens si tu vends dans ta ville via Instagram, TikTok, Facebook ou WhatsApp, si tu livres toi-même ou si tes clients passent chercher leur commande : ta boutique se charge vite, tes prix s’affichent en dollars canadiens et tu l’écris en français, en anglais ou dans les deux langues.',
      en: 'In Canada, people mostly pay by card, and send each other money by Interac transfer. Cash on delivery exists with Canada Post, but it is rare and customers must pay at the post office counter. Zuri makes sense if you sell in your city through Instagram, TikTok, Facebook or WhatsApp, deliver yourself or let customers collect: your store loads fast, your prices show in Canadian dollars and you can write it in English, French or both.',
    },
    market: [
      {
        fr: 'Selon le rapport annuel de Paiements Canada publié en octobre 2025, la carte de crédit représente un paiement sur trois en 2024 et l’argent liquide 11 % du volume des paiements, tandis que les virements en ligne, comme le virement Interac, sont ceux qui progressent le plus. Le même rapport indique que 60 % des Canadiens font un achat en ligne au cours d’un mois donné.',
        en: 'According to Payments Canada’s annual report published in October 2025, credit cards made up one in three payments in 2024 and cash 11% of payment volume, while online transfers such as Interac e-Transfer grew the most. The same report says 60% of Canadians make an online purchase in any given month.',
      },
      {
        fr: 'Le commerce en ligne reste une part modeste du commerce de détail : environ 6 % des ventes en 2024 selon Paiements Canada, et 6,0 % en octobre 2025 selon Statistique Canada. Beaucoup d’achats se font encore en magasin, et la proximité compte : la livraison locale et le retrait ont donc leur place.',
        en: 'Online shopping is still a modest share of retail: about 6% of sales in 2024 according to Payments Canada, and 6.0% in October 2025 according to Statistics Canada. Many purchases still happen in store, and being close matters: local delivery and pickup have their place.',
      },
      {
        fr: 'Postes Canada propose un service de contre-remboursement (COD) : l’expéditeur paie des frais de 7,25 dollars en plus de l’envoi, le destinataire règle au comptoir du bureau de poste (pas à la porte ni en ligne), et l’argent est reversé par chèque ou virement électronique. Le plafond est de 999,99 dollars sans contrat commercial et de 5 000 dollars avec contrat. Postes Canada installe aussi des casiers à colis dans les immeubles et propose FlexDelivery, qui permet de recevoir ses colis dans le bureau de poste de son choix.',
        en: 'Canada Post offers a Collect on Delivery (COD) service: the sender pays a 7.25 dollar fee on top of shipping, the recipient pays at the post office counter (not at the door or online), and the money is sent back by cheque or electronic transfer. The limit is 999.99 dollars without a commercial contract and 5,000 dollars with one. Canada Post also installs parcel lockers in buildings and offers FlexDelivery, which lets customers receive parcels at the post office of their choice.',
      },
      {
        fr: 'Les temps forts : le Black Friday, Noël et le Boxing Day, la Saint-Valentin, la fête des Mères en mai, l’Action de grâce en octobre et la rentrée. Au Québec, le français est la langue des clients : écris ta boutique en français et renseigne-toi sur les règles de la Charte de la langue française pour le commerce. L’hiver et les grandes distances rallongent aussi les délais hors des centres urbains.',
        en: 'Key periods: Black Friday, Christmas and Boxing Day, Valentine’s Day, Mother’s Day in May, Thanksgiving in October and back to school. In Quebec, French is the customers’ language: write your store in French and check the Charter of the French Language rules for business. Winter and long distances also add delay outside urban centres.',
      },
    ],
    tips: [
      {
        fr: 'Sois franc sur le paiement : avec Zuri au Canada, tes prix s’affichent en dollars canadiens, et le paiement en ligne n’est pas encore proposé par Zuri au Canada. Si un client préfère payer par virement Interac, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be upfront about payment: with Zuri in Canada, your prices show in Canadian dollars, and online payment is not offered by Zuri in Canada yet. If a customer prefers to pay by Interac e-Transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Écris ta boutique dans la langue de tes clients : renomme les libellés du formulaire en français pour le Québec, en anglais ailleurs. Le contenu de ta boutique peut être rédigé dans n’importe quelle langue, et l’administration de Zuri est en français et en anglais.',
        en: 'Write your store in your customers’ language: rename form labels in French for Quebec, in English elsewhere. Your store content can be written in any language, and Zuri’s admin is in French and English.',
      },
      {
        fr: 'Crée tes zones de livraison par quartier ou par début de code postal, avec un prix et un délai pour chacune, une zone « retrait » gratuite, et la livraison offerte au-dessus d’un montant.',
        en: 'Set up delivery zones by neighbourhood or postal code prefix, with a price and delay for each, a free “pickup” zone, and free delivery above a set amount.',
      },
      {
        fr: 'Confirme chaque commande par SMS, appel ou WhatsApp avant de partir, surtout l’hiver quand chaque trajet compte. Tes closers passent la commande en confirmée ou injoignable.',
        en: 'Confirm each order by text, call or WhatsApp before you leave, especially in winter when every trip counts. Your closers mark orders confirmed or unreachable.',
      },
      {
        fr: 'Si tu utilises le COD de Postes Canada, préviens ton client qu’il devra payer au comptoir du bureau de poste, et intègre les frais de 7,25 dollars dans ton prix ou ta zone de livraison.',
        en: 'If you use Canada Post COD, tell your customer they will pay at the post office counter, and include the 7.25 dollar fee in your price or delivery zone.',
      },
      {
        fr: 'Prépare tes packs, ton compte à rebours et tes codes promo pour le Black Friday, Noël et le Boxing Day, et active la relance des paniers abandonnés.',
        en: 'Prepare your bundles, countdown timer and promo codes for Black Friday, Christmas and Boxing Day, and turn on abandoned cart reminders.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et cible ta ville ou ta région : tes pubs travaillent pour la zone où tu livres vraiment.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and target your city or region: your ads work for the area you really deliver to.',
      },
    ],
    productIdeas: [
      { fr: 'Plats, pâtisseries et épicerie d’une communauté, livrés ou retirés le jour même, dans le respect des règles d’hygiène.', en: 'Community dishes, cakes and groceries, delivered or collected the same day, following food safety rules.' },
      { fr: 'Soins capillaires et produits de beauté spécialisés, souvent demandés en message.', en: 'Specialised hair care and beauty products, often requested by message.' },
      { fr: 'Vêtements chauds et accessoires d’hiver de petites marques locales.', en: 'Warm clothes and winter accessories from small local brands.' },
      { fr: 'Produits faits main (bougies, savons, bijoux), vendus avec retrait ou remise en main propre.', en: 'Handmade goods (candles, soaps, jewellery), sold with pickup or hand delivery.' },
      { fr: 'Fleurs et coffrets cadeaux livrés dans ta ville pour la Saint-Valentin, la fête des Mères et Noël.', en: 'Flowers and gift boxes delivered in your city for Valentine’s Day, Mother’s Day and Christmas.' },
      { fr: 'Tissus et tenues traditionnelles pour les fêtes et les mariages d’une communauté.', en: 'Fabrics and traditional outfits for a community’s celebrations and weddings.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Canada ?', en: 'Can I take online payments with Zuri in Canada?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri au Canada. Ton client paie à la réception quand tu livres toi-même, au retrait, ou au bureau de poste si tu utilises le COD de Postes Canada. Si tu demandes un acompte ou un virement Interac, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Canada yet. Customers pay on receipt when you deliver yourself, at pickup, or at the post office if you use Canada Post COD. If you ask for a deposit or an Interac e-Transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars canadiens (CAD). Zuri gère cette devise pour tes prix, tes frais de livraison et tes packs.',
          en: 'In Canadian dollars (CAD). Zuri supports this currency for your prices, delivery fees and bundles.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il au Canada ?', en: 'Does cash on delivery exist in Canada?' },
        a: {
          fr: 'Oui, Postes Canada propose un contre-remboursement, mais le client paie au comptoir du bureau de poste, pas à sa porte, et l’expéditeur paie des frais. Il reste rare face à la carte et au virement Interac. Avec Zuri, le paiement à la réception marche surtout quand tu livres toi-même ou que le client vient chercher sa commande.',
          en: 'Yes, Canada Post offers collect on delivery, but customers pay at the post office counter, not at their door, and the sender pays a fee. It remains rare next to cards and Interac e-Transfer. With Zuri, payment on receipt works best when you deliver yourself or the customer collects the order.',
        },
      },
      {
        q: { fr: 'Puis-je faire ma boutique en français et en anglais ?', en: 'Can I run my store in English and French?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, texte du bouton d’achat et libellés du formulaire s’écrivent dans la langue de ton choix. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button text and form labels can be written in the language you choose. Zuri’s admin interface is in French and English.',
        },
      },
      {
        q: { fr: 'Et si je veux vendre en Afrique depuis le Canada ?', en: 'What if I want to sell in Africa from Canada?' },
        a: {
          fr: 'C’est un autre usage de Zuri, expliqué sur notre page dédiée à la vente en Afrique depuis le Canada.',
          en: 'That is a different way to use Zuri, explained on our page about selling in Africa from Canada.',
        },
      },
    ],
    sources: [
      { label: 'Paiements Canada : 12 200 milliards de dollars de paiements en 2024, la carte de crédit représente un paiement sur trois (2 octobre 2025)', url: 'https://www.payments.ca/insights/research/canada-reaches-122-trillion-payment-transactions-2024-credit-cards-accounting-1-3' },
      { label: 'Statistique Canada : commerce de détail, octobre 2025 (publié le 19 décembre 2025)', url: 'https://www.statcan.gc.ca/o1/en/app/8858-retail-trade-october-2025' },
      { label: 'Postes Canada : envoyer ou recevoir un colis contre remboursement (COD)', url: 'https://www.canadapost-postescanada.ca/cpc/en/support/kb/sending/general-information/how-to-send-and-receive-collect-on-delivery' },
      { label: 'Postes Canada : casiers à colis dans les immeubles', url: 'https://www.canadapost-postescanada.ca/cpc/en/personal/mailboxes-and-lockers/parcel-lockers.page' },
      { label: 'Postes Canada : FlexDelivery, plus de choix pour tes clients (blogue entreprises)', url: 'https://www.canadapost.ca/blogs/business/ecommerce/flexdelivery-offering-your-customers-more-convenience-and-control/' },
    ],
  },
]

export const DELIVERY_W3_AMERIQUE_NORD: Record<string, L10n> = {
  'etats-unis-local': {
    fr: 'Aux États-Unis, USPS et UPS proposent un service contre remboursement aux expéditeurs (chèque ou mandat), mais il reste inhabituel pour les particuliers ; pour une petite boutique locale, le paiement à la réception passe surtout par ta propre livraison ou le retrait.',
    en: 'In the United States, USPS and UPS offer collect on delivery to shippers (check or money order), but it remains unusual for consumers; for a small local store, payment on receipt mostly works through your own delivery or pickup.',
  },
  'canada-local': {
    fr: 'Au Canada, Postes Canada livre partout et propose un contre-remboursement payé au comptoir du bureau de poste, des casiers à colis et FlexDelivery ; le paiement à la livraison reste rare, et l’hiver comme les distances rallongent les délais hors des villes.',
    en: 'In Canada, Canada Post delivers nationwide and offers collect on delivery paid at the post office counter, parcel lockers and FlexDelivery; cash on delivery remains rare, and winter and distances add delay outside cities.',
  },
}

export const CITIES_W3_AMERIQUE_NORD: CityData[] = [
  { slug: 'new-york', name: 'New York', country: 'etats-unis-local', big: true, areas: ['Manhattan', 'Harlem', 'Brooklyn', 'Williamsburg', 'Queens', 'Flushing', 'Long Island City', 'Bronx', 'Staten Island'], note: { fr: 'Première ville et capitale économique des États-Unis, New York réunit dans ses cinq arrondissements un immense marché et de nombreuses communautés.', en: 'The largest city and economic capital of the United States, New York gathers a huge market and many communities across its five boroughs.' }, tip: { fr: 'Fais une zone par arrondissement : la voiture y est lente et le stationnement difficile, donc livre à vélo ou en transports quand c’est possible, et demande toujours le numéro d’appartement et le code d’entrée.', en: 'Make one zone per borough: driving is slow and parking is hard, so deliver by bike or transit when you can, and always ask for the apartment number and the entry code.' } },
  { slug: 'houston', name: 'Houston', country: 'etats-unis-local', areas: ['Downtown', 'Midtown', 'Montrose', 'The Heights', 'Galleria', 'Third Ward', 'Alief', 'Sugar Land', 'Katy', 'Pearland'], note: { fr: 'Plus grande ville du Texas et grand centre de l’énergie, Houston est une métropole très étendue et très diverse.', en: 'Texas’s largest city and a major energy hub, Houston is a very spread out and very diverse metro area.' }, tip: { fr: 'Tout se fait en voiture et les distances sont longues : fais une zone pour l’intérieur de la boucle 610, une pour le reste de la ville et une plus chère pour les banlieues comme Katy, Sugar Land ou Pearland.', en: 'Everything happens by car and distances are long: make one zone inside the 610 Loop, one for the rest of the city and a pricier one for suburbs such as Katy, Sugar Land or Pearland.' } },
  { slug: 'toronto', name: 'Toronto', country: 'canada-local', big: true, areas: ['Downtown', 'North York', 'Scarborough', 'Etobicoke', 'East York', 'York', 'Mississauga', 'Brampton', 'Markham', 'Vaughan'], note: { fr: 'Première ville et capitale économique du Canada, Toronto et sa grande région concentrent une population très nombreuse et très diverse.', en: 'Canada’s largest city and economic capital, Toronto and its greater area are home to a very large and diverse population.' }, tip: { fr: 'Sépare la ville de Toronto des villes voisines du Grand Toronto (Mississauga, Brampton, Markham, Vaughan) dans tes zones, et prévois plus de délai l’hiver.', en: 'Separate the City of Toronto from neighbouring GTA cities (Mississauga, Brampton, Markham, Vaughan) in your zones, and allow more delay in winter.' } },
  { slug: 'montreal', name: 'Montréal', nameEn: 'Montreal', country: 'canada-local', areas: ['Ville-Marie', 'Le Plateau-Mont-Royal', 'Rosemont', 'Villeray', 'Côte-des-Neiges', 'Hochelaga-Maisonneuve', 'Verdun', 'Saint-Laurent', 'Laval', 'Longueuil'], note: { fr: 'Deuxième ville du Canada et métropole du Québec, Montréal est un grand marché francophone où vivent de nombreuses communautés.', en: 'Canada’s second city and Quebec’s metropolis, Montreal is a large French speaking market with many communities.' }, tip: { fr: 'L’île est reliée à Laval et à la Rive-Sud par des ponts souvent chargés : fais des zones séparées pour l’île, Laval et Longueuil, et écris ta boutique en français.', en: 'The island connects to Laval and the South Shore by often busy bridges: make separate zones for the island, Laval and Longueuil, and write your store in French.' } },
]
