import { AlertTriangle, KeyRound, Lock } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui'
import { useCan } from '@/hooks/auth'
import { useIntegrations, useRotateIntegrationSecret } from '@/hooks/resources'
import { ApiError } from '@/lib/api'
import { CopyButton } from './PaymentsSettings'
import { t } from '@/lib/i18n'

/** Webhook entrant Selar (via n8n / Zapier) : URL commune + secret propre à la boutique. */
export function IntegrationsSettings() {
  const isOwner = useCan('integrations.manage')
  const toast = useToast()
  const { data, error, isPending, refetch } = useIntegrations(isOwner)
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
        toast.success(t('Nouveau secret généré', 'New secret generated'))
      },
      onError: (e) => toast.error(e),
    })

  return (
    <div className="space-y-4">
      <Card title={t('Webhook Selar (n8n, Zapier…)', 'Selar webhook (n8n, Zapier…)')} description={t('Les ventes Selar sont enregistrées comme commandes payées. Renseignez le « code produit Selar » dans l’onglet Paiement de chaque produit.', 'Selar sales are recorded as paid orders. Enter the "Selar product code" in the Payment tab of each product.')}>
        <div className="space-y-5">
          <div>
            <p className="mb-1.5 text-[13px] font-medium">{t('URL du webhook', 'Webhook URL')}</p>
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-surface-2 px-3 py-2 text-[12.5px]" title={data.webhookUrl}>
                {data.webhookUrl}
              </code>
              <CopyButton text={data.webhookUrl} />
            </div>
            <p className="mt-1 text-[12.5px] text-muted">
              {t('Méthode POST, en-tête', 'POST method, header')} <code className="rounded bg-surface-2 px-1">X-Webhook-Secret</code> {t('avec le secret ci-dessous.', 'with the secret below.')}
            </p>
          </div>

          <div>
            <p className="mb-1.5 flex items-center gap-2 text-[13px] font-medium">
              {t('Secret', 'Secret')} {data.hasSecret ? <Badge tone="green">{t('configuré', 'set up')}</Badge> : <Badge>{t('non configuré', 'not set up')}</Badge>}
            </p>
            {secret ? (
              <div className="space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30">
                <div className="flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-md bg-surface px-3 py-2 font-mono text-[12.5px]">{secret}</code>
                  <CopyButton text={secret} />
                </div>
                <p className="flex items-start gap-1.5 text-[12.5px] text-amber-900 dark:text-amber-300">
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> {t('Copiez-le maintenant : il ne sera plus jamais affiché.', 'Copy it now: it will never be shown again.')}
                </p>
              </div>
            ) : (
              <Button onClick={() => (data.hasSecret ? setConfirm(true) : generate())} loading={rotate.isPending}>
                <KeyRound className="size-4" /> {data.hasSecret ? t('Régénérer le secret', 'Regenerate secret') : t('Générer un secret', 'Generate a secret')}
              </Button>
            )}
          </div>
        </div>
      </Card>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={generate}
        title={t('Régénérer le secret ?', 'Regenerate the secret?')}
        message={t('L’ancien secret cessera immédiatement de fonctionner : votre scénario n8n / Zapier actuel sera refusé tant que vous n’y aurez pas collé le nouveau.', 'The old secret will stop working right away: your current n8n / Zapier scenario will be rejected until you paste the new one into it.')}
        confirmLabel={t('Régénérer', 'Regenerate')}
        danger
        loading={rotate.isPending}
      />
    </div>
  )
}
