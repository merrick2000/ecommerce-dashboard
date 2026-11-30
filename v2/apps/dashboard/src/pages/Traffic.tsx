/**
 * Trafic : combien de visiteurs, d'où ils viennent, ce qu'ils font et ce qui vend vraiment.
 * Données : visites des pages de vente (collecte interne, robots exclus) et commandes web.
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Clock, Copy, Eye, Globe, Megaphone, Monitor, MousePointerClick, Smartphone, Tablet, Target, Users } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Bar, CartesianGrid, ComposedChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Flag } from '@/components/Flag'
import { Delta, Kpi } from '@/components/Kpi'
import { Card, cx, EmptyState, ErrorState, PageHeader, Segmented, Select, Skeleton } from '@/components/ui'
import { useToast } from '@/components/Toast'
import { useCan, useCurrentStore, useStoreId } from '@/hooks/auth'
import { useProducts } from '@/hooks/resources'
import { api } from '@/lib/api'
import { lmap, t } from '@/lib/i18n'
import { day, isoDay, money, num, percent } from '@/lib/format'
import { CHANNEL, regionName, type Channel } from '@/lib/traffic'


type Outcome = { orders: number; revenue: number | null; conversion: number | null }
/** Dernier clic à la racine, premier clic dans `first`. */
type Attributed = Outcome & { first: Outcome }
type Model = 'last' | 'first'
const MODEL_HINT = lmap<Model>({
  last: ['Dernier clic : la commande revient à la dernière source (hors accès direct) avant l’achat. Ce qui a déclenché l’achat.', 'Last click: the order goes to the last source (excluding direct visits) before the purchase. What triggered the purchase.'],
  first: ['Premier clic : la commande revient à la source de la toute première visite. Ce qui a fait découvrir ta boutique.', 'First click: the order goes to the source of the very first visit. What made people discover your store.'],
})
const pickModel = <T extends Attributed>(r: T, m: Model): Outcome => (m === 'first' ? r.first : r)

interface Traffic {
  range: { from: string; to: string }
  revenueVisible: boolean
  live: number
  current: {
    visitors: number
    sessions: number
    views: number
    engaged: number
    returning: number
    newVisitors: number
    orders: number
    paidOrders: number
    revenue: number | null
    conversion: number | null
    engagement: number | null
    viewsPerVisit: number | null
  }
  previous: { visitors: number; sessions: number; views: number; orders: number; revenue: number | null; conversion: number | null }
  daily: { day: string; visitors: number; views: number; orders: number }[]
  funnel: { visits: number; scrolled: number; clicked: number; started: number; ordered: number; paid: number }
  attribution: { orders: number; tracked: number; multiVisit: number; switched: number; avgVisits: number | null; avgHours: number | null }
  channels: ({ channel: Channel; visitors: number; sessions: number; paidVisitors: number } & Attributed)[]
  campaigns: ({ source: string | null; medium: string | null; campaign: string; channel: Channel; visitors: number } & Attributed)[]
  referrers: { host: string; channel: Channel; visitors: number }[]
  devices: { device: string; visitors: number }[]
  countries: { country: string; visitors: number }[]
  products: { id: string; name: string; visitors: number; views: number; started: number; orders: number; revenue: number | null; conversion: number | null }[]
  hours: { hour: number; visitors: number; orders: number }[]
}


const DEVICE_LABEL: Record<string, string> = lmap({ mobile: ['Mobile', 'Mobile'], desktop: ['Ordinateur', 'Desktop'], tablet: ['Tablette', 'Tablet'], unknown: ['Inconnu', 'Unknown'] })
const DEVICE_ICON: Record<string, ReactNode> = {
  mobile: <Smartphone className="size-4" />,
  desktop: <Monitor className="size-4" />,
  tablet: <Tablet className="size-4" />,
  unknown: <Monitor className="size-4" />,
}

const PRESETS = [{ value: '1' }, { value: '7' }, { value: '30' }, { value: '90' }] as const
type Preset = (typeof PRESETS)[number]['value']


const share = (a: number, total: number) => (total > 0 ? Math.round((a / total) * 100) : 0)
/** Part en texte : « moins de 1 % » plutôt que « 0 % » quand il y a quand même quelque chose. */
const shareLabel = (a: number, total: number) => (a > 0 && total > 0 && (a / total) * 100 < 1 ? t('< 1 %', '< 1%') : t(`${share(a, total)} %`, `${share(a, total)}%`))

