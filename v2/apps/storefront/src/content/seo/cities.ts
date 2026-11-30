/**
 * Pages « vendre en ligne dans une ville ». Contenu généré à partir de données propres à chaque ville
 * (communes, repères de livraison, notes locales) et des données du pays (devise, Mobile Money).
 * Règles : aucun tiret long ou moyen, aucun emoji, aucune statistique inventée, ton prudent sur les faits locaux.
 */
import { CURRENCIES } from '@zuri/shared'
import { COUNTRIES } from './countries'
import { CITIES_W1_AUSTRALE } from './countries-w1-australe'
import { CITIES_W1_NORD_EST } from './countries-w1-nord-est'
import { CITIES_W1_PETITS } from './countries-w1-petits'
import { CITIES_W2_GOLFE } from './countries-w2-golfe'
import { CITIES_W2_EUROPE_EST } from './countries-w2-europe-est'
import { CITIES_W2_EUROPE_SUD } from './countries-w2-europe-sud'
import { CITIES_W2_LATAM } from './countries-w2-latam'
import { CITIES_W2_ASIE_SUD_EST } from './countries-w2-asie-sud-est'
import { CITIES_W2_ASIE_SUD } from './countries-w2-asie-sud'
import { CITIES_W3_EUROPE_OUEST } from './countries-w3-europe-ouest'
import { CITIES_W3_EUROPE_NORD } from './countries-w3-europe-nord'
import { CITIES_W3_EUROPE_CENTRE } from './countries-w3-europe-centre'
import { CITIES_W3_BALKANS } from './countries-w3-balkans'
import { CITIES_W3_MOYEN_ORIENT } from './countries-w3-moyen-orient'
import { CITIES_W3_CAUCASE } from './countries-w3-caucase'
import { CITIES_W3_AMERIQUE_SUD } from './countries-w3-amerique-sud'
import { CITIES_W3_AMERIQUE_CENTRALE } from './countries-w3-amerique-centrale'
import { CITIES_W3_CARAIBES } from './countries-w3-caraibes'
import { CITIES_W3_ASIE_EST } from './countries-w3-asie-est'
import { CITIES_W3_ASIE_AUTRES } from './countries-w3-asie-autres'
import { CITIES_W3_OCEANIE } from './countries-w3-oceanie'
import { CITIES_W3_AMERIQUE_NORD } from './countries-w3-amerique-nord'
import { CITIES_W3_LOCALES } from './countries-w3-locales'
import { isCodWorld } from './types'
import type { CityPage, L10n, Lang } from './types'

export interface CityData {
  slug: string
  /** Nom de la ville en français. */
  name: string
  /** Nom anglais s'il diffère (ex. « Varsovie » / « Warsaw »), utilisé dans les textes anglais. */
  nameEn?: string
  country: string
  areas: string[]
  /** Note propre à la ville (rôle économique, repères), 1 ou 2 phrases. */
  note: L10n
  /** Conseil de livraison propre à la ville. */
  tip: L10n
  /** La ville est-elle la capitale économique ou administrative du pays (formulation du titre). */
  big?: boolean
}

