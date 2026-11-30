// Génère couvertures WebP (1280×720) et images de partage JPEG (1200×630) en illustrations vectorielles.
// Usage : bun gen.ts [--write] [--missing] [--only=guides,pays,generic,og,villes] [--filter=slug]
// --missing : ne crée que les fichiers absents (les images existantes ne sont pas réécrites).
import sharp from 'sharp'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { GUIDES } from '../../src/content/seo/guides'
import { COUNTRIES } from '../../src/content/seo/countries'
import { CITIES, cityName } from '../../src/content/seo/cities'
import * as L from './lib'
import { background, guideScene, countryScene, genericScene, type Scene } from './scenes'

const ROOT = import.meta.dir + '/../../public'
const args = process.argv.slice(2)
const WRITE = args.includes('--write')
const MISSING = args.includes('--missing')
const ONLY = (args.find((a) => a.startsWith('--only='))?.slice(7) ?? 'guides,pays,generic,og').split(',')
const FILTER = args.find((a) => a.startsWith('--filter='))?.slice(9)
const OUT = WRITE ? ROOT : import.meta.dir + '/preview'

const CAT: Record<string, { fr: string; en: string }> = {
  vendre: { fr: 'Vendre en ligne', en: 'Selling online' },
  publicite: { fr: 'Publicité', en: 'Advertising' },
  cod: { fr: 'Paiement à la livraison', en: 'Cash on delivery' },
  paiement: { fr: 'Paiement', en: 'Payments' },
  saisonnier: { fr: 'Saisons et fêtes', en: 'Seasons and holidays' },
  produit: { fr: 'Produits', en: 'Products' },
}
const REGION: Record<string, { fr: string; en: string }> = {
  'afrique-ouest': { fr: 'Afrique de l’Ouest', en: 'West Africa' },
  'afrique-centrale': { fr: 'Afrique centrale', en: 'Central Africa' },
  'afrique-est': { fr: 'Afrique de l’Est', en: 'East Africa' },
  'afrique-nord': { fr: 'Afrique du Nord', en: 'North Africa' },
  'afrique-australe': { fr: 'Afrique australe', en: 'Southern Africa' },
  'ocean-indien': { fr: 'Océan Indien', en: 'Indian Ocean' },
  diaspora: { fr: 'Diaspora', en: 'Diaspora' },
  'moyen-orient': { fr: 'Golfe et Moyen-Orient', en: 'Gulf and Middle East' },
  europe: { fr: 'Europe centrale, de l’Est et du Sud', en: 'Central, Eastern and Southern Europe' },
  'amerique-latine': { fr: 'Amérique latine et Caraïbes', en: 'Latin America and the Caribbean' },
  asie: { fr: 'Asie', en: 'Asia' },
  'europe-ouest': { fr: 'Europe de l’Ouest et du Nord', en: 'Western and Northern Europe' },
  'caucase-asie-centrale': { fr: 'Caucase et Asie centrale', en: 'Caucasus and Central Asia' },
  'amerique-nord': { fr: 'Amérique du Nord', en: 'North America' },
  oceanie: { fr: 'Océanie', en: 'Oceania' },
}

const sizes: Record<string, number[]> = {}
async function save(svg: string | (() => string), file: string, kind: 'webp' | 'jpg', group: string) {
  const path = `${OUT}/${file}`
  if (MISSING && existsSync(`${ROOT}/${file}`)) return
  if (typeof svg === 'function') svg = svg()
  mkdirSync(path.slice(0, path.lastIndexOf('/')), { recursive: true })
  const img = sharp(Buffer.from(svg), { density: 72 })
  if (kind === 'webp') await img.webp({ quality: 82, effort: 4, smartSubsample: true }).toFile(path)
  else await img.jpeg({ quality: 85, mozjpeg: true }).toFile(path)
  ;(sizes[group] ??= []).push(statSync(path).size)
}

function coverSvg(sc: Scene, key: string) {
  const r = L.rng('bg:' + key)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">${background(sc, r)}${sc.art}</svg>`
}

function wrap(text: string, size: number, maxW: number) {
  const words = text.replace(/ ([:;!?])/g, ' $1').split(' ')
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w
    if (L.textWidth(t.replace(/ /g, ' '), size) > maxW && cur) {
      lines.push(cur)
      cur = w
    } else cur = t
  }
  if (cur) lines.push(cur)
  return lines.map((l) => l.replace(/ /g, ' '))
}


