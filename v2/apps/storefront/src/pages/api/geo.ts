/**
 * Pays du visiteur (adresse IP vue par Cloudflare) : sert à choisir l'indicatif téléphonique par défaut du
 * formulaire. Jamais mis en cache (les pages produit, elles, le sont pour tous les visiteurs).
 */
import type { APIRoute } from 'astro'

export const prerender = false

export const GET: APIRoute = ({ request }) => {
  // En-tête ajouté par Cloudflare, sinon propriété cf de la requête (Workers). Rien en local.
  let fromCf: string | undefined
  try {
    fromCf = (request as Request & { cf?: { country?: string } }).cf?.country
  } catch {
    fromCf = undefined
  }
  const cc = (request.headers.get('cf-ipcountry') ?? fromCf ?? '').toUpperCase()
  const country = /^[A-Z]{2}$/.test(cc) && cc !== 'XX' && cc !== 'T1' ? cc : null
  return new Response(JSON.stringify({ country }), { headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store' } })
}