const D: CityData[] = [
  { slug: 'abidjan', name: 'Abidjan', country: 'cote-d-ivoire', big: true, areas: ['Cocody', 'Yopougon', 'Abobo', 'Marcory', 'Treichville', 'Plateau', 'Adjamé', 'Koumassi', 'Port-Bouët', 'Bingerville'], note: { fr: 'Capitale économique de la Côte d’Ivoire, Abidjan concentre une grande partie des acheteurs en ligne du pays et des livreurs à moto.', en: 'Côte d’Ivoire’s economic capital, Abidjan is home to a large share of the country’s online shoppers and motorbike couriers.' }, tip: { fr: 'Les ponts et les heures de pointe rallongent les trajets entre le nord et le sud de la lagune : regroupe tes livraisons par rive (Cocody, Abobo, Adjamé d’un côté, Marcory, Koumassi, Port-Bouët de l’autre).', en: 'Bridges and rush hours slow trips across the lagoon: group deliveries by side (Cocody, Abobo, Adjamé on one side, Marcory, Koumassi, Port-Bouët on the other).' } },
  { slug: 'bouake', name: 'Bouaké', country: 'cote-d-ivoire', areas: ['Commerce', 'Koko', 'Air France', 'Dar-es-Salam', 'Belleville', 'Nimbo', 'Ahougnansou', 'Sokoura'], note: { fr: 'Deuxième ville de Côte d’Ivoire et carrefour commercial du centre, Bouaké est souvent moins servie par les boutiques en ligne d’Abidjan.', en: 'Côte d’Ivoire’s second city and a trading hub in the centre, Bouaké is often underserved by Abidjan based online stores.' }, tip: { fr: 'Si ton stock est à Abidjan, passe par une compagnie de transport de colis et annonce un délai honnête de 24 à 72 heures selon ton transporteur.', en: 'If your stock is in Abidjan, use a parcel transport company and announce an honest 24 to 72 hour delay depending on your carrier.' } },
  { slug: 'dakar', name: 'Dakar', country: 'senegal', big: true, areas: ['Plateau', 'Médina', 'Parcelles Assainies', 'Grand Yoff', 'Ouakam', 'Almadies', 'Liberté', 'Pikine', 'Guédiawaye', 'Rufisque'], note: { fr: 'Capitale du Sénégal, Dakar est le cœur du commerce en ligne du pays, avec un usage très fort de Wave et d’Orange Money.', en: 'Senegal’s capital, Dakar is the heart of the country’s online commerce, with very heavy use of Wave and Orange Money.' }, tip: { fr: 'Sépare Dakar ville (Plateau, Médina, Almadies) et la banlieue (Pikine, Guédiawaye, Rufisque) dans tes zones : les délais et les frais ne sont pas les mêmes.', en: 'Split Dakar city (Plateau, Médina, Almadies) and the suburbs (Pikine, Guédiawaye, Rufisque) in your zones: delays and fees are different.' } },
  { slug: 'cotonou', name: 'Cotonou', country: 'benin', big: true, areas: ['Akpakpa', 'Cadjèhoun', 'Fidjrossè', 'Haie Vive', 'Gbégamey', 'Zogbo', 'Agla', 'Dantokpa', 'Ganhi', 'Sainte-Rita'], note: { fr: 'Capitale économique du Bénin, Cotonou vit au rythme du marché Dantokpa, et beaucoup de vendeurs y combinent boutique physique, WhatsApp et page en ligne.', en: 'Benin’s economic capital, Cotonou lives around the Dantokpa market, and many sellers combine a physical shop, WhatsApp and an online page.' }, tip: { fr: 'Cotonou et Abomey-Calavi forment souvent une même zone de livraison : indique clairement si tu livres jusqu’à Calavi et à quel prix.', en: 'Cotonou and Abomey-Calavi often form a single delivery area: state clearly whether you deliver to Calavi and at what price.' } },
  { slug: 'abomey-calavi', name: 'Abomey-Calavi', country: 'benin', areas: ['Calavi centre', 'Godomey', 'Togba', 'Akassato', 'Zinvié', 'Ouèdo', 'Tankpè', 'Kpanroun'], note: { fr: 'Commune voisine de Cotonou, Abomey-Calavi accueille le grand campus universitaire et une population jeune, très connectée.', en: 'Next to Cotonou, Abomey-Calavi hosts the main university campus and a young, highly connected population.' }, tip: { fr: 'Les étudiants commandent souvent en fin de mois : programme tes pubs et tes offres en conséquence et propose la livraison sur le campus.', en: 'Students often order at the end of the month: time your ads and offers accordingly and offer delivery on campus.' } },
  { slug: 'porto-novo', name: 'Porto-Novo', country: 'benin', areas: ['Ouando', 'Djègan Kpèvi', 'Tokpota', 'Attakè', 'Houinmè', 'Avakpa', 'Dowa', 'Louho'], note: { fr: 'Capitale administrative du Bénin, Porto-Novo est proche de Cotonou mais forme un marché à part, avec ses propres habitudes.', en: 'Benin’s administrative capital, Porto-Novo is close to Cotonou but is a market of its own, with its own habits.' }, tip: { fr: 'Annonce un jour de livraison fixe pour Porto-Novo si tes livreurs sont basés à Cotonou : tes clients savent quand t’attendre.', en: 'Announce a fixed delivery day for Porto-Novo if your riders are based in Cotonou: customers know when to expect you.' } },
  { slug: 'parakou', name: 'Parakou', country: 'benin', areas: ['Zongo', 'Banikanni', 'Albarika', 'Titirou', 'Ladjifarani', 'Madina', 'Gah', 'Okédama'], note: { fr: 'Grande ville du nord du Bénin, Parakou est un carrefour commercial vers le Niger et le Nigeria.', en: 'The main city in northern Benin, Parakou is a trading crossroads towards Niger and Nigeria.' }, tip: { fr: 'Pour les colis venant de Cotonou, les bus et transporteurs de colis font la liaison : demande au client de confirmer son numéro avant l’envoi.', en: 'For parcels coming from Cotonou, buses and parcel carriers run the route: ask customers to confirm their number before shipping.' } },
  { slug: 'lome', name: 'Lomé', country: 'togo', big: true, areas: ['Bè', 'Tokoin', 'Adidogomé', 'Agoè', 'Nyékonakpoè', 'Hédzranawoé', 'Baguida', 'Kégué', 'Djidjolé', 'Avédji'], note: { fr: 'Capitale du Togo, Lomé est une ville portuaire où beaucoup de produits arrivent, ce qui facilite le dropshipping local avec des grossistes.', en: 'Togo’s capital, Lomé is a port city where many goods arrive, which makes local dropshipping with wholesalers easier.' }, tip: { fr: 'Agoè et Adidogomé sont loin du centre : prévois des frais un peu plus élevés ou un minimum de commande pour ces zones.', en: 'Agoè and Adidogomé are far from the centre: plan slightly higher fees or a minimum order for these areas.' } },
  { slug: 'bamako', name: 'Bamako', country: 'mali', big: true, areas: ['ACI 2000', 'Hamdallaye', 'Badalabougou', 'Kalaban Coura', 'Lafiabougou', 'Magnambougou', 'Sotuba', 'Faladié', 'Baco Djicoroni', 'Kati'], note: { fr: 'Capitale du Mali, Bamako s’étend sur les deux rives du fleuve Niger, et Orange Money y est très utilisé pour les paiements du quotidien.', en: 'Mali’s capital, Bamako spreads across both banks of the Niger river, and Orange Money is widely used for everyday payments.' }, tip: { fr: 'Organise tes tournées par rive du fleuve et par commune : traverser les ponts aux heures de pointe coûte du temps et des livraisons.', en: 'Plan rounds by river bank and commune: crossing bridges at rush hour costs time and deliveries.' } },
  { slug: 'ouagadougou', name: 'Ouagadougou', country: 'burkina-faso', big: true, areas: ['Ouaga 2000', 'Gounghin', 'Pissy', 'Tampouy', 'Dassasgho', 'Patte d’Oie', 'Zogona', 'Wemtenga', 'Tanghin', 'Karpala'], note: { fr: 'Capitale du Burkina Faso, Ouagadougou est une ville de deux roues : livreurs à moto et clients habitués aux échanges sur WhatsApp.', en: 'Burkina Faso’s capital, Ouagadougou is a two wheeler city: motorbike couriers and customers used to dealing on WhatsApp.' }, tip: { fr: 'Les adresses se donnent souvent par repères (station, mosquée, maquis) : ajoute un champ « repère » dans ton formulaire de commande.', en: 'Addresses are often given by landmarks (fuel station, mosque, bar): add a “landmark” field to your order form.' } },
  { slug: 'bobo-dioulasso', name: 'Bobo-Dioulasso', country: 'burkina-faso', areas: ['Sarfalao', 'Accart-Ville', 'Belleville', 'Koko', 'Dogona', 'Lafiabougou', 'Colma', 'Bolomakoté'], note: { fr: 'Deuxième ville du Burkina Faso, Bobo-Dioulasso est une ville commerçante où le bouche à oreille compte beaucoup.', en: 'Burkina Faso’s second city, Bobo-Dioulasso is a trading city where word of mouth matters a lot.' }, tip: { fr: 'Demande à tes premiers clients une photo ou un avis WhatsApp à la livraison : à Bobo, la confiance se construit vite par recommandation.', en: 'Ask your first customers for a photo or WhatsApp review on delivery: in Bobo, trust spreads quickly through referrals.' } },
  { slug: 'niamey', name: 'Niamey', country: 'niger', big: true, areas: ['Plateau', 'Yantala', 'Koira Kano', 'Lazaret', 'Talladjé', 'Boukoki', 'Gamkalé', 'Harobanda', 'Dar es Salam', 'Bobiel'], note: { fr: 'Capitale du Niger, Niamey est le principal marché en ligne du pays. Les paiements se font beaucoup en espèces et par Mobile Money.', en: 'Niger’s capital, Niamey is the country’s main online market. Payments are mostly cash and Mobile Money.' }, tip: { fr: 'Les fortes chaleurs de l’après-midi ralentissent les tournées : programme tes livraisons le matin et en fin de journée.', en: 'Afternoon heat slows rounds down: schedule deliveries in the morning and late afternoon.' } },
  { slug: 'conakry', name: 'Conakry', country: 'guinee', big: true, areas: ['Kaloum', 'Dixinn', 'Matam', 'Ratoma', 'Matoto', 'Kipé', 'Lambanyi', 'Kagbelen', 'Sonfonia', 'Hamdallaye'], note: { fr: 'Capitale de la Guinée, Conakry s’étire le long d’une presqu’île : la distance entre Kaloum et la banlieue compte beaucoup dans le coût de livraison.', en: 'Guinea’s capital, Conakry stretches along a peninsula: the distance between Kaloum and the suburbs weighs heavily on delivery cost.' }, tip: { fr: 'Fixe des tarifs par grande zone (Kaloum et Dixinn, Ratoma, Matoto, au-delà) plutôt qu’un prix unique.', en: 'Set prices by large zone (Kaloum and Dixinn, Ratoma, Matoto, beyond) rather than a single price.' } },
  { slug: 'douala', name: 'Douala', country: 'cameroun', big: true, areas: ['Akwa', 'Bonapriso', 'Bonanjo', 'Deido', 'Bonamoussadi', 'Makepe', 'Logbaba', 'PK', 'Bépanda', 'Bonabéri'], note: { fr: 'Capitale économique du Cameroun et premier port du pays, Douala est la ville où se trouvent beaucoup de grossistes et de vendeurs en ligne.', en: 'Cameroon’s economic capital and main port, Douala is where many wholesalers and online sellers are based.' }, tip: { fr: 'Bonabéri est de l’autre côté du Wouri : annonce un tarif ou un délai à part, les embouteillages sur le pont sont fréquents.', en: 'Bonabéri is across the Wouri river: show a separate fee or delay, traffic on the bridge is frequent.' } },
  { slug: 'yaounde', name: 'Yaoundé', country: 'cameroun', big: true, areas: ['Bastos', 'Mvog-Mbi', 'Essos', 'Biyem-Assi', 'Mendong', 'Nsimeyong', 'Emana', 'Ngoa-Ekellé', 'Mokolo', 'Odza'], note: { fr: 'Capitale politique du Cameroun, Yaoundé compte une forte population de fonctionnaires et d’étudiants, sensibles aux offres de fin de mois.', en: 'Cameroon’s political capital, Yaoundé has a large population of civil servants and students, responsive to end of month offers.' }, tip: { fr: 'Les collines de Yaoundé rendent les trajets plus longs qu’il n’y paraît sur la carte : prévois moins de livraisons par tournée.', en: 'Yaoundé’s hills make trips longer than the map suggests: plan fewer deliveries per round.' } },
  { slug: 'libreville', name: 'Libreville', country: 'gabon', big: true, areas: ['Louis', 'Glass', 'Nombakélé', 'Akébé', 'Nzeng-Ayong', 'Owendo', 'Akanda', 'Charbonnages', 'Oloumi', 'PK 8'], note: { fr: 'Capitale du Gabon, Libreville a un pouvoir d’achat parmi les plus élevés de la sous-région, et beaucoup de produits y sont importés.', en: 'Gabon’s capital, Libreville has one of the highest purchasing powers in the region, and many goods are imported.' }, tip: { fr: 'Akanda et Owendo sont en périphérie : propose un créneau de livraison fixe pour ces zones et confirme la veille.', en: 'Akanda and Owendo are on the outskirts: offer a fixed delivery slot for these areas and confirm the day before.' } },
  { slug: 'brazzaville', name: 'Brazzaville', country: 'congo-brazzaville', big: true, areas: ['Poto-Poto', 'Bacongo', 'Moungali', 'Ouenzé', 'Talangaï', 'Makélékélé', 'Mfilou', 'Djiri', 'Plateau des 15 ans', 'Centre-ville'], note: { fr: 'Capitale du Congo, Brazzaville fait face à Kinshasa de l’autre côté du fleuve. Le commerce en ligne s’y développe surtout via Facebook et WhatsApp.', en: 'The Congo’s capital, Brazzaville faces Kinshasa across the river. Online commerce grows mostly through Facebook and WhatsApp.' }, tip: { fr: 'Talangaï et Djiri au nord, Makélékélé et Mfilou au sud : regroupe tes livraisons par arrondissement pour réduire les trajets.', en: 'Talangaï and Djiri in the north, Makélékélé and Mfilou in the south: group deliveries by district to cut travel.' } },
  { slug: 'pointe-noire', name: 'Pointe-Noire', country: 'congo-brazzaville', big: true, areas: ['Lumumba', 'Tié-Tié', 'Loandjili', 'Mvou-Mvou', 'Ngoyo', 'Mongo-Mpoukou', 'Côte sauvage', 'Centre-ville'], note: { fr: 'Capitale économique du Congo, Pointe-Noire est une ville portuaire et pétrolière, avec une clientèle habituée aux produits importés.', en: 'The Congo’s economic capital, Pointe-Noire is a port and oil city, with customers used to imported goods.' }, tip: { fr: 'Pour envoyer depuis Brazzaville, compte le délai du transport entre les deux villes et dis-le clairement sur ta page.', en: 'When shipping from Brazzaville, count the transport time between the two cities and say it clearly on your page.' } },
  { slug: 'kinshasa', name: 'Kinshasa', country: 'rd-congo', big: true, areas: ['Gombe', 'Limete', 'Ngaliema', 'Lingwala', 'Kintambo', 'Bandalungwa', 'Matete', 'Masina', 'Lemba', 'Kalamu'], note: { fr: 'Capitale de la RD Congo et l’une des plus grandes villes d’Afrique, Kinshasa est un énorme marché, où l’on paie en francs congolais ou en dollars.', en: 'The DR Congo’s capital and one of Africa’s largest cities, Kinshasa is a huge market where people pay in Congolese francs or US dollars.' }, tip: { fr: 'Kinshasa est immense : commence par quelques communes proches de ton stock (Gombe, Lingwala, Kintambo par exemple) avant de couvrir toute la ville.', en: 'Kinshasa is huge: start with a few communes close to your stock (Gombe, Lingwala, Kintambo for example) before covering the whole city.' } },
  { slug: 'lubumbashi', name: 'Lubumbashi', country: 'rd-congo', areas: ['Lubumbashi centre', 'Kampemba', 'Kenya', 'Katuba', 'Ruashi', 'Annexe', 'Kamalondo', 'Golf'], note: { fr: 'Deuxième ville de la RD Congo et capitale minière du Haut-Katanga, Lubumbashi a une clientèle urbaine habituée au dollar.', en: 'The DR Congo’s second city and the mining capital of Haut-Katanga, Lubumbashi has urban customers used to dollar prices.' }, tip: { fr: 'Affiche ton prix dans la devise que tes clients utilisent vraiment et précise si le livreur accepte les deux monnaies.', en: 'Show your price in the currency your customers actually use and say whether the rider accepts both currencies.' } },
  { slug: 'antananarivo', name: 'Antananarivo', country: 'madagascar', big: true, areas: ['Analakely', 'Ivandry', 'Ankorondrano', 'Andravoahangy', 'Ambohijatovo', 'Ankadifotsy', 'Isotry', 'Ambohipo', 'Talatamaty', 'Itaosy'], note: { fr: 'Capitale de Madagascar, Antananarivo est bâtie sur des collines, et MVola y est très utilisé pour payer.', en: 'Madagascar’s capital, Antananarivo is built on hills, and MVola is widely used for payments.' }, tip: { fr: 'Les embouteillages et les collines rallongent les trajets : propose des créneaux matin ou après-midi et regroupe par quartier.', en: 'Traffic and hills lengthen trips: offer morning or afternoon slots and group by neighbourhood.' } },
  { slug: 'lagos', name: 'Lagos', country: 'nigeria', big: true, areas: ['Ikeja', 'Lekki', 'Victoria Island', 'Surulere', 'Yaba', 'Ikorodu', 'Ajah', 'Festac', 'Gbagada', 'Magodo'], note: { fr: 'Plus grande ville du Nigeria, Lagos est l’un des marchés en ligne les plus actifs d’Afrique, avec des clients qui paient à la livraison, par virement ou par wallet mobile.', en: 'Nigeria’s largest city, Lagos is one of Africa’s most active online markets, with customers paying on delivery, by bank transfer or mobile wallet.' }, tip: { fr: 'Island (Lekki, VI, Ajah) et Mainland (Ikeja, Yaba, Surulere) se livrent séparément : fixe des tarifs et des jours différents.', en: 'Island (Lekki, VI, Ajah) and Mainland (Ikeja, Yaba, Surulere) are delivered separately: set different fees and days.' } },
  { slug: 'abuja', name: 'Abuja', country: 'nigeria', big: true, areas: ['Wuse', 'Garki', 'Maitama', 'Asokoro', 'Gwarinpa', 'Kubwa', 'Jabi', 'Utako', 'Lugbe', 'Lokogoma'], note: { fr: 'Capitale fédérale du Nigeria, Abuja est une ville planifiée avec une clientèle de fonctionnaires et de cadres.', en: 'Nigeria’s federal capital, Abuja is a planned city with civil servants and professionals as customers.' }, tip: { fr: 'Kubwa, Lugbe et Gwarinpa sont loin du centre : propose une livraison groupée certains jours pour garder des frais raisonnables.', en: 'Kubwa, Lugbe and Gwarinpa are far from the centre: offer grouped delivery on set days to keep fees reasonable.' } },
  { slug: 'accra', name: 'Accra', country: 'ghana', big: true, areas: ['Osu', 'East Legon', 'Madina', 'Spintex', 'Dansoman', 'Achimota', 'Adenta', 'Kaneshie', 'Tema', 'Kasoa'], note: { fr: 'Capitale du Ghana, Accra a un usage très développé du Mobile Money, ce qui permet de proposer un acompte ou un paiement avant livraison.', en: 'Ghana’s capital, Accra has very widespread Mobile Money use, which makes deposits or payment before delivery easier to offer.' }, tip: { fr: 'Tema et Kasoa sont hors du centre : prévois un tarif à part et demande un acompte MoMo pour les zones éloignées.', en: 'Tema and Kasoa are outside the centre: set a separate fee and ask for a MoMo deposit for distant areas.' } },
  { slug: 'kumasi', name: 'Kumasi', country: 'ghana', areas: ['Adum', 'Asokwa', 'Bantama', 'Suame', 'Kwadaso', 'Ahodwo', 'Tafo', 'Ayigya'], note: { fr: 'Deuxième ville du Ghana, Kumasi est un grand centre commercial autour du marché de Kejetia.', en: 'Ghana’s second city, Kumasi is a major trading centre around Kejetia market.' }, tip: { fr: 'Si tu vends depuis Accra, passe par un service de colis interurbain et envoie le numéro de suivi au client sur WhatsApp.', en: 'If you sell from Accra, use an intercity parcel service and send the tracking number to the customer on WhatsApp.' } },
  { slug: 'nairobi', name: 'Nairobi', country: 'kenya', big: true, areas: ['Westlands', 'Kilimani', 'Karen', 'Eastleigh', 'South B', 'Kasarani', 'Embakasi', 'Ruaka', 'Rongai', 'CBD'], note: { fr: 'Capitale du Kenya, Nairobi est la ville de M-Pesa : beaucoup de clients préfèrent payer par mobile, avant ou à la livraison.', en: 'Kenya’s capital, Nairobi is M-Pesa’s home town: many customers prefer to pay by mobile, before or on delivery.' }, tip: { fr: 'Propose le paiement M-Pesa à la livraison : le client paie devant le livreur, sans manipuler d’espèces.', en: 'Offer M-Pesa payment on delivery: the customer pays in front of the rider, with no cash involved.' } },
  { slug: 'kigali', name: 'Kigali', country: 'rwanda', big: true, areas: ['Nyarugenge', 'Kicukiro', 'Gasabo', 'Kimihurura', 'Remera', 'Kacyiru', 'Nyamirambo', 'Kibagabaga', 'Gikondo', 'Kanombe'], note: { fr: 'Capitale du Rwanda, Kigali est une ville propre et bien organisée, où le paiement par MTN MoMo est très courant.', en: 'Rwanda’s capital, Kigali is a clean, well organised city where paying with MTN MoMo is very common.' }, tip: { fr: 'Les adresses sont bien structurées par district et secteur : demande-les dans ton formulaire pour accélérer les livraisons.', en: 'Addresses are well structured by district and sector: ask for them in your form to speed up deliveries.' } },
  { slug: 'casablanca', name: 'Casablanca', country: 'maroc', big: true, areas: ['Maârif', 'Gauthier', 'Ain Diab', 'Sidi Maârouf', 'Hay Hassani', 'Derb Sultan', 'Ain Sebaâ', 'Sidi Moumen', 'Bernoussi', 'Bourgogne'], note: { fr: 'Capitale économique du Maroc, Casablanca est le premier marché du e-commerce marocain, où le paiement à la livraison reste très répandu.', en: 'Morocco’s economic capital, Casablanca is the largest e-commerce market in the country, where cash on delivery is still very common.' }, tip: { fr: 'Les sociétés de livraison locales proposent souvent la collecte et le reversement des fonds : compare leurs délais de reversement.', en: 'Local delivery companies often offer pickup and cash remittance: compare how quickly they pay you back.' } },
]

