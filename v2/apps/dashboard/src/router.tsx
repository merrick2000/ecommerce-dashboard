import type { ComponentType } from 'react'
import { createBrowserRouter, type RouteObject, Navigate } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { FullPageSpinner, HomeRedirect, InStore, NotFound, RequireAuth, RouteError, UpdatingNotice } from '@/components/layout/Guards'
import { isStaleChunkError, reloadForNewVersion } from '@/lib/newVersion'

/** Route chargée à la demande : chaque écran est un chunk séparé. */
/**
 * Page chargée à la demande. Après une mise en ligne, l'ancien fichier n'existe plus : le module arrive vide
 * (ou le chargement échoue). Dans ce cas, rechargement silencieux vers la nouvelle version, jamais de carte d'erreur.
 */
const page =
  (load: () => Promise<{ default: ComponentType }>): RouteObject['lazy'] =>
  async () => {
    try {
      const m = (await load()) as { default?: ComponentType } | undefined
      if (m?.default) return { Component: m.default }
    } catch (e) {
      if (!isStaleChunkError(e)) throw e
    }
    reloadForNewVersion()
    return { Component: UpdatingNotice }
  }

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    HydrateFallback: FullPageSpinner,
    children: [
      { path: '/login', lazy: page(() => import('@/pages/auth/Login')) },
      { path: '/register', lazy: page(() => import('@/pages/auth/Register')) },
      { path: '/forgot-password', lazy: page(() => import('@/pages/auth/ForgotPassword')) },
      { path: '/reset-password', lazy: page(() => import('@/pages/auth/ResetPassword')) },
      { path: '/invite', lazy: page(() => import('@/pages/auth/AcceptInvite')) },
      { path: '/confirm-email', lazy: page(() => import('@/pages/auth/ConfirmEmail')) },
      {
        element: <RequireAuth />,
        children: [
          { index: true, element: <HomeRedirect /> },
          { path: 'onboarding', lazy: page(() => import('@/pages/Onboarding')) },
          { path: 'billing', element: <InStore sub="billing" />, children: [{ index: true, lazy: page(() => import('@/pages/billing/Billing')) }] },
          { path: 'referrals', element: <InStore sub="referrals" />, children: [{ index: true, lazy: page(() => import('@/pages/Referrals')) }] },
          { path: 'account', element: <InStore sub="account" />, children: [{ index: true, lazy: page(() => import('@/pages/Account')) }] },
          { path: 'beta', element: <InStore sub="beta" />, children: [{ index: true, lazy: page(() => import('@/pages/SiteBeta')) }] },
          {
            path: 'admin',
            lazy: page(() => import('@/pages/admin/AdminShell')),
            errorElement: <RouteError />,
            children: [
              // Erreur d'une page : affichée à la place du contenu, le menu reste visible.
              { errorElement: <RouteError />, children: [
              { index: true, lazy: page(() => import('@/pages/admin/Overview')) },
              { path: 'users', lazy: page(() => import('@/pages/admin/Users')) },
              { path: 'users/:userId', lazy: page(() => import('@/pages/admin/UserDetail')) },
              { path: 'stores', lazy: page(() => import('@/pages/admin/Stores')) },
              { path: 'subscriptions', lazy: page(() => import('@/pages/admin/Subscriptions')) },
              { path: 'withdrawals', lazy: page(() => import('@/pages/admin/Withdrawals')) },
              { path: 'card-accounts', lazy: page(() => import('@/pages/admin/CardAccounts')) },
              { path: 'messages', lazy: page(() => import('@/pages/admin/Messages')) },
              { path: 'reviews', lazy: page(() => import('@/pages/admin/Reviews')) },
              { path: 'announcements', lazy: page(() => import('@/pages/admin/Announcements')) },
              { path: 'emails', lazy: page(() => import('@/pages/admin/Emails')) },
              { path: 'system', lazy: page(() => import('@/pages/admin/System')) },
              { path: 'activation', lazy: page(() => import('@/pages/admin/Activation')) },
              { path: 'adoption', lazy: page(() => import('@/pages/admin/Adoption')) },
              { path: 'funnel', lazy: page(() => import('@/pages/admin/Funnel')) },
              { path: 'settings', lazy: page(() => import('@/pages/admin/Settings')) },
            ] },
            ],
          },
          {
            path: 'stores/:storeId',
            element: <AppShell />,
            errorElement: <RouteError />,
            children: [
              // Erreur d'une page : affichée à la place du contenu, le menu reste visible.
              { errorElement: <RouteError />, children: [
              { index: true, lazy: page(() => import('@/pages/Dashboard')) },
              { path: 'orders', lazy: page(() => import('@/pages/orders/OrdersList')) },
              { path: 'orders/new', lazy: page(() => import('@/pages/orders/ManualOrder')) },
              { path: 'orders/:orderId', lazy: page(() => import('@/pages/orders/OrderDetail')) },
              { path: 'products', lazy: page(() => import('@/pages/products/ProductsList')) },
              { path: 'products/new', lazy: page(() => import('@/pages/products/ProductEditor')) },
              { path: 'products/import/url', lazy: page(() => import('@/pages/products/import/ImportUrl')) },
              { path: 'products/import', lazy: page(() => import('@/pages/products/import/ImportHub')) },
              { path: 'products/import/csv', lazy: page(() => import('@/pages/products/import/ImportCsv')) },
              { path: 'products/:productId', lazy: page(() => import('@/pages/products/ProductEditor')) },
              { path: 'customers', lazy: page(() => import('@/pages/customers/CustomersList')) },
              { path: 'tickets', lazy: page(() => import('@/pages/tickets/Events')) },
              { path: 'tickets/check-in', lazy: page(() => import('@/pages/tickets/CheckIn')) },
              { path: 'tickets/:productId', lazy: page(() => import('@/pages/tickets/EventDetail')) },
              { path: 'traffic', lazy: page(() => import('@/pages/Traffic')) },
              { path: 'traffic/live', lazy: page(() => import('@/pages/LiveView')) },
              { path: 'customers/:customerId', lazy: page(() => import('@/pages/customers/CustomerDetail')) },
              { path: 'zones', lazy: page(() => import('@/pages/Zones')) },
              { path: 'marketing', lazy: page(() => import('@/pages/Marketing')) },
              { path: 'finances', lazy: page(() => import('@/pages/Finances')) },
              // Ancienne adresse : les codes promo sont dans Marketing.
              { path: 'promo-codes', element: <Navigate to="../marketing?tab=promos" replace relative="path" /> },
              { path: 'settings', lazy: page(() => import('@/pages/settings/Settings')) },
              { path: 'team', lazy: page(() => import('@/pages/team/Team')) },
              { path: 'activity', lazy: page(() => import('@/pages/Activity')) },
              { path: 'notifications', lazy: page(() => import('@/pages/Notifications')) },
              { path: 'api', lazy: page(() => import('@/pages/Connections')) },
              { path: 'sales-page', lazy: page(() => import('@/pages/settings/SalesPage')) },
              { path: 'site', lazy: page(() => import('@/pages/site/SiteEditor')) },
              { path: 'beta', lazy: page(() => import('@/pages/SiteBeta')) },
              { path: 'expenses', lazy: page(() => import('@/pages/Expenses')) },
              { path: 'billing', lazy: page(() => import('@/pages/billing/Billing')) },
              { path: 'account', lazy: page(() => import('@/pages/Account')) },
              { path: 'referrals', lazy: page(() => import('@/pages/Referrals')) },
              { path: '*', element: <NotFound /> },
            ] },
            ],
          },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])
