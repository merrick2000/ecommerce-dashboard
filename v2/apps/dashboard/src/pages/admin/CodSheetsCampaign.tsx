import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FileSpreadsheet, Send } from 'lucide-react'
import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, Input, Segmented } from '@/components/ui'
import { useMe } from '@/hooks/auth'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'

interface Promo {
  label: string
  percent: number
  endsAt: string
}
interface Status {
  audience: { sellers: number; linked: number; recipients: number; cod: number; general: number; withOffer: number }
  promo: Promo | null
  pending: number
  sent: number
  scheduled: { at: string; runAt: string; done?: boolean; sentAt?: string; paused?: string | null } | null
}
type Variant = 'offer' | 'plain'
type Kind = 'cod' | 'general'

const key = ['admin', 'campaign', 'cod-sheets']
const hour = (iso: string) => new Date(iso).toLocaleString(t('fr-FR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

/**
 * Google Sheets announcement for every seller without a linked sheet: delivery version for cash on delivery sellers,
 * general version for the others, with the current subscription offer for those without a paid plan.
 * Audience counts, preview of each version, test, send to all (once per account, resumes after a pause).
 */
export function CodSheetsCampaign() {
  const qc = useQueryClient()
  const toast = useToast()
  const { data: me } = useMe()
  const { data } = useQuery({ queryKey: key, queryFn: () => api.get<Status>('/admin/campaigns/cod-sheets'), refetchInterval: 30_000 })
  const [variant, setVariant] = useState<Variant>('offer')
  const [kind, setKind] = useState<Kind>('cod')
  const [lang, setLang] = useState<'fr' | 'en'>(() => t('fr', 'en') as 'fr' | 'en')
  const [testTo, setTestTo] = useState('')
  const [confirm, setConfirm] = useState(false)
  const preview = useQuery({
    queryKey: [...key, 'preview', variant, lang, kind],
    queryFn: () => api.get<{ subject: string; html: string; withOffer: boolean }>(`/admin/campaigns/cod-sheets/preview?variant=${variant}&lang=${lang}&kind=${kind}`),
  })
  const refresh = () => void qc.invalidateQueries({ queryKey: key })
  const test = useMutation({ mutationFn: (email: string) => api.post<{ email: string }>('/admin/campaigns/cod-sheets/test', { email, variant, kind }) })
  const send = useMutation({ mutationFn: () => api.post<{ runAt: string }>('/admin/campaigns/cod-sheets/send') })

  if (!data) return null
  const to = testTo.trim() || me?.email || ''
  const sched = data.scheduled
  const paused = sched && !sched.done && sched.paused
  const running = sched && !sched.done && !sched.paused
  const a = data.audience
  const promoText = data.promo
    ? t(
        `Offre en cours : ${data.promo.label}, -${data.promo.percent} % jusqu’au ${hour(data.promo.endsAt)}. Le bloc offre est ajouté pour les vendeurs sans abonnement payé, et retiré tout seul si l’offre se termine pendant l’envoi.`,
        `Current offer: ${data.promo.label}, -${data.promo.percent}% until ${hour(data.promo.endsAt)}. The offer block is added for sellers without a paid plan, and removed by itself if the offer ends while sending.`,
      )
    : t('Aucune offre d’abonnement en cours : le bloc offre n’apparaîtra dans aucun email.', 'No subscription offer running: the offer block will not appear in any email.')
  const summary = sched?.done
    ? t(`Envoyé à ${data.sent} vendeurs`, `Sent to ${data.sent} sellers`)
    : paused
      ? t(`En pause, ${data.pending} à recevoir`, `Paused, ${data.pending} to receive`)
      : t(`${data.pending} vendeurs à recevoir`, `${data.pending} sellers to receive`)
  const stat = (label: string, value: number, hint?: string) => (
    <div className="rounded-lg bg-surface-2 px-2 py-2">
      <p className="text-muted">{label}</p>
      <p className="text-lg font-semibold tabular">{value}</p>
      {hint && <p className="text-[11.5px] text-subtle">{hint}</p>}
    </div>
  )

  return (
    <Card
      collapsible
      id="admin-campaign-cod-sheets"
      title={
        <span className="inline-flex items-center gap-2">
          <FileSpreadsheet className="size-4 text-accent-strong" /> {t('Annonce : Google Sheets', 'Announcement: Google Sheets')}
        </span>
      }
      description={t(
        'Email à tous les vendeurs actifs, dans leur langue : relier un Google Sheets à leur boutique. Ceux qui vendent à la livraison reçoivent la version livraison (agence, closers), les autres une version générale. Ceux sans abonnement payé voient aussi l’offre en cours. Chacun ne le reçoit qu’une fois, les désinscrits sont exclus.',
        'Email to every active seller, in their language: link a Google Sheet to their store. Cash on delivery sellers get the delivery version (agency, closers), the others a general version. Those without a paid plan also see the current offer. Each one gets it only once, unsubscribed accounts are left out.',
      )}
      summary={summary}
    >
      <div className="grid grid-cols-2 gap-2 text-center text-[12.5px] sm:grid-cols-4">
        {stat(t('Vendeurs actifs', 'Active sellers'), a.sellers, t(`${a.linked} ont déjà un sheet`, `${a.linked} already have a sheet`))}
        {stat(t('Version livraison', 'Delivery version'), a.cod, t('vendent à la livraison', 'sell cash on delivery'))}
        {stat(t('Version générale', 'General version'), a.general, t('les autres vendeurs', 'the other sellers'))}
        {stat(t('Avec le bloc offre', 'With the offer block'), a.withOffer, t('sans abonnement payé', 'without a paid plan'))}
      </div>
      <p className="mt-3 text-[13px] text-muted">
        {t(
          'Version livraison : boutique physique non fermée avec au moins un produit ou une commande en paiement à la livraison. Version générale : tous les autres vendeurs actifs (produits digitaux, billetterie, paiement en ligne). Ceux qui ont déjà relié un Google Sheets ne reçoivent rien.',
          'Delivery version: physical store, not closed, with at least one cash on delivery product or order. General version: every other active seller (digital products, tickets, online payment). Those who already linked a Google Sheet get nothing.',
        )}
      </p>
      <p className={`mt-2 rounded-lg px-3 py-2 text-[13px] ${data.promo ? 'bg-accent-soft text-fg' : 'bg-surface-2 text-muted'}`}>{promoText}</p>

      <div className="mt-3 grid grid-cols-2 gap-2 text-center text-[12.5px]">
        {stat(t('À recevoir', 'To receive'), data.pending)}
        {stat(t('Déjà envoyés', 'Already sent'), data.sent)}
      </div>

      {sched && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-line px-3 py-2 text-[13px]">
          {paused ? (
            <>
              <Badge tone="red">{t('En pause', 'Paused')}</Badge>
              <span className="min-w-0 flex-1">{t('Limite d’envoi atteinte. Reprends plus tard avec « Envoyer à tous » : seuls ceux qui ne l’ont pas reçu le recevront.', 'Sending limit reached. Resume later with “Send to all”: only those who did not get it will.')}</span>
            </>
          ) : running ? (
            <>
              <Badge tone="orange">{t('En cours', 'Sending')}</Badge>
              <span className="min-w-0 flex-1">{t(`Lancé ${hour(sched.runAt)}`, `Started ${hour(sched.runAt)}`)}</span>
            </>
          ) : (
            <>
              <Badge tone="green">{t('Envoyé', 'Sent')}</Badge>
              <span className="min-w-0 flex-1">{sched.sentAt ? hour(sched.sentAt) : ''}</span>
            </>
          )}
        </div>
      )}

      <div className="mt-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label={t('Vendeurs', 'Sellers')}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'cod', label: t('À la livraison', 'Cash on delivery') },
              { value: 'general', label: t('Les autres', 'The others') },
            ]}
          />
          <Segmented
            label={t('Version de l’email', 'Email version')}
            value={variant}
            onChange={setVariant}
            options={[
              { value: 'offer', label: t('Sans abonnement payé (avec l’offre)', 'Without a paid plan (with the offer)') },
              { value: 'plain', label: t('Avec abonnement payé', 'With a paid plan') },
            ]}
          />
          <Segmented
            label={t('Langue', 'Language')}
            value={lang}
            onChange={setLang}
            options={[
              { value: 'fr', label: 'FR' },
              { value: 'en', label: 'EN' },
            ]}
          />
        </div>
        {variant === 'offer' && preview.data && !preview.data.withOffer && (
          <p className="rounded-lg border border-line px-3 py-2 text-[13px] text-muted">
            {t('Aucune offre d’abonnement en cours : cette version est pour l’instant identique à l’autre, sans bloc offre.', 'No subscription offer running: for now this version is the same as the other one, without the offer block.')}
          </p>
        )}
        {preview.data && (
          <div>
            <p className="text-[13px]">
              <span className="text-muted">{t('Objet :', 'Subject:')}</span> <strong>{preview.data.subject}</strong>
            </p>
            <iframe title={t('Aperçu de l’email', 'Email preview')} sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={preview.data.html} className="mt-2 h-[560px] w-full rounded-lg border border-line bg-white" />
          </div>
        )}
      </div>

      <div className="mt-5 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <Input label={t('M’envoyer un test (version affichée)', 'Send me a test (version shown)')} type="email" placeholder={me?.email ?? ''} value={testTo} onChange={(e) => setTestTo(e.target.value)} />
          </div>
          <Button variant="secondary" disabled={!to} loading={test.isPending} onClick={() => test.mutate(to, { onSuccess: (r) => toast.success(t(`Test envoyé à ${r.email}`, `Test sent to ${r.email}`)), onError: (e) => toast.error(e) })}>
            <Send className="size-4" /> {t('Envoyer le test', 'Send test')}
          </Button>
        </div>
        <div className="flex justify-end border-t border-line pt-4">
          <Button variant="primary" disabled={!data.pending || Boolean(running)} onClick={() => setConfirm(true)}>
            {t(`Envoyer à tous (${data.pending})`, `Send to all (${data.pending})`)}
          </Button>
        </div>
      </div>

      {confirm && (
        <Dialog
          open
          onClose={() => setConfirm(false)}
          title={t('Envoyer l’annonce maintenant ?', 'Send the announcement now?')}
          footer={
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setConfirm(false)}>
                {t('Annuler', 'Cancel')}
              </Button>
              <Button
                variant="primary"
                loading={send.isPending}
                onClick={() =>
                  send.mutate(undefined, {
                    onSuccess: () => {
                      toast.success(t('Envoi lancé. Les emails partent dans les minutes qui viennent.', 'Sending started. Emails go out in the next few minutes.'))
                      setConfirm(false)
                      refresh()
                    },
                    onError: (e) => toast.error(e),
                  })
                }
              >
                {t('Oui, envoyer', 'Yes, send')}
              </Button>
            </div>
          }
        >
          <p className="text-sm">
            {t(
              `${data.pending} vendeurs vont recevoir l’email dans les minutes qui viennent${data.promo ? `, dont ceux sans abonnement payé avec l’offre ${data.promo.label}` : ', sans bloc offre (aucune offre en cours)'}. Impossible de rappeler un email parti.`,
              `${data.pending} sellers will get the email in the next few minutes${data.promo ? `, those without a paid plan with the ${data.promo.label} offer` : ', without the offer block (no offer running)'}. A sent email cannot be recalled.`,
            )}
          </p>
        </Dialog>
      )}
    </Card>
  )
}
