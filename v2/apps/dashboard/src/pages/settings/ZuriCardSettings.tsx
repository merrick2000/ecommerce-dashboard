import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, BadgeCheck, Clock, CreditCard, ExternalLink, ShieldCheck, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '@/components/Toast'
import { Badge, Button, cx, Input, Skeleton, Textarea } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'

interface Fee {
  percent: number
  fixedCents: number
  minPriceCents: number
}
interface ZuriCardView {
  available: boolean
  fee: Fee
  products: { digital: number; physical: number }
  eligible: boolean
  request: { status: 'pending' | 'approved' | 'rejected' | 'suspended'; productUrl: string; socialUrl: string; rejectionReason: string | null; fee: Fee; kycStatus: 'not_started' | 'pending' | 'approved' | 'rejected'; payoutsActive: boolean; mode: 'sandbox' | 'live' | null; createdAt: string; reviewedAt: string | null } | null
  blockedByPhysical: boolean
}

const usd = (cents: number) => `${(cents / 100).toFixed(2).replace(/\.00$/, '')} $`
const feeText = (f: Fee) => (f.fixedCents ? `${f.percent} % + ${usd(f.fixedCents)}` : `${f.percent} %`)

/**
 * Card payments through a Whop subaccount opened by Zuri, for sellers without their own processor.
 * Digital products only, on request: the super admin approves. Hidden while the offer is closed.
 */
