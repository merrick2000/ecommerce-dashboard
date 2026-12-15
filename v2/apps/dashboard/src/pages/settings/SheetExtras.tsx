import type { FulfillmentStatus } from '@zuri/shared'
import { SHEET_STATUS_COLOR, SHEET_STATUS_LABEL, type SheetColumn } from '@zuri/shared/sheets'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, Paintbrush, UserMinus, UserPlus } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useToast } from '@/components/Toast'
import { Badge, Button, Input } from '@/components/ui'
import { useStoreId } from '@/hooks/auth'
import { useProducts } from '@/hooks/resources'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { fdate } from '../admin/shared'

export interface SheetSettingsView {
  codOnly: boolean
  since: string | null
  layout: 'zuri' | 'sheet'
  statusLabels: Partial<Record<FulfillmentStatus, string>>
  productNames: Record<string, string>
  styled: boolean
  columns: SheetColumn[]
}

interface Share {
  id: string
  email: string | null
  name: string | null
  role: string
}
interface Activity {
  id: number
  at: string
  type: string
  message: string
  by: string | null
  orderId: string
  orderNumber: string
  customerName: string | null
}

/** One foldable section with a one-line summary (every settings section folds). */
function Fold({ title, summary, children }: { title: string; summary: ReactNode; children: ReactNode }) {
  return (
    <details className="group rounded-lg border border-line">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-medium">{title}</span>
        <span className="ml-auto truncate text-[12.5px] text-muted">{summary}</span>
        <ChevronDown className="size-4 shrink-0 text-muted transition group-open:rotate-180" aria-hidden />
      </summary>
      <div className="border-t border-line px-3 py-3">{children}</div>
    </details>
  )
}

const lang = () => t('fr', 'en') as 'fr' | 'en'
const word = (s: FulfillmentStatus, labels: SheetSettingsView['statusLabels']) => labels[s] || SHEET_STATUS_LABEL[s][lang()]

/**
 * Extras of a linked sheet: its look, the names of the products in it, the people it is shared with,
 * and the changes received from it.
 */
