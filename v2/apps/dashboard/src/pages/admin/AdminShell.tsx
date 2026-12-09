import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, BarChart3, CreditCard, Crown, Mail, Megaphone, MessageSquareQuote, Rocket, Settings, Shield, Store, Users, Wallet } from 'lucide-react'
import { Navigate, NavLink, Outlet } from 'react-router'
import { Logo } from '@/components/layout/Guards'
import { cx } from '@/components/ui'
import { useMe } from '@/hooks/auth'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { LAST_STORE_KEY, readLocal } from '@/lib/storage'

const nav = () => [
  { to: '/admin', label: t('Vue d’ensemble', 'Overview'), icon: BarChart3, end: true },
  { to: '/admin/users', label: t('Comptes', 'Accounts'), icon: Users },
  { to: '/admin/stores', label: t('Boutiques', 'Stores'), icon: Store },
  { to: '/admin/subscriptions', label: t('Abonnements', 'Subscriptions'), icon: Crown },
  { to: '/admin/withdrawals', label: t('Retraits', 'Withdrawals'), icon: Wallet },
  { to: '/admin/card-accounts', label: t('Cartes via Zuri', 'Cards via Zuri'), icon: CreditCard },
  { to: '/admin/messages', label: t('Messages', 'Messages'), icon: Mail },
  { to: '/admin/reviews', label: t('Avis', 'Reviews'), icon: MessageSquareQuote },
  { to: '/admin/activation', label: t('Démarrage', 'Activation'), icon: Rocket },
  { to: '/admin/announcements', label: t('Annonces', 'Announcements'), icon: Megaphone },
  { to: '/admin/settings', label: t('Réglages', 'Settings'), icon: Settings },
]

/** Cadre du super admin : réservé aux administrateurs de la plateforme. */
export default function AdminShell() {
  const { data: me } = useMe()
  // Pastille du nombre de messages à lire (même requête que la vue d'ensemble, partagée en cache).
  const overview = useQuery({ queryKey: ['admin', 'overview'], queryFn: () => api.get<{ newMessages?: number; pendingReviews?: number }>('/admin/overview'), enabled: !!me?.isPlatformAdmin, refetchInterval: 60_000 })
  const unread = overview.data?.newMessages ?? 0
  const toReview = overview.data?.pendingReviews ?? 0
  if (me && !me.isPlatformAdmin) return <Navigate to="/" replace />
  const last = readLocal(LAST_STORE_KEY) ?? me?.stores[0]?.id
  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
          <Logo />
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-fg px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-bg">
            <Shield className="size-3" /> Super admin
          </span>
          <div className="flex-1" />
          {last && (
            <NavLink to={`/stores/${last}`} className="flex shrink-0 items-center gap-1.5 text-sm font-medium whitespace-nowrap text-muted hover:text-fg">
              <ArrowLeft className="size-4" /> <span className="hidden sm:inline">{t('Mon tableau de bord', 'My dashboard')}</span>
              <span className="sr-only sm:hidden">{t('Ma boutique', 'My store')}</span>
              <Store className="size-4 sm:hidden" aria-hidden />
            </NavLink>
          )}
        </div>
        <nav className="scrollbar-none mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {nav().map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cx('flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap', isActive ? 'bg-accent-soft text-fg' : 'text-muted hover:bg-surface-2')}>
              <n.icon className="size-4" /> {n.label}
              {n.to === '/admin/messages' && unread > 0 && <span className="tabular rounded-full bg-accent px-1.5 text-[11px] font-semibold text-accent-fg">{unread}</span>}
              {n.to === '/admin/reviews' && toReview > 0 && <span className="tabular rounded-full bg-accent px-1.5 text-[11px] font-semibold text-accent-fg">{toReview}</span>}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
