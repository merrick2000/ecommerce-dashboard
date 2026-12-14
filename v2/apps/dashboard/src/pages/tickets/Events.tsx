/** Events store: every event with its sales and entrances at a glance. */
import { CalendarDays, MapPin, Plus, ScanLine, Ticket } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, ButtonLink, EmptyState, ErrorState, ListSkeleton, PageHeader } from '@/components/ui'
import { useCan, useStoreId } from '@/hooks/auth'
import { eventDate, isPast, useEvents, type EventSummary } from '@/hooks/tickets'
import { intlLocale, t } from '@/lib/i18n'

/** Total places = sold + left (null when places are not limited). */
export function capacity(e: Pick<EventSummary, 'placesLeft' | 'sold'>) {
  return e.placesLeft == null ? null : e.sold + Math.max(e.placesLeft, 0)
}

export function Meter({ value, max, tone = 'accent' }: { value: number; max: number; tone?: 'accent' | 'green' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
      <div className={tone === 'green' ? 'h-full rounded-full bg-emerald-500' : 'h-full rounded-full bg-accent'} style={{ width: `${pct}%` }} />
    </div>
  )
}

function EventRow({ e }: { e: EventSummary }) {
  const storeId = useStoreId()
  const cap = capacity(e)
  const past = isPast(e.event)
  return (
    <li>
      <Link to={`/stores/${storeId}/tickets/${e.id}`} className="grid gap-4 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:grid-cols-[1fr_200px_200px] sm:items-center sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-[15px] font-semibold">{e.name}</h2>
            {past ? <Badge>{t('Terminé', 'Over')}</Badge> : !e.isActive ? <Badge tone="amber">{t('Pas en vente', 'Not on sale')}</Badge> : cap != null && e.sold >= cap ? <Badge tone="red">{t('Complet', 'Sold out')}</Badge> : <Badge tone="green">{t('En vente', 'On sale')}</Badge>}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted">
            <CalendarDays className="size-3.5 shrink-0" /> {eventDate(e.event, intlLocale())}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-muted">
            <MapPin className="size-3.5 shrink-0" /> {[e.event.venue, e.event.city].filter(Boolean).join(', ')}
          </p>
        </div>
        <div>
          <p className="text-[12.5px] text-muted">{t('Billets vendus', 'Tickets sold')}</p>
          <p className="tabular text-lg font-semibold">
            {e.sold}
            {cap != null && <span className="text-sm font-normal text-muted"> / {cap}</span>}
          </p>
          {cap != null && <Meter value={e.sold} max={cap} />}
        </div>
        <div>
          <p className="text-[12.5px] text-muted">{t('Entrées', 'Entrances')}</p>
          <p className="tabular text-lg font-semibold">
            {e.checkedIn}
            <span className="text-sm font-normal text-muted"> / {e.sold}</span>
          </p>
          <Meter value={e.checkedIn} max={e.sold} tone="green" />
        </div>
      </Link>
    </li>
  )
}

export default function Events() {
  const storeId = useStoreId()
  const canEdit = useCan('products.edit')
  const { data, error, isPending, refetch } = useEvents()
  const upcoming = (data ?? []).filter((e) => !isPast(e.event)).sort((a, b) => a.event.startsAt.localeCompare(b.event.startsAt))
  const past = (data ?? []).filter((e) => isPast(e.event))

  return (
    <>
      <PageHeader
        title={t('Billetterie', 'Ticketing')}
        description={t('Vos événements, les billets vendus et les entrées en direct.', 'Your events, tickets sold and entrances live.')}
        actions={
          <>
            <ButtonLink to={`/stores/${storeId}/tickets/check-in`}>
              <ScanLine className="size-4" /> {t('Contrôle à l’entrée', 'Door check-in')}
            </ButtonLink>
            {canEdit && (
              <ButtonLink to={`/stores/${storeId}/products/new`} variant="primary">
                <Plus className="size-4" /> {t('Nouvel événement', 'New event')}
              </ButtonLink>
            )}
          </>
        }
      />
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton rows={3} />
      ) : !data.length ? (
        <EmptyState
          icon={<Ticket className="size-5" />}
          title={t('Aucun événement pour l’instant', 'No events yet')}
          description={t('Créez votre premier événement : date, lieu, types de billets et nombre de places. Vos clients paient par mobile money ou par carte et reçoivent leurs billets par email.', 'Create your first event: date, place, ticket types and number of seats. Customers pay by mobile money or card and get their tickets by email.')}
          action={
            canEdit && (
              <ButtonLink to={`/stores/${storeId}/products/new`} variant="primary">
                <Plus className="size-4" /> {t('Créer un événement', 'Create an event')}
              </ButtonLink>
            )
          }
        />
      ) : (
        <div className="space-y-8">
          {upcoming.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-muted">{t('À venir', 'Upcoming')}</h2>
              <ul className="space-y-3">
                {upcoming.map((e) => (
                  <EventRow key={e.id} e={e} />
                ))}
              </ul>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-muted">{t('Passés', 'Past')}</h2>
              <ul className="space-y-3">
                {past.map((e) => (
                  <EventRow key={e.id} e={e} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  )
}
