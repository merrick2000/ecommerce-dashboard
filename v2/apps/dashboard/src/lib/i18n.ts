/**
 * Langue de l'interface (français ou anglais).
 *
 * Choix : celui de la personne (sélecteur, mémorisé sur son compte et dans le navigateur), sinon la langue
 * principale du navigateur : français si elle est française, anglais sinon. Dès les écrans de connexion
 * et d'inscription.
 *
 * Écriture des textes : bilingues, à l'endroit où ils s'affichent :
 *   t('Commandes', 'Orders')
 *   l({ fr: 'Commandes', en: 'Orders' })   (objets de libellés)
 * À appeler pendant le rendu (jamais au chargement d'un module) : au changement de langue, toute
 * l'application est redessinée (LangRoot), donc chaque texte se relit dans la nouvelle langue.
 */
import { useSyncExternalStore } from 'react'

export type Lang = 'fr' | 'en'
export type L10n = { fr: string; en: string }

const KEY = 'zuri:lang'

/** Langue principale du navigateur : français si elle est française, anglais sinon. */
export function browserLang(): Lang {
  const first = (typeof navigator !== 'undefined' ? (navigator.languages?.[0] ?? navigator.language) : 'fr') || 'fr'
  return first.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

function stored(): Lang | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'fr' || v === 'en' ? v : null
  } catch {
    return null
  }
}

let current: Lang = stored() ?? browserLang()
const listeners = new Set<() => void>()
if (typeof document !== 'undefined') document.documentElement.lang = current

export const getLang = (): Lang => current

/** Change la langue de l'interface (et la mémorise dans ce navigateur). */
export function setLang(lang: Lang, persist = true) {
  if (persist)
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      /* navigation privée */
    }
  if (lang === current) return
  current = lang
  if (typeof document !== 'undefined') document.documentElement.lang = lang
  for (const f of listeners) f()
}

/** La langue a-t-elle été choisie explicitement dans ce navigateur (sinon : celle du compte s'applique) ? */
export const hasStoredLang = () => stored() !== null

const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => listeners.delete(f)
}

/** Langue courante, et redessin du composant quand elle change. */
export const useLang = (): Lang => useSyncExternalStore(subscribe, getLang, getLang)

/** Texte bilingue : t('Enregistrer', 'Save'). */
export const t = (fr: string, en: string): string => (current === 'en' ? en : fr)

/** Libellé bilingue stocké en objet : l({ fr: 'Livrée', en: 'Delivered' }). */
export const l = (x: L10n): string => x[current]

/** Paramètres régionaux pour Intl (dates, nombres). */
export const intlLocale = () => (current === 'en' ? 'en-US' : 'fr-FR')

/**
 * Table de libellés bilingues qui se lit dans la langue courante, utilisable comme un objet ordinaire
 * (STATUS_LABEL[status], Object.entries…) même si elle est déclarée au chargement du module :
 *   export const STATUS_LABEL = lmap({ pending: ['En attente', 'Pending'], delivered: ['Livrée', 'Delivered'] })
 */
export function lmap<K extends string>(table: Record<K, readonly [string, string]>): Record<K, string> {
  const pick = (k: string | symbol) => {
    const v = (table as Record<string | symbol, readonly [string, string] | undefined>)[k]
    return v ? v[current === 'en' ? 1 : 0] : undefined
  }
  return new Proxy({} as Record<K, string>, {
    get: (_, k) => pick(k),
    has: (_, k) => k in table,
    ownKeys: () => Reflect.ownKeys(table),
    getOwnPropertyDescriptor: (_, k) => (k in table ? { enumerable: true, configurable: true, value: pick(k) } : undefined),
  })
}
