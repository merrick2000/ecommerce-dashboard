import type { ActivityItem } from '@zuri/shared'
import { Activity as ActivityIcon, Bot, Box, ChevronRight, CreditCard, Lock, Settings, ShoppingBag, Tag, Truck, User, Users } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Button, Card, cx, EmptyState, ErrorState, ListSkeleton, PageHeader, Select } from '@/components/ui'
import { useCan, useCurrentStore } from '@/hooks/auth'
import { useActivity, usePeople } from '@/hooks/team'
import { intlLocale, t } from '@/lib/i18n'

// Fonction (et non tableau figé) : les libellés suivent la langue de l'interface.
const types = (): { value: string; label: string }[] => [
  { value: '', label: t('Tout', 'All') },
  { value: 'order', label: t('Commandes', 'Orders') },
  { value: 'product', label: t('Produits', 'Products') },
  { value: 'promo', label: t('Codes promo', 'Promo codes') },
  { value: 'zone', label: t('Livraison', 'Delivery') },
  { value: 'store', label: t('Boutique', 'Store') },
  { value: 'team', label: t('Équipe', 'Team') },
  { value: 'payment_account', label: t('Paiements', 'Payments') },
]

const ICONS: Record<string, ReactNode> = {
  order: <ShoppingBag className="size-4" />,
  product: <Box className="size-4" />,
  promo: <Tag className="size-4" />,
  zone: <Truck className="size-4" />,
  store: <Settings className="size-4" />,
  team: <Users className="size-4" />,
  payment_account: <CreditCard className="size-4" />,
}

const timeFmt = () => new Intl.DateTimeFormat(intlLocale(), { hour: '2-digit', minute: '2-digit' })
const dayFmt = () => new Intl.DateTimeFormat(intlLocale(), { weekday: 'long', day: 'numeric', month: 'long' })

function dayKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function dayLabel(d: Date) {
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (dayKey(d) === dayKey(today)) return t('Aujourd’hui', 'Today')
  if (dayKey(d) === dayKey(yesterday)) return t('Hier', 'Yesterday')
  const s = dayFmt().format(d)
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Acteur lisible : un membre, le client (commande passée en ligne) ou le système (paiement, relance). */
function actorLabel(item: ActivityItem) {
  if (item.actor) return item.actor.name
  return item.entityType === 'order' && (item.action === 'created' || item.action === 'order.created') ? t('Client', 'Customer') : t('Système', 'System')
}

function Row({ item, base }: { item: ActivityItem; base: string }) {
  const href = item.entityId && item.entityType === 'order' ? `${base}/orders/${item.entityId}` : item.entityId && item.entityType === 'product' ? `${base}/products/${item.entityId}` : null
  const actor = actorLabel(item)
  const content = (
    <>
      <span className={cx('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full', item.actor ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-muted')}>
        {ICONS[item.entityType] ?? (item.actor ? <User className="size-4" /> : <Bot className="size-4" />)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-medium">{actor}</span> <span className="text-muted">{item.message}</span>
          {item.via === 'api' && <span className="ml-1.5 rounded-full bg-violet-100 px-1.5 py-0.5 text-[10.5px] font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-300">{t('via API', 'via API')}</span>}
        </p>
        <p className="mt-0.5 text-[12px] text-subtle">
          {timeFmt().format(new Date(item.at))}
          {item.entityLabel && <> · {item.entityLabel}</>}
        </p>
      </div>
      {href && <ChevronRight className="mt-2 size-4 shrink-0 text-subtle" />}
    </>
  )
  return (
    <li>
      {href ? (
        <Link to={href} className="-mx-2 flex items-start gap-3 rounded-lg px-2 py-2.5 hover:bg-surface-2">
          {content}
        </Link>
      ) : (
        <div className="flex items-start gap-3 py-2.5">{content}</div>
      )}
    </li>
  )
}

export default function Activity() {
  const { storeId } = useCurrentStore()
  const can = useCan('activity.view')
  const [userId, setUserId] = useState('')
  const [entityType, setEntityType] = useState('')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<ActivityItem[]>([])
  const assignees = usePeople(can)
  const { data, error, isPending, isFetching, refetch } = useActivity({ page, userId: userId ? Number(userId) : undefined, entityType: entityType || undefined })

  // Accumule les pages (« Voir plus ») ; la page 1 remplace tout (filtres, rafraîchissement auto).
  useEffect(() => {
    if (!data) return
    setItems((prev) => {
      if (data.page === 1) return data.data
      const seen = new Set(prev.map((i) => i.id))
      return [...prev, ...data.data.filter((i) => !seen.has(i.id))]
    })
  }, [data])

  const changeFilter = (fn: () => void) => {
    fn()
    setPage(1)
    setItems([])
  }

  if (!can)
    return (
      <EmptyState
        icon={<Lock className="size-5" />}
        title={t('Accès réservé', 'Restricted access')}
        description={t('Le journal d’activité est réservé aux responsables de la boutique.', 'The activity log is only for store managers.')}
      />
    )

  const base = `/stores/${storeId}`
  const groups: { label: string; items: ActivityItem[] }[] = []
  for (const item of items) {
    const label = dayLabel(new Date(item.at))
    const last = groups[groups.length - 1]
    if (last?.label === label) last.items.push(item)
    else groups.push({ label, items: [item] })
  }
  const hasMore = data ? data.page * data.pageSize < data.total : false

  return (
    <>
      <PageHeader title={t('Historique', 'History')} description={t('Qui a fait quoi, et quand : commandes, appels, notes, produits, équipe.', 'Who did what, and when: orders, calls, notes, products, team.')} />

      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:max-w-xl">
        <Select
          aria-label={t('Membre', 'Member')}
          value={userId}
          onChange={(e) => changeFilter(() => setUserId(e.target.value))}
          options={[{ value: '', label: t('Tous les membres', 'All members') }, ...(assignees.data ?? []).map((a) => ({ value: String(a.userId), label: a.name }))]}
        />
        <Select aria-label={t('Type', 'Type')} value={entityType} onChange={(e) => changeFilter(() => setEntityType(e.target.value))} options={types()} />
      </div>

      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending && !items.length ? (
        <ListSkeleton rows={6} />
      ) : !items.length ? (
        <EmptyState
          icon={<ActivityIcon className="size-5" />}
          title={t('Aucune activité', 'No activity')}
          description={userId || entityType ? t('Rien ne correspond à ces filtres.', 'Nothing matches these filters.') : t('Les actions de l’équipe et les nouvelles commandes apparaîtront ici.', 'Team actions and new orders will show up here.')}
        />
      ) : (
        <div className="max-w-3xl space-y-4">
          {groups.map((g) => (
            <Card key={g.label} title={g.label}>
              <ul className="divide-y divide-line">
                {g.items.map((i) => (
                  <Row key={i.id} item={i} base={base} />
                ))}
              </ul>
            </Card>
          ))}
          {hasMore && (
            <div className="flex justify-center">
              <Button onClick={() => setPage((p) => p + 1)} loading={isFetching}>
                {t('Voir plus', 'Show more')}
              </Button>
            </div>
          )}
        </div>
      )}
    </>
  )
}
