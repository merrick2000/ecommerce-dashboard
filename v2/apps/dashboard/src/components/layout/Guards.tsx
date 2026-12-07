import { useEffect } from 'react'
import { Navigate, Outlet, isRouteErrorResponse, useLocation, useRouteError } from 'react-router'
import { isStaleChunkError, reloadForNewVersion } from '@/lib/newVersion'
import { useMe } from '@/hooks/auth'
import { LAST_STORE_KEY, readLocal } from '@/lib/storage'
import { ButtonLink, ErrorState, Spinner } from '../ui'
import { UpdateNotice } from '../UpdateNotice'
import { t } from '@/lib/i18n'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight ${className ?? ''}`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#f59e0b" />
        <path d="M10.5 10.5h11l-11 11h11" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Zuri
    </span>
  )
}

export function FullPageSpinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Spinner className="size-6" />
    </div>
  )
}

/** Toute l'app (sauf /login, /register) exige une session. */
export function RequireAuth() {
  const { data: me, isPending, error, refetch } = useMe()
  const location = useLocation()
  if (isPending) return <FullPageSpinner />
  if (error && !me)
    return (
      <div className="mx-auto max-w-md p-6 pt-24">
        <ErrorState error={error} onRetry={() => void refetch()} />
      </div>
    )
  if (!me) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return (
    <>
      <Outlet />
      <UpdateNotice />
    </>
  )
}

/** « / » → dernière boutique utilisée, première boutique, ou création. */
export function HomeRedirect() {
  const { data: me } = useMe()
  if (!me) return null
  if (!me.stores.length) return <Navigate to="/onboarding" replace />
  const last = readLocal(LAST_STORE_KEY)
  const target = me.stores.find((s) => s.id === last) ?? me.stores[0]!
  return <Navigate to={`/stores/${target.id}`} replace />
}

/**
 * Pages du compte (Mon compte, Abonnement, Parrainage) : ouvertes dans l'espace de la boutique pour garder le menu.
 * Sans boutique, la page s'affiche seule.
 */
export function InStore({ sub }: { sub: string }) {
  const { data: me } = useMe()
  const location = useLocation()
  if (!me) return null
  if (!me.stores.length) return <Outlet />
  const last = readLocal(LAST_STORE_KEY)
  const target = me.stores.find((s) => s.id === last) ?? me.stores[0]!
  return <Navigate to={`/stores/${target.id}/${sub}${location.search}${location.hash}`} replace />
}

export function NotFound() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center">
      <p className="text-5xl font-semibold text-subtle">404</p>
      <h1 className="mt-3 text-lg font-semibold">{t('Page introuvable', 'Page not found')}</h1>
      <p className="mt-1 text-sm text-muted">{t('Le lien est peut-être ancien ou incomplet.', 'The link may be old or incomplete.')}</p>
      <ButtonLink to="/" variant="primary" className="mt-6">
        {t('Retour à l’accueil', 'Back to home')}
      </ButtonLink>
    </div>
  )
}

/** Nouvelle version en cours de chargement : jamais de message d'erreur, juste un indicateur. */
export function UpdatingNotice() {
  return (
    <div className="flex min-h-[60dvh] items-center justify-center gap-2 text-sm text-muted" role="status">
      <span className="size-4 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden /> {t('Mise à jour de Zuri…', 'Updating Zuri…')}
    </div>
  )
}

export function RouteError() {
  const err = useRouteError()
  if (isRouteErrorResponse(err) && err.status === 404) return <NotFound />
  // Nouvelle version déployée pendant que la page était ouverte : rechargement silencieux, jamais de message d'erreur.
  const chunk = isStaleChunkError(err)
  useEffect(() => {
    if (chunk) reloadForNewVersion()
  }, [chunk])
  if (chunk) return <UpdatingNotice />
  return (
    <div className="mx-auto max-w-md p-6 pt-24">
      <ErrorState error={err} onRetry={() => window.location.reload()} />
    </div>
  )
}
