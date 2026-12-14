import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { lmap, t } from '@/lib/i18n'

/** Messages pour les retours d'erreur du flux Google (?error=…). */
export const GOOGLE_ERRORS: Record<string, string> = lmap({
  google_disabled: ['La connexion Google n’est pas encore configurée.', 'Google sign-in is not set up yet.'],
  google_cancelled: ['Connexion Google annulée.', 'Google sign-in cancelled.'],
  google_expired: ['La connexion a expiré, réessayez.', 'Sign-in expired, please try again.'],
  google_state: ['La connexion n’a pas pu être vérifiée, réessayez.', 'We could not verify your sign-in, please try again.'],
  google_token: ['Google n’a pas répondu correctement, réessayez.', 'Google did not respond correctly, please try again.'],
  google_unverified: ['Votre adresse Google doit être vérifiée.', 'Your Google address must be verified.'],
  google_failed: ['Connexion Google impossible, réessayez.', 'Google sign-in failed, please try again.'],
  account_pending: ['Ton compte attend la validation d’un administrateur. Tu pourras te connecter dès qu’il sera validé.', 'Your account is awaiting approval by an administrator. You can sign in once it is approved.'],
  account_disabled: ['Ce compte est suspendu. Contacte le support Zuri.', 'This account is suspended. Contact Zuri support.'],
  registration_closed: ['Aucun compte n’existe pour cette adresse Google et les inscriptions sont fermées.', 'No account exists for this Google address and sign-ups are closed.'],
})

export function useAuthProviders() {
  return useQuery({
    queryKey: ['auth', 'providers'],
    queryFn: () => api.get<{ google: boolean; registrationOpen: boolean }>('/auth/providers'),
    staleTime: 5 * 60_000,
  })
}

/** Navigation pleine page vers l'API : Google renvoie ensuite sur le dashboard, session ouverte. */
export function GoogleButton({ next = '/', label = t('Continuer avec Google', 'Continue with Google') }: { next?: string; label?: string }) {
  const { data } = useAuthProviders()
  if (!data?.google) return null
  return (
    <>
      <a
        href={`/api/auth/google/start?next=${encodeURIComponent(next)}`}
        className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-border bg-surface px-4 text-sm font-medium transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        {label}
      </a>
      <div className="flex items-center gap-3 text-xs text-muted" aria-hidden>
        <span className="h-px flex-1 bg-border" />
        {t('ou', 'or')}
        <span className="h-px flex-1 bg-border" />
      </div>
    </>
  )
}
