/**
 * Pages pays « vague 3 », Asie de l’Est et grandes places d’Asie : Japon, Corée du Sud, Taïwan, Singapour, Hong Kong.
 * Marchés où la carte, les portefeuilles mobiles et le virement instantané dominent : le paiement à la livraison y est
 * minoritaire (codRare), sauf à Taïwan où le retrait avec paiement en supérette reste une habitude courante.
 * Mêmes règles que countries.ts : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, faits vérifiés
 * (sources), formulations prudentes.
 * Paiement : prix en devise locale (gérée par Zuri), paiement à la livraison seulement quand le vendeur livre lui-même ou
 * passe par un transporteur ou un point de retrait qui encaisse ; paiement en ligne pas encore proposé dans ces pays.
 * Zuri n’a pas d’intégration LINE ni KakaoTalk : le bouton de la boutique est un bouton WhatsApp.
 */
import type { CountryPage, L10n } from './types'
import type { CityData } from './cities'

export const COUNTRIES_W3_ASIE_EST: CountryPage[] = [
  {
    slug: 'japon',
    iso: 'JP',
    name: { fr: 'Japon', en: 'Japan' },
    inName: 'au Japon',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'JPY', label: { fr: 'yen', en: 'yen' } },
    cities: ['Tokyo', 'Osaka', 'Yokohama', 'Nagoya', 'Fukuoka', 'Sapporo'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: false,
    title: {
      fr: 'Vendre en ligne au Japon : boutique rapide en yens | Zuri',
      en: 'Sell online in Japan: a fast store in yen | Zuri',
    },
    description: {
      fr: 'Vendre en ligne au Japon : boutique rapide sur téléphone, prix en yens, commande en 30 secondes, confirmation par téléphone ou message et zones de livraison.',
      en: 'Sell online in Japan: a fast mobile store, prices in yen, 30 second checkout, order confirmation by phone or message and delivery zones.',
    },
    h1: {
      fr: 'Vendre en ligne au Japon avec une boutique rapide en yens',
      en: 'Sell online in Japan with a fast store in yen',
    },
    intro: {
      fr: 'Au Japon, la carte bancaire domine les achats en ligne, et le paiement à la livraison, le daibiki, reste une option minoritaire mais bien connue, proposée par les grands transporteurs. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en yens, et tu confirmes chaque commande par téléphone ou par message avant l’envoi. Le paiement en ligne n’est pas encore proposé par Zuri au Japon.',
      en: 'In Japan, bank cards lead online shopping, and cash on delivery, called daibiki, is a minority option that people still know well, offered by the big carriers. With Zuri, you build a store that loads fast on phones, your prices show in yen, and you confirm each order by phone or message before shipping. Online payment is not offered by Zuri in Japan yet.',
    },
    market: [
      {
        fr: 'Selon une enquête du ministère des Affaires intérieures et des Communications (MIC) portant sur 2023, 76,7 % des acheteurs en ligne ont payé par carte, 34,7 % au konbini (paiement en supérette avant l’envoi) et 17,8 % à la livraison, contre 20,5 % en 2022 (plusieurs réponses possibles). Le daibiki recule donc, mais il garde une place réelle, surtout chez les clients qui ne veulent pas donner leur carte à une boutique qu’ils ne connaissent pas.',
        en: 'According to a survey by the Ministry of Internal Affairs and Communications (MIC) covering 2023, 76.7% of online shoppers paid by card, 34.7% at a konbini (paying at a convenience store before shipping) and 17.8% on delivery, down from 20.5% in 2022 (several answers allowed). Daibiki is shrinking, but it still holds a real place, mostly with customers who do not want to give their card to a store they do not know.',
      },
      {
        fr: 'Le daibiki est un service des transporteurs. Japan Post le propose aux entreprises et aux vendeurs : le facteur encaisse le montant à la livraison et le reverse sur ton compte, en général environ un jour ouvré après, avec un supplément de 290 yens par colis et des frais de virement. Yamato (Takkyubin Collect) et Sagawa (e-Collect) ont aussi un service contre remboursement, où le client peut, selon le contrat du vendeur, payer par carte à la porte.',
        en: 'Daibiki is a carrier service. Japan Post offers it to businesses and sellers: the postal worker collects the amount on delivery and sends it to your account, usually about one business day later, with a surcharge of 290 yen per parcel plus transfer fees. Yamato (Takkyubin Collect) and Sagawa (e-Collect) also offer cash on delivery, where the customer can, depending on the seller’s contract, pay by card at the door.',
      },
      {
        fr: 'LINE est la messagerie du quotidien au Japon : LY Corporation indique avoir atteint 100 millions d’utilisateurs mensuels dans le pays en décembre 2025. Tes clients voudront souvent t’écrire sur LINE ou sur Instagram. Zuri n’a pas d’intégration LINE : son bouton de contact est un bouton WhatsApp, et la confirmation des commandes se fait par téléphone ou par message.',
        en: 'LINE is Japan’s everyday messaging app: LY Corporation says it reached 100 million monthly users in the country in December 2025. Your customers will often want to message you on LINE or Instagram. Zuri has no LINE integration: its contact button is a WhatsApp button, and orders are confirmed by phone or message.',
      },
      {
        fr: 'Les Japonais ont l’habitude d’une livraison soignée, de créneaux horaires et d’un emballage propre. Les grandes places de marché (Amazon, Rakuten, Yahoo Shopping) et les comptes Instagram de petites marques coexistent. La loi sur les transactions commerciales spécifiées impose aux vendeurs en ligne d’afficher certaines informations (nom, adresse, contact) : renseigne-toi avant de vendre.',
        en: 'Japanese shoppers expect careful delivery, time slots and clean packaging. Big marketplaces (Amazon, Rakuten, Yahoo Shopping) live alongside the Instagram accounts of small brands. The Act on Specified Commercial Transactions requires online sellers to show some details (name, address, contact): check the rules before you sell.',
      },
      {
        fr: 'Les temps forts : la Saint-Valentin et le White Day (14 mars), la Golden Week fin avril et début mai, les cadeaux d’été (ochugen) et de fin d’année (oseibo), les grandes promotions des places de marché et le Black Friday, puis Noël et le Nouvel An.',
        en: 'Key periods: Valentine’s Day and White Day (14 March), Golden Week in late April and early May, summer gifts (ochugen) and year end gifts (oseibo), big marketplace sales and Black Friday, then Christmas and New Year.',
      },
    ],
    tips: [
      {
        fr: 'Sois honnête sur le paiement : avec Zuri au Japon, tes prix s’affichent en yens et le paiement en ligne n’est pas encore proposé. Le paiement à la livraison marche si tu livres toi-même ou si tu passes par un service daibiki de transporteur, qui encaisse et te reverse l’argent. Écris-le clairement sur ta page.',
        en: 'Be honest about payment: with Zuri in Japan, your prices show in yen and online payment is not offered yet. Cash on delivery works if you deliver yourself or use a carrier’s daibiki service, which collects and pays you back. Say so clearly on your page.',
      },
      {
        fr: 'Crée tes zones de livraison dans Zuri : ta ville, ta région, le reste de Honshu, puis Hokkaido, Kyushu et Okinawa avec un frais et un délai à part. Le client voit le vrai prix avant de commander, et tu peux offrir la livraison au-dessus d’un montant.',
        en: 'Set up your delivery zones in Zuri: your city, your region, the rest of Honshu, then Hokkaido, Kyushu and Okinawa with their own fee and delay. Buyers see the real price before ordering, and you can offer free delivery above a set amount.',
      },
      {
        fr: 'Renomme les libellés du formulaire en japonais (nom, code postal, préfecture, adresse, nom de l’immeuble et numéro d’appartement) : les adresses japonaises commencent par le code postal et la préfecture, et un numéro d’appartement manquant fait échouer une livraison.',
        en: 'Rename the form labels in Japanese (name, postcode, prefecture, address, building name and flat number): Japanese addresses start with the postcode and prefecture, and a missing flat number makes a delivery fail.',
      },
      {
        fr: 'Confirme chaque commande avant l’envoi : tes closers reçoivent les commandes dans Zuri, appellent ou écrivent au client, puis les passent en confirmée ou injoignable. Pour un envoi en daibiki, c’est ce qui évite les colis refusés et les frais de retour.',
        en: 'Confirm each order before shipping: your closers get orders in Zuri, call or message the customer, then mark them confirmed or unreachable. For a daibiki shipment, this is what avoids refused parcels and return costs.',
      },
      {
        fr: 'Si tes clients t’écrivent sur LINE ou Instagram, envoie-leur le lien de ta boutique Zuri pour qu’ils commandent en 30 secondes, puis confirme par téléphone ou message. Garde le bouton WhatsApp pour ceux qui l’utilisent.',
        en: 'If customers message you on LINE or Instagram, send them your Zuri store link so they order in 30 seconds, then confirm by phone or message. Keep the WhatsApp button for those who use it.',
      },
      {
        fr: 'Prépare tes packs de 2 ou 3 pièces et ton compte à rebours pour la Saint-Valentin, le White Day et les cadeaux de fin d’année : un pack aide à absorber le supplément daibiki et les frais d’envoi.',
        en: 'Prepare 2 or 3 piece bundles and your countdown timer for Valentine’s Day, White Day and year end gifts: a bundle helps absorb the daibiki surcharge and shipping fees.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et exporte tes commandes confirmées en CSV pour préparer tes bordereaux chez ton transporteur.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and export confirmed orders to CSV to prepare your shipping labels with your carrier.',
      },
    ],
    productIdeas: [
      { fr: 'Cosmétiques et soins de la peau, souvent demandés sur Instagram et TikTok.', en: 'Cosmetics and skin care, often requested on Instagram and TikTok.' },
      { fr: 'Produits d’une diaspora vendus localement : épicerie, tissus, cosmétiques venus d’Afrique, d’Asie du Sud-Est ou d’Amérique latine.', en: 'Diaspora products sold locally: groceries, fabrics, cosmetics from Africa, Southeast Asia or Latin America.' },
      { fr: 'Vêtements et accessoires de petites marques, vendus en séries limitées.', en: 'Clothes and accessories from small brands, sold in limited runs.' },
      { fr: 'Coffrets cadeaux pour la Saint-Valentin, le White Day et la fin d’année.', en: 'Gift sets for Valentine’s Day, White Day and year end.' },
      { fr: 'Accessoires pour téléphone et petits objets de bureau.', en: 'Phone accessories and small desk items.' },
      { fr: 'Articles faits main et produits artisanaux vendus en direct.', en: 'Handmade items and craft products sold direct.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri au Japon ?', en: 'Can I take online payments with Zuri in Japan?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri au Japon : ni carte, ni paiement au konbini, ni portefeuille comme PayPay. Tu peux encaisser à la livraison si tu livres toi-même ou si tu passes par un service daibiki de transporteur. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Japan yet: no cards, no konbini payment, no wallet such as PayPay. You can collect on delivery if you deliver yourself or use a carrier’s daibiki service. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En yens (JPY), sans centimes, comme les Japonais en ont l’habitude. Zuri gère le yen quand tu crées ta boutique pour le Japon.',
          en: 'In yen (JPY), without decimals, as Japanese shoppers expect. Zuri supports the yen when you create your store for Japan.',
        },
      },
      {
        q: { fr: 'Le paiement à la livraison existe-t-il encore au Japon ?', en: 'Does cash on delivery still exist in Japan?' },
        a: {
          fr: 'Oui, mais il est minoritaire : la carte domine et la part du daibiki baisse d’une année sur l’autre. Japan Post, Yamato et Sagawa proposent toujours un service contre remboursement aux vendeurs. Compare les frais et les conditions avant de choisir.',
          en: 'Yes, but it is a minority option: cards lead and daibiki’s share falls year after year. Japan Post, Yamato and Sagawa still offer cash on delivery to sellers. Compare fees and terms before choosing.',
        },
      },
      {
        q: { fr: 'Mes clients utilisent LINE : est-ce que Zuri s’y connecte ?', en: 'My customers use LINE: does Zuri connect to it?' },
        a: {
          fr: 'Non, Zuri n’a pas d’intégration LINE. Tu peux partager le lien de ta boutique sur LINE, et tes closers confirment les commandes par téléphone ou par message. Le bouton de contact de la boutique est un bouton WhatsApp.',
          en: 'No, Zuri has no LINE integration. You can share your store link on LINE, and your closers confirm orders by phone or message. The store’s contact button is a WhatsApp button.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en japonais ?', en: 'Can I write my store in Japanese?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, texte du bouton d’achat et libellés du formulaire peuvent être écrits en japonais. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button text and form labels can be written in Japanese. Zuri’s admin interface itself is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Guide des paiements en ligne au Japon, d’après l’enquête du ministère des Affaires intérieures et des Communications (données 2023)', url: 'https://stripe.com/en-jp/resources/more/ecommerce-payments-101' },
      { label: 'Japan Post : service daibiki (contre remboursement), conditions et frais', url: 'https://www.post.japanpost.jp/service/send/domestic/option/daibiki/' },
      { label: 'Ecnomikata : comparatif des services daibiki de Yamato, Sagawa et Japan Post (janvier 2022)', url: 'https://ecnomikata.com/ecnews/marketing/33340/' },
      { label: 'LY Corporation : historique, LINE atteint 100 millions d’utilisateurs mensuels au Japon (décembre 2025)', url: 'https://www.lycorp.co.jp/en/company/history/lycorp/' },
    ],
  },
  {
    slug: 'coree-du-sud',
    iso: 'KR',
    name: { fr: 'Corée du Sud', en: 'South Korea' },
    inName: 'en Corée du Sud',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'KRW', label: { fr: 'won sud-coréen', en: 'South Korean won' } },
    cities: ['Séoul', 'Busan', 'Incheon', 'Daegu', 'Daejeon', 'Gwangju'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne en Corée du Sud : boutique en wons | Zuri',
      en: 'Sell online in South Korea: a fast store in won | Zuri',
    },
    description: {
      fr: 'Vendre en ligne en Corée du Sud : boutique rapide sur téléphone, prix en wons, commande en 30 secondes, confirmation par téléphone ou message, livraison locale.',
      en: 'Sell online in South Korea: a fast mobile store, prices in won, 30 second checkout, order confirmation by phone or message, local delivery.',
    },
    h1: {
      fr: 'Vendre en ligne en Corée du Sud avec une boutique rapide',
      en: 'Sell online in South Korea with a fast store',
    },
    intro: {
      fr: 'En Corée du Sud, presque tout se paie par carte ou portefeuille mobile, et le paiement à la livraison est très rare. Zuri a du sens pour un vendeur qui livre lui-même, qui remet les commandes en main propre ou qui vend à une communauté qui le connaît. Tes prix s’affichent en wons. Le paiement en ligne n’est pas encore proposé par Zuri en Corée du Sud.',
      en: 'In South Korea, almost everything is paid by card or mobile wallet, and cash on delivery is very rare. Zuri makes sense for a seller who delivers in person, hands orders over directly or sells to a community that knows them. Your prices show in won. Online payment is not offered by Zuri in South Korea yet.',
    },
    market: [
      {
        fr: 'Selon GlobalData, les cartes représentaient 54,3 % des paiements du commerce en ligne sud-coréen en 2023, et l’argent liquide seulement environ 2 %. Les portefeuilles locaux, comme Kakao Pay, Naver Pay ou Toss, couvrent une grande partie du reste. Le paiement à la livraison du prix de l’article est donc marginal : la plupart des clients s’attendent à payer en ligne au moment de la commande.',
        en: 'According to GlobalData, cards made up 54.3% of South Korean e-commerce payments in 2023, and cash only about 2%. Local wallets such as Kakao Pay, Naver Pay or Toss cover much of the rest. Paying for the item on delivery is therefore marginal: most customers expect to pay online when they order.',
      },
      {
        fr: 'Le commerce en ligne est dominé par deux acteurs, Coupang et Naver, que la presse économique décrit comme loin devant leurs concurrents. Coupang a habitué les clients à une livraison très rapide avec son propre réseau logistique. Pour une petite boutique, il est difficile de lutter sur la vitesse : mise plutôt sur un produit à part, une relation directe et une communauté.',
        en: 'E-commerce is led by two players, Coupang and Naver, which business media describe as far ahead of their rivals. Coupang has taught customers to expect very fast delivery through its own logistics network. A small store will struggle to compete on speed: focus on a distinctive product, a direct relationship and a community.',
      },
      {
        fr: 'KakaoTalk est la messagerie de presque tous les Sud-Coréens, et Kakao y fait aussi du commerce avec sa fonction Cadeaux. Tes clients voudront souvent t’écrire sur KakaoTalk ou Instagram. Zuri n’a pas d’intégration KakaoTalk : son bouton de contact est un bouton WhatsApp, et la confirmation se fait par téléphone ou par message.',
        en: 'KakaoTalk is the messaging app of almost every South Korean, and Kakao also runs commerce inside it with its Gifts feature. Your customers will often want to message you on KakaoTalk or Instagram. Zuri has no KakaoTalk integration: its contact button is a WhatsApp button, and confirmation happens by phone or message.',
      },
      {
        fr: 'Les colis passent surtout par de grands transporteurs comme CJ Logistics, Hanjin, Lotte Global Logistics et la poste coréenne, tandis que Coupang livre avec son propre réseau. Ces services encaissent rarement le prix de l’article à la porte : si tu veux être payé à la livraison, c’est en général toi qui livres ou qui remets la commande.',
        en: 'Parcels mostly go through big carriers such as CJ Logistics, Hanjin, Lotte Global Logistics and Korea Post, while Coupang delivers with its own network. These services rarely collect the item price at the door: if you want to be paid on delivery, you usually deliver or hand over the order yourself.',
      },
      {
        fr: 'Les temps forts : le Nouvel An lunaire (Seollal) et Chuseok, avec leurs coffrets cadeaux, la Saint-Valentin, le White Day et le Pepero Day (11 novembre), le Black Friday et la Korea Sale Festa, puis Noël.',
        en: 'Key periods: Lunar New Year (Seollal) and Chuseok, with their gift sets, Valentine’s Day, White Day and Pepero Day (11 November), Black Friday and the Korea Sale Festa, then Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Dis clairement comment on paie : avec Zuri en Corée du Sud, tes prix s’affichent en wons et le paiement en ligne n’est pas encore proposé. Le paiement à la livraison ne marche que si tu livres toi-même ou remets la commande en main propre. Si tu demandes un virement, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'Say clearly how people pay: with Zuri in South Korea, your prices show in won and online payment is not offered yet. Cash on delivery only works if you deliver yourself or hand the order over in person. If you ask for a bank transfer, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Crée des zones de livraison courtes dans Zuri : ton quartier, ta ville, puis les villes voisines, avec un prix et un délai pour chacune. Ajoute une option de retrait chez toi ou dans un lieu fixe pour les clients qui préfèrent passer prendre leur commande.',
        en: 'Set up short delivery zones in Zuri: your district, your city, then nearby cities, each with a price and delay. Add a pickup option at your place or at a fixed spot for customers who prefer to collect their order.',
      },
      {
        fr: 'Renomme les libellés du formulaire en coréen (nom, numéro de téléphone, adresse, numéro d’immeuble et d’appartement) : en Corée, beaucoup de gens vivent en grands ensembles, et le numéro de bâtiment et d’appartement est indispensable.',
        en: 'Rename the form labels in Korean (name, phone number, address, building and flat number): in Korea many people live in large apartment complexes, and the building and flat number are essential.',
      },
      {
        fr: 'Si tes clients t’écrivent sur KakaoTalk ou Instagram, envoie-leur le lien de ta boutique pour qu’ils commandent en 30 secondes, puis confirme par téléphone ou message. Tes closers passent chaque commande en confirmée ou injoignable dans Zuri.',
        en: 'If customers message you on KakaoTalk or Instagram, send them your store link so they order in 30 seconds, then confirm by phone or message. Your closers mark each order confirmed or unreachable in Zuri.',
      },
      {
        fr: 'Pour une communauté (étudiants étrangers, diaspora, club ou quartier), regroupe les commandes avec un compte à rebours et livre à jour fixe : tu remets tout en une tournée et tu encaisses à la remise.',
        en: 'For a community (international students, a diaspora, a club or a neighbourhood), group orders with a countdown timer and deliver on a fixed day: you hand everything over in one round and collect on handover.',
      },
      {
        fr: 'Prépare des packs de 2 ou 3 pièces pour Seollal, Chuseok et le Pepero Day : les coffrets cadeaux font partie des habitudes de ces fêtes.',
        en: 'Prepare 2 or 3 piece bundles for Seollal, Chuseok and Pepero Day: gift sets are part of these holidays.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri pour que tes pubs Instagram et TikTok apprennent à partir des vraies commandes.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri so your Instagram and TikTok ads learn from real orders.',
      },
    ],
    productIdeas: [
      { fr: 'Produits d’une diaspora vendus localement : épicerie africaine, asiatique ou latino, cosmétiques pour cheveux texturés.', en: 'Diaspora products sold locally: African, Asian or Latin groceries, cosmetics for textured hair.' },
      { fr: 'Pâtisseries, plats et produits faits maison livrés dans ton quartier.', en: 'Pastries, meals and homemade products delivered in your neighbourhood.' },
      { fr: 'Vêtements et accessoires de petites marques, vendus sur Instagram.', en: 'Clothes and accessories from small brands, sold on Instagram.' },
      { fr: 'Coffrets cadeaux pour Seollal, Chuseok et la Saint-Valentin.', en: 'Gift sets for Seollal, Chuseok and Valentine’s Day.' },
      { fr: 'Fleurs et objets de décoration livrés en main propre.', en: 'Flowers and home decor delivered by hand.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri en Corée du Sud ?', en: 'Can I take online payments with Zuri in South Korea?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri en Corée du Sud : ni carte, ni Kakao Pay, ni Naver Pay, ni Toss. Tu peux encaisser à la livraison si tu livres toi-même ou remets la commande en main propre, mais c’est peu courant dans le pays. Si tu demandes un virement ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in South Korea yet: no cards, no Kakao Pay, no Naver Pay, no Toss. You can collect on delivery if you deliver yourself or hand over the order in person, but this is uncommon in the country. If you ask for a transfer or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En wons sud-coréens (KRW), sans centimes. Zuri gère le won quand tu crées ta boutique pour la Corée du Sud.',
          en: 'In South Korean won (KRW), without decimals. Zuri supports the won when you create your store for South Korea.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens en Corée du Sud ?', en: 'Who does Zuri make sense for in South Korea?' },
        a: {
          fr: 'Pour le vendeur qui livre lui-même dans sa ville, qui fait du retrait chez lui ou de la remise en main propre, et pour les communautés qui commandent à un vendeur qu’elles connaissent. Si tes clients attendent de payer par carte en ligne, Zuri ne le propose pas encore en Corée du Sud.',
          en: 'For sellers who deliver themselves in their city, offer pickup at home or hand orders over in person, and for communities ordering from a seller they know. If your customers expect to pay by card online, Zuri does not offer it in South Korea yet.',
        },
      },
      {
        q: { fr: 'Zuri fonctionne-t-il avec KakaoTalk ?', en: 'Does Zuri work with KakaoTalk?' },
        a: {
          fr: 'Zuri n’a pas d’intégration KakaoTalk. Tu peux partager le lien de ta boutique dans tes conversations KakaoTalk, et confirmer les commandes par téléphone ou par message. Le bouton de contact de la boutique est un bouton WhatsApp.',
          en: 'Zuri has no KakaoTalk integration. You can share your store link in your KakaoTalk chats and confirm orders by phone or message. The store’s contact button is a WhatsApp button.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en coréen ?', en: 'Can I write my store in Korean?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, texte du bouton d’achat et libellés du formulaire peuvent être écrits en coréen. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button text and form labels can be written in Korean. Zuri’s admin interface itself is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'GlobalData : les cartes en tête des paiements du e-commerce en Corée du Sud (données 2023, mai 2024)', url: 'https://www.globaldata.com/media/banking/payment-cards-continue-to-lead-e-commerce-payments-in-south-korea-with-54-share-reveals-globaldata/' },
      { label: 'Guide des paiements en Corée du Sud : Kakao Pay, Naver Pay, Toss et virements', url: 'https://stripe.com/resources/more/payments-in-south-korea' },
      { label: 'KED Global : Coupang et Naver, les deux leaders du e-commerce coréen (janvier 2025)', url: 'https://www.kedglobal.com/newsView/ked202501210003' },
      { label: 'Kakao : résultats du troisième trimestre 2025, commerce et fonction Cadeaux de KakaoTalk', url: 'https://www.kakaocorp.com/page/detail/11812?lang=ENG' },
      { label: 'The Korea Times : CJ Logistics et la montée de la logistique de Coupang (août 2023)', url: 'https://www.koreatimes.co.kr/business/companies/20230818/cj-logistics-loses-market-share-as-coupang-surges' },
    ],
  },
  {
    slug: 'taiwan',
    iso: 'TW',
    name: { fr: 'Taïwan', en: 'Taiwan' },
    inName: 'à Taïwan',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'TWD', label: { fr: 'nouveau dollar de Taïwan', en: 'New Taiwan dollar' } },
    cities: ['Taipei', 'Kaohsiung', 'Taichung', 'Tainan', 'Nouveau Taipei', 'Taoyuan'],
    mobileMoney: [],
    zuriPsps: [],
    title: {
      fr: 'Vendre en ligne à Taïwan : boutique rapide en dollars | Zuri',
      en: 'Sell online in Taiwan: a fast store in TWD | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Taïwan : boutique rapide sur téléphone, prix en nouveaux dollars de Taïwan, commande en 30 secondes, confirmation et retrait en supérette.',
      en: 'Sell online in Taiwan: a fast mobile store, prices in New Taiwan dollars, 30 second checkout, order confirmation and convenience store pickup.',
    },
    h1: {
      fr: 'Vendre en ligne à Taïwan avec une boutique rapide',
      en: 'Sell online in Taiwan with a fast store',
    },
    intro: {
      fr: 'À Taïwan, la carte et les portefeuilles mobiles mènent les achats en ligne, mais une habitude reste forte : récupérer son colis en supérette, chez 7-Eleven ou FamilyMart, et payer au comptoir au moment du retrait. Avec Zuri, tu montes une boutique rapide sur téléphone, tes prix s’affichent en nouveaux dollars de Taïwan, et tu confirmes chaque commande avant l’envoi. Le paiement en ligne n’est pas encore proposé par Zuri à Taïwan.',
      en: 'In Taiwan, cards and mobile wallets lead online shopping, but one habit stays strong: picking up a parcel at a convenience store, 7-Eleven or FamilyMart, and paying at the counter on pickup. With Zuri, you build a store that loads fast on phones, your prices show in New Taiwan dollars, and you confirm each order before shipping. Online payment is not offered by Zuri in Taiwan yet.',
    },
    market: [
      {
        fr: 'Selon des données Worldpay reprises par Antom, la carte représente environ 39 % de la valeur des achats en ligne à Taïwan en 2025, les portefeuilles mobiles (LINE Pay, JKOPay, Apple Pay) environ 34 %, et les paiements en espèces (paiement en supérette, retrait avec paiement, paiement à la livraison) environ 15 %. Ces paiements en espèces reculent, mais ils restent une vraie habitude, surtout pour les petites boutiques et la vente sur les réseaux.',
        en: 'According to Worldpay data quoted by Antom, cards make up about 39% of online purchase value in Taiwan in 2025, mobile wallets (LINE Pay, JKOPay, Apple Pay) about 34%, and cash payments (paying at a convenience store, pickup with payment, cash on delivery) about 15%. These cash payments are shrinking, but they remain a real habit, especially for small stores and social selling.',
      },
      {
        fr: 'Les supérettes sont au cœur de la livraison. FamilyMart propose depuis 2018 un envoi de magasin à magasin avec paiement au retrait pensé pour les particuliers : pas de contrat, le vendeur indique son compte de réception, le client paie au comptoir et l’argent est ensuite reversé au vendeur. 7-Eleven a aussi ses services d’envoi entre magasins. Vérifie les tarifs, les plafonds et les délais de reversement actuels avant de t’engager.',
        en: 'Convenience stores are at the heart of delivery. Since 2018 FamilyMart has offered store to store shipping with payment on pickup designed for individuals: no contract, the seller gives a receiving account, the customer pays at the counter and the money is then paid out to the seller. 7-Eleven also has store to store shipping services. Check current fees, caps and payout times before you commit.',
      },
      {
        fr: 'LINE est la messagerie de Taïwan : selon le rapport Internet de Taïwan 2025 (TWNIC), 80,10 % de la population la désigne comme sa messagerie la plus utilisée. Tes clients voudront souvent t’écrire sur LINE, Facebook ou Instagram. Zuri n’a pas d’intégration LINE : son bouton de contact est un bouton WhatsApp, et la confirmation se fait par téléphone ou par message.',
        en: 'LINE is Taiwan’s messaging app: according to the 2025 Taiwan Internet Report (TWNIC), 80.10% of the population names it as their most used messaging app. Your customers will often want to message you on LINE, Facebook or Instagram. Zuri has no LINE integration: its contact button is a WhatsApp button, and confirmation happens by phone or message.',
      },
      {
        fr: 'Les grandes places de marché comme Shopee, momo ou PChome ont habitué les clients à commander sur téléphone et à choisir le retrait en supérette. Les adresses se donnent avec la ville, le district, la rue, la ruelle et l’étage. Les îles extérieures comme Penghu, Kinmen ou Matsu demandent plus de délai.',
        en: 'Big marketplaces such as Shopee, momo or PChome have taught customers to order on their phones and choose convenience store pickup. Addresses are given with the city, district, street, lane and floor. Outlying islands such as Penghu, Kinmen or Matsu take longer.',
      },
      {
        fr: 'Les temps forts : le Nouvel An lunaire, la Saint-Valentin, la fête des Mères, les promotions du 18 juin et du 11 novembre (Double 11), la fête de la mi-automne, puis le 12 décembre et Noël.',
        en: 'Key periods: Lunar New Year, Valentine’s Day, Mother’s Day, the June 18 and November 11 (Double 11) sales, the Mid-Autumn Festival, then December 12 and Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Sois clair sur le paiement : avec Zuri à Taïwan, tes prix s’affichent en nouveaux dollars de Taïwan et le paiement en ligne n’est pas encore proposé. Le client paie à la livraison si tu livres toi-même, ou au retrait si tu envoies par un service de supérette avec paiement au comptoir. Écris-le sur ta page.',
        en: 'Be clear about payment: with Zuri in Taiwan, your prices show in New Taiwan dollars and online payment is not offered yet. Customers pay on delivery if you deliver yourself, or on pickup if you ship through a convenience store service with payment at the counter. Say so on your page.',
      },
      {
        fr: 'Renomme les libellés du formulaire en chinois traditionnel et ajoute un champ « supérette de retrait (enseigne et nom du magasin) » pour les clients qui préfèrent retirer leur colis.',
        en: 'Rename the form labels in Traditional Chinese and add a “pickup store (chain and store name)” field for customers who prefer to collect their parcel.',
      },
      {
        fr: 'Crée tes zones de livraison dans Zuri : livraison par toi dans ta ville, envoi en supérette pour le reste de l’île, et une zone à part pour les îles extérieures. Tu peux offrir la livraison au-dessus d’un montant.',
        en: 'Set up your delivery zones in Zuri: your own delivery in your city, convenience store shipping for the rest of the island, and a separate zone for the outlying islands. You can offer free delivery above a set amount.',
      },
      {
        fr: 'Confirme chaque commande avant l’envoi : tes closers reçoivent les commandes dans Zuri, appellent ou écrivent au client, puis les passent en confirmée ou injoignable. Un colis non retiré en supérette revient, et le retour peut te coûter.',
        en: 'Confirm each order before shipping: your closers get orders in Zuri, call or message the customer, then mark them confirmed or unreachable. A parcel nobody picks up at the store comes back, and the return can cost you.',
      },
      {
        fr: 'Si tes clients t’écrivent sur LINE, envoie-leur le lien de ta boutique pour qu’ils commandent en 30 secondes, puis confirme par message. Le formulaire est plus fiable qu’une adresse recopiée à la main dans une conversation.',
        en: 'If customers message you on LINE, send them your store link so they order in 30 seconds, then confirm by message. The form is more reliable than an address copied by hand from a chat.',
      },
      {
        fr: 'Prépare tes packs, tes codes promo et ton compte à rebours pour le Double 11 et la mi-automne, et utilise la relance des paniers abandonnés pendant ces périodes chargées.',
        en: 'Prepare bundles, promo codes and your countdown timer for Double 11 and the Mid-Autumn Festival, and use abandoned cart recovery during these busy periods.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et exporte tes commandes confirmées en CSV pour préparer tes envois.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and export confirmed orders to CSV to prepare your shipments.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau et cosmétiques, souvent demandés sur Instagram et Facebook.', en: 'Skin care and cosmetics, often requested on Instagram and Facebook.' },
      { fr: 'Vêtements et accessoires de petites marques, vendus en direct.', en: 'Clothes and accessories from small brands, sold direct.' },
      { fr: 'Coffrets cadeaux et douceurs pour la fête de la mi-automne et le Nouvel An lunaire.', en: 'Gift sets and treats for the Mid-Autumn Festival and Lunar New Year.' },
      { fr: 'Produits d’une diaspora vendus localement : épicerie d’Asie du Sud-Est, cosmétiques, tissus.', en: 'Diaspora products sold locally: Southeast Asian groceries, cosmetics, fabrics.' },
      { fr: 'Accessoires pour téléphone et petits gadgets du quotidien.', en: 'Phone accessories and small everyday gadgets.' },
      { fr: 'Articles pour animaux de compagnie.', en: 'Pet supplies.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri à Taïwan ?', en: 'Can I take online payments with Zuri in Taiwan?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri à Taïwan : ni carte, ni LINE Pay, ni JKOPay. Tu peux être payé à la livraison si tu livres toi-même, ou au retrait si tu passes par un service de supérette qui encaisse au comptoir et te reverse l’argent. Si tu demandes un virement, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Taiwan yet: no cards, no LINE Pay, no JKOPay. You can be paid on delivery if you deliver yourself, or on pickup if you use a convenience store service that collects at the counter and pays you back. If you ask for a transfer, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En nouveaux dollars de Taïwan (TWD). Zuri gère cette devise quand tu crées ta boutique pour Taïwan.',
          en: 'In New Taiwan dollars (TWD). Zuri supports this currency when you create your store for Taiwan.',
        },
      },
      {
        q: { fr: 'Le retrait avec paiement en supérette marche-t-il avec Zuri ?', en: 'Does convenience store pickup with payment work with Zuri?' },
        a: {
          fr: 'Zuri n’est pas relié aux supérettes : tu reçois la commande dans Zuri, puis tu crées toi-même l’envoi auprès du service de supérette que tu choisis. Le client retire et paie au comptoir, et l’argent t’est reversé selon les conditions de ce service.',
          en: 'Zuri is not connected to the convenience stores: you get the order in Zuri, then create the shipment yourself with the store service you choose. The customer picks up and pays at the counter, and the money is paid out to you under that service’s terms.',
        },
      },
      {
        q: { fr: 'Mes clients utilisent LINE : est-ce que Zuri s’y connecte ?', en: 'My customers use LINE: does Zuri connect to it?' },
        a: {
          fr: 'Non, Zuri n’a pas d’intégration LINE. Tu peux partager le lien de ta boutique sur LINE, et confirmer les commandes par téléphone ou par message. Le bouton de contact de la boutique est un bouton WhatsApp.',
          en: 'No, Zuri has no LINE integration. You can share your store link on LINE and confirm orders by phone or message. The store’s contact button is a WhatsApp button.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en chinois traditionnel ?', en: 'Can I write my store in Traditional Chinese?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, texte du bouton d’achat et libellés du formulaire peuvent être écrits en chinois traditionnel. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button text and form labels can be written in Traditional Chinese. Zuri’s admin interface itself is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Antom : moyens de paiement à Taïwan, d’après des données Worldpay (2025)', url: 'https://www.antom.com/markets/taiwan' },
      { label: 'Airwallex : le paiement en supérette, deuxième moyen de paiement en ligne à Taïwan après la carte', url: 'https://www.airwallex.com/docs/payments/payment-methods/apac/taiwan-convenience-stores' },
      { label: 'Business Next : FamilyMart lance l’envoi de magasin à magasin avec paiement au retrait pour les particuliers (mars 2018)', url: 'https://www.bnext.com.tw/article/48372/familymart-launch-new-cash-flow-service-for-seller-and-buyer' },
      { label: 'TWNIC : rapport Internet de Taïwan 2025, messageries les plus utilisées', url: 'https://report.twnic.tw/2025/en/TrendAnalysis_globalCompetitiveness.html' },
    ],
  },
  {
    slug: 'singapour',
    iso: 'SG',
    name: { fr: 'Singapour', en: 'Singapore' },
    inName: 'à Singapour',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'SGD', label: { fr: 'dollar de Singapour', en: 'Singapore dollar' } },
    cities: ['Singapour', 'Jurong', 'Tampines', 'Woodlands'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne à Singapour : boutique rapide en SGD | Zuri',
      en: 'Sell online in Singapore: a fast store in SGD | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Singapour : boutique rapide sur téléphone, prix en dollars de Singapour, commande en 30 secondes, commandes WhatsApp et livraison locale.',
      en: 'Sell online in Singapore: a fast mobile store, prices in Singapore dollars, 30 second checkout, WhatsApp orders and local delivery.',
    },
    h1: {
      fr: 'Vendre en ligne à Singapour avec une boutique rapide',
      en: 'Sell online in Singapore with a fast store',
    },
    intro: {
      fr: 'À Singapour, les achats en ligne se paient surtout par carte, portefeuille mobile ou PayNow, et le paiement à la livraison reste minoritaire. Zuri a du sens pour le vendeur qui livre lui-même dans la cité-État, qui vend par WhatsApp et Instagram ou qui sert une communauté. Tes prix s’affichent en dollars de Singapour. Le paiement en ligne n’est pas encore proposé par Zuri à Singapour.',
      en: 'In Singapore, online purchases are mostly paid by card, mobile wallet or PayNow, and cash on delivery remains a minority option. Zuri makes sense for sellers who deliver themselves across the city state, sell through WhatsApp and Instagram or serve a community. Your prices show in Singapore dollars. Online payment is not offered by Zuri in Singapore yet.',
    },
    market: [
      {
        fr: 'Selon GlobalData, les cartes représentaient 40,1 % de la valeur des paiements en ligne à Singapour en 2023, les virements 15,5 %, et le paiement à la livraison un peu plus de 5 %. Des données Worldpay reprises par Antom placent les portefeuilles mobiles en tête en 2025, autour de 40 %. Le paiement à la livraison existe donc, mais il est loin derrière.',
        en: 'According to GlobalData, cards made up 40.1% of online payment value in Singapore in 2023, bank transfers 15.5%, and cash on delivery a little over 5%. Worldpay data quoted by Antom put mobile wallets first in 2025, at around 40%. Cash on delivery exists, but it is far behind.',
      },
      {
        fr: 'PayNow permet d’envoyer de l’argent instantanément avec un simple numéro de téléphone, un numéro d’identité ou le numéro d’entreprise (UEN), gratuitement pour les particuliers, via la plupart des banques et plusieurs portefeuilles. Beaucoup de petits vendeurs sur les réseaux se font payer ainsi à la commande ou à la remise : si tu le fais, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'PayNow lets people send money instantly with just a phone number, an ID number or a business number (UEN), free for individuals, through most banks and several wallets. Many small social sellers get paid this way when the order is placed or handed over: if you do so, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Shopee et Lazada sont les grandes places de marché, et les clients ont l’habitude de livraisons rapides et de points de retrait ou de casiers. Singapour est petite et dense : un vendeur peut livrer lui-même toute l’île en voiture ou à vélo, ou proposer la remise près d’une station de MRT.',
        en: 'Shopee and Lazada are the big marketplaces, and customers are used to fast delivery and pickup points or lockers. Singapore is small and dense: a seller can deliver the whole island by car or bike, or offer handover near an MRT station.',
      },
      {
        fr: 'WhatsApp, Instagram, Facebook et TikTok sont très utilisés pour la vente directe, et Carousell sert beaucoup aux ventes entre particuliers. L’anglais est la langue commune du commerce, mais tu peux aussi écrire en chinois, en malais ou en tamoul selon ta clientèle.',
        en: 'WhatsApp, Instagram, Facebook and TikTok are widely used for direct selling, and Carousell is popular for peer to peer sales. English is the common language of trade, but you can also write in Chinese, Malay or Tamil depending on your customers.',
      },
      {
        fr: 'Les temps forts : le Nouvel An chinois, Hari Raya, Deepavali, les promotions des dates doubles (9.9, 11.11, 12.12), le Black Friday et Noël.',
        en: 'Key periods: Chinese New Year, Hari Raya, Deepavali, double date sales (9.9, 11.11, 12.12), Black Friday and Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Sois honnête sur le paiement : avec Zuri à Singapour, tes prix s’affichent en dollars de Singapour et le paiement en ligne n’est pas encore proposé. Le client paie à la livraison si tu livres toi-même ou à la remise en main propre. Écris-le clairement sur ta page.',
        en: 'Be honest about payment: with Zuri in Singapore, your prices show in Singapore dollars and online payment is not offered yet. Customers pay on delivery if you deliver yourself, or on handover in person. Say so clearly on your page.',
      },
      {
        fr: 'Crée tes zones de livraison dans Zuri par grande région (Centre, Est, Ouest, Nord, Nord-Est), avec un prix et un créneau pour chacune, et offre la livraison au-dessus d’un montant.',
        en: 'Set up your delivery zones in Zuri by broad region (Central, East, West, North, North-East), each with a price and time slot, and offer free delivery above a set amount.',
      },
      {
        fr: 'Ajoute dans le formulaire les champs « numéro de bloc, étage et unité » et « code postal » : à Singapour, une adresse de HDB sans le numéro d’unité fait échouer la livraison.',
        en: 'Add “block number, floor and unit” and “postcode” fields to the form: in Singapore, an HDB address without the unit number makes delivery fail.',
      },
      {
        fr: 'Garde le bouton WhatsApp bien visible : beaucoup de clients posent une question avant de commander. Tes closers confirment ensuite chaque commande et la passent en confirmée ou injoignable dans Zuri.',
        en: 'Keep the WhatsApp button clearly visible: many customers ask a question before ordering. Your closers then confirm each order and mark it confirmed or unreachable in Zuri.',
      },
      {
        fr: 'Utilise les popups marketing : un code promo contre le numéro WhatsApp pour construire ta liste, et la relance des paniers abandonnés pendant les dates doubles.',
        en: 'Use marketing popups: a promo code in exchange for a WhatsApp number to build your list, and abandoned cart recovery during double date sales.',
      },
      {
        fr: 'Prépare tes packs de 2 ou 3 pièces et ton compte à rebours pour le Nouvel An chinois, Hari Raya et Deepavali.',
        en: 'Prepare 2 or 3 piece bundles and your countdown timer for Chinese New Year, Hari Raya and Deepavali.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri pour que tes pubs apprennent à partir des vraies commandes.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri so your ads learn from real orders.',
      },
    ],
    productIdeas: [
      { fr: 'Pâtisseries, plats et produits faits maison livrés dans ton quartier.', en: 'Pastries, meals and homemade products delivered in your neighbourhood.' },
      { fr: 'Produits d’une diaspora vendus localement : épicerie, tissus, cosmétiques venus d’Afrique, d’Asie du Sud ou des Philippines.', en: 'Diaspora products sold locally: groceries, fabrics, cosmetics from Africa, South Asia or the Philippines.' },
      { fr: 'Vêtements modestes et tenues de fête pour Hari Raya et Deepavali.', en: 'Modest wear and festive outfits for Hari Raya and Deepavali.' },
      { fr: 'Coffrets cadeaux pour le Nouvel An chinois.', en: 'Gift sets for Chinese New Year.' },
      { fr: 'Soins de la peau et cosmétiques de petites marques.', en: 'Skin care and cosmetics from small brands.' },
      { fr: 'Fleurs et cadeaux livrés le jour même dans l’île.', en: 'Flowers and gifts delivered the same day across the island.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri à Singapour ?', en: 'Can I take online payments with Zuri in Singapore?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri à Singapour : ni carte, ni PayNow, ni portefeuille. Tu peux encaisser à la livraison si tu livres toi-même ou à la remise en main propre, mais c’est minoritaire dans le pays. Si tu demandes un paiement PayNow ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Singapore yet: no cards, no PayNow, no wallets. You can collect on delivery if you deliver yourself or on handover in person, but this is a minority option in the country. If you ask for a PayNow payment or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars de Singapour (SGD). Zuri gère cette devise quand tu crées ta boutique pour Singapour.',
          en: 'In Singapore dollars (SGD). Zuri supports this currency when you create your store for Singapore.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens à Singapour ?', en: 'Who does Zuri make sense for in Singapore?' },
        a: {
          fr: 'Pour le vendeur qui livre lui-même dans l’île, qui vend par WhatsApp, Instagram ou TikTok, qui fait de la remise en main propre ou qui sert une communauté. Si tes clients attendent de payer par carte en ligne, Zuri ne le propose pas encore à Singapour.',
          en: 'For sellers who deliver themselves across the island, sell through WhatsApp, Instagram or TikTok, hand orders over in person or serve a community. If your customers expect to pay by card online, Zuri does not offer it in Singapore yet.',
        },
      },
      {
        q: { fr: 'Dans quelle langue écrire ma boutique ?', en: 'Which language should I write my store in?' },
        a: {
          fr: 'L’anglais touche le plus de monde, mais ton contenu peut être écrit en chinois, en malais ou en tamoul : fiches produit, bouton d’achat et libellés du formulaire. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'English reaches the most people, but your content can be written in Chinese, Malay or Tamil: product pages, buy button and form labels. Zuri’s admin interface itself is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'GlobalData : les cartes représentent 40 % des paiements du e-commerce à Singapour (données 2023, avril 2024)', url: 'https://www.globaldata.com/media/banking/payment-cards-account-for-40-share-in-singapore-e-commerce-payments-market-reveals-globaldata/' },
      { label: 'Antom : moyens de paiement à Singapour, d’après des données Worldpay (2025)', url: 'https://www.antom.com/markets/singapore' },
      { label: 'Association of Banks in Singapore : fonctionnement de PayNow et banques participantes', url: 'https://www.abs.org.sg/consumer-banking/pay-now' },
    ],
  },
  {
    slug: 'hong-kong',
    iso: 'HK',
    name: { fr: 'Hong Kong', en: 'Hong Kong' },
    inName: 'à Hong Kong',
    region: 'asie',
    primaryLang: 'en',
    currency: { code: 'HKD', label: { fr: 'dollar de Hong Kong', en: 'Hong Kong dollar' } },
    cities: ['Hong Kong', 'Kowloon', 'Sha Tin', 'Tsuen Wan', 'Tuen Mun'],
    mobileMoney: [],
    zuriPsps: [],
    codRare: true,
    title: {
      fr: 'Vendre en ligne à Hong Kong : boutique rapide en HKD | Zuri',
      en: 'Sell online in Hong Kong: a fast store in HKD | Zuri',
    },
    description: {
      fr: 'Vendre en ligne à Hong Kong : boutique rapide sur téléphone, prix en dollars de Hong Kong, commande en 30 secondes, commandes WhatsApp et livraison locale.',
      en: 'Sell online in Hong Kong: a fast mobile store, prices in Hong Kong dollars, 30 second checkout, WhatsApp orders and local delivery.',
    },
    h1: {
      fr: 'Vendre en ligne à Hong Kong avec une boutique rapide',
      en: 'Sell online in Hong Kong with a fast store',
    },
    intro: {
      fr: 'À Hong Kong, on paie en ligne surtout par portefeuille mobile, carte ou FPS, et l’argent liquide ne pèse presque plus dans le commerce en ligne. Zuri a du sens pour le vendeur qui livre lui-même, qui remet les commandes en main propre ou qui vend par WhatsApp et Instagram. Tes prix s’affichent en dollars de Hong Kong. Le paiement en ligne n’est pas encore proposé par Zuri à Hong Kong.',
      en: 'In Hong Kong, people pay online mostly by mobile wallet, card or FPS, and cash barely counts in e-commerce anymore. Zuri makes sense for sellers who deliver themselves, hand orders over in person or sell through WhatsApp and Instagram. Your prices show in Hong Kong dollars. Online payment is not offered by Zuri in Hong Kong yet.',
    },
    market: [
      {
        fr: 'Selon des données Worldpay reprises par Antom, les portefeuilles mobiles représentent environ 41 % du commerce en ligne à Hong Kong en 2025 (PayMe, AlipayHK, WeChat Pay HK, Octopus), la carte 31 %, les virements FPS 19 % et l’argent liquide 2 %. Le paiement à la livraison est donc marginal.',
        en: 'According to Worldpay data quoted by Antom, mobile wallets make up about 41% of Hong Kong e-commerce in 2025 (PayMe, AlipayHK, WeChat Pay HK, Octopus), cards 31%, FPS transfers 19% and cash 2%. Cash on delivery is therefore marginal.',
      },
      {
        fr: 'Le FPS, lancé par l’autorité monétaire (HKMA) en 2018, fonctionne 24 heures sur 24 et permet de payer avec un numéro de téléphone ou une adresse e-mail. Beaucoup de petits vendeurs sur les réseaux se font payer par FPS ou PayMe : si tu le fais, c’est sur ton propre compte, en dehors de Zuri.',
        en: 'FPS, launched by the Hong Kong Monetary Authority (HKMA) in 2018, runs around the clock and lets people pay with a phone number or an email address. Many small social sellers get paid through FPS or PayMe: if you do so, it goes to your own account, outside Zuri.',
      },
      {
        fr: 'Les clients ont l’habitude de retirer leurs colis : SF Express compte plus de 2 000 points de retrait (casiers intelligents, supérettes, centres de service), selon les conditions de livraison d’un grand marchand local. La remise en main propre, par exemple près d’une station de MTR, est aussi une pratique connue des ventes entre particuliers.',
        en: 'Customers are used to picking up parcels: SF Express has over 2,000 pickup points (smart lockers, convenience stores, service centres), according to the delivery terms of a large local retailer. Handover in person, for example near an MTR station, is also a familiar practice in peer to peer sales.',
      },
      {
        fr: 'WhatsApp est la messagerie du quotidien pour beaucoup de Hongkongais, à côté de Facebook, Instagram et Carousell. Le contenu se rédige en chinois traditionnel (cantonais écrit) ou en anglais, souvent les deux.',
        en: 'WhatsApp is the everyday messaging app for many Hong Kongers, alongside Facebook, Instagram and Carousell. Content is written in Traditional Chinese (written Cantonese) or English, often both.',
      },
      {
        fr: 'Les temps forts : le Nouvel An lunaire, la Saint-Valentin, la fête des Mères, la fête de la mi-automne, le 11.11, le Black Friday et Noël.',
        en: 'Key periods: Lunar New Year, Valentine’s Day, Mother’s Day, the Mid-Autumn Festival, 11.11, Black Friday and Christmas.',
      },
    ],
    tips: [
      {
        fr: 'Sois honnête sur le paiement : avec Zuri à Hong Kong, tes prix s’affichent en dollars de Hong Kong et le paiement en ligne n’est pas encore proposé. Le client paie à la livraison si tu livres toi-même ou à la remise en main propre. Écris-le clairement sur ta page.',
        en: 'Be honest about payment: with Zuri in Hong Kong, your prices show in Hong Kong dollars and online payment is not offered yet. Customers pay on delivery if you deliver yourself, or on handover in person. Say so clearly on your page.',
      },
      {
        fr: 'Crée tes zones de livraison dans Zuri : île de Hong Kong, Kowloon, Nouveaux Territoires, et une zone à part pour Lantau et les îles, avec un prix et un délai pour chacune.',
        en: 'Set up your delivery zones in Zuri: Hong Kong Island, Kowloon, the New Territories, and a separate zone for Lantau and the outlying islands, each with a price and delay.',
      },
      {
        fr: 'Ajoute dans le formulaire les champs « immeuble, étage et appartement » et, si tu fais de la remise, « station de MTR préférée » : renomme les libellés en chinois et en anglais.',
        en: 'Add “building, floor and flat” fields to the form and, if you do handovers, a “preferred MTR station” field: rename the labels in Chinese and English.',
      },
      {
        fr: 'Garde le bouton WhatsApp bien visible : à Hong Kong, beaucoup de clients préfèrent écrire avant de commander. Tes closers confirment ensuite chaque commande et la passent en confirmée ou injoignable dans Zuri.',
        en: 'Keep the WhatsApp button clearly visible: in Hong Kong, many customers prefer to message before ordering. Your closers then confirm each order and mark it confirmed or unreachable in Zuri.',
      },
      {
        fr: 'Regroupe tes remises par district et par jour (par exemple Kowloon le mardi, l’île le jeudi) et annonce-les avec un compte à rebours : tu gagnes du temps et tes clients savent quand t’attendre.',
        en: 'Group handovers by district and day (for example Kowloon on Tuesday, the Island on Thursday) and announce them with a countdown timer: you save time and customers know when to expect you.',
      },
      {
        fr: 'Prépare tes packs et tes codes promo pour le Nouvel An lunaire, la mi-automne et le 11.11, et active la relance des paniers abandonnés.',
        en: 'Prepare bundles and promo codes for Lunar New Year, the Mid-Autumn Festival and 11.11, and turn on abandoned cart recovery.',
      },
      {
        fr: 'Installe ton pixel Facebook avec l’API Conversions et ton pixel TikTok dans Zuri, et exporte tes commandes en CSV pour préparer tes tournées.',
        en: 'Set up your Facebook pixel with the Conversions API and your TikTok pixel in Zuri, and export orders to CSV to plan your rounds.',
      },
    ],
    productIdeas: [
      { fr: 'Soins de la peau et cosmétiques de petites marques.', en: 'Skin care and cosmetics from small brands.' },
      { fr: 'Pâtisseries, gâteaux de lune et produits faits maison pour la mi-automne.', en: 'Pastries, mooncakes and homemade products for the Mid-Autumn Festival.' },
      { fr: 'Produits d’une diaspora vendus localement : épicerie d’Asie du Sud-Est ou d’Afrique, cosmétiques, tissus.', en: 'Diaspora products sold locally: Southeast Asian or African groceries, cosmetics, fabrics.' },
      { fr: 'Vêtements et accessoires vendus sur Instagram.', en: 'Clothes and accessories sold on Instagram.' },
      { fr: 'Fleurs et coffrets cadeaux pour la Saint-Valentin et le Nouvel An lunaire.', en: 'Flowers and gift sets for Valentine’s Day and Lunar New Year.' },
    ],
    faqs: [
      {
        q: { fr: 'Peut-on encaisser en ligne avec Zuri à Hong Kong ?', en: 'Can I take online payments with Zuri in Hong Kong?' },
        a: {
          fr: 'Non. Le paiement en ligne n’est pas encore proposé par Zuri à Hong Kong : ni carte, ni FPS, ni PayMe. Tu peux encaisser à la livraison si tu livres toi-même ou à la remise en main propre, mais c’est marginal dans le commerce en ligne local. Si tu demandes un paiement FPS ou un acompte, c’est sur ton propre compte, en dehors de Zuri.',
          en: 'No. Online payment is not offered by Zuri in Hong Kong yet: no cards, no FPS, no PayMe. You can collect on delivery if you deliver yourself or on handover in person, but this is marginal in local e-commerce. If you ask for an FPS payment or a deposit, it goes to your own account, outside Zuri.',
        },
      },
      {
        q: { fr: 'Dans quelle devise s’affichent mes prix ?', en: 'Which currency are my prices shown in?' },
        a: {
          fr: 'En dollars de Hong Kong (HKD). Zuri gère cette devise quand tu crées ta boutique pour Hong Kong.',
          en: 'In Hong Kong dollars (HKD). Zuri supports this currency when you create your store for Hong Kong.',
        },
      },
      {
        q: { fr: 'Pour qui Zuri a-t-il du sens à Hong Kong ?', en: 'Who does Zuri make sense for in Hong Kong?' },
        a: {
          fr: 'Pour le vendeur qui livre lui-même, qui fait de la remise en main propre, qui vend par WhatsApp et Instagram ou qui sert une communauté. Si tes clients attendent de payer par carte ou FPS en ligne, Zuri ne le propose pas encore à Hong Kong.',
          en: 'For sellers who deliver themselves, hand orders over in person, sell through WhatsApp and Instagram or serve a community. If your customers expect to pay by card or FPS online, Zuri does not offer it in Hong Kong yet.',
        },
      },
      {
        q: { fr: 'Puis-je écrire ma boutique en chinois traditionnel ?', en: 'Can I write my store in Traditional Chinese?' },
        a: {
          fr: 'Oui pour ton contenu : fiches produit, texte du bouton d’achat et libellés du formulaire peuvent être écrits en chinois traditionnel ou en anglais. L’interface d’administration de Zuri, elle, est en français et en anglais.',
          en: 'Yes for your content: product pages, buy button text and form labels can be written in Traditional Chinese or English. Zuri’s admin interface itself is in French and English.',
        },
      },
    ],
    sources: [
      { label: 'Antom : moyens de paiement à Hong Kong, d’après des données Worldpay (2025)', url: 'https://www.antom.com/markets/hong-kong' },
      { label: 'Hong Kong Monetary Authority : le Faster Payment System (FPS)', url: 'https://www.hkma.gov.hk/eng/key-functions/international-financial-centre/financial-market-infrastructure/faster-payment-system-fps/' },
      { label: 'YOHO Hong Kong : conditions de livraison, points de retrait SF Express et casiers (octobre 2024)', url: 'https://www.yohohongkong.com/en-us/support/30-Online-Shopping' },
    ],
  },
]

