/**
 * Domaine personnalisé : ce qu'il faut régler chez le registraire, état en direct (Zuri vérifie tout seul
 * toutes les 5 minutes), vérification à la demande et retrait.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, Clock, Copy, ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react'
import { useToast } from '@/components/Toast'
import { Button, cx } from '@/components/ui'
import { useStoreId } from '@/hooks/auth'
import { useUpdateStore } from '@/hooks/resources'
import { api } from '@/lib/api'
import { relative } from '@/lib/format'
import type { Store } from '@/lib/types'
import { t } from '@/lib/i18n'

/** Service vers lequel pointe le domaine aujourd'hui (pour prévenir : la boutique actuelle cessera d'y être servie). */
const KNOWN: [RegExp, string][] = [
  [/myshopify\.com$|^23\.227\.38\./, 'Shopify'],
  [/wixdns\.net$|wix\.com$/, 'Wix'],
  [/squarespace\.com$/, 'Squarespace'],
  [/wordpress\.com$|wpengine\.com$/, 'WordPress'],
  [/hostinger|hstgr/, 'Hostinger'],
  [/youcan\.shop$/, 'YouCan'],
  [/selar\.co$/, 'Selar'],
]
const serviceOf = (target: string) => KNOWN.find(([re]) => re.test(target))?.[1] ?? null

function CopyCell({ value }: { value: string }) {
  const toast = useToast()
  return (
    <button type="button" onClick={() => void navigator.clipboard?.writeText(value).then(() => toast.success(t('Copié', 'Copied')))} className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-surface-2 px-2 py-1 text-left font-mono text-[13px] break-all hover:bg-line" title={t('Copier', 'Copy')}>
      {value} <Copy className="size-3 shrink-0 text-muted" />
    </button>
  )
}