/** Partie gauche commune des images de partage : marque, étiquette, titre, adresse du site. */
function ogText(label: string, title: string, dark: boolean, dy = 0) {
  const ink = dark ? '#ffffff' : L.INK
  let svg = ''
  // marque
  svg += `<rect x="64" y="50" width="48" height="48" rx="12" fill="#f59e0b"/>` + L.txt('Z', 88, 85, 30, L.INK, { anchor: 'middle' }) + L.txt('Zuri', 126, 85, 30, ink)
  // titre
  const maxW = 525
  let size = 58, lines = wrap(title, size, maxW)
  while ((lines.length > 3 && size > 44) || (lines.length > 4 && size > 36)) {
    size -= 2
    lines = wrap(title, size, maxW)
  }
  const lh = size * 1.16
  const labelSize = 21
  const blockH = labelSize + 26 + lines.length * lh
  const top = Math.max(150, 330 - blockH / 2) + dy
  const labelUp = label.toLocaleUpperCase('fr')
  let ls = labelSize
  while (L.textWidth(labelUp, ls, 'b', 2) > maxW + 20 && ls > 14) ls--
  svg += L.txt(labelUp, 64, top + labelSize, ls, dark ? '#fbbf24' : '#b45309', { spacing: 2 })
  lines.forEach((l, i) => (svg += L.txt(l, 64, top + labelSize + 26 + size * 0.92 + i * lh, size, ink)))
  svg += L.txt('zurisell.store', 64, 592, 22, dark ? '#d6d3d1' : '#44403c', { weight: 'm' })
  return svg
}

function ogSvg(sc: Scene, key: string, label: string, title: string) {
  const W = 1200, H = 630
  const r = L.rng('bg:' + key)
  const dark = !!sc.dark
  const mid = L.id('m'), gid = L.id('fade')
  const s = 0.78
  const tx = 412, ty = H - 720 * s
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
  svg += background(sc, r, W, H)
  svg += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0.49" stop-color="#000"/><stop offset="0.58" stop-color="#fff"/></linearGradient><mask id="${mid}"><rect width="${W}" height="${H}" fill="url(#${gid})"/></mask></defs>`
  svg += `<g mask="url(#${mid})"><g transform="translate(${tx} ${ty}) scale(${s})">${sc.art}</g></g>`
  return svg + ogText(label, title, dark) + '</svg>'
}

/** Palettes de CityArt.astro (même choix déterministe selon le nom de la ville). */
const CITY_PALS = [
  ['#fde68a', '#f59e0b', '#b45309'],
  ['#bbf7d0', '#22c55e', '#15803d'],
  ['#bae6fd', '#0ea5e9', '#0369a1'],
  ['#fecaca', '#f97316', '#c2410c'],
  ['#ddd6fe', '#8b5cf6', '#6d28d9'],
]
/** Image de partage d'une ville : texte à gauche, horizon, repères de quartiers, route et livreur à droite (style CityArt). */
function cityOgSvg(name: string, areas: string[], label: string, title: string) {
  const W = 1200, H = 630
  let seed = [...name].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7)
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 1000) / 1000
  const [soft, mid, deep] = CITY_PALS[Math.floor(rnd() * CITY_PALS.length)]!
  const gid = L.id('sky')
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
  svg += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${soft}"/><stop offset="1" stop-color="#fffbeb"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${gid})"/>`
  svg += `<circle cx="1080" cy="110" r="50" fill="#fff" opacity="0.7"/>`
  const road = 470
  // horizon : immeubles du fond puis du premier plan
  for (let i = 0; i < 8; i++) {
    const w = 52 + rnd() * 26, h = 110 + rnd() * 130, x = 720 + i * 62 + rnd() * 10
    svg += `<rect x="${x.toFixed(1)}" y="${(road - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${mid}" opacity="0.35"/>`
  }
  for (let i = 0; i < 6; i++) {
    const w = 52 + rnd() * 18, h = 80 + rnd() * 100, x = 740 + i * 78
    svg += `<rect x="${x}" y="${(road - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${deep}" opacity="0.85"/>`
    svg += `<rect x="${x + 13}" y="${(road - h + 12).toFixed(1)}" width="${(w - 26).toFixed(1)}" height="9" rx="2" fill="#fef3c7" opacity="0.8"/>`
  }
  svg += `<rect x="680" y="${road}" width="520" height="${H - road}" fill="#44403c"/><path d="M680 540 H1200" stroke="#fef3c7" stroke-width="5" stroke-dasharray="30 22"/>`
  // livreur (dessin de CityArt agrandi)
  svg += `<g transform="translate(901 86) scale(1.5)"><circle cx="16" cy="276" r="11" fill="#1c1917" stroke="#fafaf9" stroke-width="2"/><circle cx="62" cy="276" r="11" fill="#1c1917" stroke="#fafaf9" stroke-width="2"/><path d="M14 270h30l10-14h10l-6 16" fill="none" stroke="#fafaf9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="2" y="240" width="26" height="22" rx="4" fill="#f59e0b"/><circle cx="42" cy="228" r="8" fill="#fafaf9"/><path d="M40 236l-6 22h16" fill="none" stroke="#fafaf9" stroke-width="6" stroke-linecap="round"/></g>`
  // repères des deux premiers quartiers
  const pins: [number, number][] = [[760, 140], [930, 210]]
  areas.slice(0, 2).forEach((a, i) => {
    const [x, y] = pins[i]!
    let fs = 17
    while (L.textWidth(a, fs) > W - (x + 30) - 40 && fs > 12) fs--
    const tw = L.textWidth(a, fs)
    svg += `<g transform="translate(${x} ${y}) scale(1.25)"><path d="M0 0c-11 0-19 8-19 18 0 13 19 30 19 30s19-17 19-30C19 8 11 0 0 0z" fill="#1c1917"/><circle cx="0" cy="18" r="7" fill="#f59e0b"/></g>`
    svg += `<rect x="${x + 30}" y="${y + 8}" width="${(tw + 28).toFixed(1)}" height="32" rx="16" fill="#fff"/>` + L.txt(a, x + 44, y + 30, fs, L.INK)
  })
  return svg + ogText(label, title, false, -12) + '</svg>'
}

