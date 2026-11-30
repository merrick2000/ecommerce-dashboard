import { useMutation, useQueryClient } from '@tanstack/react-query'
import { PauseCircle, PlayCircle, XOctagon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, Input, Textarea } from '@/components/ui'
import { meKey, useCurrentStore } from '@/hooks/auth'
import { api } from '@/lib/api'
import type { Store } from '@/lib/types'
import { t } from '@/lib/i18n'

/** Pause, réouverture et fermeture définitive de la boutique (propriétaire uniquement). */
export function StoreLifecycle({ store }: { store: Store }) {
  const { role } = useCurrentStore()
  const qc = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const [pauseOpen, setPauseOpen] = useState(false)
  const [closeOpen, setCloseOpen] = useState(false)
  const [message, setMessage] = useState(store.pauseMessage ?? '')
  const [confirm, setConfirm] = useState('')
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: meKey })
    void qc.invalidateQueries({ queryKey: ['store', store.id] })
    void qc.invalidateQueries()
  }
  const act = useMutation({
    mutationFn: (v: { action: 'pause' | 'resume' | 'close'; body?: unknown }) => api.post(`/stores/${store.id}/${v.action}`, v.body ?? {}),
  })
  if (role !== 'owner') return null

  const paused = store.status === 'paused'
  return (
    <Card collapsible defaultOpen={false} title={t('Statut de la boutique', 'Store status')} description={t('Mets ta boutique en pause pendant une rupture de stock ou des congés, ou ferme-la définitivement.', 'Pause your store during a stock shortage or a vacation, or close it for good.')}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          {t('État actuel :', 'Current status:')} {paused ? <Badge tone="amber">{t('En pause', 'Paused')}</Badge> : <Badge tone="green">{t('En ligne', 'Online')}</Badge>}
        </div>
        <div className="flex flex-wrap gap-2">
          {paused ? (
            <Button variant="success" loading={act.isPending} onClick={() => act.mutate({ action: 'resume' }, { onSuccess: () => (toast.success(t('Boutique rouverte : les commandes reprennent', 'Store reopened: orders are back on')), refresh()), onError: (e) => toast.error(e) })}>
              <PlayCircle className="size-4" /> {t('Rouvrir la boutique', 'Reopen the store')}
            </Button>
          ) : (
            <Button onClick={() => setPauseOpen(true)}>
              <PauseCircle className="size-4" /> {t('Mettre en pause', 'Pause')}
            </Button>
          )}
          <Button variant="danger" onClick={() => setCloseOpen(true)}>
            <XOctagon className="size-4" /> {t('Fermer définitivement', 'Close for good')}
          </Button>
        </div>
      </div>
      {paused && store.pauseMessage && <p className="mt-3 text-[13px] text-muted">{t('Message affiché :', 'Message shown:')} {t(`« ${store.pauseMessage} »`, `"${store.pauseMessage}"`)}</p>}

      <Dialog
        open={pauseOpen}
        onClose={() => setPauseOpen(false)}
        title={t('Mettre la boutique en pause', 'Pause the store')}
        size="sm"
        footer={
          <>
            <Button onClick={() => setPauseOpen(false)}>{t('Annuler', 'Cancel')}</Button>
            <Button
              variant="primary"
              loading={act.isPending}
              onClick={() =>
                act.mutate({ action: 'pause', body: { message: message.trim() || undefined } }, { onSuccess: () => (toast.success(t('Boutique en pause', 'Store paused')), setPauseOpen(false), refresh()), onError: (e) => toast.error(e) })
              }
            >
              {t('Mettre en pause', 'Pause')}
            </Button>
          </>
        }
      >
        <p className="mb-3 text-sm text-muted">{t('Tes pages restent visibles avec ton message, mais personne ne peut commander. Tu rouvres en un clic.', 'Your pages stay visible with your message, but nobody can order. You can reopen in one click.')}</p>
        <Textarea label={t('Message pour tes clients', 'Message for your customers')} optional rows={3} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t('Nous sommes en réapprovisionnement, retour lundi !', 'We are restocking, back on Monday!')} />
      </Dialog>

      <Dialog
        open={closeOpen}
        onClose={() => setCloseOpen(false)}
        title={t('Fermer définitivement la boutique', 'Close the store for good')}
        size="sm"
        footer={
          <>
            <Button onClick={() => setCloseOpen(false)}>{t('Annuler', 'Cancel')}</Button>
            <Button
              variant="danger"
              disabled={confirm !== store.name}
              loading={act.isPending}
              onClick={() =>
                act.mutate(
                  { action: 'close', body: { confirmName: confirm } },
                  {
                    onSuccess: () => {
                      toast.success(t('Boutique fermée', 'Store closed'))
                      refresh()
                      navigate('/', { replace: true })
                    },
                    onError: (e) => toast.error(e),
                  },
                )
              }
            >
              {t('Fermer pour toujours', 'Close forever')}
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-muted">
          <p>{t('Les pages de la boutique et ses liens ne fonctionneront plus, et elle disparaîtra de ton tableau de bord. Tu ne pourras pas la rouvrir toi-même.', 'The store pages and links will stop working, and the store will disappear from your dashboard. You will not be able to reopen it yourself.')}</p>
          <p>
            {t('Pour confirmer, tape le nom de la boutique :', 'To confirm, type the store name:')} <b className="text-fg">{store.name}</b>
          </p>
          <Input label={t('Nom de la boutique', 'Store name')} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
      </Dialog>
    </Card>
  )
}
