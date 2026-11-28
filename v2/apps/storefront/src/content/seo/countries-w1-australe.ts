/**
 * Pages pays « vague 1 », Afrique australe : Afrique du Sud, Namibie, Botswana, Zimbabwe, Malawi, Mozambique, Angola.
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée,
 * faits vérifiés (sources en bas de chaque entrée), formulations prudentes en cas de doute.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

const PAWAPAY_PROVIDERS = { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' }
const PAWAPAY_PLANS = { label: 'pawaPay : offres et opérateurs réservés à l’offre Entreprise (novembre 2026)', url: 'https://pawapay.io/plans' }

export const COUNTRIES_W1_AUSTRALE: CountryPage[] = [
  {
    slug: 'afrique-du-sud',
    iso: 'ZA',
    name: { fr: 'Afrique du Sud', en: 'South Africa' },
    inName: 'en Afrique du Sud',
    region: 'afrique-australe',
    primaryLang: 'en',
    currency: { code: 'ZAR', label: { fr: 'rand sud-africain', en: 'South African rand' } },
    cities: ['Johannesburg', 'Le Cap', 'Durban', 'Pretoria', 'Port Elizabeth (Gqeberha)', 'Bloemfontein'],
    mobileMoney: ['PayShap'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Afrique du Sud : boutique et livraison | Zuri',
      en: 'Sell online in South Africa: online store with local delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Afrique du Sud : boutique en ligne gratuite, commandes confirmées par téléphone, zones de livraison et points relais à Johannesburg et au Cap.',
      en: 'Sell online in South Africa: free online store, orders confirmed by phone, delivery zones and pickup points in Johannesburg, Cape Town and beyond.',
    },
    h1: {
      fr: 'Vendre en ligne en Afrique du Sud, de Johannesburg au Cap',
      en: 'Sell online in South Africa, from Johannesburg to Cape Town',
    },
    intro: {
      fr: 'L’Afrique du Sud est un marché plus bancarisé que la plupart des pays du continent : beaucoup de clients paient avec leur appli bancaire, et les points relais dans les magasins font partie du quotidien. Avec Zuri, tu montes une boutique rapide, tu reçois des commandes avec l’adresse et le numéro, tu les fais confirmer par tes closers et tu proposes le paiement à la livraison là où tu livres toi-même.',
      en: 'South Africa is more banked than most markets on the continent: many customers pay from their banking app, and pickup points inside shops are part of daily life. With Zuri you build a fast store, receive orders with address and phone number, have your closers confirm them, and offer cash on delivery wherever you handle delivery yourself.',
    },
    market: [
      {
        fr: 'Ici, le client a l’habitude d’acheter en ligne auprès de grandes enseignes et de marketplaces. Pour un petit vendeur, la confiance se gagne avec une page claire : vraies photos, prix en rands, délai annoncé honnêtement et un numéro WhatsApp joignable. Une boutique propre rassure bien plus qu’un simple post sur les réseaux.',
        en: 'Shoppers here are used to buying online from big retailers and marketplaces. For a small seller, trust comes from a clear page: real photos, prices in rand, an honest delivery time and a WhatsApp number that answers. A clean store reassures far more than a single social media post.',
      },
      {
        fr: 'Côté paiement, le Mobile Money des opérateurs pèse moins qu’en Afrique de l’Est ou de l’Ouest. Les clients paient surtout avec leur banque : virement, appli bancaire et PayShap, le virement instantané entre banques lancé en 2023. Le paiement à la livraison existe toujours, surtout pour les clients peu bancarisés ou méfiants, mais tous les transporteurs n’encaissent pas d’argent pour toi.',
        en: 'Operator Mobile Money matters less here than in East or West Africa. Customers mostly pay through their bank: transfers, banking apps and PayShap, the instant bank to bank payment launched in 2023. Cash on delivery still exists, especially for underbanked or cautious buyers, but not every courier collects money on your behalf.',
      },
      {
        fr: 'La livraison s’appuie sur les coursiers privés et sur les points relais. PAXI, le service de colis de PEP, permet d’envoyer un paquet d’un magasin à un autre, où le client le récupère avec un code reçu par SMS. Pargo propose aussi un réseau de points de retrait dans des commerces. Pour un client loin des grandes villes, le point relais est souvent plus simple qu’une livraison à domicile.',
        en: 'Delivery relies on private couriers and pickup points. PAXI, PEP’s parcel service, lets you send a parcel from one store to another, where the customer collects it with a code received by SMS. Pargo also runs a network of collection points inside shops. For customers far from the big cities, a pickup point is often easier than home delivery.',
      },
      {
        fr: 'Les réseaux sociaux restent le moteur des ventes : Facebook, Instagram, TikTok et WhatsApp. Le pays a plusieurs langues officielles, et une pub en anglais simple, avec parfois une touche d’isiZulu ou d’afrikaans selon ta cible, parle mieux qu’un texte trop formel. Le Black Friday est un moment fort, tout comme les fêtes de fin d’année et la rentrée scolaire de janvier.',
        en: 'Social media drives sales: Facebook, Instagram, TikTok and WhatsApp. The country has several official languages, and an ad in plain English, sometimes with a touch of isiZulu or Afrikaans depending on your audience, works better than overly formal copy. Black Friday is a big moment, as are the festive season and back to school in January.',
      },
    ],
    tips: [
      {
        fr: 'Le rand n’est pas encore géré pour l’affichage sur Zuri : affiche tes prix en USD et précise le montant en rands dans la description et à l’appel de confirmation.',
        en: 'Zuri does not display rand yet, so set prices in USD and state the rand amount in your description and on the confirmation call.',
      },
      {
        fr: 'Zuri n’encaisse pas la carte bancaire, et aucun des prestataires connectés à Zuri ne couvre l’Afrique du Sud pour l’instant. Propose le paiement à la livraison dans ta ville, et pour les autres, un virement ou PayShap avant l’envoi : vérifie toi-même que l’argent est arrivé sur ton compte avant d’expédier.',
        en: 'Zuri does not process card payments, and none of the providers connected to Zuri covers South Africa yet. Offer cash on delivery in your own city, and for everyone else a transfer or PayShap before dispatch: check yourself that the money reached your account before shipping.',
      },
      {
        fr: 'Crée des zones de livraison claires : ta ville en livraison directe, le reste de ta province, puis « point relais partout ailleurs ». Le client voit le vrai frais avant de valider.',
        en: 'Set clear delivery zones: your city with direct delivery, the rest of your province, then “pickup point everywhere else”. The customer sees the real fee before ordering.',
      },
      {
        fr: 'Ajoute un champ pour le point relais choisi (code ou nom du magasin PAXI ou Pargo) dans ton formulaire, et fais-le confirmer par ton closer. Un mauvais point relais, c’est un colis qui dort et un client qui s’énerve.',
        en: 'Add a field for the chosen pickup point (PAXI or Pargo store code or name) to your form, and have your closer confirm it. A wrong pickup point means a parcel sitting idle and an annoyed customer.',
      },
      {
        fr: 'Appelle ou écris sur WhatsApp à chaque nouvelle commande avant d’expédier. Avec les closers dans Zuri, chaque commande est attribuée et passe en confirmée ou injoignable : tu ne paies pas de transport pour un client qui ne répond plus.',
        en: 'Call or WhatsApp every new order before shipping. With closers in Zuri, each order is assigned and marked confirmed or unreachable, so you do not pay shipping for a customer who stopped answering.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, pour que tes pubs apprennent sur les vraies commandes et pas seulement sur les clics.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, so your ads learn from real orders, not just clicks.',
      },
      {
        fr: 'Prépare le Black Friday et la fin d’année à l’avance : stock, packs par quantité, compte à rebours honnête sur une vraie promo. Pense aussi aux fins de mois, quand beaucoup de clients viennent d’être payés.',
        en: 'Prepare Black Friday and the festive season early: stock, quantity bundles, an honest countdown on a real promotion. Also think about month end, when many customers have just been paid.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau et des cheveux, perruques et extensions, souvent demandés sur Instagram et TikTok.', en: 'Skin and hair care, wigs and extensions, often in demand on Instagram and TikTok.' },
      { fr: 'Produits utiles pendant les coupures de courant : lampes rechargeables, power banks, petits produits solaires.', en: 'Products for power cuts: rechargeable lamps, power banks, small solar items.' },
      { fr: 'Accessoires de téléphone et petits gadgets du quotidien.', en: 'Phone accessories and small everyday gadgets.' },
      { fr: 'Mode et vêtements, avec un guide des tailles précis pour limiter les retours.', en: 'Fashion and clothing, with an accurate size guide to limit returns.' },
      { fr: 'Petits appareils et ustensiles de cuisine qui se montrent bien en vidéo.', en: 'Small kitchen appliances and tools that look good on video.' },
      { fr: 'Produits digitaux : formations, modèles, guides, livrés automatiquement après paiement.', en: 'Digital products: courses, templates, guides, delivered automatically after payment.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Afrique du Sud ?', en: 'How do I sell online in South Africa?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits, règle tes zones de livraison (ta ville, ta province, points relais ailleurs), puis lance tes pubs Facebook, Instagram ou TikTok. Les commandes arrivent avec l’adresse et le numéro, tes closers les confirment et tu suis tout jusqu’à la livraison.',
          en: 'Create your Zuri store, add products, set delivery zones (your city, your province, pickup points elsewhere), then run Facebook, Instagram or TikTok ads. Orders arrive with address and phone number, your closers confirm them, and you track everything until delivery.',
        },
      },
      {
        q: { fr: 'Puis-je encaisser en ligne en Afrique du Sud avec Zuri ?', en: 'Can I collect online payments in South Africa with Zuri?' },
        a: {
          fr: 'Pas encore directement : aucun des prestataires connectés à Zuri (FeexPay, FedaPay, PayDunya, pawaPay) ne couvre l’Afrique du Sud, et Zuri n’encaisse pas la carte. Le paiement à la livraison fonctionne partout où tu livres, et tu peux demander un virement ou un PayShap avant l’envoi, que tu vérifies toi-même.',
          en: 'Not directly yet: none of the providers connected to Zuri (FeexPay, FedaPay, PayDunya, pawaPay) covers South Africa, and Zuri does not process cards. Cash on delivery works wherever you deliver, and you can ask for a transfer or PayShap before dispatch, which you check yourself.',
        },
      },
      {
        q: { fr: 'Comment livrer partout en Afrique du Sud ?', en: 'How do I deliver across South Africa?' },
        a: {
          fr: 'Livre toi-même ou avec un coursier dans ta ville, et utilise un réseau de points relais comme PAXI ou Pargo pour le reste du pays. Annonce un délai réaliste et envoie le suivi au client sur WhatsApp.',
          en: 'Deliver yourself or with a courier in your city, and use a pickup network such as PAXI or Pargo for the rest of the country. Announce a realistic delivery time and send tracking to the customer on WhatsApp.',
        },
      },
      {
        q: { fr: 'Quel produit vendre en ligne en Afrique du Sud ?', en: 'What should I sell online in South Africa?' },
        a: {
          fr: 'Beauté et cheveux, produits contre les coupures de courant, accessoires de téléphone et mode sont souvent demandés. Teste avec un petit budget, regarde ton taux de confirmation et de livraison, et garde ce qui laisse une marge après transport.',
          en: 'Beauty and hair, power cut products, phone accessories and fashion are often in demand. Test on a small budget, watch your confirmation and delivery rates, and keep what leaves a margin after shipping.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Afrique du Sud ?', en: 'Is there a free online store builder in South Africa?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes. Tu paies seulement tes frais de pub et de livraison.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales. You only pay your own ad and delivery costs.',
        },
      },
    ],
    sources: [
      { label: 'PAXI (PEP) : fonctionnement du service de colis', url: 'https://paxi.co.za/' },
      { label: 'Netcash : les moyens de paiement en ligne en Afrique du Sud (PayShap, EFT, carte)', url: 'https://netcash.co.za/blog/comparing-the-top-online-payment-methods-in-south-africa/' },
      { label: 'Daily Maverick : Pargo et le retrait en point relais (2023)', url: 'https://www.dailymaverick.co.za/article/2023-06-18-hate-waiting-all-day-for-your-online-order-click-and-collect-is-solving-one-of-the-biggest-bugbears-of-ecommerce-delivery/' },
      PAWAPAY_PROVIDERS,
    ],
  },
  {
    slug: 'namibie',
    iso: 'NA',
    name: { fr: 'Namibie', en: 'Namibia' },
    inName: 'en Namibie',
    region: 'afrique-australe',
    primaryLang: 'en',
    currency: { code: 'NAD', label: { fr: 'dollar namibien (le rand est aussi accepté)', en: 'Namibian dollar (the rand is also accepted)' } },
    cities: ['Windhoek', 'Walvis Bay', 'Swakopmund', 'Oshakati', 'Rundu'],
    mobileMoney: ['FNB eWallet', 'Bank Windhoek EasyWallet'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Namibie : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Namibia: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Namibie : boutique en ligne gratuite, paiement à la livraison, eWallet par téléphone, closers et zones de livraison de Windhoek au nord.',
      en: 'Sell online in Namibia: free online store, cash on delivery, phone eWallets, closers and delivery zones from Windhoek to the north.',
    },
    h1: {
      fr: 'Vendre en ligne en Namibie, de Windhoek à Oshakati',
      en: 'Sell online in Namibia, from Windhoek to Oshakati',
    },
    intro: {
      fr: 'En Namibie, les clients sont peu nombreux mais répartis sur de grandes distances, et beaucoup envoient de l’argent par téléphone grâce aux eWallets des banques. Avec Zuri, tu montes une boutique légère, tu prends les commandes en paiement à la livraison, tu les fais confirmer par téléphone et tu fixes un frais juste pour chaque ville.',
      en: 'In Namibia, customers are few but spread over long distances, and many send money by phone through bank eWallets. With Zuri you build a light store, take cash on delivery orders, confirm them by phone and set a fair fee for each town.',
    },
    market: [
      {
        fr: 'Windhoek concentre une grande partie des acheteurs, avec des quartiers aux réalités très différentes, de Klein Windhoek à Katutura. La côte, autour de Walvis Bay et Swakopmund, et le nord, autour d’Oshakati et Ondangwa, sont les autres bassins. Entre ces villes, les distances sont longues : le frais et le délai de livraison doivent être annoncés dès la page produit.',
        en: 'Windhoek holds a large share of buyers, with neighbourhoods as different as Klein Windhoek and Katutura. The coast, around Walvis Bay and Swakopmund, and the north, around Oshakati and Ondangwa, are the other customer bases. Distances between these towns are long, so delivery fee and time must be shown on the product page.',
      },
      {
        fr: 'Les eWallets des banques ont pris une vraie place : avec FNB eWallet ou EasyWallet de Bank Windhoek, on envoie de l’argent à un numéro de téléphone, et le destinataire peut retirer au distributeur de la banque sans avoir de compte. Pour un vendeur, c’est un moyen simple de demander un acompte avant un envoi longue distance.',
        en: 'Bank eWallets have become part of daily life: with FNB eWallet or Bank Windhoek’s EasyWallet, you send money to a phone number, and the receiver can withdraw at the bank’s ATMs without holding an account. For a seller, it is an easy way to ask for a deposit before a long distance shipment.',
      },
      {
        fr: 'Le dollar namibien est aligné sur le rand sud-africain, et le rand est accepté dans le pays. Beaucoup de produits arrivent d’Afrique du Sud, ce qui fait que les clients comparent souvent les prix avec ceux des enseignes sud-africaines.',
        en: 'The Namibian dollar is pegged to the South African rand, and the rand is accepted in the country. Many goods come from South Africa, so customers often compare prices with South African retailers.',
      },
      {
        fr: 'Facebook et WhatsApp sont les outils de vente du quotidien. L’anglais est la langue officielle, mais l’afrikaans et l’oshiwambo sont très parlés : une vidéo avec une touche locale capte mieux l’attention qu’une pub trop générique.',
        en: 'Facebook and WhatsApp are everyday selling tools. English is the official language, but Afrikaans and Oshiwambo are widely spoken: a video with a local touch grabs attention better than a generic ad.',
      },
    ],
    tips: [
      {
        fr: 'Le dollar namibien n’est pas encore géré pour l’affichage sur Zuri : affiche tes prix en USD et précise le montant en dollars namibiens dans le texte et à la confirmation.',
        en: 'Zuri does not display Namibian dollars yet, so set prices in USD and give the Namibian dollar amount in your copy and on the confirmation call.',
      },
      {
        fr: 'Aucun des prestataires connectés à Zuri ne couvre encore la Namibie. Le paiement à la livraison fonctionne partout où tu livres ; pour les envois lointains, demande un acompte par eWallet et vérifie sa réception avant d’expédier.',
        en: 'None of the providers connected to Zuri covers Namibia yet. Cash on delivery works wherever you deliver; for distant shipments, ask for an eWallet deposit and check it arrived before shipping.',
      },
      {
        fr: 'Découpe tes zones : Windhoek centre, périphérie de Windhoek, la côte, le nord, puis les autres villes. Un frais par zone évite les surprises et les refus à la porte.',
        en: 'Split your zones: central Windhoek, outer Windhoek, the coast, the north, then other towns. One fee per zone avoids surprises and refusals at the door.',
      },
      {
        fr: 'Confirme chaque commande par téléphone ou WhatsApp avant d’envoyer un colis hors de ta ville. Avec les closers dans Zuri, tu vois tout de suite qui a confirmé et qui est injoignable.',
        en: 'Confirm every order by phone or WhatsApp before sending a parcel out of town. With closers in Zuri, you see right away who confirmed and who is unreachable.',
      },
      {
        fr: 'Mets le bouton WhatsApp en évidence sur ta boutique : beaucoup de clients veulent poser une question avant de commander, surtout pour un produit livré de loin.',
        en: 'Put the WhatsApp button front and centre on your store: many customers want to ask a question before ordering, especially when the product ships from far away.',
      },
      {
        fr: 'Utilise les packs par quantité pour amortir le coût de livraison sur les longues distances.',
        en: 'Use quantity bundles to spread the delivery cost over long distances.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau et des cheveux, perruques et extensions.', en: 'Skin and hair care, wigs and extensions.' },
      { fr: 'Accessoires de téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Vêtements et chaussures, avec un guide des tailles précis.', en: 'Clothes and shoes, with an accurate size guide.' },
      { fr: 'Articles de camping et d’extérieur, lampes rechargeables et produits solaires.', en: 'Camping and outdoor items, rechargeable lamps and solar products.' },
      { fr: 'Petits appareils de cuisine et articles de maison.', en: 'Small kitchen appliances and home items.' },
      { fr: 'Produits digitaux livrés automatiquement : formations, guides, modèles.', en: 'Digital products delivered automatically: courses, guides, templates.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Namibie ?', en: 'How do I sell online in Namibia?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits, fixe un frais de livraison par ville, puis partage ton lien sur Facebook, WhatsApp et dans tes pubs. Tes closers confirment chaque commande avant l’envoi.',
          en: 'Create your Zuri store, add products, set a delivery fee per town, then share your link on Facebook, WhatsApp and in your ads. Your closers confirm each order before dispatch.',
        },
      },
      {
        q: { fr: 'Comment se faire payer en Namibie ?', en: 'How do I get paid in Namibia?' },
        a: {
          fr: 'Le paiement à la livraison fonctionne partout où tu livres. Pour le paiement en ligne, il faut un prestataire qui couvre la Namibie, et aucun de ceux connectés à Zuri ne le fait encore. En attendant, beaucoup de vendeurs demandent un acompte par eWallet avant les envois lointains.',
          en: 'Cash on delivery works wherever you deliver. Online payment needs a provider that covers Namibia, and none of those connected to Zuri does yet. Meanwhile, many sellers ask for an eWallet deposit before long distance shipments.',
        },
      },
      {
        q: { fr: 'Quel produit vendre en ligne en Namibie ?', en: 'What should I sell online in Namibia?' },
        a: {
          fr: 'Beauté, mode, accessoires de téléphone et articles d’extérieur sont souvent demandés. Teste petit, suis ton taux de livraison et garde ce qui reste rentable après transport.',
          en: 'Beauty, fashion, phone accessories and outdoor items are often in demand. Test small, track your delivery rate and keep what stays profitable after shipping.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Namibie ?', en: 'Is there a free online store builder in Namibia?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission. Tu paies seulement tes frais de pub et de livraison.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission. You only pay your own ad and delivery costs.',
        },
      },
    ],
    sources: [
      { label: 'FNB Namibia : eWallet', url: 'https://www.fnbnamibia.com.na/eWallet/' },
      { label: 'The Namibian : Bank Windhoek lance EasyWallet', url: 'https://www.namibian.com.na/bank-windhoek-launches-easywallet' },
      PAWAPAY_PROVIDERS,
    ],
  },
  {
    slug: 'botswana',
    iso: 'BW',
    name: { fr: 'Botswana', en: 'Botswana' },
    inName: 'au Botswana',
    region: 'afrique-australe',
    primaryLang: 'en',
    currency: { code: 'BWP', label: { fr: 'pula botswanais', en: 'Botswana pula' } },
    cities: ['Gaborone', 'Francistown', 'Maun', 'Molepolole', 'Serowe'],
    mobileMoney: ['Orange Money', 'MyZaka (Mascom)', 'Smega (BTC)', 'Poso Money'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne au Botswana : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Botswana: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Botswana : boutique en ligne gratuite, paiement à la livraison, Orange Money et MyZaka, closers et zones de livraison à Gaborone.',
      en: 'Sell online in Botswana: free online store, cash on delivery, Orange Money and MyZaka, closers and delivery zones across Gaborone.',
    },
    h1: {
      fr: 'Vendre en ligne au Botswana, de Gaborone à Francistown',
      en: 'Sell online in Botswana, from Gaborone to Francistown',
    },
    intro: {
      fr: 'Au Botswana, le Mobile Money fait partie du quotidien et une bonne partie des ventes en ligne passe par Facebook et WhatsApp. Avec Zuri, tu remplaces les messages éparpillés par une vraie boutique : formulaire de commande, paiement à la livraison, confirmation par tes closers et frais de livraison par zone.',
      en: 'In Botswana, Mobile Money is part of everyday life and a good share of online selling runs through Facebook and WhatsApp. With Zuri you replace scattered messages with a real store: an order form, cash on delivery, confirmation by your closers and delivery fees by zone.',
    },
    market: [
      {
        fr: 'Quatre services de Mobile Money se partagent le marché : Orange Money, largement en tête selon le régulateur, MyZaka de Mascom, Smega de BTC et Poso Money de BotswanaPost. Beaucoup de clients savent payer depuis leur téléphone, ce qui permet de proposer un acompte avant d’envoyer un colis hors de Gaborone.',
        en: 'Four Mobile Money services share the market: Orange Money, well ahead according to the regulator, Mascom’s MyZaka, BTC’s Smega and BotswanaPost’s Poso Money. Many customers know how to pay from their phone, which makes it easy to ask for a deposit before shipping outside Gaborone.',
      },
      {
        fr: 'Gaborone et ses environs, comme Tlokweng et Mogoditshane, concentrent une grande partie de la demande. Francistown est l’autre grand pôle, au nord-est, et Maun vit beaucoup du tourisme autour du delta de l’Okavango. Entre les villes, les distances sont longues et les colis voyagent par coursier ou par bus.',
        en: 'Gaborone and nearby areas such as Tlokweng and Mogoditshane hold much of the demand. Francistown is the other big hub in the north east, and Maun lives largely from tourism around the Okavango Delta. Distances between towns are long, and parcels travel by courier or bus.',
      },
      {
        fr: 'Le setswana est la langue de tous les jours et l’anglais la langue officielle. Une pub qui mélange les deux, avec un vrai produit filmé sur place, paraît plus proche du client qu’un visuel de catalogue.',
        en: 'Setswana is the everyday language and English the official one. An ad that mixes both, with a real product filmed locally, feels closer to the customer than a catalogue picture.',
      },
      {
        fr: 'Comme beaucoup de produits viennent d’Afrique du Sud voisine, les clients comparent les prix et les délais. Ta force, c’est la livraison rapide dans ta ville et un vendeur joignable sur WhatsApp.',
        en: 'Since many goods come from neighbouring South Africa, customers compare prices and delivery times. Your edge is fast delivery in your city and a seller who answers on WhatsApp.',
      },
    ],
    tips: [
      {
        fr: 'Le pula n’est pas encore géré pour l’affichage sur Zuri : affiche tes prix en USD et donne le montant en pula dans le texte et à l’appel de confirmation.',
        en: 'Zuri does not display pula yet, so set prices in USD and give the pula amount in your copy and on the confirmation call.',
      },
      {
        fr: 'Aucun des prestataires connectés à Zuri ne couvre encore le Botswana. Le paiement à la livraison fonctionne partout ; pour un acompte, demande un envoi Orange Money ou MyZaka et vérifie sa réception avant d’expédier.',
        en: 'None of the providers connected to Zuri covers Botswana yet. Cash on delivery works everywhere; for a deposit, ask for an Orange Money or MyZaka transfer and check it arrived before shipping.',
      },
      {
        fr: 'Crée tes zones : Gaborone, environs (Tlokweng, Mogoditshane, Phakalane), Francistown, puis autres villes avec acompte.',
        en: 'Create your zones: Gaborone, nearby areas (Tlokweng, Mogoditshane, Phakalane), Francistown, then other towns with a deposit.',
      },
      {
        fr: 'Mets le lien de ta boutique Zuri dans chaque post Facebook et dans ton statut WhatsApp : le client commande seul et tu ne recopies plus les adresses.',
        en: 'Put your Zuri store link in every Facebook post and in your WhatsApp status: customers order on their own and you stop copying addresses.',
      },
      {
        fr: 'Fais confirmer chaque commande par tes closers dans l’heure. Un client rappelé vite refuse beaucoup moins le colis.',
        en: 'Have your closers confirm each order within the hour. A customer called back quickly refuses the parcel far less often.',
      },
      {
        fr: 'Prépare les fêtes de fin d’année, la rentrée de janvier et le Botswana Day fin septembre, des moments où les achats de vêtements et de cadeaux montent souvent.',
        en: 'Get ready for the festive season, back to school in January and Botswana Day at the end of September, when clothing and gift purchases often rise.',
      },
    ],
    productIdeas: [
      { fr: 'Perruques, extensions et soins des cheveux.', en: 'Wigs, hair extensions and hair care.' },
      { fr: 'Mode femme et homme, chaussures, avec un guide des tailles clair.', en: 'Women’s and men’s fashion and shoes, with a clear size guide.' },
      { fr: 'Accessoires de téléphone et petits gadgets électroniques.', en: 'Phone accessories and small electronic gadgets.' },
      { fr: 'Ustensiles et petits appareils de cuisine.', en: 'Kitchen tools and small appliances.' },
      { fr: 'Produits de beauté et parfums, surtout avant les fêtes.', en: 'Beauty products and perfume, especially before the holidays.' },
      { fr: 'Produits digitaux : formations, guides, modèles.', en: 'Digital products: courses, guides, templates.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne au Botswana ?', en: 'How do I sell online in Botswana?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits, fixe tes frais de livraison par zone et partage ton lien sur Facebook, WhatsApp et dans tes pubs. Les commandes arrivent prêtes à être confirmées par tes closers.',
          en: 'Create your Zuri store, add products, set delivery fees by zone and share your link on Facebook, WhatsApp and in your ads. Orders arrive ready for your closers to confirm.',
        },
      },
      {
        q: { fr: 'Puis-je encaisser Orange Money au Botswana avec Zuri ?', en: 'Can I accept Orange Money in Botswana with Zuri?' },
        a: {
          fr: 'Pas encore en ligne : pour ça, il faut un prestataire qui couvre le Botswana, et aucun de ceux connectés à Zuri ne le fait pour l’instant. Le paiement à la livraison fonctionne partout, et tu peux demander un acompte Orange Money ou MyZaka que tu vérifies toi-même.',
          en: 'Not online yet: that needs a provider covering Botswana, and none of those connected to Zuri does so for now. Cash on delivery works everywhere, and you can ask for an Orange Money or MyZaka deposit that you check yourself.',
        },
      },
      {
        q: { fr: 'Quel produit vendre en ligne au Botswana ?', en: 'What should I sell online in Botswana?' },
        a: {
          fr: 'Cheveux, mode, beauté et accessoires de téléphone sont souvent demandés. Teste avec un petit budget et garde ce que les clients acceptent vraiment à la livraison.',
          en: 'Hair, fashion, beauty and phone accessories are often in demand. Test on a small budget and keep what customers actually accept on delivery.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit au Botswana ?', en: 'Is there a free online store builder in Botswana?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'Mmegi : les utilisateurs de Mobile Money progressent (2023)', url: 'https://www.mmegi.bw/business/mobile-money-users-grow-by-10/news' },
      { label: 'BTC : Smega Mobile Money', url: 'https://btc.bw/smega/' },
      PAWAPAY_PROVIDERS,
    ],
  },
  {
    slug: 'zimbabwe',
    iso: 'ZW',
    name: { fr: 'Zimbabwe', en: 'Zimbabwe' },
    inName: 'au Zimbabwe',
    region: 'afrique-australe',
    primaryLang: 'en',
    currency: { code: 'USD', label: { fr: 'dollar américain, très utilisé à côté du ZiG (ZWG)', en: 'US dollar, widely used alongside the ZiG (ZWG)' } },
    cities: ['Harare', 'Bulawayo', 'Chitungwiza', 'Mutare', 'Gweru'],
    mobileMoney: ['EcoCash', 'InnBucks', 'OneMoney'],
    zuriPsps: ['PawaPay'],
    title: {
      fr: 'Vendre en ligne au Zimbabwe : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Zimbabwe: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Zimbabwe : boutique en ligne gratuite, prix en dollars, paiement à la livraison et EcoCash via pawaPay. Harare, Bulawayo.',
      en: 'Sell online in Zimbabwe: free online store, prices in US dollars, cash on delivery and EcoCash via pawaPay. Built for Harare and Bulawayo.',
    },
    h1: {
      fr: 'Vendre en ligne au Zimbabwe, de Harare à Bulawayo',
      en: 'Sell online in Zimbabwe, from Harare to Bulawayo',
    },
    intro: {
      fr: 'Au Zimbabwe, le dollar américain circule au quotidien à côté du ZiG, et EcoCash est le réflexe pour payer par téléphone. Avec Zuri, tu affiches tes prix en dollars, tu prends les commandes en paiement à la livraison et tu encaisses EcoCash via ton propre compte pawaPay.',
      en: 'In Zimbabwe, the US dollar circulates every day alongside the ZiG, and EcoCash is the go-to way to pay by phone. With Zuri you price in US dollars, take cash on delivery orders, and collect EcoCash through your own pawaPay account.',
    },
    market: [
      {
        fr: 'Le pays fonctionne en multidevise : le ZiG est la monnaie officielle, mais le dollar américain reste très utilisé dans les commerces et les échanges entre particuliers. La banque centrale a rappelé en 2026 que le système multidevise n’était pas terminé. Pour un vendeur en ligne, afficher en dollars est donc naturel, à condition d’être clair sur ce que le livreur accepte.',
        en: 'The country runs on several currencies: the ZiG is the official currency, but the US dollar remains widely used in shops and between people. The central bank said in 2026 that the multi-currency system was not ending. For an online seller, pricing in dollars is natural, as long as you are clear about what the rider accepts.',
      },
      {
        fr: 'EcoCash est le plus grand service de Mobile Money du pays et propose un portefeuille en dollars. InnBucks et OneMoney existent aussi. Beaucoup de clients reçoivent de l’argent de la diaspora sur leur téléphone, ce qui rend le paiement mobile courant pour des achats du quotidien.',
        en: 'EcoCash is the country’s largest Mobile Money service and offers a US dollar wallet. InnBucks and OneMoney exist too. Many customers receive money from relatives abroad on their phone, which makes mobile payment common for everyday purchases.',
      },
      {
        fr: 'Harare concentre une grande partie de la demande, avec des quartiers éloignés les uns des autres, de Borrowdale à Budiriro, et Chitungwiza juste à côté. Bulawayo est le deuxième marché. Entre les villes, les colis voyagent souvent par bus ou par coursier, et le client vient les chercher à l’arrivée.',
        en: 'Harare holds much of the demand, with neighbourhoods far apart, from Borrowdale to Budiriro, and Chitungwiza right next door. Bulawayo is the second market. Between cities, parcels often travel by bus or courier, and the customer collects them on arrival.',
      },
      {
        fr: 'Facebook, WhatsApp et TikTok sont les canaux de vente du quotidien. L’anglais est compris partout, mais une vidéo en shona à Harare ou en ndebele à Bulawayo crée vite la confiance.',
        en: 'Facebook, WhatsApp and TikTok are the everyday sales channels. English is understood everywhere, but a video in Shona in Harare or Ndebele in Bulawayo builds trust quickly.',
      },
    ],
    tips: [
      {
        fr: 'Affiche tes prix en USD sur Zuri : c’est une devise que tes clients utilisent déjà. Le ZiG n’est pas encore géré à l’affichage ; si un client veut payer en ZiG, donne-lui le montant à la confirmation.',
        en: 'Price in USD on Zuri: your customers already use it. The ZiG is not displayed yet; if a customer wants to pay in ZiG, give them the amount on the confirmation call.',
      },
      {
        fr: 'Connecte ton compte pawaPay pour encaisser EcoCash, en dollars. Vérifie avec pawaPay les conditions d’ouverture de compte et les délais de reversement.',
        en: 'Connect your pawaPay account to collect EcoCash in US dollars. Check account requirements and payout times with pawaPay.',
      },
      {
        fr: 'Dis clairement sur ta page si le livreur accepte les espèces en dollars, EcoCash à la porte, ou les deux. Garde de la petite monnaie : le manque de monnaie fait capoter des livraisons.',
        en: 'Say clearly on your page whether the rider accepts US dollar cash, EcoCash at the door, or both. Keep small change on hand: lack of change kills deliveries.',
      },
      {
        fr: 'Crée tes zones : Harare centre, banlieues de Harare, Chitungwiza, Bulawayo par bus, autres villes avec acompte EcoCash.',
        en: 'Create your zones: central Harare, Harare suburbs, Chitungwiza, Bulawayo by bus, other towns with an EcoCash deposit.',
      },
      {
        fr: 'Confirme chaque commande par téléphone ou WhatsApp avant l’envoi, surtout pour les colis par bus. Avec les closers dans Zuri, chaque commande a un statut clair.',
        en: 'Confirm every order by phone or WhatsApp before dispatch, especially bus parcels. With closers in Zuri, each order has a clear status.',
      },
      {
        fr: 'Mise sur les produits utiles pendant les coupures de courant et sur les packs par quantité, qui augmentent le panier sans baisser ta marge.',
        en: 'Bet on products for power cuts and on quantity bundles, which raise the basket without cutting your margin.',
      },
      {
        fr: 'Prépare la fin d’année, la rentrée de janvier et la fête de l’Indépendance le 18 avril.',
        en: 'Prepare for the festive season, back to school in January and Independence Day on 18 April.',
      },
    ],
    productIdeas: [
      { fr: 'Produits solaires, lampes rechargeables et power banks, utiles pendant les coupures.', en: 'Solar products, rechargeable lamps and power banks, useful during outages.' },
      { fr: 'Perruques, extensions et soins des cheveux.', en: 'Wigs, hair extensions and hair care.' },
      { fr: 'Accessoires de téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Vêtements et chaussures, avec un guide des tailles précis.', en: 'Clothes and shoes, with an accurate size guide.' },
      { fr: 'Petits appareils de cuisine et ustensiles pratiques.', en: 'Small kitchen appliances and handy tools.' },
      { fr: 'Fournitures scolaires et articles pour enfants à la rentrée.', en: 'School supplies and kids’ items at the start of term.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne au Zimbabwe ?', en: 'How do I sell online in Zimbabwe?' },
        a: {
          fr: 'Crée ta boutique Zuri avec des prix en USD, fixe tes frais de livraison par zone, puis partage ton lien sur Facebook, WhatsApp et TikTok. Les commandes arrivent en paiement à la livraison ou en EcoCash, et tes closers les confirment.',
          en: 'Create your Zuri store with USD prices, set delivery fees by zone, then share your link on Facebook, WhatsApp and TikTok. Orders come in as cash on delivery or EcoCash, and your closers confirm them.',
        },
      },
      {
        q: { fr: 'Comment encaisser EcoCash au Zimbabwe ?', en: 'How do I accept EcoCash in Zimbabwe?' },
        a: {
          fr: 'pawaPay prend en charge EcoCash au Zimbabwe, en dollars américains. Tu connectes ton compte pawaPay à Zuri, le client paie depuis son téléphone et l’argent arrive chez toi. Zuri ne détient jamais les fonds.',
          en: 'pawaPay supports EcoCash in Zimbabwe, in US dollars. You connect your pawaPay account to Zuri, the customer pays from their phone and the money lands with you. Zuri never holds the funds.',
        },
      },
      {
        q: { fr: 'Dois-je afficher mes prix en dollars ou en ZiG ?', en: 'Should I price in US dollars or ZiG?' },
        a: {
          fr: 'Sur Zuri, affiche en USD : c’est la devise gérée et elle est très utilisée par tes clients. Le ZiG n’est pas encore géré à l’affichage. Si un client veut payer en ZiG, mets-vous d’accord sur le montant au moment de la confirmation.',
          en: 'On Zuri, price in USD: it is supported and widely used by your customers. The ZiG is not displayed yet. If a customer wants to pay in ZiG, agree on the amount during the confirmation call.',
        },
      },
      {
        q: { fr: 'Quel produit vendre en ligne au Zimbabwe ?', en: 'What should I sell online in Zimbabwe?' },
        a: {
          fr: 'Le solaire, les cheveux, les accessoires de téléphone et la mode sont souvent demandés. Teste avec un petit budget, suis ton taux de livraison et garde les produits qui se livrent bien.',
          en: 'Solar, hair, phone accessories and fashion are often in demand. Test on a small budget, track your delivery rate and keep the products that get delivered.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit au Zimbabwe ?', en: 'Is there a free online store builder in Zimbabwe?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission. Tu paies seulement les frais pawaPay sur les paiements EcoCash.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission. You only pay pawaPay’s fees on EcoCash payments.',
        },
      },
    ],
    sources: [
      PAWAPAY_PROVIDERS,
      PAWAPAY_PLANS,
      { label: 'AllAfrica : la RBZ affirme que le système multidevise continue (mars 2026)', url: 'https://allafrica.com/stories/202603180050.html' },
      { label: 'ITWeb Africa : la dollarisation du Mobile Money au Zimbabwe (2023)', url: 'https://itweb.africa/article/dollarisation-of-mobile-money-transactions-in-zimbabwe-gains-traction/LPwQ5MlbYpbvNgkj' },
    ],
  },
  {
    slug: 'malawi',
    iso: 'MW',
    name: { fr: 'Malawi', en: 'Malawi' },
    inName: 'au Malawi',
    region: 'afrique-australe',
    primaryLang: 'en',
    currency: { code: 'MWK', label: { fr: 'kwacha malawite', en: 'Malawian kwacha' } },
    cities: ['Lilongwe', 'Blantyre', 'Mzuzu', 'Zomba'],
    mobileMoney: ['Airtel Money', 'TNM Mpamba'],
    zuriPsps: ['PawaPay'],
    title: {
      fr: 'Vendre en ligne au Malawi : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Malawi: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Malawi : boutique en ligne gratuite, paiement à la livraison, Airtel Money ou TNM Mpamba au livreur. Lilongwe, Blantyre, Mzuzu.',
      en: 'Sell online in Malawi: free online store, cash on delivery, Airtel Money or TNM Mpamba paid to the rider. Built for Lilongwe, Blantyre and Mzuzu.',
    },
    h1: {
      fr: 'Vendre en ligne au Malawi, de Lilongwe à Blantyre',
      en: 'Sell online in Malawi, from Lilongwe to Blantyre',
    },
    intro: {
      fr: 'Au Malawi, deux portefeuilles mobiles dominent : Airtel Money et TNM Mpamba. Avec Zuri, tu montes une boutique qui charge vite sur mobile, tu prends les commandes en paiement à la livraison, et le client règle le livreur en cash, en Airtel Money ou en Mpamba.',
      en: 'In Malawi, two mobile wallets lead: Airtel Money and TNM Mpamba. With Zuri you build a store that loads fast on mobile, take cash on delivery orders, and the customer pays the rider in cash, with Airtel Money or with Mpamba.',
    },
    market: [
      {
        fr: 'Le Mobile Money repose sur les deux grands opérateurs, Airtel et TNM. Le client paie volontiers depuis son téléphone quand il connaît le vendeur ; pour un premier achat, il préfère souvent payer à la livraison. Avec Zuri, tu proposes les deux : paiement en ligne par Airtel ou TNM via ton propre compte pawaPay, et paiement à la livraison.',
        en: 'Mobile Money runs on the two big operators, Airtel and TNM. Customers happily pay from their phone when they know the seller; for a first purchase, they often prefer to pay on delivery. With Zuri you offer both: online payment with Airtel or TNM through your own pawaPay account, and cash on delivery.',
      },
      {
        fr: 'Lilongwe, la capitale, et Blantyre, le grand centre commercial du sud, concentrent l’essentiel des commandes. À Lilongwe, les quartiers portent souvent des numéros (Area 47, Area 18, Area 25…), un repère utile pour tes zones de livraison. Mzuzu, au nord, et Zomba suivent. Entre les villes, les colis partent souvent par bus.',
        en: 'Lilongwe, the capital, and Blantyre, the big commercial centre in the south, carry most orders. In Lilongwe, neighbourhoods often have numbers (Area 47, Area 18, Area 25 and so on), a handy reference for delivery zones. Mzuzu in the north and Zomba follow. Between cities, parcels often travel by bus.',
      },
      {
        fr: 'Le chichewa est la langue de la rue, l’anglais celle de l’administration. Une page ou une vidéo avec quelques mots en chichewa paraît plus proche qu’un texte entièrement en anglais. Facebook et WhatsApp sont les outils de vente du quotidien.',
        en: 'Chichewa is the street language, English the official one. A page or video with a few words of Chichewa feels closer than all-English copy. Facebook and WhatsApp are the everyday selling tools.',
      },
      {
        fr: 'Les coupures de réseau et les frais de transfert sont un sujet récurrent : la banque centrale elle-même a interpellé les opérateurs en 2026. Une boutique légère et un formulaire court évitent de perdre le client en route.',
        en: 'Network outages and transfer fees are a recurring topic: the central bank itself raised them with operators in 2026. A light store and a short form keep you from losing the customer halfway.',
      },
    ],
    tips: [
      {
        fr: 'Affiche tes prix directement en kwacha malawites (MWK) sur Zuri. La devise est proposée automatiquement à la création de ta boutique selon ton pays.',
        en: 'Show your prices directly in Malawian kwacha (MWK) on Zuri. The currency is suggested automatically from your country when you create your store.',
      },
      {
        fr: 'Active le paiement à la livraison, c’est le moyen d’encaisser avec Zuri au Malawi. Pour un acompte en Airtel Money ou Mpamba sur ton numéro, vérifie la réception puis confirme la commande à la main.',
        en: 'Turn on cash on delivery, the way to collect with Zuri in Malawi. For an Airtel Money or Mpamba deposit to your number, check it arrived, then confirm the order by hand.',
      },
      {
        fr: 'Crée tes zones de livraison par « Area » à Lilongwe et par quartier à Blantyre, puis une zone « autres villes par bus » avec acompte.',
        en: 'Create delivery zones by Area in Lilongwe and by neighbourhood in Blantyre, then an “other towns by bus” zone with a deposit.',
      },
      {
        fr: 'Ajoute un champ « repère » dans ton formulaire : beaucoup d’adresses se donnent par un lieu connu plutôt que par une rue.',
        en: 'Add a “landmark” field to your form: many addresses are given by a known place rather than a street.',
      },
      {
        fr: 'Confirme chaque commande avant l’envoi. Avec les closers dans Zuri, tu vois qui a confirmé et qui est injoignable, et tu ne paies pas de bus pour rien.',
        en: 'Confirm every order before dispatch. With closers in Zuri, you see who confirmed and who is unreachable, so you never pay a bus fare for nothing.',
      },
      {
        fr: 'Active la relance panier abandonné : un client coupé par le réseau au milieu du formulaire peut être rappelé.',
        en: 'Turn on abandoned cart recovery: a customer cut off by the network mid form can be followed up.',
      },
    ],
    productIdeas: [
      { fr: 'Produits solaires et lampes rechargeables.', en: 'Solar products and rechargeable lamps.' },
      { fr: 'Accessoires de téléphone et power banks.', en: 'Phone accessories and power banks.' },
      { fr: 'Perruques, extensions et soins des cheveux.', en: 'Wigs, hair extensions and hair care.' },
      { fr: 'Vêtements, chitenje et mode femme.', en: 'Clothing, chitenje fabric and women’s fashion.' },
      { fr: 'Ustensiles et petits appareils de cuisine.', en: 'Kitchen tools and small appliances.' },
      { fr: 'Fournitures scolaires et articles pour enfants.', en: 'School supplies and kids’ items.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne au Malawi ?', en: 'How do I sell online in Malawi?' },
        a: {
          fr: 'Crée ta boutique Zuri, ajoute tes produits, fixe tes frais par zone à Lilongwe et Blantyre, puis partage ton lien sur Facebook et WhatsApp. Les commandes arrivent en paiement à la livraison, et tes closers les confirment.',
          en: 'Create your Zuri store, add products, set fees by zone in Lilongwe and Blantyre, then share your link on Facebook and WhatsApp. Orders arrive as cash on delivery, and your closers confirm them.',
        },
      },
      {
        q: { fr: 'Comment encaisser Airtel Money ou Mpamba au Malawi ?', en: 'How do I accept Airtel Money or Mpamba in Malawi?' },
        a: {
          fr: 'Branche ton propre compte pawaPay dans Zuri (Paramètres, Paiements). Le client peut alors payer en ligne par Airtel Money ou TNM Mpamba, et l’argent arrive sur ton compte pawaPay, jamais chez Zuri. Le paiement à la livraison reste disponible.',
          en: 'Connect your own pawaPay account in Zuri (Settings, Payments). Customers can then pay online with Airtel Money or TNM Mpamba, and the money lands in your pawaPay account, never with Zuri. Cash on delivery stays available.',
        },
      },
      {
        q: { fr: 'Quel produit vendre en ligne au Malawi ?', en: 'What should I sell online in Malawi?' },
        a: {
          fr: 'Le solaire, les accessoires de téléphone, les cheveux et la mode sont souvent demandés. Teste petit et garde ce qui se livre bien.',
          en: 'Solar, phone accessories, hair and fashion are often in demand. Test small and keep what gets delivered.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit au Malawi ?', en: 'Is there a free online store builder in Malawi?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission. Tu gardes tout ce que tu encaisses à la livraison.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission. You keep everything you collect on delivery.',
        },
      },
    ],
    sources: [
      PAWAPAY_PROVIDERS,
      PAWAPAY_PLANS,
      { label: 'ITWeb Africa : la concurrence entre Airtel Money et TNM Mpamba (2018)', url: 'https://itweb.africa/article/competition-heats-up-in-malawis-mobile-money-market/P3gQ2qGxjd3vnRD1' },
      { label: 'AllAfrica : la Reserve Bank of Malawi interpelle les opérateurs (avril 2026)', url: 'https://allafrica.com/stories/202604160240.html' },
    ],
  },
  {
    slug: 'mozambique',
    iso: 'MZ',
    name: { fr: 'Mozambique', en: 'Mozambique' },
    inName: 'au Mozambique',
    region: 'afrique-australe',
    primaryLang: 'en',
    currency: { code: 'MZN', label: { fr: 'metical mozambicain', en: 'Mozambican metical' } },
    cities: ['Maputo', 'Matola', 'Beira', 'Nampula', 'Quelimane'],
    mobileMoney: ['M-Pesa', 'e-Mola', 'mKesh'],
    zuriPsps: ['PawaPay'],
    title: {
      fr: 'Vendre en ligne au Mozambique : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Mozambique: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Mozambique : boutique en ligne gratuite, paiement à la livraison, M-Pesa ou e-Mola au livreur. Maputo, Beira, Nampula.',
      en: 'Sell online in Mozambique: free online store, cash on delivery, M-Pesa or e-Mola paid to the rider. Built for Maputo and Beira.',
    },
    h1: {
      fr: 'Vendre en ligne au Mozambique, de Maputo à Nampula',
      en: 'Sell online in Mozambique, from Maputo to Nampula',
    },
    intro: {
      fr: 'Au Mozambique, les portefeuilles mobiles comptent bien plus de comptes que les banques, et M-Pesa, e-Mola et mKesh se parlent entre eux. Avec Zuri, tu montes une boutique rapide, tu prends les commandes en paiement à la livraison, et le client règle le livreur en cash, en M-Pesa ou en e-Mola.',
      en: 'In Mozambique, mobile wallets hold far more accounts than banks, and M-Pesa, e-Mola and mKesh are connected to each other. With Zuri you build a fast store, take cash on delivery orders, and the customer pays the rider in cash, with M-Pesa or with e-Mola.',
    },
    market: [
      {
        fr: 'Trois services de monnaie électronique se partagent le marché : M-Pesa de Vodacom, e-Mola de Movitel et mKesh de Tmcel. Depuis 2022, selon la Banque du Mozambique, leurs clients peuvent s’envoyer de l’argent d’un réseau à l’autre. Pour un vendeur, c’est pratique : un client sur e-Mola peut payer un vendeur sur M-Pesa.',
        en: 'Three e-money services share the market: Vodacom’s M-Pesa, Movitel’s e-Mola and Tmcel’s mKesh. Since 2022, according to the Bank of Mozambique, their customers can send money across networks. For a seller, that is handy: a customer on e-Mola can pay a seller on M-Pesa.',
      },
      {
        fr: 'Maputo et Matola, sa voisine, forment le premier bassin de clients. Beira au centre et Nampula au nord sont les autres grandes villes, à de longues distances de la capitale. Pour ces envois, annonce un délai honnête et demande un acompte par portefeuille mobile.',
        en: 'Maputo and neighbouring Matola form the main customer base. Beira in the centre and Nampula in the north are the other big cities, a long way from the capital. For those shipments, announce an honest delay and ask for a mobile wallet deposit.',
      },
      {
        fr: 'Le portugais est la langue des affaires et des réseaux sociaux. Écris tes fiches produits et tes pubs en portugais simple : un texte en anglais parle à une petite partie de la clientèle seulement. Facebook et WhatsApp sont les canaux principaux.',
        en: 'Portuguese is the language of business and social media. Write your product pages and ads in plain Portuguese: English copy only reaches a small part of the market. Facebook and WhatsApp are the main channels.',
      },
      {
        fr: 'Beaucoup de produits arrivent d’Afrique du Sud voisine. Les clients de Maputo comparent souvent les prix, et ta vraie force reste la livraison rapide en ville et un vendeur joignable.',
        en: 'Many goods come from neighbouring South Africa. Maputo customers often compare prices, and your real edge is fast delivery in town and a seller who answers.',
      },
    ],
    tips: [
      {
        fr: 'Affiche tes prix directement en meticais (MZN) sur Zuri. La devise est proposée automatiquement à la création de ta boutique selon ton pays.',
        en: 'Show your prices directly in meticais (MZN) on Zuri. The currency is suggested automatically from your country when you create your store.',
      },
      {
        fr: 'Encaisse en paiement à la livraison, qui fonctionne partout. Si pawaPay ouvre le Mozambique pour ton compte (les opérateurs y sont réservés à son offre Entreprise), branche-le dans Zuri : le client pourra payer en ligne par Vodacom M-Pesa ou Movitel e-Mola.',
        en: 'Collect with cash on delivery, which works everywhere. If pawaPay opens Mozambique for your account (operators there are limited to its Enterprise plan), connect it in Zuri: customers can then pay online with Vodacom M-Pesa or Movitel e-Mola.',
      },
      {
        fr: 'Crée tes zones : Maputo ville, Matola, périphérie, puis Beira et Nampula avec acompte.',
        en: 'Create your zones: Maputo city, Matola, outer areas, then Beira and Nampula with a deposit.',
      },
      {
        fr: 'Rédige tes pages en portugais et garde des phrases courtes. Le formulaire de commande doit être compris en un coup d’œil.',
        en: 'Write your pages in Portuguese and keep sentences short. The order form should be clear at a glance.',
      },
      {
        fr: 'Fais confirmer chaque commande par tes closers avant l’envoi, par appel ou WhatsApp. Un colis refusé à Nampula coûte très cher.',
        en: 'Have your closers confirm every order before dispatch, by call or WhatsApp. A parcel refused in Nampula costs a lot.',
      },
      {
        fr: 'Prépare la fin d’année et la fête de l’Indépendance le 25 juin, avec de vraies promos et des packs par quantité.',
        en: 'Prepare the festive season and Independence Day on 25 June with real promotions and quantity bundles.',
      },
    ],
    productIdeas: [
      { fr: 'Perruques, extensions et soins des cheveux.', en: 'Wigs, hair extensions and hair care.' },
      { fr: 'Accessoires de téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Vêtements, capulanas et mode femme.', en: 'Clothing, capulana fabric and women’s fashion.' },
      { fr: 'Produits solaires et lampes rechargeables.', en: 'Solar products and rechargeable lamps.' },
      { fr: 'Ustensiles et petits appareils de cuisine.', en: 'Kitchen tools and small appliances.' },
      { fr: 'Produits de beauté et parfums, surtout avant les fêtes.', en: 'Beauty products and perfume, especially before the holidays.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne au Mozambique ?', en: 'How do I sell online in Mozambique?' },
        a: {
          fr: 'Crée ta boutique Zuri, écris tes produits en portugais, fixe tes frais de livraison par zone et partage ton lien sur Facebook et WhatsApp. Les commandes arrivent en paiement à la livraison, et tes closers les confirment.',
          en: 'Create your Zuri store, write your products in Portuguese, set delivery fees by zone and share your link on Facebook and WhatsApp. Orders come in as cash on delivery, and your closers confirm them.',
        },
      },
      {
        q: { fr: 'Comment encaisser M-Pesa au Mozambique ?', en: 'How do I accept M-Pesa in Mozambique?' },
        a: {
          fr: 'Si pawaPay ouvre le Mozambique pour ton compte (les opérateurs y sont réservés à son offre Entreprise), branche ce compte dans Zuri (Paramètres, Paiements). Le client peut alors payer en ligne par Vodacom M-Pesa ou Movitel e-Mola, et l’argent arrive sur ton compte pawaPay, jamais chez Zuri. Sinon, le client paie le livreur à la réception.',
          en: 'If pawaPay opens Mozambique for your account (operators there are limited to its Enterprise plan), connect that account in Zuri (Settings, Payments). Customers can then pay online with Vodacom M-Pesa or Movitel e-Mola, and the money lands in your pawaPay account, never with Zuri. Otherwise, the customer pays the rider on delivery.',
        },
      },
      {
        q: { fr: 'Quel produit vendre en ligne au Mozambique ?', en: 'What should I sell online in Mozambique?' },
        a: {
          fr: 'Cheveux, mode, accessoires de téléphone et solaire sont souvent demandés. Teste avec un petit budget et garde ce qui se livre bien.',
          en: 'Hair, fashion, phone accessories and solar are often in demand. Test on a small budget and keep what gets delivered.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit au Mozambique ?', en: 'Is there a free online store builder in Mozambique?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      PAWAPAY_PROVIDERS,
      PAWAPAY_PLANS,
      { label: 'Club of Mozambique : interconnexion de M-Pesa, e-Mola et mKesh (2022)', url: 'https://clubofmozambique.com/news/mozambique-electronic-money-gains-ground-with-interconnection-of-systems-aim-report/' },
      { label: 'Banque du Mozambique : communiqué sur l’interopérabilité des opérateurs', url: 'https://bancomoc.mz/media/edrlrwxe/communiqué-interoperability-of-mobile-money-operators-in-effect-mkesh-m-pesa-and-e-mola.pdf' },
    ],
  },
  {
    slug: 'angola',
    iso: 'AO',
    name: { fr: 'Angola', en: 'Angola' },
    inName: 'en Angola',
    region: 'afrique-australe',
    primaryLang: 'en',
    currency: { code: 'AOA', label: { fr: 'kwanza angolais', en: 'Angolan kwanza' } },
    cities: ['Luanda', 'Huambo', 'Benguela', 'Lobito', 'Lubango'],
    mobileMoney: ['Unitel Money', 'Multicaixa Express'],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Angola : boutique avec paiement à la livraison | Zuri',
      en: 'Sell online in Angola: online store with cash on delivery | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Angola : boutique en ligne gratuite, paiement à la livraison, closers et zones de livraison à Luanda, de Talatona à Viana.',
      en: 'Sell online in Angola: free online store, cash on delivery, closers and delivery zones across Luanda, from Talatona to Viana.',
    },
    h1: {
      fr: 'Vendre en ligne en Angola, de Luanda à Lubango',
      en: 'Sell online in Angola, from Luanda to Lubango',
    },
    intro: {
      fr: 'En Angola, Luanda concentre l’essentiel du commerce en ligne, et beaucoup de clients paient avec Multicaixa Express sur leur téléphone. Avec Zuri, tu montes une boutique rapide en portugais, tu prends les commandes en paiement à la livraison et tu les fais confirmer par tes closers avant chaque course.',
      en: 'In Angola, Luanda carries most online commerce, and many customers pay with Multicaixa Express on their phone. With Zuri you build a fast store in Portuguese, take cash on delivery orders and have your closers confirm them before each delivery run.',
    },
    market: [
      {
        fr: 'Multicaixa Express, l’appli du réseau interbancaire, permet de payer et de transférer depuis son téléphone avec sa carte Multicaixa. Selon les données de l’EMIS reprises par la presse, c’était le canal le plus utilisé du réseau en 2025. Unitel Money, le portefeuille de l’opérateur Unitel, complète l’offre. Pour un vendeur, ces outils servent surtout à recevoir un acompte ou un paiement à la porte.',
        en: 'Multicaixa Express, the interbank network’s app, lets people pay and transfer from their phone with their Multicaixa card. According to EMIS data reported by the press, it was the network’s most used channel in 2025. Unitel Money, the operator Unitel’s wallet, adds to the mix. For a seller, these tools mostly help to receive a deposit or a payment at the door.',
      },
      {
        fr: 'Les espèces gardent une place importante. Après la cyberattaque qui a touché Unitel en août 2026, des habitants de Luanda ont raconté être revenus au liquide quand les paiements électroniques échouaient. Garder le paiement à la livraison en espèces, c’est ne pas perdre la vente quand le réseau lâche.',
        en: 'Cash still matters a lot. After the cyberattack that hit Unitel in August 2026, Luanda residents said they went back to cash when electronic payments failed. Keeping cash on delivery means you do not lose the sale when the network goes down.',
      },
      {
        fr: 'Luanda est une ville très étendue : Talatona, Kilamba, Viana ou Cacuaco sont loin du centre, et les embouteillages rallongent chaque course. Benguela et Lobito, Huambo et Lubango sont les autres marchés, à de longues distances de la capitale.',
        en: 'Luanda is a sprawling city: Talatona, Kilamba, Viana or Cacuaco are far from the centre, and traffic lengthens every run. Benguela and Lobito, Huambo and Lubango are the other markets, a long way from the capital.',
      },
      {
        fr: 'Le portugais est la langue de tous les jours et des réseaux. Facebook, Instagram et WhatsApp sont les outils de vente principaux, et une vidéo tournée sur place avec le produit en main convainc mieux qu’une image de catalogue.',
        en: 'Portuguese is the everyday language and the language of social media. Facebook, Instagram and WhatsApp are the main sales tools, and a video shot locally with the product in hand convinces better than a catalogue picture.',
      },
    ],
    tips: [
      {
        fr: 'Le kwanza n’est pas encore géré pour l’affichage sur Zuri : affiche tes prix en USD et précise le montant en kwanzas dans le texte et à la confirmation.',
        en: 'Zuri does not display kwanza yet, so set prices in USD and state the kwanza amount in your copy and on the confirmation call.',
      },
      {
        fr: 'Aucun des prestataires connectés à Zuri ne couvre encore l’Angola. Le paiement à la livraison fonctionne partout ; pour un acompte, le client peut payer par Multicaixa Express ou Unitel Money, et tu vérifies toi-même la réception avant d’expédier.',
        en: 'None of the providers connected to Zuri covers Angola yet. Cash on delivery works everywhere; for a deposit, the customer can pay with Multicaixa Express or Unitel Money, and you check receipt yourself before shipping.',
      },
      {
        fr: 'Découpe Luanda en zones : centre (Ingombota, Maianga), Talatona et Kilamba, Viana, Cacuaco, avec un frais par zone. Le client voit le vrai prix avant de commander.',
        en: 'Split Luanda into zones: centre (Ingombota, Maianga), Talatona and Kilamba, Viana, Cacuaco, with one fee per zone. The customer sees the real price before ordering.',
      },
      {
        fr: 'Rédige tes pages et ton formulaire en portugais, avec un champ « ponto de referência » pour le repère : beaucoup d’adresses se donnent ainsi.',
        en: 'Write your pages and form in Portuguese, with a “ponto de referência” landmark field: many addresses are given that way.',
      },
      {
        fr: 'Fais confirmer chaque commande par tes closers dans l’heure, par appel ou WhatsApp. Avec la circulation de Luanda, une course pour rien coûte cher.',
        en: 'Have your closers confirm each order within the hour, by call or WhatsApp. With Luanda traffic, a wasted run is expensive.',
      },
      {
        fr: 'Prépare la fin d’année et la fête de l’Indépendance le 11 novembre, avec de vraies promos et des packs par quantité.',
        en: 'Prepare the festive season and Independence Day on 11 November with real promotions and quantity bundles.',
      },
    ],
    productIdeas: [
      { fr: 'Perruques, extensions et soins des cheveux.', en: 'Wigs, hair extensions and hair care.' },
      { fr: 'Mode femme et homme, chaussures, avec un guide des tailles clair.', en: 'Women’s and men’s fashion and shoes, with a clear size guide.' },
      { fr: 'Accessoires de téléphone et power banks.', en: 'Phone accessories and power banks.' },
      { fr: 'Parfums et produits de beauté, surtout avant les fêtes.', en: 'Perfume and beauty products, especially before the holidays.' },
      { fr: 'Petits appareils de cuisine et articles de maison.', en: 'Small kitchen appliances and home items.' },
      { fr: 'Produits digitaux en portugais : formations, guides, modèles.', en: 'Digital products in Portuguese: courses, guides, templates.' },
    ],
    faqs: [
      {
        q: { fr: 'Comment vendre en ligne en Angola ?', en: 'How do I sell online in Angola?' },
        a: {
          fr: 'Crée ta boutique Zuri, écris tes produits en portugais, découpe Luanda en zones de livraison et partage ton lien sur Facebook, Instagram et WhatsApp. Les commandes arrivent en paiement à la livraison, et tes closers les confirment.',
          en: 'Create your Zuri store, write your products in Portuguese, split Luanda into delivery zones and share your link on Facebook, Instagram and WhatsApp. Orders come in as cash on delivery, and your closers confirm them.',
        },
      },
      {
        q: { fr: 'Puis-je encaisser Multicaixa Express ou Unitel Money avec Zuri ?', en: 'Can I accept Multicaixa Express or Unitel Money with Zuri?' },
        a: {
          fr: 'Pas en ligne pour l’instant : il faut un prestataire qui couvre l’Angola, et aucun de ceux connectés à Zuri ne le fait encore. Le paiement à la livraison fonctionne partout, et le client peut te payer un acompte par Multicaixa Express ou Unitel Money, que tu vérifies toi-même.',
          en: 'Not online for now: that needs a provider covering Angola, and none of those connected to Zuri does yet. Cash on delivery works everywhere, and the customer can pay you a deposit via Multicaixa Express or Unitel Money, which you check yourself.',
        },
      },
      {
        q: { fr: 'Quel produit vendre en ligne en Angola ?', en: 'What should I sell online in Angola?' },
        a: {
          fr: 'Cheveux, mode, beauté et accessoires de téléphone sont souvent demandés. Teste avec un petit budget et garde les produits que les clients acceptent vraiment à la livraison.',
          en: 'Hair, fashion, beauty and phone accessories are often in demand. Test on a small budget and keep the products customers actually accept on delivery.',
        },
      },
      {
        q: { fr: 'Existe-t-il un site de vente en ligne gratuit en Angola ?', en: 'Is there a free online store builder in Angola?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'Observador (Lusa) : l’attaque contre Unitel perturbe les paiements à Luanda (août 2026)', url: 'https://observador.pt/2026/08/04/ataque-a-unitel-ainda-afeta-negocios-e-liquidacao-de-dividas-em-luanda/' },
      { label: 'Unitel Money : fiche de l’application (App Store Angola)', url: 'https://apps.apple.com/ao/app/unitel-money/id1565214980' },
      PAWAPAY_PROVIDERS,
    ],
  },
]

export const DELIVERY_W1_AUSTRALE: Record<string, L10n> = {
  'afrique-du-sud': {
    fr: 'En Afrique du Sud, les vendeurs livrent leur ville avec un coursier et passent par des points relais comme PAXI (dans les magasins PEP) ou Pargo pour le reste du pays. Le client récupère son colis avec un code reçu par SMS.',
    en: 'In South Africa, sellers deliver in their own city with a courier and use pickup networks such as PAXI (inside PEP stores) or Pargo for the rest of the country. The customer collects the parcel with a code received by SMS.',
  },
  namibie: {
    fr: 'En Namibie, les distances entre Windhoek, la côte et le nord sont longues. Les vendeurs livrent leur ville eux-mêmes et envoient ailleurs par coursier ou par bus, souvent après un acompte par eWallet.',
    en: 'In Namibia, distances between Windhoek, the coast and the north are long. Sellers deliver in their own town and ship elsewhere by courier or bus, often after an eWallet deposit.',
  },
  botswana: {
    fr: 'Au Botswana, Gaborone et ses environs se livrent en direct, le jour même ou le lendemain. Pour Francistown et les autres villes, les colis partent par coursier ou par bus, souvent avec un acompte Orange Money ou MyZaka.',
    en: 'In Botswana, Gaborone and nearby areas are delivered directly, same day or next day. For Francistown and other towns, parcels go by courier or bus, often with an Orange Money or MyZaka deposit.',
  },
  zimbabwe: {
    fr: 'Au Zimbabwe, les livraisons à Harare et Bulawayo se font par coursier ou par livreur indépendant, avec paiement en dollars ou en EcoCash à la porte. Entre les villes, les colis voyagent souvent par bus.',
    en: 'In Zimbabwe, deliveries in Harare and Bulawayo are made by courier or independent riders, with payment in US dollars or EcoCash at the door. Between cities, parcels often travel by bus.',
  },
  malawi: {
    fr: 'Au Malawi, Lilongwe et Blantyre se livrent en direct, souvent repérées par « Area » ou par quartier. Pour les autres villes, les colis partent par bus, de préférence après un acompte Airtel Money ou Mpamba.',
    en: 'In Malawi, Lilongwe and Blantyre are delivered directly, often located by Area or neighbourhood. For other towns, parcels go by bus, ideally after an Airtel Money or Mpamba deposit.',
  },
  mozambique: {
    fr: 'Au Mozambique, Maputo et Matola se livrent en direct. Pour Beira ou Nampula, très loin de la capitale, les vendeurs annoncent un délai plus long et demandent souvent un acompte par M-Pesa ou e-Mola.',
    en: 'In Mozambique, Maputo and Matola are delivered directly. For Beira or Nampula, far from the capital, sellers announce a longer delay and often ask for an M-Pesa or e-Mola deposit.',
  },
  angola: {
    fr: 'En Angola, l’essentiel des livraisons se fait dans Luanda, une ville très étendue où la circulation rallonge chaque course. Le paiement à la livraison en espèces reste courant, avec Multicaixa Express pour ceux qui préfèrent payer par téléphone.',
    en: 'In Angola, most deliveries happen inside Luanda, a sprawling city where traffic lengthens every run. Cash on delivery is still common, with Multicaixa Express for those who prefer paying by phone.',
  },
}

export const CITIES_W1_AUSTRALE: CityData[] = [
  { slug: 'johannesburg', name: 'Johannesburg', country: 'afrique-du-sud', big: true, areas: ['Sandton', 'Soweto', 'Randburg', 'Rosebank', 'Midrand', 'Roodepoort', 'Fourways', 'Alexandra', 'Braamfontein', 'Melville'], note: { fr: 'Capitale économique de l’Afrique du Sud, Johannesburg est le cœur commercial du Gauteng, avec des clients très connectés et habitués à acheter en ligne.', en: 'South Africa’s economic capital, Johannesburg is the commercial heart of Gauteng, with highly connected customers used to shopping online.' }, tip: { fr: 'La ville est très étendue : sépare le nord (Sandton, Randburg, Fourways, Midrand) et le sud-ouest (Soweto, Roodepoort) dans tes zones, avec des frais différents.', en: 'The city is very spread out: separate the north (Sandton, Randburg, Fourways, Midrand) and the south west (Soweto, Roodepoort) in your zones, with different fees.' } },
  { slug: 'le-cap', name: 'Le Cap', country: 'afrique-du-sud', big: true, areas: ['City Bowl', 'Woodstock', 'Sea Point', 'Claremont', 'Bellville', 'Durbanville', 'Mitchells Plain', 'Khayelitsha', 'Gugulethu', 'Observatory'], note: { fr: 'Deuxième grande ville d’Afrique du Sud, Le Cap a une clientèle variée, du centre aux Cape Flats, et un fort usage des réseaux sociaux pour acheter.', en: 'South Africa’s second big city, Cape Town has varied customers, from the centre to the Cape Flats, and heavy use of social media for shopping.' }, tip: { fr: 'Regroupe tes livraisons par secteur (centre et Atlantic Seaboard, Southern Suburbs, Northern Suburbs, Cape Flats) pour réduire les trajets.', en: 'Group deliveries by area (centre and Atlantic Seaboard, Southern Suburbs, Northern Suburbs, Cape Flats) to cut travel.' } },
  { slug: 'windhoek', name: 'Windhoek', country: 'namibie', big: true, areas: ['Katutura', 'Klein Windhoek', 'Khomasdal', 'Eros', 'Olympia', 'Pionierspark', 'Wanaheda', 'Ludwigsdorf', 'Academia', 'Hochland Park'], note: { fr: 'Capitale de la Namibie, Windhoek concentre une grande partie des acheteurs du pays, et les eWallets bancaires y sont très utilisés pour envoyer de l’argent.', en: 'Namibia’s capital, Windhoek is home to a large share of the country’s buyers, and bank eWallets are widely used to send money.' }, tip: { fr: 'Katutura, Wanaheda et Khomasdal au nord-ouest, Klein Windhoek et Ludwigsdorf à l’est : fixe un frais par secteur et confirme chaque commande avant la course.', en: 'Katutura, Wanaheda and Khomasdal in the north west, Klein Windhoek and Ludwigsdorf in the east: set a fee per area and confirm each order before the run.' } },
  { slug: 'gaborone', name: 'Gaborone', country: 'botswana', big: true, areas: ['Main Mall', 'Broadhurst', 'Block 8', 'Gaborone West', 'Phakalane', 'Village', 'Extension 2', 'Tlokweng', 'Mogoditshane', 'Block 6'], note: { fr: 'Capitale du Botswana, Gaborone est le premier marché en ligne du pays, avec un usage courant d’Orange Money et de MyZaka.', en: 'Botswana’s capital, Gaborone is the country’s main online market, with everyday use of Orange Money and MyZaka.' }, tip: { fr: 'Tlokweng et Mogoditshane sont hors de la ville : prévois un frais à part ou un jour de livraison fixe pour ces zones.', en: 'Tlokweng and Mogoditshane are outside the city: set a separate fee or a fixed delivery day for these areas.' } },
  { slug: 'harare', name: 'Harare', country: 'zimbabwe', big: true, areas: ['Avondale', 'Borrowdale', 'Mbare', 'Highfield', 'Budiriro', 'Glen View', 'Mabelreign', 'Waterfalls', 'Belvedere', 'Chitungwiza'], note: { fr: 'Capitale du Zimbabwe, Harare est le premier marché du pays, où l’on paie souvent en dollars américains ou par EcoCash.', en: 'Zimbabwe’s capital, Harare is the country’s main market, where people often pay in US dollars or with EcoCash.' }, tip: { fr: 'Dis à l’avance si ton livreur accepte les dollars en espèces, EcoCash ou les deux, et prévois de la monnaie : c’est ce qui fait échouer beaucoup de livraisons.', en: 'Say upfront whether your rider takes US dollar cash, EcoCash or both, and carry change: that is what makes many deliveries fail.' } },
  { slug: 'bulawayo', name: 'Bulawayo', country: 'zimbabwe', areas: ['CBD', 'Hillside', 'Suburbs', 'Burnside', 'Nkulumane', 'Pumula', 'Entumbane', 'Magwegwe'], note: { fr: 'Deuxième ville du Zimbabwe, Bulawayo est un grand centre du sud-ouest, souvent moins servi par les boutiques en ligne de Harare.', en: 'Zimbabwe’s second city, Bulawayo is a major hub in the south west, often underserved by Harare based online stores.' }, tip: { fr: 'Si ton stock est à Harare, envoie par bus ou coursier après un acompte EcoCash et transmets au client les détails du colis sur WhatsApp.', en: 'If your stock is in Harare, ship by bus or courier after an EcoCash deposit and send the parcel details to the customer on WhatsApp.' } },
  { slug: 'lilongwe', name: 'Lilongwe', country: 'malawi', big: true, areas: ['City Centre', 'Old Town', 'Area 47', 'Area 18', 'Area 25', 'Area 49', 'Area 3', 'Kawale', 'Area 10', 'Area 43'], note: { fr: 'Capitale du Malawi, Lilongwe est organisée en « Areas » numérotées, et Airtel Money comme TNM Mpamba y sont d’usage courant.', en: 'Malawi’s capital, Lilongwe is organised into numbered Areas, and both Airtel Money and TNM Mpamba are in everyday use.' }, tip: { fr: 'Utilise les numéros d’Area comme zones de livraison dans Zuri : le client choisit la sienne et voit le bon frais tout de suite.', en: 'Use Area numbers as delivery zones in Zuri: customers pick theirs and see the right fee right away.' } },
  { slug: 'blantyre', name: 'Blantyre', country: 'malawi', big: true, areas: ['Limbe', 'Ndirande', 'Chilomoni', 'Namiwawa', 'Sunnyside', 'Mandala', 'Chichiri', 'Nyambadwe'], note: { fr: 'Capitale commerciale du Malawi, Blantyre est le grand centre d’affaires du sud, avec Limbe tout proche.', en: 'Malawi’s commercial capital, Blantyre is the big business centre of the south, with Limbe close by.' }, tip: { fr: 'Blantyre est vallonnée et Limbe forme presque une ville à part : fixe un frais distinct pour Limbe et groupe tes livraisons par quartier.', en: 'Blantyre is hilly and Limbe is almost a town of its own: set a separate fee for Limbe and group deliveries by neighbourhood.' } },
  { slug: 'maputo', name: 'Maputo', country: 'mozambique', big: true, areas: ['Baixa', 'Polana', 'Sommerschield', 'Alto Maé', 'Malhangalene', 'Xipamanine', 'Costa do Sol', 'KaMavota', 'KaMubukwana', 'Matola'], note: { fr: 'Capitale du Mozambique, Maputo est le premier marché en ligne du pays, où M-Pesa, e-Mola et mKesh sont interconnectés.', en: 'Mozambique’s capital, Maputo is the country’s main online market, where M-Pesa, e-Mola and mKesh are interconnected.' }, tip: { fr: 'Matola est une ville voisine très liée à Maputo : crée une zone à part avec son propre frais et un créneau de livraison fixe.', en: 'Matola is a neighbouring city closely tied to Maputo: create a separate zone with its own fee and a fixed delivery slot.' } },
  { slug: 'luanda', name: 'Luanda', country: 'angola', big: true, areas: ['Ingombota', 'Maianga', 'Talatona', 'Kilamba', 'Viana', 'Cazenga', 'Rangel', 'Sambizanga', 'Cacuaco', 'Benfica'], note: { fr: 'Capitale de l’Angola, Luanda concentre l’essentiel du commerce en ligne du pays, avec des paiements en espèces et par Multicaixa Express.', en: 'Angola’s capital, Luanda carries most of the country’s online commerce, with payments in cash and through Multicaixa Express.' }, tip: { fr: 'Talatona, Kilamba et Viana sont loin du centre et la circulation est dense : propose des créneaux matin ou après-midi et regroupe par secteur.', en: 'Talatona, Kilamba and Viana are far from the centre and traffic is heavy: offer morning or afternoon slots and group by area.' } },
]
