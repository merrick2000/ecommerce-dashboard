/** Indicatifs (pays routés par l'API + Afrique francophone courante). */
export const DIAL: [cc: string, dial: string][] = [
  ['BJ', '229'], ['CI', '225'], ['SN', '221'], ['TG', '228'], ['BF', '226'], ['ML', '223'], ['NE', '227'], ['GN', '224'],
  ['CM', '237'], ['GA', '241'], ['CG', '242'], ['CD', '243'], ['TD', '235'], ['CF', '236'], ['MR', '222'], ['MG', '261'],
  ['MA', '212'], ['DZ', '213'], ['TN', '216'], ['GH', '233'], ['NG', '234'], ['SL', '232'], ['KE', '254'], ['RW', '250'],
  ['UG', '256'], ['TZ', '255'], ['ET', '251'], ['ZM', '260'], ['MW', '265'], ['MZ', '258'], ['LS', '266'], ['FR', '33'],
  ['BE', '32'], ['CA', '1'], ['US', '1'],
  // Vague 2 : grands marchés du paiement à la livraison.
  ['AE', '971'], ['SA', '966'], ['KW', '965'], ['QA', '974'], ['OM', '968'], ['BH', '973'], ['JO', '962'],
  ['RO', '40'], ['PL', '48'], ['CZ', '420'], ['HU', '36'], ['BG', '359'], ['GR', '30'], ['HR', '385'], ['RS', '381'], ['PT', '351'],
  ['MX', '52'], ['CO', '57'], ['CL', '56'], ['PE', '51'], ['EC', '593'], ['GT', '502'],
  ['PH', '63'], ['ID', '62'], ['MY', '60'], ['VN', '84'], ['TH', '66'], ['IN', '91'], ['PK', '92'], ['BD', '880'],
]

/**
 * Règles nationales (vague 2), par indicatif : préfixe interurbain à retirer dans le format international
 * (0 le plus souvent, 06 en Hongrie) et longueur du numéro national sans ce préfixe (mobiles et fixes).
 * Ex. 050 123 4567 aux Émirats donne +971501234567 ; 0917 123 4567 aux Philippines donne +639171234567.
 */
const NATIONAL: Record<string, { trunk?: string; min: number; max: number }> = {
  '971': { trunk: '0', min: 8, max: 9 }, '966': { trunk: '0', min: 8, max: 9 }, '965': { min: 8, max: 8 }, '974': { min: 8, max: 8 },
  '968': { min: 8, max: 8 }, '973': { min: 8, max: 8 }, '962': { trunk: '0', min: 8, max: 9 },
  '40': { trunk: '0', min: 9, max: 9 }, '48': { min: 9, max: 9 }, '420': { min: 9, max: 9 }, '36': { trunk: '06', min: 8, max: 9 },
  '359': { trunk: '0', min: 8, max: 9 }, '30': { min: 10, max: 10 }, '385': { trunk: '0', min: 8, max: 9 }, '381': { trunk: '0', min: 8, max: 9 },
  '351': { min: 9, max: 9 }, '52': { min: 10, max: 10 }, '57': { min: 10, max: 10 }, '56': { min: 9, max: 9 }, '51': { min: 8, max: 9 },
  '593': { trunk: '0', min: 8, max: 9 }, '502': { min: 8, max: 8 }, '63': { trunk: '0', min: 9, max: 10 }, '62': { trunk: '0', min: 9, max: 12 },
  '60': { trunk: '0', min: 9, max: 10 }, '84': { trunk: '0', min: 9, max: 10 }, '66': { trunk: '0', min: 8, max: 9 }, '91': { trunk: '0', min: 10, max: 10 },
  '92': { trunk: '0', min: 9, max: 10 }, '880': { trunk: '0', min: 8, max: 10 },
}

export const dialFor = (cc: string) => DIAL.find((d) => d[0] === cc)?.[1] ?? '229'

export const flag = (cc: string) => String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)))

/**
 * Numéro international « +<indicatif><numéro> ». On NE retire PAS le 0 initial :
 * la Côte d'Ivoire (10 chiffres, 07…) et le Bénin (01…) l'intègrent désormais au numéro.
 */
export function fullPhone(dial: string, input: string): string | null {
  const raw = input.trim()
  let digits = raw.replace(/\D/g, '')
  if (!digits) return null
  if (raw.startsWith('+')) return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null
  if (digits.startsWith('00')) {
    digits = digits.slice(2)
    return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null
  }
  const rule = NATIONAL[dial]
  if (rule) {
    const fits = (n: string) => n.length >= rule.min && n.length <= rule.max
    // Indicatif déjà saisi (ex. 971501234567), éventuellement suivi du préfixe national (9710501234567).
    if (digits.startsWith(dial)) {
      let rest = digits.slice(dial.length)
      if (rule.trunk && rest.startsWith(rule.trunk) && fits(rest.slice(rule.trunk.length))) rest = rest.slice(rule.trunk.length)
      if (fits(rest)) return `+${dial}${rest}`
    }
    if (rule.trunk && digits.startsWith(rule.trunk)) digits = digits.slice(rule.trunk.length)
    return fits(digits) ? `+${dial}${digits}` : null
  }
  // Numéro déjà saisi avec l'indicatif (ex. 22997000000).
  if (digits.startsWith(dial) && digits.length >= dial.length + 8) return digits.length <= 15 ? `+${digits}` : null
  const out = dial + digits
  return digits.length >= 7 && out.length <= 15 ? `+${out}` : null
}

export const validEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())
