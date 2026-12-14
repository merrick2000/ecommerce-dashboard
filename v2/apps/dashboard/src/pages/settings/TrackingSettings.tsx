import { trackingSettingsSchema } from '@zuri/shared'
import { CheckCircle2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, ErrorState, Input, Skeleton } from '@/components/ui'
import { keys, useCheckoutSettings, useSaveTracking } from '@/hooks/resources'
import { useQueryClient } from '@tanstack/react-query'
import { useStoreId } from '@/hooks/auth'
import { api } from '@/lib/api'
import { serverErrors, strOrNull, validate, type Errors } from '@/lib/form'
import { SaveBar } from '@/components/SaveBar'
import type { CheckoutSettingsResponse } from '@/lib/types'
import { intlLocale, lmap, t } from '@/lib/i18n'

function Form({ tracking, canEdit }: { tracking: CheckoutSettingsResponse['tracking']; canEdit: boolean }) {
  const save = useSaveTracking()
  const toast = useToast()
  const initial = { facebookPixelId: tracking.facebookPixelId ?? '', facebookTestEventCode: tracking.facebookTestEventCode ?? '', tiktokPixelId: tracking.tiktokPixelId ?? '', clarityProjectId: tracking.clarityProjectId ?? '', token: '', codPurchaseOn: tracking.codPurchaseOn ?? 'delivered' }
  const [f, setF] = useState(initial)
  const [clearToken, setClearToken] = useState(false)
  const dirty = JSON.stringify(f) !== JSON.stringify(initial) || clearToken
  const [errors, setErrors] = useState<Errors>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const payload: Record<string, unknown> = {
      facebookPixelId: strOrNull(f.facebookPixelId),
      facebookTestEventCode: strOrNull(f.facebookTestEventCode),
      tiktokPixelId: strOrNull(f.tiktokPixelId),
      clarityProjectId: strOrNull(f.clarityProjectId.trim()),
      codPurchaseOn: f.codPurchaseOn,
    }
    // Absent = inchangé ; null = supprimer ; valeur = remplacer.
    if (clearToken) payload.facebookAccessToken = null
    else if (f.token.trim()) payload.facebookAccessToken = f.token.trim()
    const v = validate(trackingSettingsSchema, payload)
    if (v.errors) return setErrors(v.errors)
    setErrors({})
    save.mutate(v.data, {
      onSuccess: () => {
        setF((x) => ({ ...x, token: '' }))
        setClearToken(false)
        toast.success(t('Suivi publicitaire enregistré', 'Ad tracking saved'))
      },
      onError: (err) => {
        const fe = serverErrors(err)
        if (fe) setErrors(fe)
        else toast.error(err)
      },
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <fieldset disabled={!canEdit} className="space-y-4">
        <Card collapsible title="Meta (Facebook / Instagram)">
          <div className="space-y-4">
            <Input
              label={t('ID du pixel', 'Pixel ID')}
              placeholder="123456789012345"
              value={f.facebookPixelId}
              onChange={(e) => setF({ ...f, facebookPixelId: pixelIdFrom(e.target.value) })}
              hint={t('Les chiffres de votre pixel. Vous avez le code de base envoyé par Facebook ? Collez-le ici en entier : nous gardons l’identifiant.', 'Your pixel’s digits. Got the base code Facebook sent? Paste all of it here: we keep the ID.')}
              error={errors.facebookPixelId && t('Identifiant numérique (5 à 20 chiffres)', 'Numeric ID (5 to 20 digits)')}
            />
            <Input label={t('Code d’événement test', 'Test event code')} optional placeholder="TEST12345" value={f.facebookTestEventCode} onChange={(e) => setF({ ...f, facebookTestEventCode: e.target.value })} error={errors.facebookTestEventCode} />
            <div>
              <Input
                label={
                  <span className="inline-flex items-center gap-2">
                    {t('Jeton d’accès API Conversions', 'Conversions API access token')}
                    {tracking.hasFacebookAccessToken && !clearToken && (
                      <Badge tone="green">
                        <CheckCircle2 className="size-3" /> {t('configuré', 'set up')}
                      </Badge>
                    )}
                  </span>
                }
                type="password"
                autoComplete="off"
                placeholder={tracking.hasFacebookAccessToken ? t('Laisser vide pour conserver', 'Leave empty to keep it') : 'EAAB…'}
                value={f.token}
                onChange={(e) => {
                  setF({ ...f, token: e.target.value })
                  setClearToken(false)
                }}
                error={errors.facebookAccessToken}
                hint={t('Jamais réaffiché après enregistrement.', 'Never shown again after saving.')}
              />
              {tracking.hasFacebookAccessToken && (
                <button type="button" onClick={() => setClearToken(!clearToken)} className="mt-1.5 text-[13px] font-medium text-red-600 hover:underline dark:text-red-400">
                  {clearToken ? t('Annuler la suppression', 'Cancel removal') : t('Supprimer le jeton', 'Remove token')}
                </button>
              )}
            </div>
          </div>
        </Card>
        <CapiPanel tracking={tracking} />
        <Card collapsible title={t('Paiement à la livraison : quand déclarer l’achat à Meta ?', 'Cash on delivery: when should the purchase be reported to Meta?')} description={t('Les pubs apprennent des achats que vous déclarez. En paiement à la livraison, beaucoup de commandes ne sont jamais livrées : déclarer l’achat plus tard apprend à Meta à trouver des clients qui paient vraiment. Avant ce moment, la commande est déclarée comme prospect (Lead).', 'Ads learn from the purchases you report. With cash on delivery, many orders are never delivered: reporting the purchase later teaches Meta to find customers who really pay. Before that point, the order is reported as a lead (Lead).')}>
          <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label={t('Moment de l’achat déclaré à Meta', 'When the purchase is reported to Meta')}>
            {(
              [
                ['delivered', t('À la livraison (recommandé)', 'On delivery (recommended)'), t('Seulement les ventes vraiment encaissées. Meta apprend à trouver des clients qui paient, pas seulement qui commandent.', 'Only sales you actually collected. Meta learns to find customers who pay, not just customers who order.')],
                ['confirmed', t('À la confirmation', 'On confirmation'), t('Quand votre équipe confirme par téléphone. Plus rapide, mais compte aussi les colis refusés à la livraison.', 'When your team confirms by phone. Faster, but also counts parcels refused on delivery.')],
                ['created', t('À la commande', 'On order'), t('Dès le formulaire rempli. Beaucoup de signaux, mais compte les commandes jamais livrées.', 'As soon as the form is filled in. Lots of signals, but counts orders that are never delivered.')],
              ] as const
            ).map(([value, label, text]) => (
              <label key={value} className={`cursor-pointer rounded-lg border p-3 text-sm transition-colors ${f.codPurchaseOn === value ? 'border-accent bg-accent/5 ring-1 ring-accent' : 'border-line hover:bg-surface-2'}`}>
                <input type="radio" name="codPurchaseOn" value={value} checked={f.codPurchaseOn === value} onChange={() => setF({ ...f, codPurchaseOn: value })} className="sr-only" />
                <span className="block font-semibold">{label}</span>
                <span className="mt-1 block text-[13px] text-muted">{text}</span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-muted">{t('L’achat différé part de nos serveurs par l’API Conversions : renseignez le jeton d’accès ci-dessus. Les paiements en ligne restent déclarés dès qu’ils sont payés.', 'The delayed purchase is sent from our servers through the Conversions API: enter the access token above. Online payments are still reported as soon as they are paid.')}</p>
        </Card>
        <Card collapsible title="TikTok">
          <Input label={t('ID du pixel TikTok', 'TikTok pixel ID')} value={f.tiktokPixelId} onChange={(e) => setF({ ...f, tiktokPixelId: e.target.value })} error={errors.tiktokPixelId} />
        </Card>
        <Card
          collapsible
          title="Microsoft Clarity"
          summary={tracking.clarityProjectId ? t('Actif', 'On') : t('Non configuré', 'Not set up')}
          description={t('Gratuit. Regardez en vidéo ce que font vos visiteurs (où ils cliquent, où ils hésitent, où ils quittent la page) et voyez les cartes de chaleur de vos pages de vente.', 'Free. Watch videos of what your visitors do (where they click, hesitate or leave) and see heatmaps of your sales pages.')}
        >
          <div className="space-y-3">
            <Input
              label={t('ID du projet Clarity', 'Clarity project ID')}
              placeholder="k2x9abc1de"
              value={f.clarityProjectId}
              onChange={(e) => setF({ ...f, clarityProjectId: e.target.value })}
              error={errors.clarityProjectId && t('Identifiant invalide : 6 à 20 lettres ou chiffres, sans espace', 'Invalid ID: 6 to 20 letters or digits, no spaces')}
            />
            <ol className="list-decimal space-y-1 pl-5 text-[13px] text-muted">
              <li>
                {t('Créez un compte gratuit sur', 'Create a free account on')}{' '}
                <a href="https://clarity.microsoft.com" target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">
                  clarity.microsoft.com
                </a>
                {t(', puis un nouveau projet avec l’adresse de votre boutique.', ', then a new project with your store address.')}
              </li>
              <li>{t('Dans le projet : Paramètres, puis Vue d’ensemble. Copiez l’« ID du projet » (une dizaine de lettres et chiffres).', 'In the project: Settings, then Overview. Copy the "Project ID" (about ten letters and digits).')}</li>
              <li>{t('Collez-le ici et enregistrez. Les premières visites apparaissent dans Clarity au bout d’une à deux heures.', 'Paste it here and save. The first visits show up in Clarity after one to two hours.')}</li>
            </ol>
            <p className="text-[13px] text-muted">{t('Actif sur toutes les pages de votre boutique, sauf quand vous l’ouvrez depuis Zuri en aperçu. Les champs du formulaire (nom, téléphone, adresse) sont masqués dans les enregistrements.', 'Active on every page of your store, except when you open it from Zuri as a preview. Form fields (name, phone, address) are masked in recordings.')}</p>
          </div>
        </Card>
      </fieldset>
      {canEdit && (
        <SaveBar
          submit
          dirty={dirty}
          saving={save.isPending}
          onDiscard={() => {
            setF(initial)
            setClearToken(false)
          }}
        />
      )}
    </form>
  )
}

export function TrackingSettings({ canEdit }: { canEdit: boolean }) {
  const { data, error, isPending, refetch } = useCheckoutSettings()
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-72 rounded-xl" />
  return <Form key={JSON.stringify({ ...data.tracking, capiLog: undefined })} tracking={data.tracking} canEdit={canEdit} />
}

const EVENT_LABEL: Record<string, string> = lmap({ Purchase: ['Achat', 'Purchase'], Lead: ['Prospect (Lead)', 'Lead'], InitiateCheckout: ['Début de commande', 'Checkout started'], PageView: ['Test', 'Test'] })

/** API Conversions : bouton de test (code d'événement test) et derniers envois serveur avec la réponse de Meta. */
function CapiPanel({ tracking }: { tracking: CheckoutSettingsResponse['tracking'] }) {
  const storeId = useStoreId()
  const toast = useToast()
  const qc = useQueryClient()
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; eventsReceived: number | null; fbtraceId: string | null; error: string | null } | null>(null)
  const log = tracking.capiLog ?? []
  // Dernier envoi refusé pour un jeton invalide ou expiré : alerte en tête, avec la marche à suivre.
  const tokenBad = Boolean(tracking.capiPaused) || (log[0] && !log[0].ok && /access token|oauth|session has expired|jeton/i.test(log[0].error ?? ''))
  const test = async () => {
    setBusy(true)
    setResult(null)
    try {
      setResult(await api.post(`/stores/${storeId}/tracking/capi-test`))
      void qc.invalidateQueries({ queryKey: keys.checkout(storeId) })
    } catch (e) {
      toast.error(e)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Card collapsible title={t('API Conversions (envois du serveur)', 'Conversions API (server events)')} description={t('Achats, prospects et débuts de commande envoyés par le serveur avec votre jeton, en plus du pixel du navigateur (même identifiant : Meta ne compte chaque événement qu’une fois).', 'Purchases, leads and checkouts started, sent by the server with your token, on top of the browser pixel (same ID: Meta counts each event only once).')}>
      <div className="space-y-4">
        {tokenBad && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            <p className="font-semibold">
              {tracking.capiPaused
                ? t('Envoi vers Meta en pause : Meta refuse votre jeton.', 'Sending to Meta paused: Meta rejects your token.')
                : t('Meta refuse votre jeton : vos ventes ne lui sont plus envoyées par le serveur.', 'Meta is rejecting your token: your sales are no longer sent to Meta by the server.')}
            </p>
            {tracking.capiPaused && <p className="mt-1">{t('Vos ventes et prospects ne sont plus envoyés à Meta par le serveur. Dès qu’un jeton valide est enregistré, l’envoi reprend tout seul.', 'Your sales and leads are no longer sent to Meta by the server. As soon as a valid token is saved, sending resumes on its own.')}</p>}
            <p className="mt-1">{t('Le jeton enregistré est invalide ou expiré. Dans le Gestionnaire d’événements Meta, ouvrez votre pixel, onglet Paramètres, puis « Générer un jeton d’accès ». Collez le nouveau jeton (il commence par « EAA ») dans le champ ci-dessus, enregistrez, puis cliquez sur « Tester l’envoi ».', 'The saved token is invalid or expired. In Meta Events Manager, open your pixel, Settings tab, then "Generate access token". Paste the new token (it starts with "EAA") in the field above, save, then click "Send a test".')}</p>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={() => void test()} loading={busy} disabled={!tracking.facebookPixelId || !tracking.hasFacebookAccessToken}>
            {t('Tester l’envoi', 'Send a test')}
          </Button>
          <span className="text-[13px] text-muted">{t('Envoie un événement de test, visible dans le Gestionnaire d’événements, onglet « Événements de test ». Code d’événement test requis (enregistrez-le d’abord).', 'Sends a test event, visible in Events Manager, "Test events" tab. A test event code is required (save it first).')}</span>
        </div>
        {result &&
          (result.ok ? (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              {t('Meta a bien reçu l’événement', 'Meta received the event')} ({result.eventsReceived ?? 0} {t('reçu', 'received')}). {t('Regardez l’onglet Événements de test. Référence Meta :', 'Check the Test events tab. Meta reference:')} {result.fbtraceId ?? '-'}
            </p>
          ) : (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">{t('Meta a refusé :', 'Meta refused:')} {result.error}</p>
          ))}
        <div>
          <p className="mb-2 text-sm font-medium">{t('Derniers envois', 'Latest events sent')}</p>
          {log.length ? (
            <ul className="divide-y divide-line rounded-lg border border-line text-[13px]">
              {log.map((l, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                  <Badge tone={l.ok ? 'green' : 'red'}>{l.ok ? t('reçu', 'received') : t('refusé', 'refused')}</Badge>
                  <span className="font-medium">{EVENT_LABEL[l.event] ?? l.event}</span>
                  {l.ref && l.ref !== 'test' && <span className="text-muted">{l.ref}</span>}
                  {l.test && <Badge tone="neutral">test</Badge>}
                  <span className="text-muted">{new Date(l.at).toLocaleString(intlLocale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                  {l.error && <span className="w-full text-red-700 dark:text-red-300">{l.error}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-muted">{t('Aucun envoi pour l’instant : le premier part à la prochaine commande, ou avec le bouton de test.', 'Nothing sent yet: the first event goes out with the next order, or with the test button.')}</p>
          )}
        </div>
      </div>
    </Card>
  )
}

/**
 * Pasting Meta's whole base code (<script>… fbq('init', '123…') …</script>) keeps only the pixel ID; a typed or
 * pasted ID stays as it is.
 */
export function pixelIdFrom(v: string): string {
  if (!/fbq|facebook|<script|<img/i.test(v)) return v.trim()
  return v.match(/fbq\(\s*['"]init['"]\s*,\s*['"]?(\d{5,20})/)?.[1] ?? v.match(/[?&](?:amp;)?id=(\d{5,20})/)?.[1] ?? v.trim()
}
