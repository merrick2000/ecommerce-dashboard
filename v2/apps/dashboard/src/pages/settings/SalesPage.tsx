import { PageHeader } from '@/components/ui'
import { usePageTabs } from '@/components/PageTabs'
import { useCan } from '@/hooks/auth'
import { CheckoutSettingsForm } from './CheckoutSettings'
import { FormSettings } from './FormSettings'
import { t } from '@/lib/i18n'

/** Ce que voit le client : la page de vente et le formulaire de commande (sortis des Paramètres). */
export default function SalesPage() {
  const canEdit = useCan('store.settings')
  const { tab, bar } = usePageTabs(
    [
      { id: 'checkout' as const, label: t('Page de vente', 'Sales page') },
      { id: 'form' as const, label: t('Formulaire de commande', 'Order form') },
    ],
    t('Sections', 'Sections'),
  )
  return (
    <>
      <PageHeader title={t('Page de vente et formulaire', 'Sales page and form')} description={t('Ce que vos clients voient : l’apparence de vos pages produit et le formulaire où ils commandent.', 'What your customers see: the look of your product pages and the form where they order.')} />
      {bar}
      {!canEdit && (
        <p className="mb-4 rounded-lg bg-surface-2 px-3 py-2 text-sm text-muted">{t('Lecture seule : seuls le propriétaire et les administrateurs peuvent modifier ces réglages.', 'Read only: only the owner and admins can change these settings.')}</p>
      )}
      <div role="tabpanel" className={tab === 'form' ? 'max-w-6xl' : 'max-w-3xl'}>
        {tab === 'checkout' && <CheckoutSettingsForm canEdit={canEdit} />}
        {tab === 'form' && <FormSettings canEdit={canEdit} />}
      </div>
    </>
  )
}
