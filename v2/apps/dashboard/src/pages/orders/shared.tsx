/**
 * Briques partagées liste / détail des commandes : badges, liens d'appel et
 * WhatsApp, boutons de statut limités aux transitions autorisées.
 */
import { ct, customerLang } from '@/lib/customer-lang'
import { FULFILLMENT_TRANSITIONS, type FulfillmentStatus, type PaymentStatus } from '@zuri/shared'
import { Ban, Check, MessageCircle, PackageCheck, Phone, PhoneOff, RotateCcw, Truck, Undo2, type LucideIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ConfirmDialog, Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, cx, Input, Textarea } from '@/components/ui'
import { useOrderStatus } from '@/hooks/resources'
import { useCurrentStore } from '@/hooks/auth'
import { api } from '@/lib/api'
import { money, phoneDigits } from '@/lib/format'
import { t } from '@/lib/i18n'
import { FULFILLMENT_LABEL, FULFILLMENT_TONE, PAYMENT_STATUS_LABEL, PAYMENT_STATUS_TONE, TRANSITION_ACTION } from '@/lib/labels'
import { readLocal, writeLocal } from '@/lib/storage'
import type { OrderBase } from '@/lib/types'

export function StatusBadge({ status }: { status: FulfillmentStatus }) {
  return <Badge tone={FULFILLMENT_TONE[status]}>{FULFILLMENT_LABEL[status]}</Badge>
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={PAYMENT_STATUS_TONE[status]}>{PAYMENT_STATUS_LABEL[status]}</Badge>
}

interface WaItem {
  name: string
  variantName: string | null
  quantity: number
}

/** Message de confirmation prérempli pour WhatsApp, dans la langue du client. */
export function whatsappUrl(order: Pick<OrderBase, 'customerPhone' | 'customerName' | 'orderNumber' | 'total' | 'currency' | 'address' | 'city' | 'paymentMethod'>, items: WaItem[], storeName?: string) {
  const digits = phoneDigits(order.customerPhone)
  const lang = customerLang(order.customerPhone)
  const firstName = (order.customerName ?? '').trim().split(/\s+/)[0] ?? ''
  const lines = items.map((i) => `• ${i.quantity} × ${i.name}${i.variantName ? ` (${i.variantName})` : ''}`)
  const address = [order.address, order.city].filter(Boolean).join(', ')
  const text = [
    `${ct(lang, 'Bonjour', 'Hello')}${firstName ? ` ${firstName}` : ''},`,
    ct(
      lang,
      `Merci pour votre commande n° ${order.orderNumber}${storeName ? ` chez ${storeName}` : ''} :`,
      `Thank you for your order #${order.orderNumber}${storeName ? ` from ${storeName}` : ''}:`,
    ),
    ...lines,
    `${ct(lang, 'Total :', 'Total:')} ${money(order.total, order.currency)}${order.paymentMethod === 'cod' ? ct(lang, ' (à payer à la livraison)', ' (to pay on delivery)') : ''}`,
    address ? `${ct(lang, 'Adresse de livraison :', 'Delivery address:')} ${address}` : null,
    '',
    ct(
      lang,
      'Pouvez-vous nous confirmer votre commande et votre disponibilité pour la livraison ? Merci !',
      'Can you confirm your order and when you are available for delivery? Thank you!',
    ),
  ]
    .filter((l) => l !== null)
    .join('\n')
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

/** Note dans l'historique que le client a été contacté : la relance « appelez vite » n'est alors pas envoyée. */
function logContact(storeId: string | undefined, orderId: string | undefined, via: 'call' | 'whatsapp') {
  if (!storeId || !orderId) return
  void api.post(`/stores/${storeId}/orders/${orderId}/contact`, { via }).catch(() => undefined)
}

export function ContactButtons({ phone, waUrl, size = 'md', className, storeId, orderId }: { phone: string | null; waUrl: string; size?: 'sm' | 'md'; className?: string; storeId?: string; orderId?: string }) {
  const current = useCurrentStore()
  storeId ??= current.storeId
  if (!phone) return null
  const cls = cx(
    'inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium transition-colors',
    size === 'sm' ? 'h-8 px-2.5 text-[13px]' : 'h-10 px-3.5 text-sm',
  )
  return (
    <div className={cx('flex gap-2', className)}>
      <a href={`tel:${phone}`} onClick={(e) => { e.stopPropagation(); logContact(storeId, orderId, 'call') }} className={cx(cls, 'border-line-strong bg-surface hover:bg-surface-2')} aria-label={`${t('Appeler', 'Call')} ${phone}`}>
        <Phone className="size-4" /> {t('Appeler', 'Call')}
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => { e.stopPropagation(); logContact(storeId, orderId, 'whatsapp') }}
        className={cx(cls, 'border-emerald-600/30 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70')}
        aria-label={t('Écrire sur WhatsApp', 'Message on WhatsApp')}
      >
        <MessageCircle className="size-4" /> WhatsApp
      </a>
    </div>
  )
}

