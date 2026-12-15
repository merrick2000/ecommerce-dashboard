import type { EffectivePlan } from '@zuri/shared'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Download, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Badge, Button, buttonClass, Card, ErrorState, Input, ListSkeleton, Select } from '@/components/ui'
import { useDebounced } from '@/hooks/useDebounced'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { countryName } from '@/lib/labels'
import { featureGroups, featureLabel, FILTER_KEYS, filterOptions, filterTitle, subLabel, type FilterKey, type SubState } from './insights'
import { ago, fdate, fmt, PlanBadge, StageBadge, type Stage } from './shared'

export interface AdminUser {
  id: number
  email: string
  name: string
  phone: string | null
  country: string | null
  isPlatformAdmin: boolean
  createdAt: string
  lastLoginAt: string | null
  disabled: boolean
  features: Record<string, boolean>
  signupSource: Record<string, string> | null
  sourceLabel: string
  stores: number
  products: number
  orders: number
  orders30: number
  revenue: number
  lastOrderAt: string | null
  stage: Stage
  nudges: number
  emailOptOut: boolean
  subState: SubState
  uses: string[]
  providers: string[]
  plan: EffectivePlan
}

const SELECTS: FilterKey[] = ['type', 'sub', 'plan', 'stage', 'kind', 'country', 'orders', 'orders30', 'revenue', 'login']
/** Features shown as small badges on each row (the CSV has them all). */
const ROW_BADGES: { key: string; tone: 'green' | 'amber' | 'red' | 'blue' | 'violet' }[] = [
  { key: 'domain_active', tone: 'green' },
  { key: 'domain_pending', tone: 'amber' },
  { key: 'domain_failed', tone: 'red' },
  { key: 'sheets_active', tone: 'green' },
  { key: 'sheets_paused', tone: 'red' },
  { key: 'meta_capi', tone: 'blue' },
  { key: 'meta_pixel', tone: 'blue' },
  { key: 'tiktok_pixel', tone: 'blue' },
  { key: 'site_published', tone: 'violet' },
  { key: 'events', tone: 'violet' },
  { key: 'team', tone: 'violet' },
]
const SUB_TONE: Record<SubState, 'green' | 'neutral' | 'amber' | 'red' | 'blue'> = { paid: 'green', offered: 'blue', trial: 'neutral', expired: 'amber', churned: 'red' }

/** Ready-made views the owner asks for most. */
const presets = (): { label: string; params: Record<string, string> }[] => [
  { label: t('Payants à risque', 'Paying at risk'), params: { type: 'sellers', sub: 'paid', orders30: 'none' } },
  { label: t('Vendent sans payer', 'Selling without paying'), params: { type: 'sellers', sub: 'never_paid', orders30: 'any' } },
  { label: t('Ont payé puis arrêté', 'Paid then stopped'), params: { type: 'sellers', sub: 'churned' } },
  { label: t('Domaine en erreur', 'Failing domain'), params: { type: 'sellers', has: 'domain_failed' } },
  { label: t('Boutique vide', 'Empty store'), params: { type: 'sellers', stage: 'no_product' } },
  { label: t('Gros vendeurs', 'Big sellers'), params: { type: 'sellers', orders30: 'many', sort: 'orders30' } },
]