export const DELIVERY_W3_ASIE_EST: Record<string, L10n> = {
  japon: {
    fr: 'Au Japon, Japan Post, Yamato et Sagawa livrent dans tout le pays, souvent avec des créneaux horaires, et proposent un service daibiki qui encaisse à la porte et reverse l’argent au vendeur. Hokkaido, Okinawa et les îles éloignées demandent plus de délai.',
    en: 'In Japan, Japan Post, Yamato and Sagawa deliver nationwide, often with time slots, and offer a daibiki service that collects at the door and pays the seller back. Hokkaido, Okinawa and remote islands take longer.',
  },
  'coree-du-sud': {
    fr: 'En Corée du Sud, CJ Logistics, Hanjin, Lotte Global Logistics et la poste coréenne livrent vite, mais encaissent rarement le prix de l’article à la porte : pour être payé à la livraison, livre toi-même ou remets la commande en main propre. Jeju demande souvent un frais à part.',
    en: 'In South Korea, CJ Logistics, Hanjin, Lotte Global Logistics and Korea Post deliver fast but rarely collect the item price at the door: to be paid on delivery, deliver yourself or hand the order over in person. Jeju often needs a separate fee.',
  },
  taiwan: {
    fr: 'À Taïwan, le retrait en supérette (7-Eleven, FamilyMart) est très courant, et certains services permettent au client de payer au comptoir au moment du retrait ; l’argent est ensuite reversé au vendeur. Les îles extérieures demandent plus de délai.',
    en: 'In Taiwan, convenience store pickup (7-Eleven, FamilyMart) is very common, and some services let customers pay at the counter on pickup; the money is then paid out to the seller. Outlying islands take longer.',
  },
  singapour: {
    fr: 'À Singapour, l’île est petite et dense : beaucoup de petits vendeurs livrent eux-mêmes ou remettent les commandes près d’une station de MRT, et les casiers et points de retrait sont courants. Le paiement à la livraison reste minoritaire.',
    en: 'In Singapore, the island is small and dense: many small sellers deliver themselves or hand orders over near an MRT station, and lockers and pickup points are common. Cash on delivery remains a minority option.',
  },
  'hong-kong': {
    fr: 'À Hong Kong, les clients ont l’habitude de retirer leurs colis dans les casiers et points SF Express, ou de se faire remettre la commande en main propre. Le paiement à la livraison est marginal ; Lantau et les îles demandent un délai à part.',
    en: 'In Hong Kong, customers are used to collecting parcels at SF Express lockers and points, or receiving orders by hand. Cash on delivery is marginal; Lantau and the outlying islands need a separate delay.',
  },
}

