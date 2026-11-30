/**
 * Pages pays « vague 3 », Amérique du Sud : Brésil, Argentine, Uruguay, Paraguay, Bolivie, Chili.
 * Marchés où la carte, Pix, les virements ou les portefeuilles dominent souvent le paiement en ligne (voir `codRare`).
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée,
 * faits vérifiés (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri) ; paiement en ligne pas encore proposé dans ces pays.
 * Le paiement à la livraison n’est possible que si le vendeur livre lui-même ou passe par un livreur ou un transporteur
 * qui encaisse et lui reverse l’argent ; les pages disent franchement quand il est rare.
 * Langue : primaryLang reste 'en' (le site existe en français et en anglais), mais les clients achètent en portugais
 * (Brésil) ou en espagnol : les textes rappellent d’écrire fiches produit, bouton et libellés du formulaire dans leur langue.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

const PCMI_PY = { label: 'PCMI : commerce en ligne au Paraguay, moyens de paiement et canaux d’achat (mars 2025)', url: 'https://paymentscmi.com/insights/comercio-electronico-paraguay-datos-proyecciones/' }

export const COUNTRIES_W3_AMERIQUE_SUD: CountryPage[] = [
  {
    slug: 'bresil',
    iso: 'BR',
    name: { fr: 'Brésil', en: 'Brazil' },
    inName: 'au Brésil',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'BRL', label: { fr: 'real brésilien', en: 'Brazilian real' } },
    cities: ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Brasilia', 'Salvador', 'Curitiba'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne au Brésil : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Brazil: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Brésil : boutique gratuite en reais, commande en 30 secondes, confirmation sur WhatsApp, zones de livraison à São Paulo et Rio.',
      en: 'Sell online in Brazil: free store in reais, 30 second checkout, WhatsApp confirmation and delivery zones in São Paulo and Rio de Janeiro.',
    },
    h1: {
      fr: 'Vendre en ligne au Brésil, de São Paulo à Rio',
      en: 'Sell online in Brazil, from São Paulo to Rio',
    },
    intro: {
      fr: 'Au Brésil, on paie surtout en ligne par Pix ou par carte, souvent en plusieurs fois, et le paiement à la livraison reste peu courant. Zuri y a du sens si tu vends sur Instagram, TikTok ou WhatsApp, si tu livres toi-même dans ta ville ou si tu confirmes chaque commande par message. Tes prix s’affichent en reais, ta page est écrite en portugais, et ton équipe confirme les commandes avant l’envoi.',
      en: 'In Brazil, people mostly pay online with Pix or by card, often in instalments, and cash on delivery is uncommon. Zuri makes sense if you sell on Instagram, TikTok or WhatsApp, if you deliver yourself in your city or if you confirm each order by message. Your prices show in reais, your page is written in Portuguese, and your team confirms orders before shipping.',
    },
    market: [
      {
        fr: 'Pix, le paiement instantané lancé par la Banque centrale, a pris une place énorme dans les achats en ligne. Selon une étude de la camara-e.net reprise en juillet 2025, Pix est accepté dans 100 % des paniers de grandes boutiques suivies, contre 32 % en 2021, tandis que le boleto n’y est plus proposé que dans 32,2 % des cas, contre plus de 80 % en 2021. Sur les boutiques Nuvemshop, Pix représente près de la moitié des transactions payées entre juin et août 2026, devant la carte de crédit, qui garde l’avantage sur les gros paniers grâce au paiement en plusieurs fois (parcelado).',
        en: 'Pix, the instant payment system launched by the Central Bank, has taken a huge place in online shopping. According to a camara-e.net study reported in July 2025, Pix is accepted at 100% of the large online stores it monitors, against 32% in 2021, while boleto is now offered at only 32.2% of them, down from over 80% in 2021. On Nuvemshop stores, Pix made up nearly half of paid transactions between June and August 2026, ahead of credit cards, which still win on bigger baskets thanks to instalment payments (parcelado).',
      },
      {
        fr: 'Le paiement à la livraison n’apparaît pas parmi les grands moyens de paiement mesurés par ces études : il reste marginal. Les Correios proposent bien un service additionnel « Pagamento na Entrega », mais le colis est alors retiré en agence (pas livré à domicile), sur présentation d’une pièce d’identité et du CPF, et l’argent est reversé à l’expéditeur ensuite. Quelques sociétés logistiques privées proposent aussi l’encaissement à la porte dans certaines villes : vérifie les conditions avant de t’engager.',
        en: 'Cash on delivery does not show up among the main payment methods measured in these studies: it remains marginal. Correios do offer an add-on service called “Pagamento na Entrega”, but the parcel is then picked up at a post office (not delivered to the door), with an ID and CPF, and the money is paid back to the sender afterwards. A few private logistics companies also offer cash collection at the door in some cities: check their terms before you commit.',
      },
      {
        fr: 'Pour livrer, les Correios (PAC, SEDEX) couvrent tout le pays, et des transporteurs privés comme Jadlog, Loggi ou Total Express servent surtout les grandes villes. Une adresse brésilienne complète comprend le CEP (code postal), la rue, le numéro, le complément (appartement, bloc), le bairro et la ville. Les distances sont immenses : un colis de São Paulo vers le Nord ou le Nordeste met plus de temps qu’une livraison dans l’État de São Paulo.',
        en: 'For delivery, Correios (PAC, SEDEX) cover the whole country, and private carriers such as Jadlog, Loggi or Total Express mostly serve big cities. A complete Brazilian address includes the CEP (postal code), street, number, complement (flat, block), bairro and city. Distances are huge: a parcel from São Paulo to the North or Northeast takes longer than a delivery within São Paulo state.',
      },
      {
        fr: 'Mercado Livre, Shopee, Amazon et Magalu occupent une grande place dans les habitudes d’achat, et WhatsApp est au centre de la relation client : beaucoup de petites marques vendent sur Instagram ou TikTok et concluent la vente par message. Les temps forts : le Dia do Consumidor le 15 mars, le Dia das Mães (deuxième dimanche de mai), le Dia dos Namorados le 12 juin, le Black Friday et Noël.',
        en: 'Mercado Livre, Shopee, Amazon and Magalu play a big part in shopping habits, and WhatsApp is at the heart of customer contact: many small brands sell on Instagram or TikTok and close the sale by message. Peak moments: Dia do Consumidor on 15 March, Dia das Mães (second Sunday of May), Dia dos Namorados on 12 June, Black Friday and Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Écris toute ta boutique en portugais du Brésil : fiche produit, bouton (« Comprar agora ») et libellés du formulaire (Nome, WhatsApp, CEP, Rua e número, Complemento, Bairro, Cidade). L’interface de Zuri est en français ou en anglais, mais tes clients lisent ta page dans leur langue.',
        en: 'Write your whole store in Brazilian Portuguese: product page, button (“Comprar agora”) and form labels (Nome, WhatsApp, CEP, Rua e número, Complemento, Bairro, Cidade). Zuri’s dashboard is in French or English, but your customers read your page in their language.',
      },
      {
        fr: 'Sois honnête sur le paiement : tes prix s’affichent en reais, et le paiement en ligne n’est pas encore proposé par Zuri au Brésil. Zuri ne prend donc ni Pix ni carte pour toi. Si tu demandes un Pix à ton client, c’est sur ton propre compte, en dehors de Zuri : dis-le clairement dans ta confirmation.',
        en: 'Be honest about payment: your prices show in reais, and online payment is not offered by Zuri in Brazil yet. So Zuri does not take Pix or cards for you. If you ask your customer for a Pix transfer, it goes to your own account, outside Zuri: say so clearly in your confirmation.',
      },
      {
        fr: 'Zuri marche le mieux si tu livres toi-même ou avec un livreur de confiance dans ta ville : crée des zones par quartier ou par commune voisine, avec un prix et un délai par zone, et la livraison offerte au-dessus d’un montant. Le paiement à la réception n’est possible que là où toi ou ton livreur encaissez vraiment.',
        en: 'Zuri works best if you deliver yourself or with a trusted courier in your city: create zones by neighbourhood or nearby town, with a price and delay per zone, and free delivery above a set amount. Payment on receipt is only possible where you or your courier actually collect.',
      },
      {
        fr: 'Mets tes closers dans Zuri : ils reçoivent chaque commande, écrivent au client sur WhatsApp, vérifient le CEP et le complément, et passent la commande en confirmée ou injoignable. Au Brésil, un message rapide et poli rassure beaucoup.',
        en: 'Add your closers in Zuri: they get every order, message the customer on WhatsApp, check the CEP and complement, and mark the order as confirmed or unreachable. In Brazil, a quick and friendly message reassures a lot.',
      },
      {
        fr: 'Utilise les popups de Zuri pour récupérer des contacts : un code promo contre le numéro WhatsApp, ou une offre à la sortie de page. Le code est vérifié et appliqué automatiquement dans le formulaire.',
        en: 'Use Zuri’s popups to collect contacts: a promo code in exchange for a WhatsApp number, or an exit offer. The code is checked and applied automatically in the form.',
      },
      {
        fr: 'Prépare le Dia das Mães, le Dia dos Namorados et le Black Friday avec des packs de 2 ou 3 pièces, un compte à rebours et un stock limité. Les acheteurs brésiliens comparent beaucoup avec les places de marché : une offre simple et claire aide.',
        en: 'Prepare Dia das Mães, Dia dos Namorados and Black Friday with 2 or 3 piece bundles, a countdown and limited stock. Brazilian shoppers compare a lot with marketplaces: a simple, clear offer helps.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, active la relance des paniers abandonnés, et exporte tes commandes confirmées en CSV pour préparer tes envois.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, turn on abandoned cart recovery, and export your confirmed orders to CSV to prepare shipments.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques, soins du cheveu et de la peau, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics, hair and skin care, often requested on Instagram and TikTok.' },
      { fr: 'Mode, maillots de bain et accessoires, avec un guide des tailles clair.', en: 'Fashion, swimwear and accessories, with a clear size guide.' },
      { fr: 'Petits appareils et gadgets pour la maison, faciles à montrer en vidéo.', en: 'Small appliances and home gadgets, easy to show on video.' },
      { fr: 'Accessoires de téléphone et petits objets électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour le Dia das Mães, le Dia dos Namorados et Noël.', en: 'Gifts for Dia das Mães, Dia dos Namorados and Christmas.' },
      { fr: 'Produits artisanaux ou de petites marques locales vendus dans ta ville.', en: 'Handmade products or small local brands sold in your city.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Brésil ?', en: 'Can I take online payments with Zuri in Brazil?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri au Brésil : Zuri n’encaisse ni Pix, ni carte, ni boleto pour toi. Tu peux encaisser à la livraison si tu livres toi-même ou si ton livreur encaisse et te reverse l’argent. Si tu demandes un Pix ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Brazil yet: Zuri does not process Pix, cards or boleto for you. You can collect on delivery if you deliver yourself or if your courier collects and pays you back. If you ask for a Pix transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix au Brésil ?', en: 'Which currency are my prices shown in for Brazil?' },
        a: {
          fr: 'En reais brésiliens (BRL). Zuri gère cette devise et te la propose quand tu crées ta boutique pour le Brésil. Ton client voit le total, livraison comprise, avant de commander.',
          en: 'In Brazilian reais (BRL). Zuri supports this currency and suggests it when you create your store for Brazil. Your customer sees the total, delivery included, before ordering.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant au Brésil ?', en: 'Is cash on delivery common in Brazil?' },
        a: {
          fr: 'Non, il reste rare : Pix et la carte dominent. Le service « Pagamento na Entrega » des Correios existe, mais le client retire alors son colis en agence. Le paiement à la réception marche surtout quand tu livres toi-même, en remise en main propre ou avec un livreur local qui encaisse.',
          en: 'No, it remains rare: Pix and cards lead. Correios’ “Pagamento na Entrega” service exists, but the customer then picks up the parcel at a post office. Payment on receipt mostly works when you deliver yourself, hand over in person or use a local courier who collects.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens au Brésil ?', en: 'Who is Zuri a good fit for in Brazil?' },
        a: {
          fr: 'Pour les petites marques qui vendent sur Instagram, TikTok et WhatsApp, confirment chaque commande par message et livrent elles-mêmes ou via un livreur local. Si tes clients veulent payer en ligne par Pix ou par carte au moment de commander, sache que Zuri ne le propose pas encore au Brésil.',
          en: 'For small brands that sell on Instagram, TikTok and WhatsApp, confirm each order by message and deliver themselves or through a local courier. If your customers want to pay online by Pix or card when ordering, note that Zuri does not offer this in Brazil yet.',
        },
      },
      {
        q: { fr: 'Zuri prend-il une commission sur mes ventes au Brésil ?', en: 'Does Zuri take a commission on my sales in Brazil?' },
        a: {
          fr: 'Non : 0 % de commission, et Zuri est gratuit pendant le lancement. Tu paies ta pub et ta livraison.',
          en: 'No: 0% commission, and Zuri is free during launch. You pay for your ads and your delivery.',
        },
      },
    ],
    sources: [
      { label: 'Investalk (Broadcast) : Pix présent dans 100 % des paniers suivis par la camara-e.net, recul du boleto (juillet 2025)', url: 'https://investalk.bb.com.br/noticias/economia/onipresente-pix-e-opcao-de-pagamento-em-100-das-compras-online-no-brasil-mostra-estudo' },
      { label: 'E-Commerce Brasil : Pix ou carte, données Nuvemshop juin à août 2026 (septembre 2026)', url: 'https://www.ecommercebrasil.com.br/noticias/pix-ou-cartao-dados-mostram-como-o-brasileiro-paga-no-comercio-eletronico' },
      { label: 'Correios : services additionnels, dont le Pagamento na Entrega', url: 'https://www.correios.com.br/enviar/encomendas/servicos-adicionais' },
    ],
  },
  {
    slug: 'argentine',
    iso: 'AR',
    name: { fr: 'Argentine', en: 'Argentina' },
    inName: 'en Argentine',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'ARS', label: { fr: 'peso argentin', en: 'Argentine peso' } },
    cities: ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata', 'Mar del Plata'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Argentine : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Argentina: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Argentine : boutique gratuite en pesos, commande rapide, confirmation sur WhatsApp, zones de livraison à Buenos Aires et Córdoba.',
      en: 'Sell online in Argentina: free store in pesos, quick checkout, WhatsApp confirmation and delivery zones in Buenos Aires and Córdoba.',
    },
    h1: {
      fr: 'Vendre en ligne en Argentine, de Buenos Aires à Córdoba',
      en: 'Sell online in Argentina, from Buenos Aires to Córdoba',
    },
    intro: {
      fr: 'En Argentine, la carte de crédit et les paiements en plusieurs fois (cuotas) dominent les achats en ligne, et les portefeuilles comme Mercado Pago progressent vite. Le paiement à la livraison y est peu courant. Zuri a du sens si tu vends sur Instagram et WhatsApp, si tu livres toi-même ou proposes le retrait chez toi, et si tu confirmes chaque commande par message. Tes prix s’affichent en pesos argentins.',
      en: 'In Argentina, credit cards and instalment payments (cuotas) lead online shopping, and wallets such as Mercado Pago are growing fast. Cash on delivery is uncommon. Zuri makes sense if you sell on Instagram and WhatsApp, if you deliver yourself or offer pickup, and if you confirm each order by message. Your prices show in Argentine pesos.',
    },
    market: [
      {
        fr: 'Selon l’étude annuelle 2025 de la CACE (Chambre argentine du commerce électronique), reprise par Mercado en mars 2026, la carte de crédit reste le moyen de paiement le plus utilisé, avec 67 % des transactions. Le pays compte 25,1 millions d’acheteurs en ligne et 253 millions de commandes en 2025. Les portefeuilles numériques, Mercado Pago en tête, gagnent du terrain, et beaucoup d’acheteurs regardent d’abord les cuotas proposées.',
        en: 'According to the 2025 annual study by CACE (the Argentine e-commerce chamber), reported by Mercado in March 2026, credit cards are still the most used payment method, with 67% of transactions. The country had 25.1 million online shoppers and 253 million orders in 2025. Digital wallets, led by Mercado Pago, are gaining ground, and many shoppers look at the instalment options first.',
      },
      {
        fr: 'Le paiement à la livraison reste minoritaire, mais il n’a pas disparu : Correo Argentino liste par exemple un service de contrareembolso dans son offre de colis. Pour une petite boutique, le plus simple est souvent de livrer soi-même dans sa ville, de proposer le retrait sur place ou de passer par un livreur local qui encaisse. Vérifie toujours les conditions et le délai de reversement.',
        en: 'Cash on delivery remains a minority, but it has not disappeared: Correo Argentino, for example, lists a contrareembolso (cash on delivery) service in its parcel offer. For a small store, the simplest option is often to deliver yourself in your city, offer local pickup or use a local courier who collects. Always check the terms and payout delay.',
      },
      {
        fr: 'Pour l’envoi, Correo Argentino, Andreani et OCA couvrent le pays, avec livraison à domicile ou retrait en agence, et des services de messagerie en moto servent les grandes villes. Selon la CACE, 37 % des livraisons ont été faites en moins de 24 heures en 2025. Le Grand Buenos Aires (AMBA) et les provinces se gèrent séparément : délais et prix ne sont pas les mêmes.',
        en: 'For shipping, Correo Argentino, Andreani and OCA cover the country, with home delivery or branch pickup, and motorbike courier services serve the big cities. According to CACE, 37% of deliveries were made in under 24 hours in 2025. Greater Buenos Aires (AMBA) and the provinces are handled separately: delays and prices differ.',
      },
      {
        fr: 'Mercado Libre est la référence des achats en ligne, et Instagram et WhatsApp servent de vitrine et de caisse à beaucoup de petites marques. Les temps forts : le Hot Sale et le CyberMonday, auxquels participent les membres de la CACE, la fête des Mères (troisième dimanche d’octobre), le Black Friday et Noël. Les prix bougent souvent en Argentine : mets tes prix à jour régulièrement et évite d’afficher des offres figées trop longtemps.',
        en: 'Mercado Libre is the go-to for online shopping, and Instagram and WhatsApp act as shop window and checkout for many small brands. Peak moments: Hot Sale and CyberMonday, in which CACE members take part, Mother’s Day (third Sunday of October), Black Friday and Christmas. Prices change often in Argentina: update your prices regularly and avoid leaving fixed offers up for too long.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta boutique en espagnol d’Argentine, avec le vos si c’est ton style : bouton (« Comprá ahora ») et libellés du formulaire (Nombre, WhatsApp, Calle y número, Piso y depto, Localidad, Código postal). L’interface de Zuri est en français ou en anglais, mais ta page parle à tes clients.',
        en: 'Write your store in Argentine Spanish, using vos if that is your style: button (“Comprá ahora”) and form labels (Nombre, WhatsApp, Calle y número, Piso y depto, Localidad, Código postal). Zuri’s dashboard is in French or English, but your page speaks to your customers.',
      },
      {
        fr: 'Sois clair sur le paiement : tes prix s’affichent en pesos argentins, et le paiement en ligne n’est pas encore proposé par Zuri en Argentine. Zuri n’encaisse donc ni carte ni Mercado Pago pour toi. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: your prices show in Argentine pesos, and online payment is not offered by Zuri in Argentina yet. So Zuri does not take cards or Mercado Pago for you. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée tes zones de livraison dans Zuri : CABA, premier et deuxième cordon du Grand Buenos Aires, puis les provinces, avec un prix et un délai par zone. Ajoute une zone « retrait » si tes clients peuvent passer chercher la commande.',
        en: 'Set up your delivery zones in Zuri: CABA, the first and second rings of Greater Buenos Aires, then the provinces, with a price and delay per zone. Add a “pickup” zone if customers can collect the order.',
      },
      {
        fr: 'Comme les prix changent souvent, mets à jour tes produits et tes packs dans Zuri dès que ton coût bouge, et utilise des codes promo à durée courte plutôt que des remises permanentes.',
        en: 'Since prices change often, update your products and bundles in Zuri whenever your cost moves, and use short promo codes rather than permanent discounts.',
      },
      {
        fr: 'Confie la confirmation à tes closers : ils reçoivent chaque commande, écrivent sur WhatsApp, vérifient l’étage et l’appartement, et passent la commande en confirmée ou injoignable avant l’envoi.',
        en: 'Hand confirmation to your closers: they get every order, message on WhatsApp, check the floor and flat, and mark the order as confirmed or unreachable before shipping.',
      },
      {
        fr: 'Prépare le Hot Sale, le CyberMonday et la fête des Mères avec un compte à rebours, un stock limité et des packs de 2 ou 3 pièces. Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok pour que tes pubs apprennent des vraies commandes.',
        en: 'Prepare Hot Sale, CyberMonday and Mother’s Day with a countdown, limited stock and 2 or 3 piece bundles. Set up your Facebook pixel with the Conversions API and your TikTok pixel so your ads learn from real orders.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et chaussures de petites marques locales, souvent vendus sur Instagram.', en: 'Clothing and shoes from small local brands, often sold on Instagram.' },
      { fr: 'Cosmétiques et soins, avec des vidéos courtes pour montrer le résultat.', en: 'Cosmetics and care products, with short videos to show results.' },
      { fr: 'Accessoires pour le maté et la cuisine, objets pour la maison.', en: 'Mate and kitchen accessories, home items.' },
      { fr: 'Accessoires de téléphone et petits objets électroniques.', en: 'Phone accessories and small electronics.' },
      { fr: 'Cadeaux pour la fête des Mères et Noël, à préparer à l’avance.', en: 'Gifts for Mother’s Day and Christmas, to prepare ahead.' },
      { fr: 'Articles de sport et de bien-être.', en: 'Sports and wellness items.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Argentine ?', en: 'Can I take online payments with Zuri in Argentina?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Argentine : ni carte, ni Mercado Pago. Tu peux encaisser à la livraison si tu livres toi-même, au retrait, ou via un livreur ou un transporteur qui encaisse et te reverse l’argent. Si tu demandes un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Argentina yet: no cards, no Mercado Pago. You can collect on delivery if you deliver yourself, at pickup, or through a courier or carrier who collects and pays you back. If you ask for a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Argentine ?', en: 'Which currency are my prices shown in for Argentina?' },
        a: {
          fr: 'En pesos argentins (ARS). Zuri gère cette devise et te la propose quand tu crées ta boutique pour l’Argentine. Pense à mettre tes prix à jour régulièrement.',
          en: 'In Argentine pesos (ARS). Zuri supports this currency and suggests it when you create your store for Argentina. Remember to update your prices regularly.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant en Argentine ?', en: 'Is cash on delivery common in Argentina?' },
        a: {
          fr: 'Il est minoritaire : la carte de crédit et les portefeuilles dominent. Il reste utile pour une vente locale, une remise en main propre ou avec un livreur qui encaisse, et des services comme le contrareembolso de Correo Argentino existent. Vérifie les frais et le délai de reversement.',
          en: 'It is a minority: credit cards and wallets lead. It is still useful for local sales, in person handover or with a courier who collects, and services such as Correo Argentino’s contrareembolso exist. Check the fees and payout delay.',
        },
      },
      {
        q: { fr: 'Comment gérer Buenos Aires et les provinces ?', en: 'How do I handle Buenos Aires and the provinces?' },
        a: {
          fr: 'Crée des zones séparées dans Zuri : CABA, Grand Buenos Aires, puis les grandes provinces, avec des prix et des délais adaptés. Pour les provinces, un transporteur national avec retrait en agence est souvent le plus simple.',
          en: 'Create separate zones in Zuri: CABA, Greater Buenos Aires, then the main provinces, with suitable prices and delays. For the provinces, a national carrier with branch pickup is often the simplest option.',
        },
      },
      {
        q: { fr: 'Zuri prend-il une commission sur mes ventes en Argentine ?', en: 'Does Zuri take a commission on my sales in Argentina?' },
        a: {
          fr: 'Non : 0 % de commission, et Zuri est gratuit pendant le lancement. Tu paies ta pub et ta livraison.',
          en: 'No: 0% commission, and Zuri is free during launch. You pay for your ads and your delivery.',
        },
      },
    ],
    sources: [
      { label: 'Mercado : étude annuelle 2025 de la CACE sur le commerce électronique en Argentine (mars 2026)', url: 'https://mercado.com.ar/tendencias/comercio-electronico-el-estudio-anual-de-cace-midio-34-033-238-millones-en-2025' },
      { label: 'Correo Argentino : service de colis contrareembolso', url: 'https://www.correoargentino.com.ar/servicios/paqueteria/contrareembolso' },
      { label: 'CACE : Hot Sale et CyberMonday, bilan du Hot Sale 2026', url: 'https://cace.org.ar/' },
    ],
  },
  {
    slug: 'uruguay',
    iso: 'UY',
    name: { fr: 'Uruguay', en: 'Uruguay' },
    inName: 'en Uruguay',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'UYU', label: { fr: 'peso uruguayen', en: 'Uruguayan peso' } },
    cities: ['Montevideo', 'Salto', 'Ciudad de la Costa', 'Paysandú', 'Maldonado', 'Punta del Este'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Uruguay : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Uruguay: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Uruguay : boutique gratuite en pesos uruguayens, commande rapide, confirmation sur WhatsApp et zones de livraison à Montevideo.',
      en: 'Sell online in Uruguay: free store in Uruguayan pesos, quick checkout, WhatsApp confirmation and delivery zones in Montevideo.',
    },
    h1: {
      fr: 'Vendre en ligne en Uruguay, à Montevideo et au-delà',
      en: 'Sell online in Uruguay, in Montevideo and beyond',
    },
    intro: {
      fr: 'En Uruguay, les achats en ligne se paient surtout par carte, et le paiement à la livraison reste rare. Le marché est petit mais très connecté, et concentré autour de Montevideo. Zuri a du sens si tu vends sur Instagram ou WhatsApp, si tu livres toi-même dans l’agglomération ou proposes le retrait, et si tu confirmes chaque commande par message. Tes prix s’affichent en pesos uruguayens.',
      en: 'In Uruguay, online purchases are mostly paid by card, and cash on delivery is rare. The market is small but very connected, and centred on Montevideo. Zuri makes sense if you sell on Instagram or WhatsApp, if you deliver yourself in the metro area or offer pickup, and if you confirm each order by message. Your prices show in Uruguayan pesos.',
    },
    market: [
      {
        fr: 'Selon la Chambre de l’économie numérique (CEDU) et Exante, reprises par Montevideo Portal en mai 2026, la carte de crédit représente 68 % du montant des achats en ligne entre avril 2025 et mars 2026, la carte de débit et la monnaie électronique 32 %. Le secteur a facturé 31 333 millions de pesos au premier trimestre 2026, en hausse de 35 % sur un an.',
        en: 'According to the Digital Economy Chamber (CEDU) and Exante, reported by Montevideo Portal in May 2026, credit cards made up 68% of online spending between April 2025 and March 2026, and debit cards and e-money 32%. The sector billed 31,333 million pesos in the first quarter of 2026, up 35% year on year.',
      },
      {
        fr: 'Selon PCMI (mars 2025), le paiement à la livraison n’a pas de part propre : il entre dans une catégorie « autres » d’environ 2 % du volume. Les réseaux Abitab et RedPagos servent surtout à payer en espèces des achats faits en ligne, et Mercado Pago domine les portefeuilles. Le paiement à la réception se fait donc surtout quand le vendeur livre lui-même ou remet la commande en main propre.',
        en: 'According to PCMI (March 2025), cash on delivery has no share of its own: it falls into an “other” category of about 2% of volume. The Abitab and RedPagos networks are mostly used to pay cash for purchases made online, and Mercado Pago leads digital wallets. Payment on receipt therefore mostly happens when sellers deliver themselves or hand over the order in person.',
      },
      {
        fr: 'Pour livrer, le Correo Uruguayo et des agences de colis privées couvrent le pays, avec retrait en agence dans les villes de l’intérieur, et des services de messagerie servent Montevideo et la Ciudad de la Costa. Les distances restent courtes à l’échelle du pays, mais la saison d’été déplace une partie des clients vers Punta del Este et la côte.',
        en: 'For delivery, Correo Uruguayo and private parcel agencies cover the country, with branch pickup in inland towns, and courier services serve Montevideo and Ciudad de la Costa. Distances are short at country scale, but the summer season moves part of your customers to Punta del Este and the coast.',
      },
      {
        fr: 'Mercado Libre est le site d’achat le plus visité selon PCMI, et Instagram et WhatsApp servent de vitrine et de messagerie aux petites marques. Les temps forts : la fête des Mères (deuxième dimanche de mai), le Black Friday, Noël et la saison d’été.',
        en: 'Mercado Libre is the most visited shopping site according to PCMI, and Instagram and WhatsApp act as shop window and messaging channel for small brands. Peak moments: Mother’s Day (second Sunday of May), Black Friday, Christmas and the summer season.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta boutique en espagnol rioplatense : bouton (« Comprá ahora ») et libellés du formulaire (Nombre, WhatsApp, Dirección, Apartamento, Barrio, Departamento). L’interface de Zuri est en français ou en anglais.',
        en: 'Write your store in Rioplatense Spanish: button (“Comprá ahora”) and form labels (Nombre, WhatsApp, Dirección, Apartamento, Barrio, Departamento). Zuri’s dashboard is in French or English.',
      },
      {
        fr: 'Sois honnête sur le paiement : tes prix s’affichent en pesos uruguayens, et le paiement en ligne n’est pas encore proposé par Zuri en Uruguay. Si tes clients veulent payer par carte au moment de commander, Zuri ne le permet pas encore ici. Un virement demandé au client va sur ton propre compte, en dehors de Zuri.',
        en: 'Be honest about payment: your prices show in Uruguayan pesos, and online payment is not offered by Zuri in Uruguay yet. If your customers want to pay by card when ordering, Zuri does not allow it here yet. A transfer you ask a customer for goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée des zones Montevideo, Ciudad de la Costa, Canelones et intérieur, avec un prix et un délai par zone, plus une zone « retrait » si tu as un local. Offre la livraison au-dessus d’un montant pour pousser le panier.',
        en: 'Create zones for Montevideo, Ciudad de la Costa, Canelones and the interior, with a price and delay per zone, plus a “pickup” zone if you have premises. Offer free delivery above a set amount to lift the basket.',
      },
      {
        fr: 'Fais confirmer chaque commande par tes closers sur WhatsApp : adresse, appartement, créneau. Ils passent la commande en confirmée ou injoignable dans Zuri.',
        en: 'Have your closers confirm each order on WhatsApp: address, flat, time slot. They mark the order as confirmed or unreachable in Zuri.',
      },
      {
        fr: 'Utilise les popups de Zuri : code promo contre le numéro WhatsApp, offre à la sortie de page, rappel au visiteur de retour. Dans un petit marché, chaque contact compte.',
        en: 'Use Zuri’s popups: promo code for a WhatsApp number, exit offer, reminder for returning visitors. In a small market, every contact counts.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok, et prépare la fête des Mères et le Black Friday avec des packs et un compte à rebours.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel, and prepare Mother’s Day and Black Friday with bundles and a countdown.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et accessoires de petites marques locales.', en: 'Clothing and accessories from small local brands.' },
      { fr: 'Cosmétiques et soins, souvent demandés sur Instagram.', en: 'Cosmetics and care products, often requested on Instagram.' },
      { fr: 'Accessoires pour le maté et objets pour la maison.', en: 'Mate accessories and home items.' },
      { fr: 'Articles pour l’été et la plage.', en: 'Summer and beach items.' },
      { fr: 'Jouets et cadeaux pour Noël et la fête des Mères.', en: 'Toys and gifts for Christmas and Mother’s Day.' },
      { fr: 'Produits gourmands ou artisanaux livrés à Montevideo.', en: 'Food treats or handmade products delivered in Montevideo.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Uruguay ?', en: 'Can I take online payments with Zuri in Uruguay?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Uruguay. Tu peux encaisser à la livraison si tu livres toi-même, au retrait, ou via un livreur qui encaisse et te reverse l’argent. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Uruguay yet. You can collect on delivery if you deliver yourself, at pickup, or through a courier who collects and pays you back. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Uruguay ?', en: 'Which currency are my prices shown in for Uruguay?' },
        a: {
          fr: 'En pesos uruguayens (UYU). Zuri gère cette devise et te la propose quand tu crées ta boutique pour l’Uruguay.',
          en: 'In Uruguayan pesos (UYU). Zuri supports this currency and suggests it when you create your store for Uruguay.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant en Uruguay ?', en: 'Is cash on delivery common in Uruguay?' },
        a: {
          fr: 'Non, il est rare : la carte domine largement. Il reste possible pour une vente locale où tu livres toi-même ou remets la commande en main propre, souvent après une confirmation sur WhatsApp.',
          en: 'No, it is rare: cards lead by far. It is still possible for local sales where you deliver yourself or hand over the order in person, often after a WhatsApp confirmation.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en espagnol ?', en: 'Can I write my store in Spanish?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, bouton et libellés du formulaire s’écrivent en espagnol. L’interface d’administration de Zuri est en français et en anglais.',
          en: 'Yes for your content: product pages, button and form labels can be written in Spanish. Zuri’s admin interface is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Montevideo Portal : CEDU et Exante, commerce électronique au premier trimestre 2026 (mai 2026)', url: 'https://www.montevideo.com.uy/Noticias/El-comercio-electronico-crece-35-en-Uruguay-y-supera-los-US-800-millones-uc960929' },
      { label: 'PCMI : radiographie du commerce en ligne en Uruguay, moyens de paiement (mars 2025)', url: 'https://paymentscmi.com/insights/comercio-electronico-uruguay-datos-proyecciones/' },
      { label: 'PCMI : marché du commerce en ligne en Uruguay, habitudes des acheteurs', url: 'https://paymentscmi.com/insights/uruguay-e-commerce-market-data/' },
    ],
  },
  {
    slug: 'paraguay',
    iso: 'PY',
    name: { fr: 'Paraguay', en: 'Paraguay' },
    inName: 'au Paraguay',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'PYG', label: { fr: 'guarani', en: 'Paraguayan guaraní' } },
    cities: ['Asunción', 'Ciudad del Este', 'San Lorenzo', 'Luque', 'Capiatá', 'Encarnación'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne au Paraguay : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Paraguay: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Paraguay : boutique gratuite en guaranis, commande en 30 secondes, confirmation sur WhatsApp et zones de livraison à Asunción.',
      en: 'Sell online in Paraguay: free store in guaraníes, 30 second checkout, WhatsApp confirmation and delivery zones in Asunción.',
    },
    h1: {
      fr: 'Vendre en ligne au Paraguay, d’Asunción à Ciudad del Este',
      en: 'Sell online in Paraguay, from Asunción to Ciudad del Este',
    },
    intro: {
      fr: 'Au Paraguay, une grande part des acheteurs en ligne passe par les réseaux sociaux et WhatsApp, et l’espèce garde une place importante au quotidien. Sur les grandes boutiques, la carte domine pourtant le paiement en ligne, et le paiement à la livraison y reste minoritaire. Zuri a du sens si tu vends sur Facebook, Instagram ou WhatsApp et livres toi-même ou avec un livreur qui encaisse. Tes prix s’affichent en guaranis.',
      en: 'In Paraguay, a large share of online shoppers buy through social media and WhatsApp, and cash still matters a lot in daily life. On larger stores, though, cards lead online payment, and cash on delivery remains a minority there. Zuri makes sense if you sell on Facebook, Instagram or WhatsApp and deliver yourself or with a courier who collects. Your prices show in guaraníes.',
    },
    market: [
      {
        fr: 'Selon PCMI (mars 2025), la carte de crédit représente 61 % du volume des achats en ligne au Paraguay, la carte de débit 15 % et le virement 9 %. Le paiement à la livraison n’a pas de part propre : il entre dans une catégorie « autres » d’environ 7 %, et les paiements en espèces via des réseaux comme AquiPago ou Pago Express pèsent environ 3 %. Ces chiffres reflètent surtout les grandes plateformes de paiement, pas les ventes conclues sur WhatsApp.',
        en: 'According to PCMI (March 2025), credit cards make up 61% of online purchase volume in Paraguay, debit cards 15% and bank transfers 9%. Cash on delivery has no share of its own: it falls into an “other” category of about 7%, and cash payments through networks such as AquiPago or Pago Express weigh about 3%. These figures mostly reflect large payment platforms, not sales closed on WhatsApp.',
      },
      {
        fr: 'Les réseaux sociaux pèsent lourd : selon des données de la BID citées par PCMI, 66 % des acheteurs en ligne passent par les réseaux sociaux et 46 % par WhatsApp. Des économistes interrogés par InfoNegocios en mars 2024 citent la préférence pour l’espèce et une bancarisation encore limitée parmi les freins au paiement en ligne. C’est là que la vente avec paiement à la réception, livrée par le vendeur ou un livreur, garde un intérêt.',
        en: 'Social media weighs heavily: according to IDB data cited by PCMI, 66% of online shoppers buy through social media and 46% through WhatsApp. Economists interviewed by InfoNegocios in March 2024 point to a preference for cash and still limited banking among the brakes on online payment. That is where selling with payment on receipt, delivered by the seller or a courier, still has a role.',
      },
      {
        fr: 'À Asunción et dans le Grand Asunción (San Lorenzo, Luque, Lambaré, Fernando de la Mora, Capiatá), beaucoup de vendeurs livrent avec des livreurs à moto ou des services de messagerie locaux. Pour l’intérieur (Ciudad del Este, Encarnación), les envois passent souvent par des agences de colis ou les compagnies de bus. Les adresses se donnent souvent avec une référence (près d’une église, d’un supermarché).',
        en: 'In Asunción and Greater Asunción (San Lorenzo, Luque, Lambaré, Fernando de la Mora, Capiatá), many sellers deliver with motorbike couriers or local courier services. For the interior (Ciudad del Este, Encarnación), parcels often go through parcel agencies or bus companies. Addresses are often given with a reference (near a church, a supermarket).',
      },
      {
        fr: 'Le guarani n’a pas de centimes : tes prix s’affichent en nombres entiers, souvent avec des points pour les milliers (150.000 Gs). Les temps forts : la fête des Mères le 15 mai, le Black Friday, Noël et la rentrée scolaire en février.',
        en: 'The guaraní has no cents: your prices show as whole numbers, often with dots for thousands (150.000 Gs). Peak moments: Mother’s Day on 15 May, Black Friday, Christmas and back to school in February.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta boutique en espagnol, avec quelques mots de guarani si ton public s’y retrouve : bouton (« Pedir ahora ») et libellés du formulaire (Nombre, WhatsApp, Ciudad, Barrio, Dirección, Referencia). L’interface de Zuri est en français ou en anglais.',
        en: 'Write your store in Spanish, with a few Guaraní words if your audience relates to it: button (“Pedir ahora”) and form labels (Nombre, WhatsApp, Ciudad, Barrio, Dirección, Referencia). Zuri’s dashboard is in French or English.',
      },
      {
        fr: 'Sois clair sur le paiement : tes prix s’affichent en guaranis, et le paiement en ligne n’est pas encore proposé par Zuri au Paraguay. Tu encaisses à la livraison si tu livres toi-même ou si ton livreur encaisse et te reverse l’argent. Un virement demandé au client va sur ton propre compte, en dehors de Zuri.',
        en: 'Be clear about payment: your prices show in guaraníes, and online payment is not offered by Zuri in Paraguay yet. You collect on delivery if you deliver yourself or if your courier collects and pays you back. A transfer you ask a customer for goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée des zones Asunción, Grand Asunción et intérieur, avec un prix et un délai par zone, et la livraison offerte au-dessus d’un montant. Ajoute un champ « referencia » au formulaire.',
        en: 'Create zones for Asunción, Greater Asunción and the interior, with a price and delay per zone, and free delivery above a set amount. Add a “referencia” field to the form.',
      },
      {
        fr: 'Confirme chaque commande par appel ou WhatsApp avant de faire partir le livreur : tes closers passent la commande en confirmée ou injoignable dans Zuri, et tu ne paies pas de course pour rien.',
        en: 'Confirm each order by call or WhatsApp before sending the courier: your closers mark the order as confirmed or unreachable in Zuri, and you do not pay for wasted trips.',
      },
      {
        fr: 'Utilise le bouton WhatsApp et la preuve sociale (popup de ventes récentes) pour rassurer les clients qui découvrent ta boutique sur Facebook.',
        en: 'Use the WhatsApp button and social proof (recent sales popup) to reassure customers who find your store on Facebook.',
      },
      {
        fr: 'Prépare la fête des Mères et Noël avec des packs de 2 ou 3 pièces, un compte à rebours et un code promo. Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok.',
        en: 'Prepare Mother’s Day and Christmas with 2 or 3 piece bundles, a countdown and a promo code. Set up your Facebook pixel with the Conversions API and your TikTok pixel.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Facebook et Instagram.', en: 'Cosmetics and care products, often requested on Facebook and Instagram.' },
      { fr: 'Mode, chaussures et accessoires.', en: 'Fashion, shoes and accessories.' },
      { fr: 'Accessoires pour le tereré et le maté, objets pour la maison.', en: 'Tereré and mate accessories, home items.' },
      { fr: 'Accessoires de téléphone et petits gadgets.', en: 'Phone accessories and small gadgets.' },
      { fr: 'Cadeaux pour la fête des Mères et Noël.', en: 'Gifts for Mother’s Day and Christmas.' },
      { fr: 'Fournitures et sacs pour la rentrée scolaire.', en: 'School supplies and bags for back to school.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Paraguay ?', en: 'Can I take online payments with Zuri in Paraguay?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri au Paraguay. Tu peux encaisser à la livraison si tu livres toi-même ou si ton livreur encaisse et te reverse l’argent. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Paraguay yet. You can collect on delivery if you deliver yourself or if your courier collects and pays you back. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix au Paraguay ?', en: 'Which currency are my prices shown in for Paraguay?' },
        a: {
          fr: 'En guaranis (PYG), sans centimes. Zuri gère cette devise et te la propose quand tu crées ta boutique pour le Paraguay.',
          en: 'In guaraníes (PYG), with no cents. Zuri supports this currency and suggests it when you create your store for Paraguay.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison est-il courant au Paraguay ?', en: 'Is cash on delivery common in Paraguay?' },
        a: {
          fr: 'Sur les grandes plateformes, il reste minoritaire face à la carte. Dans la vente sur Facebook et WhatsApp, payer à la réception reste une pratique qu’on rencontre, surtout quand le vendeur livre lui-même dans le Grand Asunción. Confirme toujours avant d’envoyer.',
          en: 'On large platforms, it remains a minority next to cards. In sales through Facebook and WhatsApp, paying on receipt is still a practice you come across, especially when the seller delivers in Greater Asunción. Always confirm before shipping.',
        },
      },
      {
        q: { fr: 'Comment livrer hors d’Asunción ?', en: 'How do I deliver outside Asunción?' },
        a: {
          fr: 'Crée une zone « intérieur » avec un prix et un délai plus longs, et passe par une agence de colis ou une compagnie de bus. Le paiement à la réception est plus difficile à distance : beaucoup de vendeurs demandent alors un acompte sur leur propre compte.',
          en: 'Create an “interior” zone with a higher price and longer delay, and use a parcel agency or bus company. Payment on receipt is harder at a distance: many sellers then ask for a deposit to their own account.',
        },
      },
      {
        q: { fr: 'Zuri prend-il une commission sur mes ventes au Paraguay ?', en: 'Does Zuri take a commission on my sales in Paraguay?' },
        a: {
          fr: 'Non : 0 % de commission, et Zuri est gratuit pendant le lancement.',
          en: 'No: 0% commission, and Zuri is free during launch.',
        },
      },
    ],
    sources: [
      PCMI_PY,
      { label: 'PCMI : l’essor du commerce numérique au Paraguay, canaux d’achat d’après la BID (mars 2025)', url: 'https://paymentscmi.com/insights/paraguay-e-commerce-market/' },
      { label: 'InfoNegocios : les paiements en ligne avancent plus lentement au Paraguay (mars 2024)', url: 'https://infonegocios.com.py/y-ademas/avanza-de-a-poco-pagos-online-en-latinoamerica-muestran-crecimiento-sostenido-pero-en-paraguay-es-mas-lento' },
    ],
  },
  {
    slug: 'bolivie',
    iso: 'BO',
    name: { fr: 'Bolivie', en: 'Bolivia' },
    inName: 'en Bolivie',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'BOB', label: { fr: 'boliviano', en: 'Bolivian boliviano' } },
    cities: ['Santa Cruz de la Sierra', 'La Paz', 'El Alto', 'Cochabamba', 'Sucre', 'Tarija'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne en Bolivie : paiement à la livraison | Zuri',
      en: 'Sell online in Bolivia: cash on delivery store | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Bolivie : boutique gratuite en bolivianos, paiement à la livraison, confirmation WhatsApp, zones à Santa Cruz et La Paz.',
      en: 'Sell online in Bolivia: free store in bolivianos, cash on delivery, WhatsApp confirmation and delivery zones in Santa Cruz and La Paz.',
    },
    h1: {
      fr: 'Vendre en ligne en Bolivie, de Santa Cruz à La Paz',
      en: 'Sell online in Bolivia, from Santa Cruz to La Paz',
    },
    intro: {
      fr: 'En Bolivie, une grande partie du commerce en ligne passe par Facebook, Instagram et WhatsApp, et beaucoup d’acheteurs préfèrent payer à la réception, en espèces ou par QR. Avec Zuri, tu montes une boutique rapide en bolivianos, en espagnol, tu reçois des commandes que tes closers confirment sur WhatsApp, et tu encaisses à la livraison quand toi ou ton livreur remettez le colis.',
      en: 'In Bolivia, much of online commerce goes through Facebook, Instagram and WhatsApp, and many shoppers prefer to pay on receipt, in cash or by QR. With Zuri, you build a fast store in bolivianos, in Spanish, take orders your closers confirm on WhatsApp, and collect on delivery when you or your courier hand over the parcel.',
    },
    market: [
      {
        fr: 'Selon une étude d’Ariadna Communication Group (2020) reprise par DPL News en mai 2021, 32 % des personnes qui achètent sur internet ne paient pas en ligne et règlent physiquement, et WhatsApp est le canal préféré pour conclure une vente. Le manque de confiance dans le paiement en ligne et l’absence de compte ou d’application bancaire font partie des freins cités. Le paiement à la réception reste donc une habitude bien réelle.',
        en: 'According to a 2020 study by Ariadna Communication Group reported by DPL News in May 2021, 32% of people who buy online do not pay online and pay in person, and WhatsApp is the preferred channel to close a sale. Lack of trust in online payment and having no bank account or banking app are among the barriers cited. Payment on receipt is therefore a very real habit.',
      },
      {
        fr: 'Le paiement par QR interbancaire s’est imposé dans la vie courante : selon la Banque centrale de Bolivie, citée par Wikipédia, le nombre d’opérations par QR est passé de 6 millions en 2021 à 290 millions en octobre 2024. Beaucoup de clients paient donc le livreur par QR plutôt qu’en espèces, ce qui reste un paiement à la réception entre ton client et ton compte, en dehors de Zuri.',
        en: 'Interbank QR payment has become part of daily life: according to the Central Bank of Bolivia, cited by Wikipedia, QR transactions rose from 6 million in 2021 to 290 million in October 2024. So many customers pay the courier by QR rather than cash, which is still payment on receipt between your customer and your account, outside Zuri.',
      },
      {
        fr: 'Il n’existe pas de grande place de marché nationale dominante : Facebook Marketplace, Instagram et WhatsApp servent de vitrines, et certaines boutiques affichent leurs produits en ligne mais concluent sur WhatsApp. Dans les villes, les vendeurs livrent souvent eux-mêmes ou avec des livreurs à moto ; entre départements, les colis voyagent souvent par les compagnies de bus (encomiendas).',
        en: 'There is no big dominant national marketplace: Facebook Marketplace, Instagram and WhatsApp act as shop windows, and some stores show products online but close on WhatsApp. In cities, sellers often deliver themselves or with motorbike couriers; between departments, parcels often travel with bus companies (encomiendas).',
      },
      {
        fr: 'Santa Cruz de la Sierra est le premier pôle commercial, La Paz et El Alto forment une autre grande agglomération en altitude, et Cochabamba est au centre du pays. Les temps forts : la fête des Mères le 27 mai, la fête des Pères en mars, le carnaval, Noël et les fins de mois.',
        en: 'Santa Cruz de la Sierra is the main commercial hub, La Paz and El Alto form another large high-altitude metro area, and Cochabamba sits in the centre of the country. Peak moments: Mother’s Day on 27 May, Father’s Day in March, carnival, Christmas and month ends.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta boutique en espagnol : bouton (« Pedir ahora, pago contra entrega ») et libellés du formulaire (Nombre, WhatsApp, Ciudad, Zona o barrio, Dirección, Referencia). L’interface de Zuri est en français ou en anglais.',
        en: 'Write your store in Spanish: button (“Pedir ahora, pago contra entrega”) and form labels (Nombre, WhatsApp, Ciudad, Zona o barrio, Dirección, Referencia). Zuri’s dashboard is in French or English.',
      },
      {
        fr: 'Sois clair sur le paiement : tes prix s’affichent en bolivianos, et avec Zuri tu encaisses à la livraison (espèces ou QR remis au livreur, sur ton propre compte). Le paiement en ligne n’est pas encore proposé par Zuri en Bolivie.',
        en: 'Be clear about payment: your prices show in bolivianos, and with Zuri you collect on delivery (cash or a QR payment handed to the courier, to your own account). Online payment is not offered by Zuri in Bolivia yet.',
      },
      {
        fr: 'Crée tes zones par ville et par anneau ou par zone (Santa Cruz par anillos, La Paz et El Alto séparés), avec un prix et un délai par zone, et la livraison offerte au-dessus d’un montant.',
        en: 'Create zones by city and ring or district (Santa Cruz by anillos, La Paz and El Alto separate), with a price and delay per zone, and free delivery above a set amount.',
      },
      {
        fr: 'Confirme chaque commande par appel ou WhatsApp : tes closers vérifient l’adresse, la référence et l’heure, puis passent la commande en confirmée ou injoignable. Tu évites les déplacements pour rien.',
        en: 'Confirm each order by call or WhatsApp: your closers check the address, reference and time, then mark the order as confirmed or unreachable. You avoid wasted trips.',
      },
      {
        fr: 'Rassure avec le bouton WhatsApp, la preuve sociale et des photos réelles du produit : les arnaques sur les réseaux font que les clients se méfient d’une boutique qu’ils ne connaissent pas.',
        en: 'Reassure with the WhatsApp button, social proof and real product photos: scams on social media make customers wary of a store they do not know.',
      },
      {
        fr: 'Pour les envois vers un autre département, crée une zone à part avec un délai honnête, et demande un acompte sur ton propre compte si le paiement à la réception n’est pas possible.',
        en: 'For shipments to another department, create a separate zone with an honest delay, and ask for a deposit to your own account if payment on receipt is not possible.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et exporte tes commandes en CSV pour suivre ce qui est livré et encaissé.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and export your orders to CSV to track what is delivered and collected.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins, souvent demandés sur Facebook et TikTok.', en: 'Cosmetics and care products, often requested on Facebook and TikTok.' },
      { fr: 'Mode, chaussures et accessoires.', en: 'Fashion, shoes and accessories.' },
      { fr: 'Petits appareils et gadgets pour la maison.', en: 'Small appliances and home gadgets.' },
      { fr: 'Accessoires de téléphone.', en: 'Phone accessories.' },
      { fr: 'Vêtements chauds pour La Paz et El Alto, adaptés au froid de l’altiplano.', en: 'Warm clothing for La Paz and El Alto, suited to the cold of the altiplano.' },
      { fr: 'Cadeaux pour la fête des Mères et Noël.', en: 'Gifts for Mother’s Day and Christmas.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Bolivie ?', en: 'Can I take online payments with Zuri in Bolivia?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Bolivie. Tu encaisses à la livraison : ton client paie en espèces ou par QR au moment de la remise, sur ton propre compte. Si tu demandes un acompte, c’est aussi sur ton compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Bolivia yet. You collect on delivery: your customer pays cash or by QR at handover, to your own account. If you ask for a deposit, it also goes to your account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix en Bolivie ?', en: 'Which currency are my prices shown in for Bolivia?' },
        a: {
          fr: 'En bolivianos (BOB). Zuri gère cette devise et te la propose quand tu crées ta boutique pour la Bolivie.',
          en: 'In bolivianos (BOB). Zuri supports this currency and suggests it when you create your store for Bolivia.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison marche-t-il en Bolivie ?', en: 'Does cash on delivery work in Bolivia?' },
        a: {
          fr: 'Oui, c’est une habitude courante, surtout pour les ventes conclues sur Facebook et WhatsApp. Beaucoup de clients paient le livreur par QR. Confirme bien chaque commande pour limiter les refus.',
          en: 'Yes, it is a common habit, especially for sales closed on Facebook and WhatsApp. Many customers pay the courier by QR. Confirm each order carefully to limit refusals.',
        },
      },
      {
        q: { fr: 'Comment livrer entre Santa Cruz, La Paz et Cochabamba ?', en: 'How do I deliver between Santa Cruz, La Paz and Cochabamba?' },
        a: {
          fr: 'Crée une zone par ville, avec un délai plus long pour les envois entre départements, souvent faits par les compagnies de bus. Préviens le client du jour d’arrivée et du lieu de retrait.',
          en: 'Create one zone per city, with a longer delay for shipments between departments, often sent with bus companies. Tell the customer the arrival day and pickup point.',
        },
      },
      {
        q: { fr: 'Zuri prend-il une commission sur mes ventes en Bolivie ?', en: 'Does Zuri take a commission on my sales in Bolivia?' },
        a: {
          fr: 'Non : 0 % de commission, et Zuri est gratuit pendant le lancement.',
          en: 'No: 0% commission, and Zuri is free during launch.',
        },
      },
    ],
    sources: [
      { label: 'DPL News : en Bolivie, la méfiance freine encore le paiement en ligne, étude Ariadna Communication Group (mai 2021)', url: 'https://dplnews.com/bolivia-crece-el-comercio-electronico-pero-la-desconfianza-todavia-frena-el-pago-online/' },
      { label: 'Wikipédia : le commerce en ligne en Bolivie, essor du QR d’après la Banque centrale de Bolivie', url: 'https://en.wikipedia.org/wiki/E-commerce_in_Bolivia' },
      { label: 'dLocal : moyens de paiement en Bolivie (QR et espèces)', url: 'https://www.dlocal.com/payment-processors-in-latin-america/bolivia-payment-methods-processors-e-commerce-market-dlocal' },
    ],
  },
  {
    slug: 'chili',
    iso: 'CL',
    name: { fr: 'Chili', en: 'Chile' },
    inName: 'au Chili',
    region: 'amerique-latine',
    primaryLang: 'en',
    currency: { code: 'CLP', label: { fr: 'peso chilien', en: 'Chilean peso' } },
    cities: ['Santiago', 'Valparaíso', 'Viña del Mar', 'Concepción', 'Antofagasta', 'La Serena'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne au Chili : boutique rapide et WhatsApp | Zuri',
      en: 'Sell online in Chile: fast store and WhatsApp orders | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Chili : boutique gratuite en pesos chiliens, commande rapide, confirmation sur WhatsApp et zones de livraison à Santiago.',
      en: 'Sell online in Chile: free store in Chilean pesos, quick checkout, WhatsApp confirmation and delivery zones in Santiago.',
    },
    h1: {
      fr: 'Vendre en ligne au Chili, à Santiago et en région',
      en: 'Sell online in Chile, in Santiago and the regions',
    },
    intro: {
      fr: 'Au Chili, presque tout le commerce en ligne se paie par carte ou par virement, et le paiement à la livraison y est rare. Zuri n’est donc pas l’outil de tous les vendeurs chiliens : il a du sens si tu vends sur Instagram et WhatsApp, livres toi-même à Santiago ou proposes le retrait, et confirmes chaque commande par message. Tes prix s’affichent en pesos chiliens.',
      en: 'In Chile, nearly all online commerce is paid by card or bank transfer, and cash on delivery is rare. So Zuri is not the tool for every Chilean seller: it makes sense if you sell on Instagram and WhatsApp, deliver yourself in Santiago or offer pickup, and confirm each order by message. Your prices show in Chilean pesos.',
    },
    market: [
      {
        fr: 'Selon la radiographie du commerce en ligne de PCMI (janvier 2025, données 2024), la carte de crédit internationale représente 58 % du volume des achats en ligne au Chili, la carte de débit 20 %, le virement 9 % et les portefeuilles 7 %. Le paiement à la livraison n’a pas de part propre : il entre dans une catégorie « autres » d’environ 2 %, avec les cartes cadeaux. C’est donc un mode de paiement marginal.',
        en: 'According to PCMI’s e-commerce snapshot (January 2025, 2024 data), internationally enabled credit cards make up 58% of online purchase volume in Chile, debit cards 20%, bank transfers 9% and wallets 7%. Cash on delivery has no share of its own: it falls into an “other” category of about 2%, along with gift cards. It is therefore a marginal payment method.',
      },
      {
        fr: 'Côté outils de paiement, Webpay, de Transbank, détient selon PCMI 74 % des services de paiement par virement, devant Khipu, et Mercado Pago mène les portefeuilles devant MACH. Les clients chiliens ont donc l’habitude de payer au moment de commander. Avec Zuri, ce n’est pas possible pour l’instant : il faut que le vendeur encaisse lui-même à la remise ou par virement sur son compte.',
        en: 'For payment tools, Transbank’s Webpay holds, according to PCMI, 74% of bank transfer payment services, ahead of Khipu, and Mercado Pago leads wallets ahead of MACH. So Chilean shoppers are used to paying when they order. With Zuri, this is not possible for now: the seller has to collect at handover or by transfer to their own account.',
      },
      {
        fr: 'Pour livrer, Chilexpress, Starken, Blue Express et Correos de Chile couvrent le pays, avec livraison à domicile ou retrait en agence ou en point de dépôt. Le pays est très long : un colis de Santiago vers le Grand Nord ou la Patagonie prend plus de temps qu’une livraison dans la région métropolitaine.',
        en: 'For delivery, Chilexpress, Starken, Blue Express and Correos de Chile cover the country, with home delivery or pickup at a branch or drop-off point. The country is very long: a parcel from Santiago to the far north or Patagonia takes longer than a delivery within the metropolitan region.',
      },
      {
        fr: 'Les grands magasins et places de marché (Falabella, Mercado Libre, Paris, Ripley) occupent une grande place, et Instagram et WhatsApp servent aux petites marques. Les temps forts : le CyberDay, le Black Friday, la fête des Mères (deuxième dimanche de mai), les Fiestas Patrias en septembre et Noël.',
        en: 'Department stores and marketplaces (Falabella, Mercado Libre, Paris, Ripley) play a big part, and Instagram and WhatsApp serve small brands. Peak moments: CyberDay, Black Friday, Mother’s Day (second Sunday of May), Fiestas Patrias in September and Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Écris ta boutique en espagnol du Chili : bouton (« Comprar ahora ») et libellés du formulaire (Nombre, WhatsApp, Comuna, Calle y número, Depto o casa, Región). L’interface de Zuri est en français ou en anglais.',
        en: 'Write your store in Chilean Spanish: button (“Comprar ahora”) and form labels (Nombre, WhatsApp, Comuna, Calle y número, Depto o casa, Región). Zuri’s dashboard is in French or English.',
      },
      {
        fr: 'Sois honnête sur le paiement : tes prix s’affichent en pesos chiliens, et le paiement en ligne n’est pas encore proposé par Zuri au Chili. Zuri ne prend ni Webpay ni carte pour toi. Si tes clients veulent payer par carte en ligne, dis-leur clairement comment tu encaisses (à la remise, ou par virement sur ton propre compte, en dehors de Zuri).',
        en: 'Be honest about payment: your prices show in Chilean pesos, and online payment is not offered by Zuri in Chile yet. Zuri does not take Webpay or cards for you. If your customers want to pay online by card, tell them clearly how you collect (at handover, or by transfer to your own account, outside Zuri).',
      },
      {
        fr: 'Zuri marche le mieux en vente locale : crée des zones par comuna à Santiago (centre, est, sud, ouest), avec un prix et un délai par zone, et une zone « retrait » si tes clients peuvent passer chercher la commande.',
        en: 'Zuri works best for local sales: create zones by comuna in Santiago (centre, east, south, west), with a price and delay per zone, and a “pickup” zone if customers can collect the order.',
      },
      {
        fr: 'Confirme chaque commande sur WhatsApp avec le total, la comuna et le créneau : tes closers passent la commande en confirmée ou injoignable dans Zuri avant que tu te déplaces.',
        en: 'Confirm each order on WhatsApp with the total, the comuna and the time slot: your closers mark the order as confirmed or unreachable in Zuri before you go out.',
      },
      {
        fr: 'Utilise les popups de Zuri (code contre numéro WhatsApp, offre à la sortie de page) pour construire ta liste de clients, et relance les paniers abandonnés.',
        en: 'Use Zuri’s popups (code for a WhatsApp number, exit offer) to build your customer list, and recover abandoned carts.',
      },
      {
        fr: 'Prépare le CyberDay, la fête des Mères et les Fiestas Patrias avec des packs, un compte à rebours et un code promo. Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok.',
        en: 'Prepare CyberDay, Mother’s Day and Fiestas Patrias with bundles, a countdown and a promo code. Set up your Facebook pixel with the Conversions API and your TikTok pixel.',
      },
    ],
    productIdeas: [
      { fr: 'Vêtements et accessoires de petites marques, souvent vendus sur Instagram.', en: 'Clothing and accessories from small brands, often sold on Instagram.' },
      { fr: 'Chaussures, avec un guide des tailles clair.', en: 'Shoes, with a clear size guide.' },
      { fr: 'Cosmétiques et soins.', en: 'Cosmetics and care products.' },
      { fr: 'Produits gourmands ou artisanaux livrés à Santiago.', en: 'Food treats or handmade products delivered in Santiago.' },
      { fr: 'Décoration et objets pour la maison.', en: 'Home decor and household items.' },
      { fr: 'Cadeaux pour la fête des Mères et Noël.', en: 'Gifts for Mother’s Day and Christmas.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Chili ?', en: 'Can I take online payments with Zuri in Chile?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri au Chili : ni Webpay, ni carte, ni portefeuille. Tu peux encaisser à la livraison si tu livres toi-même ou si ton livreur encaisse et te reverse l’argent. Si tu demandes un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Chile yet: no Webpay, cards or wallets. You can collect on delivery if you deliver yourself or if your courier collects and pays you back. If you ask for a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix au Chili ?', en: 'Which currency are my prices shown in for Chile?' },
        a: {
          fr: 'En pesos chiliens (CLP). Zuri gère cette devise et te la propose quand tu crées ta boutique pour le Chili.',
          en: 'In Chilean pesos (CLP). Zuri supports this currency and suggests it when you create your store for Chile.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il au Chili ?', en: 'Does cash on delivery exist in Chile?' },
        a: {
          fr: 'Il est rare : selon PCMI, il entre dans une catégorie « autres » d’environ 2 % des paiements en ligne. Il reste possible quand tu livres toi-même ou remets la commande en main propre, mais beaucoup de clients s’attendent à payer en ligne.',
          en: 'It is rare: according to PCMI, it falls into an “other” category of about 2% of online payments. It is still possible when you deliver yourself or hand over the order in person, but many customers expect to pay online.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens au Chili ?', en: 'Who is Zuri a good fit for in Chile?' },
        a: {
          fr: 'Pour les petites marques qui vendent sur Instagram et WhatsApp, livrent elles-mêmes ou proposent le retrait, et confirment chaque commande par message. Si ton activité dépend du paiement par carte au moment de la commande, Zuri ne le propose pas encore au Chili.',
          en: 'For small brands that sell on Instagram and WhatsApp, deliver themselves or offer pickup, and confirm each order by message. If your business depends on card payment at checkout, Zuri does not offer it in Chile yet.',
        },
      },
      {
        q: { fr: 'Zuri prend-il une commission sur mes ventes au Chili ?', en: 'Does Zuri take a commission on my sales in Chile?' },
        a: {
          fr: 'Non : 0 % de commission, et Zuri est gratuit pendant le lancement.',
          en: 'No: 0% commission, and Zuri is free during launch.',
        },
      },
    ],
    sources: [
      { label: 'PCMI : radiographie du commerce en ligne au Chili, répartition des moyens de paiement 2024 (janvier 2025)', url: 'https://paymentscmi.com/e-commerce-infographics/2025_PCMI_Chile-Radiografia-Comercio-Electronico_ES.pdf' },
      { label: 'PCMI : tendances des paiements et du commerce en ligne au Chili, Webpay, Khipu, MACH (octobre 2024)', url: 'https://paymentscmi.com/insights/pagos-comercio-electronico-tendencias-chile-2024/' },
      { label: 'Chilexpress : envois avec livraison à domicile, en agence ou en point de dépôt', url: 'https://www.chilexpress.cl/' },
    ],
  },
]

export const DELIVERY_W3_AMERIQUE_SUD: Record<string, L10n> = {
  bresil: {
    fr: 'Au Brésil, les Correios (PAC, SEDEX) couvrent tout le pays et des transporteurs privés comme Jadlog ou Loggi servent les grandes villes. Le paiement à la livraison est rare : le service Pagamento na Entrega des Correios impose un retrait en agence, donc le paiement à la réception marche surtout quand tu livres toi-même.',
    en: 'In Brazil, Correios (PAC, SEDEX) cover the whole country and private carriers such as Jadlog or Loggi serve big cities. Cash on delivery is rare: Correios’ Pagamento na Entrega service requires pickup at a post office, so payment on receipt mostly works when you deliver yourself.',
  },
  argentine: {
    fr: 'En Argentine, Correo Argentino, Andreani et OCA livrent à domicile ou en agence, et des messageries en moto servent les grandes villes. Le paiement à la livraison est minoritaire, mais Correo Argentino liste un service de contrareembolso : vérifie les conditions.',
    en: 'In Argentina, Correo Argentino, Andreani and OCA deliver to the door or to a branch, and motorbike couriers serve big cities. Cash on delivery is a minority, but Correo Argentino lists a contrareembolso service: check the terms.',
  },
  uruguay: {
    fr: 'En Uruguay, le Correo Uruguayo et des agences de colis privées couvrent le pays, avec retrait en agence à l’intérieur. Le paiement à la livraison est rare : il se fait surtout quand le vendeur livre lui-même à Montevideo.',
    en: 'In Uruguay, Correo Uruguayo and private parcel agencies cover the country, with branch pickup inland. Cash on delivery is rare: it mostly happens when sellers deliver themselves in Montevideo.',
  },
  paraguay: {
    fr: 'Au Paraguay, les vendeurs livrent souvent eux-mêmes ou avec des livreurs à moto dans le Grand Asunción, et envoient vers l’intérieur par agence de colis ou compagnie de bus. Le paiement à la réception se pratique surtout pour les ventes locales conclues sur WhatsApp.',
    en: 'In Paraguay, sellers often deliver themselves or with motorbike couriers in Greater Asunción, and ship to the interior through parcel agencies or bus companies. Payment on receipt is mostly used for local sales closed on WhatsApp.',
  },
  bolivie: {
    fr: 'En Bolivie, les vendeurs livrent souvent eux-mêmes ou avec des livreurs à moto en ville, et les colis entre départements voyagent par les compagnies de bus. Le client paie couramment à la réception, en espèces ou par QR.',
    en: 'In Bolivia, sellers often deliver themselves or with motorbike couriers in town, and parcels between departments travel with bus companies. Customers commonly pay on receipt, in cash or by QR.',
  },
  chili: {
    fr: 'Au Chili, Chilexpress, Starken, Blue Express et Correos de Chile livrent à domicile ou en agence dans tout le pays. Le paiement à la livraison y est rare : il n’est possible que si tu livres toi-même ou si ton livreur encaisse.',
    en: 'In Chile, Chilexpress, Starken, Blue Express and Correos de Chile deliver to the door or to a branch across the country. Cash on delivery is rare there: it is only possible if you deliver yourself or your courier collects.',
  },
}

export const CITIES_W3_AMERIQUE_SUD: CityData[] = [
  { slug: 'sao-paulo', name: 'São Paulo', country: 'bresil', big: true, areas: ['Centro', 'Pinheiros', 'Vila Mariana', 'Moema', 'Mooca', 'Tatuapé', 'Santana', 'Butantã', 'Itaquera', 'Guarulhos'], note: { fr: 'Capitale économique du Brésil, São Paulo forme la plus grande agglomération du pays et concentre une grande partie des vendeurs et des acheteurs en ligne.', en: 'Brazil’s economic capital, São Paulo is the country’s largest metro area and home to a large share of online sellers and shoppers.' }, tip: { fr: 'La ville est immense et le trafic dense : découpe par zones (centre, ouest, sud, est, nord) et mets Guarulhos et les autres communes voisines dans une zone à part. Exige toujours le CEP et le complément.', en: 'The city is huge and traffic is heavy: split by zones (centre, west, south, east, north) and put Guarulhos and other nearby towns in a separate zone. Always require the CEP and the complement.' } },
  { slug: 'rio-de-janeiro', name: 'Rio de Janeiro', country: 'bresil', areas: ['Centro', 'Copacabana', 'Ipanema', 'Botafogo', 'Tijuca', 'Barra da Tijuca', 'Méier', 'Madureira', 'Campo Grande', 'Niterói'], note: { fr: 'Deuxième ville du Brésil, Rio de Janeiro est un grand marché pour la mode, la plage et les cosmétiques.', en: 'Brazil’s second city, Rio de Janeiro is a big market for fashion, beachwear and cosmetics.' }, tip: { fr: 'Sépare la Zona Sul, le Centre et la Zona Norte, la Barra et la Zona Oeste, et mets Niterói dans une zone à part, de l’autre côté de la baie.', en: 'Separate the Zona Sul, the Centre and the Zona Norte, Barra and the Zona Oeste, and put Niterói in its own zone, across the bay.' } },
  { slug: 'buenos-aires', name: 'Buenos Aires', country: 'argentine', big: true, areas: ['Palermo', 'Recoleta', 'Belgrano', 'Caballito', 'San Telmo', 'Almagro', 'Villa Urquiza', 'Flores', 'Avellaneda', 'Quilmes'], note: { fr: 'Capitale de l’Argentine, Buenos Aires et son agglomération (AMBA) réunissent une grande partie de la population et des achats en ligne du pays.', en: 'Argentina’s capital, Buenos Aires and its metro area (AMBA) gather a large part of the country’s population and online shopping.' }, tip: { fr: 'Sépare la ville (CABA) des communes du Grand Buenos Aires comme Avellaneda ou Quilmes, avec des prix différents, et demande toujours l’étage et l’appartement (piso y depto).', en: 'Separate the city (CABA) from Greater Buenos Aires towns such as Avellaneda or Quilmes, with different prices, and always ask for the floor and flat (piso y depto).' } },
  { slug: 'cordoba', name: 'Córdoba', country: 'argentine', areas: ['Centro', 'Nueva Córdoba', 'General Paz', 'Alberdi', 'Cerro de las Rosas', 'Alta Córdoba', 'Argüello', 'Villa Belgrano'], note: { fr: 'Deuxième ville d’Argentine, Córdoba est un grand centre universitaire et industriel, avec beaucoup de jeunes acheteurs.', en: 'Argentina’s second city, Córdoba is a major university and industrial centre, with many young shoppers.' }, tip: { fr: 'Nueva Córdoba et le centre concentrent les étudiants : propose une livraison groupée certains jours, et une zone plus chère pour le nord (Argüello, Villa Belgrano).', en: 'Nueva Córdoba and the centre are full of students: offer grouped delivery on set days, and a pricier zone for the north (Argüello, Villa Belgrano).' } },
  { slug: 'montevideo', name: 'Montevideo', country: 'uruguay', big: true, areas: ['Centro', 'Ciudad Vieja', 'Cordón', 'Pocitos', 'Punta Carretas', 'Buceo', 'Malvín', 'Carrasco', 'Prado', 'Ciudad de la Costa'], note: { fr: 'Capitale de l’Uruguay, Montevideo et ses environs concentrent une grande partie de la population et du commerce en ligne du pays.', en: 'Uruguay’s capital, Montevideo and its surroundings concentrate a large share of the country’s population and online commerce.' }, tip: { fr: 'Crée une zone pour les quartiers côtiers (Pocitos, Buceo, Malvín, Carrasco), une pour le centre et une à part pour la Ciudad de la Costa, dans le département de Canelones.', en: 'Create one zone for the coastal districts (Pocitos, Buceo, Malvín, Carrasco), one for the centre and a separate one for Ciudad de la Costa, in Canelones department.' } },
  { slug: 'asuncion', name: 'Asunción', country: 'paraguay', big: true, areas: ['Centro', 'Villa Morra', 'Recoleta', 'Las Mercedes', 'Sajonia', 'Barrio Obrero', 'San Lorenzo', 'Luque', 'Lambaré', 'Fernando de la Mora'], note: { fr: 'Capitale du Paraguay, Asunción forme avec les villes voisines du Grand Asunción le principal marché du pays.', en: 'Paraguay’s capital, Asunción forms with the neighbouring cities of Greater Asunción the country’s main market.' }, tip: { fr: 'Sépare Asunción et les villes du Grand Asunción (San Lorenzo, Luque, Lambaré, Fernando de la Mora) dans tes zones, et demande toujours une référence pour le livreur.', en: 'Separate Asunción from Greater Asunción cities (San Lorenzo, Luque, Lambaré, Fernando de la Mora) in your zones, and always ask for a reference for the courier.' } },
  { slug: 'santa-cruz-de-la-sierra', name: 'Santa Cruz de la Sierra', country: 'bolivie', big: true, areas: ['Centro', 'Equipetrol', 'Urbarí', 'Las Palmas', 'Plan 3000', 'Villa Primero de Mayo', 'Pampa de la Isla', 'Urubó', 'Warnes', 'Montero'], note: { fr: 'Première ville et capitale économique de la Bolivie, Santa Cruz de la Sierra est le principal pôle commercial du pays.', en: 'Bolivia’s largest city and economic capital, Santa Cruz de la Sierra is the country’s main commercial hub.' }, tip: { fr: 'La ville est organisée en anneaux (anillos) : fixe tes prix selon l’anneau, et mets l’Urubó, Warnes et Montero dans des zones à part.', en: 'The city is organised in rings (anillos): set prices by ring, and put Urubó, Warnes and Montero in separate zones.' } },
  { slug: 'la-paz', name: 'La Paz', country: 'bolivie', big: true, areas: ['Centro', 'Sopocachi', 'Miraflores', 'San Pedro', 'Obrajes', 'Calacoto', 'Achumani', 'Villa Fátima', 'El Alto', 'Zona Sur'], note: { fr: 'Siège du gouvernement bolivien, La Paz forme avec El Alto une grande agglomération en altitude, très active sur Facebook et WhatsApp.', en: 'Seat of Bolivia’s government, La Paz forms with El Alto a large high-altitude metro area, very active on Facebook and WhatsApp.' }, tip: { fr: 'Les fortes pentes et les écarts d’altitude rallongent les trajets : sépare le centre, la Zona Sur et El Alto dans tes zones, avec des prix et des délais différents.', en: 'Steep slopes and altitude gaps lengthen trips: split the centre, the Zona Sur and El Alto in your zones, with different prices and delays.' } },
  { slug: 'santiago', name: 'Santiago', country: 'chili', big: true, areas: ['Santiago Centro', 'Providencia', 'Las Condes', 'Ñuñoa', 'Vitacura', 'La Florida', 'Maipú', 'Puente Alto', 'Estación Central', 'San Miguel'], note: { fr: 'Capitale du Chili, Santiago et la région métropolitaine concentrent une grande partie de la population et du commerce en ligne du pays.', en: 'Chile’s capital, Santiago and the metropolitan region concentrate a large share of the country’s population and online commerce.' }, tip: { fr: 'Découpe par comunas : est (Providencia, Las Condes, Vitacura, Ñuñoa), centre, sud (La Florida, Puente Alto) et ouest (Maipú), avec des prix différents. Si tu livres toi-même en voiture, regroupe par secteur et évite les heures de pointe.', en: 'Split by comunas: east (Providencia, Las Condes, Vitacura, Ñuñoa), centre, south (La Florida, Puente Alto) and west (Maipú), with different prices. If you deliver yourself by car, group by area and avoid rush hour.' } },
]