export default function AdminUsers() {
  const [params, setParams] = useSearchParams()
  const get = (k: FilterKey) => params.get(k) ?? ''
  const list = (k: 'has' | 'lacks') => get(k).split(',').filter(Boolean)
  const page = Math.max(1, Number(params.get('page')) || 1)
  const [q, setQ] = useState(get('q'))
  const dq = useDebounced(q.trim(), 300)

  /** Any change of filter goes back to page 1; the URL holds everything (shareable, back button works). */
  const update = (patch: Partial<Record<FilterKey | 'page', string>>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) v ? next.set(k, v) : next.delete(k)
    if (!('page' in patch)) next.delete('page')
    setParams(next, { replace: true })
  }
  useEffect(() => {
    if (dq !== get('q')) update({ q: dq })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq])

  const query: Record<string, string> = {}
  for (const k of FILTER_KEYS) if (params.get(k)) query[k] = params.get(k)!
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['admin', 'users', query, page],
    queryFn: () => api.get<{ data: AdminUser[]; total: number; pageSize: number }>('/admin/users', { ...query, page }),
    placeholderData: keepPreviousData,
  })
  const countries = useQuery({ queryKey: ['admin', 'countries'], queryFn: () => api.get<{ code: string; n: number }[]>('/admin/insights/countries'), staleTime: 300_000 })

  const opts = filterOptions()
  opts.country = (countries.data ?? []).map((c) => ({ value: c.code, label: `${countryName(c.code)} (${c.n})` }))
  const active = FILTER_KEYS.filter((k) => k !== 'sort' && k !== 'q' && get(k))
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1
  const csv = `/api/admin/users/export.csv${Object.keys(query).length ? `?${new URLSearchParams(query)}` : ''}`
  const groups = featureGroups()
  const featureOptions = (exclude: string[]) => groups.flatMap((g) => g.features.filter((f) => !exclude.includes(f.key)).map((f) => ({ value: f.key, label: f.label, meta: g.title })))
  const chipValue = (k: FilterKey) => {
    const v = get(k)
    if (k === 'has' || k === 'lacks') return list(k).map(featureLabel).join(', ')
    if (k === 'from' || k === 'to') return fdate(v)
    if (k === 'country') return countryName(v)
    return opts[k]?.find((o) => o.value === v)?.label ?? v
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('Comptes', 'Accounts')}</h1>
          <p className="text-sm text-muted">
            {active.length
              ? t(`${data ? fmt(data.total) : '…'} comptes correspondent aux filtres`, `${data ? fmt(data.total) : '…'} accounts match the filters`)
              : t(`${data ? fmt(data.total) : '…'} comptes au total`, `${data ? fmt(data.total) : '…'} accounts in total`)}
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted" />
            <Input aria-label={t('Rechercher', 'Search')} placeholder={t('Email, nom, téléphone, boutique', 'Email, name, phone, store')} className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <a href={csv} className={buttonClass('secondary', 'md')} download>
            <Download className="size-4" /> <span>{t('Exporter CSV', 'Export CSV')}</span>
          </a>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {presets().map((p) => (
          <button key={p.label} type="button" onClick={() => (setQ(''), setParams(new URLSearchParams(p.params), { replace: true }))} className="rounded-full border border-line bg-surface px-3 py-1 text-[13px] text-muted hover:border-line-strong hover:text-fg">
            {p.label}
          </button>
        ))}
      </div>

      <Card
        id="admin-account-filters"
        title={t('Filtres', 'Filters')}
        collapsible
        defaultOpen={false}
        summary={active.length ? t(`${active.length} filtre${active.length > 1 ? 's' : ''} actif${active.length > 1 ? 's' : ''}`, `${active.length} active filter${active.length > 1 ? 's' : ''}`) : t('Aucun filtre : tous les comptes', 'No filter: all accounts')}
        actions={
          active.length > 0 && (
            <Button size="sm" variant="ghost" onClick={() => (setQ(''), setParams(get('sort') ? { sort: get('sort') } : {}, { replace: true }))}>
              {t('Tout effacer', 'Clear all')}
            </Button>
          )
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SELECTS.map((k) => (
            <Select key={k} label={filterTitle(k)} value={get(k)} onChange={(e) => update({ [k]: e.target.value })} options={[{ value: '', label: t('Tous', 'All') }, ...(opts[k] ?? [])]} />
          ))}
          <Input type="date" label={filterTitle('from')} value={get('from')} max={get('to') || undefined} onChange={(e) => update({ from: e.target.value })} />
          <Input type="date" label={filterTitle('to')} value={get('to')} min={get('from') || undefined} onChange={(e) => update({ to: e.target.value })} />
        </div>
        <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
          {(['has', 'lacks'] as const).map((k) => (
            <div key={k}>
              <Select
                label={k === 'has' ? t('Utilise la fonction', 'Uses the feature') : t('N’utilise pas la fonction', 'Does not use the feature')}
                value=""
                placeholder={t('Ajouter une fonction', 'Add a feature')}
                searchable
                options={featureOptions([...list('has'), ...list('lacks')])}
                onChange={(e) => e.target.value && update({ [k]: [...list(k), e.target.value].join(',') })}
              />
              {list(k).length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {list(k).map((f) => (
                    <span key={f} className="inline-flex items-center gap-1 rounded-md bg-surface-2 py-0.5 pr-1 pl-2 text-[13px]">
                      {featureLabel(f)}
                      <button type="button" aria-label={`${t('Retirer', 'Remove')} ${featureLabel(f)}`} onClick={() => update({ [k]: list(k).filter((x) => x !== f).join(',') })} className="rounded p-0.5 text-muted hover:text-fg">
                        <X className="size-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {active.map((k) => (
            <span key={k} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface py-0.5 pr-1 pl-2.5 text-[12.5px]">
              <span className="text-muted">{filterTitle(k)} :</span> <span className="max-w-[260px] truncate font-medium">{chipValue(k)}</span>
              <button type="button" aria-label={`${t('Retirer le filtre', 'Remove filter')} ${filterTitle(k)}`} onClick={() => (k === 'q' && setQ(''), update({ [k]: '' }))} className="rounded-full p-0.5 text-muted hover:text-fg">
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
        <Select aria-label={filterTitle('sort')} value={get('sort') || 'recent'} onChange={(e) => update({ sort: e.target.value === 'recent' ? '' : e.target.value })} options={opts.sort ?? []} wrapClass="w-56" />
      </div>

      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton />
      ) : !data.data.length ? (
        <p className="rounded-xl border border-dashed border-line-strong bg-surface px-4 py-10 text-center text-sm text-muted">{t('Aucun compte ne correspond à ces filtres.', 'No account matches these filters.')}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="bg-surface-2 text-left text-[12px] text-muted">
              <tr>
                <th className="px-3 py-2">{t('Compte', 'Account')}</th>
                <th className="px-3 py-2">{t('Inscrit', 'Signed up')}</th>
                <th className="px-3 py-2">{t('Étape', 'Stage')}</th>
                <th className="px-3 py-2">{t('Abonnement', 'Subscription')}</th>
                <th className="px-3 py-2 text-right">{t('Commandes', 'Orders')}</th>
                <th className="px-3 py-2 text-right">{t('Livré', 'Delivered')}</th>
                <th className="px-3 py-2">{t('Utilise', 'Uses')}</th>
                <th className="px-3 py-2">{t('Dernière connexion', 'Last login')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.data.map((u) => (
                <tr key={u.id} className="align-top hover:bg-surface-2">
                  <td className="px-3 py-2.5">
                    <Link to={`/admin/users/${u.id}`} className="font-medium hover:underline">
                      {u.name}
                    </Link>
                    <div className="text-[12px] text-muted">{u.email}</div>
                    <div className="text-[12px] text-muted">
                      {[u.country && countryName(u.country), t(`${u.stores} boutique${u.stores > 1 ? 's' : ''}`, `${u.stores} store${u.stores > 1 ? 's' : ''}`), t(`${u.products} produit${u.products > 1 ? 's' : ''}`, `${u.products} product${u.products > 1 ? 's' : ''}`)].filter(Boolean).join(' · ')}
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-1">
                      {u.isPlatformAdmin && <Badge tone="violet">Admin</Badge>}
                      {u.disabled && <Badge tone="red">{t('Suspendu', 'Suspended')}</Badge>}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {fdate(u.createdAt)}
                    <div className="max-w-[160px] truncate text-[12px] text-muted">{u.sourceLabel}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <StageBadge stage={u.stage} />
                    {(u.nudges > 0 || u.emailOptOut) && <div className="mt-0.5 text-[12px] whitespace-nowrap text-muted">{u.emailOptOut ? t('Relances refusées', 'Reminders declined') : t(`${u.nudges} relance${u.nudges > 1 ? 's' : ''}`, `${u.nudges} reminder${u.nudges > 1 ? 's' : ''}`)}</div>}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      <PlanBadge plan={u.plan} />
                      {u.subState !== 'trial' && <Badge tone={SUB_TONE[u.subState]}>{subLabel(u.subState)}</Badge>}
                    </div>
                  </td>
                  <td className="tabular px-3 py-2.5 text-right whitespace-nowrap">
                    {fmt(u.orders)}
                    <div className="text-[12px] text-muted">{t(`${u.orders30} en 30 j`, `${u.orders30} in 30 d`)}</div>
                  </td>
                  <td className="tabular px-3 py-2.5 text-right whitespace-nowrap">
                    {fmt(u.revenue)} F<div className="text-[12px] text-muted">{u.lastOrderAt ? ago(u.lastOrderAt) : '-'}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex max-w-[280px] flex-wrap gap-1">
                      {ROW_BADGES.filter((b) => u.uses.includes(b.key)).map((b) => (
                        <Badge key={b.key} tone={b.tone}>
                          {featureLabel(b.key)}
                        </Badge>
                      ))}
                      {u.uses.includes('cod') && <Badge>{t('Livraison', 'COD')}</Badge>}
                      {u.providers.map((p) => (
                        <Badge key={p}>{featureLabel(`pay_${p}`)}</Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-muted">{ago(u.lastLoginAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button size="sm" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} aria-label={t('Page précédente', 'Previous page')}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-sm text-muted">
            {page} / {pages}
          </span>
          <Button size="sm" disabled={page >= pages} onClick={() => update({ page: String(page + 1) })} aria-label={t('Page suivante', 'Next page')}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
