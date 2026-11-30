/**
 * Microsoft Clarity de Zuri sur le tableau de bord : voir où les vendeurs se perdent (inscription, boutique,
 * produit, paiements). Identifiant réglé dans le super admin ; jamais chargé pour un compte super admin.
 * Confidentialité : tous les champs sont masqués (data-clarity-mask sur les champs), ainsi que les pages
 * qui affichent les clients des vendeurs (ventes, clients, paniers, direct) : voir AppShell.
 */
import { api } from './api'

let started = false

function load(id: string) {
  if (started || !/^[a-z0-9]{6,20}$/i.test(id)) return
  started = true
  const w = window as unknown as { clarity?: ((...a: unknown[]) => void) & { q?: unknown[] } }
  w.clarity ??= Object.assign((...a: unknown[]) => void (w.clarity!.q ??= []).push(a), {})
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.clarity.ms/tag/${id}`
  document.head.appendChild(s)
}

/** Démarre Clarity si un identifiant est réglé et que la personne n'est pas super admin. */
export async function startClarity(isPlatformAdmin: () => Promise<boolean>) {
  try {
    const c = await api.get<{ clarity?: { app: string | null } }>('/v1/platform/contact')
    if (!c.clarity?.app || (await isPlatformAdmin())) return
    load(c.clarity.app)
  } catch {
    /* hors ligne ou API injoignable : pas d'enregistrement */
  }
}

/** Associe l'enregistrement au compte (identifiant interne seulement, jamais l'email). */
export function clarityIdentify(userId: string) {
  const w = window as unknown as { clarity?: (...a: unknown[]) => void }
  if (started) w.clarity?.('identify', userId)
}
