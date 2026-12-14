import { useQuery } from '@tanstack/react-query'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { Card, CollapseAll, cx, ErrorState, PageHeader, Skeleton } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { accountsLink, featureGroups, pct } from './insights'
import { fmt, StatBox } from './shared'

interface Adoption {
  totals: { accounts: number; owners: number; stores: number }
  features: { key: string; stores: number | null; accounts: number }[]
  segments: { key: string; count: number; filter: Record<string, string> }[]
}

type Tone = 'good' | 'watch' | 'bad' | 'plain'
const segmentInfo = (): Record<string, { label: string; hint: string; tone: Tone }> => ({
  paid: { label: t('Abonnés payants', 'Paying subscribers'), hint: t('Abonnement payé en cours', 'Paid subscription running'), tone: 'good' },
  offered: { label: t('Formule offerte', 'Plan offered'), hint: t('Offerte par toi, en cours', 'Offered by you, running'), tone: 'plain' },
  trial: { label: t('Période gratuite', 'Free period'), hint: t('Jamais payé, encore dans le gratuit', 'Never paid, still free'), tone: 'plain' },
  expired: { label: t('Gratuit terminé', 'Free period over'), hint: t('Jamais payé, plus d’accès gratuit', 'Never paid, free access over'), tone: 'watch' },
  churned: { label: t('Ont payé puis arrêté', 'Paid then stopped'), hint: t('Abonnement fini, pas renouvelé', 'Subscription ended, not renewed'), tone: 'bad' },
  at_risk: { label: t('Payants à risque', 'Paying at risk'), hint: t('Abonnés sans commande depuis 30 jours', 'Subscribers with no order for 30 days'), tone: 'bad' },
  never_paid_selling: { label: t('Vendent sans payer', 'Selling without paying'), hint: t('Commandes ces 30 jours, jamais payé', 'Orders in 30 days, never paid'), tone: 'watch' },
  selling: { label: t('Vendent en ce moment', 'Selling now'), hint: t('Au moins une commande en 30 jours', 'At least one order in 30 days'), tone: 'good' },
  selling_many: { label: t('Gros vendeurs', 'Big sellers'), hint: t('30 commandes ou plus en 30 jours', '30 orders or more in 30 days'), tone: 'good' },
  dormant: { label: t('Ventes arrêtées', 'Sales stopped'), hint: t('Ont vendu, plus rien depuis 30 jours', 'Sold before, nothing for 30 days'), tone: 'watch' },
  inactive30: { label: t('Plus connectés', 'Not logging in'), hint: t('Aucune connexion depuis 30 jours', 'No login for 30 days'), tone: 'watch' },
  no_store: { label: t('Sans boutique', 'No store'), hint: t('Inscrits, boutique pas créée', 'Signed up, no store yet'), tone: 'plain' },
  no_product: { label: t('Boutique vide', 'Empty store'), hint: t('Boutique créée, aucun produit', 'Store created, no product'), tone: 'plain' },
  no_order: { label: t('Pas encore de vente', 'No sale yet'), hint: t('Produits en ligne, aucune commande', 'Products online, no order'), tone: 'plain' },
  active: { label: t('Ont déjà vendu', 'Have sold'), hint: t('Au moins une vraie commande', 'At least one real order'), tone: 'good' },
})
const TONE: Record<Tone, string> = { good: 'bg-emerald-500', watch: 'bg-amber-500', bad: 'bg-red-500', plain: 'bg-line-strong' }

