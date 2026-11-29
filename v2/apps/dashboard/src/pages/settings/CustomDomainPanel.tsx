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
    <button type="button" onClick={() => void navigator.clipboard?.writeText(value).then(() => toast.success('Copié'))} className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-surface-2 px-2 py-1 text-left font-mono text-[13px] break-all hover:bg-line" title="Copier">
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
      toast.success(s.customDomainVerifiedAt ? 'Votre domaine est actif' : 'Pas encore prêt : Zuri continue de vérifier tout seul')
    },
    onError: (e) => toast.error(e),
  })
  const domain = store.customDomain
  if (!domain) return null
  if (store.customDomainsEnabled === false)
    return <p className="mt-2 rounded-lg bg-surface-2 px-3 py-2 text-[13px] text-muted">Les domaines personnalisés s’activent très bientôt sur Zuri : votre domaine est enregistré, il sera branché dès l’ouverture.</p>

  const setup = store.customDomainSetup
  const st = store.customDomainState
  const live = Boolean(store.customDomainVerifiedAt)
  const sslPending = st?.status === 'active' && st.ssl !== 'active'

  if (live)
    return (
      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
        <p className="flex items-center gap-2 font-semibold">
          <CheckCircle2 className="size-4" /> Votre boutique est en ligne sur
          <a href={`https://${domain}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 underline">
            {domain} <ExternalLink className="size-3" />
          </a>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-[13px]">
          <ShieldCheck className="size-3.5" /> Certificat HTTPS actif, renouvelé automatiquement. Vos anciens liens en .zurisell.store redirigent vers ce domaine.
        </p>
      </div>
    )

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-line p-3.5">
      <div className={cx('flex items-start gap-2 text-sm', sslPending ? 'text-blue-800 dark:text-blue-200' : 'text-amber-800 dark:text-amber-200')}>
        <Clock className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-semibold">{sslPending ? 'Domaine reconnu, certificat HTTPS en cours' : 'En attente du réglage chez votre registraire'}</p>
          <p className="text-[12.5px] opacity-80">
            Zuri vérifie tout seul toutes les 5 minutes{st?.checkedAt ? ` (dernière vérification ${relative(st.checkedAt)})` : ''}. Selon le registraire, la prise en compte prend de quelques minutes à 24 h.
          </p>
        </div>
      </div>

      {setup?.apex && setup.wwwAlternative && canEdit && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[13px] text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          <p className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>
              Vous avez saisi <strong>{domain}</strong> sans « www ». La plupart des registraires n’acceptent pas de CNAME à cet endroit. Le plus sûr : utiliser <strong>{setup.wwwAlternative}</strong>, puis rediriger {domain} vers {setup.wwwAlternative} chez votre registraire (option « Redirection » ou « URL redirect »).
            </span>
          </p>
          <Button
            size="sm"
            variant="primary"
            className="mt-2"
            loading={update.isPending}
            onClick={() => update.mutate({ customDomain: setup.wwwAlternative }, { onSuccess: () => toast.success(`Domaine changé pour ${setup.wwwAlternative}`), onError: (e) => toast.error(e) })}
          >
            Utiliser {setup.wwwAlternative} (recommandé)
          </Button>
        </div>
      )}

      {st?.dns && st.dns !== setup?.target && (
        <p className="rounded-lg bg-surface-2 px-3 py-2 text-[13px]">
          Aujourd’hui, {domain} pointe vers <span className="font-mono">{st.dns}</span>
          {serviceOf(st.dns) ? (
            <>
              {' '}
              (<strong>{serviceOf(st.dns)}</strong>). Dès que vous changez l’enregistrement, ce domaine affichera votre boutique Zuri au lieu de votre site {serviceOf(st.dns)}.
            </>
          ) : (
            '. Remplacez cet enregistrement par celui ci-dessous.'
          )}
        </p>
      )}

      {setup && !sslPending && (
        <div>
          <p className="mb-2 text-sm font-medium">Chez votre registraire (là où vous avez acheté le domaine), menu DNS, ajoutez cet enregistrement :</p>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-2 text-[12px] text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Type</th>
                  <th className="px-3 py-2 font-medium">Nom (ou hôte)</th>
                  <th className="px-3 py-2 font-medium">Valeur (ou cible)</th>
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
            {setup.apex ? '« @ » désigne le domaine lui-même. Si votre registraire refuse un CNAME sur « @ », choisissez le type ALIAS ou ANAME avec la même valeur, ou utilisez plutôt la version www. ' : ''}
            Supprimez d’abord tout autre enregistrement (A, AAAA ou CNAME) qui porte le même nom. Chez Namecheap, GoDaddy, Spaceship, Hostinger ou OVH, cherchez « DNS », « Zone DNS » ou « Gérer les DNS ».
          </p>
        </div>
      )}



      {st?.errors?.length ? (
        <ul className="space-y-1 rounded-lg bg-surface-2 px-3 py-2 text-[12.5px] text-muted">
          {st.errors.map((e) => (
            <li key={e}>Cloudflare : {e}</li>
          ))}
        </ul>
      ) : null}

      {st?.txt && !sslPending && (
        <details className="text-[13px]">
          <summary className="cursor-pointer text-muted">Ça bloque après 24 h ? Ajoutez aussi cet enregistrement TXT</summary>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-[auto_1fr] sm:items-center">
            <span className="text-muted">Nom</span>
            <CopyCell value={st.txt.name} />
            <span className="text-muted">Valeur</span>
            <CopyCell value={st.txt.value} />
          </div>
        </details>
      )}

      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="primary" loading={check.isPending} onClick={() => check.mutate()}>
            <RefreshCw className="size-3.5" /> Vérifier maintenant
          </Button>
          <Button
            size="sm"
            variant="ghost"
            loading={update.isPending}
            onClick={() => window.confirm(`Retirer le domaine ${domain} ? Votre boutique reste disponible sur son adresse .zurisell.store.`) && update.mutate({ customDomain: null }, { onSuccess: () => toast.success('Domaine retiré'), onError: (e) => toast.error(e) })}
          >
            Retirer le domaine
          </Button>
        </div>
      )}
    </div>
  )
}
