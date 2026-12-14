import { useQuery } from '@tanstack/react-query'
import { Activity, ArrowLeft, BarChart3, Filter, LayoutGrid, CreditCard, Crown, Mail, Megaphone, Menu, MessageSquareQuote, PanelLeftClose, PanelLeftOpen, Rocket, Send, Settings, Shield, Store, Users, Wallet, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router'
import { Logo } from '@/components/layout/Guards'
import { Button, cx } from '@/components/ui'
import { useMe } from '@/hooks/auth'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { LAST_STORE_KEY, readLocal, writeLocal } from '@/lib/storage'

const COLLAPSED_KEY = 'zuri:admin-sidebar-collapsed'

type Item = { to: string; label: string; icon: LucideIcon; end?: boolean; badge?: 'messages' | 'reviews' }
type Group = { title: string; items: Item[] }

/** Super admin menu, grouped by what the admin is doing. */
const groups = (): Group[] => [
  {
    title: t('Pilotage', 'Overview'),
    items: [
      { to: '/admin', label: t('Vue d’ensemble', 'Overview'), icon: BarChart3, end: true },
      { to: '/admin/activation', label: t('Démarrage', 'Activation'), icon: Rocket },
      { to: '/admin/adoption', label: t('Adoption des fonctions', 'Feature adoption'), icon: LayoutGrid },
      { to: '/admin/funnel', label: t('Parcours d’activation', 'Activation funnel'), icon: Filter },
    ],
  },
  {
    title: t('Vendeurs', 'Sellers'),
    items: [
      { to: '/admin/users', label: t('Comptes', 'Accounts'), icon: Users },
      { to: '/admin/stores', label: t('Boutiques', 'Stores'), icon: Store },
      { to: '/admin/reviews', label: t('Avis', 'Reviews'), icon: MessageSquareQuote, badge: 'reviews' },
    ],
  },
  {
    title: t('Argent', 'Money'),
    items: [
      { to: '/admin/subscriptions', label: t('Abonnements', 'Subscriptions'), icon: Crown },
      { to: '/admin/withdrawals', label: t('Retraits', 'Withdrawals'), icon: Wallet },
      { to: '/admin/card-accounts', label: t('Cartes via Zuri', 'Cards via Zuri'), icon: CreditCard },
    ],
  },
  {
    title: t('Communication', 'Communication'),
    items: [
      { to: '/admin/messages', label: t('Messages', 'Messages'), icon: Mail, badge: 'messages' },
      { to: '/admin/announcements', label: t('Annonces et campagnes', 'Announcements and campaigns'), icon: Megaphone },
      { to: '/admin/emails', label: t('Emails envoyés', 'Sent emails'), icon: Send },
    ],
  },
  {
    title: t('Plateforme', 'Platform'),
    items: [
      { to: '/admin/settings', label: t('Réglages', 'Settings'), icon: Settings },
      { to: '/admin/system', label: t('Système', 'System'), icon: Activity },
    ],
  },
]

/** Cadre du super admin : réservé aux administrateurs de la plateforme. Menu latéral groupé, tiroir sur téléphone. */
export default function AdminShell() {
  const { data: me } = useMe()
  const location = useLocation()
  // Pastilles : messages à lire et avis à valider (même requête que la vue d'ensemble, partagée en cache).
  const overview = useQuery({ queryKey: ['admin', 'overview'], queryFn: () => api.get<{ newMessages?: number; pendingReviews?: number }>('/admin/overview'), enabled: !!me?.isPlatformAdmin, refetchInterval: 60_000 })
  const counts = { messages: overview.data?.newMessages ?? 0, reviews: overview.data?.pendingReviews ?? 0 }
  const [collapsed, setCollapsed] = useState(() => readLocal(COLLAPSED_KEY) === '1')
  const [drawer, setDrawer] = useState(false)

  // The drawer closes after a choice, and the page does not scroll behind it.
  useEffect(() => setDrawer(false), [location.pathname])
  useEffect(() => {
    if (!drawer) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      removeEventListener('keydown', onKey)
    }
  }, [drawer])

  if (me && !me.isPlatformAdmin) return <Navigate to="/" replace />
  const last = readLocal(LAST_STORE_KEY) ?? me?.stores[0]?.id
  const all = groups()
  const current = all.flatMap((g) => g.items).find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)))
  const toggle = () => {
    writeLocal(COLLAPSED_KEY, collapsed ? '0' : '1')
    setCollapsed(!collapsed)
  }

  const nav = (mini: boolean) => (
    <nav className={cx('flex-1 overflow-y-auto py-2', mini ? 'px-2' : 'px-3')} aria-label={t('Menu du super admin', 'Super admin menu')}>
      {all.map((g, gi) => (
        <div key={g.title} className={cx(gi > 0 && 'mt-4')}>
          {mini ? gi > 0 && <div className="mx-2 mb-2 border-t border-line" aria-hidden /> : <p className="mb-1 px-3 text-[11px] font-semibold tracking-wider text-subtle uppercase">{g.title}</p>}
          <div className="space-y-0.5">
            {g.items.map((n) => {
              const count = n.badge ? counts[n.badge] : 0
              return (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  title={mini ? n.label : undefined}
                  className={({ isActive }) => cx('relative flex items-center gap-3 rounded-lg py-2 text-sm font-medium', mini ? 'justify-center px-0' : 'px-3', isActive ? 'bg-accent-soft text-fg' : 'text-muted hover:bg-surface-2 hover:text-fg')}
                >
                  <n.icon className="size-[18px] shrink-0" />
                  {mini ? <span className="sr-only">{n.label}</span> : <span className="min-w-0 flex-1 truncate">{n.label}</span>}
                  {count > 0 &&
                    (mini ? (
                      <span className="absolute top-1 right-1.5 size-2 rounded-full bg-accent" aria-label={t(`${count} en attente`, `${count} waiting`)} />
                    ) : (
                      <span className="tabular rounded-full bg-accent px-1.5 text-[11px] font-semibold text-accent-fg">{count}</span>
                    ))}
                </NavLink>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )

  const back = (mini: boolean) =>
    last && (
      <div className={cx('border-t border-line py-2', mini ? 'px-2' : 'px-3')}>
        <NavLink to={`/stores/${last}`} title={mini ? t('Mon tableau de bord', 'My dashboard') : undefined} className={cx('flex items-center gap-3 rounded-lg py-2 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg', mini ? 'justify-center' : 'px-3')}>
          <ArrowLeft className="size-[18px] shrink-0" />
          {mini ? <span className="sr-only">{t('Mon tableau de bord', 'My dashboard')}</span> : t('Mon tableau de bord', 'My dashboard')}
        </NavLink>
      </div>
    )

  const badge = (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-fg px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-bg">
      <Shield className="size-3" /> Super admin
    </span>
  )

  return (
    <div className={cx('min-h-dvh bg-bg transition-[padding] duration-200', collapsed ? 'lg:pl-[72px]' : 'lg:pl-64')}>
      {/* Computer: side menu, can be folded down to icons */}
      <aside className={cx('fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-surface transition-[width] duration-200 lg:flex', collapsed ? 'w-[72px]' : 'w-64')}>
        <div className={cx('flex h-14 items-center gap-2', collapsed ? 'justify-center' : 'justify-between pr-2 pl-5')}>
          {!collapsed && <Logo />}
          <Button variant="ghost" size="icon" onClick={toggle} aria-label={collapsed ? t('Déplier le menu', 'Expand menu') : t('Replier le menu', 'Collapse menu')} title={collapsed ? t('Déplier le menu', 'Expand menu') : t('Replier le menu', 'Collapse menu')}>
            {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
          </Button>
        </div>
        {!collapsed && <div className="px-5 pb-2">{badge}</div>}
        {nav(collapsed)}
        {back(collapsed)}
      </aside>

      {/* Phone and tablet: top bar with the current section, menu in a drawer */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-surface/95 px-3 backdrop-blur lg:hidden">
        <Button variant="ghost" size="icon" className="relative" onClick={() => setDrawer(true)} aria-label={t('Ouvrir le menu', 'Open menu')} aria-expanded={drawer}>
          <Menu className="size-5" />
          {counts.messages + counts.reviews > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-accent" aria-hidden />}
        </Button>
        <p className="min-w-0 flex-1 truncate font-semibold">{current?.label ?? 'Super admin'}</p>
        {badge}
      </header>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t('Menu du super admin', 'Super admin menu')}>
          <button type="button" className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} aria-label={t('Fermer le menu', 'Close menu')} />
          <div className="absolute inset-y-0 left-0 flex w-[min(18rem,86vw)] flex-col bg-surface shadow-xl">
            <div className="flex h-14 items-center justify-between pr-2 pl-4">
              <Logo />
              <Button variant="ghost" size="icon" onClick={() => setDrawer(false)} aria-label={t('Fermer le menu', 'Close menu')}>
                <X className="size-5" />
              </Button>
            </div>
            <div className="px-4 pb-2">{badge}</div>
            {nav(false)}
            {back(false)}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