const country = (slug: string) => COUNTRIES.find((c) => c.slug === slug)!

/** Canaux par lesquels arrivent souvent les commandes, pour les marchés hors d'Afrique (vague 2). */
const SOCIAL: Record<string, L10n> = {
  'moyen-orient': { fr: 'une publicité Instagram, Snapchat ou TikTok, ou un message WhatsApp', en: 'an Instagram, Snapchat or TikTok ad, or a WhatsApp message' },
  europe: { fr: 'une publicité Facebook, Instagram ou TikTok', en: 'a Facebook, Instagram or TikTok ad' },
  'amerique-latine': { fr: 'une publicité Facebook, Instagram ou TikTok, ou un message WhatsApp', en: 'a Facebook, Instagram or TikTok ad, or a WhatsApp message' },
  asie: { fr: 'une publicité sur les réseaux sociaux ou un message sur la messagerie la plus utilisée du pays', en: 'a social media ad or a message on the country’s most used messaging app' },
  // Vague 3.
  'europe-ouest': { fr: 'une publicité Instagram, TikTok ou Facebook, ou un message WhatsApp', en: 'an Instagram, TikTok or Facebook ad, or a WhatsApp message' },
  'caucase-asie-centrale': { fr: 'une publicité Instagram ou Facebook, ou un message sur Telegram ou WhatsApp', en: 'an Instagram or Facebook ad, or a message on Telegram or WhatsApp' },
  'amerique-nord': { fr: 'une publicité Instagram, TikTok ou Facebook, ou un message direct', en: 'an Instagram, TikTok or Facebook ad, or a direct message' },
  oceanie: { fr: 'une publicité Instagram, TikTok ou Facebook, ou un message direct', en: 'an Instagram, TikTok or Facebook ad, or a direct message' },
}

