/** One event: sales and entrances per ticket type, attendees list (search, CSV, undo an entrance). */
import { ArrowLeft, CalendarDays, Download, MapPin, Pencil, Plus, ScanLine, Search, Undo2 } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useToast } from '@/components/Toast'
import { Badge, Button, ButtonLink, Card, EmptyState, ErrorState, Input, ListSkeleton, PageHeader } from '@/components/ui'
import { useCan, useCurrency, useStoreId } from '@/hooks/auth'
import { eventDate, useEventDetail, useUndoCheckIn, type TicketRow } from '@/hooks/tickets'
import { money, prettyPhone } from '@/lib/format'
import { intlLocale, t } from '@/lib/i18n'
import { AddTickets } from './AddTickets'
import { capacity, Meter } from './Events'

const STATUS: Record<TicketRow['status'], { label: () => string; tone: 'green' | 'neutral' | 'red' }> = {
  valid: { label: () => t('Pas encore entré', 'Not in yet'), tone: 'neutral' },
  used: { label: () => t('Entré', 'In'), tone: 'green' },
  cancelled: { label: () => t('Annulé', 'Cancelled'), tone: 'red' },
}

const time = (iso: string) => new Intl.DateTimeFormat(intlLocale(), { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }).format(new Date(iso))

function toCsv(name: string, rows: TicketRow[]) {
  const cell = (v: string | null | undefined) => `"${(v ?? '').replace(/"/g, '""')}"`
  const head = [t('Code', 'Code'), t('Type', 'Type'), t('Nom', 'Name'), t('Téléphone', 'Phone'), 'Email', t('Commande', 'Order'), t('Statut', 'Status'), t('Entré à', 'In at')]
  const lines = rows.map((r) => [r.code, r.typeName, r.holderName, r.customerPhone, r.customerEmail, r.orderNumber, STATUS[r.status].label(), r.usedAt ? time(r.usedAt) : ''].map(cell).join(','))
  const blob = new Blob([`﻿${[head.map(cell).join(','), ...lines].join('\n')}`], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${name.replace(/[^\w-]+/g, '-').toLowerCase()}-participants.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

export default function EventDetail() {
  const { productId = '' } = useParams()
  const storeId = useStoreId()
  const currency = useCurrency()
  const toast = useToast()
  const canEdit = useCan('products.edit')
  const canCheck = useCan('tickets.checkin')
  const canAdd = useCan('tickets.add')
  const [adding, setAdding] = useState(false)
  const [q, setQ] = useState('')
  const query = useDeferredValue(q.trim())
  const { data, error, isPending, refetch } = useEventDetail(productId, query)
  const undo = useUndoCheckIn()

  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <ListSkeleton rows={6} />
  const { event: e, types, tickets } = data
  const cap = capacity(e)
  const back = (
    <Link to={`/stores/${storeId}/tickets`} className="mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
      <ArrowLeft className="size-4" /> {t('Billetterie', 'Ticketing')}
    </Link>
  )

  return (
    <>
      <PageHeader
        back={back}
        title={e.name}
        description={
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" /> {eventDate(e.event, intlLocale())}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" /> {[e.event.venue, e.event.city].filter(Boolean).join(', ')}
            </span>
          </span>
        }
        actions={
          <>
            {canAdd && !adding && (
              <Button onClick={() => setAdding(true)}>
                <Plus className="size-4" /> {t('Ajouter des billets', 'Add tickets')}
              </Button>
            )}
            {canEdit && (
              <ButtonLink to={`/stores/${storeId}/products/${e.id}`}>
                <Pencil className="size-4" /> {t('Modifier', 'Edit')}
              </ButtonLink>
            )}
            {canCheck && (
              <ButtonLink to={`/stores/${storeId}/tickets/check-in?event=${e.id}`} variant="primary">
                <ScanLine className="size-4" /> {t('Contrôle à l’entrée', 'Door check-in')}
              </ButtonLink>
            )}
          </>
        }
      />

      {adding && <AddTickets productId={e.id} types={types} currency={currency} onDone={() => setAdding(false)} />}

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-[12.5px] text-muted">{t('Billets vendus', 'Tickets sold')}</p>
          <p className="tabular mt-0.5 text-2xl font-semibold">
            {e.sold}
            {cap != null && <span className="text-base font-normal text-muted"> / {cap}</span>}
          </p>
          {cap != null && <Meter value={e.sold} max={cap} />}
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-[12.5px] text-muted">{t('Entrées', 'Entrances')}</p>
          <p className="tabular mt-0.5 text-2xl font-semibold">
            {e.checkedIn}
            <span className="text-base font-normal text-muted"> / {e.sold}</span>
          </p>
          <Meter value={e.checkedIn} max={e.sold} tone="green" />
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-[12.5px] text-muted">{t('Places restantes', 'Seats left')}</p>
          <p className="tabular mt-0.5 text-2xl font-semibold">{e.placesLeft == null ? t('Illimité', 'Unlimited') : Math.max(e.placesLeft, 0)}</p>
          {e.placesLeft != null && e.placesLeft < 0 && <p className="text-[12px] text-red-600">{t(`${-e.placesLeft} billet(s) vendu(s) en trop`, `${-e.placesLeft} ticket(s) oversold`)}</p>}
        </div>
      </div>

      {types.length > 0 && (
        <Card collapsible title={t('Par type de billet', 'By ticket type')} className="mb-6">
          <ul className="divide-y divide-line">
            {types.map((ty) => (
              <li key={ty.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-2.5 text-sm sm:grid-cols-[1fr_120px_120px_120px]">
                <span className="font-medium">
                  {ty.name} {!ty.isActive && <Badge>{t('Masqué', 'Hidden')}</Badge>}
                </span>
                <span className="tabular text-muted sm:text-right">{ty.price != null ? money(ty.price, currency) : '-'}</span>
                <span className="tabular sm:text-right">
                  {ty.sold} {t('vendus', 'sold')}
                  {ty.stock != null && <span className="text-muted"> · {Math.max(ty.stock, 0)} {t('restants', 'left')}</span>}
                </span>
                <span className="tabular text-muted sm:text-right">
                  {ty.checkedIn} {t('entrés', 'in')}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card
        title={t('Participants', 'Attendees')}
        actions={
          <Button size="sm" onClick={() => toCsv(e.name, tickets)} disabled={!tickets.length}>
            <Download className="size-4" /> CSV
          </Button>
        }
      >
        <Input aria-label={t('Rechercher', 'Search')} placeholder={t('Nom, téléphone, email, code ou commande', 'Name, phone, email, code or order')} value={q} onChange={(ev) => setQ(ev.target.value)} suffix={<Search className="size-4" />} wrapClass="mb-4" />
        {!tickets.length ? (
          <EmptyState title={query ? t('Aucun résultat', 'No results') : t('Aucun billet vendu pour l’instant', 'No tickets sold yet')} description={query ? undefined : t('Les billets apparaissent ici dès que le paiement est confirmé.', 'Tickets show up here as soon as the payment is confirmed.')} />
        ) : (
          <ul className="divide-y divide-line">
            {tickets.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="truncate text-sm font-medium">{r.holderName || t('Sans nom', 'No name')}</p>
                  <p className="truncate text-[12.5px] text-muted">
                    {[r.customerPhone ? prettyPhone(r.customerPhone) : null, r.customerEmail].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="basis-40">
                  <p className="font-mono text-sm font-semibold tracking-wide">{r.code}</p>
                  <p className="text-[12.5px] text-muted">
                    {r.typeName ?? ''}
                    {r.typeName && r.orderNumber ? ' · ' : ''}
                    {r.orderNumber && (
                      <Link to={`/stores/${storeId}/orders/${r.orderId}`} className="hover:text-fg hover:underline">
                        {r.orderNumber}
                      </Link>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label()}</Badge>
                  {r.status === 'used' && r.usedAt && <span className="text-[12px] text-muted">{time(r.usedAt)}{r.usedByName ? ` · ${r.usedByName}` : ''}</span>}
                  {r.status === 'used' && canCheck && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t('Annuler cette entrée', 'Undo this entrance')}
                      title={t('Annuler cette entrée', 'Undo this entrance')}
                      loading={undo.isPending && undo.variables === r.id}
                      onClick={() => undo.mutate(r.id, { onSuccess: () => toast.success(t('Entrée annulée : le billet est de nouveau valable', 'Entrance undone: the ticket is valid again')), onError: (err) => toast.error(err) })}
                    >
                      <Undo2 className="size-4" />
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
