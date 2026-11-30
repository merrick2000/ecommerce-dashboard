/** Formatage monétaire partagé serveur / îlots (aucune dépendance). */
// Vague 2 : peso chilien et colombien, roupie indonésienne, dong, forint, roupie pakistanaise, taka et dinar serbe se paient sans centimes.
// Les devises à 3 décimales (KWD, OMR, BHD, JOD) restent arrondies à 2 décimales : les montants sont stockés en numeric(12,2).
// Vague 3 : yen, won, couronne islandaise, dollar de Taïwan, guarani, pesos argentin, uruguayen et dominicain, colón, dollar jamaïcain,
// gourde, tenge, sum, dram, lek, denar, dinar irakien, livre libanaise, roupies népalaise et srilankaise, riel, kip et tugrik :
// pas de centimes en usage (pas de pièces sous l'unité ou subdivision officielle nulle).
const ZERO_DECIMAL = new Set(['XOF', 'XAF', 'GNF', 'CDF', 'KES', 'NGN', 'UGX', 'RWF', 'TZS', 'MWK', 'CLP', 'COP', 'IDR', 'VND', 'HUF', 'PKR', 'BDT', 'RSD',
  'JPY', 'KRW', 'ISK', 'TWD', 'PYG', 'ARS', 'UYU', 'CRC', 'DOP', 'JMD', 'HTG', 'KZT', 'UZS', 'AMD', 'ALL', 'MKD', 'IQD', 'LBP', 'NPR', 'LKR', 'KHR', 'LAK', 'MNT'])
const LABEL: Record<string, string> = { XOF: 'FCFA', XAF: 'FCFA', GNF: 'GNF', CDF: 'FC' }

export function money(amount: number, currency: string, locale = 'fr'): string {
  const zero = ZERO_DECIMAL.has(currency)
  const n = new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'fr-FR', {
    minimumFractionDigits: zero || Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: zero ? 0 : 2,
  }).format(amount)
  const label = LABEL[currency]
  if (label) return `${n} ${label}`
  if (currency === 'EUR') return locale === 'en' ? `€${n}` : `${n} €`
  if (currency === 'USD') return `$${n}`
  return `${n} ${currency}`
}

export function roundMoney(amount: number, currency: string): number {
  return ZERO_DECIMAL.has(currency) ? Math.round(amount) : Math.round(amount * 100) / 100
}