export const CITIES_W3_ASIE_EST: CityData[] = [
  { slug: 'tokyo', name: 'Tokyo', country: 'japon', big: true, areas: ['Shinjuku', 'Shibuya', 'Minato', 'Setagaya', 'Nerima', 'Ota', 'Koto', 'Adachi', 'Edogawa', 'Suginami'], note: { fr: 'Capitale du Japon, Tokyo et sa région forment le plus grand bassin d’acheteurs du pays, avec une forte densité de petites marques et de créateurs.', en: 'Japan’s capital, Tokyo and its region form the country’s largest pool of shoppers, with many small brands and creators.' }, tip: { fr: 'Fais une zone pour les 23 arrondissements et une autre pour la banlieue (Tama, Kanagawa, Saitama, Chiba), et demande toujours le nom de l’immeuble et le numéro d’appartement.', en: 'Make one zone for the 23 wards and another for the suburbs (Tama, Kanagawa, Saitama, Chiba), and always ask for the building name and flat number.' } },
  { slug: 'osaka', name: 'Osaka', country: 'japon', areas: ['Kita', 'Chuo', 'Tennoji', 'Naniwa', 'Abeno', 'Yodogawa', 'Higashinari', 'Sumiyoshi', 'Hirano', 'Nishi'], note: { fr: 'Deuxième pôle économique du Japon, Osaka est la grande ville commerçante du Kansai, voisine de Kyoto et de Kobe.', en: 'Japan’s second economic hub, Osaka is the big trading city of Kansai, next to Kyoto and Kobe.' }, tip: { fr: 'Sépare Osaka ville et le reste du Kansai (Kyoto, Kobe, Nara) dans tes zones, avec un délai d’un jour de plus si tu passes par un transporteur.', en: 'Separate Osaka city from the rest of Kansai (Kyoto, Kobe, Nara) in your zones, with one more day of delay if you use a carrier.' } },
  { slug: 'seoul', name: 'Séoul', nameEn: 'Seoul', country: 'coree-du-sud', big: true, areas: ['Gangnam', 'Seocho', 'Songpa', 'Mapo', 'Jongno', 'Jung-gu', 'Yongsan', 'Gwanak', 'Nowon', 'Yeongdeungpo'], note: { fr: 'Capitale de la Corée du Sud, Séoul et sa région métropolitaine réunissent une grande partie de la population et des acheteurs en ligne du pays.', en: 'South Korea’s capital, Seoul and its metropolitan area are home to a large share of the country’s population and online shoppers.' }, tip: { fr: 'Le fleuve Han coupe la ville en deux : fais une zone au nord (Mapo, Jongno, Nowon) et une au sud (Gangnam, Seocho, Songpa), et demande le numéro de bâtiment et d’appartement.', en: 'The Han river cuts the city in two: make one zone north (Mapo, Jongno, Nowon) and one south (Gangnam, Seocho, Songpa), and ask for the building and flat number.' } },
  { slug: 'busan', name: 'Busan', country: 'coree-du-sud', areas: ['Haeundae', 'Busanjin', 'Suyeong', 'Nam-gu', 'Dongnae', 'Yeonje', 'Saha', 'Sasang', 'Jung-gu', 'Geumjeong'], note: { fr: 'Deuxième ville de Corée du Sud et grand port du pays, Busan est le centre commercial du sud-est.', en: 'South Korea’s second city and main port, Busan is the trading centre of the south east.' }, tip: { fr: 'La ville s’étire entre mer et collines : regroupe l’est (Haeundae, Suyeong) et le centre (Busanjin, Dongnae) dans des tournées séparées de l’ouest (Saha, Sasang).', en: 'The city stretches between sea and hills: group the east (Haeundae, Suyeong) and the centre (Busanjin, Dongnae) into rounds separate from the west (Saha, Sasang).' } },
  { slug: 'taipei', name: 'Taipei', country: 'taiwan', big: true, areas: ['Daan', 'Xinyi', 'Zhongshan', 'Zhongzheng', 'Songshan', 'Neihu', 'Shilin', 'Beitou', 'Wanhua', 'Wenshan'], note: { fr: 'Capitale de Taïwan, Taipei forme avec Nouveau Taipei le premier bassin de consommateurs de l’île.', en: 'Taiwan’s capital, Taipei forms the island’s largest consumer area together with New Taipei.' }, tip: { fr: 'Fais une zone pour Taipei et une autre pour Nouveau Taipei, et propose le retrait en supérette aux clients qui ne sont pas chez eux en journée.', en: 'Make one zone for Taipei and another for New Taipei, and offer convenience store pickup to customers who are not home during the day.' } },
  { slug: 'kaohsiung', name: 'Kaohsiung', country: 'taiwan', areas: ['Lingya', 'Sanmin', 'Zuoying', 'Gushan', 'Qianzhen', 'Xinxing', 'Qianjin', 'Fengshan', 'Nanzi', 'Gangshan'], note: { fr: 'Grand port du sud de Taïwan, Kaohsiung est la deuxième grande agglomération de l’île et un centre industriel important.', en: 'Southern Taiwan’s main port, Kaohsiung is the island’s second large metro area and an important industrial centre.' }, tip: { fr: 'Si ton stock est dans le nord, envoie par un service de supérette et annonce un délai honnête ; si tu es sur place, livre toi-même le centre (Lingya, Sanmin, Xinxing) et Zuoying.', en: 'If your stock is in the north, ship through a convenience store service and announce an honest delay; if you are local, deliver the centre (Lingya, Sanmin, Xinxing) and Zuoying yourself.' } },
  { slug: 'singapore-city', name: 'Singapour', nameEn: 'Singapore', country: 'singapour', big: true, areas: ['Orchard', 'Bukit Timah', 'Toa Payoh', 'Ang Mo Kio', 'Tampines', 'Bedok', 'Punggol', 'Sengkang', 'Jurong West', 'Woodlands'], note: { fr: 'Cité-État et grand centre financier, Singapour réunit sur une petite île une population très connectée, habituée à commander sur téléphone.', en: 'A city state and major financial centre, Singapore gathers a highly connected population used to ordering on their phones on a small island.' }, tip: { fr: 'Découpe l’île en régions (Centre, Est, Ouest, Nord, Nord-Est) et demande toujours le numéro de bloc, l’étage et l’unité pour les logements HDB.', en: 'Split the island into regions (Central, East, West, North, North-East) and always ask for the block number, floor and unit for HDB flats.' } },
  { slug: 'hong-kong-city', name: 'Hong Kong', country: 'hong-kong', big: true, areas: ['Central', 'Wan Chai', 'Causeway Bay', 'Tsim Sha Tsui', 'Mong Kok', 'Sham Shui Po', 'Kwun Tong', 'Sha Tin', 'Tsuen Wan', 'Tuen Mun'], note: { fr: 'Grand centre financier et commercial, Hong Kong est très dense, avec des clients habitués aux casiers, aux points de retrait et aux paiements mobiles.', en: 'A major financial and trading centre, Hong Kong is very dense, with customers used to lockers, pickup points and mobile payments.' }, tip: { fr: 'Sépare l’île de Hong Kong, Kowloon et les Nouveaux Territoires dans tes zones, et propose la remise près d’une station de MTR pour gagner du temps.', en: 'Separate Hong Kong Island, Kowloon and the New Territories in your zones, and offer handover near an MTR station to save time.' } },
]
