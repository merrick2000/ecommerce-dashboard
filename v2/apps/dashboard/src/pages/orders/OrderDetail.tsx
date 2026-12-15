import { PAYMENT_STATUSES, type PaymentStatus } from '@zuri/shared'
import { ct, customerLang } from '@/lib/customer-lang'
import { AlertTriangle, ArrowLeft, ChevronRight, Hand, MapPin, Pencil, Send, Truck, UserCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, ErrorState, Input, PageHeader, Select, Skeleton, Stat, Textarea } from '@/components/ui'
import { useCan, useCurrentStore } from '@/hooks/auth'
import { useOrder, useOrderNote, useOrderPayment, useUpdateOrder } from '@/hooks/resources'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { NumberField } from '../products/editor/fields'
import { useAssignees, useAssignOrder, useClaimOrder, useReleaseOrder } from '@/hooks/team'
import { strOrNull } from '@/lib/form'
import { currencyLabel, dateTime, money, prettyPhone } from '@/lib/format'
import { lmap, t } from '@/lib/i18n'
import { countryName, FULFILLMENT_LABEL, paymentMethodLabel, PAYMENT_STATUS_LABEL, PROVIDER_LABEL, type Tone } from '@/lib/labels'
import type { OrderDetail as Order, OrderEvent, PaymentTransaction } from '@/lib/types'
import { AgencyCopyButton } from './agency-copy'
import { BackorderBadge, ContactButtons, PaymentBadge, StatusActions, StatusBadge, whatsappUrl } from './shared'

const TX_LABEL: Record<PaymentTransaction['status'], () => string> = {
  processing: () => t('En cours', 'Processing'),
  otp_required: () => t('Code attendu', 'Code required'),
  redirect: () => t('En attente', 'Pending'),
  paid: () => t('Payé', 'Paid'),
  failed: () => t('Échoué', 'Failed'),
  refunded: () => t('Remboursé', 'Refunded'),
  disputed: () => t('Contesté', 'Disputed'),
}
const TX_TONE: Record<PaymentTransaction['status'], Tone> = { processing: 'blue', otp_required: 'blue', redirect: 'neutral', paid: 'green', failed: 'red', refunded: 'violet', disputed: 'orange' }

function eventTitle(e: OrderEvent): string {
  if (e.type === 'status') {
    const to = e.data?.to as keyof typeof FULFILLMENT_LABEL | undefined
    return to ? `${t('Statut :', 'Status:')} ${FULFILLMENT_LABEL[to] ?? to}` : t('Changement de statut', 'Status change')
  }
  if (e.type === 'note') return t('Note', 'Note')
  if (e.type === 'contacted') return e.message === 'whatsapp' ? t('Client contacté sur WhatsApp', 'Customer messaged on WhatsApp') : t('Client appelé', 'Customer called')
  if (e.type === 'created') return t('Commande créée', 'Order created')
  if (e.type === 'edited') return t('Informations modifiées', 'Details edited')
  if (e.type === 'access_resent') return t('Accès renvoyé', 'Access resent')
  if (e.type === 'payment_link_sent') return t('Lien de paiement envoyé', 'Payment link sent')
  if (e.type === 'payment_started') return t('Paiement commencé', 'Payment started')
  if (e.type === 'payment_disputed') return t('Paiement contesté par le client', 'Payment disputed by the customer')
  if (e.type === 'payment_dispute_won') return t('Contestation gagnée', 'Dispute won')
  if (e.type === 'payment_amount_mismatch') return t('Montant reçu différent', 'Amount received differs')
  if (e.type.startsWith('payment_')) {
    const s = e.type.slice(8) as PaymentStatus
    return `${t('Paiement :', 'Payment:')} ${PAYMENT_STATUS_LABEL[s] ?? s}`
  }
  return e.type
}

