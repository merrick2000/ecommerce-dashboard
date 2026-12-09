import { Pager } from '@/components/Pager'
import { PLANS, periodLabel } from '@zuri/shared'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, MailCheck, MessageCircle, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Badge, Button, EmptyState, ErrorState, ListSkeleton, PageHeader, Segmented } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { LastDayCampaign } from './LastDayCampaign'
import { WaveCampaign } from './WaveCampaign'
import { RetryDialog } from './RetryDialog'
import { ago, fdate, fmt, StatBox } from './shared'

interface Relaunch {
  userId: number
  name: string
  email: string
  phone: string | null
  attemptId: number
  plan: string
  months: number
  amount: number
  status: 'pending' | 'failed'
  error: string | null
  createdAt: string
  attempts: number
  autoSent: number
  manualCount: number
  manualAt: string | null
  optOut: boolean
}
interface Payment {
  /** Public reference shown to the seller (emails, invoice). */
  ref?: string
  id: number
  userId: number
  name: string
  email: string
  plan: string
  months: number
  amount: number
  status: string
  provider: string
  error: string | null
  createdAt: string
  paidAt: string | null
}
interface Data {
  stats: { total: number; last30: number; paidCount: number; active: number; toRelaunch: number }
  relaunch: Relaunch[]
}

const planName = (p: string) => PLANS[p as keyof typeof PLANS]?.name ?? p
const en = () => t('', 'en') === 'en'
const wa = (phone: string, name: string) =>
  `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(t(`Bonjour ${name.split(/\s+/)[0]}, c’est l’équipe Zuri. Vous avez essayé de payer votre abonnement mais le paiement n’a pas abouti. Voulez-vous qu’on vous aide à le finaliser ?`, `Hello ${name.split(/\s+/)[0]}, this is the Zuri team. You tried to pay for your plan but the payment did not go through. Can we help you finish it?`))}`

function StatusBadge({ status }: { status: string }) {
  if (status === 'paid') return <Badge tone="green">{t('Payé', 'Paid')}</Badge>
  if (status === 'failed') return <Badge tone="red">{t('Échoué', 'Failed')}</Badge>
  return <Badge>{t('Non finalisé', 'Not completed')}</Badge>
}

