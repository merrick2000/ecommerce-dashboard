/**
 * Commandes d'une boutique digitale : pas d'appel, pas de livraison, pas de statut d'expédition.
 * Ce qui compte : le paiement (payées, en attente, refusées, remboursées), les paniers abandonnés,
 * et les actions utiles (renvoyer l'accès, copier le lien, relancer un paiement, relancer un panier).
 */
import { ct, customerLang } from '@/lib/customer-lang'
import { FxHint } from '@/components/FxHint'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Archive, ArchiveRestore, BellOff, CheckCheck, ChevronLeft, ChevronRight, Copy, Download, LayoutGrid, List, Mail, MessageCircle, RotateCcw, Search, ShoppingBag, Table2, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, buttonClass, Checkbox, cx, EmptyState, ErrorState, Input, ListSkeleton, PageHeader, Segmented } from '@/components/ui'
import { DEFAULT_PREFS, useMediaQuery, usePref, type OrdersPrefs } from './views/prefs'
import { useCan, useCurrentStore, useStoreId } from '@/hooks/auth'
import { ordersCsvUrl, useArchiveOrders, useBulkOrderStatus, useOrders } from '@/hooks/resources'
import { useDebounced } from '@/hooks/useDebounced'
import { api, errorMessage } from '@/lib/api'
import { money, prettyPhone, relative } from '@/lib/format'
import { lmap, t } from '@/lib/i18n'
import type { OrderListItem } from '@/lib/types'

type Tab = '' | 'paid' | 'pending' | 'failed' | 'carts' | 'refunded'
const TAB_LABEL = lmap<Tab>({
  '': ['Toutes', 'All'],
  paid: ['Payées', 'Paid'],
  pending: ['En attente', 'Pending'],
  failed: ['Paiement refusé', 'Payment declined'],
  carts: ['Paniers abandonnés', 'Abandoned carts'],
  refunded: ['Remboursées', 'Refunded'],
})
const TABS: { key: Tab; readonly label: string }[] = (['', 'paid', 'pending', 'failed', 'carts', 'refunded'] as const).map((key) => ({
  key,
  get label() {
    return TAB_LABEL[key]
  },
}))

/** Raisons de refus Payment Orchestrator, en clair. */
const FAILURE = lmap<string>({
  customer_declined: ['Refusé par le client', 'Declined by the customer'],
  customer_timeout: ['Pas validé à temps', 'Not confirmed in time'],
  customer_unreachable: ['Téléphone injoignable', 'Phone unreachable'],
  insufficient_balance: ['Solde insuffisant', 'Insufficient balance'],
  payer_limit_reached: ['Plafond atteint', 'Limit reached'],
  invalid_phone: ['Numéro invalide', 'Invalid number'],
  not_on_operator: ['Mauvais opérateur', 'Wrong operator'],
  wallet_locked: ['Portefeuille bloqué', 'Wallet locked'],
  mno_unavailable: ['Opérateur indisponible', 'Operator unavailable'],
  cancelled: ['Annulé', 'Cancelled'],
})
const failureLabel = (f: string | null | undefined) => (f ? (FAILURE[f.split(' : ')[0]!] ?? t('Paiement refusé', 'Payment declined')) : t('Paiement refusé', 'Payment declined'))

interface Lead {
  id: number
  name: string | null
  email: string | null
  phone: string | null
  country?: string | null
  productName: string | null
  price: number | null
  productUrl: string | null
  reminderCount: number
  lastRemindedAt: string | null
  createdAt: string
}

type Layout = 'card' | 'compact' | 'table'