const want =(k: string) => !FILTER || k.includes(FILTER)

if (ONLY.includes('guides') || ONLY.includes('og')) {
  const catCount: Record<string, number> = {}
  for (const g of GUIDES) {
    const slug = g.slug.fr
    const idx = (catCount[g.category] = (catCount[g.category] ?? -1) + 1)
    if (!want(slug)) continue
    const sc = guideScene(slug, g.category, idx)
    if (ONLY.includes('guides')) await save(coverSvg(sc, slug), `img/guides/${slug}.webp`, 'webp', 'img/guides')
    if (ONLY.includes('og'))
      for (const lang of ['fr', 'en'] as const) await save(ogSvg(guideScene(slug, g.category, idx), slug, `Guide · ${CAT[g.category]![lang]}`, g.title[lang]), `og/${lang}/guides/${slug}.jpg`, 'jpg', `og/${lang}/guides`)
  }
}
if (ONLY.includes('pays') || ONLY.includes('og')) {
  for (const c of COUNTRIES) {
    if (!want(c.slug)) continue
    if (ONLY.includes('pays')) await save(coverSvg(countryScene(c.slug, c.currency.code), c.slug), `img/pays/${c.slug}.webp`, 'webp', 'img/pays')
    if (ONLY.includes('og'))
      for (const lang of ['fr', 'en'] as const) {
        const label = (lang === 'fr' ? 'Vendre par pays · ' : 'Sell by country · ') + REGION[c.region]![lang]
        await save(ogSvg(countryScene(c.slug, c.currency.code), c.slug, label, c.h1[lang]), `og/${lang}/pays/${c.slug}.jpg`, 'jpg', `og/${lang}/pays`)
      }
  }
}
if (ONLY.includes('villes')) {
  for (const c of CITIES) {
    if (!want(c.slug)) continue
    const country = COUNTRIES.find((k) => k.slug === c.country)
    for (const lang of ['fr', 'en'] as const) {
      const n = cityName(c, lang)
      const label = (lang === 'fr' ? 'Vendre par ville · ' : 'Sell by city · ') + (country ? country.name[lang] : '')
      const title = lang === 'fr' ? `Vendre en ligne à ${n}` : `Selling online in ${n}`
      await save(() => cityOgSvg(c.name, c.areas, label, title), `og/${lang}/villes/${c.slug}.jpg`, 'jpg', `og/${lang}/villes`)
    }
  }
}
if (ONLY.includes('generic')) {
  for (const k of ['alternatives', 'comparatif', 'guides', 'home', 'outils', 'pays']) {
    if (!want(k)) continue
    await save(coverSvg(genericScene(k), 'generic-' + k), `img/generic/${k}.webp`, 'webp', 'img/generic')
  }
}
for (const [k, v] of Object.entries(sizes)) console.log(k.padEnd(18), String(v.length).padStart(3), 'fichiers, moy.', (v.reduce((a, b) => a + b, 0) / v.length / 1024).toFixed(1), 'Ko, max', (Math.max(...v) / 1024).toFixed(1), 'Ko')
console.log('->', OUT)
