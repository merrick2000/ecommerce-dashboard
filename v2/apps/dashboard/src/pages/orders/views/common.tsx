import { AlertTriangle, Hand, UserCheck } from 'lucide-react'
import { useToast } from '@/components/Toast'
import { Badge } from '@/components/ui'
import { useCurrentStore } from '@/hooks/auth'
import { useClaimOrder } from '@/hooks/team'
import { t } from '@/lib/i18n'
import type { OrderListItem } from '@/lib/types'

export const OPEN_STATUSES = ['new', 'unreachable', 'confirmed']

export const itemsText = (o: OrderListItem) => o.items.map((i) => `${i.quantity} × ${i.name}${i.variantName ? ` (${i.variantName})` : ''}`).join(', ')

export function CustomerFlags({ order }: { order: OrderListItem }) {
  if (!order.customerFlag && !order.customerReturns) return null
  return (
    <span className="inline-flex flex-wrap gap-1">
      {order.customerFlag && (
        <Badge tone="red">
          <AlertTriangle className="size-3" /> {t('Client bloqué', 'Blocked customer')}
        </Badge>
      )}
      {order.customerReturns > 0 && (
        <Badge tone="orange">
          {order.customerReturns} {order.customerReturns > 1 ? t('retours', 'returns') : t('retour', 'return')}
        </Badge>
      )}
    </span>
  )
}

/** « À moi », « Pris par Awa » ou « Libre » (+ bouton « Je prends »). */
export function AssigneeBadge({ order, canUpdate }: { order: OrderListItem; canUpdate: boolean }) {
  const { me } = useCurrentStore()
  const claim = useClaimOrder(order.id)
  const toast = useToast()
  if (order.assignedTo != null)
    return order.assignedTo === me?.id ? (
      <Badge tone="blue">
        <UserCheck className="size-3" /> {t('À moi', 'Mine')}
      </Badge>
    ) : (
      <Badge>
        <UserCheck className="size-3" /> {order.assigneeName ?? t('Membre', 'Member')}
      </Badge>
    )
  if (!OPEN_STATUSES.includes(order.fulfillmentStatus)) return null
  if (!canUpdate) return <Badge tone="amber">{t('Libre', 'Unassigned')}</Badge>
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        claim.mutate(undefined, { onSuccess: () => toast.success(t(`${order.orderNumber} : prise en charge`, `${order.orderNumber}: taken`)), onError: (err) => toast.error(err) })
      }}
      disabled={claim.isPending}
      className="inline-flex items-center gap-1 rounded-full border border-dashed border-accent px-2 py-0.5 text-[12px] font-medium whitespace-nowrap text-accent hover:bg-accent-soft disabled:opacity-60"
    >
      <Hand className="size-3" /> {t('Je prends', 'Take it')}
    </button>
  )
}
