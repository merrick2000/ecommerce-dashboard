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
  // Vague 3 : reste des marchés du commerce en ligne (et pays de la diaspora vendus sur place).
  ['GB', '44'], ['CH', '41'], ['IT', '39'], ['ES', '34'],
  ['DE', '49'], ['NL', '31'], ['AT', '43'], ['IE', '353'], ['LU', '352'], ['DK', '45'], ['SE', '46'], ['NO', '47'], ['FI', '358'], ['IS', '354'],
  ['SK', '421'], ['SI', '386'], ['LT', '370'], ['LV', '371'], ['EE', '372'], ['CY', '357'], ['MT', '356'],
  ['AL', '355'], ['MK', '389'], ['BA', '387'], ['ME', '382'], ['MD', '373'],
  ['TR', '90'], ['GE', '995'], ['AM', '374'], ['AZ', '994'], ['KZ', '7'], ['UZ', '998'], ['IL', '972'], ['LB', '961'], ['IQ', '964'],
  ['BR', '55'], ['AR', '54'], ['UY', '598'], ['PY', '595'], ['BO', '591'], ['DO', '1'], ['CR', '506'], ['PA', '507'], ['HN', '504'],
  ['SV', '503'], ['NI', '505'], ['JM', '1876'], ['TT', '1868'], ['HT', '509'],
  ['JP', '81'], ['KR', '82'], ['TW', '886'], ['SG', '65'], ['HK', '852'], ['AU', '61'], ['NZ', '64'],
  ['NP', '977'], ['LK', '94'], ['KH', '855'], ['LA', '856'], ['MN', '976'],
]

/**
 * Règles nationales (vague 2), par indicatif : préfixe interurbain à retirer dans le format international
 * (0 le plus souvent, 06 en Hongrie) et longueur du numéro national sans ce préfixe (mobiles et fixes).
 * Ex. 050 123 4567 aux Émirats donne +971501234567 ; 0917 123 4567 aux Philippines donne +639171234567.
 */
