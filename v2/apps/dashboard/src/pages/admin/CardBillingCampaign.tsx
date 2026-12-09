import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarClock, CreditCard, Send } from 'lucide-react'
import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Input } from '@/components/ui'
import { useMe } from '@/hooks/auth'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'

interface Status {
  pending: number
  sent: number
  scheduled: { at: string; runAt: string; done?: boolean; sentAt?: string; paused?: string | null } | null
}

const key = ['admin', 'campaign', 'card-billing']
const hour = (iso: string) => new Date(iso).toLocaleString(t('fr-FR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

/** Annonce « paiement par carte disponible partout » : test, envoi immédiat ou programmé, suivi, reprise après pause. */
export function CardBillingCampaign() {
  const qc = useQueryClient()
  const toast = useToast()
  const { data: me } = useMe()
  const { data } = useQuery({ queryKey: key, queryFn: () => api.get<Status>('/admin/campaigns/card-billing'), refetchInterval: 30_000 })
  const [testTo, setTestTo] = useState('')
  const [when, setWhen] = useState(() => localInput(new Date(Date.now() + 15 * 60000)))
  const [confirm, setConfirm] = useState<null | 'now' | 'later'>(null)
  const refresh = () => void qc.invalidateQueries({ queryKey: key })

  const test = useMutation({ mutationFn: (email: string) => api.post<{ email: string }>('/admin/campaigns/card-billing/test', { email }) })
  const send = useMutation({ mutationFn: (at: string | null) => api.post<{ runAt: string }>('/admin/campaigns/card-billing/send', { at }) })
  const cancel = useMutation({ mutationFn: () => api.del('/admin/campaigns/card-billing') })

  if (!data) return null
  const to = testTo.trim() || me?.email || ''
  const sched = data.scheduled
  const paused = sched && !sched.done && sched.paused
  const waiting = sched && !sched.done && !sched.paused

  const doSend = (at: string | null) =>
    send.mutate(at, {
      onSuccess: (r) => {
        toast.success(at ? t(`Envoi programmé : ${hour(r.runAt)}`, `Send scheduled: ${hour(r.runAt)}`) : t('Envoi lancé. Les emails partent en quelques minutes.', 'Sending started. Emails go out within a few minutes.'))
        setConfirm(null)
        refresh()
      },
      onError: (e) => toast.error(e),
    })

  return (
    <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-strong">
          <CreditCard className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{t('Annonce : paiement par carte disponible', 'Announcement: card payment available')}</h2>
          <p className="mt-0.5 text-[13px] text-muted">
            {t(
              'Email et notification à tous les comptes actifs (admins compris), dans leur langue. Les réponses arrivent sur contact@zurisell.store. Chacun ne le reçoit qu’une fois.',
              'Email and notification to every active account, in their language. Replies go to contact@zurisell.store. Each one gets it only once.',
            )}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-center text-[12.5px]">
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <p className="text-muted">{t('À recevoir', 'To receive')}</p>
          <p className="text-lg font-semibold tabular">{data.pending}</p>
        </div>
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <p className="text-muted">{t('Déjà envoyés', 'Already sent')}</p>
          <p className="text-lg font-semibold tabular">{data.sent}</p>
        </div>
      </div>

      {sched && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-line px-3 py-2 text-[13px]">
          {paused ? (
            <>
              <Badge tone="red">{t('En pause', 'Paused')}</Badge>
              <span className="min-w-0 flex-1">{t('Limite d’envoi atteinte. Reprends plus tard avec « Envoyer maintenant ».', 'Sending limit reached. Resume later with “Send now”.')}</span>
            </>
          ) : waiting ? (
            <>
              <Badge tone="orange">{t('Programmé', 'Scheduled')}</Badge>
              <span className="min-w-0 flex-1">{hour(sched.runAt)}</span>
              <Button size="sm" variant="ghost" loading={cancel.isPending} onClick={() => cancel.mutate(undefined, { onSuccess: () => (toast.success(t('Envoi annulé', 'Send cancelled')), refresh()), onError: (e) => toast.error(e) })}>
                {t('Annuler', 'Cancel')}
              </Button>
            </>
          ) : (
            <>
              <Badge tone="green">{t('Envoyé', 'Sent')}</Badge>
              <span className="min-w-0 flex-1">{sched.sentAt ? hour(sched.sentAt) : ''}</span>
            </>
          )}
        </div>
      )}

      <div className="mt-4 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <Input label={t('M’envoyer un test', 'Send me a test')} type="email" placeholder={me?.email ?? ''} value={testTo} onChange={(e) => setTestTo(e.target.value)} />
          </div>
          <Button variant="secondary" disabled={!to} loading={test.isPending} onClick={() => test.mutate(to, { onSuccess: (r) => toast.success(t(`Test envoyé à ${r.email}`, `Test sent to ${r.email}`)), onError: (e) => toast.error(e) })}>
            <Send className="size-4" /> {t('Envoyer le test', 'Send test')}
          </Button>
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <Input label={t('Programmer à (heure de cet appareil)', 'Schedule at (this device time)')} type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </div>
          <Button variant="secondary" disabled={!data.pending || !when} onClick={() => setConfirm('later')}>
            <CalendarClock className="size-4" /> {t('Programmer', 'Schedule')}
          </Button>
          <Button variant="primary" disabled={!data.pending} onClick={() => setConfirm('now')}>
            {t(`Envoyer maintenant (${data.pending})`, `Send now (${data.pending})`)}
          </Button>
        </div>
      </div>

      {confirm && (
        <Dialog
          open
          onClose={() => setConfirm(null)}
          title={confirm === 'now' ? t('Envoyer l’annonce maintenant ?', 'Send the announcement now?') : t('Programmer l’annonce ?', 'Schedule the announcement?')}
          footer={
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setConfirm(null)}>
                {t('Annuler', 'Cancel')}
              </Button>
              <Button variant="primary" loading={send.isPending} onClick={() => doSend(confirm === 'now' ? null : new Date(when).toISOString())}>
                {confirm === 'now' ? t('Oui, envoyer', 'Yes, send') : t('Oui, programmer', 'Yes, schedule')}
              </Button>
            </div>
          }
        >
          <p className="text-sm">
            {confirm === 'now'
              ? t(`${data.pending} comptes vont recevoir l’email et la notification dans les minutes qui viennent. Impossible de rappeler un email parti.`, `${data.pending} accounts will get the email and the notification in the next few minutes. A sent email cannot be recalled.`)
              : t(`${data.pending} comptes recevront l’email et la notification ${hour(new Date(when).toISOString())}. Tu peux annuler d’ici là.`, `${data.pending} accounts will get the email and the notification on ${hour(new Date(when).toISOString())}. You can cancel until then.`)}
          </p>
        </Dialog>
      )}
    </section>
  )
}
