import { useEffect, useState } from 'react'
import { t } from '@/lib/i18n'

/** Préférences d'affichage par utilisateur et par boutique (navigateur local, jamais bloquant). */
function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? ({ ...(fallback as object), ...JSON.parse(raw) } as T) : fallback
  } catch {
    return fallback
  }
}

export function usePref<T>(key: string, fallback: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => read(key, fallback))
  useEffect(() => setValue(read(key, fallback)), [key]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (v: T) => {
    setValue(v)
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* stockage indisponible : préférence non mémorisée */
    }
  }
  return [value, set]
}

export function useMediaQuery(query: string): boolean {
  const [match, setMatch] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false))
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setMatch(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return match
}

export type OrdersView = 'cards' | 'compact' | 'table'
export type Density = 'comfortable' | 'compact'

// Libellés relus à chaque affichage (getter) : ils suivent la langue de l'interface.
export const TABLE_COLUMNS = [
  { key: 'number', get label() { return t('N°', 'No.') } },
  { key: 'date', get label() { return t('Date', 'Date') } },
  { key: 'customer', get label() { return t('Client', 'Customer') } },
  { key: 'phone', get label() { return t('Téléphone', 'Phone') } },
  { key: 'city', get label() { return t('Ville', 'City') } },
  { key: 'items', get label() { return t('Produits', 'Products') } },
  { key: 'total', get label() { return t('Total', 'Total') } },
  { key: 'payment', get label() { return t('Paiement', 'Payment') } },
  { key: 'status', get label() { return t('Livraison', 'Delivery') } },
  { key: 'assignee', get label() { return t('Pris par', 'Handled by') } },
  { key: 'source', get label() { return t('Source', 'Source') } },
] as const
export type ColumnKey = (typeof TABLE_COLUMNS)[number]['key']

export interface OrdersPrefs {
  view: OrdersView
  density: Density
  hidden: ColumnKey[]
}
export const DEFAULT_PREFS: OrdersPrefs = { view: 'cards', density: 'comfortable', hidden: ['source'] }
