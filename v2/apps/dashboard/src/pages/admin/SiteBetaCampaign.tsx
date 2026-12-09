import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarClock, ExternalLink, PanelsTopLeft, Send } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Input } from '@/components/ui'
import { useMe } from '@/hooks/auth'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'

interface Status {
  pending: number
  sent: number
  scheduled: { at: string; runAt: string; closesAt: string; done?: boolean; sentAt?: string; paused?: string | null; pausedAt?: string } | null
  window: { state: 'none' | 'scheduled' | 'open' | 'closed'; opensAt: string | null; closesAt: string | null }
  joined: { id: number; name: string; email: string; at: string; via: 'email' | 'dashboard' }[]
  funnel: { sent: number; opened: number; clicked: number; viewed: number; joined: number; joinedByEmail: number; joinedByDashboard: number }
}

const key = ['admin', 'campaign', 'site-beta']
const pct = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)} %` : '')

/** Each step counted once per account: email opened, email button clicked, presentation page seen, joined. */
function Funnel({ f }: { f: Status['funnel'] }) {
  const top = Math.max(f.sent, f.viewed, 1)
  const rows: { label: string; n: number; hint?: string; of?: number }[] = [
    { label: t('Mails ouverts', 'Emails opened'), n: f.opened, of: f.sent, hint: t('Approximatif : certaines messageries bloquent ou chargent toutes les images.', 'Approximate: some mail apps block or load every image.') },
    { label: t('Clics sur le bouton du mail', 'Clicks on the email button'), n: f.clicked, of: f.sent },
    { label: t('Vues de la page bêta', 'Beta page views'), n: f.viewed, hint: t('Personnes différentes ayant ouvert la page dans le tableau de bord.', 'Distinct people who opened the page in the dashboard.') },
    { label: t('Inscrits', 'Joined'), n: f.joined, of: f.sent, hint: t(`${f.joinedByEmail} par le mail, ${f.joinedByDashboard} par le tableau de bord`, `${f.joinedByEmail} by email, ${f.joinedByDashboard} from the dashboard`) },
  ]
  return (
    <div className="mt-4 space-y-2.5 rounded-lg border border-line p-3">
      <p className="text-[13px] font-semibold">{t('Suivi de la campagne', 'Campaign tracking')}</p>
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex items-baseline justify-between gap-2 text-[13px]">
            <span className="min-w-0">{r.label}</span>
            <span className="shrink-0 tabular">
              <strong>{r.n}</strong>
              {r.of !== undefined && r.of > 0 && <span className="ml-1.5 text-muted">{pct(r.n, r.of)}</span>}
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (r.n / top) * 100)}%` }} />
          </div>
          {r.hint && <p className="mt-0.5 text-[11.5px] text-muted">{r.hint}</p>}
        </div>
      ))}
    </div>
  )
}
const hour = (iso: string) => new Date(iso).toLocaleString(t('fr-FR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

/** Store site beta opening: test, send now or later (sign-ups open 24 hours from the sending), follow-up. */
export function SiteBetaCampaign() {
  const qc = useQueryClient()
  const toast = useToast()
  const { data: me } = useMe()
  const { data } = useQuery({ queryKey: key, queryFn: () => api.get<Status>('/admin/campaigns/site-beta'), refetchInterval: 30_000 })
  const [testTo, setTestTo] = useState('')
  const [when, setWhen] = useState(() => localInput(new Date(Date.now() + 15 * 60000)))
  const [confirm, setConfirm] = useState<null | 'now' | 'later' | 'close'>(null)
  const refresh = () => void qc.invalidateQueries({ queryKey: key })

  const test = useMutation({ mutationFn: (email: string) => api.post<{ email: string }>('/admin/campaigns/site-beta/test', { email }) })
  const send = useMutation({ mutationFn: (at: string | null) => api.post<{ runAt: string; closesAt: string }>('/admin/campaigns/site-beta/send', { at }) })
  const cancel = useMutation({ mutationFn: () => api.del('/admin/campaigns/site-beta') })
  const close = useMutation({ mutationFn: () => api.post('/admin/campaigns/site-beta/close') })
  const repair = useMutation({ mutationFn: () => api.post<{ delivered: number; requeued: number }>('/admin/campaigns/site-beta/repair') })
  const resume = useMutation({ mutationFn: () => api.post('/admin/campaigns/site-beta/resume') })

  if (!data) return null
  const to = testTo.trim() || me?.email || ''
  const w = data.window
  const started = w.state === 'open' || w.state === 'closed'

  const doSend = (at: string | null) =>
    send.mutate(at, {
      onSuccess: (r) => {
        toast.success(at ? t(`Programmé : ${hour(r.runAt)}`, `Scheduled: ${hour(r.runAt)}`) : t('Envoi lancé : les inscriptions sont ouvertes pour 24 heures.', 'Sending started: sign-ups are open for 24 hours.'))
        setConfirm(null)
        refresh()
      },
      onError: (e) => toast.error(e),
    })

  return (
    <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-strong">
          <PanelsTopLeft className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2 font-semibold">
            {t('Ouverture de la bêta du site de boutique', 'Store website beta opening')}
            {w.state === 'open' && <Badge tone="green">{t('Inscriptions ouvertes', 'Sign-ups open')}</Badge>}
            {w.state === 'closed' && <Badge tone="neutral">{t('Fermée', 'Closed')}</Badge>}
            {w.state === 'scheduled' && <Badge tone="orange">{t('Programmée', 'Scheduled')}</Badge>}
          </h2>
          <p className="mt-0.5 text-[13px] text-muted">
            {t(
              'Email illustré et notification à tous les comptes actifs qui n’ont pas encore la bêta. Les inscriptions ouvrent à l’envoi et ferment 24 heures plus tard. S’inscrire ouvre l’accès tout de suite et envoie le guide.',
              'Illustrated email and notification to every active account without the beta. Sign-ups open when sent and close 24 hours later. Joining opens access right away and sends the guide.',
            )}
          </p>
          <Link to="/beta" className="mt-1 inline-flex items-center gap-1 text-[13px] font-medium text-accent-strong hover:underline">
            {t('Voir la page de présentation', 'See the presentation page')} <ExternalLink className="size-3.5" />
          </Link>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-center text-[12.5px] sm:grid-cols-3">
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <p className="text-muted">{t('À recevoir', 'To receive')}</p>
          <p className="text-lg font-semibold tabular">{data.pending}</p>
        </div>
        <div className="rounded-lg bg-surface-2 px-2 py-2">
          <p className="text-muted">{t('Envoyés', 'Sent')}</p>
          <p className="text-lg font-semibold tabular">{data.sent}</p>
        </div>
        <div className="col-span-2 rounded-lg bg-accent-soft px-2 py-2 sm:col-span-1">
          <p className="text-accent-strong">{t('Inscrits', 'Joined')}</p>
          <p className="text-lg font-semibold tabular">{data.funnel.joined}</p>
        </div>
      </div>

      <Funnel f={data.funnel} />

      {w.state !== 'none' && w.closesAt && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-line px-3 py-2 text-[13px]">
          <span className="min-w-0 flex-1">
            {w.state === 'scheduled' && w.opensAt ? t(`Envoi et ouverture : ${hour(w.opensAt)}`, `Sending and opening: ${hour(w.opensAt)}`) : w.state === 'open' ? t(`Fermeture : ${hour(w.closesAt)}`, `Closing: ${hour(w.closesAt)}`) : t(`Fermée le ${hour(w.closesAt)}`, `Closed on ${hour(w.closesAt)}`)}
          </span>
          {w.state === 'scheduled' && (
            <Button size="sm" variant="ghost" loading={cancel.isPending} onClick={() => cancel.mutate(undefined, { onSuccess: () => (toast.success(t('Campagne annulée', 'Campaign cancelled')), refresh()), onError: (e) => toast.error(e) })}>
              {t('Annuler', 'Cancel')}
            </Button>
          )}
          {w.state === 'open' && (
            <Button size="sm" variant="ghost" onClick={() => setConfirm('close')}>
              {t('Fermer maintenant', 'Close now')}
            </Button>
          )}
        </div>
      )}

      {started && w.state === 'open' && (data.scheduled?.paused || data.pending > 0) && (
        <div className="mt-3 space-y-2 rounded-lg border border-amber-500/40 bg-amber-50 p-3 text-[13px] text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          <p className="font-semibold">
            {data.scheduled?.paused === 'mail_quota'
              ? t('Envoi en pause : limite d’emails atteinte', 'Sending paused: email limit reached')
              : data.scheduled?.paused
                ? t('Envoi en pause : le service d’emails ne répond pas', 'Sending paused: the email service is not answering')
                : t(`${data.pending} comptes n’ont pas encore reçu la campagne`, `${data.pending} accounts have not received the campaign yet`)}
          </p>
          <p>{t('Augmente la limite ou passe sur l’autre service d’envoi (page Emails envoyés), puis reprends l’envoi : seuls ceux qui n’ont rien reçu sont concernés. « Vérifier les envois » remet en attente les comptes marqués envoyés alors qu’aucun service n’a accepté leur email.', 'Raise the limit or switch to the other email service (Sent emails page), then resume: only those who received nothing are concerned. “Check deliveries” puts back accounts marked as sent although no service accepted their email.')}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button size="sm" variant="secondary" loading={repair.isPending} onClick={() => repair.mutate(undefined, { onSuccess: (r) => (toast.success(t(`${r.delivered} bien reçus, ${r.requeued} remis à recevoir`, `${r.delivered} delivered, ${r.requeued} put back`)), refresh()), onError: (e) => toast.error(e) })}>
              {t('Vérifier les envois', 'Check deliveries')}
            </Button>
            <Button size="sm" variant="primary" disabled={!data.pending} loading={resume.isPending} onClick={() => resume.mutate(undefined, { onSuccess: () => (toast.success(t('Envoi repris', 'Sending resumed')), refresh()), onError: (e) => toast.error(e) })}>
              {t(`Reprendre l’envoi (${data.pending})`, `Resume sending (${data.pending})`)}
            </Button>
          </div>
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

        {!started && (
          <div className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <Input label={t('Programmer à (heure de cet appareil)', 'Schedule at (this device time)')} type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
            </div>
            <Button variant="secondary" disabled={!data.pending || !when} onClick={() => setConfirm('later')}>
              <CalendarClock className="size-4" /> {t('Programmer', 'Schedule')}
            </Button>
            <Button variant="primary" disabled={!data.pending} onClick={() => setConfirm('now')}>
              {t(`Lancer maintenant (${data.pending})`, `Launch now (${data.pending})`)}
            </Button>
          </div>
        )}
      </div>

      {data.joined.length > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-2 text-[13px] font-semibold">{t('Inscrits', 'Joined')}</p>
          <ul className="max-h-64 divide-y divide-line overflow-y-auto rounded-lg border border-line text-[13px]">
            {data.joined.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 px-3 py-2">
                <Link to={`/admin/users/${j.id}`} className="min-w-0 flex-1 truncate font-medium hover:underline">
                  {j.name} <span className="font-normal text-muted">{j.email}</span>
                </Link>
                <span className="text-muted">{j.via === 'email' ? t('par email', 'by email') : t('tableau de bord', 'dashboard')}</span>
                <span className="text-muted tabular">{hour(j.at)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {confirm && (
        <Dialog
          open
          onClose={() => setConfirm(null)}
          title={confirm === 'close' ? t('Fermer les inscriptions maintenant ?', 'Close sign-ups now?') : confirm === 'now' ? t('Lancer la campagne maintenant ?', 'Launch the campaign now?') : t('Programmer la campagne ?', 'Schedule the campaign?')}
          footer={
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setConfirm(null)}>
                {t('Annuler', 'Cancel')}
              </Button>
              {confirm === 'close' ? (
                <Button variant="danger" loading={close.isPending} onClick={() => close.mutate(undefined, { onSuccess: () => (setConfirm(null), toast.success(t('Inscriptions fermées', 'Sign-ups closed')), refresh()), onError: (e) => toast.error(e) })}>
                  {t('Oui, fermer', 'Yes, close')}
                </Button>
              ) : (
                <Button variant="primary" loading={send.isPending} onClick={() => doSend(confirm === 'now' ? null : new Date(when).toISOString())}>
                  {confirm === 'now' ? t('Oui, lancer', 'Yes, launch') : t('Oui, programmer', 'Yes, schedule')}
                </Button>
              )}
            </div>
          }
        >
          <p className="text-sm">
            {confirm === 'close'
              ? t('Plus personne ne pourra s’inscrire. Ceux qui sont inscrits gardent leur accès.', 'Nobody else will be able to sign up. Those who joined keep their access.')
              : confirm === 'now'
                ? t(`${data.pending} comptes reçoivent l’email et la notification dans les minutes qui viennent, et les inscriptions ferment dans 24 heures. Impossible de rappeler un email parti.`, `${data.pending} accounts get the email and the notification in the next few minutes, and sign-ups close in 24 hours. A sent email cannot be recalled.`)
                : t(`${data.pending} comptes recevront l’email ${hour(new Date(when).toISOString())}. Les inscriptions fermeront 24 heures plus tard. Tu peux annuler d’ici là.`, `${data.pending} accounts will get the email on ${hour(new Date(when).toISOString())}. Sign-ups will close 24 hours later. You can cancel until then.`)}
          </p>
        </Dialog>
      )}
    </section>
  )
}