const wa = (phone: string | null | undefined, text: string) => (phone ? `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : null)

function stateOf(o: OrderListItem & { paymentFailed?: boolean }) {
  if (o.paymentStatus === 'paid') return { label: t('Payée', 'Paid'), tone: 'green' as const }
  if (o.paymentStatus === 'refunded') return { label: t('Remboursée', 'Refunded'), tone: 'neutral' as const }
  if (o.paymentFailed || o.paymentStatus === 'failed') return { label: failureLabel(o.poFailure), tone: 'red' as const }
  return { label: t('En attente de paiement', 'Awaiting payment'), tone: 'amber' as const }
}

type Row = OrderListItem & { paymentFailed?: boolean; downloads?: number }

function OrderRow({ order, storeName, layout, selected = false, onSelect }: { order: Row; storeName: string; layout: Layout; selected?: boolean; onSelect?: (v: boolean) => void }) {
  const navigate = useNavigate()
  const storeId = useStoreId()
  const toast = useToast()
  const qc = useQueryClient()
  const canUpdate = useCan('orders.update')
  const [resend, setResend] = useState(false)
  const [email, setEmail] = useState(order.customerEmail ?? '')
  const st = stateOf(order)
  const paid = order.paymentStatus === 'paid'
  const items = order.items.map((i) => i.name).join(', ')

  const resendAccess = useMutation({
    mutationFn: () => api.post<{ email: string }>(`/stores/${storeId}/orders/${order.id}/resend-access`, { email: email.trim() || undefined }),
    onSuccess: (r) => {
      toast.success(t(`Accès renvoyé à ${r.email}`, `Access resent to ${r.email}`))
      setResend(false)
      void qc.invalidateQueries({ queryKey: ['store', storeId, 'orders'] })
    },
    onError: (e) => toast.error(errorMessage(e)),
  })
  const payLink = async (sendEmail: boolean) => {
    try {
      const r = await api.post<{ url: string; emailed: boolean }>(`/stores/${storeId}/orders/${order.id}/send-payment-link`, { email: sendEmail })
      if (sendEmail) toast.success(r.emailed ? t('Lien de paiement envoyé par email', 'Payment link sent by email') : t('Pas d’email pour ce client', 'No email for this customer'))
      return r.url
    } catch (e) {
      toast.error(errorMessage(e))
      return null
    }
  }
  const copyAccess = async () => {
    const r = await api.get<{ customerUrl: string }>(`/stores/${storeId}/orders/${order.id}`)
    // Lien d'accès partagé par le vendeur : la page (fermée 5 min après le premier accès) est rouverte.
    if (paid) await api.post(`/stores/${storeId}/orders/${order.id}/reopen-access`).catch(() => null)
    await navigator.clipboard?.writeText(r.customerUrl)
    toast.success(paid ? t('Lien d’accès copié', 'Access link copied') : t('Lien de paiement copié', 'Payment link copied'))
  }
  const whatsappPay = async () => {
    const url = await payLink(false)
    if (!url) return
    const first = order.customerName?.split(' ')[0] ?? ''
    const link = wa(
      order.customerPhone,
      ct(
        customerLang(order.customerPhone),
        `Bonjour ${first}, votre commande ${order.orderNumber} chez ${storeName} vous attend (${money(order.total, order.currency)}). Vous pouvez finaliser votre paiement ici : ${url}`,
        `Hello ${first}, your order ${order.orderNumber} from ${storeName} is waiting for you (${money(order.total, order.currency)}). You can complete your payment here: ${url}`,
      ),
    )
    if (link) window.open(link, '_blank', 'noopener')
  }

  const unpaid = order.paymentStatus === 'pending' || order.paymentStatus === 'failed'
  /** Actions : boutons complets (cartes) ou icônes avec info-bulle (liste et tableau). */
  const act = (icon: ReactNode, label: string, onClick: () => void, variant: 'secondary' | 'ghost' = 'secondary') =>
    compact ? (
      <button key={label} type="button" title={label} aria-label={label} onClick={(e) => (e.stopPropagation(), onClick())} className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-fg">
        {icon}
      </button>
    ) : (
      <Button key={label} size="sm" variant={variant} onClick={onClick}>
        {icon} {label}
      </Button>
    )
  const compact = layout !== 'card'
  const actions = !canUpdate
    ? []
    : paid
      ? [
          act(<RotateCcw className="size-3.5" />, t('Renvoyer l’accès', 'Resend access'), () => setResend(true)),
          act(<Copy className="size-3.5" />, t('Copier le lien d’accès', 'Copy access link'), () => void copyAccess(), 'ghost'),
        ]
      : unpaid
        ? [
            order.customerEmail ? act(<Mail className="size-3.5" />, t('Relancer par email', 'Remind by email'), () => void payLink(true)) : null,
            order.customerPhone ? act(<MessageCircle className="size-3.5" />, 'WhatsApp', () => void whatsappPay()) : null,
            act(<Copy className="size-3.5" />, t('Copier le lien de paiement', 'Copy payment link'), () => void copyAccess(), 'ghost'),
          ].filter(Boolean)
        : []
  const dl =
    (order.downloads ?? 0) > 0 ? (
      <span className="inline-flex items-center gap-1 text-[12px] text-muted" title={t('Téléchargements', 'Downloads')}>
        <Download className="size-3.5" /> {order.downloads}
      </span>
    ) : paid ? (
      <span className="text-[12px] whitespace-nowrap text-amber-700 dark:text-amber-400">{t('Pas encore téléchargé', 'Not downloaded yet')}</span>
    ) : null
  const dialog = (
    <Dialog
      open={resend}
      onClose={() => setResend(false)}
      title={t('Renvoyer l’accès au produit', 'Resend product access')}
      size="sm"
      footer={
        <>
          <Button onClick={() => setResend(false)}>{t('Annuler', 'Cancel')}</Button>
          <Button variant="primary" loading={resendAccess.isPending} onClick={() => resendAccess.mutate()}>
            {t('Renvoyer', 'Resend')}
          </Button>
        </>
      }
    >
      <p className="mb-3 text-sm text-muted">
        {t(
          'Le client reçoit à nouveau l’email avec le bouton d’accès. Corrige l’adresse s’il s’était trompé.',
          'The customer gets the email with the access button again. Fix the address if they made a mistake.',
        )}
      </p>
      <Input label={t('Email du client', 'Customer email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
    </Dialog>
  )
  const open = () => navigate(String(order.id))
  const check = onSelect ? (
    <span onClick={(e) => e.stopPropagation()} className="flex shrink-0">
      <Checkbox checked={selected} onChange={onSelect} label={`${t('Sélectionner', 'Select')} ${order.orderNumber}`} />
    </span>
  ) : null

  if (layout === 'table') {
    const cell = 'px-3 py-2.5'
    return (
      <tr className={cx('cursor-pointer border-t border-line hover:bg-surface-2/60', selected && 'bg-accent/5')} onClick={open}>
        {onSelect && <td className={cx(cell, 'w-8')}>{check}</td>}
        <td className={cx(cell, 'whitespace-nowrap')}>
          <p>{order.orderNumber}</p>
          <p className="text-[12px] text-muted">{relative(order.createdAt)}</p>
        </td>
        <td className={cell}>
          <p className="font-medium whitespace-nowrap">{order.customerName || t('Client', 'Customer')}</p>
          {order.customerEmail && <p className="max-w-52 truncate text-[12px] text-muted">{order.customerEmail}</p>}
        </td>
        <td className={cx(cell, 'whitespace-nowrap text-muted')}>{order.customerPhone ? prettyPhone(order.customerPhone) : '-'}</td>
        <td className={cx(cell, 'max-w-44 truncate')}>{items}</td>
        <td className={cx(cell, 'tabular text-right font-medium whitespace-nowrap')}>{money(order.total, order.currency)}<FxHint order={order} /></td>
        <td className={cell}>
          <Badge tone={st.tone}>{st.label}</Badge>
        </td>
        <td className={cx(cell, 'tabular')}>
          {(order.downloads ?? 0) > 0 ? order.downloads : paid ? <span className="text-amber-700 dark:text-amber-400" title={t('Pas encore téléchargé', 'Not downloaded yet')}>0</span> : ''}
        </td>
        <td className={cx(cell, 'text-right')} onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-end gap-0.5">{actions}</div>
          {dialog}
        </td>
      </tr>
    )
  }

  if (layout === 'compact')
    return (
      <li className={cx('flex cursor-pointer items-center gap-3 px-3 py-2.5 hover:bg-surface-2/60', selected && 'bg-accent/5')} onClick={open}>
        {check}
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium">{order.customerName || t('Client', 'Customer')}</span>
            <Badge tone={st.tone}>{st.label}</Badge>
            {dl}
          </p>
          <p className="truncate text-[12px] text-muted">
            {order.orderNumber} · {items} · {relative(order.createdAt)}
          </p>
        </div>
        <span className="tabular text-sm font-semibold whitespace-nowrap">{money(order.total, order.currency)}<FxHint order={order} /></span>
        <div className="flex gap-0.5" onClick={(e) => e.stopPropagation()}>
          {actions}
        </div>
        {dialog}
      </li>
    )

  return (
    <li className={cx('rounded-xl border bg-surface p-3 sm:p-4', selected ? 'border-accent ring-1 ring-accent' : 'border-line')}>
      <div className="flex flex-wrap items-start gap-3">
        {check && <span className="mt-0.5">{check}</span>}
        <button type="button" onClick={open} className="min-w-0 flex-1 text-left">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{order.customerName || t('Client', 'Customer')}</span>
            <Badge tone={st.tone}>{st.label}</Badge>
            {dl}
          </p>
          <p className="mt-0.5 truncate text-[13px] text-muted">{[order.customerEmail, order.customerPhone ? prettyPhone(order.customerPhone) : null].filter(Boolean).join(' · ')}</p>
          <p className="mt-1 truncate text-sm">{items}</p>
        </button>
        {/* Mobile : montant et numéro sur une ligne sous le client, pour laisser toute la largeur au nom. */}
        <div className="flex w-full items-baseline justify-between gap-2 sm:block sm:w-auto sm:text-right">
          <p className="tabular font-semibold whitespace-nowrap">{money(order.total, order.currency)}<FxHint order={order} /></p>
          <p className="truncate text-[12px] text-muted">
            {order.orderNumber} · {relative(order.createdAt)}
          </p>
        </div>
      </div>
      {actions.length > 0 && <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">{actions}</div>}
      {dialog}
    </li>
  )
}

function CartsList({ q, view }: { q: string; view: 'cards' | 'compact' | 'table' }) {
  const storeId = useStoreId()
  const toast = useToast()
  const qc = useQueryClient()
  const { store } = useCurrentStore()
  const canUpdate = useCan('orders.update')
  const [page, setPage] = useState(1)
  const [ignoredView, setIgnoredView] = useState(false)
  const key = ['store', storeId, 'leads', q, page, ignoredView] as const
  const list = useQuery({ queryKey: key, queryFn: () => api.get<{ total: number; pageSize: number; counts: { open: number; ignored: number }; data: Lead[] }>(`/stores/${storeId}/leads`, { q: q || undefined, page, ignored: ignoredView ? '1' : undefined }) })
  useEffect(() => setPage(1), [q, ignoredView])
  const refresh = () => void qc.invalidateQueries({ queryKey: ['store', storeId, 'leads'] })
  const remind = useMutation({
    mutationFn: (id: number) => api.post(`/stores/${storeId}/leads/${id}/remind`),
    onSuccess: () => (toast.success(t('Relance envoyée par email', 'Reminder sent by email')), refresh()),
    onError: (e) => toast.error(errorMessage(e)),
  })
  // « Ne plus relancer » : réversible depuis l'onglet Ignorés, donc pas de confirmation.
  const ignore = useMutation({
    mutationFn: ({ id, restore }: { id: number; restore?: boolean }) => api.post(`/stores/${storeId}/leads/${id}/${restore ? 'restore' : 'ignore'}`),
    onSuccess: (_r, v) => (
      toast.success(
        v.restore
          ? t('Panier remis dans la liste à relancer', 'Cart moved back to the reminder list')
          : t('Ce panier ne sera plus relancé. Retrouvez-le dans Ignorés.', 'This cart will no longer get reminders. Find it in Ignored.'),
      ),
      refresh()
    ),
    onError: (e) => toast.error(errorMessage(e)),
  })
  const switcher = (
    <div className="mb-3">
      <Segmented
        label={t('Paniers', 'Carts')}
        value={ignoredView ? 'ignored' : 'open'}
        onChange={(v) => setIgnoredView(v === 'ignored')}
        options={[
          { value: 'open', label: `${t('À relancer', 'To remind')}${list.data ? ` (${list.data.counts.open})` : ''}` },
          { value: 'ignored', label: `${t('Ignorés', 'Ignored')}${list.data ? ` (${list.data.counts.ignored})` : ''}` },
        ]}
      />
    </div>
  )
  if (list.isPending) return <>{switcher}<ListSkeleton rows={4} /></>
  if (list.error) return <>{switcher}<ErrorState error={list.error} onRetry={() => void list.refetch()} /></>
  if (!list.data.data.length)
    return (
      <>
        {switcher}
        {ignoredView ? (
          <EmptyState
            icon={<ShoppingBag className="size-5" />}
            title={t('Aucun panier ignoré', 'No ignored carts')}
            description={t(
              'Les paniers que vous ne voulez plus relancer (client déjà contacté, pas intéressé, fausses coordonnées) apparaissent ici.',
              'Carts you no longer want to remind (customer already contacted, not interested, fake details) show up here.',
            )}
          />
        ) : (
          <EmptyState
            icon={<ShoppingBag className="size-5" />}
            title={t('Aucun panier à relancer', 'No carts to remind')}
            description={t(
              'Les visiteurs qui laissent leur email ou leur numéro sans payer apparaissent ici. Zuri les relance aussi automatiquement par email si c’est activé dans Paramètres.',
              'Visitors who leave their email or phone number without paying show up here. Zuri also reminds them by email automatically if it is turned on in Settings.',
            )}
          />
        )}
      </>
    )
  const pages = Math.max(1, Math.ceil(list.data.total / list.data.pageSize))
  const stopLabel = ignoredView ? t('Remettre à relancer', 'Move back to remind') : t('Ne plus relancer', 'Stop reminding')
  const stop = (l: Lead) => ignore.mutate({ id: l.id, restore: ignoredView })
  const total = list.data.total
  const cartText = (l: Lead) => {
    const first = l.name?.split(' ')[0] ?? ''
    return ct(
      customerLang(l.phone, l.country),
      `Bonjour ${first}, vous étiez sur le point de commander « ${l.productName ?? 'notre produit'} » chez ${store?.name ?? 'nous'}. Il est toujours disponible ici : ${l.productUrl ?? ''}`,
      `Hello ${first}, you were about to order "${l.productName ?? 'our product'}" from ${store?.name ?? 'us'}. It is still available here: ${l.productUrl ?? ''}`,
    )
  }
  return (
    <>
      {switcher}
      <p className="mb-2 px-1 text-[13px] text-muted">
        {total}{' '}
        {ignoredView
          ? total > 1
            ? t('paniers ignorés', 'ignored carts')
            : t('panier ignoré', 'ignored cart')
          : total > 1
            ? t('paniers à relancer', 'carts to remind')
            : t('panier à relancer', 'cart to remind')}
      </p>
      {(() => {
        const iconBtn = (icon: ReactNode, label: string, onClick?: () => void, href?: string) =>
          href ? (
            <a key={label} href={href} target="_blank" rel="noopener" title={label} aria-label={label} className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-fg">
              {icon}
            </a>
          ) : (
            <button key={label} type="button" title={label} aria-label={label} onClick={onClick} className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-fg">
              {icon}
            </button>
          )
        const waFor = (l: Lead) => wa(l.phone, cartText(l))
        const icons = (l: Lead) =>
          canUpdate
            ? [!ignoredView && l.email ? iconBtn(<Mail className="size-3.5" />, t('Relancer par email', 'Remind by email'), () => remind.mutate(l.id)) : null, waFor(l) ? iconBtn(<MessageCircle className="size-3.5" />, 'WhatsApp', undefined, waFor(l)!) : null, iconBtn(ignoredView ? <RotateCcw className="size-3.5" /> : <BellOff className="size-3.5" />, stopLabel, () => stop(l))].filter(Boolean)
            : []
        const price = (l: Lead) => (l.price != null ? money(l.price, store?.currency ?? 'XOF') : '')
        if (view === 'table')
          return (
            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-2 text-[12px] font-medium text-muted uppercase">
                  <tr>
                    {[t('Date', 'Date'), t('Nom', 'Name'), t('Email', 'Email'), t('Téléphone', 'Phone'), t('Produit', 'Product'), t('Prix', 'Price'), t('Relances', 'Reminders'), ''].map((h, i) => (
                      <th key={i} className={cx('px-3 py-2 font-medium whitespace-nowrap', i === 5 && 'text-right')}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.data.data.map((l) => (
                    <tr key={l.id} className="border-t border-line">
                      <td className="px-3 py-2.5 whitespace-nowrap text-muted">{relative(l.createdAt)}</td>
                      <td className="px-3 py-2.5 font-medium">{l.name || t('Visiteur', 'Visitor')}</td>
                      <td className="max-w-48 truncate px-3 py-2.5 text-muted">{l.email ?? '-'}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-muted">{l.phone ? prettyPhone(l.phone) : '-'}</td>
                      <td className="max-w-56 truncate px-3 py-2.5">{l.productName ?? t('Produit supprimé', 'Deleted product')}</td>
                      <td className="tabular px-3 py-2.5 text-right whitespace-nowrap">{price(l)}</td>
                      <td className="tabular px-3 py-2.5 text-muted">{l.reminderCount}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex justify-end gap-0.5">{icons(l)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        if (view === 'compact')
          return (
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {list.data.data.map((l) => (
                <li key={l.id} className="flex items-center gap-3 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {l.name || t('Visiteur', 'Visitor')}
                      {l.reminderCount > 0 && (
                        <span className="ml-2 text-[12px] font-normal text-muted">
                          {l.reminderCount} {l.reminderCount > 1 ? t('relances', 'reminders') : t('relance', 'reminder')}
                        </span>
                      )}
                    </p>
                    <p className="truncate text-[12px] text-muted">{[l.productName, l.email, l.phone ? prettyPhone(l.phone) : null, relative(l.createdAt)].filter(Boolean).join(' · ')}</p>
                  </div>
                  <span className="tabular text-sm font-semibold whitespace-nowrap">{price(l)}</span>
                  <div className="flex gap-0.5">{icons(l)}</div>
                </li>
              ))}
            </ul>
          )
        return (
      <ul className="grid gap-2.5 xl:grid-cols-2">
          {list.data.data.map((l) => {
            const waLink = wa(l.phone, cartText(l))
            return (
              <li key={l.id} className="rounded-xl border border-line bg-surface p-3 sm:p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{l.name || t('Visiteur', 'Visitor')}</span>
                      <Badge tone="amber">{t('Panier abandonné', 'Abandoned cart')}</Badge>
                      {l.reminderCount > 0 && (
                        <span className="text-[12px] text-muted">
                          {l.reminderCount} {l.reminderCount > 1 ? t('relances', 'reminders') : t('relance', 'reminder')}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-muted">{[l.email, l.phone ? prettyPhone(l.phone) : null].filter(Boolean).join(' · ')}</p>
                    <p className="mt-1 truncate text-sm">{l.productName ?? t('Produit supprimé', 'Deleted product')}</p>
                  </div>
                  <div className="text-right">
                    {l.price != null && <p className="tabular font-semibold">{money(l.price, store?.currency ?? 'XOF')}</p>}
                    <p className="text-[12px] text-muted">{relative(l.createdAt)}</p>
                  </div>
                </div>
                {canUpdate && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                    {!ignoredView && l.email && (
                      <Button size="sm" onClick={() => remind.mutate(l.id)} loading={remind.isPending && remind.variables === l.id}>
                        <Mail className="size-3.5" /> {t('Relancer par email', 'Remind by email')}
                      </Button>
                    )}
                    {waLink && (
                      <a href={waLink} target="_blank" rel="noopener" className={buttonClass('secondary', 'sm')}>
                        <MessageCircle className="size-3.5" /> WhatsApp
                      </a>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => stop(l)}>
                      {ignoredView ? <RotateCcw className="size-3.5" /> : <BellOff className="size-3.5" />} {stopLabel}
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        )
      })()}
      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-center gap-3" aria-label={t('Pagination', 'Pagination')}>
          <Button size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label={t('Page précédente', 'Previous page')}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="tabular text-sm text-muted">
            {page} / {pages}
          </span>
          <Button size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label={t('Page suivante', 'Next page')}>
            <ChevronRight className="size-4" />
          </Button>
        </nav>
      )}
    </>
  )
}

/** Actions en lot sur les ventes cochées : chaque action ne touche que les ventes concernées. */
function BulkBar({ rows, onDone, archivedView }: { rows: Row[]; onDone: () => void; archivedView: boolean }) {
  const storeId = useStoreId()
  const toast = useToast()
  const qc = useQueryClient()
  const status = useBulkOrderStatus()
  const archive = useArchiveOrders()
  const canPay = useCan('orders.payment')
  const [busy, setBusy] = useState<string | null>(null)
  const paid = rows.filter((o) => o.paymentStatus === 'paid' && o.customerEmail)
  const unpaid = rows.filter((o) => o.paymentStatus === 'pending' || o.paymentStatus === 'failed')
  const remindable = unpaid.filter((o) => o.customerEmail)
  const cancellable = unpaid.filter((o) => ['new', 'unreachable', 'confirmed'].includes(o.fulfillmentStatus))
  const refresh = () => void qc.invalidateQueries({ queryKey: ['store', storeId, 'orders'] })

  /** Appels un par un (3 à la fois) pour les actions sans route groupée : on compte les réussites. */
  const each = async (key: string, list: Row[], call: (o: Row) => Promise<unknown>, ok: (n: number) => string) => {
    setBusy(key)
    let n = 0
    for (let i = 0; i < list.length; i += 3) {
      const res = await Promise.allSettled(list.slice(i, i + 3).map(call))
      n += res.filter((r) => r.status === 'fulfilled').length
    }
    setBusy(null)
    if (n < list.length) toast.error(t(`${list.length - n} vente(s) n’ont pas pu être traitées`, `${list.length - n} ${list.length - n > 1 ? 'sales' : 'sale'} could not be processed`))
    if (n) toast.success(ok(n))
    refresh()
    onDone()
  }
  const markPaid = () => {
    if (
      !window.confirm(
        t(
          `Marquer ${unpaid.length} vente(s) comme payée(s) ? À faire seulement si vous avez bien reçu l’argent : chaque client reçoit aussitôt son accès.`,
          `Mark ${unpaid.length} ${unpaid.length > 1 ? 'sales' : 'sale'} as paid? Only do this if you really received the money: each customer gets their access right away.`,
        ),
      )
    )
      return
    void each(
      'paid',
      unpaid,
      (o) => api.post(`/stores/${storeId}/orders/${o.id}/payment`, { paymentStatus: 'paid', note: 'Paiement confirmé à la main' }),
      (n) => t(`${n} vente${n > 1 ? 's' : ''} payée${n > 1 ? 's' : ''}, accès envoyé${n > 1 ? 's' : ''}`, `${n} ${n > 1 ? 'sales' : 'sale'} paid, access sent`),
    )
  }
  const cancel = () => {
    if (
      !window.confirm(
        t(
          `Annuler ${cancellable.length} vente(s) non payée(s) ? Leur lien de paiement ne fonctionnera plus.`,
          `Cancel ${cancellable.length} unpaid ${cancellable.length > 1 ? 'sales' : 'sale'}? Their payment link will stop working.`,
        ),
      )
    )
      return
    status.mutate(
      { ids: cancellable.map((o) => o.id), fulfillmentStatus: 'cancelled', note: 'Annulée (non payée)' },
      { onSuccess: () => (toast.success(t('Ventes annulées', 'Sales cancelled')), onDone()), onError: (e) => toast.error(e) },
    )
  }
  const doArchive = () =>
    archive.mutate(
      { ids: rows.map((o) => o.id), archived: !archivedView },
      {
        onSuccess: (r) => (
          toast.success(
            archivedView
              ? t(`${r.updated} vente(s) remise(s) dans la liste`, `${r.updated} ${r.updated > 1 ? 'sales' : 'sale'} moved back to the list`)
              : t(`${r.updated} vente(s) archivée(s)`, `${r.updated} ${r.updated > 1 ? 'sales' : 'sale'} archived`),
          ),
          onDone()
        ),
        onError: (e) => toast.error(e),
      },
    )

  const act = (key: string, label: string, icon: ReactNode, count: number, onClick: () => void, variant: 'primary' | 'secondary' = 'secondary') =>
    count > 0 ? (
      <Button key={key} size="sm" variant={variant} onClick={onClick} loading={busy === key || (key === 'cancel' && status.isPending) || (key === 'archive' && archive.isPending)} disabled={!!busy || status.isPending || archive.isPending}>
        {icon} {label} ({count})
      </Button>
    ) : null

  return (
    <div className="sticky bottom-20 z-20 mt-4 rounded-xl border border-line bg-surface/95 px-3 py-2.5 shadow-lg backdrop-blur lg:bottom-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-medium">
          {rows.length} {rows.length > 1 ? t('sélectionnées', 'selected') : t('sélectionnée', 'selected')}
        </span>
        {canPay && act('paid', t('Marquer payées', 'Mark as paid'), <CheckCheck className="size-3.5" />, unpaid.length, markPaid, 'primary')}
        {act('access', t('Renvoyer l’accès', 'Resend access'), <RotateCcw className="size-3.5" />, paid.length, () =>
          void each(
            'access',
            paid,
            (o) => api.post(`/stores/${storeId}/orders/${o.id}/resend-access`, {}),
            (n) => t(`Accès renvoyé à ${n} client${n > 1 ? 's' : ''}`, `Access resent to ${n} ${n > 1 ? 'customers' : 'customer'}`),
          ),
        )}
        {act('remind', t('Relancer le paiement', 'Send payment reminder'), <Mail className="size-3.5" />, remindable.length, () =>
          void each(
            'remind',
            remindable,
            (o) => api.post(`/stores/${storeId}/orders/${o.id}/send-payment-link`, { email: true }),
            (n) => t(`Relance envoyée à ${n} client${n > 1 ? 's' : ''}`, `Reminder sent to ${n} ${n > 1 ? 'customers' : 'customer'}`),
          ),
        )}
        {act('cancel', t('Annuler', 'Cancel'), <X className="size-3.5" />, cancellable.length, cancel)}
        {archivedView
          ? act('archive', t('Désarchiver', 'Unarchive'), <ArchiveRestore className="size-3.5" />, rows.length, doArchive)
          : act('archive', t('Archiver', 'Archive'), <Archive className="size-3.5" />, rows.length, doArchive)}
        <Button size="sm" variant="ghost" className="ml-auto" onClick={onDone}>
          {t('Désélectionner', 'Clear selection')}
        </Button>
      </div>
    </div>
  )
}

export default function DigitalOrders() {
  const { storeId, store } = useCurrentStore()
  const canExport = useCan('orders.export')
  const [params, setParams] = useSearchParams()
  const tab = (params.get('etat') ?? '') as Tab
  // Archivées : rangées dans leur propre liste, hors de la liste principale.
  const archivedView = params.get('archived') === '1'
  const [search, setSearch] = useState(params.get('q') ?? '')
  // Même choix d'affichage que les boutiques physiques (Cartes / Liste / Tableau), mémorisé par boutique.
  const wide = useMediaQuery('(min-width: 1024px)')
  const [prefs, setPrefs] = usePref<OrdersPrefs>(`orders-view:digital:${storeId}`, DEFAULT_PREFS)
  const view = prefs.view === 'table' && !wide ? 'compact' : prefs.view
  const q = useDebounced(search.trim(), 300)
  const page = Number(params.get('page') ?? 1) || 1
  const query = { paymentState: tab && tab !== 'carts' ? tab : undefined, q: q || undefined, page, archived: archivedView ? ('only' as const) : undefined }
  // Toujours chargé : les compteurs des onglets restent justes même sur l'onglet Paniers.
  const orders = useOrders(query)
  const leadsCount = useQuery({ queryKey: ['store', storeId, 'leads', 'count'], queryFn: () => api.get<{ total: number }>(`/stores/${storeId}/leads`, { page: 1 }) })
  const counts = (orders.data as unknown as { paymentCounts?: Record<string, number> } | undefined)?.paymentCounts
  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k))
    if (!('page' in patch)) next.delete('page')
    setParams(next, { replace: true })
  }
  const n = (k: Tab) =>
    k === 'carts' ? (leadsCount.data?.total ?? 0) : k === '' ? (counts ? (counts.paid ?? 0) + (counts.pending ?? 0) + (counts.failed ?? 0) + (counts.refunded ?? 0) : 0) : (counts?.[k] ?? 0)
  const rows = (orders.data?.data ?? []) as Row[]
  const canUpdate = useCan('orders.update')
  const [selected, setSelected] = useState<string[]>([])
  useEffect(() => setSelected([]), [tab, q, page, archivedView])
  const toggle = (id: string, v: boolean) => setSelected((s) => (v ? [...s, id] : s.filter((x) => x !== id)))
  const sel = (o: Row) => (canUpdate ? { selected: selected.includes(o.id), onSelect: (v: boolean) => toggle(o.id, v) } : {})
  const allOn = rows.length > 0 && rows.every((r) => selected.includes(r.id))
  const pages = orders.data ? Math.max(1, Math.ceil(orders.data.total / orders.data.pageSize)) : 1

  return (
    <>
      <PageHeader
        title={t('Ventes', 'Sales')}
        description={t(
          'Paiements, accès aux produits et paniers à relancer. Pas d’appel ni de livraison : tout est automatique.',
          'Payments, product access and carts to remind. No calls or delivery: everything is automatic.',
        )}
        actions={
          canExport && tab !== 'carts' ? (
            <a href={ordersCsvUrl(storeId, query)} className={buttonClass('secondary', 'md')} download>
              <Download className="size-4" /> <span className="hidden sm:inline">{t('Exporter CSV', 'Export CSV')}</span>
            </a>
          ) : undefined
        }
      />
      <div className="scrollbar-none -mx-4 mb-3 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label={t('État', 'Status')}>
        <div className="flex w-max gap-1.5">
          {TABS.filter((tb) => !(archivedView && tb.key === 'carts')).map((tb) => (
            <button
              key={tb.key || 'all'}
              role="tab"
              aria-selected={tab === tb.key}
              onClick={() => set({ etat: tb.key })}
              className={cx(
                'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors',
                tab === tb.key ? 'border-fg bg-fg text-bg' : 'border-line-strong bg-surface text-muted hover:text-fg',
              )}
            >
              {tb.label}
              <span className={cx('tabular rounded-full px-1.5 text-[11px]', tab === tb.key ? 'bg-bg/20' : 'bg-surface-2')}>{n(tb.key)}</span>
            </button>
          ))}
          <button
            role="tab"
            aria-selected={archivedView}
            onClick={() => set({ archived: archivedView ? '' : '1', etat: tab === 'carts' ? '' : tab })}
            className={cx(
              'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors',
              archivedView ? 'border-fg bg-fg text-bg' : 'border-dashed border-line-strong bg-surface text-muted hover:text-fg',
            )}
          >
            <Archive className="size-3.5" /> {t('Archivées', 'Archived')}
          </button>
        </div>
      </div>
      <div className="mb-3 flex justify-end">
        <Segmented
          label={t('Affichage', 'View')}
          value={view}
          onChange={(v) => setPrefs({ ...prefs, view: v })}
          options={[
            { value: 'cards' as const, label: <span className="inline-flex items-center gap-1.5" title={t('Cartes', 'Cards')}><LayoutGrid className="size-4" /><span className="hidden md:inline">{t('Cartes', 'Cards')}</span></span> },
            { value: 'compact' as const, label: <span className="inline-flex items-center gap-1.5" title={t('Liste compacte', 'Compact list')}><List className="size-4" /><span className="hidden md:inline">{t('Liste compacte', 'Compact list')}</span></span> },
            ...(wide ? [{ value: 'table' as const, label: <span className="inline-flex items-center gap-1.5" title={t('Tableau', 'Table')}><Table2 className="size-4" /><span className="hidden md:inline">{t('Tableau', 'Table')}</span></span> }] : []),
          ]}
        />
      </div>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute top-1/2 left-3 z-[1] size-4 -translate-y-1/2 text-subtle" />
        <Input
          type="search"
          placeholder={t('Nom, email, téléphone, n° de commande…', 'Name, email, phone, order number…')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          aria-label={t('Rechercher', 'Search')}
        />
      </div>

      {tab === 'carts' ? (
        <CartsList q={q} view={view} />
      ) : orders.error && !orders.data ? (
        <ErrorState error={orders.error} onRetry={() => void orders.refetch()} />
      ) : orders.isPending ? (
        <ListSkeleton rows={6} />
      ) : !rows.length ? (
        <EmptyState
          icon={<ShoppingBag className="size-5" />}
          title={archivedView && !q ? t('Aucune vente archivée', 'No archived sales') : q || tab ? t('Aucune vente ne correspond', 'No matching sales') : t('Aucune vente pour le moment', 'No sales yet')}
          description={
            archivedView && !q
              ? t('Les ventes que vous archivez sont rangées ici, toujours comptées dans vos statistiques.', 'Sales you archive are kept here and still count in your stats.')
              : q || tab
                ? t('Essayez un autre onglet ou une autre recherche.', 'Try another tab or another search.')
                : t('Les ventes de vos pages arrivent ici dès qu’un client commande.', 'Sales from your pages show up here as soon as a customer orders.')
          }
        />
      ) : (
        <>
          {canUpdate && view !== 'table' && (
            <div className="mb-2 flex items-center gap-2 px-1">
              <Checkbox checked={allOn} onChange={(v) => setSelected(v ? rows.map((r) => r.id) : [])} label={t('Tout sélectionner', 'Select all')} />
              <span className="text-[13px] text-muted">
                {selected.length
                  ? `${selected.length} ${selected.length > 1 ? t('sélectionnées', 'selected') : t('sélectionnée', 'selected')}`
                  : t('Tout sélectionner', 'Select all')}
              </span>
            </div>
          )}
          {view === 'cards' && (
            <ul className="grid gap-2.5 xl:grid-cols-2">
              {rows.map((o) => (
                <OrderRow key={o.id} order={o} storeName={store?.name ?? ''} layout="card" {...sel(o)} />
              ))}
            </ul>
          )}
          {view === 'compact' && (
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {rows.map((o) => (
                <OrderRow key={o.id} order={o} storeName={store?.name ?? ''} layout="compact" {...sel(o)} />
              ))}
            </ul>
          )}
          {view === 'table' && (
            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-2 text-[12px] font-medium text-muted uppercase">
                  <tr>
                    {canUpdate && (
                      <th className="w-8 px-3 py-2">
                        <Checkbox checked={allOn} onChange={(v) => setSelected(v ? rows.map((r) => r.id) : [])} label={t('Tout sélectionner', 'Select all')} />
                      </th>
                    )}
                    {[t('Commande', 'Order'), t('Client', 'Customer'), t('Téléphone', 'Phone'), t('Produits', 'Products'), t('Total', 'Total'), t('Paiement', 'Payment'), t('Téléch.', 'Downl.'), ''].map((h, i) => (
                      <th key={i} className={cx('px-3 py-2 font-medium whitespace-nowrap', i === 4 && 'text-right')}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((o) => (
                    <OrderRow key={o.id} order={o} storeName={store?.name ?? ''} layout="table" {...sel(o)} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {canUpdate && selected.length > 0 && <BulkBar rows={rows.filter((r) => selected.includes(r.id))} archivedView={archivedView} onDone={() => setSelected([])} />}
          {pages > 1 && (
            <nav className="mt-4 flex items-center justify-center gap-3" aria-label={t('Pagination', 'Pagination')}>
              <Button size="sm" disabled={page <= 1} onClick={() => set({ page: String(page - 1) })} aria-label={t('Page précédente', 'Previous page')}>
                <ChevronLeft className="size-4" />
              </Button>
              <span className="tabular text-sm text-muted">
                {page} / {pages}
              </span>
              <Button size="sm" disabled={page >= pages} onClick={() => set({ page: String(page + 1) })} aria-label={t('Page suivante', 'Next page')}>
                <ChevronRight className="size-4" />
              </Button>
            </nav>
          )}
        </>
      )}
    </>
  )
}