function Timeline({ events }: { events: OrderEvent[] }) {
  const list = [...events].reverse()
  if (!list.length) return <p className="text-sm text-muted">{t('Aucun événement.', 'No activity yet.')}</p>
  return (
    <ol className="relative space-y-4 border-l border-line pl-5">
      {list.map((e) => {
        const courier = typeof e.data?.courier === 'string' ? e.data.courier : null
        const tracking = typeof e.data?.trackingNumber === 'string' ? e.data.trackingNumber : null
        return (
          <li key={e.id} className="relative">
            <span className={cx('absolute top-1.5 -left-[25px] size-2.5 rounded-full ring-4 ring-surface', e.type === 'note' ? 'bg-sky-500' : e.type === 'status' ? 'bg-accent' : 'bg-line-strong')} />
            <p className="text-sm font-medium">{eventTitle(e)}</p>
            {e.message && e.type !== 'created' && e.type !== 'contacted' && <p className={cx('mt-0.5 text-sm whitespace-pre-line', e.type === 'note' ? 'rounded-lg bg-surface-2 px-3 py-2' : 'text-muted')}>{e.message}</p>}
            {(courier || tracking) && (
              <p className="mt-0.5 text-[13px] text-muted">
                {courier && `${t('Livreur :', 'Courier:')} ${courier}`}
                {courier && tracking && ' · '}
                {tracking && `${t('Suivi :', 'Tracking:')} ${tracking}`}
              </p>
            )}
            <p className="mt-0.5 text-[12px] text-subtle">
              {dateTime(e.createdAt)}
              {e.userName ? ` · ${e.userName}` : e.userId ? '' : ` · ${t('Système', 'System')}`}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

function NoteForm({ orderId }: { orderId: string }) {
  const [note, setNote] = useState('')
  const add = useOrderNote(orderId)
  const toast = useToast()
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return
    add.mutate(note.trim(), { onSuccess: () => setNote(''), onError: (err) => toast.error(err) })
  }
  return (
    <form onSubmit={submit} className="mb-5 flex items-end gap-2">
      <Textarea
        aria-label={t('Ajouter une note', 'Add a note')}
        placeholder={t('Ajouter une note (appel, demande du client…)', 'Add a note (call, customer request…)')}
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        wrapClass="flex-1"
        className="min-h-11"
      />
      <Button type="submit" variant="primary" size="icon" loading={add.isPending} disabled={!note.trim()} aria-label={t('Ajouter la note', 'Add the note')}>
        {!add.isPending && <Send className="size-4" />}
      </Button>
    </form>
  )
}

function EditDialog({ order, open, onClose }: { order: Order; open: boolean; onClose: () => void }) {
  const update = useUpdateOrder(order.id)
  const toast = useToast()
  const [v, setV] = useState({ customerName: '', customerPhone: '', city: '', address: '', courier: '', trackingNumber: '' })
  const [prevOpen, setPrevOpen] = useState(false)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open)
      setV({
        customerName: order.customerName ?? '',
        customerPhone: order.customerPhone ?? '',
        city: order.city ?? '',
        address: order.address ?? '',
        courier: order.courier ?? '',
        trackingNumber: order.trackingNumber ?? '',
      })
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    update.mutate(
      { customerName: v.customerName.trim(), customerPhone: v.customerPhone.trim(), city: strOrNull(v.city), address: strOrNull(v.address), courier: strOrNull(v.courier), trackingNumber: strOrNull(v.trackingNumber) },
      {
        onSuccess: () => {
          toast.success(t('Commande mise à jour', 'Order updated'))
          onClose()
        },
        onError: (err) => toast.error(err),
      },
    )
  }
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('Modifier les informations', 'Edit details')}
      footer={
        <>
          <Button onClick={onClose}>{t('Annuler', 'Cancel')}</Button>
          <Button type="submit" form="edit-order" variant="primary" loading={update.isPending}>
            {t('Enregistrer', 'Save')}
          </Button>
        </>
      }
    >
      <form id="edit-order" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Input label={t('Nom du client', 'Customer name')} value={v.customerName} onChange={(e) => setV({ ...v, customerName: e.target.value })} />
        <Input label={t('Téléphone', 'Phone')} type="tel" inputMode="tel" value={v.customerPhone} onChange={(e) => setV({ ...v, customerPhone: e.target.value })} />
        <Input label={t('Ville', 'City')} value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} />
        <Input label={t('Adresse', 'Address')} value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} />
        <Input label={t('Livreur', 'Courier')} value={v.courier} onChange={(e) => setV({ ...v, courier: e.target.value })} />
        <Input label={t('N° de suivi', 'Tracking number')} value={v.trackingNumber} onChange={(e) => setV({ ...v, trackingNumber: e.target.value })} />
      </form>
    </Dialog>
  )
}

/**
 * Coûts réels de la commande (bénéfice) : prix d'achat des articles, livreur, retour.
 * Les coûts de livraison viennent de la zone ; on peut les corriger au cas par cas.
 */
function CostsCard({ order, storeId }: { order: Order; storeId: string }) {
  const toast = useToast()
  const qc = useQueryClient()
  const [delivery, setDelivery] = useState<number | null>(order.deliveryCost ?? null)
  const [ret, setRet] = useState<number | null>(order.returnCost ?? null)
  const save = useMutation({
    mutationFn: () => api.patch(`/stores/${storeId}/orders/${order.id}`, { deliveryCost: delivery, returnCost: ret }),
    onSuccess: () => {
      toast.success(t('Coûts enregistrés', 'Costs saved'))
      void qc.invalidateQueries({ queryKey: ['store', storeId] })
    },
    onError: (e) => toast.error(e),
  })
  const productCost = order.items.reduce((a, i) => (i.unitCost != null ? a + i.unitCost * i.quantity : a), 0)
  const missing = order.items.some((i) => i.unitCost == null && i.productType === 'physical')
  const isReturned = order.fulfillmentStatus === 'returned'
  const counted = order.fulfillmentStatus === 'delivered' || isReturned
  const profit = order.paymentStatus === 'paid' ? order.total - productCost - (delivery ?? 0) : isReturned ? -((delivery ?? 0) + (ret ?? 0)) : null
  const cur = order.currency
  const dirty = delivery !== (order.deliveryCost ?? null) || ret !== (order.returnCost ?? null)
  return (
    <Card title={t('Coûts réels', 'Actual costs')} description={t('Pour ton bénéfice. Jamais visible du client.', 'For your profit. Never shown to the customer.')}>
      <dl className="mb-3 grid grid-cols-2 gap-3 text-sm">
        <Stat
          label={t('Prix d’achat des articles', 'Purchase cost of items')}
          value={missing ? <span className="text-amber-700 dark:text-amber-400">{t('non renseigné', 'not set')}</span> : money(productCost, cur)}
        />
        {profit != null && (
          <Stat
            label={isReturned ? t('Perte (colis refusé)', 'Loss (parcel refused)') : t('Bénéfice de la commande', 'Order profit')}
            value={<span className={cx('font-semibold', profit < 0 && 'text-red-600 dark:text-red-400')}>{money(profit, cur)}</span>}
          />
        )}
      </dl>
      {order.kind !== 'digital' && (
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            label={t('Coût livreur', 'Courier cost')}
            optional
            value={delivery}
            onChange={setDelivery}
            suffix={cur === 'XOF' || cur === 'XAF' ? 'FCFA' : cur}
            hint={counted ? undefined : t('Compté à la livraison ou au retour.', 'Counted on delivery or return.')}
          />
          <NumberField label={t('Coût du retour', 'Return cost')} optional value={ret} onChange={setRet} suffix={cur === 'XOF' || cur === 'XAF' ? 'FCFA' : cur} />
        </div>
      )}
      {dirty && (
        <Button size="sm" variant="primary" className="mt-3" loading={save.isPending} onClick={() => save.mutate()}>
          {t('Enregistrer les coûts', 'Save costs')}
        </Button>
      )}
    </Card>
  )
}