const ACTION_ICON: Record<FulfillmentStatus, LucideIcon> = {
  new: RotateCcw,
  confirmed: Check,
  unreachable: PhoneOff,
  shipped: Truck,
  delivered: PackageCheck,
  returned: Undo2,
  cancelled: Ban,
}

const ACTION_VARIANT: Record<FulfillmentStatus, 'primary' | 'secondary' | 'success' | 'danger' | 'ghost'> = {
  new: 'secondary',
  confirmed: 'success',
  unreachable: 'secondary',
  shipped: 'primary',
  delivered: 'success',
  returned: 'secondary',
  cancelled: 'ghost',
}

/** Ces passages demandent une confirmation (irréversibles ou coûteux). */
const NEEDS_CONFIRM: FulfillmentStatus[] = ['cancelled', 'returned']

const COURIERS_KEY = 'zuri:couriers'
export function recentCouriers(): string[] {
  try {
    const v: unknown = JSON.parse(readLocal(COURIERS_KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 8) : []
  } catch {
    return []
  }
}
function rememberCourier(c: string) {
  if (!c) return
  writeLocal(COURIERS_KEY, JSON.stringify([c, ...recentCouriers().filter((x) => x !== c)].slice(0, 8)))
}

/** Demande livreur + numéro de suivi avant « Expédier ». */
export function ShipDialog({
  open,
  onClose,
  onSubmit,
  loading,
  count = 1,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (v: { courier?: string; trackingNumber?: string; note?: string }) => void
  loading?: boolean
  count?: number
}) {
  const [courier, setCourier] = useState('')
  const [tracking, setTracking] = useState('')
  const [note, setNote] = useState('')
  const couriers = recentCouriers()
  const submit = (e: FormEvent) => {
    e.preventDefault()
    rememberCourier(courier.trim())
    onSubmit({ courier: courier.trim() || undefined, trackingNumber: tracking.trim() || undefined, note: note.trim() || undefined })
  }
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={count > 1 ? t(`Expédier ${count} commandes`, `Ship ${count} orders`) : t('Expédier la commande', 'Ship the order')}
      footer={
        <>
          <Button onClick={onClose}>{t('Annuler', 'Cancel')}</Button>
          <Button variant="primary" type="submit" form="ship-form" loading={loading}>
            <Truck className="size-4" /> {t('Marquer expédiée', 'Mark as shipped')}
          </Button>
        </>
      }
    >
      <form id="ship-form" onSubmit={submit} className="space-y-4">
        <Input label={t('Livreur', 'Courier')} placeholder={t('Ex. Gozem, Yango, livreur interne…', 'E.g. Gozem, Yango, your own driver…')} value={courier} onChange={(e) => setCourier(e.target.value)} list="couriers-list" autoFocus />
        <datalist id="couriers-list">
          {couriers.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        {couriers.length > 0 && (
          <div className="-mt-2 flex flex-wrap gap-1.5">
            {couriers.map((c) => (
              <button key={c} type="button" onClick={() => setCourier(c)} className={cx('rounded-full border px-2.5 py-1 text-[13px]', courier === c ? 'border-accent bg-accent-soft' : 'border-line-strong hover:bg-surface-2')}>
                {c}
              </button>
            ))}
          </div>
        )}
        {count === 1 && <Input label={t('Numéro de suivi', 'Tracking number')} optional value={tracking} onChange={(e) => setTracking(e.target.value)} />}
        <Textarea label={t('Note', 'Note')} optional rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
      </form>
    </Dialog>
  )
}

/** Boutons de statut pour une commande (liste ou détail). */
export function StatusActions({
  order,
  transitions,
  size = 'md',
  className,
}: {
  order: Pick<OrderBase, 'id' | 'orderNumber' | 'fulfillmentStatus'>
  transitions?: FulfillmentStatus[]
  size?: 'sm' | 'md'
  className?: string
}) {
  const toast = useToast()
  const mutation = useOrderStatus()
  const [ship, setShip] = useState(false)
  const [confirm, setConfirm] = useState<FulfillmentStatus | null>(null)
  const allowed = transitions ?? FULFILLMENT_TRANSITIONS[order.fulfillmentStatus]

  const run = (to: FulfillmentStatus, extra: { courier?: string; trackingNumber?: string; note?: string } = {}) => {
    mutation.mutate(
      { id: order.id, fulfillmentStatus: to, ...extra },
      {
        onSuccess: () => toast.success(`${order.orderNumber} : ${FULFILLMENT_LABEL[to].toLowerCase()}`),
        onError: (e) => toast.error(e),
        onSettled: () => {
          setShip(false)
          setConfirm(null)
        },
      },
    )
  }
  const click = (to: FulfillmentStatus) => {
    if (to === 'shipped') setShip(true)
    else if (NEEDS_CONFIRM.includes(to)) setConfirm(to)
    else run(to)
  }

  if (!allowed.length) return null
  return (
    // Le clic ne doit pas remonter à la carte (qui ouvre le détail), dialogues compris.
    <div className={cx('flex flex-wrap gap-2', className)} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
        {allowed.map((to) => {
          const Icon = ACTION_ICON[to]
          return (
            <Button
              key={to}
              size={size}
              variant={ACTION_VARIANT[to]}
              onClick={() => click(to)}
              disabled={mutation.isPending}
              className={to === 'cancelled' ? 'text-red-600 dark:text-red-400' : undefined}
            >
              <Icon className="size-4" aria-hidden />
              {to === 'unreachable' && order.fulfillmentStatus === 'unreachable' ? t('Encore injoignable', 'Still unreachable') : TRANSITION_ACTION[to]}
            </Button>
          )
        })}
      <ShipDialog open={ship} onClose={() => setShip(false)} onSubmit={(v) => run('shipped', v)} loading={mutation.isPending} />
      <ConfirmDialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm && run(confirm)}
        title={confirm === 'cancelled' ? t('Annuler la commande ?', 'Cancel the order?') : t('Marquer comme retournée ?', 'Mark as returned?')}
        message={
          confirm === 'cancelled'
            ? t(`La commande ${order.orderNumber} sera annulée et le stock remis en vente.`, `Order ${order.orderNumber} will be cancelled and the stock put back on sale.`)
            : t(
                `La commande ${order.orderNumber} sera marquée retournée : le stock est rendu et le retour compté sur la fiche client.`,
                `Order ${order.orderNumber} will be marked as returned: the stock is restored and the return is counted on the customer's profile.`,
              )
        }
        confirmLabel={confirm === 'cancelled' ? t('Annuler la commande', 'Cancel order') : t('Confirmer le retour', 'Confirm return')}
        danger
        loading={mutation.isPending}
      />
    </div>
  )
}

/** Order placed while the product was out of stock: the customer waits to be contacted once it is back. */
export function BackorderBadge({ order }: { order: { metadata?: { backorder?: boolean } | null } }) {
  if (!order.metadata?.backorder) return null
  return (
    <span title={t('Produit en rupture de stock : à contacter dès son retour', 'Product out of stock: contact the customer once it is back')}>
      <Badge tone="amber">{t('Réservation', 'Reservation')}</Badge>
    </span>
  )
}
