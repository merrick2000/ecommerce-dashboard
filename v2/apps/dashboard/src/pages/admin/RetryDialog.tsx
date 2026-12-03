import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Button, Input } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { fmt } from './shared'

/** Relance manuelle d'un paiement d'abonnement qui n'a pas abouti, avec une autre adresse si besoin. */
export function RetryDialog({ user, onClose, onSent }: { user: { id: number; name: string; email: string }; onClose: () => void; onSent?: () => void }) {
  const toast = useToast()
  const [email, setEmail] = useState(user.email)
  const [error, setError] = useState('')
  const send = useMutation({ mutationFn: (body: { email: string | null }) => api.post<{ email: string; plan: string; amount: number }>(`/admin/users/${user.id}/billing-retry`, body) })
  const submit = () => {
    const v = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setError(t('Adresse email invalide', 'Invalid email address'))
    setError('')
    send.mutate(
      { email: v === user.email ? null : v },
      {
        onSuccess: (r) => {
          toast.success(t(`Relance envoyée à ${r.email} : ${r.plan} à ${fmt(r.amount)} F`, `Reminder sent to ${r.email}: ${r.plan} at ${fmt(r.amount)} F`))
          onSent?.()
          onClose()
        },
        onError: (e) => toast.error(e),
      },
    )
  }
  return (
    <Dialog
      open
      onClose={onClose}
      title={t(`Relancer ${user.name} pour son abonnement`, `Remind ${user.name} about the subscription`)}
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            {t('Annuler', 'Cancel')}
          </Button>
          <Button variant="primary" onClick={submit} loading={send.isPending}>
            {t('Envoyer la relance', 'Send the reminder')}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-muted">
          {t(
            'Le vendeur reçoit un email et une notification avec un lien pour payer la formule qu’il avait choisie, avec la promotion en cours s’il y en a une. Le message part dans la langue de son tableau de bord.',
            'The seller gets an email and a notification with a link to pay the plan they picked, with the current promotion if there is one. The message is sent in their dashboard language.',
          )}
        </p>
        <Input
          label={t('Envoyer à', 'Send to')}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          hint={email.trim().toLowerCase() === user.email ? t('Adresse du compte.', 'Account address.') : t('Autre adresse : le compte garde son email actuel.', 'Other address: the account keeps its current email.')}
        />
      </div>
    </Dialog>
  )
}
