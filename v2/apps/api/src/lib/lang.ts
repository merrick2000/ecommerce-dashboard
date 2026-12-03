/**
 * Langue de la personne qui fait la requête : en-tête x-zuri-lang envoyé par le tableau de bord, sinon la
 * langue du navigateur (Accept-Language). Français si le navigateur est en français, anglais sinon.
 */
import type { Context } from 'hono'

export type Lang = 'fr' | 'en'

export function requestLang(c: Context): Lang {
  const h = c.req.header('x-zuri-lang')
  if (h === 'fr' || h === 'en') return h
  // Langue principale du navigateur (la première de la liste).
  const first = (c.req.header('accept-language') ?? '').split(',')[0]?.trim().toLowerCase() ?? ''
  return first.startsWith('fr') ? 'fr' : 'en'
}

/** Texte selon la langue de la requête : tr(c, 'Commande introuvable', 'Order not found'). */
export const tr = (c: Context, fr: string, en: string) => (requestLang(c) === 'en' ? en : fr)
