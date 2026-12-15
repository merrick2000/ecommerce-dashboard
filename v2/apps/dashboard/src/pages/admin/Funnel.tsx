import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Card, ErrorState, Input, PageHeader, Segmented, Skeleton } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { accountsLink, pct } from './insights'
import { fmt } from './shared'

interface FunnelData {
  from: string
  to: string
  steps: { key: 'signed' | 'store' | 'product' | 'order' | 'paid'; count: number; medianDays: number | null }[]
  soldNotPaid: number
  selling30: number
}

const iso = (d: Date) => d.toISOString().slice(0, 10)
const daysAgo = (n: number) => iso(new Date(Date.now() - n * 86400_000))

/** Activation funnel: signups of a period, and how far they went since. */
export default function AdminFunnel() {
  const [params, setParams] = useSearchParams()
  const preset = params.get('p') ?? (params.get('from') ? 'custom' : '30')
  const from = preset === 'custom' ? (params.get('from') ?? daysAgo(29)) : daysAgo(Number(preset) - 1)
  const to = preset === 'custom' ? (params.get('to') ?? iso(new Date())) : iso(new Date())
  const set = (next: Record<string, string>) => setParams(next, { replace: true })
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['admin', 'funnel', from, to],
    queryFn: () => api.get<FunnelData>('/admin/insights/funnel', { from, to }),
    placeholderData: keepPreviousData,
  })
  const period = { from, to, type: 'sellers' }
  const label = {
    signed: t('Inscrits', 'Signed up'),
    store: t('Ont créé une boutique', 'Created a store'),
    product: t('Ont ajouté un produit', 'Added a product'),
    order: t('Ont reçu une vraie commande', 'Got a real order'),
    paid: t('Ont payé un abonnement', 'Paid a subscription'),
  }
  // Accounts stuck right after each step (link to the list).
  const stuck: Record<string, { filter: Record<string, string>; text: (n: number) => string }> = {
    signed: { filter: { stage: 'no_store' }, text: (n) => t(`${n} sans boutique`, `${n} without a store`) },
    store: { filter: { stage: 'no_product' }, text: (n) => t(`${n} avec une boutique vide`, `${n} with an empty store`) },
    product: { filter: { stage: 'no_order' }, text: (n) => t(`${n} sans vente`, `${n} without a sale`) },
    order: { filter: { stage: 'active', sub: 'never_paid' }, text: (n) => t(`${n} vendent sans payer`, `${n} selling without paying`) },
  }
  return (
    <div className="space-y-6">
      <PageHeader
        title={t('Parcours d’activation', 'Activation funnel')}
        description={t('Les vendeurs inscrits sur la période, et jusqu’où ils sont allés depuis. Les membres d’équipe invités et les administrateurs ne sont pas comptés.', 'Sellers who signed up in the period, and how far they went since. Invited team members and admins are not counted.')}
      />
      <div className="flex flex-wrap items-end gap-3">
        <Segmented
          label={t('Période', 'Period')}
          value={preset}
          onChange={(v) => set(v === 'custom' ? { p: 'custom', from, to } : { p: v })}
          options={[
            { value: '7', label: t('7 jours', '7 days') },
            { value: '30', label: t('30 jours', '30 days') },
            { value: '90', label: t('90 jours', '90 days') },
            { value: '365', label: t('12 mois', '12 months') },
            { value: 'custom', label: t('Dates', 'Dates') },
          ]}
        />
        {preset === 'custom' && (
          <div className="flex flex-wrap items-end gap-2">
            <Input type="date" label={t('Du', 'From')} value={from} max={to} onChange={(e) => e.target.value && set({ p: 'custom', from: e.target.value, to })} wrapClass="w-40" />
            <Input type="date" label={t('Au', 'To')} value={to} min={from} onChange={(e) => e.target.value && set({ p: 'custom', from, to: e.target.value })} wrapClass="w-40" />
          </div>
        )}
      </div>
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <Skeleton className="h-72 rounded-xl" />
      ) : (
        <>
          <Card title={t('Étapes', 'Steps')} description={t('Délai : temps habituel (médiane) entre l’inscription et l’étape, pour ceux qui l’ont atteinte.', 'Delay: typical time (median) from signup to the step, for those who reached it.')}>
            <ol className="space-y-4">
              {data.steps.map((s, i) => {
                const signed = data.steps[0]!.count
                const prev = i ? data.steps[i - 1]!.count : s.count
                const kept = i ? pct(s.count, prev) : 100
                const next = data.steps[i + 1]
                const lostNext = next ? Math.max(0, s.count - next.count) : 0
                const st = stuck[s.key]
                return (
                  <li key={s.key}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="font-medium">
                        <span className="mr-2 text-muted">{i + 1}.</span>
                        {label[s.key]}
                      </p>
                      <p className="text-[13px] text-muted">
                        <span className="tabular text-lg font-bold text-fg">{fmt(s.count)}</span>
                        {i > 0 && <span className="ml-2">{t(`${pct(s.count, signed)} % des inscrits`, `${pct(s.count, signed)}% of signups`)}</span>}
                        {i > 0 && prev > 0 && s.key !== 'paid' && <span className="ml-2">{t(`${kept} % de l’étape d’avant`, `${kept}% of the previous step`)}</span>}
                        {s.medianDays != null && <span className="ml-2">{t(`en ${s.medianDays} j`, `in ${s.medianDays} d`)}</span>}
                      </p>
                    </div>
                    <div className="mt-1.5 h-3 rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${signed ? (s.count / signed) * 100 : 0}%` }} />
                    </div>
                    {st && next && next.key !== 'paid' && lostNext > 0 && (
                      <Link to={accountsLink({ ...period, ...st.filter })} className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:underline">
                        {st.text(lostNext)} <ArrowRight className="size-3.5" />
                      </Link>
                    )}
                    {s.key === 'paid' && s.count > 0 && (
                      <Link to={accountsLink({ ...period, sub: 'ever_paid' })} className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:underline">
                        {t('Voir ces comptes', 'See these accounts')} <ArrowRight className="size-3.5" />
                      </Link>
                    )}
                  </li>
                )
              })}
            </ol>
          </Card>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link to={accountsLink({ ...period, stage: 'active', sub: 'never_paid' })} className="rounded-xl border border-line bg-surface p-4 hover:bg-surface-2">
              <p className="text-[13px] text-muted">{t('Ont vendu mais jamais payé', 'Sold but never paid')}</p>
              <p className="tabular mt-1 text-2xl font-bold">{fmt(data.soldNotPaid)}</p>
              <p className="mt-1 text-[12px] text-muted">{t('Les plus faciles à convertir : ils gagnent déjà de l’argent avec Zuri.', 'The easiest to convert: they already make money with Zuri.')}</p>
            </Link>
            <Link to={accountsLink({ ...period, orders30: 'any' })} className="rounded-xl border border-line bg-surface p-4 hover:bg-surface-2">
              <p className="text-[13px] text-muted">{t('Vendent encore ces 30 jours', 'Still selling in the last 30 days')}</p>
              <p className="tabular mt-1 text-2xl font-bold">{fmt(data.selling30)}</p>
              <p className="mt-1 text-[12px] text-muted">{t('Parmi les inscrits de la période.', 'Among the signups of the period.')}</p>
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
