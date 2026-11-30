import { PageHeader } from '@/components/ui'
import { usePageTabs } from '@/components/PageTabs'
import { usePermissions } from '@/hooks/auth'
import { IntegrationsSettings } from './settings/IntegrationsSettings'
import ApiKeys from './ApiKeys'
import { t } from '@/lib/i18n'

/** Connexions : relier la boutique à d'autres outils (assistants IA, automatisations, plateformes de paiement digital). */
export default function Connections() {
  const permissions = usePermissions()
  const tabs = [
    { id: 'api' as const, label: t('API et assistants IA', 'API and AI assistants'), show: true },
    { id: 'integrations' as const, label: t('Intégrations', 'Integrations'), show: permissions.includes('integrations.manage') },
  ].filter((x) => x.show)
  const { tab, bar } = usePageTabs(tabs, t('Sections des connexions', 'Connection sections'))
  return (
    <>
      <PageHeader title={t('Connexions', 'Connections')} description={t('Reliez votre boutique à vos autres outils : Claude, ChatGPT, vos automatisations (n8n, Zapier) et Selar.', 'Connect your store to your other tools: Claude, ChatGPT, your automations (n8n, Zapier) and Selar.')} />
      {bar}
      <div role="tabpanel">
        {tab === 'api' && <ApiKeys embedded />}
        {tab === 'integrations' && (
          <div className="max-w-3xl">
            <IntegrationsSettings />
          </div>
        )}
      </div>
    </>
  )
}
