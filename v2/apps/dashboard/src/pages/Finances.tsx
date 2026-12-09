/**
 * Finances (boutiques de produits digitaux) : portefeuille alimenté par les ventes encaissées par Zuri,
 * demandes de retrait vers Mobile Money, suivi des retraits et historique des mouvements.
 */
import { Pager } from '@/components/Pager'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDownToLine, Check, Clock, Info, Wallet, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, EmptyState, ErrorState, Input, PageHeader, Select, Skeleton, Textarea } from '@/components/ui'
import { useCan, useCurrentStore } from '@/hooks/auth'
import { api } from '@/lib/api'
import { lmap, t } from '@/lib/i18n'
import { money, relative } from '@/lib/format'
import type { Tone } from '@/lib/labels'

type Entry = { id: number; type: 'sale' | 'commission' | 'refund' | 'withdrawal' | 'withdrawal_reversal' | 'adjustment'; amount: number; currency: string; note: string | null; availableAt: string; createdAt: string; orderId: string | null; orderNumber: string | null }
type Withdrawal = { id: number; amount: number; currency: string; phone: string; network: string; country: string; holderName: string | null; status: 'pending' | 'approved' | 'processing' | 'paid' | 'rejected' | 'failed' | 'cancelled'; reference: string | null; reason: string | null; createdAt: string; paidAt: string | null }
type WalletData =
  | { enabled: false; currency: string; requestedAt?: string | null }
  | {
      enabled: true
      currency: string
      available: number
      pending: number
      earned: number
      withdrawn: number
      commissionPct: number
      holdDays: number
      minWithdrawal: number
      payoutTo: { phone: string; network: string; country: string; name?: string } | null
      entries: Entry[]
      entriesTotal: number
      page: number
      pageSize: number
      withdrawals: Withdrawal[]
    }

/** Libellé relu dans la langue courante à chaque lecture (getter). */
const ws = (fr: string, en: string, tone: Tone) => ({
  get label() {
    return t(fr, en)
  },
  tone,
})
export const W_STATUS: Record<Withdrawal['status'], { label: string; tone: Tone }> = {
  pending: ws('En attente de validation', 'Awaiting approval', 'amber'),
  approved: ws('Validé, envoi en cours', 'Approved, sending', 'blue'),
  processing: ws('Envoi en cours', 'Sending', 'blue'),
  paid: ws('Versé', 'Paid', 'green'),
  rejected: ws('Refusé', 'Rejected', 'red'),
  failed: ws('Échoué', 'Failed', 'red'),
  cancelled: ws('Annulé', 'Canceled', 'neutral'),
}
const ENTRY_LABEL = lmap<Entry['type']>({ sale: ['Vente', 'Sale'], commission: ['Commission Zuri', 'Zuri commission'], refund: ['Remboursement', 'Refund'], withdrawal: ['Retrait', 'Withdrawal'], withdrawal_reversal: ['Retrait rendu', 'Withdrawal returned'], adjustment: ['Ajustement', 'Adjustment'] })

/** Réseaux Mobile Money par pays (liste courte, champ libre sinon). */
export const NETWORKS: Record<string, string[]> = {
  BJ: ['MTN', 'Moov', 'Celtiis'],
  CI: ['Orange', 'MTN', 'Moov', 'Wave'],
  SN: ['Orange', 'Wave', 'Free'],
  TG: ['Moov (Flooz)', 'Mixx by Yas'],
  BF: ['Orange', 'Moov'],
  ML: ['Orange', 'Moov'],
  NE: ['Airtel', 'Moov'],
  CM: ['MTN', 'Orange'],
  GN: ['Orange', 'MTN'],
  CD: ['M-Pesa', 'Orange', 'Airtel'],
}
const COUNTRY_NAME: Record<string, string> = lmap({ BJ: ['Bénin', 'Benin'], CI: ['Côte d’Ivoire', 'Ivory Coast'], SN: ['Sénégal', 'Senegal'], TG: ['Togo', 'Togo'], BF: ['Burkina Faso', 'Burkina Faso'], ML: ['Mali', 'Mali'], NE: ['Niger', 'Niger'], CM: ['Cameroun', 'Cameroon'], GN: ['Guinée', 'Guinea'], CD: ['RD Congo', 'DR Congo'] })

