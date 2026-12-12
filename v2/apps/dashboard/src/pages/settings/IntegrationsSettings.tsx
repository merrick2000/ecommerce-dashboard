import { AlertTriangle, KeyRound, Lock, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ConfirmDialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui'
import { useCan } from '@/hooks/auth'
import { useIntegrations, useRotateIntegrationSecret } from '@/hooks/resources'
import { useStoreId } from '@/hooks/auth'
import { ApiError } from '@/lib/api'
import { CopyButton } from './PaymentsSettings'
import { t } from '@/lib/i18n'
import { fdate } from '../admin/shared'
import { SheetsSettings } from './SheetsSettings'

/**
 * Selar : chaque vente arrive toute seule dans Zuri (webhook direct de Selar, sans n8n ni Zapier).
 * L'adresse contient le secret de la boutique ; le dernier message reçu est affiché pour vérifier.
 */
export function IntegrationsSettings() {
  const isOwner = useCan('integrations.manage')
  const storeId = useStoreId()
  const toast = useToast()
  const { data, error, isPending, refetch, isFetching } = useIntegrations(isOwner)
  const rotate = useRotateIntegrationSecret()
  const [secret, setSecret] = useState<string | null>(null)
  const [confirm, setConfirm] = useState(false)

  if (!isOwner || (error instanceof ApiError && error.status === 403))
    return <EmptyState icon={<Lock className="size-5" />} title={t('Réservé au propriétaire', 'Owner only')} description={t('Seul le propriétaire de la boutique peut gérer les intégrations.', 'Only the store owner can manage integrations.')} />
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-64 rounded-xl" />

  const generate = () =>
    rotate.mutate(undefined, {
      onSuccess: (r) => {
        setSecret(r.secret)
        setConfirm(false)
        toast.success(t('Nouvelle adresse générée', 'New address generated'))
      },
      onError: (e) => toast.error(e),
    })
  const last = data.selarLastEvent

  return (
    <div className="space-y-4">
      <SheetsSettings />
      <Card
        collapsible
        defaultOpen={false}
        title="Selar"
        summary={data.selarUrl ? (last ? t(`Dernière vente reçue le ${fdate(last.at, true)}`, `Last sale received ${fdate(last.at, true)}`) : t('Adresse prête, aucune vente reçue', 'Address ready, no sale received')) : t('Non connecté', 'Not connected')}
        description={t('Chaque vente faite sur Selar arrive toute seule dans vos commandes, payée. Si le client est passé par votre page Zuri, c’est sa commande qui devient payée.', 'Every sale made on Selar lands in your orders, paid. If the customer came through your Zuri page, their order becomes paid.')}
      >
        <ol className="list-decimal space-y-4 pl-5 text-sm">
          <li>
            <p className="font-medium">{t('Générez votre adresse de réception', 'Generate your receiving address')}</p>
            {data.selarUrl ? (
              <div className="mt-2 flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-lg bg-surface-2 px-3 py-2 text-[12.5px]" title={data.selarUrl} data-clarity-mask="true">
                  {data.selarUrl}
                </code>
                <CopyButton text={data.selarUrl} />
              </div>
            ) : (
              <Button className="mt-2" onClick={generate} loading={rotate.isPending}>
                <KeyRound className="size-4" /> {t('Générer l’adresse', 'Generate the address')}
              </Button>
            )}
            {data.selarUrl && <p className="mt-1 text-[12.5px] text-muted">{t('Gardez-la pour vous : elle contient un code secret propre à votre boutique.', 'Keep it private: it contains a secret code for your store.')}</p>}
          </li>
          <li>
            <p className="font-medium">{t('Collez-la dans Selar', 'Paste it in Selar')}</p>
            <p className="mt-1 text-muted">{t('Sur selar.com : Integrations, puis Webhooks. Ajoutez un endpoint, collez l’adresse, cochez les événements order.completed et order.refunded, enregistrez. Cliquez ensuite sur « Send test event » : le message de test doit apparaître plus bas sur cette page. Les webhooks Selar demandent une formule au-dessus de Starter.', 'On selar.com: Integrations, then Webhooks. Add an endpoint, paste the address, tick the order.completed and order.refunded events, save. Then click “Send test event”: the test message should appear below on this page. Selar webhooks require a plan above Starter.')}</p>
          </li>
          <li>
            <p className="font-medium">{t('Reliez chaque produit à Selar', 'Link each product to Selar')}</p>
            <p className="mt-1 text-muted">
              {t('Dans l’onglet Paiement du produit : « Intégration », plateforme Selar, puis le lien de votre produit Selar (selar.com/xxxx). Zuri reconnaît le produit grâce à ce lien.', 'In the product Payment tab: “Integration”, platform Selar, then the link of your Selar product (selar.com/xxxx). Zuri recognises the product from this link.')}{' '}
              <Link to={`/stores/${storeId}/products`} className="font-medium text-accent hover:underline">
                {t('Mes produits', 'My products')}
              </Link>
            </p>
          </li>
          <li>
            <p className="font-medium">{t('Faites un achat test', 'Make a test purchase')}</p>
            <p className="mt-1 text-muted">{t('Le résultat s’affiche juste en dessous.', 'The result shows right below.')}</p>
          </li>
        </ol>

        <div className="mt-5 rounded-lg border border-line p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-medium">{t('Dernier message reçu de Selar', 'Last message received from Selar')}</p>
            <Button size="sm" variant="ghost" onClick={() => void refetch()} loading={isFetching} aria-label={t('Actualiser', 'Refresh')}>
              <RefreshCw className="size-3.5" />
            </Button>
          </div>
          {last ? (
            <div className="mt-2 space-y-2 text-[13px]">
              <p>
                <span className="text-muted">{fdate(last.at, true)} · </span>
                {last.result}{' '}
                {last.orderId && (
                  <Link to={`/stores/${storeId}/orders/${last.orderId}`} className="font-medium text-accent hover:underline">
                    {t('Voir la commande', 'View order')}
                  </Link>
                )}
              </p>
              <details>
                <summary className="cursor-pointer text-muted">{t('Contenu brut envoyé par Selar', 'Raw content sent by Selar')}</summary>
                <pre className="mt-2 max-h-64 overflow-auto rounded-md bg-surface-2 p-2 text-[11.5px] whitespace-pre-wrap" data-clarity-mask="true">
                  {JSON.stringify(last.payload, null, 2)}
                </pre>
              </details>
            </div>
          ) : (
            <p className="mt-1 text-[13px] text-muted">{t('Rien pour l’instant.', 'Nothing yet.')}</p>
          )}
        </div>

        {data.selarUrl && (
          <div className="mt-4">
            <Button size="sm" variant="ghost" onClick={() => setConfirm(true)} loading={rotate.isPending}>
              <KeyRound className="size-3.5" /> {t('Changer l’adresse', 'Change the address')}
            </Button>
          </div>
        )}
      </Card>

      <Card
        collapsible
        defaultOpen={false}
        title={t('Avancé : n8n, Zapier', 'Advanced: n8n, Zapier')}
        summary={data.hasSecret ? t('Secret configuré', 'Secret set up') : t('Non configuré', 'Not set up')}
        description={t('Seulement si vous passez déjà par un scénario n8n ou Zapier. Sinon, utilisez l’adresse Selar ci-dessus.', 'Only if you already use an n8n or Zapier scenario. Otherwise use the Selar address above.')}
      >
        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-[13px] font-medium">{t('URL du webhook', 'Webhook URL')}</p>
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-surface-2 px-3 py-2 text-[12.5px]" title={data.webhookUrl}>
                {data.webhookUrl}
              </code>
              <CopyButton text={data.webhookUrl} />
            </div>
            <p className="mt-1 text-[12.5px] text-muted">
              {t('Méthode POST, en-tête', 'POST method, header')} <code className="rounded bg-surface-2 px-1">X-Webhook-Secret</code> {t('avec le secret de la boutique (celui de l’adresse Selar, après « whsec_ » compris).', 'with the store secret (the one in the Selar address, starting with “whsec_”).')}
            </p>
          </div>
          {secret && (
            <div className="space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30">
              <div className="flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-md bg-surface px-3 py-2 font-mono text-[12.5px]">{secret}</code>
                <CopyButton text={secret} />
              </div>
              <p className="flex items-start gap-1.5 text-[12.5px] text-amber-900 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> {t('Secret à coller dans votre scénario n8n ou Zapier.', 'Secret to paste into your n8n or Zapier scenario.')}
              </p>
            </div>
          )}
          {data.hasSecret ? <Badge tone="green">{t('Secret configuré', 'Secret set up')}</Badge> : <Badge>{t('Générez d’abord l’adresse Selar', 'Generate the Selar address first')}</Badge>}
        </div>
      </Card>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={generate}
        title={t('Changer l’adresse ?', 'Change the address?')}
        message={t('L’ancienne adresse cessera immédiatement de fonctionner : collez la nouvelle dans Selar (et dans n8n ou Zapier si vous les utilisez), sinon les ventes n’arriveront plus.', 'The old address will stop working right away: paste the new one in Selar (and in n8n or Zapier if you use them), otherwise sales will stop arriving.')}
        confirmLabel={t('Changer', 'Change')}
        danger
        loading={rotate.isPending}
      />
    </div>
  )
}
