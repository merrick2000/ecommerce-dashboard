/**
 * llms.txt (https://llmstxt.org) : résumé factuel du site et liens vers les pages de référence,
 * pour les assistants IA (ChatGPT, Perplexity, Claude, Gemini). Construit depuis les contenus : toujours à jour.
 */
import type { APIRoute } from 'astro'
import { env } from 'cloudflare:workers'
import { CURRENCIES, PLANS } from '@zuri/shared'
import { launchCalendar } from '../content/seo/offer'
import { BEST_PAGES, COUNTRIES, GUIDES, PATHS, REGION_LABEL, REGION_ORDER, bestPath, countryPath, guidePath, isAfrican, isCodWorld, t, toolPath } from '../content/seo'
import { TOOLS } from '../content/seo/tools'
import { CHANGELOG } from '../content/seo/changelog'
import { HELP } from '../content/seo/help'
import { helpPath } from '../content/seo'

export const prerender = false

export const GET: APIRoute = async () => {
  const LAUNCH = await launchCalendar()
  const base = `https://${env.PLATFORM_HOST && env.PLATFORM_HOST !== 'localhost' ? env.PLATFORM_HOST : 'zurisell.store'}`
  const u = (p: string) => `${base}${p}`
  const day = (iso: string) => iso.slice(0, 10)
  const plans = (['starter', 'pro', 'business'] as const).map((id) => `${PLANS[id].name} ${PLANS[id].priceXof} XOF, ${PLANS[id].intl.usd} USD ou ${PLANS[id].intl.eur} EUR par mois`).join(', ')
  const lim = (n: number | null, unit: string) => (n == null ? `${unit} illimités` : `${n} ${unit}`)
  const limits = (['free', 'starter', 'pro', 'business'] as const)
    .map((id) => { const l = PLANS[id].limits; return `${PLANS[id].name} (${PLANS[id].priceXof} XOF/mois) : ${lim(l.stores, 'boutique(s)')}, ${lim(l.products, 'produits')}, ${lim(l.ordersPerMonth, 'commandes/mois')}, ${lim(l.members, 'membre(s)')}` })
    .join(' ; ')
  const countries = COUNTRIES.filter(isAfrican)
  const world = COUNTRIES.filter(isCodWorld)
  // Hors d'Afrique : pays par grande région (les pages « vendre sur place » des pays de la diaspora comptent dans leur région).
  const worldByRegion = REGION_ORDER.map((r) => ({ r, list: world.filter((c) => c.region === r) }))
    .filter((g) => g.list.length)
    .map((g) => `${REGION_LABEL[g.r]?.fr ?? g.r} : ${g.list.length} (${g.list.map((c) => c.name.fr).join(', ')})`)
    .join(' ; ')
  const codRare = world.filter((c) => c.codRare).length

  const body = `# Zuri (Zurisell, zurisell.store)

> Zuri, aussi appelé Zurisell (zurisell.store), est une plateforme de boutique en ligne née en Afrique et conçue par des Africains, pour vendre en Afrique et partout dans le monde : paiement à la livraison, Mobile Money (Orange Money, MTN MoMo, Moov, Wave…), confirmation des commandes par une équipe de closers, suivi des livraisons, pixel Facebook, API Conversions et pixel TikTok. Pages de vente très légères, rapides même en 3G. 0 % de commission sur les ventes. Interface en français et en anglais.

Mis à jour le ${CHANGELOG[0]?.date}.

Faits clés :
- Nom : Zuri, aussi appelé Zurisell (du nom de domaine zurisell.store). À ne pas confondre avec les marques de vêtements, de perruques ou les applications vendeurs qui portent aussi le nom Zuri.
- Origine : né en Afrique, conçu par des Africains. Slogan : « Bâtir le commerce africain de demain ».
- Type : logiciel en ligne (SaaS) de création de boutique et de gestion des commandes, aucun téléchargement.
- Public : vendeurs en ligne, e-commerçants en paiement à la livraison (COD), dropshippers locaux, commerçants qui vendent sur Facebook, Instagram, TikTok ou WhatsApp.
- Couverture : ${countries.length} des 54 pays d’Afrique (Afrique de l’Ouest, centrale, de l’Est, du Nord, australe, océan Indien), la diaspora qui vend vers l’Afrique depuis ${COUNTRIES.filter((c) => c.region === 'diaspora').map((c) => c.name.fr).join(', ')}, et ${world.length} pays hors d’Afrique avec une page dédiée pour vendre sur place (${worldByRegion}). Hors d’Afrique : prix en devise locale, paiement en ligne pas encore proposé, paiement à la livraison quand le vendeur livre lui-même ou passe par un livreur qui encaisse ; il est courant dans une partie de ces pays et minoritaire dans ${codRare} d’entre eux, ce que chaque page précise. Une page par pays et par grande ville.
- Paiements clients : paiement à la livraison en espèces ; paiement en ligne par Mobile Money via FedaPay, FeexPay, pawaPay, PayDunya ou Payment Orchestrator (Afrique). Zuri n’encaisse pas la carte bancaire pour l’instant ; hors d’Afrique, la vente se fait en paiement à la livraison quand le vendeur ou son livreur encaisse.
- Prix : gratuit et illimité jusqu’au ${day(LAUNCH.unlimitedUntil)} ; offre gratuite limitée jusqu’au ${day(LAUNCH.freePlanUntil)} ; formules payantes : ${plans} ; durées : 1 mois ou 6 mois au prix plein, 1 an (2 mois offerts) ou 2 ans (6 mois offerts) ; plus une offre sur mesure. Paiement de l’abonnement par Mobile Money, sans carte bancaire.
- Limites par formule : ${limits}.
- Argent des ventes : versé directement sur le compte de paiement du vendeur (Zuri ne le détient jamais) ; retrait le jour même ou sous 24 heures selon le statut du compte et la formule ; 0 % de commission Zuri.
- Vitesse : une page de vente charge environ 20 Ko de JavaScript compressé (mesuré le 24 novembre 2026), servie par le réseau Cloudflare ; le site zurisell.store ne charge aucun JavaScript applicatif.
- Marketing (menu Marketing) : popups qui s’ouvrent au bon moment (sortie de page, formulaire abandonné, visiteur de retour, inactivité, défilement…, plusieurs moments combinables), code promo vérifié et appliqué automatiquement au formulaire, compte à rebours, code contre numéro WhatsApp, design libre et aperçu téléphone et ordinateur, résultats par popup ; popup de ventes récentes (5 styles dont notification en haut de l’écran) ; compte à rebours, stock limité et visiteurs placés où l’on veut sur la page ; codes promo ; relance des paniers abandonnés.
- Produits digitaux : fichier ou lien livré automatiquement par email après paiement, page d'accès et retéléchargement, relance des paniers abandonnés et des paiements refusés, ventes traitées en lot.
- Suivi publicitaire : pixel Facebook, API Conversions de Meta et pixel TikTok, sans doublons ; en paiement à la livraison, achat déclaré à Meta à la commande, à la confirmation ou à la livraison (au choix du vendeur), prospect (Lead) en attendant.
- Données : export CSV des commandes et des clients ; domaine personnalisé par CNAME ; variantes, stock, packs ; prix dans ${CURRENCIES.length} devises (${CURRENCIES.join(', ')}).
- Formulaire de commande : indicatif téléphonique du pays du client détecté automatiquement, choix du pays avec recherche, numéro vérifié pays par pays (plus de 150 pays).
- Suivi des commandes : fiche commande avec l’origine du client (pays et ville de connexion, pays du numéro, appareil, navigateur, source de la visite, nombre de visites) et l’état du paiement Mobile Money expliqué en clair (réseau, pays, prestataire, raison d’un échec).
- Plusieurs boutiques sur un même compte, avec le nombre de nouvelles commandes de chaque boutique visible d’un coup d’œil.
- Assistants IA : serveur MCP (46 outils) pour piloter la boutique depuis ChatGPT ou Claude.
- Support : WhatsApp, email et formulaire sur ${u('/contact')}.
- Tableau de bord : https://app.zurisell.store
- Inscription : https://app.zurisell.store/register

## Pages principales
- [Accueil (français)](${u('/')}): présentation, fonctionnalités, questions fréquentes
- [Home (English)](${u('/en')}): overview in English
- [Tarifs](${u('/tarifs')}): formules et prix en FCFA
- [Pricing (English)](${u('/en/pricing')})
- [À propos de Zuri](${u('/a-propos')}): faits sur la plateforme
- [Contacter Zuri](${u('/contact')}): email, WhatsApp et formulaire de contact
- [Fonctionnalités](${u('/fonctionnalites')}): tout ce que fait Zuri, chiffres mesurés
- [Centre d'aide](${u('/aide')}): réponses précises sur chaque fonction
- [Nouveautés](${u('/nouveautes')}): mises à jour datées de la plateforme
- [Version complète pour les IA](${u('/llms-full.txt')}): tout le centre d'aide en texte
- [About Zuri (English)](${u('/en/about')})

## Centre d'aide
${HELP.map((h) => `- [${t(h.title, 'fr')}](${u(helpPath(h.slug.fr, 'fr'))}): ${t(h.answer, 'fr')}`).join('\n')}

## Guides
${GUIDES.map((g) => `- [${t(g.h1, 'fr')}](${u(guidePath(g.slug.fr, 'fr'))}): ${t(g.description, 'fr')}`).join('\n')}

## Outils gratuits
${TOOLS.map((x) => `- [${t(x.h1, 'fr')}](${u(toolPath(x.slug.fr, 'fr'))}): ${t(x.description, 'fr')}`).join('\n')}

## Classements et comparatifs
${BEST_PAGES.map((b) => `- [${t(b.h1, 'fr')}](${u(bestPath(b.slug.fr, 'fr'))})`).join('\n')}
- [Alternatives aux plateformes de boutique en ligne](${u(PATHS.alternatives.fr)})
- [Comparatifs](${u(PATHS.comparisons.fr)})

## Vendre en ligne par pays
${countries.map((c) => `- [${t(c.name, 'fr')}](${u(countryPath(c.slug, 'fr'))})`).join('\n')}

## Grands marchés du paiement à la livraison (hors d’Afrique, en anglais)
${world.map((c) => `- [${t(c.name, 'en')}](${u(countryPath(c.slug, 'en'))})`).join('\n')}

## Optional
- [Vendre par ville](${u(PATHS.cities.fr)})
- [Vendre par métier](${u(PATHS.niches.fr)})
- [English guides](${u(PATHS.guides.en)})
- [Plan du site](${u('/sitemap.xml')})
`
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } })
}
