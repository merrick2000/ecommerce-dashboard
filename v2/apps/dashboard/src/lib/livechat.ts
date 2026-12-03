/**
 * Chat en direct Tawk.to sur le tableau de bord (réglé dans le super admin) : le vendeur écrit au support, et la
 * conversation arrive déjà identifiée (nom, email, boutique). Jamais chargé pour un compte super admin : c'est
 * lui qui répond, depuis tawk.to ou l'application Tawk.to.
 * Sur téléphone, la bulle est cachée dans l'espace vendeur (elle couvrirait la barre du bas) : on ouvre le chat
 * depuis le menu « Plus ». Sur les écrans publics (connexion, inscription), elle reste visible.
 */
import { api } from './api'
import { storefrontUrl } from './storefront'

type Tawk = {
  onLoad?: () => void
  onChatMinimized?: () => void
  visitor?: { name?: string; email?: string }
  hideWidget?: () => void
  showWidget?: () => void
  maximize?: () => void
  setAttributes?: (attrs: Record<string, string>, cb?: (err?: unknown) => void) => void
  endChat?: () => void
}
const w = window as unknown as { Tawk_API?: Tawk; Tawk_LoadStart?: Date }

let started = false
let loaded = false
let compact = false
let pending: { name?: string; email?: string; attrs?: Record<string, string> } | null = null

const api_ = () => w.Tawk_API as Tawk
const safe = (fn: () => void) => {
  try {
    fn()
  } catch {
    /* widget pas prêt */
  }
}

export const chatReady = () => started

/** Démarre la bulle si le chat est activé pour le tableau de bord et que la personne n'est pas super admin. */
export async function startLiveChat(isPlatformAdmin: () => Promise<boolean>) {
  try {
    const c = await api.get<{ livechat?: { id: string; app: boolean } | null }>('/v1/platform/contact')
    if (!c.livechat?.app || !/^[0-9a-f]{24}\/[A-Za-z0-9]{4,30}$/i.test(c.livechat.id) || (await isPlatformAdmin())) return
    if (started) return
    started = true
    w.Tawk_API = w.Tawk_API ?? {}
    w.Tawk_LoadStart = new Date()
    const t = api_()
    t.onLoad = () => {
      loaded = true
      if (compact) safe(() => t.hideWidget?.())
      flush()
    }
    // Fermé sur téléphone dans l'espace vendeur : on recache la bulle.
    t.onChatMinimized = () => {
      if (compact) safe(() => t.hideWidget?.())
    }
    const s = document.createElement('script')
    s.async = true
    s.charset = 'UTF-8'
    s.src = `https://embed.tawk.to/${c.livechat.id}`
    s.setAttribute('crossorigin', '*')
    document.head.appendChild(s)
    window.dispatchEvent(new Event('livechat:ready'))
  } catch {
    /* hors ligne ou API injoignable : pas de chat */
  }
}

function flush() {
  if (!pending || !loaded) return
  const p = pending
  pending = null
  safe(() => api_().setAttributes?.({ ...(p.name ? { name: p.name } : {}), ...(p.email ? { email: p.email } : {}), ...p.attrs }))
}

/** Joint à la conversation qui écrit : nom, email et boutique en cours. */
export function chatIdentify(me: { email: string; name: string | null }, store?: { name: string; slug: string } | null) {
  if (!started) return
  const name = me.name || me.email
  // Avant le chargement, la fiche visiteur part avec le widget ; après, on la met à jour.
  if (!loaded) api_().visitor = { name, email: me.email }
  pending = { name, email: me.email, attrs: store ? { boutique: store.name, adresse: storefrontUrl(store.slug) } : {} }
  flush()
}

/** Cache la bulle (téléphone, espace vendeur) ou la remontre. */
export function chatCompact(on: boolean) {
  compact = on
  if (loaded) safe(() => (on ? api_().hideWidget?.() : api_().showWidget?.()))
}

/** Ouvre la conversation (menu « Plus » sur téléphone). */
export function openLiveChat() {
  if (!loaded) return
  safe(() => {
    api_().showWidget?.()
    api_().maximize?.()
  })
}

/** À la déconnexion : on termine la conversation en cours (ordinateur partagé). */
export function chatReset() {
  if (loaded) safe(() => api_().endChat?.())
}