const PO_STATUS_LABEL = lmap<string>({
  unpaid: ['Non payée', 'Unpaid'],
  processing: ['Paiement en cours', 'Payment in progress'],
  paid: ['Payée', 'Paid'],
  failed: ['Échec', 'Failed'],
  expired: ['Expirée', 'Expired'],
  refunded: ['Remboursée', 'Refunded'],
  mismatch: ['Montant incorrect', 'Wrong amount'],
})
/** Raisons d'échec Payment Orchestrator, en clair pour le vendeur. */
const PO_FAILURE_LABEL = lmap<string>({
  customer_declined: ['le client a refusé ou s’est trompé de code', 'the customer declined or entered the wrong code'],
  customer_timeout: ['le client n’a pas validé à temps', 'the customer did not confirm in time'],
  customer_unreachable: ['téléphone éteint ou hors réseau', 'phone off or out of network'],
  insufficient_balance: ['solde insuffisant', 'insufficient balance'],
  payer_limit_reached: ['plafond du portefeuille atteint', 'wallet limit reached'],
  invalid_phone: ['numéro invalide pour ce pays', 'invalid number for this country'],
  not_on_operator: ['le numéro n’est pas sur cet opérateur', 'the number is not on this operator'],
  wallet_locked: ['portefeuille bloqué', 'wallet locked'],
  duplicate_transaction: ['paiement en double refusé par l’opérateur', 'duplicate payment refused by the operator'],
  mno_unavailable: ['opérateur momentanément indisponible', 'operator temporarily unavailable'],
  provider_error: ['erreur technique du prestataire', 'technical error at the provider'],
  network_error: ['erreur réseau du prestataire', 'network error at the provider'],
  cancelled: ['paiement annulé', 'payment cancelled'],
})

const flagOf = (cc: string) => String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)))
const place = (cc: string | null | undefined) => (cc ? `${flagOf(cc)} ${countryName(cc)}` : '')

/** Où en est le paiement en ligne, en une phrase. */
function poSummary(order: Order): { text: string; tone: 'green' | 'red' | 'amber' | 'neutral' } {
  const op = order.poOperator ? order.poOperator.toUpperCase() : null
  const via = [op, order.poCountry ? countryName(order.poCountry) : null].filter(Boolean).join(', ')
  const prov = order.poProvider ? ` ${t('via', 'via')} ${order.poProvider}` : ''
  if (order.paymentStatus === 'paid' || order.poStatus === 'paid') return { text: via ? t(`Payé avec ${via}${prov}.`, `Paid with ${via}${prov}.`) : t('Paiement reçu.', 'Payment received.'), tone: 'green' }
  if (order.poStatus === 'mismatch') return { text: t('Le montant payé ne correspond pas au total de la commande : vérifie avant de livrer.', 'The amount paid does not match the order total: check before delivering.'), tone: 'red' }
  if (order.poStatus === 'failed') {
    const reason = order.poFailure ? (PO_FAILURE_LABEL[order.poFailure.split(' : ')[0]!] ?? order.poFailure) : null
    return { text: t(`Le paiement${via ? ` ${via}` : ''} a échoué${reason ? ` : ${reason}` : ''}. Le client peut réessayer avec le lien de paiement.`, `The payment${via ? ` with ${via}` : ''} failed${reason ? `: ${reason}` : ''}. The customer can retry with the payment link.`), tone: 'red' }
  }
  if (order.poStatus === 'processing') return { text: t(`Le client a lancé le paiement${via ? ` avec ${via}` : ''}${prov} : il doit le valider sur son téléphone (code ou notification).`, `The customer started the payment${via ? ` with ${via}` : ''}${prov}: they must confirm it on their phone (code or notification).`), tone: 'amber' }
  if (order.poStatus === 'expired') return { text: t('La page de paiement a expiré sans paiement. Envoie le lien de paiement pour relancer le client.', 'The payment page expired without payment. Send the payment link to follow up with the customer.'), tone: 'neutral' }
  return { text: t('Le client a ouvert la page de paiement mais n’a pas encore choisi de réseau ni lancé le paiement.', 'The customer opened the payment page but has not chosen a network or started the payment yet.'), tone: 'neutral' }
}