const NATIONAL: Record<string, { trunk?: string; min: number; max: number; intl?: number }> = {
  '971': { trunk: '0', min: 8, max: 9 }, '966': { trunk: '0', min: 8, max: 9 }, '965': { min: 8, max: 8 }, '974': { min: 8, max: 8 },
  '968': { min: 8, max: 8 }, '973': { min: 8, max: 8 }, '962': { trunk: '0', min: 8, max: 9 },
  '40': { trunk: '0', min: 9, max: 9 }, '48': { min: 9, max: 9 }, '420': { min: 9, max: 9 }, '36': { trunk: '06', min: 8, max: 9 },
  '359': { trunk: '0', min: 8, max: 9 }, '30': { min: 10, max: 10 }, '385': { trunk: '0', min: 8, max: 9 }, '381': { trunk: '0', min: 8, max: 9 },
  '351': { min: 9, max: 9 }, '52': { min: 10, max: 10 }, '57': { min: 10, max: 10 }, '56': { min: 9, max: 9 }, '51': { min: 8, max: 9 },
  '593': { trunk: '0', min: 8, max: 9 }, '502': { min: 8, max: 8 }, '63': { trunk: '0', min: 9, max: 10 }, '62': { trunk: '0', min: 9, max: 12 },
  '60': { trunk: '0', min: 9, max: 10 }, '84': { trunk: '0', min: 9, max: 10 }, '66': { trunk: '0', min: 8, max: 9 }, '91': { trunk: '0', min: 10, max: 10 },
  '92': { trunk: '0', min: 9, max: 10 }, '880': { trunk: '0', min: 8, max: 10 },
  // Vague 3. `intl` : nombre minimal de chiffres pour lire l'indicatif déjà saisi (Italie : un mobile national 393… à 10 chiffres
  // commence comme l'indicatif 39). Plan nord-américain (+1 : États-Unis, Canada, République dominicaine) : 10 chiffres, 1 initial facultatif.
  // Kazakhstan : préfixe national 8 (8 701 … donne +7701…). Lituanie : préfixe 0 depuis 2024. Argentine : 11 chiffres acceptés (9 des mobiles).
  '1': { trunk: '1', min: 10, max: 10 }, '44': { trunk: '0', min: 9, max: 10 }, '41': { trunk: '0', min: 9, max: 9 }, '39': { min: 6, max: 11, intl: 11 },
  '34': { min: 9, max: 9 }, '49': { trunk: '0', min: 7, max: 11 }, '31': { trunk: '0', min: 9, max: 9 }, '43': { trunk: '0', min: 7, max: 13 },
  '353': { trunk: '0', min: 7, max: 9 }, '352': { min: 6, max: 11 }, '45': { min: 8, max: 8 }, '46': { trunk: '0', min: 7, max: 9 },
  '47': { min: 8, max: 8 }, '358': { trunk: '0', min: 6, max: 11 }, '354': { min: 7, max: 7 }, '421': { trunk: '0', min: 9, max: 9 },
  '386': { trunk: '0', min: 8, max: 8 }, '370': { trunk: '0', min: 8, max: 8 }, '371': { min: 8, max: 8 }, '372': { min: 7, max: 8 },
  '357': { min: 8, max: 8 }, '356': { min: 8, max: 8 }, '355': { trunk: '0', min: 8, max: 9 }, '389': { trunk: '0', min: 8, max: 8 },
  '387': { trunk: '0', min: 8, max: 9 }, '382': { trunk: '0', min: 8, max: 8 }, '373': { trunk: '0', min: 8, max: 8 }, '90': { trunk: '0', min: 10, max: 10 },
  '995': { trunk: '0', min: 9, max: 9 }, '374': { trunk: '0', min: 8, max: 8 }, '994': { trunk: '0', min: 9, max: 9 }, '7': { trunk: '8', min: 10, max: 10 },
  '998': { min: 9, max: 9 }, '972': { trunk: '0', min: 8, max: 9 }, '961': { trunk: '0', min: 7, max: 8 }, '964': { trunk: '0', min: 8, max: 10 },
  '55': { trunk: '0', min: 10, max: 11 }, '54': { trunk: '0', min: 10, max: 11 }, '598': { trunk: '0', min: 8, max: 8 }, '595': { trunk: '0', min: 8, max: 9 },
  '591': { min: 8, max: 8 }, '506': { min: 8, max: 8 }, '507': { min: 7, max: 8 }, '504': { min: 8, max: 8 }, '503': { min: 8, max: 8 },
  '505': { min: 8, max: 8 }, '509': { min: 8, max: 8 }, '81': { trunk: '0', min: 9, max: 10 }, '82': { trunk: '0', min: 8, max: 10 },
  '886': { trunk: '0', min: 8, max: 9 }, '65': { min: 8, max: 8 }, '852': { min: 8, max: 8 }, '61': { trunk: '0', min: 9, max: 9 },
  '64': { trunk: '0', min: 8, max: 10 }, '977': { trunk: '0', min: 8, max: 10 }, '94': { trunk: '0', min: 9, max: 9 }, '855': { trunk: '0', min: 8, max: 9 },
  '856': { trunk: '0', min: 8, max: 10 }, '976': { min: 8, max: 8 },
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
  // Jamaïque (+1 876) et Trinité-et-Tobago (+1 868) : numéro local à 7 chiffres, ou 10 avec l'indicatif régional, ou 11 avec le 1.
  if (dial.length === 4 && dial.startsWith('1')) {
    if (digits.length === 7) return `+${dial}${digits}`
    if (digits.length === 10 && /^[2-9]/.test(digits)) return `+1${digits}`
    return digits.length === 11 && digits.startsWith('1') ? `+${digits}` : null
  }
  const rule = NATIONAL[dial]
  if (rule) {
    const fits = (n: string) => n.length >= rule.min && n.length <= rule.max
    // Indicatif déjà saisi (ex. 971501234567), éventuellement suivi du préfixe national (9710501234567).
    if (digits.startsWith(dial) && digits.length >= (rule.intl ?? 0)) {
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
