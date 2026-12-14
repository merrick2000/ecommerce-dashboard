import type { EffectivePlan } from '@zuri/shared'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Badge, Button, ErrorState, Input, ListSkeleton } from '@/components/ui'
import { useDebounced } from '@/hooks/useDebounced'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { ago, fdate, PlanBadge, StageBadge, type Stage } from './shared'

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
  orders: number
  stage: Stage
  nudges: number
  emailOptOut: boolean
  plan: EffectivePlan
}

export default function AdminUsers() {
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const dq = useDebounced(q.trim(), 300)
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['admin', 'users', dq, page],
    queryFn: () => api.get<{ data: AdminUser[]; total: number; pageSize: number }>('/admin/users', { q: dq || undefined, page }),
    placeholderData: keepPreviousData,
  })
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('Comptes', 'Accounts')}</h1>
          <p className="text-sm text-muted">{t(`${data?.total ?? '…'} comptes au total`, `${data?.total ?? '…'} accounts in total`)}</p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <Input aria-label={t('Rechercher', 'Search')} placeholder={t('Email, nom, téléphone', 'Email, name, phone')} className="pl-9" value={q} onChange={(e) => (setQ(e.target.value), setPage(1))} />
        </div>
      </div>
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="bg-surface-2 text-left text-[12px] text-muted">
              <tr>
                <th className="px-3 py-2">{t('Compte', 'Account')}</th>
                <th className="px-3 py-2">{t('Inscrit', 'Signed up')}</th>
                <th className="px-3 py-2">{t('Provenance', 'Source')}</th>
                <th className="px-3 py-2">{t('Étape', 'Stage')}</th>
                <th className="px-3 py-2">{t('Formule', 'Plan')}</th>
                <th className="px-3 py-2 text-right">{t('Boutiques', 'Stores')}</th>
                <th className="px-3 py-2 text-right">{t('Commandes', 'Orders')}</th>
                <th className="px-3 py-2">{t('Dernière connexion', 'Last login')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.data.map((u) => (
                <tr key={u.id} className="hover:bg-surface-2">
                  <td className="px-3 py-2.5">
                    <Link to={`/admin/users/${u.id}`} className="font-medium hover:underline">
                      {u.name}
                    </Link>
                    <div className="text-[12px] text-muted">{u.email}</div>
                    <div className="mt-0.5 flex gap-1">
                      {u.isPlatformAdmin && <Badge tone="violet">Admin</Badge>}
                      {u.disabled && <Badge tone="red">{t('Suspendu', 'Suspended')}</Badge>}
                      {u.features.onlinePayments && <Badge tone="blue">{t('Paiements', 'Payments')}</Badge>}
                      {u.features.urlImport && <Badge tone="blue">{t('Import lien', 'Link import')}</Badge>}
                      {u.features.ticketing && <Badge tone="blue">{t('Billetterie', 'Ticketing')}</Badge>}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{fdate(u.createdAt, true)}</td>
                  <td className="px-3 py-2.5">
                    <div>{u.sourceLabel}</div>
                    {u.signupSource?.from && <div className="max-w-[220px] truncate text-[12px] text-muted">{t('depuis', 'from')} {u.signupSource.from}</div>}
                  </td>
                  <td className="px-3 py-2.5">
                    <StageBadge stage={u.stage} />
                    {(u.nudges > 0 || u.emailOptOut) && <div className="mt-0.5 text-[12px] whitespace-nowrap text-muted">{u.emailOptOut ? t('Relances refusées', 'Reminders declined') : t(`${u.nudges} relance${u.nudges > 1 ? 's' : ''}`, `${u.nudges} reminder${u.nudges > 1 ? 's' : ''}`)}</div>}
                  </td>
                  <td className="px-3 py-2.5">
                    <PlanBadge plan={u.plan} />
                  </td>
                  <td className="tabular px-3 py-2.5 text-right">{u.stores}</td>
                  <td className="tabular px-3 py-2.5 text-right">{u.orders}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-muted">{ago(u.lastLoginAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
