// Contrôle : chaque pays et ville a ses images (couverture pays, partage pays et villes) et ses couleurs de drapeau.
// Usage : bun check.ts
import { existsSync } from 'node:fs'
import { COUNTRIES } from '../../src/content/seo/countries'
import { CITIES } from '../../src/content/seo/cities'
import { FLAGS } from './scenes'

const PUB = import.meta.dir + '/../../public'
let missing = 0
const miss = (what: string) => (missing++, console.log('manque', what))
for (const c of COUNTRIES) {
  if (!FLAGS[c.slug] && !FLAGS[c.slug.replace(/-local$/, '')]) miss(`couleurs ${c.slug} (${c.iso})`)
  if (!existsSync(`${PUB}/img/pays/${c.slug}.webp`)) miss(`img/pays/${c.slug}.webp`)
  for (const l of ['fr', 'en']) if (!existsSync(`${PUB}/og/${l}/pays/${c.slug}.jpg`)) miss(`og/${l}/pays/${c.slug}.jpg`)
}
for (const c of CITIES) for (const l of ['fr', 'en']) if (!existsSync(`${PUB}/og/${l}/villes/${c.slug}.jpg`)) miss(`og/${l}/villes/${c.slug}.jpg`)
console.log(COUNTRIES.length, 'pays,', CITIES.length, 'villes,', missing, 'manquants')
