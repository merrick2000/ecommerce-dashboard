import { FULFILLMENT_STATUSES, FULFILLMENT_TRANSITIONS, PAYMENT_STATUSES, type FulfillmentStatus } from '@zuri/shared'
import { FxHint } from '@/components/FxHint'
import { Archive, ArchiveRestore, ChevronLeft, ChevronRight, ClipboardCopy, Download, Filter, Plus, Search, ShoppingBag, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ConfirmDialog, Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { SheetsPromo } from '@/components/SheetsPromo'
import { Badge, Button, ButtonLink, buttonClass, Checkbox, cx, EmptyState, ErrorState, Input, ListSkeleton, PageHeader, Segmented, Select } from '@/components/ui'
import { useCan, useCurrentStore } from '@/hooks/auth'
import { ordersCsvUrl, useArchiveOrders, useBulkOrderStatus, useOrders } from '@/hooks/resources'
import { useDebounced } from '@/hooks/useDebounced'
import type { Query } from '@/lib/api'
import { money, prettyPhone, relative } from '@/lib/format'
import { t } from '@/lib/i18n'
import { FULFILLMENT_LABEL, PAYMENT_STATUS_LABEL, TRANSITION_ACTION } from '@/lib/labels'
import type { OrderListItem } from '@/lib/types'
import { BackorderBadge, ContactButtons, PaymentBadge, ShipDialog, StatusActions, StatusBadge, whatsappUrl } from './shared'
import { AssigneeBadge, CustomerFlags, itemsText } from './views/common'
import { OrdersCompact } from './views/OrdersCompact'
import { OrdersTable } from './views/OrdersTable'
import { DEFAULT_PREFS, useMediaQuery, usePref, type OrdersPrefs } from './views/prefs'
import { ViewToolbar } from './views/ViewToolbar'
import DigitalOrders from './DigitalOrders'
import { AgencyCopyButton, useAgencyCopy } from './agency-copy'

const TABS: FulfillmentStatus[] = ['new', 'unreachable', 'confirmed', 'shipped', 'delivered', 'returned', 'cancelled']

function OrderCard({ order, selected, onSelect, storeName, canUpdate }: { order: OrderListItem; selected: boolean; onSelect: (v: boolean) => void; storeName?: string; canUpdate: boolean }) {
  const navigate = useNavigate()
  const open = () => navigate(String(order.id))
  const cod = order.paymentMethod === 'cod'
  const { me } = useCurrentStore()
  const canAssign = useCan('orders.assign')
  // Prise par un autre membre : seuls lui et les gestionnaires peuvent changer le statut.
  const takenByOther = order.assignedTo != null && order.assignedTo !== me?.id && !canAssign
  return (
    <li
      className={cx('rounded-xl border bg-surface p-4 transition-colors', selected ? 'border-accent ring-1 ring-accent' : 'border-line')}
      onClick={open}
      onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && open()}
      tabIndex={0}
      role="link"
      aria-label={`${t('Commande', 'Order')} ${order.orderNumber}`}
    >
      <div className="flex items-start gap-3">
        {canUpdate && <Checkbox checked={selected} onChange={onSelect} label={`${t('Sélectionner', 'Select')} ${order.orderNumber}`} className="mt-0.5" />}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold">{order.customerName ?? t('Client', 'Customer')}</p>
              <p className="tabular text-[13px] text-muted">{prettyPhone(order.customerPhone)}</p>
            </div>
            <div className="text-right">
              <p className="tabular font-semibold">{money(order.total, order.currency)}<FxHint order={order} /></p>
              <p className="text-[12px] text-subtle">{relative(order.createdAt)}</p>
            </div>
          </div>
          <p className="mt-2 line-clamp-2 text-sm">{itemsText(order)}</p>
          {(order.city || order.address) && <p className="mt-0.5 truncate text-[13px] text-muted">{[order.city, order.address].filter(Boolean).join(' · ')}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <StatusBadge status={order.fulfillmentStatus} />
            <BackorderBadge order={order} />
            {cod ? <Badge>COD</Badge> : <PaymentBadge status={order.paymentStatus} />}
            {order.kind === 'digital' && <Badge tone="violet">Digital</Badge>}
            {order.callAttempts > 0 && <Badge tone="orange">{order.callAttempts} {order.callAttempts > 1 ? t('appels', 'calls') : t('appel', 'call')}</Badge>}
            <CustomerFlags order={order} />
            <AssigneeBadge order={order} canUpdate={canUpdate} />
            <span className="ml-auto text-[12px] text-subtle">{order.orderNumber}</span>
          </div>
        </div>
      </div>
      {order.kind !== 'digital' && (
        <div className="mt-3 space-y-2 border-t border-line pt-3">
          {cod && ['new', 'unreachable', 'confirmed'].includes(order.fulfillmentStatus) && (
            <ContactButtons orderId={order.id} phone={order.customerPhone} waUrl={whatsappUrl(order, order.items, storeName)} size="sm" className="[&>a]:flex-1" />
          )}
          {cod && ['confirmed', 'shipped'].includes(order.fulfillmentStatus) && <AgencyCopyButton orders={[order]} className="w-full" />}
          {canUpdate && !takenByOther && <StatusActions order={order} size="sm" className="[&>button]:flex-1" />}
          {canUpdate && takenByOther && <p className="w-full text-[13px] text-muted">{t(`Prise par ${order.assigneeName ?? 'un autre membre'}`, `Taken by ${order.assigneeName ?? 'another member'}`)}</p>}
        </div>
      )}
    </li>
  )
}

function FiltersDialog({ open, onClose, params, apply }: { open: boolean; onClose: () => void; params: URLSearchParams; apply: (v: Record<string, string>) => void }) {
  const [v, setV] = useState({ type: '', payment: '', from: '', to: '' })
  useEffect(() => {
    if (open) setV({ type: params.get('type') ?? '', payment: params.get('payment') ?? '', from: params.get('from') ?? '', to: params.get('to') ?? '' })
  }, [open, params])
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('Filtres', 'Filters')}
      footer={
        <>
          <Button onClick={() => apply({ type: '', payment: '', from: '', to: '' })}>{t('Réinitialiser', 'Reset')}</Button>
          <Button variant="primary" onClick={() => apply(v)}>
            {t('Appliquer', 'Apply')}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Select
          label={t('Type de produit', 'Product type')}
          value={v.type}
          onChange={(e) => setV({ ...v, type: e.target.value })}
          options={[
            { value: '', label: t('Tous', 'All') },
            { value: 'physical', label: t('Physique', 'Physical') },
            { value: 'digital', label: t('Digital', 'Digital') },
          ]}
        />
        <Select label={t('Statut du paiement', 'Payment status')} value={v.payment} onChange={(e) => setV({ ...v, payment: e.target.value })} options={[{ value: '', label: t('Tous', 'All') }, ...PAYMENT_STATUSES.map((s) => ({ value: s, label: PAYMENT_STATUS_LABEL[s] }))]} />
        <div className="grid grid-cols-2 gap-3">
          <Input label={t('Du', 'From')} type="date" value={v.from} onChange={(e) => setV({ ...v, from: e.target.value })} />
          <Input label={t('Au', 'To')} type="date" value={v.to} onChange={(e) => setV({ ...v, to: e.target.value })} />
        </div>
      </div>
    </Dialog>
  )
}

