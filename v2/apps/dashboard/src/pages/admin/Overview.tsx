import { useQuery } from '@tanstack/react-query'
import { ExternalLink, Mail } from 'lucide-react'
import { Link } from 'react-router'
import { Card, ErrorState, Skeleton } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { Bars, fmt, Ranking, StatBox as Stat } from './shared'

interface Overview {
  users: { total: number; today: number; d7: number; d30: number; active7: number }
  stores: { total: number; active: number; paused: number; closed: number; withOrders: number }
  orders: { total: number; today: number; d30: number; delivered30: number }
  billing: { revenue: number; payments: number; subscriptions: { plan: string; n: number }[] }
  signups: { day: string; count: number }[]
  ordersDaily: { day: string; count: number }[]
  sources: { label: string; count: number }[]
  landings: { label: string; count: number }[]
  umamiUrl: string
  funnel: { signed: number; store: number; product: number; order: number }
  onboardingSent30: number
  newMessages: number
}

export default function AdminOverview() {
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['admin', 'overview'], queryFn: () => api.get<Overview>('/admin/overview'), refetchInterval: 60_000 })
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-96 rounded-xl" />
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('Vue d’ensemble', 'Overview')}</h1>
          <p className="text-sm text-muted">{t('Tout ce qui se passe sur Zuri, en direct.', 'Everything happening on Zuri, live.')}</p>
        </div>
        <a href={data.umamiUrl} target="_blank" rel="noopener" className="flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
          {t('Trafic du site (Umami)', 'Site traffic (Umami)')} <ExternalLink className="size-3.5" />
        </a>
      </div>
      {data.newMessages > 0 && (
        <Link to="/admin/messages" className="flex items-center gap-2 rounded-xl border border-accent/40 bg-accent/5 px-4 py-3 text-sm font-medium hover:bg-accent/10">
          <Mail className="size-4 text-accent" /> {data.newMessages > 1 ? t(`${data.newMessages} nouveaux messages de contact à lire`, `${data.newMessages} new contact messages to read`) : t(`${data.newMessages} nouveau message de contact à lire`, `${data.newMessages} new contact message to read`)}
        </Link>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={t('Comptes', 'Accounts')} value={fmt(data.users.total)} sub={t(`+${data.users.today} aujourd’hui · +${data.users.d7} en 7 j`, `+${data.users.today} today · +${data.users.d7} in 7 d`)} />
        <Stat label={t('Actifs (7 j)', 'Active (7 d)')} value={fmt(data.users.active7)} sub={t(`${data.users.d30} inscrits en 30 j`, `${data.users.d30} signups in 30 d`)} />
        <Stat label={t('Boutiques', 'Stores')} value={fmt(data.stores.total)} sub={t(`${data.stores.active} en ligne · ${data.stores.paused} en pause · ${data.stores.withOrders} avec commandes`, `${data.stores.active} live · ${data.stores.paused} paused · ${data.stores.withOrders} with orders`)} />
        <Stat label={t('Commandes', 'Orders')} value={fmt(data.orders.total)} sub={t(`${data.orders.today} aujourd’hui · ${fmt(data.orders.d30)} en 30 j`, `${data.orders.today} today · ${fmt(data.orders.d30)} in 30 d`)} />
        <Stat label={t('Livré (30 j)', 'Delivered (30 d)')} value={`${fmt(data.orders.delivered30)} F`} sub={t('Volume livré par les vendeurs', 'Volume delivered by sellers')} />
        <Stat label={t('Revenus abonnements', 'Subscription revenue')} value={`${fmt(data.billing.revenue)} F`} sub={t(`${data.billing.payments} paiement(s)`, `${data.billing.payments} payment(s)`)} />
        <Stat label={t('Abonnés actifs', 'Active subscribers')} value={fmt(data.billing.subscriptions.reduce((s, x) => s + x.n, 0))} sub={data.billing.subscriptions.map((s) => `${s.plan} ${s.n}`).join(' · ') || t('Aucun pour l’instant', 'None yet')} />
        <Stat label={t('Boutiques fermées', 'Closed stores')} value={fmt(data.stores.closed)} />
      </div>
      <Card title={t('Parcours des inscrits', 'Signup journey')} description={t(`Inscrits des 30 derniers jours (hors invitations d’équipe) : où ils s’arrêtent. ${data.onboardingSent30} email${data.onboardingSent30 > 1 ? 's' : ''} d’accompagnement envoyé${data.onboardingSent30 > 1 ? 's' : ''} sur la période.`, `Signups from the last 30 days (excluding team invites): where they stop. ${data.onboardingSent30} onboarding email${data.onboardingSent30 > 1 ? 's' : ''} sent in this period.`)}>
        <Funnel f={data.funnel} />
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t('Inscriptions par jour', 'Signups per day')} description={t('30 derniers jours', 'Last 30 days')}>
          <Bars data={data.signups} />
        </Card>
        <Card title={t('Commandes par jour', 'Orders per day')} description={t('Toutes boutiques, 30 derniers jours', 'All stores, last 30 days')}>
          <Bars data={data.ordersDaily} color="bg-emerald-500" />
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t('D’où viennent les inscrits', 'Where signups come from')} description={t('Source du premier contact (Google, Facebook, campagne…)', 'First contact source (Google, Facebook, campaign…)')}>
          <Ranking rows={data.sources} />
        </Card>
        <Card title={t('Pages qui font s’inscrire', 'Pages that drive signups')} description={t('Page d’où le visiteur a cliqué sur « Créer ma boutique »', 'Page where the visitor clicked "Create my store"')}>
          <Ranking rows={data.landings} />
        </Card>
      </div>
    </div>
  )
}

function Funnel({ f }: { f: Overview['funnel'] }) {
  const steps = [
    { label: t('Inscrits', 'Signed up'), n: f.signed },
    { label: t('Ont créé une boutique', 'Created a store'), n: f.store },
    { label: t('Ont ajouté un produit', 'Added a product'), n: f.product },
    { label: t('Ont reçu une commande', 'Received an order'), n: f.order },
  ]
  const max = Math.max(1, f.signed)
  return (
    <ol className="grid gap-3 sm:grid-cols-4">
      {steps.map((s, i) => {
        const prev = i ? steps[i - 1]!.n : s.n
        const lost = i && prev ? Math.round(((prev - s.n) / prev) * 100) : 0
        return (
          <li key={s.label} className="rounded-lg border border-line p-3">
            <p className="text-[13px] text-muted">{s.label}</p>
            <p className="tabular mt-1 text-2xl font-bold">{s.n}</p>
            <div className="mt-2 h-1.5 rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-accent" style={{ width: `${(s.n / max) * 100}%` }} />
            </div>
            {i > 0 && prev > 0 && <p className="mt-1.5 text-[12px] text-muted">{lost > 0 ? t(`${lost} % perdus à cette étape`, `${lost}% lost at this step`) : t('Personne de perdu', 'No one lost')}</p>}
          </li>
        )
      })}
    </ol>
  )
}