const FB_PARAMS = 'utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}'
const TT_PARAMS = 'utm_source=tiktok&utm_medium=paid&utm_campaign=__CAMPAIGN_NAME__&utm_content=__CID_NAME__'

export default function Traffic() {
  const storeId = useStoreId()
  const { store } = useCurrentStore()
  const canProducts = useCan('products.view')
  const products = useProducts(canProducts)
  const [preset, setPreset] = useState<Preset>('30')
  const [productId, setProductId] = useState('')
  const [model, setModel] = useState<Model>('last')
  const range = useMemo(() => {
    const to = new Date()
    const from = new Date()
    from.setDate(from.getDate() - (Number(preset) - 1))
    return { from: isoDay(from), to: isoDay(to) }
  }, [preset])
  const q = useQuery({
    queryKey: ['store', storeId, 'traffic', range.from, range.to, productId],
    queryFn: () => api.get<Traffic>(`/stores/${storeId}/stats/traffic`, { ...range, ...(productId ? { productId } : {}) }),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  })
  const currency = store?.currency ?? 'XOF'
  const base = `/stores/${storeId}`

  const productOptions = [{ value: '', label: t('Tous les produits', 'All products') }, ...(products.data ?? []).map((p) => ({ value: p.id, label: p.name }))]
  const header = (
    <PageHeader
      title={t('Statistiques', 'Statistics')}
      description={preset === '1' ? t('Aujourd’hui, comparé à hier', 'Today, compared to yesterday') : t(`${preset} derniers jours, comparés aux ${preset} précédents`, `Last ${preset} days, compared to the previous ${preset}`)}
      actions={
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {canProducts && (products.data?.length ?? 0) > 1 && <Select aria-label={t('Produit', 'Product')} value={productId} onChange={(e) => setProductId(e.target.value)} options={productOptions} wrapClass="min-w-0 flex-1 sm:w-56 sm:flex-none" />}
          <Segmented label={t('Période', 'Period')} value={preset} onChange={setPreset} options={PRESETS.map((p) => ({ value: p.value, label: p.value === '1' ? t('Auj.', 'Today') : t(`${p.value} j`, `${p.value} d`) }))} />
        </div>
      }
    />
  )

  if (q.error && !q.data)
    return (
      <>
        {header}
        <ErrorState error={q.error} onRetry={() => void q.refetch()} />
      </>
    )
  if (!q.data)
    return (
      <>
        {header}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="mt-4 h-72 rounded-xl" />
      </>
    )

  const td = q.data
  const c = td.current
  const p = td.previous
  const rv = td.revenueVisible

  return (
    <div className={cx('transition-opacity', q.isFetching && 'opacity-70')}>
      {header}
      <LivePill n={td.live} to={`${base}/traffic/live`} />

      {c.visitors === 0 && p.visitors === 0 ? (
        <div className="mt-4 space-y-4">
          <EmptyState
            icon={<Users className="size-5" />}
            title={t('Pas encore de visiteurs sur la période', 'No visitors yet in this period')}
            description={t('Chaque visite de tes pages de vente est comptée ici (les robots et tes propres aperçus sont exclus). Partage le lien de ton produit dans tes pubs, ton statut WhatsApp ou ta bio.', 'Every visit to your sales pages is counted here (bots and your own previews are excluded). Share your product link in your ads, your WhatsApp status or your bio.')}
          />
          <UtmGuide />
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label={t('Visiteurs', 'Visitors')} value={num(c.visitors)} icon={<Users className="size-4" />} delta={<Delta current={c.visitors} previous={p.visitors} />} hint={c.returning ? `${num(c.returning)} ${t('revenus', 'returning')}` : undefined} />
            <Kpi label={t('Pages vues', 'Page views')} value={num(c.views)} icon={<Eye className="size-4" />} delta={<Delta current={c.views} previous={p.views} />} hint={c.viewsPerVisit ? t(`${String(c.viewsPerVisit).replace('.', ',')} par visite`, `${c.viewsPerVisit} per visit`) : undefined} />
            <Kpi label="Conversion" value={percent(c.conversion)} icon={<Target className="size-4" />} hint={`${num(c.orders)} ${c.orders > 1 ? t('commandes', 'orders') : t('commande', 'order')}`} delta={p.conversion != null && c.conversion != null ? <Delta current={c.conversion} previous={p.conversion} /> : undefined} />
            <Kpi label={t('Visites engagées', 'Engaged visits')} value={percent(c.engagement)} icon={<MousePointerClick className="size-4" />} hint={t('défilent, cliquent ou remplissent', 'scroll, click or fill in')} />
          </div>

          <div className="mt-4">
            <TrafficChart data={td.daily} />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card title={t('Provenance', 'Sources')} description={t('D’où viennent tes visiteurs et ce qu’ils achètent', 'Where your visitors come from and what they buy')} actions={<ModelSwitch value={model} onChange={setModel} />}>
              <p className="mb-4 text-[12.5px] text-muted">{MODEL_HINT[model]}</p>
              <ChannelList rows={td.channels} rv={rv} currency={currency} model={model} />
            </Card>
            <Card title={t('Parcours', 'Journey')} description={t('Ce que font les visiteurs, de l’arrivée à la commande', 'What visitors do, from arrival to order')}>
              <Funnel f={td.funnel} digital={store?.kind === 'digital'} />
              <Journey a={td.attribution} />
            </Card>
          </div>

          <div className="mt-4">
            <Card title={t('Campagnes', 'Campaigns')} description={td.campaigns.length ? (model === 'last' ? t('Liens de pub suivis avec des paramètres UTM · commandes au dernier clic', 'Ad links tracked with UTM parameters · orders by last click') : t('Liens de pub suivis avec des paramètres UTM · commandes au premier clic', 'Ad links tracked with UTM parameters · orders by first click')) : t('Liens de pub suivis avec des paramètres UTM', 'Ad links tracked with UTM parameters')} actions={td.campaigns.length ? <ModelSwitch value={model} onChange={setModel} /> : <Megaphone className="size-4 text-subtle" />}>
              {td.campaigns.length ? <CampaignList rows={td.campaigns} rv={rv} currency={currency} model={model} /> : <UtmGuide inline />}
            </Card>
          </div>

          {!productId && td.products.length > 0 && (
            <div className="mt-4">
              <Card title={t('Produits', 'Products')} description={t('Visiteurs et conversion par page de vente', 'Visitors and conversion per sales page')}>
                <ProductList rows={td.products} rv={rv} currency={currency} base={base} />
              </Card>
            </div>
          )}

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Card title={t('Appareils', 'Devices')}>
              <Devices rows={td.devices} />
            </Card>
            <Card title={t('Pays', 'Countries')} actions={<Globe className="size-4 text-subtle" />}>
              <SimpleBars rows={td.countries.map((r) => ({ key: r.country, label: regionName(r.country), value: r.visitors, icon: <Flag code={r.country} /> }))} empty={t('Aucune donnée.', 'No data.')} />
            </Card>
            <Card title={t('Sites référents', 'Referring sites')} description={t('Liens cliqués sur d’autres sites', 'Links clicked on other sites')}>
              <SimpleBars rows={td.referrers.map((r) => ({ key: r.host, label: r.host, value: r.visitors, color: CHANNEL[r.channel]?.color }))} empty={t('Aucun site référent : les visiteurs arrivent par des liens directs ou des pubs.', 'No referring sites: visitors come from direct links or ads.')} />
            </Card>
          </div>

          <div className="mt-4">
            <Card title={t('Heures de visite', 'Visit hours')} description={t('Heure locale de la boutique : utile pour programmer tes pubs et tes statuts', 'Store local time: useful to schedule your ads and statuses')} actions={<Clock className="size-4 text-subtle" />}>
              <Hours rows={td.hours} />
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function LivePill({ n, to }: { n: number; to: string }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] transition-colors hover:border-line-strong">
      <span className="relative flex size-2.5">
        {n > 0 && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />}
        <span className={cx('relative inline-flex size-2.5 rounded-full', n > 0 ? 'bg-emerald-500' : 'bg-line-strong')} />
      </span>
      <span>
        <span className="tabular font-semibold">{num(n)}</span> <span className="text-muted">{n > 1 ? t('visiteurs en ce moment', 'visitors right now') : t('visiteur en ce moment', 'visitor right now')}</span>
      </span>
      <span className="inline-flex items-center gap-1 border-l border-line pl-2 font-medium text-accent">
        <Globe className="size-3.5" /> {t('Voir en direct', 'View live')}
      </span>
    </Link>
  )
}

function TrafficChart({ data }: { data: Traffic['daily'] }) {
  const single = data.length <= 1
  return (
    <Card title={t('Évolution', 'Trend')} description={t('Visiteurs par jour et commandes reçues', 'Visitors per day and orders received')}>
      {single ? (
        <p className="text-sm text-muted">{t('Choisis une période de plusieurs jours pour voir l’évolution.', 'Pick a period of several days to see the trend.')}</p>
      ) : (
        <div className="h-56 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: -8 }}>
              <defs>
                <linearGradient id="fillVisitors" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="day" tickFormatter={day} tick={{ fontSize: 11, fill: 'var(--subtle)' }} axisLine={false} tickLine={false} minTickGap={24} />
              <YAxis yAxisId="v" tick={{ fontSize: 11, fill: 'var(--subtle)' }} axisLine={false} tickLine={false} width={40} allowDecimals={false} />
              <YAxis yAxisId="o" orientation="right" tick={{ fontSize: 11, fill: 'var(--subtle)' }} axisLine={false} tickLine={false} width={28} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: 'var(--surface-2)' }}
                contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 13, color: 'var(--fg)' }}
                labelFormatter={(l) => day(String(l))}
                formatter={(v, name) => [num(Number(v)), name === 'visitors' ? t('Visiteurs', 'Visitors') : t('Commandes', 'Orders')]}
              />
              <Bar yAxisId="o" dataKey="orders" fill="#10b981" radius={[3, 3, 0, 0]} maxBarSize={14} opacity={0.85} />
              <Area yAxisId="v" type="monotone" dataKey="visitors" stroke="var(--accent)" strokeWidth={2} fill="url(#fillVisitors)" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
      {!single && (
        <div className="mt-2 flex gap-4 text-[12.5px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded bg-accent" /> {t('Visiteurs', 'Visitors')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-emerald-500" /> {t('Commandes', 'Orders')}
          </span>
        </div>
      )}
    </Card>
  )
}

function Meter({ value, max, color }: { value: number; max: number; color?: string }) {
  return (
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
      <div className="h-full rounded-full bg-accent" style={{ width: `${max > 0 ? Math.max((value / max) * 100, value > 0 ? 2 : 0) : 0}%`, background: color }} />
    </div>
  )
}

function Dot({ color }: { color: string }) {
  return <span className="size-2.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
}

/** Ligne secondaire : commandes, conversion, chiffre (si visible) selon le modèle, et l'écart avec l'autre modèle. */
function OutcomeLine({ o, other, model, rv, currency }: { o: Outcome; other: Outcome; model: Model; rv: boolean; currency: string }) {
  const diff = other.orders - o.orders
  return (
    <div className="tabular mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[12.5px] text-muted">
      <span>
        <span className={cx(o.orders > 0 && 'font-medium text-fg')}>{num(o.orders)}</span> {o.orders > 1 ? t('commandes', 'orders') : t('commande', 'order')}
      </span>
      {o.conversion != null && <span>{t('conversion', 'conversion')} {percent(o.conversion)}</span>}
      {rv && o.revenue != null && o.revenue > 0 && <span>{money(o.revenue, currency)} {t('encaissés', 'collected')}</span>}
      {diff !== 0 && (
        <span className="text-subtle">
          {num(other.orders)} {model === 'last' ? t('au premier clic', 'by first click') : t('au dernier clic', 'by last click')}
        </span>
      )}
    </div>
  )
}

function ModelSwitch({ value, onChange }: { value: Model; onChange: (m: Model) => void }) {
  return (
    <Segmented
      label={t('Attribution', 'Attribution')}
      value={value}
      onChange={onChange}
      options={[
        { value: 'last', label: t('Dernier clic', 'Last click') },
        { value: 'first', label: t('Premier clic', 'First click') },
      ]}
    />
  )
}

/** Parcours d'achat : combien de visites et de temps avant d'acheter. */
function Journey({ a }: { a: Traffic['attribution'] }) {
  if (!a.tracked) return null
  const hours = a.avgHours ?? 0
  const delay = hours < 1 ? t('moins d’une heure', 'less than an hour') : hours < 48 ? `${Math.round(hours)} h` : t(`${Math.round(hours / 24)} jours`, `${Math.round(hours / 24)} days`)
  return (
    <div className="mt-5 rounded-lg bg-surface-2 p-3 text-[13px]">
      <p className="font-medium">{t('Avant d’acheter', 'Before buying')}</p>
      <ul className="mt-1.5 space-y-1 text-muted">
        <li>
          <span className="font-medium text-fg">{t(`${share(a.multiVisit, a.tracked)} %`, `${share(a.multiVisit, a.tracked)}%`)}</span> {t(`des acheteurs sont venus plusieurs fois (en moyenne ${String(a.avgVisits ?? 1).replace('.', ',')} visites)`, `of buyers came several times (${a.avgVisits ?? 1} visits on average)`)}
        </li>
        <li>
          <span className="font-medium text-fg">{delay}</span> {t('en moyenne entre la première visite et la commande', 'on average between the first visit and the order')}
        </li>
        {a.switched > 0 && (
          <li>
            <span className="font-medium text-fg">{num(a.switched)}</span> {a.switched > 1 ? t('commandes', 'orders') : t('commande', 'order')}{t(' : découverte par une source, achat après une autre', ': discovered through one source, bought after another')}
          </li>
        )}
      </ul>
      {a.tracked < a.orders && <p className="mt-1.5 text-[12px] text-subtle">{t(`Parcours retrouvé pour ${num(a.tracked)} commandes sur ${num(a.orders)}.`, `Journey found for ${num(a.tracked)} of ${num(a.orders)} orders.`)}</p>}
    </div>
  )
}

function ChannelList({ rows, rv, currency, model }: { rows: Traffic['channels']; rv: boolean; currency: string; model: Model }) {
  if (!rows.length) return <p className="text-sm text-muted">{t('Aucune donnée.', 'No data.')}</p>
  const max = Math.max(...rows.map((r) => r.visitors))
  const total = rows.reduce((a, r) => a + r.visitors, 0)
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => {
        const ch = CHANNEL[r.channel] ?? CHANNEL.referral
        return (
          <li key={r.channel}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <Dot color={ch.color} />
                <span className="truncate font-medium">{ch.label}</span>
                {r.paidVisitors > 0 && <span className="shrink-0 rounded bg-surface-2 px-1.5 py-px text-[11.5px] text-muted">{t(`${share(r.paidVisitors, r.visitors)} % pub`, `${share(r.paidVisitors, r.visitors)}% ads`)}</span>}
              </span>
              <span className="tabular shrink-0">
                {num(r.visitors)} <span className="text-muted">· {shareLabel(r.visitors, total)}</span>
              </span>
            </div>
            <Meter value={r.visitors} max={max} color={ch.color} />
            <OutcomeLine o={pickModel(r, model)} other={pickModel(r, model === 'last' ? 'first' : 'last')} model={model} rv={rv} currency={currency} />
          </li>
        )
      })}
    </ul>
  )
}

