/**
 * Devise du visiteur : son choix (sélecteur, cookie sf_cur), sinon celle de son pays (Cloudflare).
 * L'API décide ensuite si le produit se vend dans cette devise (prix fixé par le vendeur, ou conversion
 * automatique cochée par la boutique) ; sinon elle renvoie la devise de la boutique.
 * La page en cache est rangée par devise : deux visiteurs de pays différents ne se voient jamais l'un l'autre.
 */
import { COUNTRY_CURRENCY } from '@zuri/shared'

export const CURRENCY_COOKIE = 'sf_cur'
const CODE = /^[A-Z]{3}$/

function cookieValue(header: string | null, name: string): string | null {
  if (!header) return null
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return decodeURIComponent(v.join('='))
  }
  return null
}

export function visitorCurrency(request: Request): { wanted: string | null; visitor: string | null } {
  let country = request.headers.get('cf-ipcountry')
  if (!country) {
    try {
      country = (request as Request & { cf?: { country?: string } }).cf?.country ?? null
    } catch {
      country = null
    }
  }
  const visitor = country ? (COUNTRY_CURRENCY[country.toUpperCase()] ?? null) : null
  // ?devise=XOF: this page only (checkout from a cart held in another currency), then the visitor's choice, then their country's.
  let forced: string | null = null
  try {
    forced = new URL(request.url).searchParams.get('devise')
  } catch {
    forced = null
  }
  const chosen = cookieValue(request.headers.get('cookie'), CURRENCY_COOKIE)
  const wanted = forced && CODE.test(forced) ? forced : chosen && CODE.test(chosen) ? chosen : visitor
  return { wanted, visitor }
}

/** Paramètres à ajouter à l'appel de l'API (« ?cur=EUR&vcur=EUR »), vide si rien n'est connu. */
export function currencyQuery(request: Request, sep: '?' | '&' = '?'): string {
  const { wanted, visitor } = visitorCurrency(request)
  const q = new URLSearchParams()
  if (wanted) q.set('cur', wanted)
  if (visitor) q.set('vcur', visitor)
  const s = q.toString()
  return s ? sep + s : ''
}
