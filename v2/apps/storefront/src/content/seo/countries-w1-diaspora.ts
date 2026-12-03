import type { CountryPage } from './types'

/**
 * Pages « diaspora » (vague 1) : vendre en ligne VERS l’Afrique depuis l’Europe ou l’Amérique du Nord.
 * Même modèle que l’entrée « france » de countries.ts : le vendeur vit à l’étranger, ses clients,
 * son stock, ses livreurs et ses closers sont en Afrique.
 */
export const COUNTRIES_W1_DIASPORA: CountryPage[] = [
  {
    slug: 'belgique',
    iso: 'BE',
    name: { fr: 'Belgique', en: 'Belgium' },
    inName: 'en Belgique',
    region: 'diaspora',
    primaryLang: 'fr',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Bruxelles', 'Liège', 'Anvers', 'Charleroi'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne depuis la Belgique vers l’Afrique : boutique COD | Zuri',
      en: 'Sell online from Belgium to Africa: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Tu vis en Belgique et tu veux vendre en ligne en Afrique ? Boutique gratuite, paiement à la livraison sur place et Mobile Money dans le pays visé.',
      en: 'Living in Belgium and selling to Africa? Free online store, cash on delivery in the target country and Mobile Money where your provider supports it.',
    },
    h1: {
      fr: 'Vendre en Afrique depuis la Belgique, sans être sur place',
      en: 'Sell in Africa from Belgium, without being there',
    },
    intro: {
      fr: 'De Bruxelles à Liège, beaucoup de Congolais, de Camerounais, de Rwandais ou de Burundais gardent un pied au pays. Zuri te donne la boutique, le formulaire paiement à la livraison et le suivi des commandes ; sur place, il te faut un stock, un livreur et quelqu’un de confiance.',
      en: 'From Brussels to Liège, many Congolese, Cameroonian, Rwandan and Burundian people keep strong ties back home. Zuri gives you the store, the cash on delivery order form and order tracking; on the ground, you need stock, a delivery partner and someone you trust.',
    },
    market: [
      {
        fr: 'Zuri n’est pas fait pour vendre aux clients belges qui paient par carte : aucun prestataire intégré à Zuri n’encaisse en Belgique. Zuri sert à vendre dans un pays africain où tu as des relais, en paiement à la livraison ou en Mobile Money via les prestataires disponibles dans ce pays. Les prix de ta boutique sont donc dans la devise du pays de vente (CDF, XAF, XOF, RWF...), pas en euros.',
        en: 'Zuri is not built for selling to Belgian customers paying by card: none of the payment providers integrated with Zuri collect in Belgium. Zuri is for selling in an African country where you have people on the ground, with cash on delivery or Mobile Money through the providers available there. Your store prices are in the currency of the country you sell in (CDF, XAF, XOF, RWF and so on), not euros.',
      },
      {
        fr: 'La diaspora d’Afrique centrale est très présente à Bruxelles, avec le quartier Matonge à Ixelles, connu comme le quartier congolais de la ville, où les commerces camerounais et d’autres pays ont aussi leur place. Le schéma courant : tu gères la boutique, la pub Facebook ou TikTok et les closers depuis la Belgique ; ton stock est à Kinshasa, Douala, Yaoundé ou Kigali ; un livreur livre et encaisse sur place.',
        en: 'The Central African diaspora is very present in Brussels, with the Matonge area in Ixelles, known as the city’s Congolese quarter, where Cameroonian and other shops also have their place. The common setup: you run the store, Facebook or TikTok ads and closers from Belgium; your stock sits in Kinshasa, Douala, Yaoundé or Kigali; a rider delivers and collects payment locally.',
      },
      {
        fr: 'Bonne nouvelle pour le décalage horaire : en hiver, la Belgique est à la même heure que Kinshasa, Douala ou Lagos, et une heure devant Abidjan ou Dakar (une heure de plus en été). Tu peux suivre tes closers en direct pendant ta journée, et l’attribution automatique leur envoie les commandes quand tu travailles ou dors.',
        en: 'Good news on time zones: in winter, Belgium shares the same time as Kinshasa, Douala or Lagos, and is one hour ahead of Abidjan or Dakar (one more hour in summer). You can follow your closers live during your day, and automatic assignment sends them orders while you work or sleep.',
      },
      {
        fr: 'Pour l’argent, garde un circuit simple : l’argent du COD et du Mobile Money reste au pays, sur le compte de ton prestataire de paiement ou sur un compte Mobile Money local, et tu envoies seulement ce qu’il faut pour le stock par un service de transfert d’argent. Si tu envoies de la marchandise depuis la Belgique, passe par un transitaire ou un groupage maritime ou aérien, et renseigne-toi sur les droits de douane du pays d’arrivée avant de fixer tes prix.',
        en: 'For money, keep it simple: cash on delivery and Mobile Money funds stay in the country, in your payment provider account or a local Mobile Money account, and you only send what you need for stock through a money transfer service. If you ship goods from Belgium, use a freight forwarder or sea or air consolidation, and check customs duties in the destination country before setting prices.',
      },
    ],
    tips: [
      {
        fr: 'Choisis la devise du pays où tu livres (CDF, XAF, XOF, RWF...), pas l’euro : tes clients paient au pays.',
        en: 'Use the currency of the country you deliver to (CDF, XAF, XOF, RWF and so on), not euros: your customers pay locally.',
      },
      {
        fr: 'Ouvre ton compte chez un prestataire actif dans le pays de livraison (FeexPay, FedaPay, PayDunya ou PawaPay selon le pays) et vérifie avec lui les conditions pour un titulaire vivant à l’étranger.',
        en: 'Open an account with a provider active in the delivery country (FeexPay, FedaPay, PayDunya or PawaPay depending on the country) and check its requirements for an account holder living abroad.',
      },
      {
        fr: 'Recrute tes closers sur place, qui parlent lingala, swahili, français ou la langue du terrain. Avec un décalage faible, tu peux faire un point avec eux chaque matin avant ton travail.',
        en: 'Hire closers locally who speak Lingala, Swahili, French or the local language. With a small time gap, you can check in with them every morning before work.',
      },
      {
        fr: 'Suis le chiffre encaissé et les colis retournés chaque jour : à distance, c’est ton seul moyen de vérifier que l’argent du COD remonte bien.',
        en: 'Check money collected and returned parcels every day: from abroad, it is your only way to make sure cash on delivery money actually comes back to you.',
      },
      {
        fr: 'Prépare tes stocks avant les gros pics côté Afrique : fêtes de fin d’année, rentrée scolaire, Ramadan et Tabaski selon le pays. Un envoi par groupage peut prendre plusieurs semaines.',
        en: 'Stock up before the big peaks in Africa: year end holidays, back to school, Ramadan and Tabaski depending on the country. A consolidated shipment can take several weeks.',
      },
      {
        fr: 'Pour la diaspora qui achète pour un proche, ajoute un champ « nom et téléphone du destinataire » dans ton formulaire de commande personnalisable.',
        en: 'For diaspora buyers ordering for a relative, add a recipient name and phone field to your customizable order form.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins achetés en Europe, souvent demandés en Afrique centrale.', en: 'Cosmetics and skincare sourced in Europe, often in demand in Central Africa.' },
      { fr: 'Vêtements, chaussures et sacs de marque en petite quantité.', en: 'Branded clothes, shoes and bags in small quantities.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour les proches au pays pendant les fêtes de fin d’année et la rentrée.', en: 'Gifts for relatives back home for year end holidays and back to school.' },
      { fr: 'Produits digitaux (formations, guides) vendus à la diaspora et au pays.', en: 'Digital products such as courses and guides, sold to the diaspora and back home.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on vendre en Afrique depuis la Belgique avec Zuri ?', en: 'Can I sell in Africa from Belgium with Zuri?' },
        a: {
          fr: 'Oui. Tu gères la boutique, la pub et les commandes depuis ton téléphone, et la livraison se fait sur place en paiement à la livraison ou en Mobile Money si un prestataire intégré couvre le pays. Il te faut un stock et un livreur de confiance sur place.',
          en: 'Yes. You run the store, ads and orders from your phone, and delivery happens locally with cash on delivery, or Mobile Money where an integrated provider covers the country. You need stock and a trusted delivery partner there.',
        },
      },
      {
        q: { fr: 'Zuri encaisse-t-il des paiements par carte en Belgique ?', en: 'Does Zuri take card payments in Belgium?' },
        a: {
          fr: 'Non, aucun prestataire intégré à Zuri n’encaisse en Belgique. Pour un produit digital, tu peux passer par un lien Chariow, Maketou ou Selar ; pour les produits physiques, Zuri est pensé pour le COD et le Mobile Money en Afrique.',
          en: 'No, none of the providers integrated with Zuri collect payments in Belgium. For digital products you can use a Chariow, Maketou or Selar link; for physical goods, Zuri is designed for cash on delivery and Mobile Money in Africa.',
        },
      },
      {
        q: { fr: 'Comment récupérer l’argent de mes ventes depuis la Belgique ?', en: 'How do I get my sales money while living in Belgium?' },
        a: {
          fr: 'L’argent du COD est remis par ton livreur à une personne de confiance ou déposé sur un compte Mobile Money au pays ; les paiements Mobile Money arrivent sur ton compte prestataire au pays. Le plus simple est de réinvestir sur place et de ne rapatrier que le bénéfice.',
          en: 'Cash on delivery money is handed by your rider to someone you trust or deposited to a local Mobile Money account; Mobile Money payments land in your provider account in that country. The simplest is to reinvest locally and only bring home the profit.',
        },
      },
      {
        q: { fr: 'Le site de vente en ligne est-il gratuit ?', en: 'Is the online store free?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'Statbel : diversité selon l’origine en Belgique', url: 'https://statbel.fgov.be/en/news/diversity-according-origin-belgium-0' },
      { label: 'Myria : population et mouvements (2026)', url: 'https://www.myria.be/files/2026_MYRIA_Population_et_mouvements.pdf' },
      { label: 'Université de Liège : Matonge, quartier congolais de Bruxelles', url: 'https://orbi.uliege.be/bitstream/2268/75874/1/CAHIER%2038%20-%20copie.pdf' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'suisse',
    iso: 'CH',
    name: { fr: 'Suisse', en: 'Switzerland' },
    inName: 'en Suisse',
    region: 'diaspora',
    primaryLang: 'fr',
    currency: { code: 'CHF', label: { fr: 'franc suisse', en: 'Swiss franc' } },
    cities: ['Genève', 'Lausanne', 'Zurich', 'Berne'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne depuis la Suisse vers l’Afrique : boutique COD | Zuri',
      en: 'Sell online from Switzerland to Africa: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Tu vis en Suisse et tu veux vendre en ligne en Afrique ? Boutique gratuite, paiement à la livraison sur place et Mobile Money dans le pays visé.',
      en: 'Living in Switzerland and selling to Africa? Free online store, cash on delivery in the target country and Mobile Money where your provider supports it.',
    },
    h1: {
      fr: 'Vendre en Afrique depuis la Suisse, sans être sur place',
      en: 'Sell in Africa from Switzerland, without being there',
    },
    intro: {
      fr: 'À Genève, Lausanne ou Zurich, beaucoup de membres de la diaspora africaine veulent lancer un business au pays sans quitter leur emploi. Zuri te donne la boutique, le formulaire paiement à la livraison et le suivi des commandes ; sur place, il te faut un stock, un livreur et quelqu’un de confiance.',
      en: 'In Geneva, Lausanne or Zurich, many members of the African diaspora want to start a business back home without leaving their job. Zuri gives you the store, the cash on delivery order form and order tracking; on the ground, you need stock, a delivery partner and someone you trust.',
    },
    market: [
      {
        fr: 'Zuri n’est pas fait pour vendre aux clients suisses qui paient par carte : aucun prestataire intégré à Zuri n’encaisse en Suisse. Zuri sert à vendre dans un pays africain où tu as des relais, en paiement à la livraison ou en Mobile Money via les prestataires disponibles dans ce pays. Les prix de ta boutique sont dans la devise du pays de vente (XOF, XAF, CDF...), pas en francs suisses.',
        en: 'Zuri is not built for selling to Swiss customers paying by card: none of the payment providers integrated with Zuri collect in Switzerland. Zuri is for selling in an African country where you have people on the ground, with cash on delivery or Mobile Money through the providers available there. Your store prices are in the currency of the country you sell in (XOF, XAF, CDF and so on), not Swiss francs.',
      },
      {
        fr: 'La diaspora africaine en Suisse est variée : la communauté érythréenne est l’une des plus visibles, et des personnes venues d’Afrique de l’Ouest et d’Afrique centrale francophones vivent surtout en Suisse romande, autour de Genève et Lausanne. Le schéma courant : boutique, pub et closers gérés depuis la Suisse, stock à Abidjan, Dakar, Douala ou Kinshasa, livreur sur place qui encaisse.',
        en: 'The African diaspora in Switzerland is diverse: the Eritrean community is one of the most visible, and people from French-speaking West and Central Africa live mostly in French-speaking Switzerland, around Geneva and Lausanne. The common setup: store, ads and closers run from Switzerland, stock in Abidjan, Dakar, Douala or Kinshasa, a local rider who collects payment.',
      },
      {
        fr: 'Le décalage horaire est faible : en hiver, la Suisse a la même heure que Douala, Kinshasa ou Lagos, et une heure d’avance sur Abidjan ou Dakar (une heure de plus en été). Tu peux appeler tes closers à la pause de midi, et l’attribution automatique leur envoie les commandes même quand tu es au travail.',
        en: 'The time gap is small: in winter, Switzerland shares the same time as Douala, Kinshasa or Lagos, and is one hour ahead of Abidjan or Dakar (one more hour in summer). You can call your closers at lunch break, and automatic assignment sends them orders even while you are at work.',
      },
      {
        fr: 'Pour l’argent, laisse les recettes du COD et du Mobile Money au pays, sur ton compte prestataire ou un compte Mobile Money local, et n’envoie depuis la Suisse que le budget du stock par un service de transfert d’argent. Si tu expédies de la marchandise, passe par un transitaire ou un groupage, et vérifie les droits de douane du pays d’arrivée avant de fixer tes prix.',
        en: 'For money, keep cash on delivery and Mobile Money revenue in the country, in your provider account or a local Mobile Money account, and only send your stock budget from Switzerland through a money transfer service. If you ship goods, use a freight forwarder or consolidation service, and check customs duties in the destination country before setting prices.',
      },
    ],
    tips: [
      {
        fr: 'Choisis la devise du pays où tu livres (XOF, XAF, CDF...), pas le franc suisse : tes clients paient au pays.',
        en: 'Use the currency of the country you deliver to (XOF, XAF, CDF and so on), not Swiss francs: your customers pay locally.',
      },
      {
        fr: 'Ouvre ton compte chez un prestataire actif dans le pays de livraison (FeexPay, FedaPay, PayDunya ou PawaPay selon le pays) et vérifie avec lui les conditions pour un titulaire vivant à l’étranger.',
        en: 'Open an account with a provider active in the delivery country (FeexPay, FedaPay, PayDunya or PawaPay depending on the country) and check its requirements for an account holder living abroad.',
      },
      {
        fr: 'Recrute tes closers sur place. Fixe-leur des horaires clairs et un point quotidien court par WhatsApp, à une heure qui tombe bien des deux côtés.',
        en: 'Hire closers locally. Give them clear hours and a short daily WhatsApp check in, at a time that works on both sides.',
      },
      {
        fr: 'Suis le chiffre encaissé et les colis retournés chaque jour : à distance, c’est ton seul moyen de vérifier que l’argent du COD remonte bien.',
        en: 'Check money collected and returned parcels every day: from abroad, it is your only way to make sure cash on delivery money actually comes back to you.',
      },
      {
        fr: 'Anticipe les pics côté Afrique : fêtes de fin d’année, rentrée, Ramadan et Tabaski selon le pays. Commande ou expédie ton stock plusieurs semaines avant.',
        en: 'Plan for the peaks in Africa: year end holidays, back to school, Ramadan and Tabaski depending on the country. Order or ship your stock several weeks ahead.',
      },
      {
        fr: 'Active les notifications avec le son d’encaissement pour savoir en temps réel quand une commande tombe ou est payée.',
        en: 'Turn on notifications with the cash register sound so you know in real time when an order lands or gets paid.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins achetés en Europe, souvent demandés en Afrique francophone.', en: 'Cosmetics and skincare sourced in Europe, often in demand in French-speaking Africa.' },
      { fr: 'Montres, accessoires et petits articles de qualité en petite quantité.', en: 'Watches, accessories and small quality items in small quantities.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour les proches au pays pendant les fêtes.', en: 'Gifts for relatives back home during the holidays.' },
      { fr: 'Produits digitaux (formations, guides) vendus à la diaspora et au pays.', en: 'Digital products such as courses and guides, sold to the diaspora and back home.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on vendre en Afrique depuis la Suisse avec Zuri ?', en: 'Can I sell in Africa from Switzerland with Zuri?' },
        a: {
          fr: 'Oui. Tu gères la boutique, la pub et les commandes depuis ton téléphone, et la livraison se fait sur place en paiement à la livraison ou en Mobile Money si un prestataire intégré couvre le pays. Il te faut un stock et un livreur de confiance sur place.',
          en: 'Yes. You run the store, ads and orders from your phone, and delivery happens locally with cash on delivery, or Mobile Money where an integrated provider covers the country. You need stock and a trusted delivery partner there.',
        },
      },
      {
        q: { fr: 'Zuri encaisse-t-il des paiements par carte en Suisse ?', en: 'Does Zuri take card payments in Switzerland?' },
        a: {
          fr: 'Non, aucun prestataire intégré à Zuri n’encaisse en Suisse. Pour un produit digital, tu peux passer par un lien Chariow, Maketou ou Selar ; pour les produits physiques, Zuri est pensé pour le COD et le Mobile Money en Afrique.',
          en: 'No, none of the providers integrated with Zuri collect payments in Switzerland. For digital products you can use a Chariow, Maketou or Selar link; for physical goods, Zuri is designed for cash on delivery and Mobile Money in Africa.',
        },
      },
      {
        q: { fr: 'Puis-je gérer mon business au pays en gardant mon emploi en Suisse ?', en: 'Can I run my business back home while keeping my job in Switzerland?' },
        a: {
          fr: 'Oui, c’est le cas de beaucoup de vendeurs. Tes closers confirment les commandes, ton livreur livre, et toi tu suis tout depuis ton téléphone : statuts, chiffre encaissé, retours. Renseigne-toi aussi sur tes obligations fiscales en Suisse pour ces revenus.',
          en: 'Yes, many sellers do just that. Your closers confirm orders, your rider delivers, and you follow everything from your phone: statuses, money collected, returns. Also check your Swiss tax obligations for this income.',
        },
      },
      {
        q: { fr: 'Le site de vente en ligne est-il gratuit ?', en: 'Is the online store free?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'SEM : statistique des étrangers et de l’asile 2023', url: 'https://www.bj.admin.ch/dam/sem/fr/data/publiservice/statistik/bestellung/auslaender-asylstatistik-2023.pdf.download.pdf/auslaender-asylstatistik-2023-f.pdf' },
      { label: 'OCDE : Perspectives des migrations internationales 2024, Suisse', url: 'https://www.oecd.org/fr/publications/perspectives-des-migrations-internationales-2024_4fa9de98-fr/full-report/switzerland_533854cb.html' },
      { label: 'swissinfo : en Suisse, 4 personnes sur 10 sont issues de la migration', url: 'https://www.swissinfo.ch/fre/affaires-etrangeres/en-suisse-4-personnes-sur-10-sont-issues-de-la-migration-qui-sont-elles/89552851' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'canada',
    iso: 'CA',
    name: { fr: 'Canada', en: 'Canada' },
    inName: 'au Canada',
    region: 'diaspora',
    primaryLang: 'fr',
    currency: { code: 'CAD', label: { fr: 'dollar canadien', en: 'Canadian dollar' } },
    cities: ['Montréal', 'Toronto', 'Ottawa', 'Québec'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne depuis le Canada vers l’Afrique : boutique COD | Zuri',
      en: 'Sell online from Canada to Africa: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Tu vis au Canada et tu veux vendre en ligne en Afrique ? Boutique gratuite, paiement à la livraison sur place et Mobile Money dans le pays visé.',
      en: 'Living in Canada and selling to Africa? Free online store, cash on delivery in the target country and Mobile Money where your provider supports it.',
    },
    h1: {
      fr: 'Vendre en Afrique depuis le Canada, sans être sur place',
      en: 'Sell in Africa from Canada, without being there',
    },
    intro: {
      fr: 'Montréal, Ottawa, Québec ou Toronto : le Canada accueille une grande diaspora africaine francophone, notamment camerounaise et ivoirienne. Zuri te donne la boutique, le formulaire paiement à la livraison et le suivi des commandes ; sur place, il te faut un stock, un livreur et quelqu’un de confiance.',
      en: 'Montreal, Ottawa, Quebec City or Toronto: Canada is home to a large French-speaking African diaspora, notably from Cameroon and Côte d’Ivoire. Zuri gives you the store, the cash on delivery order form and order tracking; on the ground, you need stock, a delivery partner and someone you trust.',
    },
    market: [
      {
        fr: 'Zuri n’est pas fait pour vendre aux clients canadiens qui paient par carte : aucun prestataire intégré à Zuri n’encaisse au Canada. Zuri sert à vendre dans un pays africain où tu as des relais, en paiement à la livraison ou en Mobile Money via les prestataires disponibles dans ce pays. Les prix de ta boutique sont dans la devise du pays de vente (XAF, XOF, CDF...), pas en dollars canadiens.',
        en: 'Zuri is not built for selling to Canadian customers paying by card: none of the payment providers integrated with Zuri collect in Canada. Zuri is for selling in an African country where you have people on the ground, with cash on delivery or Mobile Money through the providers available there. Your store prices are in the currency of the country you sell in (XAF, XOF, CDF and so on), not Canadian dollars.',
      },
      {
        fr: 'Selon le recensement de 2021 de Statistique Canada, le Cameroun et la Côte d’Ivoire font partie des principaux pays de naissance des immigrants récents de langue maternelle française, et Toronto, Montréal et Ottawa-Gatineau sont les trois villes où vivent le plus de personnes noires. Beaucoup de ces vendeurs ont leur stock à Douala, Yaoundé, Abidjan ou Kinshasa.',
        en: 'According to Statistics Canada’s 2021 census, Cameroon and Côte d’Ivoire are among the main birth countries of recent immigrants whose mother tongue is French, and Toronto, Montreal and Ottawa-Gatineau are the three cities with the largest Black populations. Many of these sellers keep their stock in Douala, Yaoundé, Abidjan or Kinshasa.',
      },
      {
        fr: 'Le vrai défi, c’est le décalage horaire : Montréal, Ottawa et Toronto ont cinq heures de retard sur Abidjan et Dakar en hiver, six sur Douala et Kinshasa (une heure de moins en été). Quand tu te lèves, la journée de tes closers est déjà bien entamée. L’attribution automatique leur envoie les commandes la nuit pour toi, et tu fais le bilan le soir ou tôt le matin.',
        en: 'The real challenge is the time gap: Montreal, Ottawa and Toronto are five hours behind Abidjan and Dakar in winter, six behind Douala and Kinshasa (one hour less in summer). When you wake up, your closers’ day is well under way. Automatic assignment sends them orders while you sleep, and you review results in the evening or early morning.',
      },
      {
        fr: 'Pour l’argent, laisse les recettes du COD et du Mobile Money au pays, sur ton compte prestataire ou un compte Mobile Money local, et n’envoie depuis le Canada que le budget du stock par un service de transfert d’argent. Pour expédier de la marchandise, compare fret aérien et groupage maritime auprès d’un transitaire, et vérifie les droits de douane du pays d’arrivée.',
        en: 'For money, keep cash on delivery and Mobile Money revenue in the country, in your provider account or a local Mobile Money account, and only send your stock budget from Canada through a money transfer service. To ship goods, compare air freight and sea consolidation with a freight forwarder, and check customs duties in the destination country.',
      },
    ],
    tips: [
      {
        fr: 'Choisis la devise du pays où tu livres (XAF, XOF, CDF...), pas le dollar canadien : tes clients paient au pays.',
        en: 'Use the currency of the country you deliver to (XAF, XOF, CDF and so on), not Canadian dollars: your customers pay locally.',
      },
      {
        fr: 'Ouvre ton compte chez un prestataire actif dans le pays de livraison (FeexPay, FedaPay, PayDunya ou PawaPay selon le pays) et vérifie avec lui les conditions pour un titulaire vivant à l’étranger.',
        en: 'Open an account with a provider active in the delivery country (FeexPay, FedaPay, PayDunya or PawaPay depending on the country) and check its requirements for an account holder living abroad.',
      },
      {
        fr: 'Avec cinq ou six heures de décalage, nomme un chef closer ou une personne de confiance sur place qui prend les décisions urgentes pendant que tu dors.',
        en: 'With a five or six hour gap, appoint a lead closer or trusted person on the ground who handles urgent decisions while you sleep.',
      },
      {
        fr: 'Programme tes pubs Facebook et TikTok sur les heures du pays visé, pas sur l’heure de Montréal ou de Toronto.',
        en: 'Schedule your Facebook and TikTok ads on the target country’s hours, not Montreal or Toronto time.',
      },
      {
        fr: 'Suis le chiffre encaissé et les colis retournés chaque jour : à distance, c’est ton seul moyen de vérifier que l’argent du COD remonte bien.',
        en: 'Check money collected and returned parcels every day: from abroad, it is your only way to make sure cash on delivery money actually comes back to you.',
      },
      {
        fr: 'Prépare tes stocks avant les pics côté Afrique : fêtes de fin d’année, rentrée, Ramadan et Tabaski selon le pays. Depuis le Canada, compte large pour les délais d’envoi.',
        en: 'Stock up before the peaks in Africa: year end holidays, back to school, Ramadan and Tabaski depending on the country. From Canada, allow plenty of time for shipping.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins nord-américains, souvent recherchés en Afrique francophone.', en: 'North American cosmetics and skincare, often sought after in French-speaking Africa.' },
      { fr: 'Vêtements et chaussures de marque en petite quantité.', en: 'Branded clothes and shoes in small quantities.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour les proches au pays pendant les fêtes et la rentrée.', en: 'Gifts for relatives back home for the holidays and back to school.' },
      { fr: 'Produits digitaux (formations, guides sur les études ou l’immigration) vendus à la diaspora et au pays.', en: 'Digital products such as courses or guides on studying and immigration, sold to the diaspora and back home.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on vendre en Afrique depuis le Canada avec Zuri ?', en: 'Can I sell in Africa from Canada with Zuri?' },
        a: {
          fr: 'Oui. Tu gères la boutique, la pub et les commandes depuis ton téléphone, et la livraison se fait sur place en paiement à la livraison ou en Mobile Money si un prestataire intégré couvre le pays. Il te faut un stock et un livreur de confiance sur place.',
          en: 'Yes. You run the store, ads and orders from your phone, and delivery happens locally with cash on delivery, or Mobile Money where an integrated provider covers the country. You need stock and a trusted delivery partner there.',
        },
      },
      {
        q: { fr: 'Comment gérer mes closers avec le décalage horaire ?', en: 'How do I manage closers across time zones?' },
        a: {
          fr: 'Active l’attribution automatique : chaque commande part tout de suite à un closer, même la nuit chez toi. Tu vois ensuite les statuts (confirmée, annulée, injoignable) et tu fais un point court avec eux en fin de journée côté Afrique, c’est-à-dire en début d’après-midi au Canada.',
          en: 'Turn on automatic assignment: each order goes straight to a closer, even during your night. You then see statuses (confirmed, cancelled, unreachable) and do a short check in at the end of their day, which is early afternoon in Canada.',
        },
      },
      {
        q: { fr: 'Zuri encaisse-t-il des paiements par carte au Canada ?', en: 'Does Zuri take card payments in Canada?' },
        a: {
          fr: 'Non, aucun prestataire intégré à Zuri n’encaisse au Canada. Pour un produit digital, tu peux passer par un lien Chariow, Maketou ou Selar ; pour les produits physiques, Zuri est pensé pour le COD et le Mobile Money en Afrique.',
          en: 'No, none of the providers integrated with Zuri collect payments in Canada. For digital products you can use a Chariow, Maketou or Selar link; for physical goods, Zuri is designed for cash on delivery and Mobile Money in Africa.',
        },
      },
      {
        q: { fr: 'Le site de vente en ligne est-il gratuit ?', en: 'Is the online store free?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'Statistique Canada : Le Quotidien, immigration et diversité ethnoculturelle (recensement 2021)', url: 'https://www150.statcan.gc.ca/n1/daily-quotidien/221026/dq221026a-fra.htm' },
      { label: 'Statistique Canada : les populations noires au Canada (2024)', url: 'https://www150.statcan.gc.ca/n1/daily-quotidien/241025/dq241025b-fra.htm' },
      { label: 'CBC : part record des immigrants selon le recensement', url: 'https://www.cbc.ca/1.6629861' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'etats-unis',
    iso: 'US',
    name: { fr: 'États-Unis', en: 'United States' },
    inName: 'aux États-Unis',
    region: 'diaspora',
    primaryLang: 'en',
    currency: { code: 'USD', label: { fr: 'dollar américain', en: 'US dollar' } },
    cities: ['Washington', 'New York', 'Houston', 'Atlanta'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne depuis les États-Unis vers l’Afrique : boutique COD | Zuri',
      en: 'Sell online from the US to Africa: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Tu vis aux États-Unis et tu veux vendre en ligne en Afrique ? Boutique gratuite, paiement à la livraison sur place et Mobile Money dans le pays visé.',
      en: 'Living in the US and selling to Africa? Free online store, cash on delivery in the target country and Mobile Money where your provider supports it.',
    },
    h1: {
      fr: 'Vendre en Afrique depuis les États-Unis, sans être sur place',
      en: 'Sell in Africa from the United States, without being there',
    },
    intro: {
      fr: 'De Washington à Houston en passant par New York et Atlanta, la diaspora nigériane, éthiopienne, ghanéenne ou kényane garde des liens forts avec le pays. Zuri te donne la boutique, le formulaire paiement à la livraison et le suivi des commandes ; sur place, il te faut un stock, un livreur et quelqu’un de confiance.',
      en: 'From Washington to Houston, through New York and Atlanta, the Nigerian, Ethiopian, Ghanaian and Kenyan diaspora keeps strong ties back home. Zuri gives you the store, the cash on delivery order form and order tracking; on the ground, you need stock, a delivery partner and someone you trust.',
    },
    market: [
      {
        fr: 'Zuri n’est pas fait pour vendre aux clients américains qui paient par carte : aucun prestataire intégré à Zuri n’encaisse aux États-Unis. Zuri sert à vendre dans un pays africain où tu as des relais, en paiement à la livraison ou en Mobile Money via les prestataires disponibles dans ce pays. Les prix de ta boutique sont dans la devise du pays de vente (NGN, GHS, KES, XOF...), pas en dollars.',
        en: 'Zuri is not built for selling to American customers paying by card: none of the payment providers integrated with Zuri collect in the United States. Zuri is for selling in an African country where you have people on the ground, with cash on delivery or Mobile Money through the providers available there. Your store prices are in the currency of the country you sell in (NGN, GHS, KES, XOF and so on), not dollars.',
      },
      {
        fr: 'D’après le Migration Policy Institute, le Nigeria, l’Éthiopie, le Ghana, le Kenya et la Somalie sont les principaux pays d’origine des immigrants d’Afrique subsaharienne aux États-Unis, et les régions de Washington, New York, Dallas, Minneapolis et Atlanta sont leurs premières destinations. Le comté de Harris, à Houston, compte aussi parmi les plus grandes concentrations.',
        en: 'According to the Migration Policy Institute, Nigeria, Ethiopia, Ghana, Kenya and Somalia are the main countries of origin of sub-Saharan African immigrants in the United States, and the Washington, New York, Dallas, Minneapolis and Atlanta areas are their top destinations. Harris County, in Houston, is also among the largest concentrations.',
      },
      {
        fr: 'Le décalage horaire est important : sur la côte Est, tu as cinq heures de retard sur Accra en hiver et six sur Lagos ; à Houston ou Dallas, une heure de plus ; quatre heures de moins en été pour l’écart avec Accra. Tes closers travaillent pendant ta nuit et ta matinée : l’attribution automatique leur envoie les commandes sans attendre, et tu suis tout le soir.',
        en: 'The time gap is large: on the East Coast, you are five hours behind Accra in winter and six behind Lagos; in Houston or Dallas, one more hour; in summer the gap with Accra drops to four hours. Your closers work during your night and morning: automatic assignment sends them orders right away, and you review everything in the evening.',
      },
      {
        fr: 'Pour l’argent, laisse les recettes du COD et du Mobile Money au pays, sur ton compte prestataire ou un compte Mobile Money local, et n’envoie depuis les États-Unis que le budget du stock par un service de transfert d’argent. Si tu expédies des produits, passe par un transitaire ou un service de groupage vers Lagos, Accra ou Nairobi, et vérifie les droits de douane avant de fixer tes prix.',
        en: 'For money, keep cash on delivery and Mobile Money revenue in the country, in your provider account or a local Mobile Money account, and only send your stock budget from the US through a money transfer service. If you ship products, use a freight forwarder or consolidation service to Lagos, Accra or Nairobi, and check customs duties before setting prices.',
      },
    ],
    tips: [
      {
        fr: 'Choisis la devise du pays où tu livres (NGN, GHS, KES, XOF...), pas le dollar : tes clients paient au pays.',
        en: 'Use the currency of the country you deliver to (NGN, GHS, KES, XOF and so on), not dollars: your customers pay locally.',
      },
      {
        fr: 'Ouvre ton compte chez un prestataire actif dans le pays de livraison (PawaPay couvre plusieurs pays anglophones selon les opérateurs) et vérifie avec lui les conditions pour un titulaire vivant à l’étranger.',
        en: 'Open an account with a provider active in the delivery country (PawaPay covers several English-speaking countries depending on operators) and check its requirements for an account holder living abroad.',
      },
      {
        fr: 'Avec cinq à sept heures de décalage, nomme un chef closer ou un associé sur place qui gère les urgences pendant ta nuit.',
        en: 'With a five to seven hour gap, appoint a lead closer or partner on the ground who handles emergencies during your night.',
      },
      {
        fr: 'Programme tes pubs Facebook et TikTok sur les heures du pays visé, pas sur l’heure de New York ou de Houston.',
        en: 'Schedule your Facebook and TikTok ads on the target country’s hours, not New York or Houston time.',
      },
      {
        fr: 'Suis le chiffre encaissé et les colis retournés chaque jour : à distance, c’est ton seul moyen de vérifier que l’argent du COD remonte bien.',
        en: 'Check money collected and returned parcels every day: from abroad, it is your only way to make sure cash on delivery money actually comes back to you.',
      },
      {
        fr: 'Prépare tes stocks avant les pics côté Afrique : fêtes de fin d’année, Pâques, rentrée, et le Nouvel An éthiopien en septembre si tu vends en Éthiopie.',
        en: 'Stock up before the peaks in Africa: year end holidays, Easter, back to school, and Ethiopian New Year in September if you sell in Ethiopia.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques, soins capillaires et compléments achetés aux États-Unis, très demandés au Nigeria et au Ghana.', en: 'Cosmetics, hair care and supplements bought in the US, in high demand in Nigeria and Ghana.' },
      { fr: 'Vêtements, sneakers et accessoires de marque en petite quantité.', en: 'Branded clothes, sneakers and accessories in small quantities.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour les proches au pays pendant les fêtes.', en: 'Gifts for relatives back home during the holidays.' },
      { fr: 'Produits digitaux (formations, guides) vendus à la diaspora et au pays.', en: 'Digital products such as courses and guides, sold to the diaspora and back home.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on vendre en Afrique depuis les États-Unis avec Zuri ?', en: 'Can I sell in Africa from the US with Zuri?' },
        a: {
          fr: 'Oui. Tu gères la boutique, la pub et les commandes depuis ton téléphone, et la livraison se fait sur place en paiement à la livraison ou en Mobile Money si un prestataire intégré couvre le pays. Il te faut un stock et un livreur de confiance sur place.',
          en: 'Yes. You run the store, ads and orders from your phone, and delivery happens locally with cash on delivery, or Mobile Money where an integrated provider covers the country. You need stock and a trusted delivery partner there.',
        },
      },
      {
        q: { fr: 'Comment gérer mes closers avec le décalage horaire ?', en: 'How do I manage closers across time zones?' },
        a: {
          fr: 'Active l’attribution automatique : chaque commande part tout de suite à un closer, même pendant ta nuit. Le matin, tu vois les statuts (confirmée, annulée, injoignable) et le chiffre encaissé, et tu fais un point court avec ton équipe.',
          en: 'Turn on automatic assignment: each order goes straight to a closer, even during your night. In the morning you see statuses (confirmed, cancelled, unreachable) and money collected, and you do a short check in with your team.',
        },
      },
      {
        q: { fr: 'Zuri encaisse-t-il des paiements par carte aux États-Unis ?', en: 'Does Zuri take card payments in the US?' },
        a: {
          fr: 'Non, aucun prestataire intégré à Zuri n’encaisse aux États-Unis. Pour un produit digital, tu peux passer par un lien Chariow, Maketou ou Selar ; pour les produits physiques, Zuri est pensé pour le COD et le Mobile Money en Afrique.',
          en: 'No, none of the providers integrated with Zuri collect payments in the US. For digital products you can use a Chariow, Maketou or Selar link; for physical goods, Zuri is designed for cash on delivery and Mobile Money in Africa.',
        },
      },
      {
        q: { fr: 'Le site de vente en ligne est-il gratuit ?', en: 'Is the online store free?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'Migration Policy Institute : Sub-Saharan African Immigrants in the United States', url: 'https://www.migrationpolicy.org/article/sub-saharan-african-immigrants-united-states' },
      { label: 'Migration Policy Institute : Sub-Saharan African Immigrants in the United States (2019)', url: 'https://www.migrationpolicy.org/article/sub-saharan-african-immigrants-united-states-2019' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'royaume-uni',
    iso: 'GB',
    name: { fr: 'Royaume-Uni', en: 'United Kingdom' },
    inName: 'au Royaume-Uni',
    region: 'diaspora',
    primaryLang: 'en',
    currency: { code: 'GBP', label: { fr: 'livre sterling', en: 'pound sterling' } },
    cities: ['Londres', 'Manchester', 'Birmingham', 'Leeds'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne depuis le Royaume-Uni vers l’Afrique : boutique COD | Zuri',
      en: 'Sell online from the UK to Africa: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Tu vis au Royaume-Uni et tu veux vendre en ligne en Afrique ? Boutique gratuite, paiement à la livraison sur place et Mobile Money dans le pays visé.',
      en: 'Living in the UK and selling to Africa? Free online store, cash on delivery in the target country and Mobile Money where your provider supports it.',
    },
    h1: {
      fr: 'Vendre en Afrique depuis le Royaume-Uni, sans être sur place',
      en: 'Sell in Africa from the United Kingdom, without being there',
    },
    intro: {
      fr: 'À Londres, Manchester ou Birmingham, la diaspora nigériane et ghanéenne est l’une des plus anciennes et des plus actives d’Europe. Zuri te donne la boutique, le formulaire paiement à la livraison et le suivi des commandes ; sur place, il te faut un stock, un livreur et quelqu’un de confiance.',
      en: 'In London, Manchester or Birmingham, the Nigerian and Ghanaian diaspora is one of the oldest and most active in Europe. Zuri gives you the store, the cash on delivery order form and order tracking; on the ground, you need stock, a delivery partner and someone you trust.',
    },
    market: [
      {
        fr: 'Zuri n’est pas fait pour vendre aux clients britanniques qui paient par carte : aucun prestataire intégré à Zuri n’encaisse au Royaume-Uni. Zuri sert à vendre dans un pays africain où tu as des relais, en paiement à la livraison ou en Mobile Money via les prestataires disponibles dans ce pays. Les prix de ta boutique sont dans la devise du pays de vente (NGN, GHS, KES...), pas en livres sterling.',
        en: 'Zuri is not built for selling to British customers paying by card: none of the payment providers integrated with Zuri collect in the UK. Zuri is for selling in an African country where you have people on the ground, with cash on delivery or Mobile Money through the providers available there. Your store prices are in the currency of the country you sell in (NGN, GHS, KES and so on), not pounds.',
      },
      {
        fr: 'Selon l’Office for National Statistics, environ 271 000 personnes nées au Nigeria vivaient en Angleterre et au pays de Galles lors du recensement de 2021, contre environ 191 000 en 2011. La communauté ghanéenne est elle aussi bien implantée, surtout à Londres. Le schéma courant : boutique, pub et closers gérés depuis le Royaume-Uni, stock à Lagos, Abuja, Accra ou Kumasi, livreur sur place.',
        en: 'According to the Office for National Statistics, about 271,000 Nigeria-born people lived in England and Wales at the 2021 census, up from about 191,000 in 2011. The Ghanaian community is also well established, especially in London. The common setup: store, ads and closers run from the UK, stock in Lagos, Abuja, Accra or Kumasi, a local rider.',
      },
      {
        fr: 'Le décalage horaire joue pour toi : en hiver, Londres est à la même heure qu’Accra, Abidjan ou Dakar, et une heure derrière Lagos ; en été, une heure d’écart avec Accra et aucune avec Lagos. Tu peux suivre tes closers en direct le soir après le travail, et l’attribution automatique leur envoie les commandes pendant ta journée.',
        en: 'Time zones work in your favour: in winter, London shares the same time as Accra, Abidjan or Dakar, and is one hour behind Lagos; in summer, one hour from Accra and none from Lagos. You can follow your closers live in the evening after work, and automatic assignment sends them orders during your day.',
      },
      {
        fr: 'Pour l’argent, laisse les recettes du COD et du Mobile Money au pays, sur ton compte prestataire ou un compte Mobile Money local, et n’envoie depuis le Royaume-Uni que le budget du stock par un service de transfert d’argent. Pour expédier des produits, passe par un transitaire ou un groupage vers Lagos ou Accra, et vérifie les droits de douane avant de fixer tes prix.',
        en: 'For money, keep cash on delivery and Mobile Money revenue in the country, in your provider account or a local Mobile Money account, and only send your stock budget from the UK through a money transfer service. To ship products, use a freight forwarder or consolidation service to Lagos or Accra, and check customs duties before setting prices.',
      },
    ],
    tips: [
      {
        fr: 'Choisis la devise du pays où tu livres (NGN, GHS, KES...), pas la livre sterling : tes clients paient au pays.',
        en: 'Use the currency of the country you deliver to (NGN, GHS, KES and so on), not pounds: your customers pay locally.',
      },
      {
        fr: 'Ouvre ton compte chez un prestataire actif dans le pays de livraison (PawaPay couvre plusieurs pays anglophones selon les opérateurs) et vérifie avec lui les conditions pour un titulaire vivant à l’étranger.',
        en: 'Open an account with a provider active in the delivery country (PawaPay covers several English-speaking countries depending on operators) and check its requirements for an account holder living abroad.',
      },
      {
        fr: 'Recrute tes closers sur place, qui parlent pidgin, yoruba, igbo, twi ou la langue du terrain : une commande se confirme mieux dans la langue du client.',
        en: 'Hire closers locally who speak Pidgin, Yoruba, Igbo, Twi or the local language: an order gets confirmed more easily in the customer’s language.',
      },
      {
        fr: 'Suis le chiffre encaissé et les colis retournés chaque jour : à distance, c’est ton seul moyen de vérifier que l’argent du COD remonte bien.',
        en: 'Check money collected and returned parcels every day: from abroad, it is your only way to make sure cash on delivery money actually comes back to you.',
      },
      {
        fr: 'Prépare tes stocks avant les pics côté Afrique : fêtes de fin d’année et « detty December » au Ghana, Pâques, rentrée, Ramadan et Sallah au nord du Nigeria.',
        en: 'Stock up before the peaks in Africa: year end holidays and Detty December in Ghana, Easter, back to school, Ramadan and Sallah in northern Nigeria.',
      },
      {
        fr: 'Pour la diaspora qui achète pour un proche, ajoute un champ « nom et téléphone du destinataire » dans ton formulaire de commande personnalisable.',
        en: 'For diaspora buyers ordering for a relative, add a recipient name and phone field to your customizable order form.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins capillaires achetés au Royaume-Uni, souvent demandés au Nigeria et au Ghana.', en: 'Cosmetics and hair care bought in the UK, often in demand in Nigeria and Ghana.' },
      { fr: 'Vêtements, chaussures et sacs de marque en petite quantité.', en: 'Branded clothes, shoes and bags in small quantities.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour les proches au pays pendant les fêtes.', en: 'Gifts for relatives back home during the holidays.' },
      { fr: 'Produits digitaux (formations, guides) vendus à la diaspora et au pays.', en: 'Digital products such as courses and guides, sold to the diaspora and back home.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on vendre en Afrique depuis le Royaume-Uni avec Zuri ?', en: 'Can I sell in Africa from the UK with Zuri?' },
        a: {
          fr: 'Oui. Tu gères la boutique, la pub et les commandes depuis ton téléphone, et la livraison se fait sur place en paiement à la livraison ou en Mobile Money si un prestataire intégré couvre le pays. Il te faut un stock et un livreur de confiance sur place.',
          en: 'Yes. You run the store, ads and orders from your phone, and delivery happens locally with cash on delivery, or Mobile Money where an integrated provider covers the country. You need stock and a trusted delivery partner there.',
        },
      },
      {
        q: { fr: 'Zuri encaisse-t-il des paiements par carte au Royaume-Uni ?', en: 'Does Zuri take card payments in the UK?' },
        a: {
          fr: 'Non, aucun prestataire intégré à Zuri n’encaisse au Royaume-Uni. Pour un produit digital, tu peux passer par un lien Chariow, Maketou ou Selar ; pour les produits physiques, Zuri est pensé pour le COD et le Mobile Money en Afrique.',
          en: 'No, none of the providers integrated with Zuri collect payments in the UK. For digital products you can use a Chariow, Maketou or Selar link; for physical goods, Zuri is designed for cash on delivery and Mobile Money in Africa.',
        },
      },
      {
        q: { fr: 'Comment faire du dropshipping au Nigeria ou au Ghana depuis Londres ?', en: 'How do I dropship to Nigeria or Ghana from London?' },
        a: {
          fr: 'Fais du dropshipping local : un fournisseur ou un stock dans le pays visé, une livraison rapide et le paiement à la livraison. Toi, tu t’occupes de la boutique, de la pub et du suivi des closers depuis Londres.',
          en: 'Do local dropshipping: a supplier or stock in the target country, fast delivery and cash on delivery. You handle the store, the ads and your closers from London.',
        },
      },
      {
        q: { fr: 'Le site de vente en ligne est-il gratuit ?', en: 'Is the online store free?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'ONS : 2021 Census statistics, Nigerians in the UK', url: 'https://cy.ons.gov.uk/aboutus/transparencyandgovernance/freedomofinformationfoi/2021censusstatisticsnigeriansintheuk' },
      { label: 'ONS : Nigerians living in the UK by cities', url: 'https://www.ons.gov.uk/aboutus/transparencyandgovernance/freedomofinformationfoi/populationofnigerianslivinginukbycities' },
      { label: 'ONS : International migration, England and Wales, Census 2021', url: 'https://www.ons.gov.uk/peoplepopulationandcommunity/populationandmigration/internationalmigration/bulletins/internationalmigrationenglandandwales/census2021' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'italie',
    iso: 'IT',
    name: { fr: 'Italie', en: 'Italy' },
    inName: 'en Italie',
    region: 'diaspora',
    primaryLang: 'fr',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Milan', 'Brescia', 'Rome', 'Turin'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne depuis l’Italie vers l’Afrique : boutique COD | Zuri',
      en: 'Sell online from Italy to Africa: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Tu vis en Italie et tu veux vendre en ligne en Afrique ? Boutique gratuite, paiement à la livraison sur place et Mobile Money dans le pays visé.',
      en: 'Living in Italy and selling to Africa? Free online store, cash on delivery in the target country and Mobile Money where your provider supports it.',
    },
    h1: {
      fr: 'Vendre en Afrique depuis l’Italie, sans être sur place',
      en: 'Sell in Africa from Italy, without being there',
    },
    intro: {
      fr: 'À Milan, Brescia ou Rome, beaucoup de Sénégalais, de Nigérians, d’Ivoiriens ou de Ghanéens envoient déjà de l’argent et des marchandises au pays. Zuri te donne la boutique, le formulaire paiement à la livraison et le suivi des commandes ; sur place, il te faut un stock, un livreur et quelqu’un de confiance.',
      en: 'In Milan, Brescia or Rome, many Senegalese, Nigerian, Ivorian and Ghanaian people already send money and goods back home. Zuri gives you the store, the cash on delivery order form and order tracking; on the ground, you need stock, a delivery partner and someone you trust.',
    },
    market: [
      {
        fr: 'Zuri n’est pas fait pour vendre aux clients italiens qui paient par carte : aucun prestataire intégré à Zuri n’encaisse en Italie. Zuri sert à vendre dans un pays africain où tu as des relais, en paiement à la livraison ou en Mobile Money via les prestataires disponibles dans ce pays. Les prix de ta boutique sont dans la devise du pays de vente (XOF, NGN, GHS...), pas en euros.',
        en: 'Zuri is not built for selling to Italian customers paying by card: none of the payment providers integrated with Zuri collect in Italy. Zuri is for selling in an African country where you have people on the ground, with cash on delivery or Mobile Money through the providers available there. Your store prices are in the currency of the country you sell in (XOF, NGN, GHS and so on), not euros.',
      },
      {
        fr: 'La Lombardie concentre une grande partie de la diaspora africaine en Italie : la communauté sénégalaise est l’une des principales nationalités étrangères de la province de Brescia, et la région compte aussi une importante communauté nigériane. Le schéma courant : boutique, pub et closers gérés depuis l’Italie, stock à Dakar, Touba, Abidjan ou Lagos, livreur sur place qui encaisse.',
        en: 'Lombardy is home to a large share of the African diaspora in Italy: the Senegalese community is one of the main foreign nationalities in the province of Brescia, and the region also has a large Nigerian community. The common setup: store, ads and closers run from Italy, stock in Dakar, Touba, Abidjan or Lagos, a local rider who collects payment.',
      },
      {
        fr: 'Le décalage horaire est faible : en hiver, l’Italie a une heure d’avance sur Dakar et Abidjan et la même heure que Lagos ou Douala (une heure de plus en été). Tu peux faire un point avec tes closers chaque soir, et l’attribution automatique leur envoie les commandes même quand tu es au travail.',
        en: 'The time gap is small: in winter, Italy is one hour ahead of Dakar and Abidjan and shares the same time as Lagos or Douala (one more hour in summer). You can check in with your closers every evening, and automatic assignment sends them orders even while you are at work.',
      },
      {
        fr: 'Pour l’argent, laisse les recettes du COD et du Mobile Money au pays, sur ton compte prestataire ou un compte Mobile Money local, et n’envoie depuis l’Italie que le budget du stock par un service de transfert d’argent. Si tu expédies de la marchandise, passe par un transitaire ou un groupage maritime, et vérifie les droits de douane du pays d’arrivée avant de fixer tes prix.',
        en: 'For money, keep cash on delivery and Mobile Money revenue in the country, in your provider account or a local Mobile Money account, and only send your stock budget from Italy through a money transfer service. If you ship goods, use a freight forwarder or sea consolidation, and check customs duties in the destination country before setting prices.',
      },
    ],
    tips: [
      {
        fr: 'Choisis la devise du pays où tu livres (XOF, NGN, GHS...), pas l’euro : tes clients paient au pays.',
        en: 'Use the currency of the country you deliver to (XOF, NGN, GHS and so on), not euros: your customers pay locally.',
      },
      {
        fr: 'Ouvre ton compte chez un prestataire actif dans le pays de livraison (FeexPay, FedaPay, PayDunya ou PawaPay selon le pays) et vérifie avec lui les conditions pour un titulaire vivant à l’étranger.',
        en: 'Open an account with a provider active in the delivery country (FeexPay, FedaPay, PayDunya or PawaPay depending on the country) and check its requirements for an account holder living abroad.',
      },
      {
        fr: 'Recrute tes closers sur place, qui parlent wolof, français ou la langue du terrain : une commande se confirme mieux dans la langue du client.',
        en: 'Hire closers locally who speak Wolof, French or the local language: an order gets confirmed more easily in the customer’s language.',
      },
      {
        fr: 'Suis le chiffre encaissé et les colis retournés chaque jour : à distance, c’est ton seul moyen de vérifier que l’argent du COD remonte bien.',
        en: 'Check money collected and returned parcels every day: from abroad, it is your only way to make sure cash on delivery money actually comes back to you.',
      },
      {
        fr: 'Prépare tes stocks avant les gros pics côté Afrique : Tabaski, Korité, Magal de Touba au Sénégal, fêtes de fin d’année et rentrée.',
        en: 'Stock up before the big peaks in Africa: Tabaski, Korité, the Grand Magal of Touba in Senegal, year end holidays and back to school.',
      },
      {
        fr: 'Pour la diaspora qui achète pour un proche, ajoute un champ « nom et téléphone du destinataire » dans ton formulaire de commande personnalisable.',
        en: 'For diaspora buyers ordering for a relative, add a recipient name and phone field to your customizable order form.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements, chaussures et maroquinerie achetés en Italie, en petite quantité.', en: 'Clothes, shoes and leather goods sourced in Italy, in small quantities.' },
      { fr: 'Cosmétiques et parfums, souvent demandés pour les fêtes.', en: 'Cosmetics and fragrances, often in demand for the holidays.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour les proches au pays pendant la Tabaski et la Korité.', en: 'Gifts for relatives back home for Tabaski and Korité.' },
      { fr: 'Produits digitaux (formations, guides) vendus à la diaspora et au pays.', en: 'Digital products such as courses and guides, sold to the diaspora and back home.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on vendre en Afrique depuis l’Italie avec Zuri ?', en: 'Can I sell in Africa from Italy with Zuri?' },
        a: {
          fr: 'Oui. Tu gères la boutique, la pub et les commandes depuis ton téléphone, et la livraison se fait sur place en paiement à la livraison ou en Mobile Money si un prestataire intégré couvre le pays. Il te faut un stock et un livreur de confiance sur place.',
          en: 'Yes. You run the store, ads and orders from your phone, and delivery happens locally with cash on delivery, or Mobile Money where an integrated provider covers the country. You need stock and a trusted delivery partner there.',
        },
      },
      {
        q: { fr: 'Zuri encaisse-t-il des paiements par carte en Italie ?', en: 'Does Zuri take card payments in Italy?' },
        a: {
          fr: 'Non, aucun prestataire intégré à Zuri n’encaisse en Italie. Pour un produit digital, tu peux passer par un lien Chariow, Maketou ou Selar ; pour les produits physiques, Zuri est pensé pour le COD et le Mobile Money en Afrique.',
          en: 'No, none of the providers integrated with Zuri collect payments in Italy. For digital products you can use a Chariow, Maketou or Selar link; for physical goods, Zuri is designed for cash on delivery and Mobile Money in Africa.',
        },
      },
      {
        q: { fr: 'Ma boutique peut-elle être en français alors que je vis en Italie ?', en: 'Can my store be in French while I live in Italy?' },
        a: {
          fr: 'Oui. La langue de ta boutique est celle de tes clients, pas celle de ton pays de résidence. Pour le Sénégal ou la Côte d’Ivoire, mets-la en français ; pour le Nigeria ou le Ghana, en anglais.',
          en: 'Yes. Your store language is your customers’ language, not your country of residence. For Senegal or Côte d’Ivoire, use French; for Nigeria or Ghana, English.',
        },
      },
      {
        q: { fr: 'Le site de vente en ligne est-il gratuit ?', en: 'Is the online store free?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'CIRMiB (Université catholique du Sacré-Cœur) : population étrangère de la province de Brescia, données ISTAT', url: 'https://centridiricerca.unicatt.it/cirmib-conf_slide_corradi.pdf' },
      { label: 'Tuttitalia (données ISTAT) : Nigérians en Lombardie', url: 'https://www.tuttitalia.it/lombardia/statistiche/cittadini-stranieri/nigeria/' },
      { label: 'Tuttitalia (données ISTAT) : étrangers résidents dans la province de Brescia, 2025', url: 'https://www.tuttitalia.it/lombardia/provincia-di-brescia/statistiche/cittadini-stranieri-2025/' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
  {
    slug: 'espagne',
    iso: 'ES',
    name: { fr: 'Espagne', en: 'Spain' },
    inName: 'en Espagne',
    region: 'diaspora',
    primaryLang: 'fr',
    currency: { code: 'EUR', label: { fr: 'euro', en: 'euro' } },
    cities: ['Barcelone', 'Madrid', 'Valence', 'Almería'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne depuis l’Espagne vers l’Afrique : boutique COD | Zuri',
      en: 'Sell online from Spain to Africa: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Tu vis en Espagne et tu veux vendre en ligne en Afrique ? Boutique gratuite, paiement à la livraison sur place et Mobile Money dans le pays visé.',
      en: 'Living in Spain and selling to Africa? Free online store, cash on delivery in the target country and Mobile Money where your provider supports it.',
    },
    h1: {
      fr: 'Vendre en Afrique depuis l’Espagne, sans être sur place',
      en: 'Sell in Africa from Spain, without being there',
    },
    intro: {
      fr: 'De Barcelone à Madrid, la diaspora sénégalaise et ouest-africaine garde un lien fort avec le pays. Zuri te donne la boutique, le formulaire paiement à la livraison et le suivi des commandes ; sur place, il te faut un stock, un livreur et quelqu’un de confiance.',
      en: 'From Barcelona to Madrid, the Senegalese and West African diaspora keeps strong ties back home. Zuri gives you the store, the cash on delivery order form and order tracking; on the ground, you need stock, a delivery partner and someone you trust.',
    },
    market: [
      {
        fr: 'Zuri n’est pas fait pour vendre aux clients espagnols qui paient par carte : aucun prestataire intégré à Zuri n’encaisse en Espagne. Zuri sert à vendre dans un pays africain où tu as des relais, en paiement à la livraison ou en Mobile Money via les prestataires disponibles dans ce pays. Les prix de ta boutique sont dans la devise du pays de vente (XOF, GMD, GNF...), pas en euros.',
        en: 'Zuri is not built for selling to Spanish customers paying by card: none of the payment providers integrated with Zuri collect in Spain. Zuri is for selling in an African country where you have people on the ground, with cash on delivery or Mobile Money through the providers available there. Your store prices are in the currency of the country you sell in (XOF, GMD, GNF and so on), not euros.',
      },
      {
        fr: 'La communauté sénégalaise est l’une des plus anciennes communautés d’Afrique subsaharienne en Espagne, très présente en Catalogne, et elle côtoie des personnes venues d’autres pays d’Afrique de l’Ouest. Le schéma courant : boutique, pub et closers gérés depuis l’Espagne, stock à Dakar, Thiès, Bamako ou Conakry, livreur sur place qui encaisse.',
        en: 'The Senegalese community is one of the oldest sub-Saharan African communities in Spain, very present in Catalonia, alongside people from other West African countries. The common setup: store, ads and closers run from Spain, stock in Dakar, Thiès, Bamako or Conakry, a local rider who collects payment.',
      },
      {
        fr: 'Le décalage horaire reste léger : en hiver, l’Espagne a une heure d’avance sur Dakar, Bamako et Abidjan (deux heures en été). Le soir en Espagne, il fait encore jour au Sénégal : c’est le bon moment pour faire le point avec tes closers, et l’attribution automatique leur envoie les commandes le reste du temps.',
        en: 'The time gap is small: in winter, Spain is one hour ahead of Dakar, Bamako and Abidjan (two hours in summer). In the Spanish evening it is still daytime in Senegal: a good moment to check in with your closers, and automatic assignment sends them orders the rest of the time.',
      },
      {
        fr: 'Pour l’argent, laisse les recettes du COD et du Mobile Money au pays, sur ton compte prestataire ou un compte Mobile Money local, et n’envoie depuis l’Espagne que le budget du stock par un service de transfert d’argent. Si tu expédies de la marchandise, passe par un transitaire ou un groupage maritime ou routier, et vérifie les droits de douane du pays d’arrivée avant de fixer tes prix.',
        en: 'For money, keep cash on delivery and Mobile Money revenue in the country, in your provider account or a local Mobile Money account, and only send your stock budget from Spain through a money transfer service. If you ship goods, use a freight forwarder or sea or road consolidation, and check customs duties in the destination country before setting prices.',
      },
    ],
    tips: [
      {
        fr: 'Choisis la devise du pays où tu livres (XOF, GMD, GNF...), pas l’euro : tes clients paient au pays.',
        en: 'Use the currency of the country you deliver to (XOF, GMD, GNF and so on), not euros: your customers pay locally.',
      },
      {
        fr: 'Ouvre ton compte chez un prestataire actif dans le pays de livraison (FeexPay, FedaPay, PayDunya ou PawaPay selon le pays) et vérifie avec lui les conditions pour un titulaire vivant à l’étranger.',
        en: 'Open an account with a provider active in the delivery country (FeexPay, FedaPay, PayDunya or PawaPay depending on the country) and check its requirements for an account holder living abroad.',
      },
      {
        fr: 'Recrute tes closers sur place, qui parlent wolof, bambara, peul ou la langue du terrain : une commande se confirme mieux dans la langue du client.',
        en: 'Hire closers locally who speak Wolof, Bambara, Fula or the local language: an order gets confirmed more easily in the customer’s language.',
      },
      {
        fr: 'Suis le chiffre encaissé et les colis retournés chaque jour : à distance, c’est ton seul moyen de vérifier que l’argent du COD remonte bien.',
        en: 'Check money collected and returned parcels every day: from abroad, it is your only way to make sure cash on delivery money actually comes back to you.',
      },
      {
        fr: 'Prépare tes stocks avant les gros pics côté Afrique : Tabaski, Korité, Magal de Touba, fêtes de fin d’année et rentrée scolaire.',
        en: 'Stock up before the big peaks in Africa: Tabaski, Korité, the Grand Magal of Touba, year end holidays and back to school.',
      },
      {
        fr: 'Active les notifications avec le son d’encaissement pour savoir en temps réel quand une commande tombe ou est payée.',
        en: 'Turn on notifications with the cash register sound so you know in real time when an order lands or gets paid.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements, chaussures et sacs achetés en Espagne, en petite quantité.', en: 'Clothes, shoes and bags sourced in Spain, in small quantities.' },
      { fr: 'Cosmétiques et parfums, souvent demandés pour la Tabaski et la Korité.', en: 'Cosmetics and fragrances, often in demand for Tabaski and Korité.' },
      { fr: 'Accessoires de téléphone et petits appareils électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour les proches au pays pendant les fêtes.', en: 'Gifts for relatives back home during the holidays.' },
      { fr: 'Produits digitaux (formations, guides) vendus à la diaspora et au pays.', en: 'Digital products such as courses and guides, sold to the diaspora and back home.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on vendre en Afrique depuis l’Espagne avec Zuri ?', en: 'Can I sell in Africa from Spain with Zuri?' },
        a: {
          fr: 'Oui. Tu gères la boutique, la pub et les commandes depuis ton téléphone, et la livraison se fait sur place en paiement à la livraison ou en Mobile Money si un prestataire intégré couvre le pays. Il te faut un stock et un livreur de confiance sur place.',
          en: 'Yes. You run the store, ads and orders from your phone, and delivery happens locally with cash on delivery, or Mobile Money where an integrated provider covers the country. You need stock and a trusted delivery partner there.',
        },
      },
      {
        q: { fr: 'Zuri encaisse-t-il des paiements par carte en Espagne ?', en: 'Does Zuri take card payments in Spain?' },
        a: {
          fr: 'Non, aucun prestataire intégré à Zuri n’encaisse en Espagne. Pour un produit digital, tu peux passer par un lien Chariow, Maketou ou Selar ; pour les produits physiques, Zuri est pensé pour le COD et le Mobile Money en Afrique.',
          en: 'No, none of the providers integrated with Zuri collect payments in Spain. For digital products you can use a Chariow, Maketou or Selar link; for physical goods, Zuri is designed for cash on delivery and Mobile Money in Africa.',
        },
      },
      {
        q: { fr: 'Comment faire du dropshipping au Sénégal depuis l’Espagne ?', en: 'How do I dropship to Senegal from Spain?' },
        a: {
          fr: 'Fais du dropshipping local : un fournisseur ou un stock à Dakar ou dans le pays visé, une livraison rapide et le paiement à la livraison. Toi, tu t’occupes de la boutique, de la pub et du suivi des closers depuis l’Espagne.',
          en: 'Do local dropshipping: a supplier or stock in Dakar or the target country, fast delivery and cash on delivery. You handle the store, the ads and your closers from Spain.',
        },
      },
      {
        q: { fr: 'Le site de vente en ligne est-il gratuit ?', en: 'Is the online store free?' },
        a: {
          fr: 'Zuri est gratuit pendant le lancement, avec un sous-domaine offert et 0 % de commission sur tes ventes.',
          en: 'Zuri is free during launch, with a free subdomain and 0% commission on your sales.',
        },
      },
    ],
    sources: [
      { label: 'Idescat : population étrangère en Catalogne par nationalité', url: 'https://www.idescat.cat/poblacioestrangera/?b=1&lang=en&nac=d239' },
      { label: 'Ajuntament de Barcelona : origine et nationalité de la population', url: 'https://dades.ajuntament.barcelona.cat/informe-padro-poblacio/en/seccio_4.html' },
      { label: 'Equal Times : les migrants sénégalais en Espagne', url: 'https://www.equaltimes.org/senegalese-migrants-in-spain-fight-for-survival?lang=fr' },
      { label: 'pawaPay : opérateurs par pays', url: 'https://docs.pawapay.io/v2/docs/providers' },
    ],
  },
]
