import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, ExternalLink, Search, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useToast } from '@/components/Toast'
import { Button, ErrorState, Input, ListSkeleton, Segmented } from '@/components/ui'
import { useDebounced } from '@/hooks/useDebounced'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { storefrontUrl } from '@/lib/storefront'
import { featureLabel } from './insights'
import { ago, fdate, fmt, StatusBadge } from './shared'

interface AdminStore {
  id: string
  name: string
  slug: string
  status: string
  country: string
  currency: string
  createdAt: string
  owner: string | null
  orders: number
  orders30: number
  delivered: number
  lastOrderAt: string | null
  products: number
  payments: string | null
  kind: 'physical' | 'digital'
  walletEnabled: boolean
  walletCommissionPct: number | null
}

export default function AdminStores() {
  // Feature filters come from the adoption page links (?has=domain_active), kept in the URL.
  const [params, setParams] = useSearchParams()
  const has = params.get('has') ?? ''
  const lacks = params.get('lacks') ?? ''
  const [q, setQ] = useState('')
  const [status, setStatusState] = useState(params.get('status') ?? '')
  const setStatus = (v: string) => {
    setStatusState(v)
    const next = new URLSearchParams(params)
    v ? next.set('status', v) : next.delete('status')
    setParams(next, { replace: true })
  }
  const [page, setPage] = useState(1)
  const dropFeature = (k: 'has' | 'lacks', f: string) => {
    const next = new URLSearchParams(params)
    const rest = (params.get(k) ?? '').split(',').filter((x) => x && x !== f)
    rest.length ? next.set(k, rest.join(',')) : next.delete(k)
    setParams(next, { replace: true })
    setPage(1)
  }
  const dq = useDebounced(q.trim(), 300)
  const qc = useQueryClient()
  const toast = useToast()
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['admin', 'stores', dq, status, has, lacks, page],
    queryFn: () => api.get<{ data: AdminStore[]; total: number; pageSize: number }>('/admin/stores', { q: dq || undefined, status: status || undefined, has: has || undefined, lacks: lacks || undefined, page }),
    placeholderData: keepPreviousData,
  })
  const setStoreStatus = useMutation({ mutationFn: (v: { id: string; status: string }) => api.post(`/admin/stores/${v.id}/status`, { status: v.status }) })
  const act = (id: string, s: string) => setStoreStatus.mutate({ id, status: s }, { onSuccess: () => (toast.success(t('Statut mis à jour', 'Status updated')), void qc.invalidateQueries({ queryKey: ['admin'] })), onError: (e) => toast.error(e) })
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('Boutiques', 'Stores')}</h1>
          <p className="text-sm text-muted">{data?.total ?? '…'} {t('boutiques', 'stores')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented label={t('Statut', 'Status')} value={status} onChange={(v) => (setStatus(v), setPage(1))} options={[{ value: '', label: t('Toutes', 'All') }, { value: 'open', label: t('Ouvertes', 'Open') }, { value: 'active', label: t('En ligne', 'Live') }, { value: 'paused', label: t('En pause', 'Paused') }, { value: 'closed', label: t('Fermées', 'Closed') }]} />
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <Input aria-label={t('Rechercher', 'Search')} placeholder={t('Nom ou lien', 'Name or link')} className="pl-9" value={q} onChange={(e) => (setQ(e.target.value), setPage(1))} />
          </div>
        </div>
      </div>
      {(has || lacks) && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(['has', 'lacks'] as const).flatMap((k) =>
            (params.get(k) ?? '').split(',').filter(Boolean).map((f) => (
              <span key={`${k}-${f}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface py-0.5 pr-1 pl-2.5 text-[12.5px]">
                <span className="text-muted">{k === 'has' ? t('Utilise :', 'Uses:') : t('N’utilise pas :', 'Does not use:')}</span> <span className="font-medium">{featureLabel(f)}</span>
                <button type="button" aria-label={`${t('Retirer le filtre', 'Remove filter')} ${featureLabel(f)}`} onClick={() => dropFeature(k, f)} className="rounded-full p-0.5 text-muted hover:text-fg">
                  <X className="size-3.5" />
                </button>
              </span>
            )),
          )}
        </div>
      )}
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton />
      ) : (
        <>
        {/* Mobile : une carte par boutique, l'essentiel d'un coup d'œil. */}
        <ul className="space-y-2 md:hidden">
          {data.data.map((s) => (
            <li key={s.id} className="rounded-xl border border-line bg-surface p-3.5">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Link to={`/stores/${s.id}`} className="block truncate font-medium hover:underline">
                    {s.name}
                  </Link>
                  <a href={storefrontUrl(s.slug)} target="_blank" rel="noopener" className="flex min-w-0 items-center gap-1 text-[12px] text-muted hover:text-fg">
                    <span className="truncate">/{s.slug}</span> <ExternalLink className="size-3 shrink-0" />
                  </a>
                </div>
                <StatusBadge status={s.status} />
              </div>
              <p className="mt-1 truncate text-[13px] text-muted">{s.owner ?? '-'}</p>
              <dl className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-surface-2 px-1 py-1.5">
                  <dt className="text-[11px] text-muted">{t('Produits', 'Products')}</dt>
                  <dd className="tabular text-sm font-semibold">{s.products}</dd>
                </div>
                <div className="rounded-lg bg-surface-2 px-1 py-1.5">
                  <dt className="text-[11px] text-muted">{t('Commandes', 'Orders')}</dt>
                  <dd className="tabular text-sm font-semibold">{s.orders}</dd>
                </div>
                <div className="rounded-lg bg-surface-2 px-1 py-1.5">
                  <dt className="text-[11px] text-muted">{t('Livré', 'Delivered')}</dt>
                  <dd className="tabular truncate text-sm font-semibold">{fmt(s.delivered)} {s.currency === 'XOF' || s.currency === 'XAF' ? 'F' : s.currency}</dd>
                </div>
              </dl>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <span>{s.country} · {t('créée le', 'created')} {fdate(s.createdAt)}</span>
                <span>· {t('dernière commande', 'last order')} {ago(s.lastOrderAt)}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
                <div className="min-w-0 text-[12px] text-muted">{s.kind === 'digital' ? <WalletCell store={s} /> : s.payments ?? t('COD seul', 'COD only')}</div>
                {s.status === 'active' ? (
                  <Button size="sm" onClick={() => act(s.id, 'paused')}>
                    {t('Pause', 'Pause')}
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => act(s.id, 'active')}>
                    {t('Rouvrir', 'Reopen')}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto rounded-xl border border-line bg-surface md:block">
          <table className="w-full text-sm">
            <thead className="bg-surface-2 text-left text-[12px] text-muted">
              <tr>
                <th className="px-3 py-2">{t('Boutique', 'Store')}</th>
                <th className="px-3 py-2">{t('Propriétaire', 'Owner')}</th>
                <th className="px-3 py-2">{t('Statut', 'Status')}</th>
                <th className="px-3 py-2 text-right">{t('Produits', 'Products')}</th>
                <th className="px-3 py-2 text-right">{t('Commandes (30 j)', 'Orders (30 d)')}</th>
                <th className="px-3 py-2 text-right">{t('Livré', 'Delivered')}</th>
                <th className="px-3 py-2">{t('Dernière commande', 'Last order')}</th>
                <th className="px-3 py-2">{t('Paiements', 'Payments')}</th>
                <th className="px-3 py-2">{t('Portefeuille', 'Wallet')}</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.data.map((s) => (
                <tr key={s.id} className="hover:bg-surface-2">
                  <td className="px-3 py-2.5">
                    <Link to={`/stores/${s.id}`} className="font-medium hover:underline">
                      {s.name}
                    </Link>
                    <a href={storefrontUrl(s.slug)} target="_blank" rel="noopener" className="flex items-center gap-1 text-[12px] text-muted hover:text-fg">
                      /{s.slug} <ExternalLink className="size-3" />
                    </a>
                    <div className="text-[11px] text-muted">
                      {s.country} · {t('créée le', 'created')} {fdate(s.createdAt)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[13px]">{s.owner ?? '-'}</td>
                  <td className="px-3 py-2.5">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="tabular px-3 py-2.5 text-right">{s.products}</td>
                  <td className="tabular px-3 py-2.5 text-right">
                    {s.orders} <span className="text-muted">({s.orders30})</span>
                  </td>
                  <td className="tabular px-3 py-2.5 text-right whitespace-nowrap">{fmt(s.delivered)} {s.currency === 'XOF' || s.currency === 'XAF' ? 'F' : s.currency}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-muted">{ago(s.lastOrderAt)}</td>
                  <td className="px-3 py-2.5 text-[12px] text-muted">{s.walletEnabled ? t('Portefeuille Zuri', 'Zuri wallet') : (s.payments ?? t('COD seul', 'COD only'))}</td>
                  <td className="px-3 py-2.5">{s.kind === 'digital' ? <WalletCell store={s} /> : <span className="text-[12px] text-muted">{t('Physique', 'Physical')}</span>}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {s.status === 'active' ? (
                      <Button size="sm" onClick={() => act(s.id, 'paused')}>
                        {t('Pause', 'Pause')}
                      </Button>
                    ) : (
                      <Button size="sm" onClick={() => act(s.id, 'active')}>
                        {t('Rouvrir', 'Reopen')}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2">
          <Button size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-sm text-muted">
            {page} / {pages}
          </span>
          <Button size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

/** Portefeuille d'une boutique digitale : ouverture et commission propre (vide = celle de sa formule). */
function WalletCell({ store }: { store: AdminStore }) {
  const qc = useQueryClient()
  const toast = useToast()
  const [pct, setPct] = useState(store.walletCommissionPct == null ? '' : String(store.walletCommissionPct))
  const save = useMutation({
    mutationFn: (body: { enabled?: boolean; commissionPct?: number | null }) => api.patch(`/admin/stores/${store.id}/wallet`, body),
    onSuccess: () => (toast.success(t('Portefeuille mis à jour', 'Wallet updated')), void qc.invalidateQueries({ queryKey: ['admin', 'stores'] })),
    onError: (e) => toast.error(e),
  })
  return (
    <div className="flex items-center gap-2 whitespace-nowrap">
      <Button size="sm" variant={store.walletEnabled ? 'secondary' : 'primary'} loading={save.isPending} onClick={() => (store.walletEnabled ? window.confirm(t(`Couper le portefeuille de ${store.name} ? Ses prochains paiements en ligne ne passeront plus par Zuri.`, `Turn off the wallet for ${store.name}? Its next online payments will no longer go through Zuri.`)) : true) && save.mutate({ enabled: !store.walletEnabled })}>
        {store.walletEnabled ? t('Couper', 'Turn off') : t('Ouvrir', 'Turn on')}
      </Button>
      {store.walletEnabled && (
        <label className="flex items-center gap-1 text-[12px] text-muted" title={t('Commission propre à cette boutique. Vide : celle de sa formule.', 'Commission specific to this store. Empty: the one from its plan.')}>
          <input
            value={pct}
            onChange={(e) => setPct(e.target.value.replace(/[^\d.]/g, ''))}
            onBlur={() => {
              const v = pct === '' ? null : Number(pct)
              if (v !== store.walletCommissionPct && (v === null || (v >= 0 && v <= 50))) save.mutate({ commissionPct: v })
            }}
            placeholder={t('formule', 'plan')}
            className="w-16 rounded-md border border-line bg-surface px-1.5 py-1 text-right text-fg"
            aria-label={t(`Commission de ${store.name} (%)`, `Commission for ${store.name} (%)`)}
          />
          %
        </label>
      )}
    </div>
  )
}
