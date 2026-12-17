import { UserAvatar } from '@/components/UserAvatar'
import type { Permission } from '@zuri/shared'
import { MARKETING_PERMS } from '@/pages/Marketing'
import { LangSwitch } from '@/components/LangSwitch'
import { Activity, Bell, Bot, LayoutTemplate, PanelsTopLeft, ChartLine, Check, ChevronsUpDown, Crown, LayoutDashboard, Megaphone, Wallet, LogOut, Menu, Moon, Package, PanelLeftClose, PanelLeftOpen, PauseCircle, Plus, Receipt, Settings, Shield, ShoppingBag, ScanLine, Sun, Ticket, Tag, Truck, UserPlus, Users, type LucideIcon, Gift, MessageCircle, UserRound } from 'lucide-react'
import { chatCompact, chatIdentify, chatReady, chatReset, openLiveChat } from '@/lib/livechat'
import { Fragment, useEffect, useRef, useState } from 'react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate, useNavigation } from 'react-router'
import { Announcements } from '@/components/Announcements'
import { useCurrentStore, useLogout, usePermissions, useStoreBadges } from '@/hooks/auth'
import { useOrders } from '@/hooks/resources'
import { useOrderAlerts } from '@/hooks/orderAlerts'
import { EnableNotificationsBanner } from '@/components/EnableNotificationsBanner'
import { syncPushSubscription } from '@/lib/push'
import { intlLocale, t } from '@/lib/i18n'
import { ROLE_LABEL } from '@/lib/labels'
import { LAST_STORE_KEY, readLocal, THEME_KEY, writeLocal } from '@/lib/storage'

const SIDEBAR_KEY = 'zuri:sidebar-collapsed'
import { Dialog } from '../Dialog'
import { useToast } from '../Toast'
import { Button, cx } from '../ui'
import { Logo } from './Guards'

interface NavItem {
  to: string
  label: string
  short?: string
  icon: LucideIcon
  end?: boolean
  /** Entrée visible seulement avec cette permission. */
  perm?: Permission
  /** Entrée réservée à un type de boutique (ex. Livraison : boutiques physiques). */
  kind?: 'physical' | 'digital'
  /** Beta entry, shown only when this account option is on. */
  feature?: 'siteBuilder'
  /** Libellé pour une boutique digitale. */
  digitalLabel?: string
  /** Events store (ticketing): true = only there, false = never there. Label used there. */
  ticketing?: boolean
  eventsLabel?: string
  /** Groupe du menu (titre affiché au-dessus). */
  group?: NavGroup
}
type NavGroup = 'sales' | 'store' | 'numbers' | 'team' | 'settings'
const groupLabel = (g: NavGroup) =>
  ({ sales: t('Ventes', 'Sales'), store: t('Boutique', 'Store'), numbers: t('Chiffres', 'Numbers'), team: t('Équipe', 'Team'), settings: t('Réglages', 'Settings') })[g]

const navItems = (): NavItem[] => [
  { to: '', label: t('Accueil', 'Home'), icon: LayoutDashboard, end: true },
  { to: 'tickets', label: t('Billetterie', 'Ticketing'), icon: Ticket, perm: 'tickets.view', group: 'sales', ticketing: true },
  { to: 'tickets/check-in', label: t('Contrôle entrée', 'Door check-in'), short: t('Contrôle', 'Check-in'), icon: ScanLine, perm: 'tickets.checkin', group: 'sales', ticketing: true },
  { to: 'orders', label: t('Commandes', 'Orders'), digitalLabel: t('Ventes', 'Sales'), icon: ShoppingBag, perm: 'orders.view', group: 'sales' },
  { to: 'customers', label: t('Clients', 'Customers'), icon: Users, perm: 'customers.view', group: 'sales' },
  { to: 'zones', label: t('Livraison', 'Delivery'), icon: Truck, perm: 'delivery.edit', kind: 'physical', group: 'sales' },
  { to: 'products', label: t('Produits', 'Products'), eventsLabel: t('Événements', 'Events'), icon: Package, perm: 'products.view', group: 'store' },
  { to: 'site', label: t('Site (bêta)', 'Site (beta)'), icon: PanelsTopLeft, perm: 'store.settings', group: 'store', feature: 'siteBuilder' },
  { to: 'sales-page', label: t('Page de vente', 'Sales page'), icon: LayoutTemplate, perm: 'store.settings', group: 'store' },
  { to: 'marketing', label: t('Marketing', 'Marketing'), icon: Megaphone, group: 'store' },
  { to: 'traffic', label: t('Statistiques', 'Statistics'), icon: ChartLine, perm: 'stats.view', group: 'numbers' },
  { to: 'expenses', label: t('Dépenses', 'Expenses'), icon: Receipt, perm: 'stats.revenue', group: 'numbers' },
  { to: 'finances', label: t('Portefeuille', 'Wallet'), icon: Wallet, perm: 'payments.manage', kind: 'digital', group: 'numbers' },
  { to: 'team', label: t('Membres', 'Members'), icon: UserPlus, perm: 'team.manage', group: 'team' },
  { to: 'activity', label: t('Historique', 'History'), icon: Activity, perm: 'activity.view', group: 'team' },
  { to: 'settings', label: t('Paramètres', 'Settings'), icon: Settings, group: 'settings' },
  { to: 'api', label: t('Connexions', 'Connections'), icon: Bot, group: 'settings' },
  { to: 'notifications', label: t('Notifications', 'Notifications'), icon: Bell, group: 'settings' },
  { to: 'billing', label: t('Abonnement', 'Subscription'), icon: Crown, perm: 'store.settings', group: 'settings' },
]

