import { AlertTriangle, Banknote, Check, Copy, ExternalLink, Inbox, PackageCheck, PhoneCall, PiggyBank, Plus, ShoppingBag, Truck, UserCheck } from 'lucide-react'
import { SheetsPromo } from '@/components/SheetsPromo'
import { useMemo, useState, type ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ButtonLink, Card, cx, EmptyState, ErrorState, PageHeader, Segmented, Skeleton } from '@/components/ui'
import { ReviewPrompt } from '@/components/ReviewPrompt'
import { BlockerPrompt } from '@/components/BlockerPrompt'
import { PhotoNudge } from '@/components/PhotoNudge'
import { SiteBetaCampaignCard } from '@/components/SiteBetaCampaignCard'
import { SiteBetaNudge } from '@/components/SiteBetaNudge'
import { LaunchChecklist } from '@/components/LaunchChecklist'
import { useCan, useCurrentStore } from '@/hooks/auth'
import { usePaymentAccounts, useProducts, useStats, useZones } from '@/hooks/resources'
import { salesPageUrl } from './products/ProductsList'
import { DigitalOverview } from './DigitalOverview'
import { Delta, Kpi } from '@/components/Kpi'
import { useToast } from '@/components/Toast'
import { day, isoDay, money, num, percent } from '@/lib/format'
import { intlLocale, t } from '@/lib/i18n'
import type { ProfitTotals, StatsOverview } from '@/lib/types'

const PRESETS = [{ value: '7' }, { value: '30' }, { value: '90' }] as const
type Preset = (typeof PRESETS)[number]['value']

function rangeFor(days: number) {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - (days - 1))
  return { from: isoDay(from), to: isoDay(to) }
}

/**
 * Du chiffre encaissé au bénéfice net : ce qui reste vraiment, une fois payés les produits,
 * les livreurs (y compris les colis refusés, fréquents en paiement à la livraison) et les dépenses.
 */
function ProfitCard({ profit, previous, currency, base, digital }: { profit: ProfitTotals; previous: ProfitTotals; currency: string; base: string; digital?: boolean }) {
  const line = (label: string, value: number, opts: { minus?: boolean; strong?: boolean; to?: string; hint?: string } = {}) => (
    <li className={cx('flex items-baseline justify-between gap-3 py-1.5', opts.strong && 'border-t border-line pt-2.5 font-semibold')}>
      <span className={cx('text-[13px]', !opts.strong && 'text-muted')}>
        {opts.minus && '− '}
        {opts.to ? (
          <Link to={opts.to} className="underline decoration-dotted underline-offset-2 hover:text-fg">
            {label}
          </Link>
        ) : (
          label
        )}
        {opts.hint && <span className="ml-1 text-[12px] text-subtle">{opts.hint}</span>}
      </span>
      <span className={cx('tabular text-sm', opts.minus && 'text-muted', opts.strong && value < 0 && 'text-red-600 dark:text-red-400')}>{money(value, currency)}</span>
    </li>
  )
  return (
    <Card
      title={t('Bénéfice réel', 'Real profit')}
      description={t('Ce qui te reste vraiment : chiffre encaissé moins tous les coûts.', 'What you really keep: revenue collected minus all costs.')}
      actions={
        <ButtonLink to={`${base}/expenses`} size="sm">
          <Plus className="size-4" /> {t('Dépense', 'Expense')}
        </ButtonLink>
      }
    >
      <div className="grid gap-5 md:grid-cols-[1fr_minmax(0,16rem)]">
        <ul>
          {line(t('Chiffre encaissé', 'Revenue collected'), profit.revenueCollected, { hint: digital ? t(`${num(profit.ordersCollected)} ventes payées`, `${num(profit.ordersCollected)} paid sales`) : t(`${num(profit.ordersCollected)} commandes payées ou livrées`, `${num(profit.ordersCollected)} paid or delivered orders`) })}
          {!digital && line(t('Prix d’achat des produits', 'Product cost'), profit.productCost, { minus: true, to: `${base}/products` })}
          {!digital && line(t('Livreurs', 'Delivery drivers'), profit.deliveryCost, { minus: true, to: `${base}/zones`, hint: t('livrées et retournées', 'delivered and returned') })}
          {profit.returnCost > 0 && line(t('Frais de retour', 'Return costs'), profit.returnCost, { minus: true })}
          {line(t('Marge brute', 'Gross profit'), profit.grossProfit, { strong: true })}
          {line(t('Dépenses (pub, emballage…)', 'Expenses (ads, packaging…)'), profit.expenses, { minus: true, to: `${base}/expenses` })}
          {line(t('Bénéfice net', 'Net profit'), profit.netProfit, { strong: true })}
        </ul>
        <div className="space-y-3">
          <div className="rounded-xl bg-surface-2 p-4">
            <p className="text-[13px] text-muted">{t('Bénéfice net', 'Net profit')}</p>
            <p className={cx('tabular mt-1 text-2xl font-semibold', profit.netProfit < 0 && 'text-red-600 dark:text-red-400')}>{money(profit.netProfit, currency)}</p>
            <div className="mt-1 flex items-center gap-2">
              <Delta current={profit.netProfit} previous={previous.netProfit} />
              {profit.netMargin != null && <span className="text-[12px] text-subtle">{t(`marge ${profit.netMargin} %`, `${profit.netMargin}% margin`)}</span>}
            </div>
            {profit.profitPerOrder != null && <p className="mt-2 text-[12px] text-muted">{money(profit.profitPerOrder, currency)} {t('par commande encaissée', 'per collected order')}</p>}
          </div>
          {profit.unitsWithoutCost > 0 && (
            <Link to={`${base}/products`} className="flex gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-[12.5px] text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>{t(`${num(profit.unitsWithoutCost)} unité(s) vendue(s) sans prix d’achat : le bénéfice est surestimé. Renseigne le coût dans tes produits.`, `${num(profit.unitsWithoutCost)} unit(s) sold without a cost price: profit is overestimated. Add the cost in your products.`)}</span>
            </Link>
          )}
          {profit.ordersWithoutDeliveryCost > 0 && (
            <Link to={`${base}/zones`} className="flex gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-[12.5px] text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>{t(`${num(profit.ordersWithoutDeliveryCost)} commande(s) livrée(s) ou retournée(s) sans coût livreur. Indique ce que te coûte le livreur dans tes zones.`, `${num(profit.ordersWithoutDeliveryCost)} order(s) delivered or returned without a driver cost. Enter what the driver costs you in your zones.`)}</span>
            </Link>
          )}
        </div>
      </div>
    </Card>
  )
}

