import { SHEET_EDITABLE, SHEET_FIELD_LABEL, SHEET_REQUIRED, type SheetColumn } from '@zuri/shared/sheets'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, ExternalLink, FilePlus2, FolderOpen, Pencil, RefreshCw, Unplug } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ConfirmDialog } from '@/components/Dialog'
import { DragHandle, draggingClass, useSortable } from '@/components/Sortable'
import { useToast } from '@/components/Toast'
import { Badge, Button, buttonClass, Card, cx, Input, Skeleton, Switch } from '@/components/ui'
import { useStoreId } from '@/hooks/auth'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { fdate } from '../admin/shared'
import { SheetExtras, type SheetSettingsView } from './SheetExtras'
import { SheetMapping, type MappingResult } from './SheetMapping'

interface SheetsInfo {
  available: boolean
  picker: { apiKey: string; appId: string } | null
  connected: boolean
  googleEmail: string | null
  status: 'active' | 'paused' | 'setup' | null
  pauseReason: string | null
  /** Why the sync is paused: access (reconnect Google), trashed (file in the trash), missing (deleted or no longer shared). */
  pauseKind: 'access' | 'trashed' | 'missing' | null
  spreadsheetId: string | null
  spreadsheetName: string | null
  spreadsheetUrl: string | null
  tab: string
  settings: SheetSettingsView
  lastSyncAt: string | null
  lastErrors: { row: number | null; order: string | null; message: string; at: string }[]
  /** Pro and Business: synced on its own. Free and Starter: Sync button only. */
  autoSync: boolean
  /** Google Sheets is part of Pro and Business. */
  allowed: boolean
}

const ERRORS: Record<string, () => string> = {
  sheets_token: () => t('Google n’a pas donné l’accès. Réessayez et acceptez toutes les autorisations demandées.', 'Google did not grant access. Try again and accept every permission asked.'),
  sheets_scope: () => t('La case « Voir, modifier, créer et supprimer les fichiers Google Drive utilisés avec cette application » doit être cochée. Réessayez.', 'The box “See, edit, create and delete the Google Drive files used with this app” must be ticked. Try again.'),
  sheets_forbidden: () => t('Seul le propriétaire de la boutique peut relier un Google Sheets.', 'Only the store owner can link a Google Sheet.'),
}

/** Google Picker: choosing a sheet in it gives Zuri access to that file only (nothing else in the Drive). */
async function pickSpreadsheet(picker: { apiKey: string; appId: string }, token: string): Promise<string | null> {
  type G = { load: (n: string, cb: () => void) => void }
  const w = window as unknown as { gapi?: G; google?: { picker: any } }
  if (!w.gapi) {
    await new Promise<void>((ok, ko) => {
      const s = document.createElement('script')
      s.src = 'https://apis.google.com/js/api.js'
      s.onload = () => ok()
      s.onerror = () => ko(new Error(t('Impossible de charger Google', 'Could not load Google')))
      document.head.appendChild(s)
    })
  }
  await new Promise<void>((ok) => w.gapi!.load('picker', ok))
  const P = w.google!.picker
  return new Promise((resolve) => {
    const view = new P.DocsView(P.ViewId.SPREADSHEETS).setIncludeFolders(true).setMimeTypes('application/vnd.google-apps.spreadsheet')
    new P.PickerBuilder()
      .addView(view)
      .setOAuthToken(token)
      .setDeveloperKey(picker.apiKey)
      .setAppId(picker.appId)
      .setLocale(t('fr', 'en'))
      .setTitle(t('Choisissez le sheet des commandes', 'Choose the orders sheet'))
      .setCallback((d: { action: string; docs?: { id: string }[] }) => {
        if (d.action === P.Action.PICKED) resolve(d.docs?.[0]?.id ?? null)
        else if (d.action === P.Action.CANCEL) resolve(null)
      })
      .build()
      .setVisible(true)
  })
}

