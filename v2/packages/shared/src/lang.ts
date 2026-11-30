/**
 * Langue des messages envoyés à un CLIENT (emails, WhatsApp de relance) : celle de son pays, pas celle du vendeur.
 * Pays connu : français s'il est francophone, anglais sinon. Pays inconnu : langue de la boutique.
 * Pays du client : indicatif de son numéro, sinon pays de sa visite (adresse IP).
 */

/** Indicatifs téléphoniques par pays (sans le +). */
export const DIAL: Record<string, string> = {
  BJ: '229', CI: '225', SN: '221', TG: '228', BF: '226', ML: '223', NE: '227', GN: '224', CM: '237', GA: '241', CG: '242', CD: '243', TD: '235', CF: '236',
  MG: '261', RW: '250', BI: '257', KE: '254', UG: '256', TZ: '255', NG: '234', GH: '233', SL: '232', LR: '231', GM: '220', GW: '245', MA: '212', TN: '216',
  DZ: '213', EG: '20', ZA: '27', ZM: '260', ZW: '263', CV: '238', MR: '222', DJ: '253', KM: '269', GQ: '240', ET: '251', SD: '249', AO: '244', MZ: '258',
  MW: '265', FR: '33', BE: '32', CH: '41', CA: '1', US: '1', GB: '44',
  AE: '971', SA: '966', KW: '965', QA: '974', OM: '968', BH: '973', JO: '962', RO: '40', PL: '48', CZ: '420', HU: '36', BG: '359', GR: '30',
  HR: '385', RS: '381', PT: '351', MX: '52', CO: '57', CL: '56', PE: '51', EC: '593', GT: '502', PH: '63', ID: '62', MY: '60', VN: '84',
  TH: '66', IN: '91', PK: '92', BD: '880',
  // Vague 3.
  IT: '39', ES: '34', DE: '49', NL: '31', AT: '43', IE: '353', LU: '352', DK: '45', SE: '46', NO: '47', FI: '358', IS: '354', SK: '421', SI: '386',
  LT: '370', LV: '371', EE: '372', CY: '357', MT: '356', AL: '355', MK: '389', BA: '387', ME: '382', MD: '373', TR: '90', GE: '995', AM: '374',
  AZ: '994', KZ: '7', UZ: '998', IL: '972', LB: '961', IQ: '964', BR: '55', AR: '54', UY: '598', PY: '595', BO: '591', DO: '1', CR: '506',
  PA: '507', HN: '504', SV: '503', NI: '505', JM: '1', TT: '1', HT: '509', JP: '81', KR: '82', TW: '886', SG: '65', HK: '852', AU: '61',
  NZ: '64', NP: '977', LK: '94', KH: '855', LA: '856', MN: '976',
}

/** Pays où le français est la langue courante des échanges écrits (le reste reçoit l'anglais). */
export const FRANCOPHONE = new Set([
  // Afrique de l'Ouest et centrale, océan Indien
  'BJ', 'CI', 'SN', 'TG', 'BF', 'ML', 'NE', 'GN', 'CM', 'GA', 'CG', 'CD', 'TD', 'CF', 'GQ', 'BI', 'DJ', 'KM', 'MG', 'MR', 'SC', 'MU', 'RE', 'YT',
  // Maghreb (français très utilisé à l'écrit)
  'MA', 'DZ', 'TN',
  // Europe, Amériques
  'FR', 'BE', 'LU', 'MC', 'CH', 'HT', 'GP', 'MQ', 'GF', 'PF', 'NC', 'PM', 'BL', 'MF', 'WF',
])

/** Pays d'un numéro international (+229…) ; le pays de la boutique d'abord quand l'indicatif est partagé (+1). */
export function countryOfPhone(phone: string | null | undefined, storeCountry?: string | null): string | null {
  const digits = (phone ?? '').replace(/\D/g, '')
  if (!phone?.trim().startsWith('+') || digits.length < 8) return null
  if (storeCountry && DIAL[storeCountry] && digits.startsWith(DIAL[storeCountry]!)) return storeCountry
  let best: [string, string] | null = null
  for (const [cc, dial] of Object.entries(DIAL)) if (digits.startsWith(dial) && (!best || dial.length > best[1].length)) best = [cc, dial]
  return best?.[0] ?? null
}

export const langForCountry = (country: string | null | undefined, fallback: 'fr' | 'en'): 'fr' | 'en' => (country ? (FRANCOPHONE.has(country.toUpperCase()) ? 'fr' : 'en') : fallback)

/** Langue d'un message au client : pays de son numéro, sinon de sa visite, sinon langue de la boutique. */
export function buyerLang(o: { phone?: string | null; country?: string | null; storeCountry?: string | null; storeLocale?: string | null }): 'fr' | 'en' {
  const fallback = o.storeLocale === 'en' ? 'en' : 'fr'
  return langForCountry(countryOfPhone(o.phone, o.storeCountry) ?? (o.country && /^[A-Z]{2}$/i.test(o.country) && o.country.toUpperCase() !== 'XX' && o.country.toUpperCase() !== 'T1' ? o.country : null), fallback)
}