function PaymentCard({ order, canEdit }: { order: Order; canEdit: boolean }) {
  const pay = useOrderPayment(order.id)
  const toast = useToast()
  const [status, setStatus] = useState<PaymentStatus>(order.paymentStatus)
  const [prev, setPrev] = useState(order.paymentStatus)
  if (prev !== order.paymentStatus) {
    setPrev(order.paymentStatus)
    setStatus(order.paymentStatus)
  }
  return (
    <Card title={t('Paiement', 'Payment')}>
      <dl className="grid grid-cols-2 gap-3">
        <Stat label={t('Méthode', 'Method')} value={<span className="font-medium">{paymentMethodLabel(order)}</span>} />
        <Stat label={t('Statut', 'Status')} value={<PaymentBadge status={order.paymentStatus} />} />
        {order.paidAt && <Stat label={t('Payée le', 'Paid on')} value={dateTime(order.paidAt)} />}
        {order.paymentProvider && !order.poSessionId && <Stat label={t('Prestataire', 'Provider')} value={PROVIDER_LABEL[order.paymentProvider as keyof typeof PROVIDER_LABEL] ?? order.paymentProvider} sub={order.paymentRef ?? undefined} />}
      </dl>
      {order.paymentMethod === 'manual' && order.paymentStatus === 'pending' && order.source !== 'manual' && (
        <p className="mt-3 rounded-md bg-amber-50 px-2.5 py-2 text-[13px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          {t('Le client a reçu tes instructions de paiement manuel. Vérifie sa preuve de paiement, puis passe le statut à « Payé ».', 'The customer received your manual payment instructions. Check their proof of payment, then set the status to “Paid”.')}
        </p>
      )}
      {order.poSessionId && (
        <div className="mt-4 rounded-lg border border-line p-3">
          <p className="mb-2 flex items-center gap-2 text-[13px] font-medium">
            Payment Orchestrator
            {order.poLivemode === false && <Badge tone="amber">Test</Badge>}
            {order.poStatus && <Badge tone={order.poStatus === 'paid' ? 'green' : order.poStatus === 'failed' || order.poStatus === 'mismatch' ? 'red' : 'neutral'}>{PO_STATUS_LABEL[order.poStatus] ?? order.poStatus}</Badge>}
          </p>
          {(() => {
            const s = poSummary(order)
            return (
              <p className={cx('mb-3 rounded-md px-2.5 py-2 text-[13px]', s.tone === 'green' ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300' : s.tone === 'red' ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300' : s.tone === 'amber' ? 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200' : 'bg-surface-2 text-fg')}>
                {s.text}
              </p>
            )
          })()}
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {/* Identifiants longs : chacun sur toute la largeur, coupés n'importe où. */}
            <div className="col-span-2">
              <Stat label={t('Session', 'Session')} value={<code className="block text-[12px] font-medium break-all whitespace-normal">{order.poSessionId}</code>} />
            </div>
            {order.poTransactionId && (
              <div className="col-span-2">
                <Stat label={t('Transaction', 'Transaction')} value={<code className="block text-[12px] font-medium break-all whitespace-normal">{order.poTransactionId}</code>} />
              </div>
            )}
            {order.poProvider && <Stat label={t('Prestataire', 'Provider')} value={order.poProvider} />}
            {order.poOperator && <Stat label={t('Réseau', 'Network')} value={order.poOperator.toUpperCase()} />}
            {order.poCountry && <Stat label={t('Pays du paiement', 'Payment country')} value={place(order.poCountry)} />}
          </dl>
          {order.poCheckedAt && <p className="mt-2 text-[12px] text-subtle">{t('Vérifié auprès de Payment Orchestrator le', 'Checked with Payment Orchestrator on')} {dateTime(order.poCheckedAt)}</p>}
          {order.poFailure && (
            <p className="mt-2 text-[13px] text-red-600 dark:text-red-400">
              {t('Dernier échec :', 'Last failure:')} {PO_FAILURE_LABEL[order.poFailure.split(' : ')[0]!] ?? order.poFailure}
            </p>
          )}
        </div>
      )}
      {canEdit && (
        <div className="mt-4 flex items-end gap-2 border-t border-line pt-4">
          <Select
            label={t('Changer le statut', 'Change status')}
            wrapClass="flex-1"
            value={status}
            onChange={(e) => setStatus(e.target.value as PaymentStatus)}
            options={PAYMENT_STATUSES.map((s) => ({ value: s, label: PAYMENT_STATUS_LABEL[s] }))}
          />
          <Button
            disabled={status === order.paymentStatus}
            loading={pay.isPending}
            onClick={() => pay.mutate({ paymentStatus: status }, { onSuccess: () => toast.success(t('Paiement mis à jour', 'Payment updated')), onError: (e) => toast.error(e) })}
          >
            {t('Appliquer', 'Apply')}
          </Button>
        </div>
      )}
      {order.transactions.length > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-2 text-[13px] font-medium text-muted">{t('Transactions', 'Transactions')}</p>
          <ul className="divide-y divide-line">
            {order.transactions.map((tx) => (
              <li key={tx.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {tx.provider}
                    {tx.network ? ` · ${tx.network.toUpperCase()}` : ''}
                    {tx.country ? ` · ${place(tx.country)}` : ''}
                  </p>
                  {tx.phone && <p className="truncate text-[12px] text-muted">{prettyPhone(tx.phone)}</p>}
                  <p className="truncate text-[12px] text-subtle">
                    {dateTime(tx.createdAt)}
                    {tx.providerRef ? ` · ${tx.providerRef}` : ''}
                  </p>
                  {tx.errorMessage && <p className="text-[12px] text-red-600">{tx.errorMessage}</p>}
                </div>
                <div className="text-right">
                  <p className="tabular">{money(tx.amount, tx.currency ?? order.currency)}</p>
                  {tx.chargeCurrency && tx.chargeAmount != null && <p className="tabular text-[12px] text-muted">{money(tx.chargeAmount, tx.chargeCurrency)}</p>}
                  <Badge tone={TX_TONE[tx.status] ?? 'neutral'}>{TX_LABEL[tx.status]?.() ?? tx.status}</Badge>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}

/** Qui traite la commande : « Je prends », « Libérer », « Attribuer à ». */
function AssignmentCard({ order }: { order: Order }) {
  const { me } = useCurrentStore()
  const canUpdate = useCan('orders.update')
  const canAssign = useCan('orders.assign')
  const toast = useToast()
  const claim = useClaimOrder(order.id)
  const release = useReleaseOrder(order.id)
  const assign = useAssignOrder(order.id)
  const assignees = useAssignees(canAssign)
  const mine = order.assignedTo != null && order.assignedTo === me?.id
  const free = order.assignedTo == null
  const done = (msg: string) => ({ onSuccess: () => toast.success(msg), onError: (e: unknown) => toast.error(e) })

  if (!canUpdate && !canAssign && free) return null
  return (
    <Card title={t('Prise en charge', 'Handled by')}>
      <div className="flex items-center gap-3">
        <span className={cx('flex size-9 shrink-0 items-center justify-center rounded-full', free ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300' : 'bg-accent-soft text-accent')}>
          {free ? <Hand className="size-4" /> : <UserCheck className="size-4" />}
        </span>
        <div className="min-w-0">
          <p className="font-medium">{free ? t('Libre', 'Unassigned') : mine ? t('Vous', 'You') : (order.assigneeName ?? t('Membre de l’équipe', 'Team member'))}</p>
          <p className="text-[13px] text-muted">
            {free
              ? t('Personne ne s’en occupe encore.', 'Nobody is handling it yet.')
              : order.assignedAt
                ? t(`Depuis le ${dateTime(order.assignedAt)}`, `Since ${dateTime(order.assignedAt)}`)
                : t('Attribuée', 'Assigned')}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {canUpdate && free && (
          <Button variant="primary" size="sm" loading={claim.isPending} onClick={() => claim.mutate(undefined, done(t('Commande prise en charge', 'Order taken')))}>
            <Hand className="size-3.5" /> {t('Je prends', 'Take it')}
          </Button>
        )}
        {canUpdate && mine && (
          <Button size="sm" loading={release.isPending} onClick={() => release.mutate(undefined, done(t('Commande libérée', 'Order released')))}>
            {t('Libérer', 'Release')}
          </Button>
        )}
      </div>
      {canAssign && (
        <div className="mt-3">
          <Select
            label={t('Attribuer à', 'Assign to')}
            value={order.assignedTo == null ? '' : String(order.assignedTo)}
            disabled={assign.isPending || assignees.isPending}
            onChange={(e) => {
              const userId = e.target.value ? Number(e.target.value) : null
              const name = assignees.data?.find((a) => a.userId === userId)?.name
              assign.mutate(
                userId,
                done(userId ? t(`Attribuée à ${name ?? 'ce membre'}`, `Assigned to ${name ?? 'this member'}`) : t('Commande libérée', 'Order released')),
              )
            }}
            options={[
              { value: '', label: t('Personne (libre)', 'Nobody (unassigned)') },
              // Membre actuel absent de la liste (retiré de l'équipe) : on l'affiche quand même.
              ...(order.assignedTo != null && !(assignees.data ?? []).some((a) => a.userId === order.assignedTo)
                ? [{ value: String(order.assignedTo), label: order.assigneeName ?? t('Membre', 'Member') }]
                : []),
              ...(assignees.data ?? []).map((a) => ({ value: String(a.userId), label: a.userId === me?.id ? `${a.name} (${t('vous', 'you')})` : a.name })),
            ]}
          />
        </div>
      )}
    </Card>
  )
}

export default function OrderDetail() {
  const { orderId } = useParams()
  const { storeId, store } = useCurrentStore()
  const canEditPayment = useCan('orders.payment')
  const canUpdate = useCan('orders.update')
  const canSeeCustomers = useCan('customers.view')
  const canSeeCosts = useCan('stats.revenue')
  const { data: order, error, isPending, refetch } = useOrder(orderId ?? '')
  const [editing, setEditing] = useState(false)
  const back = (
    <Link to={`/stores/${storeId}/orders`} className="mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
      <ArrowLeft className="size-4" /> {store?.kind === 'digital' ? t('Ventes', 'Sales') : t('Commandes', 'Orders')}
    </Link>
  )

  if (error && !order) return <>{back}<ErrorState error={error} onRetry={() => void refetch()} /></>
  if (isPending)
    return (
      <div className="space-y-4">
        {back}
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )

  const physical = order.kind !== 'digital'

  return (
    <>
      <PageHeader
        back={back}
        title={
          <span className="flex flex-wrap items-center gap-2">
            {order.orderNumber} {physical ? <StatusBadge status={order.fulfillmentStatus} /> : <PaymentBadge status={order.paymentStatus} />}
            <BackorderBadge order={order} />
          </span>
        }
        description={`${dateTime(order.createdAt)} · ${order.source === 'manual' ? t('Saisie manuelle', 'Added manually') : t('Page de vente', 'Sales page')}`}
      />

      {order.customer?.isBlocked && (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {t('Ce client est bloqué. Vérifiez avant d’expédier.', 'This customer is blocked. Check before shipping.')}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {/* Produit digital : pas d'appel ni d'expédition, mais accès, lien de paiement, téléchargements. */}
          {!physical && <DigitalActions order={order} canUpdate={canUpdate} />}
          {/* Actions rapides */}
          {physical && ((canUpdate && order.allowedTransitions.length > 0) || order.customerPhone) && (
            <Card>
              <div className="space-y-3 p-4">
                {order.customerPhone && <ContactButtons storeId={storeId} orderId={order.id} phone={order.customerPhone} waUrl={whatsappUrl(order, order.items, store?.name)} className="[&>a]:flex-1 sm:[&>a]:flex-none" />}
                {order.kind !== 'digital' && <AgencyCopyButton orders={[order]} className="w-full sm:w-auto" />}
                {canUpdate && <StatusActions order={order} transitions={order.allowedTransitions} className="[&>button]:flex-1 sm:[&>button]:flex-none" />}
              </div>
            </Card>
          )}

          <Card title={t('Articles', 'Items')}>
            <ul className="divide-y divide-line">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {i.productId ? (
                        <Link to={`/stores/${storeId}/products/${i.productId}`} className="hover:underline">
                          {i.name}
                        </Link>
                      ) : (
                        i.name
                      )}
                    </p>
                    <p className="text-[13px] text-muted">
                      {i.variantName && `${i.variantName} · `}
                      {i.quantity} × {money(i.unitPrice, order.currency)}
                    </p>
                  </div>
                  <p className="tabular font-medium">{money(i.total, order.currency)}</p>
                </li>
              ))}
            </ul>
            <dl className="tabular mt-3 space-y-1.5 border-t border-line pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">{t('Sous-total', 'Subtotal')}</dt>
                <dd>{money(order.subtotal, order.currency)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted">
                    {t('Remise', 'Discount')}
                    {order.promoCode ? ` (${order.promoCode})` : ''}
                  </dt>
                  <dd className="text-emerald-700 dark:text-emerald-400">−{money(order.discount, order.currency)}</dd>
                </div>
              )}
              {physical && (
                <div className="flex justify-between">
                  <dt className="text-muted">
                    {t('Livraison', 'Delivery')}
                    {order.zone ? ` (${order.zone.name})` : ''}
                  </dt>
                  <dd>{order.shippingFee > 0 ? money(order.shippingFee, order.currency) : t('Offerte', 'Free')}</dd>
                </div>
              )}
              <div className="flex justify-between pt-1.5 text-base font-semibold">
                <dt>{t('Total', 'Total')}</dt>
                <dd>{money(order.total, order.currency)}</dd>
              </div>
              {order.poChargedAmount != null && order.poChargedCurrency && order.poChargedCurrency !== order.currency && (
                <div className="flex justify-between">
                  <dt className="text-muted">{t('Payé par le client', 'Paid by the customer')}</dt>
                  <dd className="tabular">{money(order.poChargedAmount, order.poChargedCurrency)}</dd>
                </div>
              )}
              {order.storeTotal != null && order.storeCurrency && order.poChargedCurrency !== order.storeCurrency && (
                <div className="flex justify-between">
                  <dt className="text-muted">{t(`Équivalent en ${currencyLabel(order.storeCurrency)} (devise de la boutique)`, `Equivalent in ${currencyLabel(order.storeCurrency)} (store currency)`)}</dt>
                  <dd className="tabular">≈ {money(order.storeTotal, order.storeCurrency)}</dd>
                </div>
              )}
              {order.storeTotal != null && (
                <p className="pt-1 text-[12px] whitespace-normal text-muted">
                  {order.poChargedCurrency === order.storeCurrency
                    ? t(
                        `Ce produit est vendu en ${currencyLabel(order.currency)}. Le client a payé en ${currencyLabel(order.storeCurrency ?? '')} : c'est ce montant qui compte dans tes statistiques et ton portefeuille.`,
                        `This product is sold in ${currencyLabel(order.currency)}. The customer paid in ${currencyLabel(order.storeCurrency ?? '')}: this amount counts in your stats and wallet.`,
                      )
                    : t(
                        `Ce produit est vendu en ${currencyLabel(order.currency)}. Dans tes statistiques et ton portefeuille, cette vente est comptée en ${currencyLabel(order.storeCurrency ?? '')} au taux du jour de la commande.`,
                        `This product is sold in ${currencyLabel(order.currency)}. In your stats and wallet, this sale is counted in ${currencyLabel(order.storeCurrency ?? '')} at the exchange rate of the order day.`,
                      )}
                </p>
              )}
            </dl>
          </Card>

          <Card title={t('Historique', 'History')}>
            {canUpdate && <NoteForm orderId={order.id} />}
            <Timeline events={order.events} />
          </Card>
        </div>

        <div className="space-y-4">
          {physical && <AssignmentCard order={order} />}
          <Card
            title={t('Client', 'Customer')}
            actions={
              canUpdate && (
                <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
                  <Pencil className="size-3.5" /> {t('Modifier', 'Edit')}
                </Button>
              )
            }
          >
            <p className="font-medium">{order.customerName ?? '-'}</p>
            <p className="tabular text-sm text-muted">{prettyPhone(order.customerPhone)}</p>
            {order.customerEmail && <p className="text-sm text-muted">{order.customerEmail}</p>}
            {order.customer && (
              <>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge>
                    {order.customer.ordersCount} {order.customer.ordersCount > 1 ? t('commandes', 'orders') : t('commande', 'order')}
                  </Badge>
                  {order.customer.deliveredCount > 0 && (
                    <Badge tone="green">
                      {order.customer.deliveredCount} {order.customer.deliveredCount > 1 ? t('livrées', 'delivered') : t('livrée', 'delivered')}
                    </Badge>
                  )}
                  {order.customer.returnedCount > 0 && (
                    <Badge tone="orange">
                      {order.customer.returnedCount} {order.customer.returnedCount > 1 ? t('retours', 'returns') : t('retour', 'return')}
                    </Badge>
                  )}
                  {order.customer.isBlocked && <Badge tone="red">{t('Bloqué', 'Blocked')}</Badge>}
                </div>
                {canSeeCustomers && <Link to={`/stores/${storeId}/customers/${order.customer.id}`} className="mt-3 inline-flex items-center gap-0.5 text-sm font-medium text-accent hover:underline">
                  {t('Voir l’historique', 'View history')} <ChevronRight className="size-4" />
                </Link>}
              </>
            )}
            {physical && (
              <div className="mt-4 border-t border-line pt-4">
                <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
                  <MapPin className="size-3.5" /> {t('Adresse de livraison', 'Delivery address')}
                </p>
                <p className="mt-1 text-sm">{[order.address, order.city].filter(Boolean).join(', ') || '-'}</p>
                {order.zone && (
                  <p className="text-[13px] text-muted">
                    {t('Zone :', 'Zone:')} {order.zone.name}
                    {order.zone.etaLabel ? ` · ${order.zone.etaLabel}` : ''}
                  </p>
                )}
              </div>
            )}
            {(order.courier || order.trackingNumber) && (
              <div className="mt-4 border-t border-line pt-4">
                <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
                  <Truck className="size-3.5" /> {t('Expédition', 'Shipping')}
                </p>
                <p className="mt-1 text-sm">{order.courier ?? '-'}</p>
                {order.trackingNumber && (
                  <p className="text-[13px] text-muted">
                    {t('Suivi :', 'Tracking:')} {order.trackingNumber}
                  </p>
                )}
              </div>
            )}
            {order.customerNote && (
              <div className="mt-4 border-t border-line pt-4">
                <p className="text-[13px] font-medium text-muted">{t('Note du client', 'Customer note')}</p>
                <p className="mt-1 text-sm whitespace-pre-line">{order.customerNote}</p>
              </div>
            )}
            {!!order.metadata?.customFields?.length && (
              <div className="mt-4 border-t border-line pt-4">
                <p className="text-[13px] font-medium text-muted">{t('Informations complémentaires', 'Additional details')}</p>
                <dl className="mt-1 space-y-1 text-sm">
                  {order.metadata.customFields.map((f) => (
                    <div key={f.key} className="flex flex-wrap gap-x-2">
                      <dt className="text-muted">
                        {f.label}
                        {t(' :', ':')}
                      </dt>
                      <dd className="font-medium whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </Card>

          <PaymentCard order={order} canEdit={canEditPayment} />

          {canSeeCosts && physical && <CostsCard key={`${order.id}-${order.deliveryCost}-${order.returnCost}`} order={order} storeId={storeId} />}

          <VisitorCard order={order} />

          {(order.utmSource || order.utmCampaign) && (
            <Card title={t('Campagne', 'Campaign')}>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {order.utmSource && <Stat label={t('Source', 'Source')} value={order.utmSource} />}
                {order.utmMedium && <Stat label={t('Support', 'Medium')} value={order.utmMedium} />}
                {order.utmCampaign && <Stat label={t('Campagne', 'Campaign')} value={order.utmCampaign} />}
              </dl>
            </Card>
          )}
        </div>
      </div>

      <EditDialog order={order} open={editing} onClose={() => setEditing(false)} />
    </>
  )
}

/** Fiche d'une commande digitale : renvoyer l'accès, copier le lien, relancer le paiement, historique des téléchargements. */
function DigitalActions({ order, canUpdate }: { order: Order; canUpdate: boolean }) {
  const { storeId } = useCurrentStore()
  const toast = useToast()
  const qc = useQueryClient()
  const extra = order as Order & { customerUrl?: string; downloads?: { at: string }[]; accessOpenedAt?: string | null }
  const [email, setEmail] = useState(order.customerEmail ?? '')
  const [open, setOpen] = useState(false)
  const paid = order.paymentStatus === 'paid'
  const resend = useMutation({
    mutationFn: () => api.post<{ email: string }>(`/stores/${storeId}/orders/${order.id}/resend-access`, { email: email.trim() || undefined }),
    onSuccess: (r) => {
      toast.success(t(`Accès renvoyé à ${r.email}`, `Access resent to ${r.email}`))
      setOpen(false)
      void qc.invalidateQueries({ queryKey: ['store', storeId] })
    },
    onError: (e) => toast.error(e),
  })
  const payLink = useMutation({
    mutationFn: () => api.post<{ emailed: boolean }>(`/stores/${storeId}/orders/${order.id}/send-payment-link`, { email: true }),
    onSuccess: (r) => toast.success(r.emailed ? t('Lien de paiement envoyé par email', 'Payment link sent by email') : t('Pas d’email pour ce client', 'No email for this customer')),
    onError: (e) => toast.error(e),
  })
  // Lien d'accès partagé par le vendeur : la page (fermée quelques minutes après le premier accès) est rouverte.
  const reopen = () => api.post(`/stores/${storeId}/orders/${order.id}/reopen-access`).then(() => void qc.invalidateQueries({ queryKey: ['store', storeId, 'orders', 'detail', order.id] })).catch(() => null)
  const copy = async () => {
    if (!extra.customerUrl) return
    if (paid) await reopen()
    await navigator.clipboard?.writeText(extra.customerUrl)
    toast.success(paid ? t('Lien d’accès copié', 'Access link copied') : t('Lien de paiement copié', 'Payment link copied'))
  }
  const phone = order.customerPhone?.replace(/\D/g, '')
  const cl = customerLang(order.customerPhone)
  const waText = paid
    ? ct(cl, `Bonjour, voici votre accès à votre commande ${order.orderNumber} : ${extra.customerUrl}`, `Hello, here is your access to your order ${order.orderNumber}: ${extra.customerUrl}`)
    : ct(
        cl,
        `Bonjour, votre commande ${order.orderNumber} vous attend. Vous pouvez finaliser votre paiement ici : ${extra.customerUrl}`,
        `Hello, your order ${order.orderNumber} is waiting for you. You can complete your payment here: ${extra.customerUrl}`,
      )
  const wa = phone && extra.customerUrl ? `https://wa.me/${phone}?text=${encodeURIComponent(waText)}` : null
  const downloads = extra.downloads ?? []
  return (
    <Card>
      <div className="space-y-3 p-4">
        {canUpdate && (
          <div className="flex flex-wrap gap-2">
            {paid ? (
              <Button variant="primary" onClick={() => setOpen(true)}>{t('Renvoyer l’accès', 'Resend access')}</Button>
            ) : order.paymentStatus !== 'refunded' && order.customerEmail ? (
              <Button variant="primary" loading={payLink.isPending} onClick={() => payLink.mutate()}>{t('Relancer le paiement par email', 'Send a payment reminder by email')}</Button>
            ) : null}
            {wa && (
              <a href={wa} target="_blank" rel="noopener" onClick={() => paid && void reopen()} className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-2">
                <Send className="size-4" /> WhatsApp
              </a>
            )}
            <Button onClick={() => void copy()}>{paid ? t('Copier le lien d’accès', 'Copy access link') : t('Copier le lien de paiement', 'Copy payment link')}</Button>
          </div>
        )}
        {paid && (
          <p className="text-sm text-muted">
            {downloads.length
              ? t(
                  `Téléchargé ${downloads.length} fois, dernière fois le ${dateTime(downloads[0]!.at)}.`,
                  `Downloaded ${downloads.length} ${downloads.length > 1 ? 'times' : 'time'}, last on ${dateTime(downloads[0]!.at)}.`,
                )
              : t(
                  'Pas encore téléchargé. Si le client dit ne rien avoir reçu, renvoie l’accès ou envoie-lui le lien par WhatsApp.',
                  'Not downloaded yet. If the customer says they got nothing, resend the access or send them the link on WhatsApp.',
                )}
          </p>
        )}
        {paid && extra.accessOpenedAt && (
          <p className="text-sm text-muted">
            {Date.now() - new Date(extra.accessOpenedAt).getTime() > 5 * 60_000
              ? t(
                  `Page d’accès ouverte le ${dateTime(extra.accessOpenedAt)}, maintenant fermée : le client peut recevoir son produit par email. Renvoyer l’accès, copier le lien ou l’envoyer sur WhatsApp la rouvre 5 minutes.`,
                  `Access page opened on ${dateTime(extra.accessOpenedAt)}, now closed: the customer can get the product by email. Resending the access, copying the link or sending it on WhatsApp reopens it for 5 minutes.`,
                )
              : t(`Page d’accès ouverte le ${dateTime(extra.accessOpenedAt)} (5 minutes).`, `Access page opened on ${dateTime(extra.accessOpenedAt)} (5 minutes).`)}
          </p>
        )}
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('Renvoyer l’accès au produit', 'Resend product access')}
        size="sm"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>{t('Annuler', 'Cancel')}</Button>
            <Button variant="primary" loading={resend.isPending} onClick={() => resend.mutate()}>{t('Renvoyer', 'Resend')}</Button>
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
    </Card>
  )
}

const DEVICE_LABEL = lmap<string>({ mobile: ['Téléphone', 'Phone'], tablet: ['Tablette', 'Tablet'], desktop: ['Ordinateur', 'Computer'] })
const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '')
  } catch {
    return u
  }
}

/** D'où vient le client : pays et ville de la visite, appareil, pays du numéro, première visite, nombre de visites. */
function VisitorCard({ order }: { order: Order }) {
  const i = order.insights
  if (!i) return null
  const where = [i.city, i.region].filter(Boolean).join(', ')
  const device = [i.device ? (DEVICE_LABEL[i.device] ?? i.device) : null, i.os, i.browser].filter(Boolean).join(' · ')
  const source = i.firstUtm?.source ? [i.firstUtm.source, i.firstUtm.medium, i.firstUtm.campaign].filter(Boolean).join(' · ') : i.firstReferrer ? hostOf(i.firstReferrer) : null
  const phoneElsewhere = i.phoneCountry && i.country && i.phoneCountry !== i.country
  if (!i.country && !device && !i.phoneCountry && !i.firstSeenAt) return null
  return (
    <Card title={t('Origine du client', 'Customer origin')}>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        {i.country && (
          <div className="col-span-2">
            <Stat label={t('Pays (connexion)', 'Country (connection)')} value={place(i.country)} sub={where || undefined} />
          </div>
        )}
        {i.phoneCountry && <Stat label={t('Pays du numéro', 'Phone country')} value={place(i.phoneCountry)} />}
        {device && (
          <div className="col-span-2">
            <Stat label={t('Appareil', 'Device')} value={device} />
          </div>
        )}
        {i.firstSeenAt && <Stat label={t('Première visite', 'First visit')} value={dateTime(i.firstSeenAt)} />}
        <Stat label={t('Visites', 'Visits')} value={i.visits > 1 ? t(`${i.visits} visites, ${i.pageViews} pages vues`, `${i.visits} visits, ${i.pageViews} page views`) : t(`1 visite, ${i.pageViews} ${i.pageViews > 1 ? 'pages vues' : 'page vue'}`, `1 visit, ${i.pageViews} page view${i.pageViews > 1 ? 's' : ''}`)} />
        {source && (
          <div className="col-span-2">
            <Stat label={t('Arrivé par', 'Came from')} value={source} />
          </div>
        )}
      </dl>
      {phoneElsewhere && (
        <p className="mt-3 flex items-start gap-2 rounded-md bg-amber-50 px-2.5 py-2 text-[12.5px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {t(`Numéro de ${countryName(i.phoneCountry!)}, connexion depuis ${countryName(i.country!)} : client en voyage, VPN, ou numéro d’un proche. Vérifie à l’appel.`, `Number from ${countryName(i.phoneCountry!)}, connection from ${countryName(i.country!)}: travelling customer, VPN, or a relative's number. Check when you call.`)}
        </p>
      )}
    </Card>
  )
}