/**
 * Google Sheets: the store's orders in a sheet the closers fill in (status, calls, notes, delivery),
 * and what they change there comes back in Zuri within about a minute.
 */
export function SheetsSettings() {
  const storeId = useStoreId()
  const toast = useToast()
  const qc = useQueryClient()
  const [params, setParams] = useSearchParams()
  const key = ['sheets', storeId]
  const { data, isPending, refetch, isFetching } = useQuery({ queryKey: key, queryFn: () => api.get<SheetsInfo>(`/stores/${storeId}/sheets`) })
  const [cols, setCols] = useState<SheetColumn[] | null>(null)
  const [codOnly, setCodOnly] = useState(true)
  const [since, setSince] = useState('')
  const [name, setName] = useState('')
  const [disconnect, setDisconnect] = useState(false)
  const [rename, setRename] = useState<string | null>(null)
  const [mapping, setMapping] = useState(false)

  useEffect(() => {
    if (!data) return
    setCols(data.settings.columns)
    setCodOnly(data.settings.codOnly)
    setSince(data.settings.since ?? '')
  }, [data])

  // Back from Google.
  useEffect(() => {
    const err = params.get('error')
    const ok = params.get('sheets')
    if (!err?.startsWith('sheets_') && !ok) return
    if (err && ERRORS[err]) toast.error(ERRORS[err]())
    if (ok === 'connected') toast.success(t('Compte Google connecté', 'Google account connected'))
    const next = new URLSearchParams(params)
    next.delete('error')
    next.delete('sheets')
    setParams(next, { replace: true })
  }, [params, setParams, toast])

  const done = () => void qc.invalidateQueries({ queryKey: key })
  const connect = useMutation({ mutationFn: () => api.post<{ url: string }>(`/stores/${storeId}/sheets/connect`), onSuccess: (r) => (window.location.href = r.url), onError: (e) => toast.error(e) })
  const create = useMutation({
    mutationFn: () => api.post(`/stores/${storeId}/sheets/create`, { name: name.trim() || t('Commandes Zuri', 'Zuri orders') }),
    onSuccess: () => {
      toast.success(t('Sheet créé, vos commandes y sont', 'Sheet created, your orders are in it'))
      done()
    },
    onError: (e) => {
      toast.error(e)
      done()
    },
  })
  const choose = useMutation({
    mutationFn: async () => {
      const { token } = await api.post<{ token: string }>(`/stores/${storeId}/sheets/picker-token`)
      const id = await pickSpreadsheet(data!.picker!, token)
      if (!id) return false
      await api.post(`/stores/${storeId}/sheets/use`, { spreadsheetId: id })
      return true
    },
    onSuccess: (picked) => {
      if (!picked) return
      toast.success(t('Sheet relié : dites maintenant à quoi correspondent ses colonnes', 'Sheet linked: now tell what its columns mean'))
      done()
    },
    onError: (e) => {
      toast.error(e)
      done()
    },
  })
  const save = useMutation({
    mutationFn: () => api.put(`/stores/${storeId}/sheets/settings`, { ...data!.settings, columns: cols, codOnly, since: since || null }),
    onSuccess: () => {
      toast.success(t('Colonnes enregistrées, le sheet est à jour', 'Columns saved, the sheet is up to date'))
      done()
    },
    onError: (e) => {
      toast.error(e)
      done()
    },
  })
  const applyMap = useMutation({
    mutationFn: (m: MappingResult) => api.put(`/stores/${storeId}/sheets/settings`, { productNames: data!.settings.productNames, styled: data!.settings.styled, ...m, codOnly, since: since || null }),
    onSuccess: () => {
      setMapping(false)
      toast.success(t('C’est parti : vos commandes s’écrivent dans le sheet', 'Done: your orders are being written to the sheet'))
      done()
    },
    onError: (e) => {
      toast.error(e)
      done()
    },
  })
  const sync = useMutation({
    mutationFn: (full: boolean) => api.post(`/stores/${storeId}/sheets/sync`, { full }),
    onSuccess: () => {
      toast.success(t('Synchronisé', 'Synced'))
      done()
    },
    onError: (e) => {
      toast.error(e)
      done()
    },
  })
  const unlink = useMutation({
    mutationFn: () => api.del(`/stores/${storeId}/sheets`),
    onSuccess: () => {
      setDisconnect(false)
      toast.success(t('Google Sheets déconnecté. Le fichier reste dans votre Drive.', 'Google Sheets disconnected. The file stays in your Drive.'))
      done()
    },
    onError: (e) => {
      toast.error(e)
      done()
    },
  })
  const sort = useSortable(cols ?? [], (next) => {
    // The sync column stays last (it shows the problems found on each row).
    const sync = next.find((c) => c.key === 'sync')!
    setCols([...next.filter((c) => c.key !== 'sync'), sync])
  })

  if (isPending) return <Skeleton className="h-24 rounded-xl" />
  if (!data?.available) return null
  if (data.allowed === false)
    return (
      <Card collapsible title="Google Sheets" summary={t('Inclus dans Pro et Business', 'Included in Pro and Business')}>
        <div className="space-y-3">
          <p className="text-sm text-muted">
            {data.connected
              ? t('Votre formule n’inclut plus Google Sheets : la synchronisation de vos commandes est arrêtée. Passez à Pro pour la relancer, votre sheet et vos réglages sont gardés.', 'Your plan no longer includes Google Sheets: your orders are no longer synced. Upgrade to Pro to resume, your sheet and settings are kept.')
              : t('Vos commandes dans un Google Sheets partagé avec vos closers, synchronisé tout seul dans les deux sens. Inclus dans les formules Pro et Business.', 'Your orders in a Google Sheet shared with your closers, synced on its own both ways. Included in the Pro and Business plans.')}
          </p>
          <Link to="/billing" className={buttonClass('primary', 'sm')}>
            {t('Passer à Pro', 'Upgrade to Pro')}
          </Link>
        </div>
      </Card>
    )
  const setCol = (key: string, patch: Partial<SheetColumn>) => setCols((cs) => cs!.map((c) => (c.key === key ? { ...c, ...patch } : c)))
  const dirty = cols && data && (JSON.stringify(cols) !== JSON.stringify(data.settings.columns) || codOnly !== data.settings.codOnly || (since || null) !== data.settings.since)
  const summary = !data.connected
    ? t('Non connecté', 'Not connected')
    : data.status === 'paused'
      ? data.pauseKind === 'trashed'
        ? t('En pause : fichier dans la corbeille', 'Paused: file in the trash')
        : data.pauseKind === 'missing'
          ? t('En pause : fichier introuvable', 'Paused: file not found')
          : t('En pause : reconnectez Google', 'Paused: reconnect Google')
      : !data.spreadsheetId
        ? t('Compte connecté, choisissez un sheet', 'Account connected, choose a sheet')
        : data.status === 'setup'
          ? t('À terminer : correspondance des colonnes', 'To finish: match the columns')
        : data.lastSyncAt
          ? t(`Synchronisé le ${fdate(data.lastSyncAt, true)}`, `Synced ${fdate(data.lastSyncAt, true)}`)
          : t('Relié', 'Linked')

  return (
    <Card
      collapsible
      title="Google Sheets"
      summary={summary}
      description={t('Vos commandes à la livraison dans un Google Sheets partagé avec vos closers. Ce qu’ils y changent (statut, appels, note, livreur, adresse) revient dans Zuri, et ce que vous changez dans Zuri s’écrit dans le sheet : tout seul, chaque minute.', 'Your cash on delivery orders in a Google Sheet shared with your closers. What they change there (status, calls, note, courier, address) comes back in Zuri, and what you change in Zuri is written to the sheet on its own, every minute.')}
    >
      {data.status === 'paused' && (data.pauseKind === 'trashed' || data.pauseKind === 'missing') ? (
        <div className="space-y-4">
          <p className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-[13px] text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>
              {data.pauseKind === 'trashed'
                ? t(
                    `La synchro est en pause : le fichier « ${data.spreadsheetName ?? 'Google Sheets'} » est dans la corbeille de votre Google Drive. Votre compte Google, lui, est toujours connecté.`,
                    `Sync is paused: the file “${data.spreadsheetName ?? 'Google Sheets'}” is in your Google Drive trash. Your Google account is still connected.`,
                  )
                : t(
                    `La synchro est en pause : le fichier « ${data.spreadsheetName ?? 'Google Sheets'} » a été supprimé ou n’est plus partagé avec Zuri. Votre compte Google, lui, est toujours connecté.`,
                    `Sync is paused: the file “${data.spreadsheetName ?? 'Google Sheets'}” was deleted or is no longer shared with Zuri. Your Google account is still connected.`,
                  )}
            </span>
          </p>
          <div className="space-y-2">
            <p className="text-[13px] font-medium text-ink">{t('Repartir avec un nouveau sheet', 'Start again with a new sheet')}</p>
            <p className="text-[13px] text-muted">{t('Zuri crée le fichier et y recopie toutes vos commandes. La synchro repart tout de suite.', 'Zuri creates the file and copies all your orders into it. The sync starts again right away.')}</p>
            <div className="flex flex-wrap items-end gap-2">
              <Input label={t('Nom du nouveau sheet', 'New sheet name')} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Commandes Zuri', 'Zuri orders')} wrapClass="min-w-56 flex-1" />
              <Button variant="primary" onClick={() => create.mutate()} loading={create.isPending}>
                <FilePlus2 className="size-4" /> {t('Créer un nouveau sheet', 'Create a new sheet')}
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
            {data.picker && (
              <Button size="sm" onClick={() => choose.mutate()} loading={choose.isPending}>
                <FolderOpen className="size-3.5" /> {t('Choisir un autre fichier', 'Pick another file')}
              </Button>
            )}
            {data.pauseKind === 'trashed' && (
              <a href="https://drive.google.com/drive/trash" target="_blank" rel="noreferrer" className={buttonClass('secondary', 'sm')}>
                <ExternalLink className="size-3.5" /> {t('Restaurer depuis la corbeille', 'Restore from the trash')}
              </a>
            )}
            <Button size="sm" variant="ghost" onClick={() => setDisconnect(true)} className="ml-auto text-red-600">
              <Unplug className="size-3.5" /> {t('Déconnecter', 'Disconnect')}
            </Button>
          </div>
          {data.pauseKind === 'trashed' && (
            <p className="text-[12.5px] text-muted">
              {t('Vous avez restauré le fichier ? Zuri le voit dans les 5 minutes et la synchro reprend toute seule.', 'Restored the file? Zuri sees it within 5 minutes and the sync resumes on its own.')}{' '}
              <button type="button" onClick={() => void refetch()} className="font-medium text-ink underline underline-offset-2" disabled={isFetching}>
                {isFetching ? t('Vérification…', 'Checking…') : t('Vérifier maintenant', 'Check now')}
              </button>
            </p>
          )}
        </div>
      ) : !data.connected || data.status === 'paused' ? (
        <div className="space-y-3">
          {data.status === 'paused' && (
            <p className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-[13px] text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                {t('La synchro est en pause : Zuri n’a plus accès à votre compte Google.', 'Sync is paused: Zuri lost access to your Google account.')} {t('Reconnectez-le : elle reprend là où elle s’était arrêtée.', 'Reconnect it: it resumes where it stopped.')}
              </span>
            </p>
          )}
          <p className="text-[13px] text-muted">{t('Zuri ne voit que les fichiers qu’il crée ou que vous lui choisissez, rien d’autre dans votre Drive.', 'Zuri only sees the files it creates or that you pick for it, nothing else in your Drive.')}</p>
          <Button variant="primary" onClick={() => connect.mutate()} loading={connect.isPending}>
            {data.status === 'paused' ? t('Reconnecter Google', 'Reconnect Google') : t('Connecter mon compte Google', 'Connect my Google account')}
          </Button>
        </div>
      ) : !data.spreadsheetId ? (
        <div className="space-y-4">
          <p className="text-[13px] text-muted">
            {t('Connecté avec', 'Connected as')} <strong className="text-ink">{data.googleEmail}</strong>
          </p>
          <div className="flex flex-wrap items-end gap-2">
            <Input label={t('Nom du nouveau sheet', 'New sheet name')} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Commandes Zuri', 'Zuri orders')} wrapClass="min-w-56 flex-1" />
            <Button variant="primary" onClick={() => create.mutate()} loading={create.isPending}>
              <FilePlus2 className="size-4" /> {t('Créer le sheet', 'Create the sheet')}
            </Button>
          </div>
          {data.picker && (
            <Button onClick={() => choose.mutate()} loading={choose.isPending}>
              <FolderOpen className="size-4" /> {t('Utiliser un sheet existant', 'Use an existing sheet')}
            </Button>
          )}
        </div>
      ) : data.status === 'setup' || mapping ? (
        <div className="space-y-4">
          <p className="text-[13px] text-muted">
            {t('Sheet relié :', 'Linked sheet:')}{' '}
            <a href={data.spreadsheetUrl!} target="_blank" rel="noreferrer" className="font-medium text-accent hover:underline">
              {data.spreadsheetName ?? 'Google Sheets'}
            </a>
          </p>
          <SheetMapping current={data.settings} currentTab={data.tab} saving={applyMap.isPending} onSubmit={(m) => applyMap.mutate(m)} onCancel={data.status === 'setup' ? undefined : () => setMapping(false)} />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <a href={data.spreadsheetUrl!} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1.5 font-medium text-accent hover:underline">
              <span className="truncate">{data.spreadsheetName ?? 'Google Sheets'}</span> <ExternalLink className="size-3.5 shrink-0" />
            </a>
            <Badge tone="green">{t('Actif', 'Active')}</Badge>
            <span className="text-[12.5px] text-muted">
              {t('onglet', 'tab')} « {data.tab} » · {data.googleEmail}
            </span>
            <div className="ml-auto flex gap-1.5">
              <Button size="sm" onClick={() => sync.mutate(false)} loading={sync.isPending} aria-label={t('Synchroniser maintenant', 'Sync now')}>
                <RefreshCw className="size-3.5" /> {t('Synchroniser', 'Sync')}
              </Button>
            </div>
          </div>
          {!data.autoSync && (
            <p className="rounded-lg border border-line bg-surface-2/60 p-3 text-[13px]">
              {t('Avec votre formule, le fichier se synchronise quand vous appuyez sur ', 'On your plan, the sheet syncs when you press ')}
              <strong>{t('Synchroniser', 'Sync')}</strong>
              {t(' : les nouvelles commandes y sont écrites et les changements de vos closers reviennent dans Zuri. ', ': new orders are written to it and your closers’ changes come back to Zuri. ')}
              <Link to={`/stores/${storeId}/billing`} className="font-medium text-accent hover:underline">
                {t('Avec Pro, tout se fait seul, chaque minute.', 'With Pro, it all happens on its own, every minute.')}
              </Link>
            </p>
          )}
          <p className="text-[12.5px] text-muted">
            {t('Partagez ce sheet avec vos closers ci-dessous, dans « Personnes qui ont accès ». Dans la colonne Statut, ils choisissent dans la liste ; ils peuvent trier, filtrer et ajouter leurs propres colonnes, Zuri retrouve chaque commande par son numéro.', 'Share this sheet with your closers below, in “People with access”. In the Status column they pick from the list; they can sort, filter and add their own columns, Zuri finds each order by its number.')}
          </p>

          {data.lastErrors.length > 0 && (
            <details className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-[13px] dark:border-amber-900 dark:bg-amber-950/30">
              <summary className="cursor-pointer font-medium text-amber-900 dark:text-amber-300">{t(`${data.lastErrors.length} changement(s) du sheet non appliqué(s)`, `${data.lastErrors.length} sheet change(s) not applied`)}</summary>
              <ul className="mt-2 space-y-1">
                {data.lastErrors.map((e, i) => (
                  <li key={i}>
                    <span className="text-muted">{fdate(e.at, true)} · </span>
                    {e.order && <strong>{e.order}</strong>} {e.row && <span className="text-muted">({t('ligne', 'row')} {e.row})</span>} : {e.message}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[12px] text-muted">{t('La colonne Synchro du sheet l’indique aussi sur la ligne concernée.', 'The Sync column of the sheet shows it on the row too.')}</p>
            </details>
          )}

          <div>
            <p className="text-sm font-medium">{t('Commandes envoyées', 'Orders sent')}</p>
            <div className="mt-2 space-y-3">
              <Switch checked={codOnly} onChange={setCodOnly} label={t('Seulement les commandes à la livraison', 'Cash on delivery orders only')} description={t('Désactivé : toutes les commandes, payées en ligne comprises.', 'Off: every order, paid online included.')} />
              <Input type="date" label={t('À partir du', 'From')} optional value={since} onChange={(e) => setSince(e.target.value)} hint={t('Vide : les commandes passées depuis la connexion.', 'Empty: orders placed since the connection.')} wrapClass="max-w-56" />
            </div>
          </div>

          {data.settings.layout === 'sheet' ? (
            <div>
              <p className="text-sm font-medium">{t('Vos colonnes', 'Your columns')}</p>
              <p className="mt-0.5 text-[12.5px] text-muted">{t('Votre sheet garde ses colonnes. Zuri remplit celles-ci :', 'Your sheet keeps its columns. Zuri fills these:')}</p>
              <p className="mt-2 flex flex-wrap gap-1.5">
                {data.settings.columns
                  .filter((c) => c.on)
                  .map((c) => (
                    <Badge key={c.key} tone={c.editable && SHEET_EDITABLE.includes(c.key) ? 'green' : 'neutral'}>
                      {c.header}
                      {c.header !== SHEET_FIELD_LABEL[c.key][t('fr', 'en') as 'fr' | 'en'] && <span className="opacity-60"> · {SHEET_FIELD_LABEL[c.key][t('fr', 'en') as 'fr' | 'en']}</span>}
                    </Badge>
                  ))}
              </p>
              <p className="mt-1 text-[12px] text-subtle">{t('En vert : modifiables par vos closers.', 'Green: your closers can change them.')}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={() => setMapping(true)}>{t('Modifier la correspondance', 'Edit the matching')}</Button>
                {dirty && (
                  <Button variant="primary" onClick={() => save.mutate()} loading={save.isPending}>
                    {t('Enregistrer', 'Save')}
                  </Button>
                )}
              </div>
            </div>
          ) : (
          <div>
            <p className="text-sm font-medium">{t('Colonnes du sheet', 'Sheet columns')}</p>
            <p className="mt-0.5 text-[12.5px] text-muted">{t('Glissez pour changer l’ordre, renommez l’en-tête, et choisissez ce que les closers peuvent modifier. Les colonnes non modifiables affichent un avertissement dans Google Sheets.', 'Drag to reorder, rename the header, and choose what closers may change. Non-editable columns show a warning in Google Sheets.')}</p>
            <ul ref={sort.listRef} className="mt-2 divide-y divide-line rounded-lg border border-line">
              {(cols ?? []).map((c, i) => {
                const required = SHEET_REQUIRED.includes(c.key)
                const canEdit = SHEET_EDITABLE.includes(c.key)
                const label = SHEET_FIELD_LABEL[c.key][t('fr', 'en') as 'fr' | 'en']
                return (
                  <li key={c.key} {...(c.key === 'sync' ? {} : sort.itemProps(i))} className={cx('flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2', !c.on && 'bg-surface-2/50', sort.dragIndex === i && draggingClass)}>
                    {c.key === 'sync' ? <span className="w-5" /> : <DragHandle {...sort.handleProps(i, label)} className="-ml-1" />}
                    <Switch size="sm" checked={c.on} disabled={required} onChange={(on) => setCol(c.key, { on })} ariaLabel={`${t('Afficher', 'Show')} ${label}`} />
                    <div className="min-w-0 flex-1">
                      {rename === c.key ? (
                        <input
                          autoFocus
                          className="w-full rounded-md border border-line bg-surface px-2 py-1 text-sm"
                          value={c.header}
                          maxLength={60}
                          onChange={(e) => setCol(c.key, { header: e.target.value })}
                          onBlur={() => {
                            if (!c.header.trim()) setCol(c.key, { header: label })
                            setRename(null)
                          }}
                          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                        />
                      ) : (
                        <button type="button" className={cx('group inline-flex max-w-full items-center gap-1.5 text-left text-sm', !c.on && 'text-muted')} onClick={() => setRename(c.key)} title={t('Renommer l’en-tête', 'Rename the header')}>
                          <span className="truncate">{c.header}</span>
                          {c.header !== label && <span className="truncate text-[12px] text-subtle">({label})</span>}
                          <Pencil className="size-3 shrink-0 text-subtle opacity-0 group-hover:opacity-100" />
                        </button>
                      )}
                    </div>
                    {canEdit ? (
                      <Switch size="sm" checked={c.editable} disabled={!c.on} onChange={(editable) => setCol(c.key, { editable })} label={<span className="text-[12.5px] text-muted">{t('Modifiable', 'Editable')}</span>} />
                    ) : (
                      <span className="text-[12px] text-subtle">{t('Lecture seule', 'Read only')}</span>
                    )}
                  </li>
                )
              })}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="primary" disabled={!dirty} onClick={() => save.mutate()} loading={save.isPending}>
                {t('Enregistrer et mettre à jour le sheet', 'Save and update the sheet')}
              </Button>
              {dirty && (
                <Button variant="ghost" onClick={() => data && (setCols(data.settings.columns), setCodOnly(data.settings.codOnly), setSince(data.settings.since ?? ''))}>
                  {t('Annuler', 'Cancel')}
                </Button>
              )}
            </div>
          </div>
          )}

          <SheetExtras settings={data.settings} onChanged={done} />

          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <Button size="sm" variant="ghost" onClick={() => sync.mutate(true)} loading={sync.isPending}>
              <RefreshCw className="size-3.5" /> {t('Tout réécrire', 'Rewrite everything')}
            </Button>
            {data.picker && (
              <Button size="sm" variant="ghost" onClick={() => choose.mutate()} loading={choose.isPending}>
                <FolderOpen className="size-3.5" /> {t('Changer de sheet', 'Change sheet')}
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => setDisconnect(true)} className="ml-auto text-red-600">
              <Unplug className="size-3.5" /> {t('Déconnecter', 'Disconnect')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => void refetch()} loading={isFetching} aria-label={t('Actualiser', 'Refresh')}>
              <RefreshCw className="size-3.5" />
            </Button>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={disconnect}
        onClose={() => setDisconnect(false)}
        onConfirm={() => unlink.mutate()}
        title={t('Déconnecter Google Sheets ?', 'Disconnect Google Sheets?')}
        message={t('Les commandes ne s’écriront plus dans le sheet et ce que les closers y changent ne reviendra plus dans Zuri. Le fichier reste dans votre Drive, tel quel.', 'Orders will no longer be written to the sheet and what closers change there will no longer come back to Zuri. The file stays in your Drive as is.')}
        confirmLabel={t('Déconnecter', 'Disconnect')}
        danger
        loading={unlink.isPending}
      />
    </Card>
  )
}
