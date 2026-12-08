/**
 * Super admin: card payments through Whop subaccounts of Zuri (level 3). Requests to review (digital products only),
 * approve (Zuri creates the subaccount), reject with a reason, suspend; and the fee for new requests.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ExternalLink, Pause, Play, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, EmptyState, ErrorState, Input, ListSkeleton, Switch, Textarea } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { fdate } from './shared'

type Fee = { percent: number; fixedCents: number; minPriceCents: number }
type Item = {
  id: number
  storeId: string
  storeName: string
  storeSlug: string
  owner: { id: number; name: string; email: string } | null
  status: 'pending' | 'approved' | 'rejected' | 'suspended'
  productUrl: string
  socialUrl: string
  note: string | null
  fee: Fee
  termsAcceptedAt: string
  termsAcceptedIp: string | null
  rejectionReason: string | null
  accountId: string | null
  mode: 'sandbox' | 'live' | null
  kycStatus: string
  payoutsActive: boolean
  products: { digital: number; physical: number }
  createdAt: string
  reviewedAt: string | null
}
/** Admin settings as stored by the API (the seller-facing fee uses the shorter Fee shape). */
type Settings = { enabled: boolean; feePercent: number; feeFixedCents: number; minPriceCents: number }
type Data = { settings: Settings; platform: boolean; items: Item[] }

const STATUS: Record<Item['status'], { label: () => string; tone: 'amber' | 'green' | 'red' | 'neutral' }> = {
  pending: { label: () => t('À examiner', 'To review'), tone: 'amber' },
  approved: { label: () => t('Active', 'Active'), tone: 'green' },
  rejected: { label: () => t('Refusée', 'Rejected'), tone: 'neutral' },
  suspended: { label: () => t('Suspendue', 'Suspended'), tone: 'red' },
}
const KYC: Record<string, () => string> = {
  not_started: () => t('identité non vérifiée', 'identity not verified'),
  pending: () => t('vérification en cours', 'verification in progress'),
  approved: () => t('identité vérifiée', 'identity verified'),
  rejected: () => t('vérification refusée', 'verification refused'),
}
const feeText = (f: Fee) => `${f.percent} %${f.fixedCents ? ` + ${(f.fixedCents / 100).toFixed(2)} $` : ''}`

