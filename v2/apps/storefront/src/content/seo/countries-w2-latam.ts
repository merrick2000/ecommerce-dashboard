/**
 * Pages pays « vague 2 », Amérique latine : Mexique, Colombie, Pérou, Équateur, Guatemala.
 * Grands marchés du paiement à la livraison hors d’Afrique. Mêmes règles que countries.ts :
 * aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison ; paiement en ligne pas encore proposé dans ces pays.
 * Langue : primaryLang reste 'en' (le site existe en français et en anglais), mais les clients achètent en espagnol :
 * les textes rappellent d’écrire fiches produit, bouton et libellés du formulaire en espagnol.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

const DROPI: { label: string; url: string } = { label: 'Dropi : pays couverts et paiement contre remboursement (novembre 2026)', url: 'https://dropi.co/' }
const CAPECE_ANDINA = { label: 'Andina : Capece, part du paiement à la livraison au Pérou et en Amérique latine (octobre 2024)', url: 'https://andina.pe/agencia/noticia-comercio-electronico-crecio-17-primer-semestre-del-2024-1002932.aspx' }

export const COUNTRIES_W2_LATAM: CountryPage[] = [
  {
    slug: 'mexique',
    iso: 'MX',
    name: { fr: 'Mexique', en: 'Mexico' },
    inName: 'au Mexique',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'MXN', label: { fr: 'peso mexicain', en: 'Mexican peso' } },
    cities: ['Mexico', 'Guadalajara', 'Monterrey', 'Puebla', 'Tijuana', 'León'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Mexique : paiement à la livraison | Zuri',
      en: 'Sell online in Mexico: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Mexique : boutique gratuite en pesos, paiement à la livraison, closers, zones à Mexico, Guadalajara et Monterrey et pixels.',
      en: 'Sell online in Mexico: free store in pesos, cash on delivery, closers, delivery zones in Mexico City, Guadalajara and Monterrey, plus pixels.',
    },
    h1: {
      fr: 'Vendre en ligne au Mexique, de Mexico à Monterrey',
      en: 'Sell online in Mexico, from Mexico City to Monterrey',
    },
    intro: {
      fr: 'Au Mexique, beaucoup de clients découvrent un produit sur Facebook, Instagram ou TikTok, posent leurs questions sur WhatsApp, et une partie d’entre eux préfère encore payer en espèces. Avec Zuri, tu montes une boutique rapide en pesos, avec un formulaire et un bouton en espagnol, tu reçois des commandes en pago contra entrega, ton équipe les confirme et tu suis ce qui est vraiment encaissé.',
      en: 'In Mexico, many shoppers discover a product on Facebook, Instagram or TikTok, ask questions on WhatsApp, and some still prefer to pay in cash. With Zuri, you build a fast store in pesos, with a Spanish form and button, take orders as pago contra entrega (cash on delivery), let your team confirm them and track the money you actually collect.',
    },
    market: [
      {
        fr: 'Le Mexique est un grand marché en ligne, mais le paiement à la livraison y pèse moins qu’en Colombie ou au Pérou : selon la Capece, il représente environ 3 % des transactions en ligne au Mexique, contre environ 10 % au Pérou. L’espèce reste pourtant importante. Selon BBVA, cité par Xataka en octobre 2026, environ 10 % des achats en ligne se règlent encore en espèces, souvent dans les magasins OXXO. Les virements SPEI et les cartes bancaires dominent le reste. Pour un vendeur sur les réseaux sociaux, le pago contra entrega sert surtout à rassurer un client qui ne te connaît pas encore.',
        en: 'Mexico is a big online market, but cash on delivery weighs less there than in Colombia or Peru: according to Capece, it makes up about 3% of online transactions in Mexico, against about 10% in Peru. Cash still matters, though. According to BBVA, quoted by Xataka in October 2026, about 10% of online purchases are still paid in cash, often at OXXO stores. SPEI transfers and bank cards cover most of the rest. For a seller on social media, pago contra entrega mainly reassures a customer who does not know you yet.',
      },
      {
        fr: 'L’encaissement à la livraison passe par des sociétés de livraison et des plateformes logistiques qui le proposent, souvent sur contrat et avec une commission. Des plateformes de dropshipping comme Dropi, présentes au Mexique, travaillent avec des transporteurs qui encaissent à la porte. Demande toujours, avant de lancer, les villes couvertes, la commission, le délai de reversement et le coût d’un colis refusé.',
        en: 'Cash collection at the door goes through delivery companies and logistics platforms that offer it, often under contract and for a commission. Dropshipping platforms such as Dropi, active in Mexico, work with carriers that collect cash at the door. Before you launch, always ask about covered cities, the commission, the payout delay and the cost of a refused parcel.',
      },
      {
        fr: 'Les distances sont énormes. La zone métropolitaine de Mexico déborde sur l’État de Mexico, Guadalajara s’étend sur Zapopan et Tlaquepaque, Monterrey sur San Pedro, San Nicolás ou Apodaca. Les adresses mexicaines se donnent avec la rue, le numéro, la colonia et le code postal, et une référence aide beaucoup le livreur (« entre calles », couleur de la façade).',
        en: 'Distances are huge. Greater Mexico City spills into the State of Mexico, Guadalajara spreads over Zapopan and Tlaquepaque, Monterrey over San Pedro, San Nicolás or Apodaca. Mexican addresses use street, number, colonia and postal code, and a reference helps the rider a lot (“entre calles”, the colour of the house).',
      },
      {
        fr: 'Côté canaux, WhatsApp est au centre de la relation client, et Facebook, Instagram et TikTok servent à trouver les acheteurs. Mercado Libre et Amazon occupent une grande place dans les habitudes d’achat, donc ta page doit être claire, rapide et rassurante. Les temps forts : le Hot Sale organisé par l’AMVO (du 25 mai au 2 juin en 2026), le Día de las Madres le 10 mai, la rentrée scolaire en août, El Buen Fin (du 13 au 17 novembre en 2026), le Black Friday et Noël.',
        en: 'For channels, WhatsApp is at the heart of customer contact, and Facebook, Instagram and TikTok bring in buyers. Mercado Libre and Amazon play a big part in shopping habits, so your page must be clear, fast and reassuring. Peak moments: Hot Sale run by AMVO (25 May to 2 June in 2026), Día de las Madres on 10 May, back to school in August, El Buen Fin (13 to 17 November in 2026), Black Friday and Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Écris tout en espagnol mexicain : fiche produit, bouton (« Pedir ahora, pago contra entrega ») et libellés du formulaire (Nombre, Teléfono WhatsApp, Calle y número, Colonia, Código postal, Referencias). L’interface de Zuri est en français ou en anglais, mais ta boutique parle la langue de tes clients.',
        en: 'Write everything in Mexican Spanish: product page, button (“Pedir ahora, pago contra entrega”) and form labels (Nombre, Teléfono WhatsApp, Calle y número, Colonia, Código postal, Referencias). Zuri’s dashboard is in French or English, but your store speaks your customers’ language.',
      },
      {
        fr: 'Côté paiement, sois clair : tes prix s’affichent en pesos mexicains, et avec Zuri tu encaisses au Mexique en paiement à la livraison. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Si tu demandes un acompte par SPEI à un client, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: your prices show in Mexican pesos, and with Zuri in Mexico you collect cash on delivery. Online payment is not offered by Zuri in this country yet. If you ask a customer for a SPEI deposit, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée des zones de livraison par ville et par grand secteur (Mexico centre, Estado de México, Guadalajara, Monterrey), avec un prix par zone et la livraison offerte au-dessus d’un montant. Ne propose le paiement à la livraison que là où ta société de livraison encaisse vraiment.',
        en: 'Create delivery zones by city and large area (central Mexico City, State of Mexico, Guadalajara, Monterrey), with a price per zone and free delivery above a set amount. Only offer cash on delivery where your delivery company really collects.',
      },
      {
        fr: 'Mets tes closers dans Zuri : chaque commande leur est attribuée automatiquement, ils appellent ou écrivent sur WhatsApp, et passent la commande en confirmée ou injoignable. Fais confirmer l’adresse complète avec la colonia et une référence.',
        en: 'Add your closers in Zuri: each order is assigned automatically, they call or message on WhatsApp, and mark the order as confirmed or unreachable. Have them confirm the full address with the colonia and a reference.',
      },
      {
        fr: 'Prépare le Hot Sale et El Buen Fin dès quelques semaines avant : codes promo, compte à rebours, stock limité et packs 1, 2 ou 3 pièces. Les acheteurs comparent beaucoup pendant ces périodes, une offre simple gagne.',
        en: 'Prepare Hot Sale and El Buen Fin a few weeks ahead: promo codes, countdown, limited stock and 1, 2 or 3 piece bundles. Shoppers compare a lot during these periods, so a simple offer wins.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et optimise sur les achats. Active la relance des paniers abandonnés pour récupérer les clients qui ont commencé le formulaire.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and optimize for purchases. Turn on abandoned cart recovery to win back customers who started the form.',
      },
      {
        fr: 'Exporte tes commandes en CSV pour ta société de livraison et compare chaque semaine les commandes confirmées, livrées et encaissées. Si une zone renvoie trop de colis, relève son prix ou demande une confirmation WhatsApp en plus de l’appel.',
        en: 'Export your orders to CSV for your delivery company and compare confirmed, delivered and collected orders every week. If one zone sends back too many parcels, raise its fee or add a WhatsApp confirmation on top of the call.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau et du cheveu, souvent demandés sur TikTok et Instagram.', en: 'Skin and hair care, often requested on TikTok and Instagram.' },
      { fr: 'Petits appareils de cuisine et gadgets pour la maison, faciles à montrer en vidéo.', en: 'Small kitchen appliances and home gadgets, easy to show on video.' },
      { fr: 'Accessoires de téléphone et petits objets électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Mode, chaussures et accessoires, avec un guide des tailles clair.', en: 'Fashion, shoes and accessories, with a clear size guide.' },
      { fr: 'Cadeaux pour le Día de las Madres et pour Noël, à préparer à l’avance.', en: 'Gifts for Día de las Madres and Christmas, to prepare ahead.' },
      { fr: 'Articles de sport et de bien-être à domicile.', en: 'Home fitness and wellness items.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne au Mexique avec le paiement à la livraison ?', en: 'How do I sell online in Mexico with cash on delivery?' },
        a: {
          fr: 'Crée ta boutique Zuri, écris ta page et ton formulaire en espagnol, règle tes zones de livraison par ville, puis lance une pub Facebook, Instagram ou TikTok. Les commandes arrivent en pago contra entrega, tes closers les confirment et ta société de livraison encaisse à la porte avant de te reverser l’argent.',
          en: 'Create your Zuri store, write your page and form in Spanish, set delivery zones by city, then run a Facebook, Instagram or TikTok ad. Orders come in as pago contra entrega, your closers confirm them and your delivery company collects at the door before paying you back.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Mexique ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Mexico? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, au Mexique, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse à la porte et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. OXXO, SPEI ou les cartes existent sur le marché, mais Zuri ne les encaisse pas pour toi.',
          en: 'With Zuri in Mexico, you collect cash on delivery: the rider or delivery company collects at the door and pays you back. Online payment is not offered by Zuri in this country yet. OXXO, SPEI and cards exist on the market, but Zuri does not process them for you.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix au Mexique ?', en: 'Which currency are my prices shown in for Mexico?' },
        a: {
          fr: 'En pesos mexicains (MXN). Zuri gère cette devise et te la propose automatiquement quand tu crées ta boutique pour le Mexique. Ton client voit le prix exact qu’il paiera au livreur, frais de livraison compris.',
          en: 'In Mexican pesos (MXN). Zuri supports this currency and suggests it automatically when you create your store for Mexico. Your customer sees the exact amount to pay the rider, delivery included.',
        },
      },
      {
        q: { fr: 'Comment réduire les colis refusés au Mexique ?', en: 'How do I reduce refused parcels in Mexico?' },
        a: {
          fr: 'Confirme chaque commande vite, par appel ou WhatsApp, avec le prix total, la colonia et une référence. Livre le plus rapidement possible, et suis dans Zuri les statuts injoignable et retournée pour repérer les zones ou les produits qui posent problème.',
          en: 'Confirm every order quickly, by call or WhatsApp, with the total price, the colonia and a reference. Deliver as fast as you can, and follow the unreachable and returned statuses in Zuri to spot problem areas or products.',
        },
      },
      {
        q: { fr: 'Zuri prend-il une commission sur mes ventes au Mexique ?', en: 'Does Zuri take a commission on my sales in Mexico?' },
        a: {
          fr: 'Non : 0 % de commission, et Zuri est gratuit pendant le lancement. Tu paies ta pub, ta livraison et la commission d’encaissement de ta société de livraison.',
          en: 'No: 0% commission, and Zuri is free during launch. You pay for your ads, your delivery and your delivery company’s cash collection fee.',
        },
      },
    ],
    sources: [
      { label: 'Xataka México : paiement en espèces, OXXO et SPEI dans les achats en ligne (octobre 2026)', url: 'https://www.xataka.com.mx/comercio-electronico/tiendas-online-mexico-pueden-perder-ventas-algo-que-no-consideraron-no-aceptar-pagos-efectivo' },
      CAPECE_ANDINA,
      { label: 'Expansión : Hot Sale 2026, dates et organisation par l’AMVO', url: 'https://expansion.mx/empresas/2026/04/14/hot-sale-2026-cuando-es-y-que-empresas-participan' },
      { label: 'Uno TV : El Buen Fin 2026 du 13 au 17 novembre', url: 'https://www.unotv.com/negocios/el-buen-fin-2026-durara-cinco-dias-la-edicion-16-sera-del-13-al-17-de-noviembre/' },
      DROPI,
    ],
  },
  {
    slug: 'colombie',
    iso: 'CO',
    name: { fr: 'Colombie', en: 'Colombia' },
    inName: 'en Colombie',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'COP', label: { fr: 'peso colombien', en: 'Colombian peso' } },
    cities: ['Bogota', 'Medellín', 'Cali', 'Barranquilla', 'Carthagène', 'Bucaramanga'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Colombie : paiement à la livraison | Zuri',
      en: 'Sell online in Colombia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Colombie : boutique gratuite en pesos, pago contraentrega, closers, zones à Bogota, Medellín et Cali, confirmation WhatsApp et pixels.',
      en: 'Sell online in Colombia: free store in pesos, pago contraentrega, closers, delivery zones in Bogotá, Medellín and Cali, WhatsApp confirmation and pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Colombie, de Bogota à Cali',
      en: 'Sell online in Colombia, from Bogotá to Cali',
    },
    intro: {
      fr: 'La Colombie est souvent présentée comme le pays d’Amérique latine où le pago contraentrega est le plus utilisé. Avec Zuri, tu montes une boutique légère en pesos, avec une page et un formulaire en espagnol, tu reçois tes commandes en paiement à la livraison et tes closers les confirment avant l’envoi.',
      en: 'Colombia is often described as the Latin American country where pago contraentrega (cash on delivery) is used the most. With Zuri, you build a light store in pesos, with a Spanish page and form, take cash on delivery orders and let your closers confirm them before shipping.',
    },
    market: [
      {
        fr: 'Selon la Capece, la Colombie est devant le Pérou pour la part du paiement à la livraison dans le commerce en ligne de la région. Le pago contraentrega est très installé chez les vendeurs qui passent par Facebook, Instagram, TikTok et WhatsApp, et dans le dropshipping local : le client veut voir le colis avant de payer, surtout pour une première commande.',
        en: 'According to Capece, Colombia is ahead of Peru for the share of cash on delivery in the region’s online commerce. Pago contraentrega is deeply rooted among sellers working through Facebook, Instagram, TikTok and WhatsApp, and in local dropshipping: buyers want to see the parcel before paying, especially on a first order.',
      },
      {
        fr: 'Les grandes sociétés de livraison proposent l’encaissement à la livraison. Interrapidísimo l’appelle « Pago en Casa » et annonce reverser l’argent quelques minutes après que le client a reçu et payé. Coordinadora propose un service « Pago Contra Entrega » et annonce plus de 1 600 localités couvertes. Servientrega accepte aussi le paiement à la porte, y compris par QR avec Nequi ou Daviplata via Bre-B, selon Portafolio. Des plateformes comme Dropi relient les vendeurs à ces transporteurs.',
        en: 'The big delivery companies offer cash collection at the door. Interrapidísimo calls it “Pago en Casa” and says it pays you a few minutes after the customer receives and pays. Coordinadora offers a “Pago Contra Entrega” service and says it covers more than 1,600 towns. Servientrega also takes payment at the door, including by QR code with Nequi or Daviplata through Bre-B, according to Portafolio. Platforms such as Dropi connect sellers with these carriers.',
      },
      {
        fr: 'Nequi et Daviplata sont très utilisés au quotidien, ce qui permet à certains clients de payer le livreur sans espèces quand le transporteur le propose. Le vrai risque reste la « novedad » : client absent, adresse incomplète, refus à la porte. Les adresses colombiennes suivent un système de calles et carreras (par exemple Calle 45 # 12-30), à compléter avec le quartier, l’immeuble et l’appartement.',
        en: 'Nequi and Daviplata are widely used day to day, so some customers can pay the rider without cash when the carrier allows it. The real risk is still the “novedad”: customer away, incomplete address, refusal at the door. Colombian addresses follow a calles and carreras system (for example Calle 45 # 12-30), to complete with the neighbourhood, building and apartment.',
      },
      {
        fr: 'Les temps forts : le Día de la Madre (deuxième dimanche de mai, très fort en Colombie), la mi-année et la fin d’année quand beaucoup de salariés touchent leur prima, Amor y Amistad en septembre, le Black Friday, Noël et la rentrée scolaire, qui varie selon les régions. Mercado Libre et Falabella sont bien connus des acheteurs, ta page doit donc inspirer confiance dès le premier écran.',
        en: 'Peak moments: Día de la Madre (second Sunday of May, very big in Colombia), mid year and year end when many employees receive their prima, Amor y Amistad in September, Black Friday, Christmas and back to school, which varies by region. Mercado Libre and Falabella are well known to shoppers, so your page must inspire trust from the first screen.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta page en espagnol colombien, avec un bouton du type « Pedir ahora, pagas al recibir » et des libellés simples : Nombre, Celular (WhatsApp), Departamento, Ciudad, Dirección, Barrio, Indicaciones. Ce sont des textes que tu personnalises dans Zuri.',
        en: 'Write your page in Colombian Spanish, with a button like “Pedir ahora, pagas al recibir” and simple labels: Nombre, Celular (WhatsApp), Departamento, Ciudad, Dirección, Barrio, Indicaciones. You customize these texts in Zuri.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en pesos colombiens, et avec Zuri tu encaisses en Colombie en pago contraentrega, par ta société de livraison. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Nequi, Daviplata ou PSE existent sur le marché, mais Zuri ne les encaisse pas.',
        en: 'Payment: your prices show in Colombian pesos, and with Zuri in Colombia you collect pago contraentrega through your delivery company. Online payment is not offered by Zuri in this country yet. Nequi, Daviplata and PSE exist on the market, but Zuri does not process them.',
      },
      {
        fr: 'Crée des zones par ville (Bogota, Medellín et l’Aire métropolitaine, Cali, Barranquilla) et une zone « reste du pays » avec un prix plus haut. Offre la livraison au-dessus d’un montant pour pousser les packs.',
        en: 'Create zones by city (Bogotá, Medellín and its metro area, Cali, Barranquilla) and a “rest of the country” zone with a higher price. Offer free delivery above a set amount to push bundles.',
      },
      {
        fr: 'Confirme chaque commande par appel ou WhatsApp avant d’imprimer le guide. Avec tes closers dans Zuri, les commandes sont attribuées automatiquement et chacun passe le statut en confirmée ou injoignable : tu évites de payer des allers-retours pour rien.',
        en: 'Confirm every order by call or WhatsApp before printing the shipping label. With your closers in Zuri, orders are assigned automatically and each one marks them confirmed or unreachable, so you stop paying for wasted round trips.',
      },
      {
        fr: 'Propose des packs 1, 2 ou 3 pièces : le coût de livraison et la commission d’encaissement se partagent sur plus d’articles, et ta marge résiste mieux aux retours.',
        en: 'Offer 1, 2 or 3 piece bundles: delivery and collection fees are spread over more items, and your margin holds up better against returns.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok. Utilise un compte à rebours et un stock limité honnêtes pendant le Black Friday et le Día de la Madre.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel. Use honest countdowns and limited stock during Black Friday and Día de la Madre.',
      },
      {
        fr: 'Exporte tes commandes en CSV et compare avec les rapports de ton transporteur : commandes livrées, novedades, argent reversé. Coupe vite les produits ou les villes qui renvoient trop de colis.',
        en: 'Export your orders to CSV and match them with your carrier’s reports: delivered orders, novedades, money paid back. Quickly cut products or cities that send back too many parcels.',
      },
    ],
    productIdeas: [
      { fr: 'Produits de beauté, soins du cheveu et maquillage, souvent demandés en contraentrega.', en: 'Beauty, hair care and makeup, often ordered with contraentrega.' },
      { fr: 'Gaines, vêtements de sport et mode, avec un guide des tailles clair.', en: 'Shapewear, sportswear and fashion, with a clear size guide.' },
      { fr: 'Gadgets de cuisine et de maison, faciles à démontrer en vidéo.', en: 'Kitchen and home gadgets, easy to demo on video.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour le Día de la Madre, Amor y Amistad et Noël.', en: 'Gifts for Día de la Madre, Amor y Amistad and Christmas.' },
      { fr: 'Articles pour bébé et pour animaux de compagnie.', en: 'Baby and pet products.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en contraentrega en Colombie ?', en: 'How do I sell with contraentrega in Colombia?' },
        a: {
          fr: 'Ouvre un compte d’encaissement chez une société de livraison qui le propose (ou passe par une plateforme logistique), crée ta boutique Zuri en espagnol, règle tes zones, et lance ta pub. Tes closers confirment chaque commande, le transporteur encaisse à la porte et te reverse l’argent.',
          en: 'Open a cash collection account with a delivery company that offers it (or go through a logistics platform), create your Zuri store in Spanish, set your zones and run your ad. Your closers confirm each order, the carrier collects at the door and pays you back.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Colombie ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Colombia? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, en Colombie, tu encaisses en paiement à la livraison : ta société de livraison encaisse à la porte (en espèces, ou par QR selon le transporteur) et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays.',
          en: 'With Zuri in Colombia, you collect cash on delivery: your delivery company collects at the door (in cash, or by QR depending on the carrier) and pays you back. Online payment is not offered by Zuri in this country yet.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Colombie ?', en: 'Which currency are my prices shown in for Colombia?' },
        a: {
          fr: 'En pesos colombiens (COP). Zuri gère cette devise et te la propose automatiquement à la création de ta boutique pour la Colombie.',
          en: 'In Colombian pesos (COP). Zuri supports this currency and suggests it automatically when you create your store for Colombia.',
        },
      },
      {
        q: { fr: 'Que faire contre les novedades et les refus ?', en: 'What can I do about novedades and refusals?' },
        a: {
          fr: 'Confirme avant d’expédier, fais valider l’adresse complète (calle, carrera, barrio, indications), envoie un récapitulatif WhatsApp et rappelle le client la veille de la livraison. Dans Zuri, suis les statuts pour repérer les produits et les villes à problème.',
          en: 'Confirm before shipping, validate the full address (calle, carrera, barrio, directions), send a WhatsApp summary and call the customer the day before delivery. In Zuri, follow statuses to spot problem products and cities.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit en Colombie ?', en: 'Is Zuri free in Colombia?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission sur tes ventes. Tu paies ta pub, ta livraison et la commission d’encaissement de ton transporteur.',
          en: 'Zuri is free during launch, with 0% commission on your sales. You pay for your ads, delivery and your carrier’s collection fee.',
        },
      },
    ],
    sources: [
      { label: 'Interrapidísimo : service Pago en Casa', url: 'https://www.interrapidisimo.com/pago-en-casa' },
      { label: 'Coordinadora : service Pago Contra Entrega', url: 'https://www.coordinadora.com/servicios/pago-contra-entrega/' },
      { label: 'Portafolio : Servientrega et Cobre, paiement par QR à la livraison avec Nequi et Daviplata (juillet 2026)', url: 'https://www.portafolio.co/tecnologia/pagos-contraentrega-de-servientrega-crecen-35-con-la-alianza-estrategica-con-la-fintech-cobre-499074' },
      CAPECE_ANDINA,
      DROPI,
    ],
  },
  {
    slug: 'perou',
    iso: 'PE',
    name: { fr: 'Pérou', en: 'Peru' },
    inName: 'au Pérou',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'PEN', label: { fr: 'sol péruvien', en: 'Peruvian sol' } },
    cities: ['Lima', 'Arequipa', 'Trujillo', 'Chiclayo', 'Piura', 'Cusco'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Pérou : paiement à la livraison | Zuri',
      en: 'Sell online in Peru: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Pérou : boutique gratuite en soles, pago contra entrega à Lima, Arequipa et Trujillo, closers, confirmation WhatsApp et pixels.',
      en: 'Sell online in Peru: free store in soles, pago contra entrega in Lima, Arequipa and Trujillo, closers, WhatsApp confirmation and pixels.',
    },
    h1: {
      fr: 'Vendre en ligne au Pérou, de Lima à Arequipa',
      en: 'Sell online in Peru, from Lima to Arequipa',
    },
    intro: {
      fr: 'Au Pérou, le pago contra entrega reste très utilisé par les petites marques et les vendeurs qui passent par Facebook, TikTok et WhatsApp. Avec Zuri, tu montes une boutique rapide en soles, en espagnol, tu reçois tes commandes en paiement à la livraison et ton équipe les confirme avant l’envoi.',
      en: 'In Peru, pago contra entrega (cash on delivery) is still widely used by small brands and sellers working through Facebook, TikTok and WhatsApp. With Zuri, you build a fast store in soles, in Spanish, take cash on delivery orders and let your team confirm them before shipping.',
    },
    market: [
      {
        fr: 'Selon la Capece (Chambre péruvienne du commerce électronique), environ 10 % des transactions en ligne au Pérou se font en paiement à la livraison, ce qui place le pays au deuxième rang en Amérique latine, juste derrière la Colombie. Toujours selon la Capece, cette pratique est surtout utilisée par les entrepreneurs et les petites entreprises, et environ 30 % des sociétés de livraison du dernier kilomètre la proposent.',
        en: 'According to Capece (the Peruvian e-commerce chamber), about 10% of online transactions in Peru are paid on delivery, which ranks the country second in Latin America, just behind Colombia. Also according to Capece, it is mainly used by entrepreneurs and small businesses, and about 30% of last-mile delivery companies offer it.',
      },
      {
        fr: 'Lima concentre l’essentiel : selon la Capece, environ 45 % des livraisons en paiement à la livraison s’y font, devant Arequipa et Trujillo. La ville est immense, et chaque district (Miraflores, San Juan de Lurigancho, Los Olivos, Ate…) a ses délais. Les adresses se complètent souvent d’une référence (« frente al parque », « al costado de la bodega »), à demander au client.',
        en: 'Lima is where most of it happens: according to Capece, about 45% of cash on delivery shipments go there, ahead of Arequipa and Trujillo. The city is huge, and each district (Miraflores, San Juan de Lurigancho, Los Olivos, Ate and so on) has its own delays. Addresses are often completed with a reference (“frente al parque”, “al costado de la bodega”), so ask the customer for one.',
      },
      {
        fr: 'Yape et Plin sont des portefeuilles très utilisés au quotidien au Pérou, et beaucoup de vendeurs sur les réseaux sociaux les connaissent bien. Des plateformes comme Dropi, présentes au Pérou, travaillent en paiement à la livraison avec des transporteurs partenaires. Pour la province, beaucoup de vendeurs envoient par agence et demandent un acompte, sur leur propre compte.',
        en: 'Yape and Plin are wallets used every day in Peru, and many social media sellers know them well. Platforms such as Dropi, active in Peru, work with cash on delivery through partner carriers. For the provinces, many sellers ship through agencies and ask for a deposit, to their own account.',
      },
      {
        fr: 'Facebook, Instagram et TikTok servent à trouver les clients, et WhatsApp à conclure. Les temps forts : le Cyber Wow organisé par l’IAB Perú jusqu’à trois fois par an (en 2026, une édition a eu lieu du 13 au 16 juillet), le Día de la Madre (deuxième dimanche de mai), les Fiestas Patrias fin juillet, la rentrée scolaire en mars, le Black Friday et Noël.',
        en: 'Facebook, Instagram and TikTok bring in customers, and WhatsApp closes the sale. Peak moments: Cyber Wow, run by IAB Perú up to three times a year (in 2026, one edition ran from 13 to 16 July), Día de la Madre (second Sunday of May), Fiestas Patrias at the end of July, back to school in March, Black Friday and Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta page en espagnol péruvien : bouton (« Pedir ahora, pagas al recibir »), libellés (Nombre, Celular WhatsApp, Distrito, Dirección, Referencia) et fiche produit claire avec le prix en soles. Tout se personnalise dans Zuri.',
        en: 'Write your page in Peruvian Spanish: button (“Pedir ahora, pagas al recibir”), labels (Nombre, Celular WhatsApp, Distrito, Dirección, Referencia) and a clear product page with the price in soles. You customize all of it in Zuri.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en soles, et avec Zuri tu encaisses au Pérou en paiement à la livraison. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Yape et Plin existent sur le marché, mais Zuri ne les encaisse pas ; un acompte par Yape se fait sur ton propre compte, en dehors de Zuri.',
        en: 'Payment: your prices show in soles, and with Zuri in Peru you collect cash on delivery. Online payment is not offered by Zuri in this country yet. Yape and Plin exist on the market, but Zuri does not process them; a Yape deposit goes to your own account, outside Zuri.',
      },
      {
        fr: 'Découpe Lima en zones par groupes de districts (Lima moderne, Lima Norte, Lima Este, Lima Sur, Callao) avec un prix par zone, puis ajoute Arequipa, Trujillo et une zone « province ».',
        en: 'Split Lima into zones by groups of districts (modern Lima, Lima Norte, Lima Este, Lima Sur, Callao) with a price per zone, then add Arequipa, Trujillo and a “provinces” zone.',
      },
      {
        fr: 'Mets tes closers dans Zuri : les commandes leur sont attribuées automatiquement, ils confirment par appel ou WhatsApp et passent la commande en confirmée ou injoignable. Fais toujours valider la référence de l’adresse.',
        en: 'Add your closers in Zuri: orders are assigned automatically, they confirm by call or WhatsApp and mark the order confirmed or unreachable. Always have them validate the address reference.',
      },
      {
        fr: 'Prépare chaque Cyber Wow et les Fiestas Patrias avec des codes promo, des packs 1, 2 ou 3 pièces et un stock limité affiché honnêtement.',
        en: 'Prepare each Cyber Wow and Fiestas Patrias with promo codes, 1, 2 or 3 piece bundles and honestly displayed limited stock.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et optimise sur les achats pour attirer des clients qui confirment.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and optimize for purchases to attract customers who confirm.',
      },
      {
        fr: 'Exporte tes commandes en CSV et suis le taux de livraison par district : si un secteur renvoie trop de colis, relève son prix ou demande un acompte.',
        en: 'Export your orders to CSV and track delivery rate by district: if one area sends back too many parcels, raise its fee or ask for a deposit.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements, chaussures et accessoires, catégories où la Capece observe beaucoup de paiement à la livraison.', en: 'Clothing, shoes and accessories, categories where Capece sees a lot of cash on delivery.' },
      { fr: 'Articles de sport et de bien-être.', en: 'Sports and wellness items.' },
      { fr: 'Soins de la peau et du cheveu, souvent demandés sur TikTok.', en: 'Skin and hair care, often requested on TikTok.' },
      { fr: 'Gadgets de cuisine et de maison.', en: 'Kitchen and home gadgets.' },
      { fr: 'Fournitures et sacs pour la rentrée de mars.', en: 'School supplies and bags for the March back to school.' },
      { fr: 'Vêtements chauds pour l’hiver à Lima et dans les Andes.', en: 'Warm clothes for winter in Lima and the Andes.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en contra entrega au Pérou ?', en: 'How do I sell with contra entrega in Peru?' },
        a: {
          fr: 'Choisis une société de livraison qui encaisse pour toi à Lima, crée ta boutique Zuri en espagnol avec tes zones par district, puis lance ta pub. Tes closers confirment, le livreur encaisse à la porte et te reverse l’argent.',
          en: 'Pick a delivery company that collects cash for you in Lima, create your Zuri store in Spanish with zones by district, then run your ad. Your closers confirm, the rider collects at the door and pays you back.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Pérou ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Peru? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, au Pérou, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Yape, Plin ou les cartes existent sur le marché, mais Zuri ne les encaisse pas.',
          en: 'With Zuri in Peru, you collect cash on delivery: the rider or delivery company collects and pays you back. Online payment is not offered by Zuri in this country yet. Yape, Plin and cards exist on the market, but Zuri does not process them.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix au Pérou ?', en: 'Which currency are my prices shown in for Peru?' },
        a: {
          fr: 'En soles (PEN). Zuri gère cette devise et te la propose automatiquement à la création de ta boutique pour le Pérou.',
          en: 'In soles (PEN). Zuri supports this currency and suggests it automatically when you create your store for Peru.',
        },
      },
      {
        q: { fr: 'Comment livrer en province au Pérou ?', en: 'How do I deliver to the provinces in Peru?' },
        a: {
          fr: 'Crée une zone « province » à part dans Zuri avec son propre prix. Vérifie si ton transporteur encaisse dans ces villes ; sinon, beaucoup de vendeurs envoient par agence avec un acompte sur leur propre compte.',
          en: 'Create a separate “provinces” zone in Zuri with its own price. Check whether your carrier collects in those cities; if not, many sellers ship through agencies with a deposit to their own account.',
        },
      },
      {
        q: { fr: 'Zuri prend-il une commission au Pérou ?', en: 'Does Zuri take a commission in Peru?' },
        a: {
          fr: 'Non : 0 % de commission, et Zuri est gratuit pendant le lancement.',
          en: 'No: 0% commission, and Zuri is free during launch.',
        },
      },
    ],
    sources: [
      CAPECE_ANDINA,
      { label: 'Infobae : Cyber Wow 2026, organisé par l’IAB Perú (juillet 2026)', url: 'https://www.infobae.com/peru/2026/07/13/cyber-wow-2026-que-marcas-tiendas-y-aerolineas-participan-en-las-ofertas-por-fiestas-patrias/' },
      DROPI,
    ],
  },
  {
    slug: 'equateur',
    iso: 'EC',
    name: { fr: 'Équateur', en: 'Ecuador' },
    inName: 'en Équateur',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'USD', label: { fr: 'dollar américain (monnaie officielle de l’Équateur)', en: 'US dollar (Ecuador’s official currency)' } },
    cities: ['Guayaquil', 'Quito', 'Cuenca', 'Santo Domingo', 'Machala', 'Manta'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Équateur : paiement à la livraison | Zuri',
      en: 'Sell online in Ecuador: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Équateur : boutique gratuite en dollars, paiement à la livraison à Guayaquil et Quito, closers, confirmation WhatsApp et pixels.',
      en: 'Sell online in Ecuador: free store in US dollars, cash on delivery in Guayaquil and Quito, closers, WhatsApp confirmation and pixels.',
    },
    h1: {
      fr: 'Vendre en ligne en Équateur, de Guayaquil à Quito',
      en: 'Sell online in Ecuador, from Guayaquil to Quito',
    },
    intro: {
      fr: 'En Équateur, WhatsApp est au cœur des achats en ligne, et le paiement à la livraison reste utilisé à côté de la carte. Avec Zuri, tu montes une boutique en dollars, la monnaie du pays, avec une page en espagnol, tu reçois des commandes en paiement à la livraison et tes closers les confirment.',
      en: 'In Ecuador, WhatsApp is at the heart of online shopping, and cash on delivery is still used next to cards. With Zuri, you build a store in US dollars, the country’s currency, with a Spanish page, take cash on delivery orders and let your closers confirm them.',
    },
    market: [
      {
        fr: 'Selon l’étude de la Chambre équatorienne du commerce électronique (CECE) et de l’université UEES, relayée par Vistazo en février 2025, WhatsApp est la plateforme préférée des Équatoriens pour acheter en ligne (74 %), devant Instagram (72 %) et Facebook (52 %). La carte de crédit (44 %) et la carte de débit (31 %) arrivent en tête des préférences de paiement, mais le paiement en espèces à la livraison et le dépôt bancaire restent utilisés.',
        en: 'According to the study by the Ecuadorian e-commerce chamber (CECE) and UEES university, reported by Vistazo in February 2025, WhatsApp is Ecuadorians’ favourite platform for buying online (74%), ahead of Instagram (72%) and Facebook (52%). Credit cards (44%) and debit cards (31%) lead payment preferences, but cash on delivery and bank deposits are still in use.',
      },
      {
        fr: 'L’Équateur utilise le dollar américain : pas de conversion à expliquer, et des prix ronds faciles à annoncer. Des plateformes de dropshipping comme Dropi, présentes en Équateur, travaillent en paiement à la livraison avec des transporteurs partenaires. Avant de lancer, demande à ta société de livraison les villes où elle encaisse, sa commission et son délai de reversement.',
        en: 'Ecuador uses the US dollar: no conversion to explain, and round prices that are easy to announce. Dropshipping platforms such as Dropi, active in Ecuador, work with cash on delivery through partner carriers. Before you launch, ask your delivery company where it collects, its commission and its payout delay.',
      },
      {
        fr: 'Le pays a deux grands pôles très différents : Guayaquil sur la côte, plus grande ville et cœur commercial, et Quito dans la Sierra, la capitale, étirée du nord au sud. Selon Bloomberg Línea, les coûts de transport restent un frein pour le commerce en ligne, donc un prix de livraison par zone bien réglé protège ta marge.',
        en: 'The country has two very different hubs: Guayaquil on the coast, the largest city and commercial heart, and Quito in the Sierra, the capital, stretched from north to south. According to Bloomberg Línea, transport costs remain a hurdle for online commerce, so a well-set delivery price per zone protects your margin.',
      },
      {
        fr: 'Les temps forts : le Día de la Madre (deuxième dimanche de mai), la rentrée scolaire qui tombe à des moments différents sur la côte (vers avril et mai) et dans la Sierra (vers septembre), le Black Friday et Noël.',
        en: 'Peak moments: Día de la Madre (second Sunday of May), back to school, which falls at different times on the coast (around April and May) and in the Sierra (around September), Black Friday and Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Écris tout en espagnol : fiche produit, bouton (« Pedir ahora, pagas al recibir ») et libellés du formulaire (Nombre, Celular WhatsApp, Ciudad, Sector o barrio, Dirección, Referencia). Tu les personnalises dans Zuri.',
        en: 'Write everything in Spanish: product page, button (“Pedir ahora, pagas al recibir”) and form labels (Nombre, Celular WhatsApp, Ciudad, Sector o barrio, Dirección, Referencia). You customize them in Zuri.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en dollars américains, la monnaie de l’Équateur, et avec Zuri tu encaisses en paiement à la livraison. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Si un client fait un dépôt bancaire à l’avance, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Payment: your prices show in US dollars, Ecuador’s currency, and with Zuri you collect cash on delivery. Online payment is not offered by Zuri in this country yet. If a customer makes a bank deposit upfront, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée des zones séparées pour Guayaquil (avec Samborondón et Durán), Quito (avec les vallées) et une zone « autres villes ». Offre la livraison au-dessus d’un montant pour pousser les packs.',
        en: 'Create separate zones for Guayaquil (with Samborondón and Durán), Quito (with the valleys) and an “other cities” zone. Offer free delivery above a set amount to push bundles.',
      },
      {
        fr: 'Comme WhatsApp est le canal préféré, mets un bouton WhatsApp bien visible et fais confirmer chaque commande par tes closers dans Zuri : attribution automatique, statut confirmée ou injoignable.',
        en: 'Since WhatsApp is the favourite channel, add a visible WhatsApp button and have your closers confirm every order in Zuri: automatic assignment, confirmed or unreachable status.',
      },
      {
        fr: 'Propose des packs 1, 2 ou 3 pièces avec un prix rond en dollars, simple à annoncer pendant l’appel de confirmation.',
        en: 'Offer 1, 2 or 3 piece bundles at a round dollar price, easy to state during the confirmation call.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et active la relance des paniers abandonnés.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and turn on abandoned cart recovery.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau, cosmétiques et parfums, souvent demandés sur Instagram.', en: 'Skin care, cosmetics and perfumes, often requested on Instagram.' },
      { fr: 'Mode et chaussures, avec un guide des tailles clair.', en: 'Fashion and shoes, with a clear size guide.' },
      { fr: 'Gadgets de cuisine et de maison.', en: 'Kitchen and home gadgets.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Fournitures et sacs scolaires, à préparer selon la rentrée de la côte ou de la Sierra.', en: 'School supplies and bags, timed to the coast or Sierra back to school.' },
      { fr: 'Cadeaux pour le Día de la Madre et Noël.', en: 'Gifts for Día de la Madre and Christmas.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Équateur avec le paiement à la livraison ?', en: 'How do I sell online in Ecuador with cash on delivery?' },
        a: {
          fr: 'Crée ta boutique Zuri en espagnol, règle tes zones à Guayaquil, Quito et dans les autres villes, choisis une société de livraison qui encaisse pour toi, puis lance ta pub. Tes closers confirment chaque commande par appel ou WhatsApp.',
          en: 'Create your Zuri store in Spanish, set zones in Guayaquil, Quito and other cities, pick a delivery company that collects cash for you, then run your ad. Your closers confirm every order by call or WhatsApp.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Équateur ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Ecuador? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, en Équateur, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays.',
          en: 'With Zuri in Ecuador, you collect cash on delivery: the rider or delivery company collects and pays you back. Online payment is not offered by Zuri in this country yet.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix en Équateur ?', en: 'Which currency are my prices shown in for Ecuador?' },
        a: {
          fr: 'En dollars américains (USD), la monnaie officielle de l’Équateur. Zuri gère cette devise et te la propose automatiquement à la création de ta boutique pour l’Équateur.',
          en: 'In US dollars (USD), Ecuador’s official currency. Zuri supports it and suggests it automatically when you create your store for Ecuador.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit en Équateur ?', en: 'Is Zuri free in Ecuador?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission. Tu paies ta pub et ta livraison.',
          en: 'Zuri is free during launch, with 0% commission. You pay for your ads and delivery.',
        },
      },
    ],
    sources: [
      { label: 'Vistazo : WhatsApp, application préférée des Équatoriens pour acheter en ligne, étude CECE et UEES (février 2025)', url: 'https://www.vistazo.com/portafolio/economia/whatsapp-aplicacion-preferida-ecuatorianos-realizar-compras-linea-GE8732594' },
      { label: 'Bloomberg Línea : habitudes d’achat en ligne en Équateur (février 2025)', url: 'https://www.bloomberglinea.com/latinoamerica/ecuador/que-compran-los-ecuatorianos-en-internet-claves-sobre-marcas-y-habitos/' },
      DROPI,
    ],
  },
  {
    slug: 'guatemala',
    iso: 'GT',
    name: { fr: 'Guatemala', en: 'Guatemala' },
    inName: 'au Guatemala',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'GTQ', label: { fr: 'quetzal guatémaltèque', en: 'Guatemalan quetzal' } },
    cities: ['Guatemala', 'Mixco', 'Villa Nueva', 'Quetzaltenango', 'Escuintla'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Guatemala : paiement à la livraison | Zuri',
      en: 'Sell online in Guatemala: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Guatemala : boutique gratuite en quetzals, paiement à la livraison, closers, zones à Guatemala, Mixco et Villa Nueva et pixels.',
      en: 'Sell online in Guatemala: free store in quetzals, cash on delivery, closers, delivery zones in Guatemala City, Mixco and Villa Nueva, plus pixels.',
    },
    h1: {
      fr: 'Vendre en ligne au Guatemala, de la capitale à Quetzaltenango',
      en: 'Sell online in Guatemala, from the capital to Quetzaltenango',
    },
    intro: {
      fr: 'Au Guatemala, les réseaux sociaux sont le premier canal de vente en ligne, et beaucoup de clients préfèrent encore payer à la livraison. Avec Zuri, tu montes une boutique en quetzals, en espagnol, tu reçois tes commandes en pago contra entrega et ton équipe les confirme avant l’envoi.',
      en: 'In Guatemala, social media is the top online sales channel, and many customers still prefer to pay on delivery. With Zuri, you build a store in quetzals, in Spanish, take orders as pago contra entrega (cash on delivery) and let your team confirm them before shipping.',
    },
    market: [
      {
        fr: 'Selon une étude relayée par Prensa Libre en juin 2026, les réseaux sociaux restent le principal canal de vente en ligne au Guatemala, avec 45,8 % des achats en ligne, devant les sites marchands (38,3 %). Les cartes mènent les paiements, mais beaucoup de consommateurs préfèrent encore le paiement à la livraison, ce qui fait du pays un marché hybride.',
        en: 'According to a study reported by Prensa Libre in June 2026, social media remains the main online sales channel in Guatemala, with 45.8% of online purchases, ahead of online stores (38.3%). Cards lead payments, but many consumers still prefer cash on delivery, which makes the country a hybrid market.',
      },
      {
        fr: 'Des sociétés de livraison proposent l’encaissement pour le vendeur. Cargo Expreso, par exemple, présente un service « Cobro Por Ti » : il livre, encaisse la valeur de la marchandise auprès du destinataire et remet ensuite un relevé des encaissements. Des plateformes comme Dropi, présentes au Guatemala, travaillent aussi en paiement à la livraison. Demande la commission, la couverture et le délai de reversement avant de lancer.',
        en: 'Delivery companies offer cash collection for sellers. Cargo Expreso, for example, describes a “Cobro Por Ti” service: it delivers, collects the value of the goods from the recipient and then sends a statement of collections. Platforms such as Dropi, active in Guatemala, also work with cash on delivery. Ask about the commission, coverage and payout delay before you launch.',
      },
      {
        fr: 'La capitale fonctionne par zonas numérotées (Zona 1, Zona 10, Zona 18…), et l’agglomération déborde sur Mixco, Villa Nueva et d’autres municipalités voisines. Une adresse complète donne la zone, la rue ou l’avenue, le numéro et souvent une référence. Les trajets peuvent être longs aux heures de pointe.',
        en: 'The capital works with numbered zonas (Zona 1, Zona 10, Zona 18 and so on), and the metro area spills into Mixco, Villa Nueva and other neighbouring municipalities. A full address gives the zone, street or avenue, number and often a reference. Trips can be long at rush hour.',
      },
      {
        fr: 'WhatsApp et Facebook sont au centre de la relation avec les clients, et TikTok et Instagram servent aussi à trouver des acheteurs. Les temps forts : le Día de la Madre le 10 mai, le Bono 14 versé en juillet aux salariés, le Black Friday, l’aguinaldo de décembre et Noël, ainsi que la rentrée scolaire en janvier.',
        en: 'WhatsApp and Facebook are central to customer contact, and TikTok and Instagram also bring in buyers. Peak moments: Día de la Madre on 10 May, the Bono 14 paid to employees in July, Black Friday, the December aguinaldo and Christmas, and back to school in January.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta page en espagnol : bouton (« Pedir ahora, pagas al recibir »), libellés (Nombre, Teléfono WhatsApp, Departamento, Municipio, Zona, Dirección, Referencia) et fiche produit avec le prix en quetzals. Tu les personnalises dans Zuri.',
        en: 'Write your page in Spanish: button (“Pedir ahora, pagas al recibir”), labels (Nombre, Teléfono WhatsApp, Departamento, Municipio, Zona, Dirección, Referencia) and a product page priced in quetzals. You customize them in Zuri.',
      },
      {
        fr: 'Paiement : tes prix s’affichent en quetzals, et avec Zuri tu encaisses au Guatemala en paiement à la livraison. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays. Si un client paie un acompte par virement, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Payment: your prices show in quetzals, and with Zuri in Guatemala you collect cash on delivery. Online payment is not offered by Zuri in this country yet. If a customer pays a deposit by transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée des zones de livraison par groupes de zonas dans la capitale, puis Mixco, Villa Nueva et une zone « départements » avec un prix plus élevé.',
        en: 'Create delivery zones by groups of zonas in the capital, then Mixco, Villa Nueva and a “departments” zone with a higher price.',
      },
      {
        fr: 'Mets tes closers dans Zuri : attribution automatique des commandes, confirmation par appel ou WhatsApp, statut confirmée ou injoignable. Un client rappelé vite refuse moins le colis.',
        en: 'Add your closers in Zuri: automatic order assignment, confirmation by call or WhatsApp, confirmed or unreachable status. A customer called back quickly refuses the parcel less often.',
      },
      {
        fr: 'Prépare tes offres pour les périodes où les salariés touchent le Bono 14 et l’aguinaldo : packs 1, 2 ou 3 pièces, codes promo et compte à rebours honnête.',
        en: 'Prepare offers for the periods when employees receive the Bono 14 and aguinaldo: 1, 2 or 3 piece bundles, promo codes and an honest countdown.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et active la relance des paniers abandonnés.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and turn on abandoned cart recovery.',
      },
    ],
    productIdeas: [
      { fr: 'Mode, chaussures et accessoires, souvent vendus par Facebook et Instagram.', en: 'Fashion, shoes and accessories, often sold through Facebook and Instagram.' },
      { fr: 'Soins de la peau et du cheveu.', en: 'Skin and hair care.' },
      { fr: 'Gadgets de cuisine et de maison, faciles à montrer en vidéo.', en: 'Kitchen and home gadgets, easy to show on video.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour le Día de la Madre et Noël.', en: 'Gifts for Día de la Madre and Christmas.' },
      { fr: 'Fournitures scolaires pour la rentrée de janvier.', en: 'School supplies for the January back to school.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en contra entrega au Guatemala ?', en: 'How do I sell with contra entrega in Guatemala?' },
        a: {
          fr: 'Choisis une société de livraison qui encaisse pour toi, crée ta boutique Zuri en espagnol avec tes zones, puis lance ta pub Facebook ou TikTok. Tes closers confirment, le livreur encaisse à la porte et te reverse l’argent.',
          en: 'Pick a delivery company that collects cash for you, create your Zuri store in Spanish with your zones, then run your Facebook or TikTok ad. Your closers confirm, the rider collects at the door and pays you back.',
        },
      },
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Guatemala ? Quels moyens de paiement ?', en: 'Can I take online payments with Zuri in Guatemala? Which payment methods?' },
        a: {
          fr: 'Avec Zuri, au Guatemala, tu encaisses en paiement à la livraison : le livreur ou la société de livraison encaisse et te reverse l’argent. Le paiement en ligne n’est pas encore proposé par Zuri dans ce pays.',
          en: 'With Zuri in Guatemala, you collect cash on delivery: the rider or delivery company collects and pays you back. Online payment is not offered by Zuri in this country yet.',
        },
      },
      {
        q: { fr: 'En quelle devise s’affichent mes prix au Guatemala ?', en: 'Which currency are my prices shown in for Guatemala?' },
        a: {
          fr: 'En quetzals (GTQ). Zuri gère cette devise et te la propose automatiquement à la création de ta boutique pour le Guatemala.',
          en: 'In quetzals (GTQ). Zuri supports this currency and suggests it automatically when you create your store for Guatemala.',
        },
      },
      {
        q: { fr: 'Zuri est-il gratuit au Guatemala ?', en: 'Is Zuri free in Guatemala?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec 0 % de commission. Tu paies ta pub, ta livraison et la commission d’encaissement de ton transporteur.',
          en: 'Zuri is free during launch, with 0% commission. You pay for your ads, delivery and your carrier’s collection fee.',
        },
      },
    ],
    sources: [
      { label: 'Prensa Libre : achats en ligne au Guatemala, réseaux sociaux et paiement à la livraison (juin 2026)', url: 'https://www.prensalibre.com/?p=25505950' },
      { label: 'Prensa Libre : Cargo Expreso et son service Cobro Por Ti (contenu partenaire, novembre 2021)', url: 'https://www.prensalibre.com/c-studio/cargo-expreso-se-entrega-a-tu-exito/' },
      DROPI,
    ],
  },
]

export const DELIVERY_W2_LATAM: Record<string, L10n> = {
  mexique: {
    fr: 'Au Mexique, l’encaissement à la livraison passe par des sociétés de livraison et des plateformes logistiques qui le proposent, souvent sur contrat. Les distances entre Mexico, Guadalajara et Monterrey sont grandes, et une adresse complète (colonia, code postal, référence) évite bien des retours.',
    en: 'In Mexico, cash collection goes through delivery companies and logistics platforms that offer it, often under contract. Distances between Mexico City, Guadalajara and Monterrey are large, and a full address (colonia, postal code, reference) prevents many returns.',
  },
  colombie: {
    fr: 'En Colombie, Interrapidísimo, Coordinadora et Servientrega proposent l’encaissement à la livraison, et des plateformes comme Dropi relient les vendeurs à ces transporteurs. Le client paie à la porte, et l’argent t’est reversé selon les conditions de ton transporteur.',
    en: 'In Colombia, Interrapidísimo, Coordinadora and Servientrega offer cash collection at the door, and platforms such as Dropi connect sellers with these carriers. The customer pays at the door, and the money is paid back to you on your carrier’s terms.',
  },
  perou: {
    fr: 'Au Pérou, une partie des sociétés de livraison du dernier kilomètre propose l’encaissement à la livraison, surtout à Lima, qui concentre l’essentiel de ces livraisons. Pour la province, beaucoup de vendeurs envoient par agence avec un acompte.',
    en: 'In Peru, part of the last-mile delivery companies offer cash collection, mainly in Lima, where most of these deliveries happen. For the provinces, many sellers ship through agencies with a deposit.',
  },
  equateur: {
    fr: 'En Équateur, les ventes se concluent souvent sur WhatsApp et se livrent surtout à Guayaquil et à Quito, avec des transporteurs qui encaissent à la porte selon les villes. Les prix en dollars simplifient le paiement au livreur.',
    en: 'In Ecuador, sales are often closed on WhatsApp and delivered mostly in Guayaquil and Quito, with carriers that collect at the door depending on the city. Prices in US dollars make paying the rider simple.',
  },
  guatemala: {
    fr: 'Au Guatemala, des sociétés de livraison comme Cargo Expreso encaissent la valeur de la marchandise à la porte puis reversent l’argent au vendeur. Les livraisons se concentrent dans la capitale, à Mixco et à Villa Nueva, avec des délais plus longs vers les départements.',
    en: 'In Guatemala, delivery companies such as Cargo Expreso collect the value of the goods at the door and then pay the seller back. Deliveries are concentrated in the capital, Mixco and Villa Nueva, with longer delays to the departments.',
  },
}

export const CITIES_W2_LATAM: CityData[] = [
  { slug: 'mexico-city', name: 'Mexico', nameEn: 'Mexico City', country: 'mexique', big: true, areas: ['Cuauhtémoc', 'Benito Juárez', 'Miguel Hidalgo', 'Coyoacán', 'Iztapalapa', 'Gustavo A. Madero', 'Álvaro Obregón', 'Tlalpan', 'Naucalpan', 'Ecatepec'], note: { fr: 'Capitale du Mexique, Mexico forme avec les municipalités voisines de l’État de Mexico l’une des plus grandes agglomérations du continent, et le premier marché du commerce en ligne du pays.', en: 'Mexico’s capital, Mexico City forms with the neighbouring municipalities of the State of Mexico one of the largest metro areas in the Americas, and the country’s biggest online market.' }, tip: { fr: 'Sépare les alcaldías centrales (Cuauhtémoc, Benito Juárez, Miguel Hidalgo) des secteurs éloignés et de l’État de Mexico (Naucalpan, Ecatepec), avec des prix différents, et exige la colonia et le code postal.', en: 'Separate the central alcaldías (Cuauhtémoc, Benito Juárez, Miguel Hidalgo) from outlying areas and the State of Mexico (Naucalpan, Ecatepec), with different prices, and require the colonia and postal code.' } },
  { slug: 'guadalajara', name: 'Guadalajara', country: 'mexique', areas: ['Centro', 'Americana', 'Providencia', 'Chapalita', 'Zapopan', 'Tlaquepaque', 'Tonalá', 'Tlajomulco'], note: { fr: 'L’une des plus grandes agglomérations du Mexique, Guadalajara est un pôle commercial et technologique de l’ouest du pays.', en: 'One of Mexico’s largest metro areas, Guadalajara is a commercial and tech hub in the west of the country.' }, tip: { fr: 'L’agglomération couvre plusieurs municipalités : crée une zone Guadalajara et Zapopan, une autre pour Tlaquepaque et Tonalá, et une zone plus chère pour Tlajomulco.', en: 'The metro area spans several municipalities: create one zone for Guadalajara and Zapopan, another for Tlaquepaque and Tonalá, and a pricier zone for Tlajomulco.' } },
  { slug: 'monterrey', name: 'Monterrey', country: 'mexique', areas: ['Centro', 'Cumbres', 'San Pedro Garza García', 'San Nicolás de los Garza', 'Guadalupe', 'Apodaca', 'Santa Catarina', 'Escobedo'], note: { fr: 'Capitale du Nuevo León, Monterrey est un grand centre industriel et d’affaires du nord du Mexique.', en: 'Capital of Nuevo León, Monterrey is a major industrial and business centre in northern Mexico.' }, tip: { fr: 'Groupe tes livraisons par municipalité (Monterrey, San Pedro, San Nicolás, Guadalupe, Apodaca) et évite les heures de pointe sur les grands axes pour tenir tes délais.', en: 'Group deliveries by municipality (Monterrey, San Pedro, San Nicolás, Guadalupe, Apodaca) and avoid rush hour on the main roads to keep your delays.' } },
  { slug: 'bogota', name: 'Bogota', nameEn: 'Bogotá', country: 'colombie', big: true, areas: ['Usaquén', 'Chapinero', 'Teusaquillo', 'Suba', 'Engativá', 'Fontibón', 'Kennedy', 'Bosa', 'Ciudad Bolívar', 'Soacha'], note: { fr: 'Capitale et plus grande ville de Colombie, Bogota concentre une grande partie des commandes en ligne du pays.', en: 'Colombia’s capital and largest city, Bogotá accounts for a large share of the country’s online orders.' }, tip: { fr: 'Découpe par localidades (nord, centre, ouest, sud) et mets Soacha dans une zone à part. Fais toujours préciser l’adresse en calle et carrera, avec l’interior ou l’appartement.', en: 'Split by localidades (north, centre, west, south) and put Soacha in a separate zone. Always get the address in calle and carrera, with the interior or apartment number.' } },
  { slug: 'medellin', name: 'Medellín', country: 'colombie', areas: ['El Poblado', 'Laureles', 'Belén', 'Robledo', 'Aranjuez', 'Manrique', 'Envigado', 'Itagüí', 'Sabaneta', 'Bello'], note: { fr: 'Deuxième ville de Colombie, Medellín est un grand centre commercial et de mode, au cœur de la vallée d’Aburrá.', en: 'Colombia’s second city, Medellín is a major commercial and fashion centre in the Aburrá Valley.' }, tip: { fr: 'La vallée d’Aburrá regroupe plusieurs municipalités : crée une zone Medellín et des zones voisines pour Envigado, Itagüí, Sabaneta et Bello, avec des prix adaptés aux pentes et aux distances.', en: 'The Aburrá Valley groups several municipalities: create a Medellín zone and neighbouring zones for Envigado, Itagüí, Sabaneta and Bello, with prices adapted to hills and distances.' } },
  { slug: 'cali', name: 'Cali', country: 'colombie', areas: ['San Fernando', 'Granada', 'Ciudad Jardín', 'El Ingenio', 'Menga', 'Siloé', 'Aguablanca', 'Jamundí'], note: { fr: 'Principale ville du sud-ouest colombien, Cali est un pôle commercial important du Valle del Cauca.', en: 'The main city of south-western Colombia, Cali is an important commercial hub in Valle del Cauca.' }, tip: { fr: 'Sépare le nord et le centre, le sud (Ciudad Jardín, El Ingenio), l’est (Aguablanca) et Jamundí, et confirme bien le barrio, car les noms se ressemblent d’un secteur à l’autre.', en: 'Separate the north and centre, the south (Ciudad Jardín, El Ingenio), the east (Aguablanca) and Jamundí, and confirm the barrio carefully, as names can look alike from one area to another.' } },
  { slug: 'lima', name: 'Lima', country: 'perou', big: true, areas: ['Miraflores', 'San Isidro', 'Santiago de Surco', 'San Juan de Lurigancho', 'Los Olivos', 'San Martín de Porres', 'Comas', 'Ate', 'Villa El Salvador', 'Callao'], note: { fr: 'Capitale du Pérou, Lima concentre, selon la Capece, la plus grande part des livraisons en paiement à la livraison du pays.', en: 'Peru’s capital, Lima holds, according to Capece, the largest share of the country’s cash on delivery shipments.' }, tip: { fr: 'Regroupe les districts en zones (Lima moderne, Lima Norte, Lima Este, Lima Sur, Callao) avec des prix différents, et demande une référence précise, car les grands districts sont très étendus.', en: 'Group districts into zones (modern Lima, Lima Norte, Lima Este, Lima Sur, Callao) with different prices, and ask for a precise reference, as the big districts are very spread out.' } },
  { slug: 'guayaquil', name: 'Guayaquil', country: 'equateur', big: true, areas: ['Centro', 'Urdesa', 'Kennedy', 'Alborada', 'Sauces', 'Los Ceibos', 'Vía a la Costa', 'Guasmo', 'Samborondón', 'Durán'], note: { fr: 'Plus grande ville de l’Équateur et principal port du pays, Guayaquil est le cœur commercial de la côte.', en: 'Ecuador’s largest city and main port, Guayaquil is the commercial heart of the coast.' }, tip: { fr: 'Mets Samborondón et Durán dans des zones à part, de l’autre côté des fleuves, et sépare le nord (Alborada, Sauces), le centre et le sud (Guasmo).', en: 'Put Samborondón and Durán in separate zones, across the rivers, and split the north (Alborada, Sauces), the centre and the south (Guasmo).' } },
  { slug: 'quito', name: 'Quito', country: 'equateur', big: true, areas: ['Centro Histórico', 'La Mariscal', 'Iñaquito', 'Carcelén', 'Calderón', 'Quitumbe', 'Chillogallo', 'Cumbayá', 'Tumbaco', 'Valle de los Chillos'], note: { fr: 'Capitale de l’Équateur, Quito s’étire du nord au sud dans la Sierra, avec des vallées résidentielles en contrebas.', en: 'Ecuador’s capital, Quito stretches north to south in the Sierra, with residential valleys below.' }, tip: { fr: 'La ville est très longue : crée des zones nord, centre et sud, puis des zones plus chères pour Cumbayá, Tumbaco et le Valle de los Chillos.', en: 'The city is very long: create north, centre and south zones, then pricier zones for Cumbayá, Tumbaco and the Valle de los Chillos.' } },
  { slug: 'guatemala-city', name: 'Guatemala', nameEn: 'Guatemala City', country: 'guatemala', big: true, areas: ['Zona 1', 'Zona 4', 'Zona 10', 'Zona 11', 'Zona 18', 'Mixco', 'Villa Nueva', 'Santa Catarina Pinula', 'San Miguel Petapa', 'Carretera a El Salvador'], note: { fr: 'Capitale et plus grande ville du pays, Guatemala forme avec Mixco et Villa Nueva la principale zone de commerce en ligne du pays.', en: 'The country’s capital and largest city, Guatemala City forms with Mixco and Villa Nueva the main online shopping area in Guatemala.' }, tip: { fr: 'Découpe la capitale par groupes de zonas, puis crée des zones pour Mixco, Villa Nueva et la Carretera a El Salvador, où le trafic rallonge beaucoup les trajets aux heures de pointe.', en: 'Split the capital by groups of zonas, then create zones for Mixco, Villa Nueva and the Carretera a El Salvador, where traffic greatly lengthens trips at rush hour.' } },
]