function Funnel({ f, digital }: { f: Traffic['funnel']; digital: boolean }) {
  const steps = [
    { label: t('Arrivent sur la page', 'Land on the page'), value: f.visits },
    { label: t('Font défiler la page', 'Scroll the page'), value: f.scrolled },
    { label: t('Cliquent sur un bouton', 'Click a button'), value: f.clicked },
    { label: t('Commencent le formulaire', 'Start the form'), value: f.started },
    { label: t('Commandent', 'Order'), value: f.ordered },
    ...(digital || f.paid > 0 ? [{ label: t('Paient', 'Pay'), value: f.paid }] : []),
  ]
  const top = Math.max(f.visits, 1)
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => {
        const prev = i > 0 ? steps[i - 1]!.value : null
        const lost = prev != null && prev > 0 ? Math.round(((prev - s.value) / prev) * 100) : null
        return (
          <li key={s.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">{s.label}</span>
              <span className="tabular shrink-0">
                {num(s.value)} <span className="text-muted">· {shareLabel(s.value, top)}</span>
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${Math.max(share(s.value, top), s.value > 0 ? 2 : 0)}%`, opacity: 1 - i * 0.1 }} />
            </div>
            {lost != null && lost > 0 && <p className="mt-0.5 text-[12px] text-subtle">{t(`${lost} % perdus à cette étape`, `${lost}% lost at this step`)}</p>}
          </li>
        )
      })}
    </ol>
  )
}

function CampaignList({ rows, rv, currency, model }: { rows: Traffic['campaigns']; rv: boolean; currency: string; model: Model }) {
  const max = Math.max(...rows.map((r) => r.visitors))
  return (
    <ul className="grid gap-x-8 gap-y-3.5 md:grid-cols-2">
      {rows.map((r) => {
        const ch = CHANNEL[r.channel] ?? CHANNEL.campaign
        return (
          <li key={`${r.source}|${r.campaign}`}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0">
                <span className="block truncate font-medium" title={r.campaign}>
                  {r.campaign}
                </span>
                <span className="flex items-center gap-1.5 text-[12px] text-muted">
                  <Dot color={ch.color} /> {r.source ?? ch.label}
                  {r.medium ? ` · ${r.medium}` : ''}
                </span>
              </span>
              <span className="tabular shrink-0">{num(r.visitors)} <span className="text-muted">{t('visiteurs', 'visitors')}</span></span>
            </div>
            <Meter value={r.visitors} max={max} color={ch.color} />
            <OutcomeLine o={pickModel(r, model)} other={pickModel(r, model === 'last' ? 'first' : 'last')} model={model} rv={rv} currency={currency} />
          </li>
        )
      })}
    </ul>
  )
}

function ProductList({ rows, rv, currency, base }: { rows: Traffic['products']; rv: boolean; currency: string; base: string }) {
  const max = Math.max(...rows.map((r) => r.visitors))
  return (
    <ul className="grid gap-x-8 gap-y-3.5 md:grid-cols-2">
      {rows.map((r) => (
        <li key={r.id}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <Link to={`${base}/products/${r.id}`} className="min-w-0 truncate font-medium hover:underline" title={r.name}>
              {r.name}
            </Link>
            <span className="tabular shrink-0">{num(r.visitors)} <span className="text-muted">{t('visiteurs', 'visitors')}</span></span>
          </div>
          <Meter value={r.visitors} max={max} />
          <div className="tabular mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[12.5px] text-muted">
            <span>{num(r.started)} {r.started > 1 ? t('formulaires commencés', 'forms started') : t('formulaire commencé', 'form started')}</span>
            <span>
              <span className={cx(r.orders > 0 && 'font-medium text-fg')}>{num(r.orders)}</span> {r.orders > 1 ? t('commandes', 'orders') : t('commande', 'order')}
            </span>
            {r.conversion != null && <span>{t('conversion', 'conversion')} {percent(r.conversion)}</span>}
            {rv && r.revenue != null && r.revenue > 0 && <span>{money(r.revenue, currency)}</span>}
          </div>
        </li>
      ))}
    </ul>
  )
}

function Devices({ rows }: { rows: Traffic['devices'] }) {
  const total = rows.reduce((a, r) => a + r.visitors, 0)
  if (!total) return <p className="text-sm text-muted">{t('Aucune donnée.', 'No data.')}</p>
  const colors: Record<string, string> = { mobile: 'var(--accent)', desktop: '#64748B', tablet: '#8B5CF6', unknown: 'var(--line-strong)' }
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-2">
        {rows.map((r) => (
          <div key={r.device} style={{ width: `${(r.visitors / total) * 100}%`, background: colors[r.device] ?? colors.unknown }} />
        ))}
      </div>
      <ul className="mt-4 space-y-2.5">
        {rows.map((r) => {
          const known = r.device in DEVICE_ICON ? r.device : 'unknown'
          const d = { label: DEVICE_LABEL[known], icon: DEVICE_ICON[known] }
          return (
            <li key={r.device} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: colors[r.device] ?? colors.unknown }} />
                <span className="text-muted">{d.icon}</span>
                {d.label}
              </span>
              <span className="tabular">
                {shareLabel(r.visitors, total)} <span className="text-muted">· {num(r.visitors)}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function SimpleBars({ rows, empty }: { rows: { key: string; label: string; value: number; color?: string; icon?: ReactNode }[]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-muted">{empty}</p>
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              {r.icon}
              <span className="min-w-0 truncate" title={r.label}>
                {r.label}
              </span>
            </span>
            <span className="tabular shrink-0 text-muted">{num(r.value)}</span>
          </div>
          <Meter value={r.value} max={max} color={r.color} />
        </li>
      ))}
    </ul>
  )
}

function Hours({ rows }: { rows: Traffic['hours'] }) {
  const max = Math.max(1, ...rows.map((r) => r.visitors))
  const peak = rows.reduce((a, r) => (r.visitors > a.visitors ? r : a), rows[0]!)
  const bestOrders = rows.reduce((a, r) => (r.orders > a.orders ? r : a), rows[0]!)
  return (
    <div>
      {peak.visitors > 0 && (
        <p className="mb-3 text-sm">
          {t('Pic de visites vers', 'Visits peak around')} <span className="font-semibold">{peak.hour} h</span>
          {bestOrders.orders > 0 && (
            <>
              {' '}
              · {t('le plus de commandes vers', 'most orders around')} <span className="font-semibold">{bestOrders.hour} h</span>
            </>
          )}
        </p>
      )}
      <div className="flex h-28 items-end gap-[3px]">
        {rows.map((r) => (
          <div key={r.hour} className="group relative flex h-full flex-1 flex-col justify-end" title={t(`${r.hour} h : ${num(r.visitors)} visites, ${num(r.orders)} commandes`, `${r.hour} h: ${num(r.visitors)} visits, ${num(r.orders)} orders`)}>
            <div className={cx('w-full rounded-t-[3px] transition-colors', r.hour === peak.hour && peak.visitors > 0 ? 'bg-accent' : 'bg-accent/35 group-hover:bg-accent/60')} style={{ height: `${Math.max((r.visitors / max) * 100, r.visitors > 0 ? 3 : 1)}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-subtle">
        <span>0 h</span>
        <span>6 h</span>
        <span>12 h</span>
        <span>18 h</span>
        <span>23 h</span>
      </div>
    </div>
  )
}

/** Comment suivre ses pubs : paramètres UTM à coller dans Facebook / TikTok Ads. */
function UtmGuide({ inline }: { inline?: boolean }) {
  const toast = useToast()
  const copy = (v: string) => void navigator.clipboard?.writeText(v).then(() => toast.success(t('Paramètres copiés', 'Parameters copied')))
  const body = (
    <div className="space-y-3 text-sm">
      <p className="text-muted">{t('Pour savoir quelle pub vend vraiment, ajoute ces paramètres à tes liens publicitaires. Chaque campagne apparaîtra ici avec ses visiteurs, ses commandes et son taux de conversion.', 'To know which ad really sells, add these parameters to your ad links. Each campaign will show up here with its visitors, orders and conversion rate.')}</p>
      {[
        { label: t('Facebook et Instagram Ads', 'Facebook and Instagram Ads'), hint: t('Dans la publicité : Paramètres d’URL', 'In the ad: URL parameters'), value: FB_PARAMS },
        { label: 'TikTok Ads', hint: t('Dans l’annonce : Paramètres d’URL', 'In the ad: URL parameters'), value: TT_PARAMS },
      ].map((x) => (
        <div key={x.label} className="rounded-lg border border-line bg-surface-2 p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-medium">{x.label}</p>
              <p className="text-[12.5px] text-muted">{x.hint}</p>
            </div>
            <button type="button" onClick={() => copy(x.value)} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-[13px] hover:bg-surface-2">
              <Copy className="size-3.5" /> {t('Copier', 'Copy')}
            </button>
          </div>
          <code className="mt-2 block break-all rounded-md bg-surface px-2 py-1.5 text-[12px]">{x.value}</code>
        </div>
      ))}
      <p className="text-[12.5px] text-muted">{t('Pour un lien partagé à la main (statut WhatsApp, influenceur), ajoute par exemple ?utm_source=whatsapp&utm_campaign=statut-lundi à la fin du lien.', 'For a link shared by hand (WhatsApp status, influencer), add for example ?utm_source=whatsapp&utm_campaign=status-monday at the end of the link.')}</p>
    </div>
  )
  return inline ? body : <Card title={t('Suivre tes pubs', 'Track your ads')}>{body}</Card>
}
