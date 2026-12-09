/**
 * Super admin : demandes de retrait des boutiques (vérifier, valider, marquer versé, refuser)
 * et réglages du portefeuille (délai avant retrait, minimum, commission par formule).
 */
import { Pager } from '@/components/Pager'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Copy, Send, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, EmptyState, ErrorState, Input, ListSkeleton, Segmented } from '@/components/ui'
import { api } from '@/lib/api'
import { lmap, t } from '@/lib/i18n'
import { money, relative } from '@/lib/format'
import { W_STATUS } from '../Finances'

type Row = {
  id: number
  storeId: string
  storeName: string
  storeSlug: string
  owner: string | null
  amount: number
  currency: string
  phone: string
  network: string
  country: string
  holderName: string | null
  status: keyof typeof W_STATUS
  reference: string | null
  reason: string | null
  createdAt: string
  paidAt: string | null
  balance: { available: number; pending: number; earned: number; withdrawn: number }
}
type Config = { holdDays: number; minWithdrawal: number; commission: Record<'free' | 'starter' | 'pro' | 'business', number> }
const PLAN_NAME = lmap({ free: ['Gratuite', 'Free'], starter: ['Starter', 'Starter'], pro: ['Pro', 'Pro'], business: ['Business', 'Business'] })

export default function AdminWithdrawals() {
  const [status, setStatus] = useState<'open' | 'paid' | 'rejected' | 'all'>('open')
  const qc = useQueryClient()
  const toast = useToast()
  const [page, setPage] = useState(1)
  useEffect(() => setPage(1), [status])
  const q = useQuery({ queryKey: ['admin', 'withdrawals', status, page], queryFn: () => api.get<{ data: Row[]; total: number; page: number; pageSize: number }>('/admin/withdrawals', { status, page }), placeholderData: (prev) => prev })
  const act = useMutation({
    mutationFn: (v: { id: number; action: 'approve' | 'paid' | 'reject' | 'failed'; reference?: string; reason?: string }) => api.post(`/admin/withdrawals/${v.id}/${v.action}`, { reference: v.reference, reason: v.reason }),
    onSuccess: (_, v) => {
      toast.success(v.action === 'approve' ? t('Retrait validé : à envoyer', 'Withdrawal approved: ready to send') : v.action === 'paid' ? t('Retrait marqué versé, le vendeur est prévenu', 'Withdrawal marked as paid, the seller has been notified') : t('Retrait refusé, montant rendu au vendeur', 'Withdrawal rejected, amount returned to the seller'))
      void qc.invalidateQueries({ queryKey: ['admin', 'withdrawals'] })
    },
    onError: (e) => toast.error(e),
  })
  const copy = (s: string) => void navigator.clipboard?.writeText(s).then(() => toast.success(t('Copié', 'Copied')))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('Retraits', 'Withdrawals')}</h1>
          <p className="text-sm text-muted">{t('Demandes des boutiques à portefeuille : vérifier, valider, envoyer, puis marquer versé.', 'Requests from wallet stores: check, approve, send, then mark as paid.')}</p>
        </div>
        <Segmented
          label={t('Statut', 'Status')}
          value={status}
          onChange={setStatus}
          options={[
            { value: 'open', label: t('À traiter', 'To handle') },
            { value: 'paid', label: t('Versés', 'Paid') },
            { value: 'rejected', label: t('Refusés', 'Rejected') },
            { value: 'all', label: t('Tous', 'All') },
          ]}
        />
      </div>

      {q.error && !q.data ? (
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      ) : q.isPending ? (
        <ListSkeleton rows={3} />
      ) : !q.data.data.length ? (
        <EmptyState icon={<Check className="size-5" />} title={status === 'open' ? t('Rien à traiter', 'Nothing to handle') : t('Aucun retrait', 'No withdrawals')} description={status === 'open' ? t('Les nouvelles demandes arrivent ici (et en notification).', 'New requests show up here (and as a notification).') : t('Aucun retrait dans cette liste.', 'No withdrawals in this list.')} />
      ) : (
        <ul className="space-y-3">
          {q.data.data.map((w) => (
            <li key={w.id} className="rounded-xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="tabular text-xl font-semibold">{money(Number(w.amount), w.currency)}</p>
                  <p className="text-sm">
                    <strong>{w.storeName}</strong> <span className="text-muted">· {w.owner ?? t('propriétaire inconnu', 'unknown owner')} · {relative(w.createdAt)}</span>
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                    <span>
                      {w.network} · {w.country}
                    </span>
                    <button type="button" onClick={() => copy(w.phone.replace(/\s/g, ''))} className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[13px] hover:bg-line" title={t('Copier le numéro', 'Copy the number')}>
                      {w.phone} <Copy className="size-3" />
                    </button>
                    {w.holderName && <span className="text-muted">{t('titulaire', 'holder')} : {w.holderName}</span>}
                  </p>
                  <p className="mt-1 text-[12.5px] text-muted">
                    {t(`Solde de la boutique : ${money(w.balance.available, w.currency)} disponible, ${money(w.balance.pending, w.currency)} en attente, ${money(w.balance.earned, w.currency)} gagné au total`, `Store balance: ${money(w.balance.available, w.currency)} available, ${money(w.balance.pending, w.currency)} pending, ${money(w.balance.earned, w.currency)} earned in total`)}
                  </p>
                  {(w.reference || w.reason) && <p className="mt-1 text-[12.5px] text-muted">{w.reference ? `${t('Référence', 'Reference')} : ${w.reference}` : `${t('Motif', 'Reason')} : ${w.reason}`}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge tone={W_STATUS[w.status].tone}>{W_STATUS[w.status].label}</Badge>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {w.status === 'pending' && (
                      <Button size="sm" variant="primary" loading={act.isPending} onClick={() => act.mutate({ id: w.id, action: 'approve' })}>
                        <Check className="size-3.5" /> {t('Valider', 'Approve')}
                      </Button>
                    )}
                    {(w.status === 'approved' || w.status === 'processing') && (
                      <Button
                        size="sm"
                        variant="primary"
                        loading={act.isPending}
                        onClick={() => {
                          const reference = window.prompt(t(`Envoyé ${money(Number(w.amount), w.currency)} sur ${w.network} ${w.phone} ? Référence du transfert (facultatif) :`, `Sent ${money(Number(w.amount), w.currency)} to ${w.network} ${w.phone}? Transfer reference (optional):`), '')
                          if (reference !== null) act.mutate({ id: w.id, action: 'paid', reference })
                        }}
                      >
                        <Send className="size-3.5" /> {t('Marquer versé', 'Mark as paid')}
                      </Button>
                    )}
                    {['pending', 'approved', 'processing'].includes(w.status) && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const reason = window.prompt(t('Motif du refus (le vendeur le verra) :', 'Reason for rejection (the seller will see it):'), '')
                          if (reason !== null) act.mutate({ id: w.id, action: w.status === 'pending' ? 'reject' : 'failed', reason })
                        }}
                      >
                        <X className="size-3.5" /> {w.status === 'pending' ? t('Refuser', 'Reject') : t('Échec d’envoi', 'Send failed')}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {q.data && <Pager page={q.data.page} pageSize={q.data.pageSize} total={q.data.total} onPage={setPage} unit={t('retraits', 'withdrawals')} />}

      <ConfigCard />
    </div>
  )
}

function ConfigCard() {
  const qc = useQueryClient()
  const toast = useToast()
  const q = useQuery({ queryKey: ['admin', 'wallet-config'], queryFn: () => api.get<Config>('/admin/wallet/config') })
  const [draft, setDraft] = useState<Config | null>(null)
  const c = draft ?? q.data
  const save = useMutation({
    mutationFn: (v: Config) => api.put<Config>('/admin/wallet/config', v),
    onSuccess: () => (toast.success(t('Réglages du portefeuille enregistrés', 'Wallet settings saved')), setDraft(null), void qc.invalidateQueries({ queryKey: ['admin', 'wallet-config'] })),
    onError: (e) => toast.error(e),
  })
  if (!c) return null
  const set = (patch: Partial<Config>) => setDraft({ ...c, ...patch })
  return (
    <Card collapsible defaultOpen={false} title={t('Réglages du portefeuille', 'Wallet settings')} summary={t(`Délai ${c.holdDays} j · minimum ${money(c.minWithdrawal, 'XOF')} · commission ${c.commission.free} / ${c.commission.starter} / ${c.commission.pro} / ${c.commission.business} %`, `Hold ${c.holdDays} d · minimum ${money(c.minWithdrawal, 'XOF')} · commission ${c.commission.free} / ${c.commission.starter} / ${c.commission.pro} / ${c.commission.business}%`)}>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label={t('Délai avant retrait', 'Hold before withdrawal')} type="number" min={0} max={60} value={c.holdDays} onChange={(e) => set({ holdDays: Number(e.target.value) })} suffix={t('jours', 'days')} hint={t('Protège contre les remboursements et la fraude.', 'Protects against refunds and fraud.')} />
          <Input label={t('Retrait minimum', 'Minimum withdrawal')} type="number" min={0} value={c.minWithdrawal} onChange={(e) => set({ minWithdrawal: Number(e.target.value) })} suffix="FCFA" />
        </div>
        <div>
          <p className="mb-2 text-[13px] font-medium">{t('Commission par formule', 'Commission per plan')}</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(Object.keys(PLAN_NAME) as (keyof typeof PLAN_NAME)[]).map((k) => (
              <Input key={k} label={PLAN_NAME[k]} type="number" min={0} max={50} step="0.5" value={c.commission[k]} onChange={(e) => set({ commission: { ...c.commission, [k]: Number(e.target.value) } })} suffix="%" />
            ))}
          </div>
          <p className="mt-1.5 text-[12px] text-muted">{t('Une commission propre peut être fixée boutique par boutique (Super admin, Boutiques).', 'A specific commission can be set store by store (Super admin, Stores).')}</p>
        </div>
        <div className="flex justify-end">
          <Button variant="primary" disabled={!draft} loading={save.isPending} onClick={() => draft && save.mutate(draft)}>
            {t('Enregistrer', 'Save')}
          </Button>
        </div>
      </div>
    </Card>
  )
}