function RevenueChart({ data, currency, revenueVisible }: { data: StatsOverview['daily']; currency: string; revenueVisible: boolean }) {
  const [chosen, setMetric] = useState<'revenue' | 'orders'>('revenue')
  // Sans droit sur le chiffre d'affaires : seulement le nombre de commandes.
  const metric = revenueVisible ? chosen : 'orders'
  const locale = intlLocale()
  const compact = useMemo(() => new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }), [locale])
  return (
    <Card
      title={t('Évolution', 'Trend')}
      actions={
        revenueVisible && (
        <Segmented
          label={t('Indicateur', 'Metric')}
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'revenue', label: t('Revenu', 'Revenue') },
            { value: 'orders', label: t('Commandes', 'Orders') },
          ]}
        />
        )
      }
    >
      <div className="h-56 sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -8 }}>
            <defs>
              <linearGradient id="fillAccent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="day" tickFormatter={day} tick={{ fontSize: 11, fill: 'var(--subtle)' }} axisLine={false} tickLine={false} minTickGap={24} />
            <YAxis tickFormatter={(v: number) => compact.format(v)} tick={{ fontSize: 11, fill: 'var(--subtle)' }} axisLine={false} tickLine={false} width={44} allowDecimals={false} />
            <Tooltip
              cursor={{ stroke: 'var(--line-strong)' }}
              contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 13, color: 'var(--fg)' }}
              labelFormatter={(l) => day(String(l))}
              formatter={(v) => [metric === 'revenue' ? money(Number(v), currency) : num(Number(v)), metric === 'revenue' ? t('Revenu', 'Revenue') : t('Commandes', 'Orders')]}
            />
            <Area type="monotone" dataKey={metric} stroke="var(--accent)" strokeWidth={2} fill="url(#fillAccent)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

