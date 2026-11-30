import { Navigate, useSearchParams } from 'react-router'
import { cx, PageHeader } from '@/components/ui'
import { useCan, usePermissions } from '@/hooks/auth'
import { CheckoutSettingsForm } from './CheckoutSettings'
import { FormSettings } from './FormSettings'
import { IntegrationsSettings } from './IntegrationsSettings'
import { PaymentsSettings } from './PaymentsSettings'
import { StoreSettings } from './StoreSettings'
import { t } from '@/lib/i18n'

const TABS = [
  { id: 'store', get label() { return t('Boutique', 'Store') }, perm: 'store.settings' },
  { id: 'checkout', get label() { return t('Page de vente', 'Sales page') }, perm: 'store.settings' },
  { id: 'form', get label() { return t('Formulaire de commande', 'Order form') }, perm: 'store.settings' },
  { id: 'payments', get label() { return t('Paiements', 'Payments') }, perm: 'payments.manage' },
  { id: 'integrations', get label() { return t('Intégrations', 'Integrations') }, perm: 'integrations.manage' },
] as const
type TabId = (typeof TABS)[number]['id']

export default function Settings() {
  const [params, setParams] = useSearchParams()
  const permissions = usePermissions()
  const canEdit = useCan('store.settings')
  // Onglets visibles selon les permissions (un admin ne voit pas Paiements ni Intégrations).
  const tabs = TABS.filter((t) => permissions.includes(t.perm))
  const tab = (tabs.find((t) => t.id === params.get('tab'))?.id ?? tabs[0]?.id ?? 'store') as TabId
  // Anciens liens : le suivi publicitaire est passé dans Marketing.
  if (params.get('tab') === 'tracking') return <Navigate to="../marketing?tab=pixels" replace relative="path" />

  return (
    <>
      <PageHeader title={t('Paramètres', 'Settings')} />
      <div className="scrollbar-none -mx-4 mb-5 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0" role="tablist" aria-label={t('Sections des paramètres', 'Settings sections')}>
        <div className="flex w-max gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setParams({ tab: t.id }, { replace: true })}
              className={cx('relative px-3 py-3 text-sm font-medium whitespace-nowrap', tab === t.id ? 'text-fg' : 'text-muted hover:text-fg')}
            >
              {t.label}
              {tab === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent" />}
            </button>
          ))}
        </div>
      </div>
      {!canEdit && tab !== 'payments' && tab !== 'integrations' && (
        <p className="mb-4 rounded-lg bg-surface-2 px-3 py-2 text-sm text-muted">{t('Lecture seule : seuls le propriétaire et les administrateurs peuvent modifier ces réglages.', 'Read only: only the owner and admins can change these settings.')}</p>
      )}
      <div role="tabpanel" className={tab === 'form' ? 'max-w-6xl' : 'max-w-3xl'}>
        {tab === 'store' && <StoreSettings canEdit={canEdit} />}
        {tab === 'checkout' && <CheckoutSettingsForm canEdit={canEdit} />}
        {tab === 'form' && <FormSettings canEdit={canEdit} />}
        {tab === 'payments' && <PaymentsSettings />}
        {tab === 'integrations' && <IntegrationsSettings />}
      </div>
    </>
  )
}