/** Les paramètres regroupent boutique et paiements : visibles si au moins un onglet l'est. */
const SETTINGS_PERMS: Permission[] = ['store.settings', 'payments.manage']
/** Barre du bas sur téléphone : les 4 entrées les plus utilisées (le reste est dans « Plus »). */
const MOBILE_PRIMARY = ['', 'orders', 'products', 'customers']
/** Events store: the door check-in is one tap away. */
const MOBILE_PRIMARY_EVENTS = ['', 'tickets', 'tickets/check-in', 'orders']

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    writeLocal(THEME_KEY, next ? 'dark' : 'light')
  }
  return { dark, toggle }
}

const initial = (name: string) => name.trim().charAt(0).toUpperCase() || 'Z'

/**
 * Sélecteur de boutique : liste des boutiques + « Nouvelle boutique », toujours disponible
 * (même avec une seule boutique). `collapsed` : seule l'initiale est affichée (menu replié).
 */
function StoreSwitcher({ compact, collapsed }: { compact?: boolean; collapsed?: boolean }) {
  const { me, store } = useCurrentStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])
  const badges = useStoreBadges(Boolean(me && me.stores.length > 1)).data?.newOrders ?? {}
  // Autres boutiques : leur total s'affiche sur le bouton (la boutique ouverte a déjà sa pastille sur Commandes).
  const others = me?.stores.reduce((n, s) => (s.id === store?.id ? n : n + (badges[s.id] ?? 0)), 0) ?? 0
  if (!me || !store) return null
  const go = (to: string) => {
    setOpen(false)
    navigate(to)
  }
  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={collapsed ? `${store.name} : ${t('changer de boutique', 'switch store')}` : undefined}
        className={cx('flex w-full min-w-0 items-center gap-2.5 rounded-lg text-left hover:bg-surface-2', compact ? 'px-1 py-1' : 'p-1.5', collapsed && 'justify-center')}
      >
        <span className="relative flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-sm font-bold text-accent">
          {initial(store.name)}
          {others > 0 && (
            <span
              className="tabular absolute -top-1.5 -right-1.5 min-w-4 rounded-full bg-accent px-1 text-center text-[10px] leading-4 font-semibold text-accent-fg ring-2 ring-surface"
              aria-label={others > 1 ? t(`${others} nouvelles commandes dans vos autres boutiques`, `${others} new orders in your other stores`) : t('1 nouvelle commande dans une autre boutique', '1 new order in another store')}
              title={others > 1 ? t(`${others} nouvelles commandes dans vos autres boutiques`, `${others} new orders in your other stores`) : t('1 nouvelle commande dans une autre boutique', '1 new order in another store')}
            >
              {others > 99 ? '99+' : others}
            </span>
          )}
        </span>
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1">
              <span className={cx('block truncate font-semibold', compact ? 'text-[15px]' : 'text-sm')}>{store.name}</span>
              {!compact && <span className="block truncate text-[12px] text-muted">{ROLE_LABEL[store.role]}</span>}
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted" aria-hidden />
          </>
        )}
      </button>
      {open && (
        <div role="menu" className={cx('absolute z-50 mt-1.5 w-64 overflow-hidden rounded-xl border border-line bg-surface p-1.5 shadow-lg', collapsed ? 'left-0' : 'inset-x-0 w-auto min-w-56')}>
          <p className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold tracking-wide text-muted uppercase">{t('Mes boutiques', 'My stores')}</p>
          <div className="max-h-72 overflow-y-auto">
            {me.stores.map((s) => (
              <button key={s.id} type="button" role="menuitem" onClick={() => go(`/stores/${s.id}`)} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-surface-2">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-surface-2 text-xs font-bold">{initial(s.name)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{s.name}</span>
                  <span className="block truncate text-[12px] text-muted">{ROLE_LABEL[s.role]}</span>
                </span>
                {!!badges[s.id] && (
                  <span
                    className="tabular min-w-5 shrink-0 rounded-full bg-accent px-1.5 text-center text-[11px] leading-5 font-semibold text-accent-fg"
                    title={badges[s.id]! > 1 ? t(`${badges[s.id]} nouvelles commandes`, `${badges[s.id]} new orders`) : t('1 nouvelle commande', '1 new order')}
                  >
                    {badges[s.id]! > 99 ? '99+' : badges[s.id]}
                  </span>
                )}
                {s.id === store.id && <Check className="size-4 shrink-0 text-accent" aria-label={t('Boutique actuelle', 'Current store')} />}
              </button>
            ))}
          </div>
          <div className="mt-1 border-t border-line pt-1">
            <button type="button" role="menuitem" onClick={() => go('/onboarding')} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium hover:bg-surface-2">
              <span className="flex size-7 items-center justify-center rounded-md border border-dashed border-line-strong">
                <Plus className="size-4" />
              </span>
              {t('Nouvelle boutique', 'New store')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function NavBadge({ count }: { count?: number }) {
  if (!count) return null
  return <span className="tabular ml-auto min-w-5 rounded-full bg-accent px-1.5 text-center text-[11px] leading-5 font-semibold text-accent-fg">{count > 99 ? '99+' : count}</span>
}

const PRIVATE_PAGES = /\/(orders|customers|leads|live|wallet|finances|team|activity|messages|api|admin|users|withdrawals)(\/|$)/

export function AppShell() {
  const { storeId, store, me } = useCurrentStore()
  const logout = useLogout()
  const navigate = useNavigate()
  const toast = useToast()
  const theme = useTheme()
  const navigation = useNavigation()
  const location = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => readLocal(SIDEBAR_KEY) === '1')
  const toggleSidebar = () => {
    setCollapsed((v) => {
      writeLocal(SIDEBAR_KEY, v ? null : '1')
      return !v
    })
  }
  const permissions = usePermissions()
  const nav = navItems().filter((i) => (i.ticketing === undefined || i.ticketing === Boolean(store?.ticketing)) && (!i.feature || !!me?.features[i.feature]) && (!i.kind || !store || store.kind === i.kind) && (i.to === 'settings' ? SETTINGS_PERMS.some((p) => permissions.includes(p)) : i.to === 'marketing' ? MARKETING_PERMS.some((p) => permissions.includes(p)) : !i.perm || permissions.includes(i.perm)))
    .map((i) => (store?.ticketing && i.eventsLabel ? { ...i, label: i.eventsLabel } : store?.kind === 'digital' && i.digitalLabel ? { ...i, label: i.digitalLabel } : i))
  const mobileFirst = store?.ticketing ? MOBILE_PRIMARY_EVENTS : MOBILE_PRIMARY
  const primaryMobile = [...nav.filter((i) => mobileFirst.includes(i.to)), ...nav.filter((i) => !mobileFirst.includes(i.to))].slice(0, 4)
  const moreMobile = nav.filter((i) => !primaryMobile.includes(i))
  const canOrders = permissions.includes('orders.view')
  // Commandes à traiter (nouvelles) : pastille sur l'onglet Commandes.
  const pending = useOrders({ fulfillmentStatus: 'new', pageSize: 1 }, canOrders)
  const newCount = pending.data?.total
  // Annonce les ventes dans l'app ouverte, pour tous les comptes (push activé ou non).
  useOrderAlerts(storeId, canOrders)
  // Ce navigateur notifie le compte connecté, pas celui qui l'avait abonné avant.
  useEffect(() => {
    if (me?.id) void syncPushSubscription()
  }, [me?.id])

  useEffect(() => {
    if (store) writeLocal(LAST_STORE_KEY, String(store.id))
  }, [store])
  useEffect(() => setMoreOpen(false), [location.pathname])

  if (me && !store && !me.isPlatformAdmin) {
    // Boutique inconnue (lien ancien, autre compte) : on retombe sur la dernière boutique valide.
    if (readLocal(LAST_STORE_KEY) === String(storeId)) writeLocal(LAST_STORE_KEY, null)
    return <Navigate to="/" replace />
  }

  // Chat en direct : conversation identifiée (vendeur, boutique) ; bulle cachée sur téléphone (barre du bas).
  const [chat, setChat] = useState(chatReady)
  useEffect(() => {
    const on = () => setChat(true)
    window.addEventListener('livechat:ready', on)
    return () => window.removeEventListener('livechat:ready', on)
  }, [])
  useEffect(() => {
    if (chat && me) chatIdentify(me, store)
  }, [chat, me, store])
  useEffect(() => {
    if (!chat) return
    const mq = window.matchMedia('(min-width: 1024px)')
    const apply = () => chatCompact(!mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => {
      mq.removeEventListener('change', apply)
      chatCompact(false)
    }
  }, [chat])

  const base = `/stores/${storeId}`
  const href = (to: string) => (to ? `${base}/${to}` : base)
  const doLogout = () =>
    logout.mutate(undefined, {
      onSuccess: () => {
        chatReset()
        navigate('/login', { replace: true })
      },
      onError: (e) => toast.error(e),
    })

  return (
    <div className={cx('min-h-dvh transition-[padding] duration-200', collapsed ? 'lg:pl-[72px]' : 'lg:pl-64')}>
      {navigation.state === 'loading' && <div className="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-accent" role="progressbar" aria-label={t('Chargement', 'Loading')} />}

      {/* Barre latérale desktop (repliable) */}
      <aside className={cx('fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-surface transition-[width] duration-200 lg:flex', collapsed ? 'w-[72px]' : 'w-64')}>
        <div className={cx('flex h-14 items-center', collapsed ? 'justify-center' : 'justify-between pr-2 pl-5')}>
          {!collapsed && <Logo />}
          <Button variant="ghost" size="icon" onClick={toggleSidebar} aria-label={collapsed ? t('Déplier le menu', 'Expand menu') : t('Replier le menu', 'Collapse menu')} title={collapsed ? t('Déplier le menu', 'Expand menu') : t('Replier le menu', 'Collapse menu')}>
            {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
          </Button>
        </div>
        <div className={cx('mb-2 rounded-lg border border-line', collapsed ? 'mx-2 p-1' : 'mx-3 p-1')}>
          <StoreSwitcher collapsed={collapsed} />
        </div>
        <nav className={cx('flex-1 space-y-0.5 overflow-y-auto py-2', collapsed ? 'px-2' : 'px-3')} aria-label={t('Navigation principale', 'Main navigation')}>
          {nav.map((item, idx) => (
            <Fragment key={item.to}>
            {item.group && item.group !== nav[idx - 1]?.group &&
              (collapsed ? (
                <div className="mx-2 my-2 border-t border-line" aria-hidden />
              ) : (
                <p className="px-3 pt-3 pb-0.5 text-[11px] font-semibold tracking-wide text-muted/80 uppercase">{groupLabel(item.group)}</p>
              ))}
            <NavLink
              to={href(item.to)}
              end={item.end}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                cx(
                  'relative flex items-center gap-3 rounded-lg py-1.5 text-sm font-medium transition-colors',
                  collapsed ? 'justify-center px-0' : 'px-3',
                  isActive ? 'bg-accent-soft text-fg' : 'text-muted hover:bg-surface-2 hover:text-fg',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cx('size-[18px] shrink-0', isActive && 'text-accent')} aria-hidden />
                  {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
                  {item.to === 'orders' &&
                    (collapsed ? (
                      !!newCount && <span className="absolute top-1 right-2 size-2 rounded-full bg-accent" aria-label={`${newCount} ${newCount > 1 ? t('nouvelles', 'new') : t('nouvelle', 'new')}`} />
                    ) : (
                      <NavBadge count={newCount} />
                    ))}
                </>
              )}
            </NavLink>
            </Fragment>
          ))}
        </nav>
        <div className={cx('space-y-0.5 border-t border-line py-2', collapsed ? 'px-2' : 'px-3')}>
          <NavLink to={`${base}/referrals`} title={collapsed ? t('Parrainage', 'Referrals') : undefined} className={cx('flex items-center gap-3 rounded-lg py-2 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg', collapsed ? 'justify-center' : 'px-3')}>
            <Gift className="size-[18px] shrink-0" aria-hidden />
            {collapsed ? <span className="sr-only">{t('Parrainage', 'Referrals')}</span> : t('Parrainage', 'Referrals')}
          </NavLink>
          {me?.isPlatformAdmin && (
            <NavLink to="/admin" title={collapsed ? 'Super admin' : undefined} className={cx('flex items-center gap-3 rounded-lg py-2 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg', collapsed ? 'justify-center' : 'px-3')}>
              <Shield className="size-[18px] shrink-0" aria-hidden />
              {collapsed ? <span className="sr-only">Super admin</span> : 'Super admin'}
            </NavLink>
          )}
        </div>
        <div className="border-t border-line p-3">
          <div className={cx('flex items-center gap-2', collapsed && 'flex-col')}>
            {me && (
              <NavLink to={`${base}/account`} title={t('Mon compte', 'My account')} className={cx('flex min-w-0 items-center gap-2.5 rounded-lg p-1.5 hover:bg-surface-2', !collapsed && 'flex-1')}>
                <UserAvatar me={me} size="sm" />
                {!collapsed && (
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{me.name}</span>
                    <span className="block truncate text-[12px] text-muted">{me.email}</span>
                  </span>
                )}
              </NavLink>
            )}
            <LangSwitch compact />
            <Button variant="ghost" size="icon" onClick={theme.toggle} aria-label={theme.dark ? t('Mode clair', 'Light mode') : t('Mode sombre', 'Dark mode')} title={theme.dark ? t('Mode clair', 'Light mode') : t('Mode sombre', 'Dark mode')}>
              {theme.dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={doLogout} aria-label={t('Se déconnecter', 'Sign out')} title={t('Se déconnecter', 'Sign out')} loading={logout.isPending}>
              {!logout.isPending && <LogOut className="size-[18px]" />}
            </Button>
          </div>
        </div>
      </aside>

      {/* En-tête mobile */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-surface/90 px-3 backdrop-blur pt-[env(safe-area-inset-top)] lg:hidden">
        <div className="min-w-0 flex-1">
          <StoreSwitcher compact />
        </div>
        <LangSwitch compact />
        <Button variant="ghost" size="icon" onClick={theme.toggle} aria-label={theme.dark ? t('Mode clair', 'Light mode') : t('Mode sombre', 'Dark mode')}>
          {theme.dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </Button>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pt-4 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">
        <Announcements />
        {store?.status === 'paused' && (
          <NavLink to={href('settings')} className="mb-4 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <PauseCircle className="size-4 shrink-0" /> {t('Ta boutique est en pause : personne ne peut commander.', 'Your store is paused: nobody can order.')} <span className="font-semibold underline">{t('Rouvrir', 'Reopen')}</span>
          </NavLink>
        )}
        {me?.plan && ['early', 'trial', 'free', 'expired'].includes(me.plan.reason) && (
          <NavLink to={`${base}/billing`} className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13px] hover:border-accent sm:px-4 sm:py-3 sm:text-sm">
            <Crown className="size-4 shrink-0 text-accent" />
            <span className="min-w-0 flex-1 basis-48">
              {me.plan.reason === 'early' && <>{t('Ton mois offert en Pro se termine le', 'Your free month of Pro ends on')} {new Date(me.plan.until!).toLocaleDateString(intlLocale(), { day: 'numeric', month: 'long', timeZone: 'UTC' })}.</>}
              {me.plan.reason === 'trial' && <>{t('Ton essai Pro se termine le', 'Your Pro trial ends on')} {new Date(me.plan.until!).toLocaleDateString(intlLocale(), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.</>}
              {me.plan.reason === 'free' && <>{t('Ton essai Pro est terminé : les fonctions Pro sont en pause, rien n’est supprimé.', 'Your Pro trial has ended: Pro features are paused, nothing is deleted.')}</>}
              {me.plan.reason === 'expired' && <>{t('L’offre gratuite est terminée : choisis une formule pour continuer.', 'Your free plan has ended: choose a plan to continue.')}</>}
            </span>
            <span className="ml-auto font-semibold whitespace-nowrap text-accent">{t('Voir les formules', 'See plans')}</span>
          </NavLink>
        )}
        <EnableNotificationsBanner settingsHref={`/stores/${storeId}/notifications`} />
        {/* Pages qui montrent les clients des vendeurs (noms, téléphones, adresses) : masquées dans Clarity. */}
        {PRIVATE_PAGES.test(location.pathname) ? (
          <div key="masked" data-clarity-mask="true">
            <Outlet />
          </div>
        ) : (
          <Outlet />
        )}
      </main>

      {/* Navigation basse mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label={t('Navigation principale', 'Main navigation')}>
        <div className="grid grid-cols-5">
          {primaryMobile.map((item) => (
            <NavLink key={item.to} to={href(item.to)} end={item.end} className={({ isActive }) => cx('relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium', isActive ? 'text-accent' : 'text-muted')}>
              <item.icon className="size-[22px]" aria-hidden />
              {item.short ?? item.label}
              {item.to === 'orders' && !!newCount && (
                <span className="tabular absolute top-1 left-1/2 ml-2 min-w-4 rounded-full bg-accent px-1 text-center text-[10px] leading-4 font-semibold text-accent-fg">{newCount > 99 ? '99+' : newCount}</span>
              )}
            </NavLink>
          ))}
          <button type="button" onClick={() => setMoreOpen(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-muted" aria-haspopup="dialog">
            <Menu className="size-[22px]" aria-hidden />
            {t('Plus', 'More')}
          </button>
        </div>
      </nav>

      <Dialog open={moreOpen} onClose={() => setMoreOpen(false)} title="Menu">
        <div className="space-y-1">
          {moreMobile.map((item, idx) => (
            <Fragment key={item.to}>
              {item.group && item.group !== moreMobile[idx - 1]?.group && <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">{groupLabel(item.group)}</p>}
              <NavLink to={href(item.to)} className={({ isActive }) => cx('flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] font-medium', isActive ? 'bg-accent-soft' : 'hover:bg-surface-2')}>
                <item.icon className="size-5 text-muted" aria-hidden />
                {item.label}
              </NavLink>
            </Fragment>
          ))}
          <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">{t('Compte', 'Account')}</p>
          <NavLink to={`${base}/account`} className="flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] font-medium hover:bg-surface-2">
            <UserRound className="size-5 text-muted" aria-hidden />
            {t('Mon compte', 'My account')}
          </NavLink>
          <NavLink to={`${base}/referrals`} className="flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] font-medium hover:bg-surface-2">
            <Gift className="size-5 text-muted" aria-hidden />
            {t('Parrainage', 'Referrals')}
          </NavLink>
          {me?.isPlatformAdmin && (
            <NavLink to="/admin" className="flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] font-medium hover:bg-surface-2">
              <Shield className="size-5 text-muted" aria-hidden />
              Super admin
            </NavLink>
          )}
          {chat && (
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false)
                openLiveChat()
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[15px] font-medium hover:bg-surface-2"
            >
              <MessageCircle className="size-5 text-muted" aria-hidden />
              {t('Discuter avec le support', 'Chat with support')}
            </button>
          )}
          <NavLink to="/onboarding" className="flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] font-medium hover:bg-surface-2">
            <Plus className="size-5 text-muted" aria-hidden />
            {t('Nouvelle boutique', 'New store')}
          </NavLink>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
          {me && (
            <NavLink to={`${base}/account`} className="flex min-w-0 items-center gap-3 rounded-lg p-1 hover:bg-surface-2">
              <UserAvatar me={me} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{me.name}</span>
                <span className="block truncate text-[12px] text-muted">{me.email}</span>
              </span>
            </NavLink>
          )}
          <Button onClick={doLogout} loading={logout.isPending}>
            <LogOut className="size-4" /> {t('Déconnexion', 'Sign out')}
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