export function ZuriCardSettings({ storeId }: { storeId: string }) {
  const toast = useToast()
  const qc = useQueryClient()
  const key = ['zuri-card', storeId]
  const { data, isPending } = useQuery({ queryKey: key, queryFn: () => api.get<ZuriCardView>(`/stores/${storeId}/payment-accounts/whop-subaccount`) })
  const [form, setForm] = useState({ productUrl: '', socialUrl: '', note: '' })
  const [accepted, setAccepted] = useState(false)
  const [retry, setRetry] = useState(false)
  const apply = useMutation({ mutationFn: () => api.post<ZuriCardView>(`/stores/${storeId}/payment-accounts/whop-subaccount`, { ...form, note: form.note || undefined, termsAccepted: accepted }) })
  const link = useMutation({ mutationFn: (useCase: 'account_onboarding' | 'payouts_portal') => api.post<{ url: string }>(`/stores/${storeId}/payment-accounts/whop-subaccount/link`, { useCase }) })
  if (isPending) return <Skeleton className="h-24 rounded-xl" />
  if (!data || (!data.available && !data.request)) return null
  const r = data.request
  const open = (useCase: 'account_onboarding' | 'payouts_portal') => link.mutate(useCase, { onSuccess: (x) => (window.location.href = x.url), onError: (e) => toast.error(e) })

  const header = (
    <div className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
        <CreditCard className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {t('Carte bancaire via Zuri', 'Bank card through Zuri')}
          {r?.status === 'approved' && !data.blockedByPhysical && <Badge tone="green">{t('Active', 'Active')}</Badge>}
          {r?.status === 'pending' && <Badge tone="amber">{t('En examen', 'Under review')}</Badge>}
          {r?.status === 'suspended' && <Badge tone="red">{t('Suspendue', 'Suspended')}</Badge>}
          {r?.mode === 'sandbox' && <Badge tone="neutral">{t('Mode test', 'Test mode')}</Badge>}
        </p>
        <p className="mt-0.5 text-[13px] text-muted">{t('Sans compte Stripe ni Whop : Zuri t’ouvre un compte de paiement chez Whop. Réservé aux produits digitaux, sur demande.', 'No Stripe or Whop account needed: Zuri opens a payment account for you at Whop. Digital products only, on request.')}</p>
      </div>
    </div>
  )

  if (r?.status === 'approved' || r?.status === 'suspended') {
    return (
      <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
        {header}
        {r.status === 'suspended' ? (
          <p className="rounded-lg bg-red-50 p-3 text-[13px] text-red-800 dark:bg-red-950/40 dark:text-red-200">
            {t('Paiement par carte suspendu.', 'Card payment suspended.')} {r.rejectionReason && <><strong>{t('Motif :', 'Reason:')}</strong> {r.rejectionReason}</>}
          </p>
        ) : data.blockedByPhysical ? (
          <p className="flex gap-2 rounded-lg bg-amber-50 p-3 text-[13px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            {t('Ta boutique a maintenant un produit physique actif : la carte via Zuri est coupée tant qu’il reste en ligne. Pour vendre du physique par carte, connecte ton propre compte (Stripe ou Whop) ci-dessus.', 'Your store now has an active physical product: the card through Zuri is off while it stays online. To sell physical goods by card, connect your own account (Stripe or Whop) above.')}
          </p>
        ) : null}
        <ul className="space-y-1.5 text-[13px]">
          <li className="flex items-center gap-2">
            {r.kycStatus === 'approved' ? <BadgeCheck className="size-4 text-emerald-600" /> : <Clock className="size-4 text-amber-600" />}
            {r.kycStatus === 'approved' ? t('Identité vérifiée par Whop', 'Identity verified by Whop') : r.kycStatus === 'pending' ? t('Vérification d’identité en cours chez Whop', 'Identity check in progress at Whop') : r.kycStatus === 'rejected' ? t('Vérification d’identité refusée par Whop : recommence-la', 'Identity check refused by Whop: start it again') : t('Identité à vérifier avant ton premier retrait', 'Identity to verify before your first withdrawal')}
          </li>
          <li className="flex items-center gap-2">
            <Wallet className="size-4 text-muted" />
            {t(`Commission Zuri : ${feeText(r.fee)} par vente réussie, en plus des frais Whop. Minimum ${usd(r.fee.minPriceCents)} par commande.`, `Zuri fee: ${feeText(r.fee)} per successful sale, on top of Whop fees. Minimum ${usd(r.fee.minPriceCents)} per order.`)}
          </li>
        </ul>
        {r.status === 'approved' && (
          <div className="flex flex-col gap-2 sm:flex-row">
            {r.kycStatus !== 'approved' && (
              <Button size="sm" variant="primary" loading={link.isPending && link.variables === 'account_onboarding'} onClick={() => open('account_onboarding')}>
                <ShieldCheck className="size-4" /> {t('Vérifier mon identité', 'Verify my identity')}
              </Button>
            )}
            <Button size="sm" loading={link.isPending && link.variables === 'payouts_portal'} onClick={() => open('payouts_portal')}>
              <ExternalLink className="size-4" /> {t('Mon solde et mes retraits (Whop)', 'My balance and withdrawals (Whop)')}
            </Button>
          </div>
        )}
      </div>
    )
  }

  if (r?.status === 'pending') {
    return (
      <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
        {header}
        <p className="rounded-lg bg-surface-2 p-3 text-[13px]">{t('Demande reçue. L’équipe Zuri vérifie ton produit et ton profil, en général sous 24 à 48 h. Tu reçois un email dès que c’est fait.', 'Request received. The Zuri team checks your product and profile, usually within 24 to 48 hours. You get an email as soon as it is done.')}</p>
      </div>
    )
  }

  const showForm = !r || retry
  const f = data.fee
  const terms: [string, string][] = [
    [
      `Produits digitaux conformes uniquement : ma boutique vend exclusivement des produits numériques légaux dont je détiens les droits. Sont strictement interdits : tout produit physique, contenu piraté ou cracké, partage de comptes (Netflix, Spotify, etc.), revente illégale de formations, promesses de gains financiers, trading ou crypto garantis, contenus adultes, jeux d’argent et faux documents.`,
      `Compliant digital products only: my store sells only legal digital products I hold the rights to. Strictly forbidden: any physical product, pirated or cracked content, account sharing (Netflix, Spotify, etc.), illegal resale of courses, guaranteed financial, trading or crypto returns, adult content, gambling and fake documents.`,
    ],
    [`Produits physiques exclus : pour vendre des produits physiques par carte, je connecte mon propre compte (Whop, Stripe…), sous ma propre responsabilité.`, `Physical products excluded: to sell physical products by card, I connect my own account (Whop, Stripe…), under my own responsibility.`],
    [`Frais et commission : chaque vente réussie est soumise aux frais Whop et à une commission Zuri de ${feeText(f)}. Prix minimum : ${usd(f.minPriceCents)} par commande.`, `Fees and commission: each successful sale is subject to Whop fees and a Zuri fee of ${feeText(f)}. Minimum price: ${usd(f.minPriceCents)} per order.`],
    [`Vérification et suspension : je valide mon identité (KYC) auprès de Whop avant tout retrait. Tout produit interdit ou litige abusif entraîne la suspension immédiate du paiement par carte.`, `Verification and suspension: I verify my identity (KYC) with Whop before any withdrawal. Any forbidden product or abusive dispute leads to the immediate suspension of card payments.`],
  ]
  return (
    <div className="space-y-4 rounded-xl border border-line bg-surface p-4">
      {header}
      {r?.status === 'rejected' && (
        <p className="rounded-lg bg-red-50 p-3 text-[13px] text-red-800 dark:bg-red-950/40 dark:text-red-200">
          {t('Ta dernière demande n’a pas été acceptée.', 'Your last request was not accepted.')} {r.rejectionReason && <><strong>{t('Motif :', 'Reason:')}</strong> {r.rejectionReason}</>}
          {!retry && (
            <button type="button" className="ml-1 font-semibold underline" onClick={() => setRetry(true)}>
              {t('Refaire une demande', 'Apply again')}
            </button>
          )}
        </p>
      )}
      {showForm && !data.available ? null : showForm && !data.eligible ? (
        <p className="rounded-lg bg-surface-2 p-3 text-[13px]">
          {data.products.physical > 0
            ? t('Ta boutique a des produits physiques actifs : la carte via Zuri est réservée aux boutiques 100 % digitales. Pour le physique, connecte ton propre compte Stripe ou Whop ci-dessus.', 'Your store has active physical products: the card through Zuri is for 100% digital stores. For physical goods, connect your own Stripe or Whop account above.')
            : t('Publie au moins un produit digital pour pouvoir demander la carte via Zuri.', 'Publish at least one digital product to request the card through Zuri.')}
        </p>
      ) : showForm ? (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            apply.mutate(undefined, {
              onSuccess: (v) => {
                qc.setQueryData(key, v)
                setRetry(false)
                toast.success(t('Demande envoyée : réponse sous 24 à 48 h', 'Request sent: answer within 24 to 48 hours'))
              },
              onError: (err) => toast.error(err),
            })
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label={t('Lien de ton produit digital', 'Link to your digital product')} type="url" required placeholder="https://…" value={form.productUrl} onChange={(e) => setForm({ ...form, productUrl: e.target.value })} />
            <Input label={t('Ton réseau social ou site principal', 'Your main social profile or website')} type="url" required placeholder="https://instagram.com/…" value={form.socialUrl} onChange={(e) => setForm({ ...form, socialUrl: e.target.value })} />
          </div>
          <Textarea label={t('Ce que tu vends (facultatif)', 'What you sell (optional)')} rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          <div className="rounded-lg border border-line-strong bg-surface-2/60 p-3 text-[13px]">
            <p className="font-semibold">{t('Conditions d’activation des paiements par carte', 'Card payment activation terms')}</p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5">
              {terms.map(([fr, en]) => (
                <li key={fr}>{t(fr, en)}</li>
              ))}
            </ol>
            <label className={cx('mt-3 flex cursor-pointer items-start gap-2 font-medium')}>
              <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--color-accent)]" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
              {t('J’ai lu et j’accepte ces conditions.', 'I have read and accept these terms.')}
            </label>
          </div>
          <Button type="submit" variant="primary" loading={apply.isPending} disabled={!accepted || !form.productUrl || !form.socialUrl}>
            {t('Demander l’activation', 'Request activation')}
          </Button>
        </form>
      ) : null}
    </div>
  )
}
