/**
 * Super admin : services d'envoi des emails (Resend, GentleMail), lequel est le principal, secours
 * automatique, et journal de chaque email avec le service qui l'a transporté.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRightLeft, Mail, Search, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Pager } from '@/components/Pager'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, EmptyState, ErrorState, Input, ListSkeleton, Segmented, Switch } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { ago, fdate, fmt, StatBox } from './shared'

type Provider = 'resend' | 'gentlemail'
type Overview = {
  routing: { primary: Provider; fallback: boolean }
  providers: { id: Provider; configured: boolean; address: string | null }[]
  stats: { provider: Provider; sentToday: number; failedToday: number; sentWeek: number; failedWeek: number; tookOverWeek: number }[]
}
type Row = { id: number; toEmail: string; subject: string; sender: string; provider: string; status: 'sent' | 'failed'; providerId: string | null; error: string | null; fallbackFrom: string | null; createdAt: string }
type Log = { items: Row[]; total: number; page: number; pages: number }

const NAME: Record<string, string> = { resend: 'Resend', gentlemail: 'GentleMail', none: t('Aucun (dev)', 'None (dev)') }
const BLURB: Record<Provider, () => string> = {
  resend: () => t('Service d’envoi externe, payant au-delà de 100 emails par jour.', 'External sending service, paid beyond 100 emails a day.'),
  gentlemail: () => t('Ton instance sur Cloudflare : envoi depuis tes propres boîtes, limite fixée par Cloudflare.', 'Your instance on Cloudflare: sends from your own mailboxes, limit set by Cloudflare.'),
}

export default function Emails() {
  const toast = useToast()
  const qc = useQueryClient()
  const ov = useQuery({ queryKey: ['admin', 'emails'], queryFn: () => api.get<Overview>('/admin/emails'), refetchInterval: 60_000 })
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [provider, setProvider] = useState<'all' | Provider>('all')
  const [status, setStatus] = useState<'all' | 'sent' | 'failed' | 'fallback'>('all')
  const [page, setPage] = useState(1)
  useEffect(() => {
    const id = setTimeout(() => (setSearch(q), setPage(1)), 300)
    return () => clearTimeout(id)
  }, [q])
  const params = new URLSearchParams({ page: String(page), ...(search ? { q: search } : {}), ...(provider !== 'all' ? { provider } : {}), ...(status !== 'all' ? { status } : {}) })
  const log = useQuery({ queryKey: ['admin', 'emails', 'log', params.toString()], queryFn: () => api.get<Log>(`/admin/emails/log?${params}`), refetchInterval: 30_000 })

  const save = useMutation({
    mutationFn: (r: Overview['routing']) => api.put('/admin/emails/routing', r),
    onSuccess: () => (toast.success(t('Réglage enregistré : il s’applique aux prochains emails', 'Saved: applies to the next emails')), qc.invalidateQueries({ queryKey: ['admin', 'emails'] })),
    onError: (e) => toast.error(e),
  })
  const test = useMutation({
    mutationFn: (p: Provider) => api.post('/admin/emails/test', { provider: p }),
    onSuccess: (_, p) => (toast.success(t(`Email de test envoyé par ${NAME[p]} : regarde ta boîte`, `Test email sent through ${NAME[p]}: check your inbox`)), qc.invalidateQueries({ queryKey: ['admin', 'emails'] })),
    onError: (e) => (toast.error(e), qc.invalidateQueries({ queryKey: ['admin', 'emails'] })),
  })

  if (ov.isError) return <ErrorState error={ov.error} onRetry={() => ov.refetch()} />
  const data = ov.data
  const routing = data?.routing
  const other = routing ? (routing.primary === 'resend' ? 'gentlemail' : 'resend') : null
  const otherReady = !!data?.providers.find((p) => p.id === other)?.configured

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t('Emails', 'Emails')}</h1>
        <p className="mt-1 text-sm text-muted">{t('Par quel service partent les emails de Zuri, et le détail de chaque envoi.', 'Which service carries Zuri’s emails, and the detail of every send.')}</p>
      </div>

      {!data || !routing ? (
        <ListSkeleton rows={3} />
      ) : (
        <Card
          collapsible
          defaultOpen
          title={t('Service d’envoi', 'Sending service')}
          summary={`${t('Principal', 'Main')} : ${NAME[routing.primary]} · ${routing.fallback && otherReady ? `${t('secours', 'backup')} : ${NAME[other!]}` : t('sans secours', 'no backup')}`}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {data.providers.map((p) => {
              const active = routing.primary === p.id
              return (
                <div key={p.id} className={cx('flex flex-col gap-3 rounded-xl border p-4', active ? 'border-accent bg-accent-soft/40' : 'border-line')}>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{NAME[p.id]}</p>
                    {active ? <Badge tone="amber">{t('Principal', 'Main')}</Badge> : routing.fallback && p.configured ? <Badge>{t('Secours', 'Backup')}</Badge> : null}
                    <span className="flex-1" />
                    {p.configured ? <Badge tone="green">{t('Configuré', 'Configured')}</Badge> : <Badge tone="red">{t('Non configuré', 'Not configured')}</Badge>}
                  </div>
                  <p className="text-[13px] text-muted">{BLURB[p.id]()}</p>
                  {p.address && <p className="truncate text-[12px] text-subtle">{p.address}</p>}
                  <div className="mt-auto flex flex-col gap-2 sm:flex-row">
                    <Button size="sm" variant={active ? 'secondary' : 'primary'} disabled={active || !p.configured} loading={save.isPending && save.variables?.primary === p.id} onClick={() => save.mutate({ primary: p.id, fallback: routing.fallback })}>
                      {active ? t('Service principal', 'Main service') : t('En faire le principal', 'Make it the main one')}
                    </Button>
                    <Button size="sm" variant="ghost" disabled={!p.configured} loading={test.isPending && test.variables === p.id} onClick={() => test.mutate(p.id)}>
                      <Send className="size-4" /> {t('M’envoyer un test', 'Send me a test')}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <Switch
              checked={routing.fallback}
              disabled={!otherReady || save.isPending}
              onChange={(v) => save.mutate({ primary: routing.primary, fallback: v })}
              label={t('Secours automatique', 'Automatic backup')}
              description={
                otherReady
                  ? t(`Si ${NAME[routing.primary]} refuse un email (limite atteinte, service en panne, réglage), ${NAME[other!]} l’envoie à sa place. Une adresse invalide n’est pas retentée.`, `If ${NAME[routing.primary]} refuses an email (limit reached, outage, setting), ${NAME[other!]} sends it instead. An invalid address is not retried.`)
                  : t(`${NAME[other!]} n’est pas configuré sur le serveur : pas de secours possible.`, `${NAME[other!]} is not configured on the server: no backup possible.`)
              }
            />
          </div>
        </Card>
      )}

      {data && (
        <div className="grid gap-3 sm:grid-cols-2">
          {data.stats.map((s) => (
            <div key={s.provider} className="rounded-xl border border-line bg-surface p-4">
              <p className="mb-3 font-semibold">{NAME[s.provider]}</p>
              <div className="grid grid-cols-2 gap-3">
                <StatBox label={t('Envoyés aujourd’hui', 'Sent today')} value={fmt(s.sentToday)} sub={s.failedToday ? t(`${s.failedToday} échec(s)`, `${s.failedToday} failed`) : undefined} />
                <StatBox label={t('Sur 7 jours', 'Last 7 days')} value={fmt(s.sentWeek)} sub={s.failedWeek ? t(`${s.failedWeek} échec(s)`, `${s.failedWeek} failed`) : undefined} />
              </div>
              {s.tookOverWeek > 0 && (
                <p className="mt-3 flex items-center gap-1.5 text-[13px] text-muted">
                  <ArrowRightLeft className="size-4 shrink-0" /> {t(`${s.tookOverWeek} pris en relais sur 7 jours`, `${s.tookOverWeek} taken over in 7 days`)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('Journal des envois', 'Send log')}</h2>
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="relative lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-subtle" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Adresse email', 'Email address')} aria-label={t('Rechercher une adresse', 'Search an address')} className="pl-9" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Segmented label={t('Service', 'Service')} value={provider} onChange={(v) => (setProvider(v), setPage(1))} options={[{ value: 'all', label: t('Tous', 'All') }, { value: 'resend', label: 'Resend' }, { value: 'gentlemail', label: 'GentleMail' }]} />
            <Segmented label={t('Résultat', 'Result')} value={status} onChange={(v) => (setStatus(v), setPage(1))} options={[{ value: 'all', label: t('Tous', 'All') }, { value: 'sent', label: t('Envoyés', 'Sent') }, { value: 'failed', label: t('Échecs', 'Failed') }, { value: 'fallback', label: t('Relais', 'Takeover') }]} />
          </div>
        </div>

        {log.isError ? (
          <ErrorState error={log.error} onRetry={() => log.refetch()} />
        ) : !log.data ? (
          <ListSkeleton rows={6} />
        ) : !log.data.items.length ? (
          <EmptyState icon={<Mail className="size-6" />} title={t('Aucun email pour ces filtres', 'No email for these filters')} description={t('Chaque email envoyé par Zuri apparaît ici, avec le service qui l’a transporté.', 'Every email Zuri sends shows up here, with the service that carried it.')} />
        ) : (
          <>
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {log.data.items.map((r) => (
                <li key={r.id} className="flex flex-col gap-1.5 p-3 sm:flex-row sm:items-start sm:gap-4 sm:px-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{r.toEmail}</p>
                    <p className="truncate text-[13px] text-muted">{r.subject}</p>
                    {r.fallbackFrom && r.status === 'sent' && (
                      <p className="mt-1 text-[12px] text-muted">{t(`Pris en relais : ${NAME[r.fallbackFrom] ?? r.fallbackFrom} a refusé`, `Taken over: ${NAME[r.fallbackFrom] ?? r.fallbackFrom} refused`)}{r.error ? ` (${r.error})` : ''}</p>
                    )}
                    {r.status === 'failed' && r.error && <p className="mt-1 text-[12px] break-words text-red-700 dark:text-red-300">{r.error}</p>}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-col sm:items-end">
                    <div className="flex gap-1.5">
                      <Badge tone={r.provider === 'gentlemail' ? 'blue' : 'neutral'}>{NAME[r.provider] ?? r.provider}</Badge>
                      {r.status === 'sent' ? <Badge tone="green">{t('Envoyé', 'Sent')}</Badge> : <Badge tone="red">{t('Échec', 'Failed')}</Badge>}
                    </div>
                    <span className="text-[12px] text-subtle" title={fdate(r.createdAt, true)}>
                      {r.sender.split('@')[0]}@ · {ago(r.createdAt)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <Pager page={log.data.page} pageSize={50} total={log.data.total} onPage={setPage} unit={t('emails', 'emails')} />
          </>
        )}
      </section>
    </div>
  )
}
