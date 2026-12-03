import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, LinkIcon, Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { ButtonLink } from '@/components/ui'
import { meKey } from '@/hooks/auth'
import { api, errorMessage } from '@/lib/api'
import { t } from '@/lib/i18n'
import { AuthLayout } from './AuthLayout'

/** Lien reçu à la nouvelle adresse email : confirme le changement (connecté ou non). */
export default function ConfirmEmail() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const qc = useQueryClient()
  const confirm = useMutation({ mutationFn: () => api.post<{ email: string }>('/auth/email/confirm', { token }), onSuccess: () => void qc.invalidateQueries({ queryKey: meKey }) })
  useEffect(() => {
    if (token) confirm.mutate()
  }, [token]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!token || confirm.isError)
    return (
      <AuthLayout title={t('Lien non valable', 'Invalid link')}>
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-surface-2">
            <LinkIcon className="size-5 text-muted" />
          </div>
          <p className="text-sm text-muted">{confirm.error ? errorMessage(confirm.error) : t('Ce lien est incomplet.', 'This link is incomplete.')}</p>
          <ButtonLink to="/account" variant="primary" className="mt-5 w-full">
            {t('Retour à mon compte', 'Back to my account')}
          </ButtonLink>
        </div>
      </AuthLayout>
    )
  if (!confirm.isSuccess)
    return (
      <AuthLayout title={t('Confirmation en cours', 'Confirming')}>
        <div className="flex justify-center py-6">
          <Loader2 className="size-6 animate-spin text-muted" />
        </div>
      </AuthLayout>
    )
  return (
    <AuthLayout title={t('Adresse confirmée', 'Address confirmed')}>
      <div className="flex flex-col items-center text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-emerald-500/10">
          <CheckCircle2 className="size-6 text-emerald-600" />
        </div>
        <p className="text-sm text-muted">{t(`Vous vous connectez désormais avec ${confirm.data.email}.`, `You now sign in with ${confirm.data.email}.`)}</p>
        <ButtonLink to="/account" variant="primary" className="mt-5 w-full">
          {t('Voir mon compte', 'See my account')}
        </ButtonLink>
      </div>
    </AuthLayout>
  )
}