export function SheetExtras({ settings, onChanged }: { settings: SheetSettingsView; onChanged: () => void }) {
  const storeId = useStoreId()
  const toast = useToast()
  const qc = useQueryClient()
  const base = `/stores/${storeId}/sheets`

  // ── Look ──
  const style = useMutation({
    mutationFn: (on: boolean) => api.post(`${base}/style`, { on }),
    onSuccess: (_, on) => {
      toast.success(on ? t('Mise en forme Zuri appliquée au fichier', 'Zuri’s look applied to the sheet') : t('Zuri ne touchera plus à l’apparence du fichier', 'Zuri will no longer change the sheet’s look'))
      onChanged()
    },
    onError: (e) => toast.error(e),
  })
  const zuriLook = settings.layout === 'zuri' || settings.styled

  // ── Product names ──
  const products = useProducts()
  const [names, setNames] = useState<Record<string, string>>(settings.productNames)
  useEffect(() => setNames(settings.productNames), [settings.productNames])
  const namesDirty = JSON.stringify(Object.fromEntries(Object.entries(names).filter(([, v]) => v.trim()))) !== JSON.stringify(Object.fromEntries(Object.entries(settings.productNames).filter(([, v]) => v.trim())))
  const saveNames = useMutation({
    mutationFn: () => api.put(`${base}/settings`, { ...settings, productNames: Object.fromEntries(Object.entries(names).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v)) }),
    onSuccess: () => {
      toast.success(t('Noms enregistrés, le fichier est à jour', 'Names saved, the sheet is up to date'))
      onChanged()
    },
    onError: (e) => toast.error(e),
  })
  const renamed = Object.values(settings.productNames).filter((v) => v.trim()).length

  // ── Sharing ──
  const sharesKey = ['sheets', storeId, 'shares']
  const shares = useQuery({ queryKey: sharesKey, queryFn: () => api.get<{ shares: Share[] }>(`${base}/shares`), retry: false })
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'writer' | 'reader'>('writer')
  const share = useMutation({
    mutationFn: () => api.post(`${base}/shares`, { email: email.trim(), role }),
    onSuccess: () => {
      toast.success(t(`Fichier partagé avec ${email.trim()} : Google lui envoie le lien par email`, `Sheet shared with ${email.trim()}: Google emails them the link`))
      setEmail('')
      void qc.invalidateQueries({ queryKey: sharesKey })
    },
    onError: (e) => toast.error(e),
  })
  const unshare = useMutation({
    mutationFn: (id: string) => api.del(`${base}/shares/${encodeURIComponent(id)}`),
    onSuccess: () => {
      toast.success(t('Accès retiré', 'Access removed'))
      void qc.invalidateQueries({ queryKey: sharesKey })
    },
    onError: (e) => toast.error(e),
  })
  const others = (shares.data?.shares ?? []).filter((s) => s.role !== 'owner')

  // ── Changes received ──
  const activity = useQuery({ queryKey: ['sheets', storeId, 'activity'], queryFn: () => api.get<{ items: Activity[] }>(`${base}/activity`), refetchInterval: 60_000 })
  const items = activity.data?.items ?? []

  const roleLabel = (r: string) => (r === 'owner' ? t('Propriétaire', 'Owner') : r === 'writer' ? t('Peut modifier', 'Can edit') : r === 'commenter' ? t('Peut commenter', 'Can comment') : t('Lecture seule', 'View only'))

  return (
    <div className="space-y-2">
      <Fold title={t('Apparence du fichier', 'Sheet look')} summary={zuriLook ? t('Mise en forme Zuri', 'Zuri’s look') : t('Votre mise en forme', 'Your own look')}>
        <p className="text-[12.5px] text-muted">
          {t(
            'Chaque ligne prend la couleur de son statut, dès qu’un closer le choisit. En-tête figé avec des boutons de filtre, lignes aérées, montants dans la devise de chaque commande, dates triables, et un clic sur le téléphone ouvre WhatsApp.',
            'Each row takes the colour of its status as soon as a closer picks it. Frozen header with filter buttons, roomy rows, amounts in each order’s currency, sortable dates, and a click on the phone opens WhatsApp.',
          )}
        </p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {(Object.keys(SHEET_STATUS_LABEL) as FulfillmentStatus[]).map((s) => {
            const c = SHEET_STATUS_COLOR[s]
            return (
              <li key={s} className="rounded-md border border-line px-2.5 py-1 text-[12.5px] font-medium" style={c ? { background: c.bg, color: c.text ?? '#1f2937', borderColor: 'transparent' } : undefined}>
                {word(s, settings.statusLabels)}
              </li>
            )
          })}
        </ul>
        {settings.layout === 'sheet' && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {settings.styled ? (
              <>
                <Badge tone="green">{t('Appliquée à votre fichier', 'Applied to your sheet')}</Badge>
                <Button size="sm" variant="ghost" onClick={() => style.mutate(false)} loading={style.isPending}>
                  {t('Ne plus l’appliquer', 'Stop applying it')}
                </Button>
              </>
            ) : (
              <>
                <Button size="sm" onClick={() => style.mutate(true)} loading={style.isPending}>
                  <Paintbrush className="size-3.5" /> {t('Appliquer la mise en forme Zuri', 'Apply Zuri’s look')}
                </Button>
                <span className="text-[12px] text-subtle">{t('Vos colonnes et vos données ne bougent pas : seules les couleurs, tailles et formats changent.', 'Your columns and data stay put: only colours, sizes and formats change.')}</span>
              </>
            )}
          </div>
        )}
      </Fold>

      <Fold
        title={t('Noms des produits dans le fichier', 'Product names in the sheet')}
        summary={renamed ? t(`${renamed} renommé(s)`, `${renamed} renamed`) : t('Noms de la boutique', 'Store names')}
      >
        <p className="text-[12.5px] text-muted">{t('Le nom écrit dans la colonne Produits, par exemple un nom court ou la référence de votre agence de livraison. Vide : le nom du produit dans la boutique.', 'The name written in the Products column, for example a short name or your delivery agency’s reference. Empty: the product’s name in the store.')}</p>
        <ul className="mt-3 space-y-2">
          {(products.data ?? []).map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="min-w-40 flex-1 truncate text-sm">{p.name}</span>
              <Input
                aria-label={`${t('Nom dans le fichier pour', 'Name in the sheet for')} ${p.name}`}
                value={names[p.id] ?? ''}
                placeholder={p.name}
                maxLength={120}
                onChange={(e) => setNames((n) => ({ ...n, [p.id]: e.target.value }))}
                wrapClass="min-w-52 flex-1"
              />
              <code className="text-[11.5px] text-subtle">{p.id}</code>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[12px] text-subtle">{t('L’identifiant du produit peut aussi avoir sa colonne : activez « ID produit » dans les colonnes du fichier.', 'The product ID can have its own column too: turn on “Product ID” in the sheet columns.')}</p>
        <Button className="mt-3" variant="primary" size="sm" disabled={!namesDirty} onClick={() => saveNames.mutate()} loading={saveNames.isPending}>
          {t('Enregistrer et mettre à jour le fichier', 'Save and update the sheet')}
        </Button>
      </Fold>

      <Fold
        title={t('Personnes qui ont accès', 'People with access')}
        summary={shares.isError ? t('Liste indisponible', 'List unavailable') : others.length ? t(`${others.length} personne(s)`, `${others.length} people`) : t('Personne d’autre', 'Nobody else')}
      >
        <p className="text-[12.5px] text-muted">{t('Ajoutez l’email Google de vos closers ou de votre agence de livraison : Google leur envoie le lien du fichier.', 'Add the Google email of your closers or delivery agency: Google sends them the link to the sheet.')}</p>
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (email.trim()) share.mutate()
          }}
        >
          <Input type="email" label={t('Email', 'Email')} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="agence@gmail.com" wrapClass="min-w-56 flex-1" />
          <label className="text-[12.5px] text-muted">
            <span className="mb-1 block">{t('Accès', 'Access')}</span>
            <select className="h-10 rounded-lg border border-line bg-surface px-3 text-sm text-ink" value={role} onChange={(e) => setRole(e.target.value as 'writer' | 'reader')}>
              <option value="writer">{t('Peut modifier', 'Can edit')}</option>
              <option value="reader">{t('Lecture seule', 'View only')}</option>
            </select>
          </label>
          <Button type="submit" variant="primary" disabled={!email.trim()} loading={share.isPending}>
            <UserPlus className="size-4" /> {t('Partager', 'Share')}
          </Button>
        </form>
        {shares.isError ? (
          <p className="mt-3 text-[12.5px] text-muted">{t('Google ne donne pas la liste pour ce fichier. Vous pouvez toujours partager depuis Google Sheets.', 'Google does not give the list for this sheet. You can still share from Google Sheets.')}</p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
            {(shares.data?.shares ?? []).map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
                <span className="min-w-0 flex-1 truncate">
                  {s.name && <span className="font-medium">{s.name} </span>}
                  <span className="text-muted">{s.email}</span>
                </span>
                <Badge tone={s.role === 'owner' ? 'neutral' : s.role === 'writer' ? 'green' : 'neutral'}>{roleLabel(s.role)}</Badge>
                {s.role !== 'owner' && (
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={() => unshare.mutate(s.id)} loading={unshare.isPending && unshare.variables === s.id} aria-label={`${t('Retirer', 'Remove')} ${s.email ?? ''}`}>
                    <UserMinus className="size-3.5" /> {t('Retirer', 'Remove')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Fold>

      <Fold
        title={t('Modifications reçues du fichier', 'Changes received from the sheet')}
        summary={items[0] ? t(`Dernière : ${fdate(items[0].at, true)}`, `Last: ${fdate(items[0].at, true)}`) : t('Aucune pour l’instant', 'None yet')}
      >
        <p className="text-[12.5px] text-muted">
          {t(
            'Un statut changé dans le fichier fait exactement comme dans Zuri : stock, paiement à la livraison, emails au client, vente déclarée à Facebook. Votre équipe reçoit la notification « Statut modifié », et vous êtes prévenu si un changement est refusé.',
            'A status changed in the sheet does exactly what it does in Zuri: stock, payment on delivery, customer emails, sale reported to Facebook. Your team gets the “Status changed” notification, and you are told when a change is refused.',
          )}
        </p>
        {items.length ? (
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
            {items.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 px-3 py-2 text-[13px]">
                <span className="text-muted">{fdate(a.at, true)}</span>
                <Link to={`/stores/${storeId}/orders/${a.orderId}`} className="font-medium text-accent hover:underline">
                  {a.orderNumber}
                </Link>
                {a.customerName && <span className="text-muted">{a.customerName}</span>}
                <span className="min-w-0 flex-1 truncate">{a.type === 'note' ? `${t('Note', 'Note')} : ${a.message}` : a.message.replace(/^Google Sheets : /, '')}</span>
                {a.by && <span className="text-[12px] text-subtle">{a.by}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[12.5px] text-subtle">{t('Rien n’a encore été changé dans le fichier.', 'Nothing has been changed in the sheet yet.')}</p>
        )}
      </Fold>
    </div>
  )
}