export function CustomDomainPanel({ store, canEdit }: { store: Store; canEdit: boolean }) {
  const storeId = useStoreId()
  const qc = useQueryClient()
  const toast = useToast()
  const update = useUpdateStore()
  const check = useMutation({
    mutationFn: () => api.post<Store>(`/stores/${storeId}/domain/check`, {}),
    onSuccess: (s) => {
      qc.setQueryData(['store', storeId, 'info'], s)
      void qc.invalidateQueries({ queryKey: ['store', storeId] })
      toast.success(s.customDomainVerifiedAt ? t('Votre domaine est actif', 'Your domain is live') : t('Pas encore prêt : Zuri continue de vérifier tout seul', 'Not ready yet: Zuri keeps checking on its own'))
    },
    onError: (e) => toast.error(e),
  })
  const domain = store.customDomain
  if (!domain) return null
  if (store.customDomainsEnabled === false)
    return <p className="mt-2 rounded-lg bg-surface-2 px-3 py-2 text-[13px] text-muted">{t('Les domaines personnalisés s’activent très bientôt sur Zuri : votre domaine est enregistré, il sera branché dès l’ouverture.', 'Custom domains are coming to Zuri very soon: your domain is saved and will be connected as soon as they open.')}</p>

  const setup = store.customDomainSetup
  const st = store.customDomainState
  const live = Boolean(store.customDomainVerifiedAt)
  const sslPending = st?.status === 'active' && st.ssl !== 'active'

  if (live)
    return (
      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
        <p className="flex items-center gap-2 font-semibold">
          <CheckCircle2 className="size-4" /> {t('Votre boutique est en ligne sur', 'Your store is live at')}
          <a href={`https://${domain}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 underline">
            {domain} <ExternalLink className="size-3" />
          </a>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-[13px]">
          <ShieldCheck className="size-3.5" /> {t('Certificat HTTPS actif, renouvelé automatiquement. Vos anciens liens en .zurisell.store redirigent vers ce domaine.', 'HTTPS certificate active, renewed automatically. Your old .zurisell.store links redirect to this domain.')}
        </p>
      </div>
    )

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-line p-3.5">
      <div className={cx('flex items-start gap-2 text-sm', sslPending ? 'text-blue-800 dark:text-blue-200' : 'text-amber-800 dark:text-amber-200')}>
        <Clock className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-semibold">{sslPending ? t('Domaine reconnu, certificat HTTPS en cours', 'Domain recognized, HTTPS certificate in progress') : t('En attente du réglage chez votre registraire', 'Waiting for the setting at your registrar')}</p>
          <p className="text-[12.5px] opacity-80">
            {t('Zuri vérifie tout seul toutes les 5 minutes', 'Zuri checks on its own every 5 minutes')}{st?.checkedAt ? ` (${t('dernière vérification', 'last check')} ${relative(st.checkedAt)})` : ''}. {t('Selon le registraire, la prise en compte prend de quelques minutes à 24 h.', 'Depending on the registrar, it takes from a few minutes to 24 hours to apply.')}
          </p>
        </div>
      </div>

      {setup?.apex && setup.wwwAlternative && canEdit && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[13px] text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>
              {t('Vous avez saisi', 'You entered')} <strong>{domain}</strong> {t('sans « www ». La plupart des registraires n’acceptent pas de CNAME à cet endroit. Le plus sûr : utiliser', 'without "www". Most registrars do not accept a CNAME there. The safest option: use')} <strong>{setup.wwwAlternative}</strong>, {t('puis rediriger', 'then redirect')} {domain} {t('vers', 'to')} {setup.wwwAlternative} {t('chez votre registraire (option « Redirection » ou « URL redirect »).', 'at your registrar ("Redirect" or "URL redirect" option).')}
            </span>
          </p>
          <Button
            size="sm"
            variant="primary"
            className="mt-2"
            loading={update.isPending}
            onClick={() => update.mutate({ customDomain: setup.wwwAlternative }, { onSuccess: () => toast.success(`${t('Domaine changé pour', 'Domain changed to')} ${setup.wwwAlternative}`), onError: (e) => toast.error(e) })}
          >
            {t('Utiliser', 'Use')} {setup.wwwAlternative} {t('(recommandé)', '(recommended)')}
          </Button>
        </div>
      )}

      {st?.dns && st.dns !== setup?.target && (
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-[13px]">
          {t('Aujourd’hui,', 'Right now,')} {domain} {t('pointe vers', 'points to')} <span className="font-mono">{st.dns}</span>
          {serviceOf(st.dns) ? (
            <>
              {' '}
              (<strong>{serviceOf(st.dns)}</strong>). {t('Dès que vous changez l’enregistrement, ce domaine affichera votre boutique Zuri au lieu de votre site', 'As soon as you change the record, this domain will show your Zuri store instead of your site on')} {serviceOf(st.dns)}.
            </>
          ) : (
            t('. Remplacez cet enregistrement par celui ci-dessous.', '. Replace this record with the one below.')
          )}
        </p>
      )}

      {setup && !sslPending && (
        <div>
          <p className="mb-2 text-sm font-medium">{t('Chez votre registraire (là où vous avez acheté le domaine), menu DNS, ajoutez cet enregistrement :', 'At your registrar (where you bought the domain), in the DNS menu, add this record:')}</p>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-2 text-[12px] text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">{t('Type', 'Type')}</th>
                  <th className="px-3 py-2 font-medium">{t('Nom (ou hôte)', 'Name (or host)')}</th>
                  <th className="px-3 py-2 font-medium">{t('Valeur (ou cible)', 'Value (or target)')}</th>
                </tr>
              </thead>
              <tbody>
                <tr className="align-top">
                  <td className="px-3 py-2 font-mono">{setup.recordType}</td>
                  <td className="px-3 py-2">
                    <CopyCell value={setup.recordName} />
                  </td>
                  <td className="px-3 py-2">
                    <CopyCell value={setup.target} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-1.5 text-[12px] text-muted">
            {setup.apex ? t('« @ » désigne le domaine lui-même. Si votre registraire refuse un CNAME sur « @ », choisissez le type ALIAS ou ANAME avec la même valeur, ou utilisez plutôt la version www. ', '"@" means the domain itself. If your registrar refuses a CNAME on "@", choose the ALIAS or ANAME type with the same value, or use the www version instead. ') : ''}
            {t('Supprimez d’abord tout autre enregistrement (A, AAAA ou CNAME) qui porte le même nom. Chez Namecheap, GoDaddy, Spaceship, Hostinger ou OVH, cherchez « DNS », « Zone DNS » ou « Gérer les DNS ».', 'First delete any other record (A, AAAA or CNAME) with the same name. At Namecheap, GoDaddy, Spaceship, Hostinger or OVH, look for "DNS", "DNS zone" or "Manage DNS".')}
          </p>
        </div>
      )}



      {st?.errors?.length ? (
        <ul className="space-y-1 rounded-lg bg-surface-2 px-3 py-2 text-[12.5px] text-muted">
          {st.errors.map((e) => (
            <li key={e}>{t('Cloudflare :', 'Cloudflare:')} {e}</li>
          ))}
        </ul>
      ) : null}

      {st?.txt && !sslPending && (
        <details className="text-[13px]">
          <summary className="cursor-pointer text-muted">{t('Ça bloque après 24 h ? Ajoutez aussi cet enregistrement TXT', 'Still stuck after 24 hours? Also add this TXT record')}</summary>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-[auto_1fr] sm:items-center">
            <span className="text-muted">{t('Nom', 'Name')}</span>
            <CopyCell value={st.txt.name} />
            <span className="text-muted">{t('Valeur', 'Value')}</span>
            <CopyCell value={st.txt.value} />
          </div>
        </details>
      )}

      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="primary" loading={check.isPending} onClick={() => check.mutate()}>
            <RefreshCw className="size-3.5" /> {t('Vérifier maintenant', 'Check now')}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            loading={update.isPending}
            onClick={() => window.confirm(t(`Retirer le domaine ${domain} ? Votre boutique reste disponible sur son adresse .zurisell.store.`, `Remove the domain ${domain}? Your store stays available at its .zurisell.store address.`)) && update.mutate({ customDomain: null }, { onSuccess: () => toast.success(t('Domaine retiré', 'Domain removed')), onError: (e) => toast.error(e) })}
          >
            {t('Retirer le domaine', 'Remove domain')}
          </Button>
        </div>
      )}
    </div>
  )
}