export default function AdminCardAccounts() {
  const toast = useToast()
  const qc = useQueryClient()
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['admin', 'card-accounts'], queryFn: () => api.get<Data>('/admin/whop-subaccounts') })
  const done = (msg: string) => () => (toast.success(msg), void qc.invalidateQueries({ queryKey: ['admin', 'card-accounts'] }))
  const approve = useMutation({ mutationFn: (id: number) => api.post(`/admin/whop-subaccounts/${id}/approve`) })
  const [reasonFor, setReasonFor] = useState<{ item: Item; kind: 'reject' | 'suspend' } | null>(null)
  const [reason, setReason] = useState('')
  const act = useMutation({
    mutationFn: (x: { id: number; kind: 'reject' | 'suspend' | 'reactivate'; reason: string }) =>
      x.kind === 'reject' ? api.post(`/admin/whop-subaccounts/${x.id}/reject`, { reason: x.reason }) : api.post(`/admin/whop-subaccounts/${x.id}/suspend`, { suspended: x.kind === 'suspend', reason: x.reason }),
  })
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <ListSkeleton />
  const pending = data.items.filter((i) => i.status === 'pending').length
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{t('Cartes via Zuri', 'Cards through Zuri')}</h1>
        <p className="mt-1 text-sm text-muted">{t('Vendeurs sans compte Stripe ni Whop : Zuri leur ouvre un sous-compte Whop, uniquement pour des produits digitaux, après ta validation.', 'Sellers without a Stripe or Whop account: Zuri opens a Whop subaccount for them, digital products only, after your approval.')}</p>
      </div>
      {!data.platform && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t('Le compte Whop de Zuri n’est pas branché : fais-le dans Réglages, « Abonnements par carte (Whop) ».', 'Zuri’s Whop account is not connected: do it in Settings, “Card subscriptions (Whop)”.')}</p>}
      <FeeSettings key={JSON.stringify(data.settings)} settings={data.settings} onSaved={done(t('Réglages enregistrés', 'Settings saved'))} />
      <Card title={pending ? t(`Demandes (${pending} à examiner)`, `Requests (${pending} to review)`) : t('Demandes', 'Requests')}>
        {data.items.length === 0 ? (
          <EmptyState title={t('Aucune demande pour le moment', 'No request yet')} />
        ) : (
          <ul className="divide-y divide-line">
            {data.items.map((i) => (
              <li key={i.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{i.storeName}</p>
                  <Badge tone={STATUS[i.status].tone}>{STATUS[i.status].label()}</Badge>
                  {i.mode === 'sandbox' && <Badge tone="neutral">test</Badge>}
                  {i.products.physical > 0 && <Badge tone="red">{t(`${i.products.physical} produit(s) physique(s)`, `${i.products.physical} physical product(s)`)}</Badge>}
                </div>
                <p className="text-[13px] text-muted">
                  {i.owner ? (
                    <Link className="hover:underline" to={`/admin/users/${i.owner.id}`}>
                      {i.owner.name} · {i.owner.email}
                    </Link>
                  ) : null}
                  {' · '}
                  {t(`${i.products.digital} produit(s) digital(aux)`, `${i.products.digital} digital product(s)`)} · {t('demandé le', 'requested')} {fdate(i.createdAt)}
                </p>
                <div className="flex flex-col gap-1 text-[13px] sm:flex-row sm:gap-4">
                  <a className="inline-flex min-w-0 items-center gap-1 text-accent hover:underline" href={i.productUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-3.5 shrink-0" /> <span className="truncate">{t('Produit', 'Product')} : {i.productUrl}</span>
                  </a>
                  <a className="inline-flex min-w-0 items-center gap-1 text-accent hover:underline" href={i.socialUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-3.5 shrink-0" /> <span className="truncate">{t('Profil', 'Profile')} : {i.socialUrl}</span>
                  </a>
                </div>
                {i.note && <p className="rounded-lg bg-surface-2 p-2 text-[13px]">{i.note}</p>}
                <p className="text-[12px] text-muted">
                  {t('Conditions acceptées le', 'Terms accepted on')} {fdate(i.termsAcceptedAt, true)}
                  {i.termsAcceptedIp ? ` (IP ${i.termsAcceptedIp})` : ''} · {t('commission', 'fee')} {feeText(i.fee)}
                  {i.accountId ? ` · ${i.accountId} · ${(KYC[i.kycStatus] ?? KYC.not_started!)()}` : ''}
                </p>
                {i.rejectionReason && i.status !== 'approved' && <p className="text-[13px]"><strong>{t('Motif :', 'Reason:')}</strong> {i.rejectionReason}</p>}
                <div className="flex flex-wrap gap-2">
                  {(i.status === 'pending' || i.status === 'rejected') && (
                    <Button size="sm" variant="primary" disabled={!data.platform || i.products.physical > 0} loading={approve.isPending && approve.variables === i.id} onClick={() => approve.mutate(i.id, { onSuccess: done(t('Approuvée : sous-compte créé', 'Approved: subaccount created')), onError: (e) => toast.error(e) })}>
                      <Check className="size-4" /> {t('Approuver et créer le sous-compte', 'Approve and create the subaccount')}
                    </Button>
                  )}
                  {i.status === 'pending' && (
                    <Button size="sm" onClick={() => (setReason(''), setReasonFor({ item: i, kind: 'reject' }))}>
                      <X className="size-4" /> {t('Refuser', 'Reject')}
                    </Button>
                  )}
                  {i.status === 'approved' && (
                    <Button size="sm" variant="ghost" onClick={() => (setReason(''), setReasonFor({ item: i, kind: 'suspend' }))}>
                      <Pause className="size-4" /> {t('Suspendre', 'Suspend')}
                    </Button>
                  )}
                  {i.status === 'suspended' && (
                    <Button size="sm" loading={act.isPending} onClick={() => act.mutate({ id: i.id, kind: 'reactivate', reason: '' }, { onSuccess: done(t('Réactivée', 'Reactivated')), onError: (e) => toast.error(e) })}>
                      <Play className="size-4" /> {t('Réactiver', 'Reactivate')}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Dialog
        open={!!reasonFor}
        onClose={() => setReasonFor(null)}
        size="sm"
        title={reasonFor?.kind === 'reject' ? t('Refuser la demande', 'Reject the request') : t('Suspendre la carte', 'Suspend the card')}
        footer={
          <>
            <Button onClick={() => setReasonFor(null)}>{t('Annuler', 'Cancel')}</Button>
            <Button
              variant="danger"
              loading={act.isPending}
              disabled={reason.trim().length < 5}
              onClick={() => reasonFor && act.mutate({ id: reasonFor.item.id, kind: reasonFor.kind, reason: reason.trim() }, { onSuccess: () => (setReasonFor(null), done(reasonFor.kind === 'reject' ? t('Demande refusée', 'Request rejected') : t('Carte suspendue', 'Card suspended'))()), onError: (e) => toast.error(e) })}
            >
              {reasonFor?.kind === 'reject' ? t('Refuser', 'Reject') : t('Suspendre', 'Suspend')}
            </Button>
          </>
        }
      >
        <Textarea label={t('Motif (envoyé au vendeur)', 'Reason (sent to the seller)')} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('Ex. : produit non conforme (revente de formation)', 'E.g. non-compliant product (course resale)')} />
      </Dialog>
    </div>
  )
}

/** Fee and minimum for NEW requests (each seller keeps the fee they accepted). */
function FeeSettings({ settings, onSaved }: { settings: Data['settings']; onSaved: () => void }) {
  const toast = useToast()
  const [enabled, setEnabled] = useState(settings.enabled)
  const [percent, setPercent] = useState(String(settings.feePercent))
  const [fixed, setFixed] = useState((settings.feeFixedCents / 100).toFixed(2))
  const [min, setMin] = useState((settings.minPriceCents / 100).toFixed(2))
  const save = useMutation({ mutationFn: (body: unknown) => api.put('/admin/whop-subaccounts/settings', body) })
  const submit = (en = enabled) =>
    save.mutate(
      { enabled: en, feePercent: Number(percent.replace(',', '.')) || 0, feeFixedCents: Math.round((Number(fixed.replace(',', '.')) || 0) * 100), minPriceCents: Math.round((Number(min.replace(',', '.')) || 0) * 100) },
      { onSuccess: onSaved, onError: (e) => toast.error(e) },
    )
  return (
    <Card collapsible title={t('Offre et commission', 'Offer and fee')} summary={enabled ? t(`Ouverte · ${settings.feePercent} % + ${(settings.feeFixedCents / 100).toFixed(2)} $`, `Open · ${settings.feePercent}% + ${(settings.feeFixedCents / 100).toFixed(2)} $`) : t('Fermée', 'Closed')} description={t('La commission s’applique aux nouvelles demandes. Chaque vendeur garde celle qu’il a acceptée.', 'The fee applies to new requests. Each seller keeps the one they accepted.')}>
      <div className="space-y-3">
        <Switch label={enabled ? t('Ouverte : les vendeurs éligibles peuvent faire une demande', 'Open: eligible sellers can apply') : t('Fermée : le bloc est caché aux vendeurs', 'Closed: the block is hidden from sellers')} checked={enabled} onChange={(v) => (setEnabled(v), submit(v))} />
        <form
          className="grid gap-3 sm:grid-cols-4 sm:items-end"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <Input label={t('Commission (%)', 'Fee (%)')} inputMode="decimal" value={percent} onChange={(e) => setPercent(e.target.value)} />
          <Input label={t('Frais fixe ($)', 'Fixed fee ($)')} inputMode="decimal" value={fixed} onChange={(e) => setFixed(e.target.value)} />
          <Input label={t('Prix minimum ($)', 'Minimum price ($)')} inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} />
          <Button type="submit" loading={save.isPending}>
            {t('Enregistrer', 'Save')}
          </Button>
        </form>
      </div>
    </Card>
  )
}