function RelaunchList({ rows, onRetry }: { rows: Relaunch[]; onRetry: (r: Relaunch) => void }) {
  if (!rows.length) return <EmptyState icon={<MailCheck className="size-5" />} title={t('Personne à relancer', 'Nobody to remind')} description={t('Tous les paiements commencés ont abouti.', 'Every started payment went through.')} />
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {rows.map((r) => (
        <li key={r.userId} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link to={`/admin/users/${r.userId}`} className="font-medium hover:underline">
                {r.name}
              </Link>
              <StatusBadge status={r.status} />
              {r.optOut && <Badge tone="orange">{t('Désinscrit des emails', 'Unsubscribed')}</Badge>}
            </div>
            <p className="truncate text-[13px] text-muted">{r.email}</p>
            <p className="mt-1 text-sm">
              Zuri {planName(r.plan)} · {periodLabel(r.months, en())} · <span className="tabular font-medium">{fmt(r.amount)} F</span>
            </p>
            {r.error && (
              <p className="mt-1 flex items-start gap-1.5 text-[12.5px] text-red-700 dark:text-red-300">
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" /> {r.error}
              </p>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-[12px] lg:w-80">
            <div className="rounded-lg bg-surface-2 px-2 py-1.5">
              <p className="text-muted">{t('Tentative', 'Attempt')}</p>
              <p className="font-medium">{ago(r.createdAt)}</p>
            </div>
            <div className="rounded-lg bg-surface-2 px-2 py-1.5">
              <p className="text-muted">{t('Relances auto', 'Auto reminders')}</p>
              <p className="font-medium">{r.autoSent} / 2</p>
            </div>
            <div className="rounded-lg bg-surface-2 px-2 py-1.5">
              <p className="text-muted">{t('Relances manuelles', 'Manual')}</p>
              <p className="font-medium">{r.manualCount ? `${r.manualCount} · ${ago(r.manualAt)}` : '0'}</p>
            </div>
          </div>
          <div className="flex gap-2 lg:shrink-0">
            {r.phone && (
              <a href={wa(r.phone, r.name)} target="_blank" rel="noopener" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-600/30 bg-emerald-50 px-3 py-2 text-[13px] font-medium text-emerald-800 hover:bg-emerald-100 lg:flex-none dark:bg-emerald-950/40 dark:text-emerald-300">
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            )}
            <Button variant="primary" size="sm" className="flex-1 lg:flex-none" onClick={() => onRetry(r)}>
              <RotateCcw className="size-4" /> {t('Relancer', 'Remind')}
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Subscription payments, one page at a time (paid only, or every attempt). */
function PaymentsHistory({ status }: { status: 'paid' | 'all' }) {
  const [page, setPage] = useState(1)
  useEffect(() => setPage(1), [status])
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['admin', 'billing-payments', status, page], queryFn: () => api.get<{ data: Payment[]; total: number; page: number; pageSize: number }>('/admin/billing-payments', { status, page }), placeholderData: (prev) => prev })
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <ListSkeleton />
  return (
    <>
      <PaymentsList rows={data.data} />
      <Pager page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} unit={t('paiements', 'payments')} />
    </>
  )
}

function PaymentsList({ rows }: { rows: Payment[] }) {
  if (!rows.length) return <EmptyState icon={<MailCheck className="size-5" />} title={t('Aucun paiement', 'No payments')} description={t('Les paiements d’abonnement apparaîtront ici.', 'Subscription payments will show here.')} />
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {rows.map((p) => (
        <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
          <div className="min-w-0 flex-1 basis-48">
            <Link to={`/admin/users/${p.userId}`} className="font-medium hover:underline">
              {p.name}
            </Link>
            <p className="truncate text-[12.5px] text-muted">{p.email}</p>
          </div>
          {p.ref && <span className="font-mono text-[12px] text-muted select-all">{p.ref}</span>}
          <span className="text-muted">
            {planName(p.plan)} · {periodLabel(p.months, en())}
          </span>
          <span className="tabular font-medium">{fmt(p.amount)} F</span>
          <span className="text-[12.5px] text-muted">{fdate(p.paidAt ?? p.createdAt, true)}</span>
          <StatusBadge status={p.status} />
          {p.status === 'failed' && p.error && <p className="w-full text-[12px] text-red-700 dark:text-red-300">{p.error}</p>}
        </li>
      ))}
    </ul>
  )
}

export default function Subscriptions() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<'relaunch' | 'paid' | 'all'>('relaunch')
  const [retry, setRetry] = useState<Relaunch | null>(null)
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['admin', 'subscriptions'], queryFn: () => api.get<Data>('/admin/subscriptions') })
  return (
    <div className="space-y-5">
      <PageHeader title={t('Abonnements', 'Subscriptions')} description={t('Ce que rapportent les formules, et les vendeurs dont le paiement n’a pas abouti, à relancer.', 'What plans bring in, and sellers whose payment did not go through, to remind.')} />
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatBox label={t('Encaissé (30 j)', 'Collected (30 d)')} value={`${fmt(data.stats.last30)} F`} sub={t(`${fmt(data.stats.total)} F depuis le début`, `${fmt(data.stats.total)} F all time`)} />
            <StatBox label={t('Abonnés actifs', 'Active subscribers')} value={data.stats.active} sub={t('Formules payées en cours', 'Paid plans running')} />
            <StatBox label={t('Paiements réussis', 'Successful payments')} value={data.stats.paidCount} />
            <StatBox label={t('À relancer', 'To remind')} value={<span className={data.stats.toRelaunch ? 'text-accent' : ''}>{data.stats.toRelaunch}</span>} sub={t('Paiement commencé, pas abouti', 'Started, not completed')} />
          </div>
          <WaveCampaign />
          <LastDayCampaign />
          <Segmented
            label={t('Liste', 'List')}
            value={tab}
            onChange={(v) => setTab(v as typeof tab)}
            options={[
              { value: 'relaunch', label: `${t('À relancer', 'To remind')} (${data.relaunch.length})` },
              { value: 'paid', label: t('Payés', 'Paid') },
              { value: 'all', label: t('Toutes les tentatives', 'All attempts') },
            ]}
          />
          {tab === 'relaunch' && (
            <>
              <p className="text-[13px] text-muted">{t('Le vendeur reçoit déjà 2 relances automatiques (1 h puis 24 h après sa tentative). « Relancer » envoie en plus un email et une notification avec un lien direct pour payer, dans la langue de son tableau de bord, à l’adresse de ton choix.', 'The seller already gets 2 automatic reminders (1 h then 24 h after the attempt). “Remind” also sends an email and a notification with a direct payment link, in their dashboard language, to the address you choose.')}</p>
              <RelaunchList rows={data.relaunch} onRetry={setRetry} />
            </>
          )}
          {tab !== 'relaunch' && <PaymentsHistory status={tab} />}
        </>
      )}
      {retry && <RetryDialog user={{ id: retry.userId, name: retry.name, email: retry.email }} onClose={() => setRetry(null)} onSent={() => void qc.invalidateQueries({ queryKey: ['admin', 'subscriptions'] })} />}
    </div>
  )
}