const build = (d: CityData): CityPage => {
  const c = country(d.country)
  const mm = c.mobileMoney.length ? c.mobileMoney.join(', ') : ''
  const a3 = d.areas.slice(0, 3).join(', ')
  const a5 = d.areas.slice(0, 5).join(', ')
  const cur = c.currency.code
  // Nom anglais de la ville s'il diffère (Varsovie / Warsaw), utilisé dans tous les textes anglais.
  const nE = d.nameEn ?? d.name
  // Devise que Zuri sait afficher ; sinon prix en USD (ou EUR) avec le montant local précisé, comme sur la page pays.
  const managed = (CURRENCIES as readonly string[]).includes(cur)
  const priceFr = managed ? `Tes prix s’affichent en ${c.currency.label.fr} (${cur}).` : `Le ${c.currency.label.fr} n’est pas encore géré à l’affichage sur Zuri : affiche tes prix en dollars (USD) et précise le montant local dans la description ou à la confirmation.`
  const priceEn = managed ? `Your prices are shown in ${c.currency.label.en} (${cur}).` : `The ${c.currency.label.en} is not supported for display on Zuri yet: show your prices in US dollars (USD) and state the local amount in the description or when confirming.`
  const base = {
    slug: d.slug,
    name: d.name,
    ...(d.nameEn ? { nameEn: d.nameEn } : {}),
    country: d.country,
    areas: d.areas,
    title: { fr: `Vendre en ligne à ${d.name} : boutique et livraison | Zuri`, en: `Sell online in ${nE}: store and delivery | Zuri` },
    description: {
      fr: `Crée ta boutique en ligne à ${d.name} : paiement à la livraison${mm ? ', Mobile Money' : ''}, zones de livraison (${a3}…), confirmation des commandes. Gratuit.`,
      en: `Start an online store in ${nE}: cash on delivery${mm ? ', Mobile Money' : ''}, delivery zones (${a3}…), order confirmation. Free.`,
    },
    h1: { fr: `Vendre en ligne à ${d.name}, de ${d.areas[0]} à ${d.areas[d.areas.length - 1]}`, en: `Selling online in ${nE}, from ${d.areas[0]} to ${d.areas[d.areas.length - 1]}` },
    intro: {
      fr: `${d.note.fr} Voici comment lancer ta boutique en ligne à ${d.name}, organiser tes zones de livraison quartier par quartier et encaisser tes clients en paiement à la livraison${mm ? ` ou par Mobile Money (${mm})` : ''}.`,
      en: `${d.note.en} Here is how to launch your online store in ${nE}, organise delivery zones area by area and get paid with cash on delivery${mm ? ` or Mobile Money (${mm})` : ''}.`,
    },
  }
  const freeFaq = { q: { fr: `Peut-on vendre en ligne à ${d.name} sans payer d’abonnement ?`, en: `Can I sell online in ${nE} without a subscription?` }, a: { fr: 'Oui. Zuri est gratuit pendant le lancement, sans commission sur tes ventes. Tu crées ta boutique en quelques minutes depuis ton téléphone.', en: 'Yes. Zuri is free during launch, with no commission on your sales. You can create your store in minutes from your phone.' } }

  // Grands marchés du paiement à la livraison hors d'Afrique (vague 2) : livraison par coursier ou société de livraison
  // qui encaisse à la porte, paiement à la livraison seulement (pas de paiement en ligne Zuri dans ces pays).
  // Vague 3, pays où le paiement à la livraison est minoritaire : transporteurs, points relais et casiers, paiement en ligne
  // dominant. Zuri y sert surtout au vendeur qui livre lui-même (ou avec un livreur qui encaisse) ou propose le retrait.
  if (c.codRare) {
    const social = SOCIAL[c.region] ?? SOCIAL.europe!
    return {
      ...base,
      description: {
        fr: `Crée ta boutique en ligne à ${d.name} : commandes en 30 secondes, confirmation par message, zones de livraison (${a3}…), livraison par toi-même ou retrait. Gratuit.`,
        en: `Start an online store in ${nE}: 30 second orders, confirmation by message, delivery zones (${a3}…), your own delivery or pickup. Free.`,
      },
      intro: {
        fr: `${d.note.fr} Voici comment lancer ta boutique en ligne à ${d.name}, organiser tes zones de livraison quartier par quartier et confirmer chaque commande avant de livrer.`,
        en: `${d.note.en} Here is how to launch your online store in ${nE}, organise delivery zones area by area and confirm every order before delivering.`,
      },
      local: [
        {
          fr: `À ${d.name}, la plupart des achats en ligne se paient en ligne (carte, virement ou portefeuille) et arrivent par transporteur, en point relais ou en casier. Zuri convient surtout si tu livres toi-même dans la ville, si tu proposes le retrait ou la remise en main propre, et si tes ventes commencent par ${social.fr} : le client commande en 30 secondes, tu confirmes par appel ou par message, puis tu livres.`,
          en: `In ${nE}, most online purchases are paid online (card, bank transfer or wallet) and arrive by carrier, at a pickup point or in a locker. Zuri fits best if you deliver yourself within the city, offer pickup or hand delivery, and if your sales start with ${social.en}: customers order in 30 seconds, you confirm by call or message, then you deliver.`,
        },
        {
          fr: `${priceFr} Le paiement en ligne n’est pas encore proposé par Zuri ${c.inName}. Le paiement à la livraison est possible quand tu livres toi-même ou avec un livreur qui encaisse pour toi, mais il est minoritaire dans le pays : dis clairement sur ta page comment le client paie.`,
          en: `${priceEn} Online payment is not offered by Zuri in ${c.name.en} yet. Cash on delivery works when you deliver yourself or use a courier who collects for you, but it is a minority choice in the country: state clearly on your page how customers pay.`,
        },
      ],
      delivery: [
        { fr: `Crée des zones de livraison par quartier ou secteur (${a5}…) avec un prix et un délai pour chacune, et une zone « retrait » gratuite si tu proposes le retrait.`, en: `Create delivery zones by district or area (${a5}…) with a price and a delay for each, and a free “pickup” zone if you offer pickup.` },
        d.tip,
        { fr: 'Confirme chaque commande par appel ou par message, et fixe avec le client un créneau de livraison ou de retrait.', en: 'Confirm every order by call or message, and agree on a delivery or pickup slot with the customer.' },
        { fr: 'Demande une adresse complète dans le formulaire (numéro, étage, code d’accès ou nom sur l’interphone) et un numéro joignable.', en: 'Ask for a full address in the form (number, floor, door code or name on the intercom) and a reachable number.' },
        { fr: 'Suis ton taux de livraison par zone : si une zone pose problème, renforce la confirmation ou ajuste le prix de cette zone.', en: 'Track your delivery rate by zone: if one zone causes trouble, strengthen confirmation or adjust that zone’s price.' },
      ],
      faqs: [
        freeFaq,
        { q: { fr: `Comment fixer mes frais de livraison à ${d.name} ?`, en: `How should I set delivery fees in ${nE}?` }, a: { fr: `Pars de ton coût réel par zone (temps, carburant ou tarif du transporteur, par exemple pour ${a3}) et ajoute une petite marge. Sur Zuri, chaque zone a son prix, affiché automatiquement au client, et tu peux offrir la livraison au-dessus d’un montant.`, en: `Start from your real cost per zone (time, fuel or carrier rate, for example for ${a3}) and add a small margin. On Zuri, each zone has its own price, shown automatically to customers, and you can offer free delivery above a set amount.` } },
        { q: { fr: `Quels moyens de paiement proposer à ${d.name} ?`, en: `Which payment methods can I offer in ${nE}?` }, a: { fr: `Avec Zuri ${c.inName}, le client paie à la livraison ou au retrait. Le paiement en ligne n’y est pas encore proposé par Zuri. Si tu demandes un acompte ou un virement, c’est sur ton propre compte, en dehors de Zuri.`, en: `With Zuri in ${c.name.en}, customers pay on delivery or at pickup. Online payment is not offered by Zuri there yet. If you ask for a deposit or a transfer, it goes to your own account, outside Zuri.` } },
        { q: { fr: `Je ne livre pas moi-même à ${d.name}, comment faire ?`, en: `I do not deliver myself in ${nE}, what can I do?` }, a: { fr: 'Demande aux transporteurs et coursiers locaux s’ils proposent un envoi contre remboursement : quand il existe, il est souvent payant et moins courant que l’envoi prépayé. Sinon, propose le retrait chez toi ou la remise en main propre.', en: 'Ask local carriers and couriers whether they offer cash on delivery shipping: when it exists, it often costs extra and is less common than prepaid shipping. Otherwise, offer pickup or hand delivery.' } },
      ],
    }
  }
  if (isCodWorld(c)) {
    const social = SOCIAL[c.region] ?? SOCIAL.europe!
    return {
      ...base,
      local: [
        {
          fr: `À ${d.name}, beaucoup de ventes en ligne des petites boutiques commencent par ${social.fr}, et se terminent par une confirmation par appel ou par message, puis une livraison par coursier ou par une société de livraison qui encaisse à la porte. Pour une première commande dans une boutique qu’il ne connaît pas, payer à la réception rassure le client.`,
          en: `In ${nE}, many online sales from small stores start with ${social.en}, and end with a confirmation call or message, then delivery by a courier or a delivery company that collects payment at the door. On a first order from a store they do not know, paying on receipt reassures customers.`,
        },
        {
          fr: `${priceFr} Avec Zuri, tu encaisses tes clients en paiement à la livraison : le livreur ou la société de livraison récupère l’argent et te le reverse. Le paiement en ligne n’est pas encore proposé par Zuri ${c.inName}.`,
          en: `${priceEn} With Zuri, you get paid through cash on delivery: the courier or delivery company collects the money and pays it back to you. Online payment is not offered by Zuri in ${c.name.en} yet.`,
        },
      ],
      delivery: [
        { fr: `Crée des zones de livraison par quartier ou secteur (${a5}…) avec un prix et un délai pour chacune.`, en: `Create delivery zones by district or area (${a5}…) with a price and a delay for each.` },
        d.tip,
        { fr: 'Confirme chaque commande par appel ou par message dans l’heure, et rappelle le client la veille ou le matin de la livraison.', en: 'Confirm every order by call or message within the hour, and remind the customer the day before or the morning of delivery.' },
        { fr: 'Demande une adresse complète dans le formulaire (bâtiment, étage, repère connu si besoin) et un numéro joignable : c’est ce qui évite le plus de livraisons manquées.', en: 'Ask for a full address in the form (building, floor, a known landmark if needed) and a reachable number: that is what prevents the most failed deliveries.' },
        { fr: 'Suis ton taux de livraison par zone : si une zone refuse beaucoup de colis, renforce la confirmation (appel puis message la veille) ou ajuste tes frais pour cette zone.', en: 'Track your delivery rate by zone: if one zone refuses many parcels, strengthen confirmation (a call, then a message the day before) or adjust your fees there.' },
      ],
      faqs: [
        freeFaq,
        { q: { fr: `Comment fixer mes frais de livraison à ${d.name} ?`, en: `How should I set delivery fees in ${nE}?` }, a: { fr: `Pars du prix demandé par ta société de livraison pour chaque zone (par exemple ${a3}), avec ses frais d’encaissement s’il y en a, et ajoute une petite marge pour les colis refusés. Sur Zuri, chaque zone a son prix, affiché automatiquement au client.`, en: `Start from your delivery company’s price for each zone (for example ${a3}), including any cash collection fee, and add a small buffer for refused parcels. On Zuri each zone has its own price, shown automatically to the customer.` } },
        { q: { fr: `Quels moyens de paiement proposer à ${d.name} ?`, en: `Which payment methods can I offer in ${nE}?` }, a: { fr: `Le paiement à la livraison : c’est le moyen d’encaisser avec Zuri ${c.inName}. Le paiement en ligne n’y est pas encore proposé par Zuri.`, en: `Cash on delivery: that is how you get paid with Zuri in ${c.name.en}. Online payment is not offered by Zuri there yet.` } },
        { q: { fr: `Je n’ai pas de livreur à ${d.name}, comment faire ?`, en: `I have no courier in ${nE}, what can I do?` }, a: { fr: 'Passe par une société de livraison locale qui propose l’encaissement à la livraison, teste-la sur quelques commandes, puis garde celles qui livrent vite et te reversent l’argent à temps.', en: 'Use a local delivery company that offers cash on delivery collection, test it on a few orders, then keep those that deliver fast and pay you back on time.' } },
      ],
    }
  }
  return {
    ...base,
    local: [
      {
        fr: `À ${d.name}, la plupart des ventes en ligne commencent par une publicité Facebook, TikTok ou un statut WhatsApp, et se terminent par un appel de confirmation puis une livraison à moto. Le client veut voir le produit avant de payer : le paiement à la livraison rassure, surtout pour une première commande.`,
        en: `In ${nE}, most online sales start with a Facebook or TikTok ad or a WhatsApp status, and end with a confirmation call and a motorbike delivery. Customers want to see the product before paying: cash on delivery reassures them, especially on a first order.`,
      },
      {
        fr: `${priceFr}${mm ? ` Pour les clients qui préfèrent payer par téléphone, ${mm} sont courants : tu peux proposer un acompte ou le paiement complet avant l’envoi, notamment pour les quartiers éloignés.` : ' Le paiement à la livraison reste le moyen le plus simple à proposer ; pour le paiement en ligne, il faut un prestataire de paiement qui couvre le pays.'}`,
        en: `${priceEn}${mm ? ` For customers who prefer paying by phone, ${mm} are common: you can offer a deposit or full payment before shipping, especially for distant areas.` : ' Cash on delivery remains the simplest option to offer; online payment needs a payment provider that covers the country.'}`,
      },
    ],
    delivery: [
      { fr: `Crée des zones de livraison par commune ou quartier (${a5}…) avec un prix et un délai pour chacune.`, en: `Create delivery zones by commune or area (${a5}…) with a price and a delay for each.` },
      d.tip,
      { fr: 'Confirme chaque commande par appel ou WhatsApp dans l’heure, et rappelle le client la veille ou le matin de la livraison.', en: 'Confirm every order by call or WhatsApp within the hour, and remind the customer the day before or the morning of delivery.' },
      { fr: 'Demande un repère précis dans le formulaire (carrefour, pharmacie, école) : c’est ce qui fait gagner le plus de temps au livreur.', en: 'Ask for a precise landmark in the form (junction, pharmacy, school): that is what saves the rider the most time.' },
      { fr: 'Suis ton taux de livraison par quartier : si une zone refuse beaucoup de colis, demande un petit acompte pour cette zone.', en: 'Track your delivery rate by area: if one zone refuses many parcels, ask for a small deposit there.' },
    ],
    faqs: [
      freeFaq,
      { q: { fr: `Comment fixer mes frais de livraison à ${d.name} ?`, en: `How should I set delivery fees in ${nE}?` }, a: { fr: `Pars du prix demandé par ton livreur pour chaque zone (par exemple ${a3}) et ajoute une petite marge pour les colis refusés. Sur Zuri, chaque zone a son prix, affiché automatiquement au client.`, en: `Start from your rider’s price for each zone (for example ${a3}) and add a small buffer for refused parcels. On Zuri each zone has its own price, shown automatically to the customer.` } },
      { q: { fr: `Quels moyens de paiement proposer à ${d.name} ?`, en: `Which payment methods should I offer in ${nE}?` }, a: { fr: mm ? `Le paiement à la livraison, plus ${mm} pour ceux qui veulent payer par téléphone.` : 'Le paiement à la livraison en priorité. Pour le paiement en ligne, il faut un prestataire de paiement qui couvre le pays.', en: mm ? `Cash on delivery, plus ${mm} for customers who want to pay by phone.` : 'Cash on delivery first. Online payment needs a payment provider that covers the country.' } },
      { q: { fr: `Je n’ai pas de livreur à ${d.name}, comment faire ?`, en: `I have no rider in ${nE}, what can I do?` }, a: { fr: 'Commence avec une société de livraison locale ou un livreur indépendant recommandé, teste sur quelques commandes, puis garde ceux qui livrent vite et rendent l’argent à temps.', en: 'Start with a local delivery company or a recommended independent rider, test on a few orders, then keep those who deliver fast and pay you back on time.' } },
    ],
  }
}

