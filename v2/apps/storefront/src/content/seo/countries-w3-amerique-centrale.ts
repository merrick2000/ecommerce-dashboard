/**
 * Pages pays « vague 3 », Amérique centrale et Caraïbes : République dominicaine, Costa Rica, Panama, Honduras,
 * Salvador, Nicaragua. Marchés où le paiement à la livraison (contra entrega) reste courant, à côté de la carte
 * et des virements instantanés. Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji,
 * aucune statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison via le vendeur ou une société de
 * livraison qui encaisse ; paiement en ligne pas encore proposé dans ces pays.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

const BOXFUL = { label: 'El Financiero (Costa Rica) : Boxful, envois et paiement à la livraison pour les petites entreprises en Amérique centrale (février 2026)', url: 'https://www.elfinancierocr.com/tecnologia/si-usted-tiene-una-pyme-y-vende-en-linea-puede/P3Z5MRDCZ5H4BBNTJ5RVF4WHWA/story/' }
const DROPI = { label: 'Dropi : pays couverts et paiement contre remboursement (novembre 2026)', url: 'https://dropi.co/' }

export const COUNTRIES_W3_AMERIQUE_CENTRALE: CountryPage[] = [
  {
    slug: 'republique-dominicaine',
    iso: 'DO',
    name: { fr: 'République dominicaine', en: 'Dominican Republic' },
    inName: 'en République dominicaine',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'DOP', label: { fr: 'peso dominicain', en: 'Dominican peso' } },
    cities: ['Saint-Domingue', 'Santiago de los Caballeros', 'La Romana', 'San Pedro de Macorís', 'Puerto Plata', 'San Francisco de Macorís'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en République dominicaine : contra entrega | Zuri',
      en: 'Sell online in the Dominican Republic: cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en République dominicaine : boutique gratuite en pesos, paiement à la livraison, confirmation WhatsApp, zones à Saint-Domingue et Santiago.',
      en: 'Sell online in the Dominican Republic: free store in pesos, cash on delivery, WhatsApp confirmation and delivery zones in Santo Domingo and Santiago.',
    },
    h1: {
      fr: 'Vendre en ligne en République dominicaine, de Saint-Domingue à Santiago',
      en: 'Sell online in the Dominican Republic, from Santo Domingo to Santiago',
    },
    intro: {
      fr: 'En République dominicaine, beaucoup d’acheteurs préfèrent encore payer à la réception, et les ventes se jouent sur le téléphone, entre Facebook, Instagram et WhatsApp. Avec Zuri, tu montes une boutique rapide en espagnol, tes prix s’affichent en pesos dominicains et ton équipe confirme chaque commande avant la livraison.',
      en: 'In the Dominican Republic, many shoppers still prefer to pay on receipt, and sales happen on the phone, across Facebook, Instagram and WhatsApp. With Zuri, you build a fast store in Spanish, your prices show in Dominican pesos and your team confirms each order before delivery.',
    },
    market: [
      {
        fr: 'Selon une étude de PCMI citée par elDinero en août 2025, sept adultes dominicains sur dix achètent en ligne. Le même article cite la dépendance au paiement contra entrega parmi les défis du secteur : une partie des clients se méfie du paiement numérique ou n’a pas de carte, et le paiement à la réception lui donne un sentiment de contrôle en cas de problème.',
        en: 'According to a PCMI study quoted by elDinero in August 2025, seven in ten Dominican adults shop online. The same article lists reliance on contra entrega (cash on delivery) among the sector’s challenges: some customers distrust digital payment or have no card, and paying on receipt gives them a sense of control if something goes wrong.',
      },
      {
        fr: 'Le pays se connecte surtout par le mobile. D’après le rapport e-País de l’ICEX (2023), 87 % de la population utilise son téléphone pour aller sur internet, et 77 % des internautes ont un compte sur les réseaux sociaux, Facebook en tête. Une page de vente légère, qui s’ouvre vite en 4G, compte donc beaucoup.',
        en: 'The country goes online mostly through mobile. According to ICEX’s e-País report (2023), 87% of the population uses a phone to access the internet, and 77% of internet users have a social media account, led by Facebook. A light sales page that opens quickly on 4G matters a lot.',
      },
      {
        fr: 'Côté livraison, des réseaux nationaux comme Domex couvrent tout le pays, avec plus de 70 agences et casiers selon l’entreprise, et proposent l’intégration avec les boutiques en ligne. Les experts cités par elDinero pointent encore des délais difficiles à tenir et des zones rurales compliquées à desservir. Pour le paiement à la livraison, beaucoup de vendeurs livrent eux-mêmes ou passent par un service de messagerie local qui encaisse : demande les conditions et le délai de reversement avant de lancer.',
        en: 'For delivery, national networks such as Domex cover the whole country, with more than 70 offices and lockers according to the company, and offer integration with online stores. Experts quoted by elDinero still point to delivery times that are hard to meet and rural areas that are difficult to serve. For cash on delivery, many sellers deliver themselves or use a local messenger service that collects: ask about terms and payout delay before you launch.',
      },
      {
        fr: 'Les adresses se donnent par secteur, rue, numéro et souvent une référence. Les temps forts : la fête des mères (le dernier dimanche de mai), le Black Friday, et décembre, quand les salariés touchent la regalía pascual (le double salaire de fin d’année) avant Noël.',
        en: 'Addresses are given by sector, street, number and often a reference point. Peak moments: Mother’s Day (the last Sunday of May), Black Friday, and December, when employees receive the regalía pascual (the year end double salary) before Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta page en espagnol : bouton (« Pedir ahora, paga al recibir »), libellés (Nombre, Teléfono WhatsApp, Provincia, Sector, Dirección, Referencia) et fiche produit avec le prix en pesos. Tu renommes les libellés comme tu veux dans Zuri.',
        en: 'Write your page in Spanish: button (“Pedir ahora, paga al recibir”), labels (Nombre, Teléfono WhatsApp, Provincia, Sector, Dirección, Referencia) and a product page priced in pesos. You rename labels as you like in Zuri.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en pesos dominicains et tu encaisses à la livraison, toi-même ou par le livreur qui te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri en République dominicaine. Si un client paie un acompte par virement, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Payment: your prices show in Dominican pesos and you collect cash on delivery, yourself or through a courier who pays you back. Online payment is not offered by Zuri in the Dominican Republic yet. If a customer pays a deposit by transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée tes zones de livraison : Distrito Nacional, Santo Domingo Este, Oeste et Norte, Santiago, puis une zone « provinces » avec un prix et un délai plus élevés. Tu peux offrir la livraison au-dessus d’un montant.',
        en: 'Set up your delivery zones: Distrito Nacional, Santo Domingo Este, Oeste and Norte, Santiago, then a “provinces” zone with a higher price and delay. You can offer free delivery above a set amount.',
      },
      {
        fr: 'Ajoute tes closers dans Zuri : ils reçoivent les commandes, appellent ou écrivent sur WhatsApp et les passent en confirmée ou injoignable. Tu ne fais partir que les colis qui ont de bonnes chances d’être payés.',
        en: 'Add your closers in Zuri: they receive orders, call or message on WhatsApp and mark them confirmed or unreachable. You only send parcels that are likely to be paid for.',
      },
      {
        fr: 'Prépare la période de la regalía pascual : packs de 2 ou 3 pièces, code promo et compte à rebours honnête. La popup de ventes récentes rassure les clients qui ne te connaissent pas encore.',
        en: 'Get ready for the regalía pascual period: 2 or 3 piece bundles, a promo code and an honest countdown. The recent sales popup reassures customers who do not know you yet.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et active la relance des paniers abandonnés pour récupérer les clients qui hésitent.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and turn on abandoned cart recovery to win back hesitant customers.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins personnels, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and personal care, often requested on Instagram and TikTok.' },
      { fr: 'Mode, chaussures et accessoires.', en: 'Fashion, shoes and accessories.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Gadgets de cuisine et de maison faciles à montrer en vidéo.', en: 'Kitchen and home gadgets that are easy to show on video.' },
      { fr: 'Cadeaux pour la fête des mères et Noël.', en: 'Gifts for Mother’s Day and Christmas.' },
      { fr: 'Produits pour la plage et l’été toute l’année : sacs, ventilateurs portables, protection solaire.', en: 'Beach and summer products all year round: bags, portable fans, sun care.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en République dominicaine ?', en: 'Can I take online payments with Zuri in the Dominican Republic?' },
        a: {
          fr: 'Non, pas pour l’instant. Le paiement en ligne n’est pas encore proposé par Zuri en République dominicaine. Tu encaisses à la livraison, toi-même ou via un livreur ou une société de messagerie qui encaisse et te reverse l’argent. Si tu demandes un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now. Online payment is not offered by Zuri in the Dominican Republic yet. You collect cash on delivery, yourself or through a courier or messenger company that collects and pays you back. If you ask for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En pesos dominicains (DOP). Zuri gère cette devise et te la propose quand tu crées ta boutique pour la République dominicaine.',
          en: 'In Dominican pesos (DOP). Zuri supports this currency and suggests it when you create your store for the Dominican Republic.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant en République dominicaine ?', en: 'Is cash on delivery common in the Dominican Republic?' },
        a: {
          fr: 'Oui. La presse économique dominicaine cite la dépendance au paiement contra entrega comme une réalité du secteur, liée à la méfiance envers le paiement numérique et à l’accès limité aux cartes pour une partie de la population.',
          en: 'Yes. The Dominican business press describes reliance on contra entrega as a reality of the sector, linked to distrust of digital payment and limited access to cards for part of the population.',
        },
      },
      {
        q: { fr: 'Puis-je livrer dans tout le pays depuis Saint-Domingue ?', en: 'Can I deliver nationwide from Santo Domingo?' },
        a: {
          fr: 'Oui, avec un réseau national comme Domex ou une messagerie locale. Crée une zone « provinces » avec un délai plus long, et vérifie avec ton transporteur s’il encaisse à la livraison et à quel prix.',
          en: 'Yes, with a national network such as Domex or a local messenger service. Create a “provinces” zone with a longer delay, and check with your carrier whether it collects cash on delivery and at what price.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit ?', en: 'Is Zuri free?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission. Tu paies ta pub, ta livraison et l’éventuelle commission d’encaissement de ton livreur.',
          en: 'Zuri is free during launch, with 0% commission. You pay for your ads, delivery and any collection fee from your courier.',
        },
      },
    ],
    sources: [
      { label: 'elDinero : le commerce électronique dominicain face aux défis logistiques et à la dépendance au paiement contra entrega (août 2025)', url: 'https://eldinero.com.do/334385/comercio-electronico-dominicano-avanza-sorteando-retos-logisticos-y-fiscales/' },
      { label: 'ICEX, Oficina Económica de España en Santo Domingo : rapport e-País sur le commerce électronique en République dominicaine (2023)', url: 'https://www.icex.es/content/dam/icex/centros/republica-dominicana/documentos/2023/informe-e-pais-comercio-electronico-republica-dominicana-2023-resumen.pdf' },
      { label: 'Domex : réseau d’agences et de casiers, solutions pour les boutiques en ligne', url: 'https://www.domex.do/en' },
    ],
  },
  {
    slug: 'costa-rica',
    iso: 'CR',
    name: { fr: 'Costa Rica', en: 'Costa Rica' },
    inName: 'au Costa Rica',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'CRC', label: { fr: 'colón costaricien', en: 'Costa Rican colón' } },
    cities: ['San José', 'Alajuela', 'Heredia', 'Cartago', 'Liberia', 'Limón'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Costa Rica : boutique rapide en colones | Zuri',
      en: 'Sell online in Costa Rica: fast store in colones | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Costa Rica : boutique gratuite en colones, paiement à la livraison, commandes WhatsApp confirmées et zones dans la Gran Área Metropolitana.',
      en: 'Sell online in Costa Rica: free store in colones, cash on delivery, WhatsApp orders confirmed by your team and zones across the Greater Metropolitan Area.',
    },
    h1: {
      fr: 'Vendre en ligne au Costa Rica, de San José à toute la Vallée centrale',
      en: 'Sell online in Costa Rica, from San José across the Central Valley',
    },
    intro: {
      fr: 'Au Costa Rica, la carte et SINPE Móvil sont partout, mais beaucoup d’acheteurs paient encore au moment de recevoir leur colis. Avec Zuri, tu montes une boutique rapide en espagnol, tes prix s’affichent en colones, tes clients commandent en 30 secondes et ton équipe confirme sur WhatsApp avant l’envoi.',
      en: 'In Costa Rica, cards and SINPE Móvil are everywhere, but many shoppers still pay when the parcel arrives. With Zuri, you build a fast store in Spanish, your prices show in colones, customers order in 30 seconds and your team confirms on WhatsApp before shipping.',
    },
    market: [
      {
        fr: 'Selon la première enquête sur le commerce électronique réalisée par l’Université du Costa Rica pour le ministère de l’Économie (MEIC), relayée par CR Hoy en septembre 2022, 41,1 % des acheteurs en ligne paient le total seulement à la livraison, et 25,8 % paient une partie d’avance puis le reste à la réception. Parmi les moyens utilisés, la carte arrive en tête (78 %), juste devant SINPE Móvil (73 %).',
        en: 'According to the first e-commerce survey carried out by the University of Costa Rica for the Ministry of Economy (MEIC), reported by CR Hoy in September 2022, 41.1% of online shoppers pay the full amount only on delivery, and 25.8% pay part upfront and the rest on receipt. Among the methods used, cards come first (78%), just ahead of SINPE Móvil (73%).',
      },
      {
        fr: 'SINPE Móvil est le système de paiement instantané par numéro de téléphone de la Banque centrale du Costa Rica. Le client peut aussi payer par SINPE Móvil au moment de la réception, plutôt qu’en espèces : certaines plateformes de livraison l’acceptent, et s’il te paie directement, ce virement arrive sur ton propre compte, en dehors de Zuri.',
        en: 'SINPE Móvil is the Central Bank of Costa Rica’s instant payment system, using phone numbers. Customers can also pay by SINPE Móvil on receipt, rather than in cash: some delivery platforms accept it, and if they pay you directly, the transfer goes to your own account, outside Zuri.',
      },
      {
        fr: 'Correos de Costa Rica, avec son service Pymexpress pour les petites entreprises, est très utilisé par les vendeurs en ligne : selon Correos, cité par El Financiero, les envois de messagerie sont passés de 33 503 en 2017 à 2,2 millions en 2024. Des plateformes comme Boxful, arrivée en décembre 2025, permettent au client de payer le livreur en espèces, par carte ou par SINPE Móvil, puis reversent l’argent au vendeur. Dropi, qui fonctionne en paiement contre remboursement, est aussi présent dans le pays.',
        en: 'Correos de Costa Rica, with its Pymexpress service for small businesses, is widely used by online sellers: according to Correos, quoted by El Financiero, courier shipments grew from 33,503 in 2017 to 2.2 million in 2024. Platforms such as Boxful, launched in December 2025, let customers pay the courier in cash, by card or by SINPE Móvil, then pay the seller back. Dropi, which works with cash on delivery, is also active in the country.',
      },
      {
        fr: 'D’après le rapport e-País de l’ICEX (2025), WhatsApp est utilisé par 98 % de la population, devant Facebook (85 %), YouTube, Instagram et TikTok. Les adresses se donnent souvent par repères (« 200 metros al norte de… »), d’où l’intérêt d’un champ référence. Les temps forts : la fête des mères le 15 août, le Black Friday, puis l’aguinaldo et Noël en décembre.',
        en: 'According to ICEX’s e-País report (2025), WhatsApp is used by 98% of the population, ahead of Facebook (85%), YouTube, Instagram and TikTok. Addresses are often given by reference points (“200 metros al norte de…”), so a reference field helps. Peak moments: Mother’s Day on 15 August, Black Friday, then the aguinaldo and Christmas in December.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta page en espagnol : bouton (« Pedir ahora, pagás al recibir »), libellés (Nombre, Teléfono WhatsApp, Provincia, Cantón, Distrito, Señas exactas) et fiche produit en colones. Le champ « Señas exactas » est indispensable avec les adresses par repères.',
        en: 'Write your page in Spanish: button (“Pedir ahora, pagás al recibir”), labels (Nombre, Teléfono WhatsApp, Provincia, Cantón, Distrito, Señas exactas) and a product page in colones. The “Señas exactas” field is essential with landmark based addresses.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en colones et tu encaisses à la livraison, toi-même ou via ton livreur. Le paiement en ligne n’est pas encore proposé par Zuri au Costa Rica. Si ton client préfère SINPE Móvil, il te paie directement sur ton compte, en dehors de Zuri : précise-le sur ta page.',
        en: 'Payment: your prices show in colones and you collect on delivery, yourself or through your courier. Online payment is not offered by Zuri in Costa Rica yet. If your customer prefers SINPE Móvil, they pay you directly to your own account, outside Zuri: say so on your page.',
      },
      {
        fr: 'Crée tes zones : San José centre, reste de la Gran Área Metropolitana (Heredia, Alajuela, Cartago), puis côtes et zones rurales avec un délai plus long. Offre la livraison au-dessus d’un montant pour pousser le panier moyen.',
        en: 'Set up your zones: central San José, the rest of the Greater Metropolitan Area (Heredia, Alajuela, Cartago), then coasts and rural areas with a longer delay. Offer free delivery above a set amount to lift your average order.',
      },
      {
        fr: 'Avec WhatsApp utilisé par presque tout le monde, garde le bouton WhatsApp bien visible et confie la confirmation à tes closers : chaque commande passe en confirmée ou injoignable avant l’envoi.',
        en: 'With WhatsApp used by almost everyone, keep the WhatsApp button visible and let your closers handle confirmation: each order is marked confirmed or unreachable before shipping.',
      },
      {
        fr: 'Prépare le 15 août (fête des mères) et décembre : packs de 2 ou 3 pièces, codes promo, popup de sortie avec un code vérifié et appliqué automatiquement au formulaire.',
        en: 'Get ready for 15 August (Mother’s Day) and December: 2 or 3 piece bundles, promo codes, and an exit popup with a code that is checked and applied to the form automatically.',
      },
      {
        fr: 'Exporte tes commandes confirmées en CSV pour préparer tes envois chez Correos ou ta plateforme de livraison, et installe tes pixels Facebook (avec l’API Conversions) et TikTok.',
        en: 'Export your confirmed orders to CSV to prepare shipments with Correos or your delivery platform, and set up your Facebook (with the Conversions API) and TikTok pixels.',
      },
    ],
    productIdeas: [
      { fr: 'Mode et accessoires, souvent vendus par Instagram et Facebook.', en: 'Fashion and accessories, often sold through Instagram and Facebook.' },
      { fr: 'Soins de la peau et produits de beauté.', en: 'Skin care and beauty products.' },
      { fr: 'Accessoires de téléphone et petits gadgets électroniques.', en: 'Phone accessories and small electronic gadgets.' },
      { fr: 'Articles de maison et de cuisine qui se montrent bien en vidéo.', en: 'Home and kitchen items that show well on video.' },
      { fr: 'Produits pour animaux de compagnie.', en: 'Pet products.' },
      { fr: 'Cadeaux pour la fête des mères et Noël.', en: 'Gifts for Mother’s Day and Christmas.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Costa Rica ?', en: 'Can I take online payments with Zuri in Costa Rica?' },
        a: {
          fr: 'Non, pas pour l’instant. Le paiement en ligne n’est pas encore proposé par Zuri au Costa Rica. Tu encaisses à la livraison, toi-même ou via un livreur ou une plateforme qui encaisse et te reverse l’argent. Un paiement SINPE Móvil ou un acompte arrive sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now. Online payment is not offered by Zuri in Costa Rica yet. You collect on delivery, yourself or through a courier or platform that collects and pays you back. A SINPE Móvil payment or a deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En colones costariciens (CRC). Zuri gère cette devise et te la propose quand tu crées ta boutique pour le Costa Rica.',
          en: 'In Costa Rican colones (CRC). Zuri supports this currency and suggests it when you create your store for Costa Rica.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il encore courant au Costa Rica ?', en: 'Is cash on delivery still common in Costa Rica?' },
        a: {
          fr: 'Oui. Selon l’enquête de l’Université du Costa Rica pour le MEIC (2022), 41,1 % des acheteurs en ligne paient le total à la livraison. Le client règle souvent en espèces ou par SINPE Móvil au moment de recevoir le colis.',
          en: 'Yes. According to the University of Costa Rica survey for the MEIC (2022), 41.1% of online shoppers pay the full amount on delivery. Customers often pay in cash or by SINPE Móvil when the parcel arrives.',
        },
      },
      {
        q: { fr: 'Comment gérer les adresses par repères ?', en: 'How do I handle landmark based addresses?' },
        a: {
          fr: 'Renomme un champ de ton formulaire en « Señas exactas » et demande une référence claire. Tes closers vérifient l’adresse et le numéro au moment de la confirmation, ce qui évite bien des allers et retours.',
          en: 'Rename a form field to “Señas exactas” and ask for a clear reference point. Your closers check the address and phone number during confirmation, which saves many wasted trips.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit au Costa Rica ?', en: 'Is Zuri free in Costa Rica?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission. Tu paies ta pub, ta livraison et l’éventuelle commission d’encaissement de ton transporteur.',
          en: 'Zuri is free during launch, with 0% commission. You pay for your ads, delivery and any collection fee from your carrier.',
        },
      },
    ],
    sources: [
      { label: 'CR Hoy : enquête de l’Université du Costa Rica pour le MEIC sur le moment et les moyens de paiement des achats en ligne (septembre 2022)', url: 'https://crhoy.com/tecnologia/mayoria-de-ticos-paga-por-adelantado-sus-compras-en-linea/' },
      { label: 'ICEX, Oficina Económica de España : rapport e-País sur le commerce électronique au Costa Rica, résumé (2025)', url: 'https://www.icex.es/content/dam/icex/centros/costa-rica/documentos/2025/informe-epais-comercio-electronico-costa-rica-2025-resumen-ejecutivo.pdf' },
      BOXFUL,
      DROPI,
    ],
  },
  {
    slug: 'panama',
    iso: 'PA',
    name: { fr: 'Panama', en: 'Panama' },
    inName: 'au Panama',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'USD', label: { fr: 'dollar américain', en: 'US dollar' } },
    cities: ['Panama', 'San Miguelito', 'Arraiján', 'La Chorrera', 'Colón', 'David'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Panama : boutique en dollars, contra entrega | Zuri',
      en: 'Sell online in Panama: store in dollars, cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Panama : boutique gratuite en dollars, paiement à la livraison, commandes WhatsApp confirmées et zones à Panama et Panamá Oeste.',
      en: 'Sell online in Panama: free store in US dollars, cash on delivery, WhatsApp orders confirmed by your team and zones in Panama City and Panamá Oeste.',
    },
    h1: {
      fr: 'Vendre en ligne au Panama, de la capitale à Panamá Oeste',
      en: 'Sell online in Panama, from the capital to Panamá Oeste',
    },
    intro: {
      fr: 'Au Panama, la carte domine les achats en ligne, mais la méfiance envers le paiement à l’avance reste un frein pour beaucoup de clients. Avec Zuri, tu montes une boutique rapide en espagnol, tes prix s’affichent en dollars, et tu proposes la commande en 30 secondes avec paiement à la réception.',
      en: 'In Panama, cards lead online shopping, but distrust of paying upfront still holds many customers back. With Zuri, you build a fast store in Spanish, your prices show in US dollars, and you offer 30 second ordering with payment on receipt.',
    },
    market: [
      {
        fr: 'Le Panama utilise le dollar américain, qui circule à côté du balboa, la monnaie nationale à parité fixe. D’après le rapport e-País de l’ICEX (novembre 2024), la carte de crédit ou de débit est le moyen de paiement le plus utilisé en ligne, les virements sont courants, et des portefeuilles comme Yappy et Nequi gagnent vite du terrain. Le même rapport cite la méfiance envers le paiement en ligne parmi les freins des acheteurs panaméens.',
        en: 'Panama uses the US dollar, which circulates alongside the balboa, the national currency at a fixed parity. According to ICEX’s e-País report (November 2024), credit or debit cards are the most used online payment method, transfers are common, and wallets such as Yappy and Nequi are quickly gaining ground. The same report lists distrust of online payment among Panamanian shoppers’ barriers.',
      },
      {
        fr: 'Yappy, proposé par Banco General, permet de payer quelqu’un avec son numéro de téléphone. Si tu l’acceptes à la livraison comme alternative aux espèces, ce paiement arrive sur ton propre compte, en dehors de Zuri.',
        en: 'Yappy, offered by Banco General, lets people pay someone with a phone number. If you accept it on delivery as an alternative to cash, that payment goes to your own account, outside Zuri.',
      },
      {
        fr: 'Le paiement à la livraison passe par des sociétés de livraison locales qui encaissent pour le vendeur, et par des plateformes comme Dropi, présente au Panama et qui fonctionne en paiement contre remboursement. L’ICEX note que la logistique intérieure et le dernier kilomètre restent faibles : annonce des délais honnêtes hors de la capitale.',
        en: 'Cash on delivery goes through local delivery companies that collect for sellers, and through platforms such as Dropi, active in Panama and working with cash on delivery. ICEX notes that domestic logistics and last mile delivery remain weak: announce honest delays outside the capital.',
      },
      {
        fr: 'Selon l’ICEX, Facebook, Instagram et YouTube sont les réseaux clés pour toucher les acheteurs, et ils servent aussi à prendre les commandes et répondre aux clients. Les temps forts : le Black Friday, la fête des mères le 8 décembre, Noël, et les versements du décimo tercer mes (treizième mois payé en trois fois dans l’année).',
        en: 'According to ICEX, Facebook, Instagram and YouTube are the key networks to reach shoppers, and they are also used to take orders and answer customers. Peak moments: Black Friday, Mother’s Day on 8 December, Christmas, and the décimo tercer mes payments (a thirteenth month salary paid in three parts during the year).',
      },
    ],
    tips: [
      {
        fr: 'Écris ta page en espagnol : bouton (« Pedir ahora, pagas al recibir »), libellés (Nombre, Teléfono WhatsApp, Provincia, Corregimiento, Dirección, Referencia) et fiche produit en dollars.',
        en: 'Write your page in Spanish: button (“Pedir ahora, pagas al recibir”), labels (Nombre, Teléfono WhatsApp, Provincia, Corregimiento, Dirección, Referencia) and a product page in US dollars.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en dollars et tu encaisses à la livraison, toi-même ou via ton livreur. Le paiement en ligne n’est pas encore proposé par Zuri au Panama. Si ton client veut payer par Yappy, c’est sur ton propre compte, en dehors de Zuri : écris-le clairement.',
        en: 'Payment: your prices show in US dollars and you collect on delivery, yourself or through your courier. Online payment is not offered by Zuri in Panama yet. If your customer wants to pay by Yappy, it goes to your own account, outside Zuri: say so clearly.',
      },
      {
        fr: 'Crée tes zones : Panama ville, San Miguelito, Panamá Oeste (Arraiján, La Chorrera) de l’autre côté du canal, puis l’intérieur du pays (Colón, David, Santiago) avec un délai plus long.',
        en: 'Set up your zones: Panama City, San Miguelito, Panamá Oeste (Arraiján, La Chorrera) across the canal, then the interior (Colón, David, Santiago) with a longer delay.',
      },
      {
        fr: 'Confie la confirmation à tes closers par appel ou WhatsApp : une commande confirmée vite est moins souvent refusée à la porte.',
        en: 'Let your closers confirm by call or WhatsApp: an order confirmed quickly is refused at the door less often.',
      },
      {
        fr: 'Utilise la preuve sociale : popup de ventes récentes, stock limité et avis clients. Face à la méfiance, montrer que d’autres ont déjà commandé aide beaucoup.',
        en: 'Use social proof: recent sales popup, limited stock and customer reviews. Against distrust, showing that others have already ordered helps a lot.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok, et active la relance des paniers abandonnés et la popup « code contre numéro WhatsApp ».',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels, and turn on abandoned cart recovery and the “code for a WhatsApp number” popup.',
      },
    ],
    productIdeas: [
      { fr: 'Mode, chaussures et accessoires, souvent recherchés sur Instagram.', en: 'Fashion, shoes and accessories, often searched on Instagram.' },
      { fr: 'Produits de beauté et soins de la peau.', en: 'Beauty and skin care products.' },
      { fr: 'Gadgets électroniques et accessoires de téléphone.', en: 'Electronic gadgets and phone accessories.' },
      { fr: 'Articles de maison et de cuisine faciles à montrer en vidéo.', en: 'Home and kitchen items that are easy to show on video.' },
      { fr: 'Produits contre la chaleur et l’humidité : ventilateurs portables, déshumidificateurs.', en: 'Products for heat and humidity: portable fans, dehumidifiers.' },
      { fr: 'Cadeaux pour la fête des mères et Noël, tous les deux en décembre.', en: 'Gifts for Mother’s Day and Christmas, both in December.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Panama ?', en: 'Can I take online payments with Zuri in Panama?' },
        a: {
          fr: 'Non, pas pour l’instant. Le paiement en ligne n’est pas encore proposé par Zuri au Panama. Tu encaisses à la livraison, toi-même ou via un livreur qui encaisse et te reverse l’argent. Un paiement Yappy ou un acompte arrive sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now. Online payment is not offered by Zuri in Panama yet. You collect on delivery, yourself or through a courier who collects and pays you back. A Yappy payment or a deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars américains (USD), la monnaie utilisée au quotidien au Panama à côté du balboa. Zuri gère le dollar et te le propose quand tu crées ta boutique pour le Panama.',
          en: 'In US dollars (USD), the currency used day to day in Panama alongside the balboa. Zuri supports the dollar and suggests it when you create your store for Panama.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison a-t-il sa place au Panama ?', en: 'Does cash on delivery have a place in Panama?' },
        a: {
          fr: 'Oui, surtout pour la vente sur les réseaux sociaux. La carte domine, mais la méfiance envers le paiement à l’avance pousse beaucoup de clients à préférer payer à la réception, et des plateformes comme Dropi y travaillent en contre remboursement.',
          en: 'Yes, especially for social media selling. Cards lead, but distrust of paying upfront makes many customers prefer to pay on receipt, and platforms such as Dropi work there with cash on delivery.',
        },
      },
      {
        q: { fr: 'Comment livrer à Panamá Oeste ?', en: 'How do I deliver to Panamá Oeste?' },
        a: {
          fr: 'Crée une zone à part pour Arraiján et La Chorrera, de l’autre côté du canal, avec un frais et un délai adaptés aux ponts et aux bouchons. Confirme l’adresse et une référence avant de faire partir le colis.',
          en: 'Create a separate zone for Arraiján and La Chorrera, across the canal, with a fee and delay suited to the bridges and traffic. Confirm the address and a reference point before sending the parcel.',
        },
      },
    ],
    sources: [
      { label: 'ICEX, Oficina Económica de España en Panamá : rapport e-País sur le commerce électronique au Panama, résumé (novembre 2024)', url: 'https://www.icex.es/content/dam/icex/centros/panama/documentos/2024/informe-epais-comercio-electronico-panama-2024-resumen-ejecutivo.pdf' },
      { label: 'Banco General : présentation de Yappy, paiement par numéro de téléphone', url: 'https://www.bgeneral.com/yappy/' },
      DROPI,
    ],
  },
  {
    slug: 'honduras',
    iso: 'HN',
    name: { fr: 'Honduras', en: 'Honduras' },
    inName: 'au Honduras',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'HNL', label: { fr: 'lempira hondurien', en: 'Honduran lempira' } },
    cities: ['Tegucigalpa', 'San Pedro Sula', 'Choloma', 'La Ceiba', 'El Progreso', 'Comayagua'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Honduras : paiement à la livraison | Zuri',
      en: 'Sell online in Honduras: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Honduras : boutique gratuite en lempiras, paiement à la livraison, closers WhatsApp, zones à Tegucigalpa et San Pedro Sula.',
      en: 'Sell online in Honduras: free store in lempiras, cash on delivery, WhatsApp closers and delivery zones in Tegucigalpa and San Pedro Sula.',
    },
    h1: {
      fr: 'Vendre en ligne au Honduras, de Tegucigalpa à San Pedro Sula',
      en: 'Sell online in Honduras, from Tegucigalpa to San Pedro Sula',
    },
    intro: {
      fr: 'Au Honduras, beaucoup de petites boutiques vendent par les réseaux sociaux et se font payer en espèces au moment de la livraison. Avec Zuri, tu passes du simple message à une vraie boutique en lempiras : commande en 30 secondes, confirmation par ton équipe, livraison par zone.',
      en: 'In Honduras, many small shops sell through social media and get paid in cash on delivery. With Zuri, you move from simple messages to a real store in lempiras: 30 second ordering, confirmation by your team, delivery by zone.',
    },
    market: [
      {
        fr: 'El Heraldo décrivait déjà en 2017 un modèle très répandu : de petites boutiques présentes sur les réseaux sociaux, qui prennent les commandes par message et livrent par messagerie, avec un paiement par dépôt sur un compte, par portefeuille électronique ou en espèces à la livraison. Le guide commercial du gouvernement américain (trade.gov) note que ce commerce informel sur les réseaux sociaux a beaucoup grandi depuis la pandémie.',
        en: 'El Heraldo already described a common model in 2017: small shops on social media that take orders by message and deliver through messenger services, with payment by bank deposit, e-wallet or cash on delivery. The US government’s commercial guide (trade.gov) notes that this informal social media commerce has grown a lot since the pandemic.',
      },
      {
        fr: 'La livraison se professionnalise. C807 Xpress a lancé en 2022 un service national de colis, avec une livraison en 24 heures annoncée vers les chefs-lieux de département et 48 à 72 heures vers les localités éloignées, selon Bloomberg Línea. Boxful, présente au Honduras depuis environ 2024 selon El Financiero, permet au client de payer le livreur en espèces, puis reverse l’argent au vendeur.',
        en: 'Delivery is becoming more professional. C807 Xpress launched a national parcel service in 2022, with announced 24 hour delivery to department capitals and 48 to 72 hours to remote towns, according to Bloomberg Línea. Boxful, active in Honduras since around 2024 according to El Financiero, lets customers pay the courier in cash, then pays the seller back.',
      },
      {
        fr: 'Le pays a deux pôles : Tegucigalpa, la capitale, avec Comayagüela, et San Pedro Sula, capitale industrielle du nord, avec Choloma et El Progreso autour. Les adresses se donnent par colonia, rue ou bloc et une référence. Facebook, Instagram et TikTok servent à faire connaître les produits, et WhatsApp à conclure.',
        en: 'The country has two hubs: Tegucigalpa, the capital, with Comayagüela, and San Pedro Sula, the industrial capital of the north, with Choloma and El Progreso around it. Addresses are given by colonia, street or block and a reference point. Facebook, Instagram and TikTok are used to show products, and WhatsApp is where deals are closed.',
      },
      {
        fr: 'Les temps forts : la fête des mères en mai, le décimo cuarto mes (quatorzième mois) versé en juin, le Black Friday, adopté par les commerçants honduriens selon trade.gov, puis l’aguinaldo et Noël en décembre. La confirmation par téléphone et le paiement à la réception rassurent aussi les clients qui craignent les arnaques en ligne.',
        en: 'Peak moments: Mother’s Day in May, the décimo cuarto mes (fourteenth month salary) paid in June, Black Friday, adopted by Honduran retailers according to trade.gov, then the aguinaldo and Christmas in December. Phone confirmation and payment on receipt also reassure customers who worry about online scams.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta page en espagnol : bouton (« Pedir ahora, pagás al recibir »), libellés (Nombre, Teléfono WhatsApp, Departamento, Ciudad, Colonia, Dirección, Referencia) et fiche produit en lempiras.',
        en: 'Write your page in Spanish: button (“Pedir ahora, pagás al recibir”), labels (Nombre, Teléfono WhatsApp, Departamento, Ciudad, Colonia, Dirección, Referencia) and a product page in lempiras.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en lempiras et tu encaisses à la livraison, toi-même ou via une société de livraison qui encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri au Honduras. Si un client fait un dépôt, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Payment: your prices show in lempiras and you collect cash on delivery, yourself or through a delivery company that collects and pays you back. Online payment is not offered by Zuri in Honduras yet. If a customer makes a deposit, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée tes zones : Tegucigalpa et Comayagüela, San Pedro Sula, la vallée de Sula (Choloma, Villanueva, El Progreso), puis le reste du pays avec un délai de 48 à 72 heures selon ton transporteur.',
        en: 'Set up your zones: Tegucigalpa and Comayagüela, San Pedro Sula, the Sula valley (Choloma, Villanueva, El Progreso), then the rest of the country with a 48 to 72 hour delay depending on your carrier.',
      },
      {
        fr: 'Mets tes closers dans Zuri : attribution des commandes, appel ou WhatsApp, statut confirmée ou injoignable. Tu évites les trajets inutiles et les colis refusés.',
        en: 'Add your closers in Zuri: order assignment, call or WhatsApp, confirmed or unreachable status. You avoid wasted trips and refused parcels.',
      },
      {
        fr: 'Prépare juin (quatorzième mois) et décembre (aguinaldo) : packs de 2 ou 3 pièces, compte à rebours honnête et codes promo.',
        en: 'Get ready for June (fourteenth month) and December (aguinaldo): 2 or 3 piece bundles, an honest countdown and promo codes.',
      },
      {
        fr: 'Affiche des avis et la popup de ventes récentes : dans un marché où les arnaques font peur, une vraie boutique avec un nom de domaine à toi inspire plus confiance qu’une simple page.',
        en: 'Show reviews and the recent sales popup: in a market where scams worry people, a real store with your own domain name inspires more trust than a simple page.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok pour que tes pubs apprennent à partir des commandes confirmées.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel so your ads learn from confirmed orders.',
      },
    ],
    productIdeas: [
      { fr: 'Mode, chaussures et accessoires, souvent vendus sur Facebook et Instagram.', en: 'Fashion, shoes and accessories, often sold on Facebook and Instagram.' },
      { fr: 'Soins de la peau et du cheveu.', en: 'Skin and hair care.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Gadgets de cuisine et de maison faciles à montrer en vidéo.', en: 'Kitchen and home gadgets that are easy to show on video.' },
      { fr: 'Produits contre la chaleur à San Pedro Sula et sur la côte : ventilateurs, glacières.', en: 'Products for the heat in San Pedro Sula and on the coast: fans, coolers.' },
      { fr: 'Cadeaux pour la fête des mères et Noël.', en: 'Gifts for Mother’s Day and Christmas.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Honduras ?', en: 'Can I take online payments with Zuri in Honduras?' },
        a: {
          fr: 'Non, pas pour l’instant. Le paiement en ligne n’est pas encore proposé par Zuri au Honduras. Tu encaisses à la livraison, toi-même ou via un livreur qui encaisse et te reverse l’argent. Un dépôt ou un acompte arrive sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now. Online payment is not offered by Zuri in Honduras yet. You collect cash on delivery, yourself or through a courier who collects and pays you back. A deposit goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En lempiras (HNL). Zuri gère cette devise et te la propose quand tu crées ta boutique pour le Honduras.',
          en: 'In lempiras (HNL). Zuri supports this currency and suggests it when you create your store for Honduras.',
        },
      },
      {
        q: { fr: 'Quelles sociétés livrent et encaissent au Honduras ?', en: 'Which companies deliver and collect cash in Honduras?' },
        a: {
          fr: 'Des plateformes comme Boxful proposent l’encaissement en espèces par le livreur, et des réseaux comme C807 Xpress couvrent le pays. Beaucoup de vendeurs livrent aussi eux-mêmes dans leur ville. Compare la commission, la couverture et le délai de reversement.',
          en: 'Platforms such as Boxful offer cash collection by the courier, and networks such as C807 Xpress cover the country. Many sellers also deliver themselves in their city. Compare the fee, coverage and payout delay.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit au Honduras ?', en: 'Is Zuri free in Honduras?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission. Tu paies ta pub, ta livraison et l’éventuelle commission d’encaissement.',
          en: 'Zuri is free during launch, with 0% commission. You pay for your ads, delivery and any collection fee.',
        },
      },
    ],
    sources: [
      { label: 'El Heraldo : avantages et inconvénients des achats en ligne au Honduras, paiement en espèces à la livraison (décembre 2017)', url: 'https://www.elheraldo.hn/economia/conozca-las-ventajas-y-desventajas-de-las-compras-en-linea-GXEH1139258' },
      { label: 'trade.gov : guide commercial du Honduras, commerce électronique', url: 'https://www.trade.gov/country-commercial-guides/honduras-ecommerce' },
      { label: 'Bloomberg Línea : C807 Xpress lance un service national de colis au Honduras (juin 2022)', url: 'https://www.bloomberglinea.com/2022/06/07/auge-del-e-commerce-motiva-a-empresas-regionales-a-expandir-operaciones-en-honduras/' },
      BOXFUL,
    ],
  },
  {
    slug: 'salvador',
    iso: 'SV',
    name: { fr: 'Salvador', en: 'El Salvador' },
    inName: 'au Salvador',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'USD', label: { fr: 'dollar américain', en: 'US dollar' } },
    cities: ['San Salvador', 'Santa Ana', 'San Miguel', 'Soyapango', 'Santa Tecla', 'Mejicanos'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Salvador : paiement à la livraison | Zuri',
      en: 'Sell online in El Salvador: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Salvador : boutique gratuite en dollars, paiement à la livraison, confirmation WhatsApp et zones dans le Grand San Salvador.',
      en: 'Sell online in El Salvador: free store in US dollars, cash on delivery, WhatsApp confirmation and delivery zones across Greater San Salvador.',
    },
    h1: {
      fr: 'Vendre en ligne au Salvador, de San Salvador à San Miguel',
      en: 'Sell online in El Salvador, from San Salvador to San Miguel',
    },
    intro: {
      fr: 'Au Salvador, la plupart des gens ont déjà acheté en ligne, et le paiement à la livraison reste le choix rassurant pour une première commande. Avec Zuri, tu montes une boutique rapide en espagnol, tes prix s’affichent en dollars et ton équipe confirme chaque commande avant la livraison.',
      en: 'In El Salvador, most people have already bought online, and cash on delivery remains the reassuring choice for a first order. With Zuri, you build a fast store in Spanish, your prices show in US dollars and your team confirms each order before delivery.',
    },
    market: [
      {
        fr: 'Selon une enquête de la Defensoría del Consumidor citée par elsalvador.com en novembre 2022, huit Salvadoriens sur dix ont déjà acheté en ligne. Dans le même article, l’éditeur de sécurité ESET conseille de payer à la livraison pour un premier achat, parce que cela renforce la confiance et réduit le risque de fraude. Le pays utilise le dollar américain, ce qui simplifie les prix et la monnaie rendue au livreur.',
        en: 'According to a Defensoría del Consumidor survey quoted by elsalvador.com in November 2022, eight in ten Salvadorans have already bought online. In the same article, the security company ESET advises paying on delivery for a first purchase, because it builds trust and lowers fraud risk. The country uses the US dollar, which keeps prices and change for the courier simple.',
      },
      {
        fr: 'Des acteurs logistiques se sont installés pour les vendeurs en ligne. C807 Xpress a lancé un service national de colis au Salvador en 2020. Boxful, née au Salvador en 2023 selon El Financiero, permet au client de payer le livreur en espèces ; le livreur rend l’argent à Boxful, qui le reverse au vendeur. Si le client refuse le colis, le retour est facturé au vendeur : d’où l’intérêt de confirmer avant l’envoi.',
        en: 'Logistics players have set up for online sellers. C807 Xpress launched a national parcel service in El Salvador in 2020. Boxful, started in El Salvador in 2023 according to El Financiero, lets customers pay the courier in cash; the courier settles with Boxful, which pays the seller. If the customer refuses the parcel, the return is charged to the seller: hence the value of confirming before shipping.',
      },
      {
        fr: 'Le Grand San Salvador (San Salvador, Santa Tecla, Antiguo Cuscatlán, Soyapango, Mejicanos, Apopa) concentre une grande partie des acheteurs. Les adresses se donnent par colonia, pasaje ou calle, numéro de maison et une référence. Facebook, Instagram, TikTok et WhatsApp sont les canaux du quotidien pour vendre et répondre aux clients.',
        en: 'Greater San Salvador (San Salvador, Santa Tecla, Antiguo Cuscatlán, Soyapango, Mejicanos, Apopa) gathers a large share of shoppers. Addresses are given by colonia, pasaje or calle, house number and a reference point. Facebook, Instagram, TikTok and WhatsApp are the everyday channels to sell and answer customers.',
      },
      {
        fr: 'Les temps forts : la fête des mères le 10 mai, la rentrée scolaire en janvier, le Black Friday et les « Cyber Weeks », qui prennent de plus en plus de place selon elsalvador.com, puis l’aguinaldo et Noël en décembre.',
        en: 'Peak moments: Mother’s Day on 10 May, back to school in January, Black Friday and the “Cyber Weeks”, which are growing according to elsalvador.com, then the aguinaldo and Christmas in December.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta page en espagnol : bouton (« Pedir ahora, pagás al recibir »), libellés (Nombre, Teléfono WhatsApp, Departamento, Municipio, Colonia, Dirección, Punto de referencia) et fiche produit en dollars.',
        en: 'Write your page in Spanish: button (“Pedir ahora, pagás al recibir”), labels (Nombre, Teléfono WhatsApp, Departamento, Municipio, Colonia, Dirección, Punto de referencia) and a product page in US dollars.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en dollars et tu encaisses à la livraison, toi-même ou via une société de livraison qui encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri au Salvador. Un virement ou un acompte arrive sur ton propre compte, en dehors de Zuri.',
        en: 'Payment: your prices show in US dollars and you collect cash on delivery, yourself or through a delivery company that collects and pays you back. Online payment is not offered by Zuri in El Salvador yet. A transfer or deposit goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée tes zones : Grand San Salvador, puis Santa Ana à l’ouest, San Miguel à l’est, et une zone « reste du pays ». Le pays est petit, mais annonce un délai honnête pour l’est.',
        en: 'Set up your zones: Greater San Salvador, then Santa Ana in the west, San Miguel in the east, and a “rest of the country” zone. The country is small, but announce an honest delay for the east.',
      },
      {
        fr: 'Comme un colis refusé te coûte le retour, confie chaque commande à tes closers : appel ou WhatsApp, puis statut confirmée ou injoignable avant l’envoi.',
        en: 'Since a refused parcel costs you the return, hand each order to your closers: call or WhatsApp, then confirmed or unreachable status before shipping.',
      },
      {
        fr: 'Prépare le 10 mai et décembre : packs de 2 ou 3 pièces, livraison offerte au-dessus d’un montant, popup de sortie avec code promo appliqué automatiquement.',
        en: 'Get ready for 10 May and December: 2 or 3 piece bundles, free delivery above a set amount, and an exit popup with a promo code applied automatically.',
      },
      {
        fr: 'Installe tes pixels Facebook (avec l’API Conversions) et TikTok, et exporte tes commandes confirmées en CSV pour les remettre à ton transporteur.',
        en: 'Set up your Facebook (with the Conversions API) and TikTok pixels, and export your confirmed orders to CSV to hand them to your carrier.',
      },
    ],
    productIdeas: [
      { fr: 'Mode, chaussures et accessoires.', en: 'Fashion, shoes and accessories.' },
      { fr: 'Cosmétiques et soins de la peau, souvent demandés sur TikTok et Instagram.', en: 'Cosmetics and skin care, often requested on TikTok and Instagram.' },
      { fr: 'Accessoires de téléphone et petits gadgets électroniques.', en: 'Phone accessories and small electronic gadgets.' },
      { fr: 'Articles de cuisine et de maison faciles à montrer en vidéo.', en: 'Kitchen and home items that are easy to show on video.' },
      { fr: 'Fournitures scolaires pour la rentrée de janvier.', en: 'School supplies for the January back to school.' },
      { fr: 'Cadeaux pour le 10 mai et Noël.', en: 'Gifts for 10 May and Christmas.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Salvador ?', en: 'Can I take online payments with Zuri in El Salvador?' },
        a: {
          fr: 'Non, pas pour l’instant. Le paiement en ligne n’est pas encore proposé par Zuri au Salvador. Tu encaisses à la livraison, toi-même ou via un livreur ou une plateforme qui encaisse et te reverse l’argent. Si tu demandes un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'Not for now. Online payment is not offered by Zuri in El Salvador yet. You collect cash on delivery, yourself or through a courier or platform that collects and pays you back. If you ask for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars américains (USD), la monnaie utilisée au Salvador. Zuri gère le dollar et te le propose quand tu crées ta boutique pour le Salvador.',
          en: 'In US dollars (USD), the currency used in El Salvador. Zuri supports the dollar and suggests it when you create your store for El Salvador.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant au Salvador ?', en: 'Is cash on delivery common in El Salvador?' },
        a: {
          fr: 'Oui. C’est le moyen recommandé pour un premier achat par les spécialistes de la sécurité cités par la presse salvadorienne, et des plateformes comme Boxful sont construites autour de l’encaissement en espèces par le livreur.',
          en: 'Yes. It is the method security specialists quoted by the Salvadoran press recommend for a first purchase, and platforms such as Boxful are built around cash collection by the courier.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit au Salvador ?', en: 'Is Zuri free in El Salvador?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission. Tu paies ta pub, ta livraison et l’éventuelle commission d’encaissement.',
          en: 'Zuri is free during launch, with 0% commission. You pay for your ads, delivery and any collection fee.',
        },
      },
    ],
    sources: [
      { label: 'elsalvador.com : commerce électronique, Black Friday et conseils de paiement à la livraison (novembre 2022)', url: 'https://www.elsalvador.com/noticias/negocios/el-salvador-comercio-electronico-black-friday-cyber-monday/1018572/2022/' },
      { label: 'C807 : historique de l’entreprise et lancement du service national de colis au Salvador (2020)', url: 'https://c807.com/sv/en/?p=69' },
      BOXFUL,
    ],
  },
  {
    slug: 'nicaragua',
    iso: 'NI',
    name: { fr: 'Nicaragua', en: 'Nicaragua' },
    inName: 'au Nicaragua',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'NIO', label: { fr: 'córdoba', en: 'Nicaraguan córdoba' } },
    cities: ['Managua', 'León', 'Masaya', 'Matagalpa', 'Chinandega', 'Granada'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Nicaragua : paiement à la livraison | Zuri',
      en: 'Sell online in Nicaragua: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Nicaragua : boutique gratuite en córdobas, paiement en espèces à la livraison, confirmation WhatsApp et zones à Managua.',
      en: 'Sell online in Nicaragua: free store in córdobas, cash on delivery, WhatsApp confirmation and delivery zones in Managua.',
    },
    h1: {
      fr: 'Vendre en ligne au Nicaragua, de Managua à León',
      en: 'Sell online in Nicaragua, from Managua to León',
    },
    intro: {
      fr: 'Au Nicaragua, peu de gens paient par carte en ligne, et l’espèce à la livraison reste la norme pour les achats sur les réseaux sociaux. Avec Zuri, tu montes une boutique rapide en espagnol, tes prix s’affichent en córdobas, et ton équipe confirme chaque commande avant de partir livrer.',
      en: 'In Nicaragua, few people pay by card online, and cash on delivery remains the norm for social media purchases. With Zuri, you build a fast store in Spanish, your prices show in córdobas, and your team confirms each order before heading out to deliver.',
    },
    market: [
      {
        fr: 'Le guide commercial du gouvernement américain (trade.gov) note qu’un pouvoir d’achat limité empêche beaucoup de consommateurs d’obtenir une carte de crédit ou de débit pour acheter en ligne, et que les services de livraison par application acceptent les espèces. Le commerce en ligne progresse, mais reste en dessous de la moyenne régionale.',
        en: 'The US government’s commercial guide (trade.gov) notes that limited purchasing power keeps many consumers from getting a credit or debit card to shop online, and that app based delivery services accept cash. Online shopping is growing, but remains below the regional average.',
      },
      {
        fr: 'Pour un vendeur, cela veut dire paiement en espèces à la réception dans la grande majorité des ventes en ligne, comme le décrivent aussi les guides de paiement destinés aux boutiques. Le vendeur livre souvent lui-même ou passe par un service de livraison local qui encaisse et lui reverse l’argent.',
        en: 'For a seller, this means cash on receipt for the vast majority of online sales, as payment guides for online stores also describe. Sellers often deliver themselves or use a local delivery service that collects and pays them back.',
      },
      {
        fr: 'Managua concentre l’essentiel de l’activité. Les applications de livraison, en particulier PedidosYa, s’y sont beaucoup développées selon trade.gov, et le rapport IPANDETEC et ECIJA (2020) cite plusieurs plateformes locales de livraison et de commissions. Les adresses se donnent souvent par repères, à partir d’un lieu connu, avec des indications en rues ou en mètres : un champ référence est indispensable.',
        en: 'Managua concentrates most of the activity. Delivery apps, especially PedidosYa, have grown a lot there according to trade.gov, and the IPANDETEC and ECIJA report (2020) lists several local delivery and errand platforms. Addresses are often given by landmarks, starting from a well known place, with directions in blocks or metres: a reference field is essential.',
      },
      {
        fr: 'Facebook et WhatsApp sont au centre de la vente en ligne, avec Instagram et TikTok pour toucher les plus jeunes. Les temps forts : la fête des mères le 30 mai, le Black Friday, puis l’aguinaldo et Noël en décembre, avec la Purísima début décembre.',
        en: 'Facebook and WhatsApp are at the heart of online selling, with Instagram and TikTok to reach younger buyers. Peak moments: Mother’s Day on 30 May, Black Friday, then the aguinaldo and Christmas in December, with La Purísima in early December.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta page en espagnol : bouton (« Pedir ahora, pagás al recibir »), libellés (Nombre, Teléfono WhatsApp, Departamento, Barrio, Dirección por referencias) et fiche produit en córdobas.',
        en: 'Write your page in Spanish: button (“Pedir ahora, pagás al recibir”), labels (Nombre, Teléfono WhatsApp, Departamento, Barrio, Dirección por referencias) and a product page in córdobas.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en córdobas et tu encaisses en espèces à la livraison, toi-même ou via ton livreur. Le paiement en ligne n’est pas encore proposé par Zuri au Nicaragua. Si un client paie un acompte, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Payment: your prices show in córdobas and you collect cash on delivery, yourself or through your courier. Online payment is not offered by Zuri in Nicaragua yet. If a customer pays a deposit, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée tes zones : Managua par grands secteurs, Ciudad Sandino et la route de Masaya, puis León, Masaya et Granada, et une zone « reste du pays » avec un délai plus long.',
        en: 'Set up your zones: Managua by large sectors, Ciudad Sandino and the Carretera a Masaya, then León, Masaya and Granada, and a “rest of the country” zone with a longer delay.',
      },
      {
        fr: 'Avec les adresses par repères, la confirmation est essentielle : tes closers appellent ou écrivent sur WhatsApp, vérifient le repère et passent la commande en confirmée ou injoignable.',
        en: 'With landmark based addresses, confirmation is essential: your closers call or message on WhatsApp, check the landmark and mark the order confirmed or unreachable.',
      },
      {
        fr: 'Propose aussi le retrait chez toi ou la remise en main propre dans un lieu connu : avec Zuri, tu peux créer une zone « retrait » à 0 frais.',
        en: 'Also offer pickup at your place or hand delivery at a well known spot: with Zuri, you can create a “pickup” zone with no fee.',
      },
      {
        fr: 'Prépare le 30 mai et décembre : packs de 2 ou 3 pièces, codes promo et compte à rebours honnête. Installe tes pixels Facebook (avec l’API Conversions) et TikTok.',
        en: 'Get ready for 30 May and December: 2 or 3 piece bundles, promo codes and an honest countdown. Set up your Facebook (with the Conversions API) and TikTok pixels.',
      },
    ],
    productIdeas: [
      { fr: 'Mode, chaussures et accessoires, souvent vendus sur Facebook.', en: 'Fashion, shoes and accessories, often sold on Facebook.' },
      { fr: 'Soins de la peau et du cheveu.', en: 'Skin and hair care.' },
      { fr: 'Accessoires de téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Articles de cuisine et de maison faciles à montrer en vidéo.', en: 'Kitchen and home items that are easy to show on video.' },
      { fr: 'Ventilateurs et produits contre la chaleur.', en: 'Fans and products for the heat.' },
      { fr: 'Cadeaux pour la fête des mères et Noël.', en: 'Gifts for Mother’s Day and Christmas.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Nicaragua ?', en: 'Can I take online payments with Zuri in Nicaragua?' },
        a: {
          fr: 'Non, pas pour l’instant. Le paiement en ligne n’est pas encore proposé par Zuri au Nicaragua. Tu encaisses en espèces à la livraison, toi-même ou via un livreur qui encaisse et te reverse l’argent.',
          en: 'Not for now. Online payment is not offered by Zuri in Nicaragua yet. You collect cash on delivery, yourself or through a courier who collects and pays you back.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En córdobas (NIO). Zuri gère cette devise et te la propose quand tu crées ta boutique pour le Nicaragua.',
          en: 'In córdobas (NIO). Zuri supports this currency and suggests it when you create your store for Nicaragua.',
        },
      },
      {
        q: { fr: 'Pourquoi le paiement à la livraison domine-t-il au Nicaragua ?', en: 'Why does cash on delivery dominate in Nicaragua?' },
        a: {
          fr: 'Parce que beaucoup de consommateurs n’ont pas de carte bancaire pour payer en ligne, comme le note trade.gov. Le paiement en espèces à la réception reste donc la façon la plus simple de vendre.',
          en: 'Because many consumers do not have a bank card to pay online, as trade.gov notes. Cash on receipt is therefore the simplest way to sell.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit au Nicaragua ?', en: 'Is Zuri free in Nicaragua?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission. Tu paies ta pub et ta livraison.',
          en: 'Zuri is free during launch, with 0% commission. You pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'trade.gov : guide commercial du Nicaragua, commerce électronique', url: 'https://www.trade.gov/country-commercial-guides/nicaragua-ecommerce' },
      { label: 'IPANDETEC et ECIJA : le commerce électronique en Amérique centrale et en République dominicaine (octobre 2020)', url: 'https://files.griddo.ecija.com/ecija-informe-centroamerica-y-caribe-ecommerce-2020.pdf' },
      { label: 'CartDNA : guide des moyens de paiement pour les boutiques au Nicaragua (guide commercial, sans date)', url: 'https://cartdna.com/es-mx/shopify-payment-guide/central-america/nicaragua' },
    ],
  },
]

export const DELIVERY_W3_AMERIQUE_CENTRALE: Record<string, L10n> = {
  'republique-dominicaine': {
    fr: 'En République dominicaine, des réseaux nationaux comme Domex couvrent tout le pays avec agences et casiers, et beaucoup de vendeurs livrent eux-mêmes ou passent par une messagerie locale qui encaisse à la livraison. Les zones rurales demandent plus de délai.',
    en: 'In the Dominican Republic, national networks such as Domex cover the whole country with offices and lockers, and many sellers deliver themselves or use a local messenger service that collects cash on delivery. Rural areas take longer.',
  },
  'costa-rica': {
    fr: 'Au Costa Rica, Correos de Costa Rica (Pymexpress) et des plateformes comme Boxful livrent dans tout le pays ; avec Boxful, le client peut payer le livreur en espèces, par carte ou par SINPE Móvil. Les adresses par repères demandent une référence précise.',
    en: 'In Costa Rica, Correos de Costa Rica (Pymexpress) and platforms such as Boxful deliver nationwide; with Boxful, customers can pay the courier in cash, by card or by SINPE Móvil. Landmark based addresses need a precise reference.',
  },
  panama: {
    fr: 'Au Panama, le paiement à la livraison passe par des sociétés de livraison locales et des plateformes comme Dropi, surtout dans la capitale et à Panamá Oeste. Le dernier kilomètre reste plus lent vers l’intérieur du pays.',
    en: 'In Panama, cash on delivery goes through local delivery companies and platforms such as Dropi, mainly in the capital and Panamá Oeste. Last mile delivery is slower towards the interior.',
  },
  honduras: {
    fr: 'Au Honduras, des plateformes comme Boxful encaissent en espèces à la livraison et reversent l’argent au vendeur, et C807 Xpress annonce 24 heures vers les chefs-lieux de département et 48 à 72 heures vers les localités éloignées.',
    en: 'In Honduras, platforms such as Boxful collect cash on delivery and pay sellers back, and C807 Xpress announces 24 hours to department capitals and 48 to 72 hours to remote towns.',
  },
  salvador: {
    fr: 'Au Salvador, C807 Xpress et Boxful livrent dans tout le pays, et Boxful encaisse en espèces à la livraison pour le vendeur. Le pays est petit, mais chez Boxful un colis refusé est facturé au vendeur pour le retour.',
    en: 'In El Salvador, C807 Xpress and Boxful deliver nationwide, and Boxful collects cash on delivery for the seller. The country is small, but with Boxful a refused parcel is charged to the seller for the return.',
  },
  nicaragua: {
    fr: 'Au Nicaragua, la vente en ligne se règle surtout en espèces à la livraison, par le vendeur ou un service de livraison local, avec une forte concentration à Managua. Les adresses par repères rendent la confirmation indispensable.',
    en: 'In Nicaragua, online sales are mostly paid in cash on delivery, by the seller or a local delivery service, with a strong concentration in Managua. Landmark based addresses make confirmation essential.',
  },
}

export const CITIES_W3_AMERIQUE_CENTRALE: CityData[] = [
  { slug: 'santo-domingo', name: 'Saint-Domingue', nameEn: 'Santo Domingo', country: 'republique-dominicaine', big: true, areas: ['Piantini', 'Naco', 'Gazcue', 'Zona Colonial', 'Bella Vista', 'Los Prados', 'Arroyo Hondo', 'Los Mina', 'Herrera', 'Villa Mella'], note: { fr: 'Capitale de la République dominicaine, Saint-Domingue et ses municipalités voisines forment le premier marché du pays et le centre de la plupart des services de livraison.', en: 'The Dominican Republic’s capital, Santo Domingo and its neighbouring municipalities form the country’s largest market and the base of most delivery services.' }, tip: { fr: 'Sépare le Distrito Nacional (Piantini, Naco, Gazcue) de Santo Domingo Este (Los Mina), Oeste (Herrera) et Norte (Villa Mella) : les ponts sur l’Ozama et les bouchons changent le délai et le prix.', en: 'Separate the Distrito Nacional (Piantini, Naco, Gazcue) from Santo Domingo Este (Los Mina), Oeste (Herrera) and Norte (Villa Mella): the bridges over the Ozama and traffic change delay and price.' } },
  { slug: 'santiago-de-los-caballeros', name: 'Santiago de los Caballeros', country: 'republique-dominicaine', areas: ['Centro', 'Los Jardines Metropolitanos', 'Cerros de Gurabo', 'Villa Olga', 'Gurabo', 'Pueblo Nuevo', 'Cienfuegos', 'Los Pepines', 'La Trinitaria'], note: { fr: 'Deuxième ville du pays, Santiago est le grand centre commercial et industriel du Cibao, au nord.', en: 'The country’s second city, Santiago is the main trading and industrial centre of the Cibao, in the north.' }, tip: { fr: 'Si ton stock est à Saint-Domingue, annonce un délai à part pour Santiago, ou garde un petit stock sur place pour livrer le jour même dans les quartiers proches du centre.', en: 'If your stock is in Santo Domingo, show a separate delay for Santiago, or keep a small local stock to deliver the same day in districts near the centre.' } },
  { slug: 'san-jose', name: 'San José', country: 'costa-rica', big: true, areas: ['Escazú', 'Santa Ana', 'Curridabat', 'San Pedro de Montes de Oca', 'Barrio Escalante', 'Rohrmoser', 'Pavas', 'Tibás', 'Moravia', 'Desamparados'], note: { fr: 'Capitale du Costa Rica, San José est le cœur de la Gran Área Metropolitana, qui réunit aussi Heredia, Alajuela et Cartago et la plus grande partie des acheteurs en ligne.', en: 'Costa Rica’s capital, San José is the heart of the Greater Metropolitan Area, which also includes Heredia, Alajuela and Cartago and most online shoppers.' }, tip: { fr: 'Les adresses se donnent par repères : rends le champ « Señas exactas » obligatoire, et sépare l’ouest (Escazú, Santa Ana) de l’est (Curridabat, Montes de Oca) dans tes zones à cause des bouchons.', en: 'Addresses are given by landmarks: make the “Señas exactas” field required, and split the west (Escazú, Santa Ana) from the east (Curridabat, Montes de Oca) in your zones because of traffic.' } },
  { slug: 'panama-city', name: 'Panama', nameEn: 'Panama City', country: 'panama', big: true, areas: ['San Francisco', 'Bella Vista', 'Obarrio', 'Punta Pacífica', 'Costa del Este', 'El Dorado', 'Betania', 'Juan Díaz', 'Tocumen', 'San Miguelito'], note: { fr: 'Capitale du Panama, la ville concentre une grande partie de la population, des acheteurs en ligne et de l’activité économique du pays.', en: 'Panama’s capital, the city concentrates a large share of the country’s population, online shoppers and economic activity.' }, tip: { fr: 'Fais une zone pour le centre (San Francisco, Bella Vista, Obarrio), une pour l’est (Juan Díaz, Tocumen) et une pour Panamá Oeste (Arraiján, La Chorrera), de l’autre côté du canal, avec un délai plus long.', en: 'Make one zone for the centre (San Francisco, Bella Vista, Obarrio), one for the east (Juan Díaz, Tocumen) and one for Panamá Oeste (Arraiján, La Chorrera), across the canal, with a longer delay.' } },
  { slug: 'tegucigalpa', name: 'Tegucigalpa', country: 'honduras', big: true, areas: ['Palmira', 'Lomas del Guijarro', 'Los Próceres', 'Colonia Kennedy', 'Miraflores', 'Las Colinas', 'El Hatillo', 'Comayagüela', 'Villa Nueva'], note: { fr: 'Capitale du Honduras, Tegucigalpa forme avec Comayagüela le District central, siège du gouvernement et grand marché de consommation.', en: 'Honduras’s capital, Tegucigalpa forms the Central District with Comayagüela, seat of government and a large consumer market.' }, tip: { fr: 'La ville est vallonnée et les trajets sont longs aux heures de pointe : regroupe tes livraisons par secteur et sépare Comayagüela et les colonias éloignées dans une zone à part.', en: 'The city is hilly and trips are long at rush hour: group deliveries by sector and put Comayagüela and outlying colonias in a separate zone.' } },
  { slug: 'san-pedro-sula', name: 'San Pedro Sula', country: 'honduras', big: true, areas: ['Barrio Río de Piedras', 'Barrio Los Andes', 'Barrio Guamilito', 'Colonia Trejo', 'Jardines del Valle', 'Colonia Universidad', 'Chamelecón', 'Rivera Hernández', 'Choloma'], note: { fr: 'Capitale industrielle et commerciale du Honduras, San Pedro Sula est le pôle économique du nord, avec la vallée de Sula autour.', en: 'Honduras’s industrial and commercial capital, San Pedro Sula is the economic hub of the north, surrounded by the Sula valley.' }, tip: { fr: 'Crée une zone pour la ville et une autre pour Choloma, Villanueva et El Progreso, avec un frais un peu plus élevé, et livre plutôt le matin quand la chaleur ralentit moins les tournées.', en: 'Create one zone for the city and another for Choloma, Villanueva and El Progreso, with a slightly higher fee, and deliver in the morning when the heat slows rounds less.' } },
  { slug: 'san-salvador', name: 'San Salvador', country: 'salvador', big: true, areas: ['Colonia Escalón', 'San Benito', 'Colonia Médica', 'Centro Histórico', 'Antiguo Cuscatlán', 'Santa Tecla', 'Mejicanos', 'Soyapango', 'Ilopango', 'Apopa'], note: { fr: 'Capitale du Salvador, San Salvador forme avec les villes voisines une grande agglomération qui concentre une grande partie des acheteurs en ligne du pays.', en: 'El Salvador’s capital, San Salvador forms with neighbouring towns a large metro area that gathers a big share of the country’s online shoppers.' }, tip: { fr: 'Sépare l’ouest (Escalón, San Benito, Antiguo Cuscatlán, Santa Tecla) de l’est et du nord (Soyapango, Ilopango, Apopa) dans tes zones, et demande toujours la colonia et un point de référence.', en: 'Split the west (Escalón, San Benito, Antiguo Cuscatlán, Santa Tecla) from the east and north (Soyapango, Ilopango, Apopa) in your zones, and always ask for the colonia and a reference point.' } },
  { slug: 'managua', name: 'Managua', country: 'nicaragua', big: true, areas: ['Altamira', 'Los Robles', 'Bolonia', 'Carretera a Masaya', 'Villa Fontana', 'Las Colinas', 'Bello Horizonte', 'Linda Vista', 'Altagracia', 'Ciudad Sandino'], note: { fr: 'Capitale du Nicaragua, Managua concentre l’essentiel du commerce en ligne et des services de livraison du pays.', en: 'Nicaragua’s capital, Managua concentrates most of the country’s online commerce and delivery services.' }, tip: { fr: 'Les adresses se donnent par repères : demande le repère de départ et les indications complètes, fais confirmer par WhatsApp, et mets Ciudad Sandino et le haut de la Carretera a Masaya dans des zones à part.', en: 'Addresses are given by landmarks: ask for the starting landmark and full directions, confirm on WhatsApp, and put Ciudad Sandino and the upper Carretera a Masaya in separate zones.' } },
]
