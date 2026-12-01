import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Fragment, StrictMode, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { z } from 'zod'
import fr from 'zod/v4/locales/fr.js'
import en from 'zod/v4/locales/en.js'
import { getLang, useLang } from '@/lib/i18n'
import { ToastProvider } from '@/components/Toast'
import { meKey } from '@/hooks/auth'
import { ApiError, onUnauthorized } from '@/lib/api'
import { router } from '@/router'
import { reloadForNewVersion } from '@/lib/newVersion'
import { startClarity } from '@/lib/clarity'
import { startLiveChat } from '@/lib/livechat'

// Fichier d'une ancienne version introuvable (déploiement pendant que la page était ouverte) : rechargement silencieux.
// (Sans preventDefault : l'erreur doit remonter, sinon le module arrive vide et casse la page.)
window.addEventListener('vite:preloadError', () => {
  reloadForNewVersion()
})
import './index.css'
import { PushBridge } from '@/components/PushBridge'

// Messages de validation zod dans la langue de l'interface (schémas partagés compris : même instance de zod).
const zodLocale = () => {
  z.config(getLang() === 'en' ? en() : fr())
}
zodLocale()

/** Au changement de langue, toute l'application est redessinée : chaque texte t(…) se relit. */
function LangRoot({ children }: { children: ReactNode }) {
  const lang = useLang()
  useEffect(zodLocale, [lang])
  return <Fragment key={lang}>{children}</Fragment>
}

/**
 * Erreurs « métier » (4xx) : inutile de réessayer. Coupure réseau (status 0) ou serveur
 * momentanément indisponible (5xx, redéploiement) : on réessaie plus longtemps
 * (1 s, 2 s, 4 s, 8 s), le temps qu'un réseau mobile ou un ordinateur sorti de veille se reconnecte.
 */
const retry = (count: number, e: unknown) => {
  if (e instanceof ApiError && e.status >= 400 && e.status < 500) return false
  return count < 4
}
const retryDelay = (attempt: number) => Math.min(1000 * 2 ** attempt, 8000)

const queryClient = new QueryClient({
  queryCache: new QueryCache(),
  mutationCache: new MutationCache(),
  defaultOptions: {
    queries: { staleTime: 30_000, retry, retryDelay, refetchOnWindowFocus: true, refetchOnReconnect: true },
    mutations: { retry: false },
  },
})

// Session expirée → retour à la connexion, en gardant la page demandée.
onUnauthorized(() => {
  queryClient.setQueryData(meKey, null)
  const here = window.location.pathname + window.location.search
  // Les écrans publics (connexion, inscription, mot de passe oublié) ne redirigent pas.
  const isPublic = ['/login', '/register', '/forgot-password', '/reset-password', '/invite'].some((p) => window.location.pathname.startsWith(p))
  if (!isPublic) void router.navigate(`/login?next=${encodeURIComponent(here)}`, { replace: true })
})

// Clarity et chat en direct (si réglés dans le super admin) : jamais pour un compte super admin.
let adminCheck: Promise<boolean> | null = null
const isPlatformAdmin = () =>
  (adminCheck ??= fetch('/api/auth/me', { credentials: 'include' })
    .then((r) => (r.ok ? (r.json() as Promise<{ isPlatformAdmin?: boolean } | null>) : null))
    .then((me) => !!me?.isPlatformAdmin)
    .catch(() => false))
void startClarity(isPlatformAdmin)
void startLiveChat(isPlatformAdmin)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <LangRoot>
          <RouterProvider router={router} />
        </LangRoot>
        <PushBridge />
      </ToastProvider>
    </QueryClientProvider>
  </StrictMode>,
)