/** Who uses what: every number opens the list of the accounts or stores concerned. */
export default function AdminAdoption() {
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['admin', 'adoption'], queryFn: () => api.get<Adoption>('/admin/insights/adoption') })
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-96 rounded-xl" />
  const byKey = new Map(data.features.map((f) => [f.key, f]))
  const info = segmentInfo()
  const segs = new Map(data.segments.map((s) => [s.key, s]))
  const segGroups: { title: string; keys: string[] }[] = [
    { title: t('Abonnement', 'Subscription'), keys: ['paid', 'offered', 'trial', 'expired', 'churned'] },
    { title: t('Activité et risques', 'Activity and risks'), keys: ['at_risk', 'never_paid_selling', 'selling', 'selling_many', 'dormant', 'inactive30'] },
    { title: t('Démarrage', 'Onboarding'), keys: ['no_store', 'no_product', 'no_order', 'active'] },
  ]
  return (
    <div className="space-y-6">
      <PageHeader title={t('Adoption des fonctions', 'Feature adoption')} description={t('Combien de vendeurs utilisent chaque fonction. Clique sur un nombre pour voir les comptes ou les boutiques concernés. Les comptes administrateurs et les boutiques fermées ne sont pas comptés.', 'How many sellers use each feature. Click a number to see the accounts or stores concerned. Admin accounts and closed stores are not counted.')} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link to={accountsLink({ type: 'sellers' })} className="block hover:opacity-90">
          <StatBox label={t('Comptes vendeurs', 'Seller accounts')} value={fmt(data.totals.accounts)} sub={t('Hors membres d’équipe invités', 'Invited team members excluded')} />
        </Link>
        <StatBox label={t('Avec une boutique', 'With a store')} value={fmt(data.totals.owners)} sub={t(`${pct(data.totals.owners, data.totals.accounts)} % des comptes`, `${pct(data.totals.owners, data.totals.accounts)}% of accounts`)} />
        <Link to="/admin/stores?status=open" className="block hover:opacity-90">
          <StatBox label={t('Boutiques ouvertes', 'Open stores')} value={fmt(data.totals.stores)} sub={t('En ligne ou en pause', 'Live or paused')} />
        </Link>
      </div>

      {segGroups.map((g) => (
        <section key={g.title}>
          <h2 className="mb-2 text-[13px] font-semibold tracking-wider text-subtle uppercase">{g.title}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {g.keys.map((k) => {
              const s = segs.get(k)
              const i = info[k]
              if (!s || !i) return null
              return (
                <Link key={k} to={accountsLink({ type: 'sellers', ...s.filter })} className="group rounded-xl border border-line bg-surface p-3.5 hover:border-line-strong hover:bg-surface-2">
                  <div className="flex items-center gap-2">
                    <span className={cx('size-2 shrink-0 rounded-full', TONE[i.tone])} aria-hidden />
                    <p className="min-w-0 flex-1 truncate text-[13px] font-medium">{i.label}</p>
                    <ChevronRight className="size-4 shrink-0 text-subtle group-hover:text-fg" />
                  </div>
                  <p className="tabular mt-1 text-2xl font-bold">{fmt(s.count)}</p>
                  <p className="mt-0.5 text-[12px] text-muted">{i.hint}</p>
                </Link>
              )
            })}
          </div>
        </section>
      ))}

      <div>
        <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-[13px] font-semibold tracking-wider text-subtle uppercase">{t('Fonctions utilisées', 'Features used')}</h2>
          <CollapseAll />
        </div>
        <div className="space-y-3">
          {featureGroups().map((g) => {
            const rows = g.features.map((f) => ({ ...f, n: byKey.get(f.key) })).filter((f) => f.n)
            const top = rows[0]
            const isAccount = g.id === 'account'
            const summary = top?.n ? (isAccount ? t(`${top.label} : ${top.n.accounts} comptes`, `${top.label}: ${top.n.accounts} accounts`) : t(`${top.label} : ${top.n.stores} boutiques sur ${data.totals.stores}`, `${top.label}: ${top.n.stores} of ${data.totals.stores} stores`)) : undefined
            return (
              <Card key={g.id} id={`adoption-${g.id}`} title={g.title} collapsible summary={summary}>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-[12px] text-muted">
                      <tr>
                        <th className="pb-2 font-medium">{t('Fonction', 'Feature')}</th>
                        <th className="w-[38%] pb-2 font-medium">{isAccount ? t('Part des comptes', 'Share of accounts') : t('Part des boutiques', 'Share of stores')}</th>
                        {!isAccount && <th className="pb-2 text-right font-medium">{t('Boutiques', 'Stores')}</th>}
                        <th className="pb-2 text-right font-medium">{t('Comptes', 'Accounts')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {rows.map((f) => {
                        const n = f.n!
                        const share = isAccount ? pct(n.accounts, data.totals.accounts) : pct(n.stores ?? 0, data.totals.stores)
                        const zero = (isAccount ? n.accounts : n.stores) === 0
                        return (
                          <tr key={f.key} className={cx(zero && 'text-muted')}>
                            <td className="py-2 pr-3">{f.label}</td>
                            <td className="py-2 pr-3">
                              <div className="flex items-center gap-2">
                                <div className="h-1.5 flex-1 rounded-full bg-surface-2">
                                  <div className="h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
                                </div>
                                <span className="tabular w-10 text-right text-[12px] text-muted">{share} %</span>
                              </div>
                            </td>
                            {!isAccount && (
                              <td className="tabular py-2 text-right">
                                {zero ? '0' : (
                                  <Link to={`/admin/stores?status=open&has=${f.key}`} className="font-medium text-accent hover:underline">
                                    {fmt(n.stores ?? 0)}
                                  </Link>
                                )}
                              </td>
                            )}
                            <td className="tabular py-2 pl-3 text-right">
                              {n.accounts === 0 ? '0' : (
                                <Link to={accountsLink({ type: 'sellers', has: f.key })} className="font-medium text-accent hover:underline">
                                  {fmt(n.accounts)}
                                </Link>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