function BulkBar({ ids, orders, onDone, archivedView }: { ids: string[]; orders: OrderListItem[]; onDone: () => void; archivedView: boolean }) {
  const bulk = useBulkOrderStatus()
  const archive = useArchiveOrders()
  const toast = useToast()
  const [ship, setShip] = useState(false)
  const [confirm, setConfirm] = useState<FulfillmentStatus | null>(null)
  const copyAgency = useAgencyCopy()
  // Actions communes à toute la sélection.
  const common = useMemo(() => {
    const sel = orders.filter((o) => ids.includes(o.id))
    if (!sel.length) return []
    return FULFILLMENT_TRANSITIONS[sel[0]!.fulfillmentStatus].filter((tr) => sel.every((o) => FULFILLMENT_TRANSITIONS[o.fulfillmentStatus].includes(tr)))
  }, [ids, orders])

  const run = (to: FulfillmentStatus, extra: { courier?: string; note?: string } = {}) =>
    bulk.mutate(
      { ids, fulfillmentStatus: to, ...extra },
      {
        onSuccess: ({ results }) => {
          const ko = results.filter((r) => !r.ok)
          if (ko.length)
            toast.error(t(`${results.length - ko.length} mise(s) à jour, ${ko.length} échec(s) : ${ko[0]?.error ?? ''}`, `${results.length - ko.length} updated, ${ko.length} failed: ${ko[0]?.error ?? ''}`))
          else toast.success(t(`${results.length} commande(s) : ${FULFILLMENT_LABEL[to].toLowerCase()}`, `${results.length} ${results.length > 1 ? 'orders' : 'order'}: ${FULFILLMENT_LABEL[to].toLowerCase()}`))
          onDone()
        },
        onError: (e) => toast.error(e),
        onSettled: () => {
          setShip(false)
          setConfirm(null)
        },
      },
    )

  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 px-3 lg:bottom-6 lg:left-64 lg:px-8">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2 rounded-xl border border-line-strong bg-surface p-2.5 shadow-xl">
        <span className="px-1.5 text-sm font-medium">{t(`${ids.length} sélectionnée(s)`, `${ids.length} selected`)}</span>
        <div className="flex flex-1 flex-wrap justify-end gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => void copyAgency(orders.filter((o) => ids.includes(o.id) && o.kind !== 'digital'))}>
            <ClipboardCopy className="size-4" /> {t('Copier pour l’agence', 'Copy for the agency')}
          </Button>
          {common.length === 0 && <span className="text-[13px] text-muted">{t('Aucune action commune', 'No shared action')}</span>}
          {common.map((to) => (
            <Button
              key={to}
              size="sm"
              variant={to === 'confirmed' || to === 'delivered' ? 'success' : to === 'shipped' ? 'primary' : 'secondary'}
              disabled={bulk.isPending}
              onClick={() => (to === 'shipped' ? setShip(true) : to === 'cancelled' || to === 'returned' ? setConfirm(to) : run(to))}
            >
              {TRANSITION_ACTION[to]}
            </Button>
          ))}
          <Button
            size="sm"
            variant="secondary"
            loading={archive.isPending}
            onClick={() =>
              archive.mutate(
                { ids, archived: !archivedView },
                {
                  onSuccess: (r) => (
                    toast.success(
                      archivedView
                        ? t(`${r.updated} commande(s) désarchivée(s)`, `${r.updated} ${r.updated > 1 ? 'orders' : 'order'} unarchived`)
                        : t(`${r.updated} commande(s) archivée(s)`, `${r.updated} ${r.updated > 1 ? 'orders' : 'order'} archived`),
                    ),
                    onDone()
                  ),
                  onError: (e) => toast.error(e),
                },
              )
            }
          >
            {archivedView ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />} {archivedView ? t('Désarchiver', 'Unarchive') : t('Archiver', 'Archive')}
          </Button>
          <Button size="sm" variant="ghost" onClick={onDone} aria-label={t('Tout désélectionner', 'Clear selection')}>
            <X className="size-4" />
          </Button>
        </div>
      </div>
      <ShipDialog open={ship} count={ids.length} onClose={() => setShip(false)} onSubmit={(v) => run('shipped', v)} loading={bulk.isPending} />
      <ConfirmDialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm && run(confirm)}
        title={t(`${confirm ? TRANSITION_ACTION[confirm] : ''} ${ids.length} commande(s) ?`, `${confirm ? TRANSITION_ACTION[confirm] : ''} ${ids.length} ${ids.length > 1 ? 'orders' : 'order'}?`)}
        message={t('Le stock des articles sera remis en vente.', 'The items will be put back on sale.')}
        danger
        confirmLabel={t('Confirmer', 'Confirm')}
        loading={bulk.isPending}
      />
    </div>
  )
}