function Bars({ rows }: { rows: { label: string; value: number; sub: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate" title={r.label}>{r.label}</span>
            <span className="tabular shrink-0 text-muted">{r.sub}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-accent" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Résultats personnels du membre (commandes qui lui sont attribuées). */
function MyResults({ mine, base }: { mine: NonNullable<StatsOverview['mine']>; base: string }) {
  return (
    <Card title={t('Mes résultats', 'My results')} description={t('Commandes qui vous sont attribuées sur la période', 'Orders assigned to you in this period')} actions={<ButtonLink to={`${base}/orders?assigned=me`} size="sm">{t('Mes commandes', 'My orders')}</ButtonLink>}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <MiniStat label={t('Attribuées', 'Assigned')} value={num(mine.assigned)} icon={<Inbox className="size-4" />} />
        <MiniStat label={t('Confirmées', 'Confirmed')} value={num(mine.confirmed)} icon={<UserCheck className="size-4" />} />
        <MiniStat label={t('Livrées', 'Delivered')} value={num(mine.delivered)} icon={<PackageCheck className="size-4" />} />
        <MiniStat label={t('Taux de confirmation', 'Confirmation rate')} value={percent(mine.confirmationRate)} icon={<PhoneCall className="size-4" />} />
      </div>
    </Card>
  )
}

function MiniStat({ label, value, icon }: { label: string; value: ReactNode; icon: ReactNode }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-[13px] text-muted">
        <span className="text-subtle">{icon}</span>
        {label}
      </p>
      <p className="tabular mt-1 text-xl font-semibold tracking-tight">{value}</p>
    </div>
  )
}

export default function Dashboard() {
  const { storeId, store, permissions } = useCurrentStore()
  // Door staff (events store): their home is the check-in screen.
  if (!permissions.includes('orders.view') && permissions.includes('tickets.checkin')) return <Navigate to={`/stores/${storeId}/tickets/check-in`} replace />
  return <DashboardHome />
}

function DashboardHome() {
  const { storeId, store } = useCurrentStore()
  const canSetup = useCan('products.edit')
  const [preset, setPreset] = useState<Preset>('30')
  const range = useMemo(() => rangeFor(Number(preset)), [preset])
  const { data, error, isPending, refetch, isFetching } = useStats(range.from, range.to)
  const base = `/stores/${storeId}`
  const currency = data?.currency ?? store?.currency ?? 'XOF'

  const header = (
    <>
      <PageHeader
        title={t('Accueil', 'Home')}
        description={t(`Comparé aux ${preset} jours précédents`, `Compared to the previous ${preset} days`)}
        actions={<Segmented label={t('Période', 'Period')} value={preset} onChange={setPreset} options={PRESETS.map((p) => ({ value: p.value, label: t(`${p.value} j`, `${p.value} d`) }))} />}
      />
      <SiteBetaCampaignCard />
      <LaunchChecklist />
      <BlockerPrompt />
      <SiteBetaNudge />
      <PhotoNudge />
      <ReviewPrompt />
    </>
  )

  if (error && !data)
    return (
      <>
        {header}
        <ErrorState error={error} onRetry={() => void refetch()} />
      </>
    )

  if (isPending || !data)
    return (
      <>
        {header}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="mt-4 h-72 rounded-xl" />
      </>
    )

  const { current: c, previous: p, rates } = data
  const empty = c.orders === 0 && p.orders === 0
  const rv = data.revenueVisible && c.revenue != null
  const physical = store?.kind !== 'digital'

  return (
    <div className={cx('transition-opacity', isFetching && 'opacity-70')}>
      {header}
      {physical && !empty && <SheetsPromo />}

      {!physical && <DigitalOverview from={range.from} to={range.to} base={base} />}
      {physical && (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {rv && <Kpi label={t('Chiffre encaissé', 'Revenue collected')} value={money(c.revenue, currency)} icon={<Banknote className="size-4" />} delta={<Delta current={c.revenue ?? 0} previous={p.revenue ?? 0} />} />}
        {data.profit && <Kpi label={t('Bénéfice net', 'Net profit')} value={money(data.profit.current.netProfit, currency)} icon={<PiggyBank className="size-4" />} delta={<Delta current={data.profit.current.netProfit} previous={data.profit.previous.netProfit} />} hint={data.profit.current.netMargin != null ? t(`marge ${data.profit.current.netMargin} %`, `${data.profit.current.netMargin}% margin`) : undefined} />}
        <Kpi label={t('Commandes', 'Orders')} value={num(c.orders)} icon={<ShoppingBag className="size-4" />} delta={<Delta current={c.orders} previous={p.orders} />} to={`${base}/orders`} />
        {/* Indicateurs du paiement à la livraison : boutiques physiques seulement. */}
        {physical && <Kpi label={t('COD à confirmer', 'COD to confirm')} value={num(c.codPending)} icon={<PhoneCall className="size-4" />} hint={t('à appeler', 'to call')} to={`${base}/orders?status=new`} />}
        {physical && rv && c.codPendingAmount != null && c.codPending > 0 && <Kpi label={t('À encaisser après confirmation', 'To collect once confirmed')} value={money(c.codPendingAmount, currency)} icon={<Banknote className="size-4" />} hint={t(`${num(c.codPending)} commande${c.codPending > 1 ? 's' : ''} en attente : appelez vite`, `${num(c.codPending)} pending order${c.codPending > 1 ? 's' : ''}: call them now`)} to={`${base}/orders?status=new`} />}
        {physical && <Kpi label={t('À expédier', 'To ship')} value={num(c.codToShip)} icon={<PackageCheck className="size-4" />} hint={t('confirmées', 'confirmed')} to={`${base}/orders?status=confirmed`} />}
        {physical && rv && c.codInTransit != null && <Kpi label={t('Chez les livreurs', 'With drivers')} value={money(c.codInTransit, currency)} icon={<Truck className="size-4" />} hint={t('à encaisser', 'to collect')} to={`${base}/orders?status=shipped`} />}
        {physical && <Kpi label={t('Taux de confirmation', 'Confirmation rate')} value={percent(rates.confirmation)} hint={t('COD confirmées', 'COD confirmed')} />}
        {physical && <Kpi label={t('Taux de livraison', 'Delivery rate')} value={percent(rates.delivery)} hint={t(`${num(c.delivered)} livrées · ${num(c.returned)} retours`, `${num(c.delivered)} delivered · ${num(c.returned)} returns`)} />}
        <Kpi label="Conversion" value={percent(rates.conversion)} hint={`${num(data.visitors.visitors)} ${t('visiteurs', 'visitors')}`} to={`${base}/traffic`} />
      </div>
      )}

      {data.profit && !empty && (
        <div className="mt-4">
          <ProfitCard profit={data.profit.current} previous={data.profit.previous} currency={currency} base={base} digital={!physical} />
        </div>
      )}

      {data.mine && (
        <div className="mt-4">
          <MyResults mine={data.mine} base={base} />
        </div>
      )}

      {empty ? (
        <div className="mt-4">
          {canSetup ? (
            <GettingStarted base={base} />
          ) : (
            <Card>
              <EmptyState icon={<ShoppingBag className="size-5" />} title={t('Aucune commande sur la période', 'No orders in this period')} description={t('Les nouvelles commandes des produits auxquels vous avez accès apparaîtront ici.', 'New orders for products you have access to will show up here.')} />
            </Card>
          )}
        </div>
      ) : (
        <>
          <div className="mt-4">
            <RevenueChart data={data.daily} currency={currency} revenueVisible={rv} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card title={t('Meilleurs produits', 'Top products')}>
              {data.topProducts.length ? (
                <Bars rows={data.topProducts.map((tp) => ({ label: tp.name, value: tp.units, sub: rv ? `${num(tp.units)} ${t('u.', 'units')} · ${money(tp.revenue, currency)}` : `${num(tp.units)} ${t('u.', 'units')} · ${num(tp.orders)} ${t('cmd', 'orders')}` }))} />
              ) : (
                <p className="text-sm text-muted">{t('Aucune vente sur la période.', 'No sales in this period.')}</p>
              )}
            </Card>
            <Card title={t('Sources de trafic', 'Traffic sources')} actions={<ButtonLink to={`${base}/traffic`} size="sm">{t('Voir le trafic', 'View traffic')}</ButtonLink>}>
              {data.sources.length ? (
                <Bars rows={data.sources.map((s) => ({ label: s.source === 'direct' ? 'Direct' : s.source, value: s.orders, sub: rv ? `${num(s.orders)} ${t('cmd', 'orders')} · ${money(s.revenue, currency)}` : `${num(s.orders)} ${t('cmd', 'orders')}` }))} />
              ) : (
                <p className="text-sm text-muted">{t('Aucune donnée.', 'No data.')}</p>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

/**
 * Écran « Bien démarrer » : affiché tant qu'il n'y a pas de commande.
 * Chaque étape est calculée à partir des vraies données de la boutique.
 */
function GettingStarted({ base }: { base: string }) {
  const { store } = useCurrentStore()
  const toast = useToast()
  const products = useProducts()
  const zones = useZones().list
  const canPayments = useCan('payments.manage')
  const payments = usePaymentAccounts(canPayments)
  const list = products.data ?? []
  const active = list.filter((p) => p.isActive)
  const needsZones = list.some((p) => p.type === 'physical')
  const needsPayments = list.some((p) => p.paymentMethod === 'native')
  const nativeOn = (payments.data ?? []).some((a) => a.enabled && ['feexpay', 'fedapay', 'paydunya', 'pawapay'].includes(a.provider))
  const first = active[0] ?? null
  const link = first && store ? salesPageUrl(store.slug, first.id).replace('?notrack', '') : null

  if (products.isPending) return <Skeleton className="h-56 w-full rounded-xl" />

  const steps: { done: boolean; title: string; text: string; to: string; cta: string; show: boolean }[] = [
    { show: true, done: list.length > 0, title: t('Créer un produit', 'Create a product'), text: t('Digital (ebook, formation…) ou physique (livré, payé à la livraison).', 'Digital (ebook, course…) or physical (delivered, paid on delivery).'), to: `${base}/products/new`, cta: t('Ajouter un produit', 'Add a product') },
    { show: list.length > 0, done: active.length > 0, title: t('Activer un produit', 'Activate a product'), text: t('Un produit inactif n’est pas visible par vos clients.', 'An inactive product is not visible to your customers.'), to: `${base}/products`, cta: t('Voir mes produits', 'View my products') },
    { show: needsZones, done: (zones.data ?? []).length > 0, title: t('Configurer la livraison', 'Set up delivery'), text: t('Zones et frais de livraison pour vos produits physiques.', 'Delivery zones and fees for your physical products.'), to: `${base}/zones`, cta: t('Ajouter une zone', 'Add a zone') },
    { show: needsPayments && canPayments, done: nativeOn, title: t('Activer le paiement en ligne', 'Turn on online payment'), text: t('Un de vos produits utilise le paiement intégré : activez au moins un moyen (FeexPay, FedaPay…).', 'One of your products uses built-in payment: turn on at least one method (FeexPay, FedaPay…).'), to: `${base}/settings?tab=payments`, cta: t('Configurer', 'Set up') },
  ]
  const visible = steps.filter((s) => s.show)
  const doneCount = visible.filter((s) => s.done).length

  return (
    <Card title={t('Bien démarrer', 'Get started')} description={t(`${doneCount}/${visible.length} étapes terminées · aucune commande pour l’instant sur la période`, `${doneCount}/${visible.length} steps done · no orders yet in this period`)}>
      <ol className="divide-y divide-line">
        {visible.map((s) => (
          <li key={s.title} className="flex items-start gap-3 py-3">
            <span className={cx('mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs', s.done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-line-strong text-muted')}>
              {s.done ? <Check className="size-3.5" /> : null}
            </span>
            <div className="min-w-0 flex-1">
              <p className={cx('text-sm font-medium', s.done && 'text-muted line-through')}>{s.title}</p>
              {!s.done && <p className="text-[13px] text-muted">{s.text}</p>}
            </div>
            {!s.done && (
              <ButtonLink to={s.to} size="sm" variant="primary">
                {s.cta}
              </ButtonLink>
            )}
          </li>
        ))}
      </ol>
      {link && (
        <div className="mt-3 rounded-lg bg-surface-2 p-3">
          <p className="text-sm font-medium">{t('Partagez votre page de vente pour recevoir vos premières commandes', 'Share your sales page to get your first orders')}</p>
          <p className="mt-0.5 text-[13px] text-muted">{t(`« ${first!.name} » : à mettre dans vos pubs, votre bio ou sur WhatsApp.`, `"${first!.name}": put it in your ads, your bio or on WhatsApp.`)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-md border border-line bg-surface px-2 py-1.5 text-[13px]">{link}</code>
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-sm hover:bg-surface-2"
              onClick={() => {
                void navigator.clipboard?.writeText(link).then(() => toast.success(t('Lien copié', 'Link copied')))
              }}
            >
              <Copy className="size-3.5" /> {t('Copier', 'Copy')}
            </button>
            <a href={`${link}?notrack`} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-sm hover:bg-surface-2">
              <ExternalLink className="size-3.5" /> {t('Ouvrir', 'Open')}
            </a>
          </div>
        </div>
      )}
      <div className="mt-3 flex justify-end">
        <ButtonLink to={`${base}/orders/new`} size="sm">
          <Plus className="size-4" /> {t('Saisir une commande reçue sur WhatsApp', 'Enter an order received on WhatsApp')}
        </ButtonLink>
      </div>
    </Card>
  )
}
