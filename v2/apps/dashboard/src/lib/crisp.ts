/**
 * Chat en direct Crisp sur le tableau de bord (réglé dans le super admin) : le vendeur écrit au support, et la
 * conversation arrive déjà identifiée (nom, email, boutique). Jamais chargé pour un compte super admin : c'est
 * lui qui répond, depuis l'application Crisp.
 * Sur téléphone, la bulle est cachée dans l'espace vendeur (elle couvrirait la barre du bas) : on ouvre le chat
 * depuis le menu « Plus ». Sur les écrans publics (connexion, inscription), elle reste visible.
 */
import { api } from './api'
import { storefrontUrl } from './storefront'

type Crisp = { push: (cmd: unknown[]) => void }
const w = window as unknown as { $crisp?: Crisp | unknown[]; CRISP_WEBSITE_ID?: string; CRISP_RUNTIME_CONFIG?: { locale: string } }

let started = false
let compact = false

const push = (...cmd: unknown[]) => {
  if (started) (w.$crisp as Crisp).push(cmd)
}

export const crispReady = () => started

/** Démarre la bulle si Crisp est activé pour le tableau de bord et que la personne n'est pas super admin. */
export async function startCrisp(isPlatformAdmin: () => Promise<boolean>, locale: string) {
  try {
    const c = await api.get<{ crisp?: { id: string; app: boolean } | null }>('/v1/platform/contact')
    if (!c.crisp?.app || !/^[0-9a-f-]{36}$/i.test(c.crisp.id) || (await isPlatformAdmin())) return
    if (started) return
    started = true
    w.$crisp = w.$crisp ?? []
    w.CRISP_WEBSITE_ID = c.crisp.id
    w.CRISP_RUNTIME_CONFIG = { locale }
    push('set', 'session:segments', [['tableau-de-bord']])
    // Fermé sur téléphone dans l'espace vendeur : on recache la bulle.
    push('on', 'chat:closed', () => {
      if (compact) push('do', 'chat:hide')
    })
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://client.crisp.chat/l.js'
    document.head.appendChild(s)
    window.dispatchEvent(new Event('crisp:ready'))
  } catch {
    /* hors ligne ou API injoignable : pas de chat */
  }
}

/** Joint à la conversation qui écrit : nom, email et boutique en cours. */
export function crispIdentify(me: { email: string; name: string | null }, store?: { name: string; slug: string } | null) {
  if (!started) return
  push('set', 'user:email', [me.email])
  if (me.name) push('set', 'user:nickname', [me.name])
  if (store) push('set', 'session:data', [[['boutique', store.name], ['adresse', storefrontUrl(store.slug)]]])
}

/** Cache la bulle (téléphone, espace vendeur) ou la remontre. */
export function crispCompact(on: boolean) {
  compact = on
  push('do', on ? 'chat:hide' : 'chat:show')
}

/** Ouvre la conversation (menu « Plus » sur téléphone). */
export function openCrisp() {
  push('do', 'chat:show')
  push('do', 'chat:open')
}

/** À la déconnexion : la conversation suivante repart de zéro (ordinateur partagé). */
export function crispReset() {
  push('do', 'session:reset')
}