/** Boutique digitale : vue dédiée (paiements, accès, paniers abandonnés) ; sinon la vue complète (appels, livraison). */
export default function OrdersList() {
  const { store } = useCurrentStore()
  return store?.kind === 'digital' ? <DigitalOrders /> : <PhysicalOrders />
}

function PhysicalOrders() {
  const { storeId, store, me } = useCurrentStore()
  // Vue choisie, mémorisée par utilisateur et par boutique ; le tableau n'existe qu'à partir des écrans larges.
  const [prefs, setPrefs] = usePref<OrdersPrefs>(`zuri:orders-view:${me?.id ?? 'anon'}:${storeId}`, DEFAULT_PREFS)
  const wide = useMediaQuery('(min-width: 1024px)')
  const view = prefs.view === 'table' && !wide ? 'compact' : prefs.view
  const canUpdate = useCan('orders.update')
  const canCreate = useCan('orders.create')
  const canExport = useCan('orders.export')
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const q = useDebounced(search.trim(), 350)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selected, setSelected] = useState<string[]>([])

  const status = (params.get('status') ?? '') as FulfillmentStatus | ''
  const page = Number(params.get('page') ?? 1) || 1
  const to = params.get('to')
  const query: Query = {
    q: q || undefined,
    fulfillmentStatus: status || undefined,
    type: params.get('type') || undefined,
    paymentStatus: params.get('payment') || undefined,
    from: params.get('from') || undefined,
    // Inclure toute la journée de fin.
    to: to ? `${to}T23:59:59` : undefined,
    assigned: params.get('assigned') || undefined,
    archived: params.get('archived') === '1' ? 'only' : undefined,
    page,
  }
  const archivedView = params.get('archived') === '1'
  const assigned = params.get('assigned') ?? ''
  const { data, error, isPending, refetch, isFetching } = useOrders(query)

  const update = (patch: Record<string, string>, resetPage = true) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    if (resetPage) next.delete('page')
    setParams(next, { replace: true })
    setSelected([])
  }

  useEffect(() => {
    if ((params.get('q') ?? '') !== q) update({ q })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const counts = data?.statusCounts ?? {}
  const totalAll = FULFILLMENT_STATUSES.reduce((s, k) => s + (counts[k] ?? 0), 0)
  const activeFilters = ['type', 'payment', 'from', 'to'].filter((k) => params.get(k))
  const rows = data?.data ?? []
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1
  const toggle = (id: string, v: boolean) => setSelected((s) => (v ? [...s, id] : s.filter((x) => x !== id)))

  return (
    <>
      <PageHeader
        title={t('Commandes', 'Orders')}
        actions={
          <>
            {canExport && (
              <a href={ordersCsvUrl(storeId, query)} className={buttonClass('secondary', 'md')} download>
                <Download className="size-4" /> <span className="hidden sm:inline">{t('Exporter CSV', 'Export CSV')}</span>
                <span className="sm:hidden">CSV</span>
              </a>
            )}
            {canCreate && (
              <ButtonLink to="new" variant="primary">
                <Plus className="size-4" /> {t('Saisir', 'Add')}
              </ButtonLink>
            )}
          </>
        }
      />
      <SheetsPromo />

      {/* Attribution : toutes, les miennes, les libres */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Segmented
          label={t('Attribution', 'Assignment')}
          value={assigned}
          onChange={(v) => update({ assigned: v })}
          options={[
            { value: '', label: t('Toutes', 'All') },
            { value: 'me', label: t('Mes commandes', 'My orders') },
            { value: 'none', label: t('Libres', 'Unassigned') },
          ]}
        />
        <ViewToolbar prefs={prefs} setPrefs={setPrefs} tableAvailable={wide} />
      </div>

      {/* Onglets par statut */}
      <div className="scrollbar-none -mx-4 mb-3 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label={t('Statut', 'Status')}>
        <div className="flex w-max gap-1.5">
          {[{ key: '' as const, label: t('Toutes', 'All'), n: totalAll }, ...TABS.map((k) => ({ key: k, label: FULFILLMENT_LABEL[k], n: counts[k] ?? 0 }))].map((tab) => (
            <button
              key={tab.key || 'all'}
              role="tab"
              aria-selected={status === tab.key}
              onClick={() => update({ status: tab.key })}
              className={cx(
                'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors',
                status === tab.key ? 'border-fg bg-fg text-bg' : 'border-line-strong bg-surface text-muted hover:text-fg',
              )}
            >
              {tab.label}
              <span className={cx('tabular rounded-full px-1.5 text-[11px]', status === tab.key ? 'bg-bg/20' : 'bg-surface-2')}>{tab.n}</span>
            </button>
          ))}
          <button
            role="tab"
            aria-selected={archivedView}
            onClick={() => update({ archived: archivedView ? '' : '1' })}
            className={cx(
              'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors',
              archivedView ? 'border-fg bg-fg text-bg' : 'border-dashed border-line-strong bg-surface text-muted hover:text-fg',
            )}
          >
            <Archive className="size-3.5" /> {t('Archivées', 'Archived')}
          </button>
        </div>
      </div>

      <div className="mb-3 flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 z-[1] size-4 -translate-y-1/2 text-subtle" />
          <Input
            type="search"
            placeholder={t('Nom, téléphone, n° de commande, ville…', 'Name, phone, order number, city…')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            aria-label={t('Rechercher une commande', 'Search orders')}
          />
        </div>
        <Button onClick={() => setFiltersOpen(true)} aria-label={t('Filtres', 'Filters')}>
          <Filter className="size-4" />
          <span className="hidden sm:inline">{t('Filtres', 'Filters')}</span>
          {activeFilters.length > 0 && <span className="tabular rounded-full bg-accent px-1.5 text-[11px] text-accent-fg">{activeFilters.length}</span>}
        </Button>
      </div>

      {activeFilters.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {activeFilters.map((k) => {
            const v = params.get(k)!
            const label =
              k === 'type'
                ? v === 'digital'
                  ? t('Digital', 'Digital')
                  : t('Physique', 'Physical')
                : k === 'payment'
                  ? `${t('Paiement :', 'Payment:')} ${PAYMENT_STATUS_LABEL[v as keyof typeof PAYMENT_STATUS_LABEL] ?? v}`
                  : k === 'from'
                    ? t(`Depuis le ${v}`, `From ${v}`)
                    : t(`Jusqu’au ${v}`, `Until ${v}`)
            return (
              <button key={k} onClick={() => update({ [k]: '' })} className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-1 pr-2 pl-3 text-[13px] hover:bg-line">
                {label} <X className="size-3.5" />
              </button>
            )
          })}
        </div>
      )}

      {rows.length > 0 && view !== 'table' && (
        <div className="mb-2 flex items-center gap-2 px-1 text-[13px] text-muted">
          {canUpdate && <Checkbox checked={selected.length === rows.length} onChange={(v) => setSelected(v ? rows.map((r) => r.id) : [])} label={t('Tout sélectionner', 'Select all')} />}
          <span>
            {data?.total} {(data?.total ?? 0) > 1 ? t('commandes', 'orders') : t('commande', 'order')}
          </span>
          {isFetching && <span className="text-subtle">· {t('mise à jour…', 'updating…')}</span>}
        </div>
      )}

      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton rows={6} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="size-5" />}
          title={q || activeFilters.length || status || assigned ? t('Aucune commande ne correspond', 'No matching orders') : t('Aucune commande pour le moment', 'No orders yet')}
          description={
            assigned === 'me' && !q && !activeFilters.length && !status
              ? t('Aucune commande ne vous est attribuée. Prenez une commande libre avec « Je prends ».', 'No orders are assigned to you. Pick an unassigned order with "Take it".')
              : q || activeFilters.length || status || assigned
                ? t('Essayez un autre onglet ou retirez des filtres.', 'Try another tab or remove some filters.')
                : t(
                    'Les commandes de vos pages de vente arrivent ici. Vous pouvez aussi saisir une commande reçue par téléphone ou WhatsApp.',
                    'Orders from your sales pages show up here. You can also add an order you received by phone or WhatsApp.',
                  )
          }
          action={
            q || activeFilters.length || status || assigned ? (
              <Button
                onClick={() => {
                  setSearch('')
                  setParams(new URLSearchParams(), { replace: true })
                }}
              >
                {t('Tout afficher', 'Show all')}
              </Button>
            ) : canCreate ? (
              <ButtonLink to="new" variant="primary">
                <Plus className="size-4" /> {t('Saisir une commande', 'Add an order')}
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <>
          {view === 'table' && (
            <p className="mb-2 px-1 text-[13px] text-muted">
              {data?.total} {(data?.total ?? 0) > 1 ? t('commandes', 'orders') : t('commande', 'order')}
              {isFetching && <span className="text-subtle"> · {t('mise à jour…', 'updating…')}</span>}
            </p>
          )}
          {view === 'cards' && (
            <ul className="grid gap-2.5 xl:grid-cols-2">
              {rows.map((o) => (
                <OrderCard key={o.id} order={o} selected={selected.includes(o.id)} onSelect={(v) => toggle(o.id, v)} storeName={store?.name} canUpdate={canUpdate} />
              ))}
            </ul>
          )}
          {view === 'compact' && <OrdersCompact rows={rows} selected={selected} onSelect={toggle} canUpdate={canUpdate} />}
          {view === 'table' && (
            <OrdersTable rows={rows} selected={selected} onSelect={toggle} onSelectAll={(v) => setSelected(v ? rows.map((r) => r.id) : [])} canUpdate={canUpdate} hidden={prefs.hidden} density={prefs.density} />
          )}
        </>
      )}

      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-center gap-3" aria-label={t('Pagination', 'Pagination')}>
          <Button size="sm" disabled={page <= 1} onClick={() => update({ page: String(page - 1) }, false)} aria-label={t('Page précédente', 'Previous page')}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="tabular text-sm text-muted">
            {t('Page', 'Page')} {page} / {pages}
          </span>
          <Button size="sm" disabled={page >= pages} onClick={() => update({ page: String(page + 1) }, false)} aria-label={t('Page suivante', 'Next page')}>
            <ChevronRight className="size-4" />
          </Button>
        </nav>
      )}

      <FiltersDialog
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        params={params}
        apply={(v) => {
          update(v)
          setFiltersOpen(false)
        }}
      />
      {canUpdate && selected.length > 0 && <BulkBar ids={selected} orders={rows} archivedView={archivedView} onDone={() => setSelected([])} />}
    </>
  )
}
