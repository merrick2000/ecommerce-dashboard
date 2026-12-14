/** Events store (ticketing): events with counters, attendees, door check-in. */
import type { ProductEvent } from '@zuri/shared'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useStoreId } from '@/hooks/auth'
import { api } from '@/lib/api'

export interface EventSummary {
  id: string
  name: string
  event: ProductEvent
  isActive: boolean
  stock: number | null
  trackInventory: boolean
  sold: number
  checkedIn: number
  /** null = no limit. */
  placesLeft: number | null
}

export interface TicketType {
  id: number
  name: string
  price: number | null
  stock: number | null
  isActive: boolean
  sold: number
  checkedIn: number
}

export interface TicketRow {
  id: number
  code: string
  typeName: string | null
  holderName: string | null
  status: 'valid' | 'used' | 'cancelled'
  usedAt: string | null
  usedByName: string | null
  createdAt: string
  orderId: string
  /** Null for door staff (they see the participants, not the buyers). */
  orderNumber: string | null
  customerPhone: string | null
  customerEmail: string | null
}

export type CheckInResult =
  | { ok: true; ticket: TicketRow & { eventName: string }; orderNumber: string }
  | { ok: false; reason: 'not_found' | 'used' | 'cancelled' | 'unpaid'; ticket?: TicketRow & { eventName: string }; orderNumber?: string; usedByName?: string | null }

const base = (s: string) => `/stores/${s}/tickets`
const eventsKey = (s: string) => ['tickets', s, 'events'] as const

export function useEvents() {
  const s = useStoreId()
  return useQuery({ queryKey: eventsKey(s), queryFn: () => api.get<EventSummary[]>(`${base(s)}/events`), refetchInterval: 30_000 })
}

export function useEventDetail(productId: string, q: string) {
  const s = useStoreId()
  return useQuery({
    queryKey: [...eventsKey(s), productId, q],
    queryFn: () => api.get<{ event: EventSummary; types: TicketType[]; tickets: TicketRow[] }>(`${base(s)}/events/${productId}`, { q: q || undefined }),
    placeholderData: keepPreviousData,
    refetchInterval: 20_000,
  })
}

export function useCheckIn() {
  const s = useStoreId()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { code: string; productId: string | null }) => api.post<CheckInResult>(`${base(s)}/check-in`, v),
    onSuccess: () => void qc.invalidateQueries({ queryKey: eventsKey(s) }),
  })
}

export function useUndoCheckIn() {
  const s = useStoreId()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.post(`${base(s)}/${id}/undo`, {}),
    onSuccess: () => void qc.invalidateQueries({ queryKey: eventsKey(s) }),
  })
}

/** « sam. 9 janv. 2027, 18:00 » in the viewer's locale. */
export function eventDate(ev: Pick<ProductEvent, 'startsAt'>, locale: string) {
  return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(ev.startsAt))
}

export const isPast = (ev: Pick<ProductEvent, 'startsAt' | 'endsAt'>) => new Date(ev.endsAt ?? ev.startsAt).getTime() < Date.now()

export type ManualTickets = { variantId: number | null; quantity: number; kind: 'cash' | 'invite'; name: string; phone: string; email: string | null; names?: string[] }

/** Tickets added by hand (cash sale or invitation): issued and emailed like an online sale. */
export function useAddTickets(productId: string) {
  const s = useStoreId()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ManualTickets) => api.post<{ orderId: string }>(`${base(s)}/events/${productId}/manual`, body),
    onSuccess: () => void qc.invalidateQueries({ queryKey: eventsKey(s) }),
  })
}
