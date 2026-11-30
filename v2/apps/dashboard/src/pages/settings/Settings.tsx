import { Navigate, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/ui'
import { usePageTabs } from '@/components/PageTabs'
import { useCan, usePermissions } from '@/hooks/auth'
import { PaymentsSettings } from './PaymentsSettings'
import { StoreSettings } from './StoreSettings'
import { t } from '@/lib/i18n'

export default function Settings() {
  const [params] = useSearchParams()
  const permissions = usePermissions()
  const canEdit = useCan('store.settings')
  const tabs = [
    { id: 'store' as const, label: t('Boutique', 'Store'), perm: 'store.settings' },
    { id: 'payments' as const, label: t('Paiements', 'Payments'), perm: 'payments.manage' },
  ].filter((x) => permissions.includes(x.perm as never))
  const { tab, bar } = usePageTabs(tabs, t('Sections des paramètres', 'Settings sections'))
  // Anciens liens : ces onglets ont changé de place dans le menu.
  const old = params.get('tab')
  if (old === 'tracking') return <Navigate to="../marketing?tab=pixels" replace relative="path" />
  if (old === 'checkout' || old === 'form') return <Navigate to={`../sales-page?tab=${old}`} replace relative="path" />
  if (old === 'integrations') return <Navigate to="../api?tab=integrations" replace relative="path" />

  return (
    <>
      <PageHeader title={t('Paramètres', 'Settings')} />
      {bar}
      {!canEdit && tab === 'store' && (
        <p className="mb-4 rounded-lg bg-surface-2 px-3 py-2 text-sm text-muted">{t('Lecture seule : seuls le propriétaire et les administrateurs peuvent modifier ces réglages.', 'Read only: only the owner and admins can change these settings.')}</p>
      )}
      <div role="tabpanel" className="max-w-3xl">
        {tab === 'store' && <StoreSettings canEdit={canEdit} />}
        {tab === 'payments' && <PaymentsSettings />}
      </div>
    </>
  )
}