export const CITIES: CityPage[] = [...D, ...CITIES_W1_AUSTRALE, ...CITIES_W1_NORD_EST, ...CITIES_W1_PETITS, ...CITIES_W2_GOLFE, ...CITIES_W2_EUROPE_EST, ...CITIES_W2_EUROPE_SUD, ...CITIES_W2_LATAM, ...CITIES_W2_ASIE_SUD_EST, ...CITIES_W2_ASIE_SUD,
  ...CITIES_W3_EUROPE_OUEST, ...CITIES_W3_EUROPE_NORD, ...CITIES_W3_EUROPE_CENTRE, ...CITIES_W3_BALKANS, ...CITIES_W3_MOYEN_ORIENT, ...CITIES_W3_CAUCASE, ...CITIES_W3_AMERIQUE_SUD, ...CITIES_W3_AMERIQUE_CENTRALE, ...CITIES_W3_CARAIBES, ...CITIES_W3_ASIE_EST, ...CITIES_W3_ASIE_AUTRES, ...CITIES_W3_OCEANIE, ...CITIES_W3_AMERIQUE_NORD, ...CITIES_W3_LOCALES].map(build)
export const findCity = (slug: string) => CITIES.find((c) => c.slug === slug)
/** Nom de la ville dans la langue de la page (nom anglais s'il diffère). */
export const cityName = (c: { name: string; nameEn?: string }, lang: Lang) => (lang === 'en' && c.nameEn ? c.nameEn : c.name)

/** Données brutes d'une ville (note locale, conseil de livraison) : utilisées par les pages « métier × ville » (combos.ts). */
export const cityNote = (slug: string) => D.find((d) => d.slug === slug)?.note
export const cityTip = (slug: string) => D.find((d) => d.slug === slug)?.tip