export default function Finances() {
  const { storeId, store } = useCurrentStore()
  const canManage = useCan('payments.manage')
  const [page, setPage] = useState(1)
  const q = useQuery({ queryKey: ['store', storeId, 'wallet', page], queryFn: () => api.get<WalletData>(`/stores/${storeId}/wallet`, { page }), enabled: canManage, placeholderData: (prev) => prev })
  const [asking, setAsking] = useState(false)
  const d = q.data
  const cur = d?.currency ?? store?.currency ?? 'XOF'

  if (!canManage) return <EmptyState icon={<Wallet className="size-5" />} title={t('Accès réservé', 'Restricted access')} description={t('Seuls le propriétaire et les personnes qui gèrent les paiements voient les finances.', 'Only the owner and people who manage payments can see finances.')} />
  if (q.error && !d) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />

  return (
    <>
      <PageHeader
        title={t('Portefeuille', 'Wallet')}
        description={t('Votre argent encaissé par Zuri, et vos retraits vers Mobile Money.', 'Your money collected by Zuri, and your withdrawals to Mobile Money.')}
        actions={
          d?.enabled ? (
            <Button variant="primary" onClick={() => setAsking(true)} disabled={d.available < d.minWithdrawal || d.withdrawals.some((w) => ['pending', 'approved', 'processing'].includes(w.status))}>
              <ArrowDownToLine className="size-4" /> {t('Demander un retrait', 'Request a withdrawal')}
            </Button>
          ) : undefined
        }
      />
      {!d ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : !d.enabled ? (
        <Card>
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-accent/10 text-accent">
              <Wallet className="size-6" />
            </span>
            <h2 className="text-lg font-semibold">{t('Encaissez sans compte de paiement', 'Get paid without a payment account')}</h2>
            <p className="max-w-lg text-sm text-muted">{t('Avec le portefeuille Zuri, vos clients paient par Mobile Money sans que vous ayez à ouvrir un compte chez un prestataire. Votre argent s’accumule ici et vous demandez un retrait vers votre numéro quand vous voulez.', 'With the Zuri wallet, your customers pay by Mobile Money without you having to open an account with a provider. Your money builds up here and you request a withdrawal to your number whenever you want.')}</p>
            <p className="text-sm text-muted">{t('Le portefeuille s’ouvre sur demande : envoyez la vôtre ci-dessous, l’équipe Zuri la reçoit directement.', 'The wallet opens on request: send yours below, the Zuri team gets it directly.')}</p>
            <ActivationRequest storeId={storeId} requestedAt={d.requestedAt ?? null} />
          </div>
        </Card>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label={t('Disponible', 'Available')} value={money(d.available, cur)} hint={d.available < d.minWithdrawal ? t(`Retrait possible dès ${money(d.minWithdrawal, cur)}`, `Withdrawal possible from ${money(d.minWithdrawal, cur)}`) : t('Retirable maintenant', 'Ready to withdraw')} strong />
            <Stat label={t('En attente', 'Pending')} value={money(d.pending, cur)} hint={t(`Disponible ${d.holdDays} jour${d.holdDays > 1 ? 's' : ''} après chaque vente`, `Available ${d.holdDays} day${d.holdDays > 1 ? 's' : ''} after each sale`)} icon={<Clock className="size-3.5" />} />
            <Stat label={t('Total gagné', 'Total earned')} value={money(d.earned, cur)} hint={t(`Après commission de ${d.commissionPct} %`, `After ${d.commissionPct}% commission`)} />
            <Stat label={t('Retiré', 'Withdrawn')} value={money(d.withdrawn, cur)} hint={t('Versé ou en cours', 'Paid or in progress')} />
          </div>

          <p className="flex items-start gap-2 rounded-lg bg-surface-2 px-3 py-2.5 text-[13px] text-muted">
            <Info className="mt-0.5 size-4 shrink-0" />
            {t(
              `Chaque vente payée en ligne arrive ici, moins la commission Zuri de ${d.commissionPct} % (selon votre formule). Elle devient retirable après ${d.holdDays} jour${d.holdDays > 1 ? 's' : ''}, le temps de couvrir un éventuel remboursement. Un retrait est vérifié puis envoyé sur votre Mobile Money.`,
              `Each sale paid online lands here, minus the ${d.commissionPct}% Zuri commission (based on your plan). It can be withdrawn after ${d.holdDays} day${d.holdDays > 1 ? 's' : ''}, to cover a possible refund. A withdrawal is checked, then sent to your Mobile Money.`,
            )}
          </p>

          <WithdrawalsCard list={d.withdrawals} storeId={storeId} />
          <Card collapsible title={t('Mouvements', 'Transactions')} summary={`${d.entriesTotal} ${d.entriesTotal > 1 ? t('mouvements', 'transactions') : t('mouvement', 'transaction')}`} description={t('Ventes, commissions, remboursements et retraits.', 'Sales, commissions, refunds and withdrawals.')}>
            {d.entries.length ? (
              <ul className="-my-2 divide-y divide-line">
                {d.entries.map((e) => {
                  const later = Date.parse(e.availableAt) > Date.now()
                  return (
                    <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div className="min-w-0">
                        <p className="font-medium">
                          {ENTRY_LABEL[e.type]}
                          {e.orderId && e.orderNumber && (
                            <Link to={`/stores/${storeId}/orders/${e.orderId}`} className="ml-1.5 font-normal text-accent hover:underline">
                              {e.orderNumber}
                            </Link>
                          )}
                        </p>
                        <p className="truncate text-[12.5px] text-muted">
                          {relative(e.createdAt)}
                          {e.note && e.type !== 'sale' ? ` · ${e.note}` : ''}
                          {later && e.type === 'sale' ? ` · ${t('disponible', 'available')} ${relative(e.availableAt)}` : ''}
                        </p>
                      </div>
                      <span className={cx('tabular shrink-0 font-semibold', Number(e.amount) < 0 ? 'text-muted' : 'text-emerald-600 dark:text-emerald-400')}>
                        {Number(e.amount) > 0 ? '+' : ''}
                        {money(Number(e.amount), e.currency)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted">{t('Pas encore de vente encaissée. Elles apparaîtront ici dès le premier paiement en ligne.', 'No sales collected yet. They will show up here after the first online payment.')}</p>
            )}
            <Pager page={d.page} pageSize={d.pageSize} total={d.entriesTotal} onPage={setPage} />
          </Card>
        </div>
      )}
      {asking && d?.enabled && <WithdrawDialog data={d} storeId={storeId} country={({ XAF: 'CM', GNF: 'GN', CDF: 'CD' } as Record<string, string>)[cur] ?? 'BJ'} onClose={() => setAsking(false)} />}
    </>
  )
}

/** Demande d'activation : envoyée directement dans les Messages du super admin (et par email), sans rien ouvrir. */
function ActivationRequest({ storeId, requestedAt }: { storeId: string; requestedAt: string | null }) {
  const qc = useQueryClient()
  const toast = useToast()
  const [note, setNote] = useState('')
  const send = useMutation({
    mutationFn: () => api.post<{ ok: true; already: boolean }>(`/stores/${storeId}/wallet/activation-request`, { note: note.trim() || undefined }),
    onSuccess: () => {
      toast.success(t('Demande envoyée : nous vous prévenons dès que le portefeuille est ouvert', 'Request sent: we will let you know as soon as the wallet is open'))
      void qc.invalidateQueries({ queryKey: ['store', storeId, 'wallet'] })
    },
    onError: (e) => toast.error(e),
  })
  if (requestedAt)
    return (
      <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
        <Check className="size-4 shrink-0" /> {t(`Demande envoyée ${relative(requestedAt)}. Nous vous prévenons dès que le portefeuille est ouvert.`, `Request sent ${relative(requestedAt)}. We will let you know as soon as the wallet is open.`)}
      </p>
    )
  return (
    <div className="w-full max-w-md space-y-2 text-left">
      <Textarea label={t('Un mot pour l’équipe', 'A note for the team')} optional rows={2} value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} placeholder={t('Ex. je vends des formations, environ 30 ventes par mois.', 'E.g. I sell courses, about 30 sales per month.')} />
      <div className="flex justify-center">
        <Button variant="primary" loading={send.isPending} onClick={() => send.mutate()}>
          {t('Demander l’activation', 'Request activation')}
        </Button>
      </div>
    </div>
  )
}

function Stat({ label, value, hint, strong, icon }: { label: string; value: string; hint?: string; strong?: boolean; icon?: React.ReactNode }) {
  return (
    <div className={cx('rounded-xl border p-4', strong ? 'border-accent/40 bg-accent/5' : 'border-line bg-surface')}>
      <p className="flex items-center gap-1.5 text-[13px] text-muted">
        {icon}
        {label}
      </p>
      <p className={cx('tabular mt-1 font-semibold tracking-tight', strong ? 'text-2xl' : 'text-xl')}>{value}</p>
      {hint && <p className="mt-0.5 text-[12px] text-muted">{hint}</p>}
    </div>
  )
}

function WithdrawalsCard({ list, storeId }: { list: Withdrawal[]; storeId: string }) {
  const qc = useQueryClient()
  const toast = useToast()
  const cancel = useMutation({
    mutationFn: (id: number) => api.post(`/stores/${storeId}/wallet/withdrawals/${id}/cancel`, {}),
    onSuccess: () => {
      toast.success(t('Retrait annulé : le montant est revenu dans votre portefeuille', 'Withdrawal canceled: the amount is back in your wallet'))
      void qc.invalidateQueries({ queryKey: ['store', storeId, 'wallet'] })
    },
    onError: (e) => toast.error(e),
  })
  return (
    <Card collapsible title={t('Retraits', 'Withdrawals')} summary={list[0] ? `${t('Dernier', 'Latest')} : ${money(Number(list[0].amount), list[0].currency)} · ${W_STATUS[list[0].status].label}` : t('Aucun retrait', 'No withdrawals')}>
      {list.length ? (
        <ul className="-my-2 divide-y divide-line">
          {list.map((w) => (
            <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div className="min-w-0">
                <p className="tabular font-semibold">{money(Number(w.amount), w.currency)}</p>
                <p className="text-[12.5px] text-muted">
                  {w.network} {w.phone} · {relative(w.createdAt)}
                  {w.reference ? ` · ${t('réf.', 'ref.')} ${w.reference}` : ''}
                  {w.reason ? ` · ${w.reason}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={W_STATUS[w.status].tone}>{W_STATUS[w.status].label}</Badge>
                {w.status === 'pending' && (
                  <Button size="sm" variant="ghost" loading={cancel.isPending} onClick={() => window.confirm(t('Annuler cette demande de retrait ?', 'Cancel this withdrawal request?')) && cancel.mutate(w.id)}>
                    <X className="size-3.5" /> {t('Annuler', 'Cancel')}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{t('Aucun retrait pour l’instant.', 'No withdrawals yet.')}</p>
      )}
    </Card>
  )
}

function WithdrawDialog({ data, storeId, country, onClose }: { data: Extract<WalletData, { enabled: true }>; storeId: string; country: string; onClose: () => void }) {
  const qc = useQueryClient()
  const toast = useToast()
  const prev = data.payoutTo
  const [c, setC] = useState(prev?.country ?? country)
  const nets = NETWORKS[c] ?? []
  const [network, setNetwork] = useState(prev?.network ?? nets[0] ?? '')
  const [phone, setPhone] = useState(prev?.phone ?? '')
  const [name, setName] = useState(prev?.name ?? '')
  const [amount, setAmount] = useState(String(Math.floor(data.available)))
  const n = Number(amount.replace(/\s/g, ''))
  const tooLow = n < data.minWithdrawal
  const tooHigh = n > data.available
  const send = useMutation({
    mutationFn: () => api.post(`/stores/${storeId}/wallet/withdrawals`, { amount: n, phone, network, country: c, holderName: name || undefined }),
    onSuccess: () => {
      toast.success(t('Demande envoyée : vous serez prévenu dès que l’argent est envoyé', 'Request sent: you will be notified as soon as the money is sent'))
      void qc.invalidateQueries({ queryKey: ['store', storeId, 'wallet'] })
      onClose()
    },
    onError: (e) => toast.error(e),
  })
  return (
    <Dialog
      open
      onClose={onClose}
      title={t('Demander un retrait', 'Request a withdrawal')}
      size="sm"
      footer={
        <>
          <Button onClick={onClose}>{t('Annuler', 'Cancel')}</Button>
          <Button variant="primary" loading={send.isPending} disabled={!n || tooLow || tooHigh || phone.replace(/\D/g, '').length < 8 || !network} onClick={() => send.mutate()}>
            {t('Demander', 'Request')} {n ? money(n, data.currency) : ''}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input
          label={t('Montant', 'Amount')}
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ''))}
          suffix={data.currency === 'XOF' || data.currency === 'XAF' ? 'FCFA' : data.currency}
          error={n && tooHigh ? `${t('Disponible', 'Available')} : ${money(data.available, data.currency)}` : n && tooLow ? `${t('Minimum', 'Minimum')} : ${money(data.minWithdrawal, data.currency)}` : undefined}
          hint={
            <button type="button" className="font-medium text-accent hover:underline" onClick={() => setAmount(String(Math.floor(data.available)))}>
              {t('Tout retirer', 'Withdraw all')} ({money(data.available, data.currency)})
            </button>
          }
        />
        <Select
          label={t('Pays', 'Country')}
          value={c}
          onChange={(e) => {
            setC(e.target.value)
            setNetwork(NETWORKS[e.target.value]?.[0] ?? '')
          }}
          options={Object.keys(NETWORKS).map((k) => ({ value: k, label: COUNTRY_NAME[k] ?? k }))}
        />
        <Select label={t('Réseau Mobile Money', 'Mobile Money network')} value={network} onChange={(e) => setNetwork(e.target.value)} options={nets.map((x) => ({ value: x, label: x }))} />
        <Input label={t('Numéro qui reçoit l’argent', 'Number receiving the money')} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+229 61 00 00 00" />
        <Input label={t('Nom du titulaire', 'Account holder name')} optional value={name} onChange={(e) => setName(e.target.value)} maxLength={120} hint={t('Le nom enregistré sur ce compte Mobile Money : il aide à vérifier le bon destinataire.', 'The name registered on this Mobile Money account: it helps confirm the right recipient.')} />
        <p className="text-[12px] text-muted">{t('Le montant est mis de côté tout de suite. Si le retrait ne peut pas être versé, il revient dans votre portefeuille.', 'The amount is set aside right away. If the withdrawal cannot be paid, it goes back to your wallet.')}</p>
      </div>
    </Dialog>
  )
}
