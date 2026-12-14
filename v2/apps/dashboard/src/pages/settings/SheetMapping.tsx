import { FULFILLMENT_STATUSES, type FulfillmentStatus } from '@zuri/shared'
import { SHEET_EDITABLE, SHEET_FIELDS, SHEET_FIELD_LABEL, SHEET_STATUS_LABEL, parseSheetStatus, type SheetColumn, type SheetField } from '@zuri/shared/sheets'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Info } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button, Checkbox, cx, Input, Select, Skeleton, Switch } from '@/components/ui'
import { useStoreId } from '@/hooks/auth'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'

interface HeaderCol {
  index: number
  header: string
  guess: SheetField | null
  samples: string[]
  distinct: string[] | null
}
interface HeadersInfo {
  tabs: string[]
  tab: string
  rows: number
  columns: HeaderCol[]
}
export interface MappingResult {
  tab: string
  layout: 'zuri' | 'sheet'
  columns: SheetColumn[]
  statusLabels: Partial<Record<FulfillmentStatus, string>>
}

const NEW_TAB = '__zuri_new_tab__'
const lang = () => t('fr', 'en') as 'fr' | 'en'
const label = (k: SheetField) => SHEET_FIELD_LABEL[k][lang()]

/**
 * Existing sheet: the seller tells what each of their columns means for Zuri (or leaves it alone), which ones
 * the closers may change, which Zuri fields to add at the end, and the words their team uses for each status.
 * Nothing in their sheet moves.
 */
export function SheetMapping({
  current,
  currentTab,
  saving,
  onSubmit,
  onCancel,
}: {
  current: { columns: SheetColumn[]; layout: 'zuri' | 'sheet'; statusLabels: Partial<Record<FulfillmentStatus, string>> }
  currentTab: string
  saving: boolean
  onSubmit: (r: MappingResult) => void
  onCancel?: () => void
}) {
  const storeId = useStoreId()
  const [tab, setTab] = useState(currentTab)
  const fetchTab = tab === NEW_TAB ? null : tab
  const { data, isPending, error } = useQuery({
    queryKey: ['sheets-headers', storeId, fetchTab],
    queryFn: () => api.get<HeadersInfo>(`/stores/${storeId}/sheets/headers`, fetchTab ? { tab: fetchTab } : undefined),
    enabled: fetchTab !== null,
  })
  // Column index of the seller's sheet → Zuri field (or null: their own column, left alone).
  const [assign, setAssign] = useState<Record<number, SheetField | null>>({})
  const [editable, setEditable] = useState<Partial<Record<SheetField, boolean>>>({})
  const [extra, setExtra] = useState<SheetField[]>([])
  const [words, setWords] = useState<Partial<Record<FulfillmentStatus, string>>>({})

  // Starting point: what was saved for this sheet, else the best guess from each header.
  useEffect(() => {
    if (!data) return
    const savedOn = current.layout === 'sheet' ? current.columns.filter((c) => c.on) : []
    const fold = (s: string) => s.trim().toLowerCase()
    const next: Record<number, SheetField | null> = {}
    const used = new Set<SheetField>()
    for (const col of data.columns) {
      if (!col.header) continue
      const saved = savedOn.find((c) => fold(c.header) === fold(col.header))?.key
      const guess = saved ?? col.guess
      next[col.index] = guess && !used.has(guess) ? guess : null
      if (next[col.index]) used.add(next[col.index]!)
    }
    setAssign(next)
    const ed: Partial<Record<SheetField, boolean>> = {}
    for (const c of current.columns) ed[c.key] = c.editable
    setEditable(ed)
    const headers = new Set(data.columns.map((c) => fold(c.header)))
    setExtra(savedOn.filter((c) => !headers.has(fold(c.header))).map((c) => c.key))
    // Status words: saved ones, else the values found in their status column that Zuri recognises.
    const w: Partial<Record<FulfillmentStatus, string>> = { ...current.statusLabels }
    const statusCol = data.columns.find((c) => next[c.index] === 'status')
    for (const v of statusCol?.distinct ?? []) {
      const s = parseSheetStatus(v)
      if (s && !w[s]) w[s] = v
    }
    setWords(w)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const assigned = useMemo(() => new Set(Object.values(assign).filter((x): x is SheetField => Boolean(x))), [assign])
  const statusCol = data?.columns.find((c) => assign[c.index] === 'status')
  const hasStatus = assigned.has('status') || extra.includes('status')
  const missing = SHEET_FIELDS.filter((k) => !assigned.has(k))
  const ready = assigned.has('orderNumber') || extra.includes('orderNumber')
  const unknownWords = (statusCol?.distinct ?? []).filter((v) => !parseSheetStatus(v, words))

  const submit = () => {
    if (tab === NEW_TAB) return onSubmit({ tab: 'Commandes Zuri', layout: 'zuri', columns: current.layout === 'zuri' ? current.columns : [], statusLabels: {} })
    const columns: SheetColumn[] = SHEET_FIELDS.map((key) => {
      const col = data!.columns.find((c) => assign[c.index] === key)
      const on = Boolean(col) || extra.includes(key)
      return { key, on, header: col ? col.header : label(key), editable: SHEET_EDITABLE.includes(key) ? (editable[key] ?? true) : false }
    })
    const cleaned = Object.fromEntries(Object.entries(words).filter(([, v]) => v?.trim())) as Partial<Record<FulfillmentStatus, string>>
    onSubmit({ tab, layout: 'sheet', columns, statusLabels: hasStatus ? cleaned : {} })
  }

  const fieldOptions = (index: number) => [
    { value: '', label: t('Ma colonne : Zuri n’y touche pas', 'My column: Zuri leaves it alone') },
    ...SHEET_FIELDS.filter((k) => k === assign[index] || !assigned.has(k)).map((k) => ({ value: k, label: label(k) })),
  ]

  return (
    <div className="space-y-5">
      <div>
        <Select
          label={t('Onglet où sont vos commandes', 'Tab holding your orders')}
          value={tab}
          onChange={(e) => setTab(e.target.value)}
          options={[...(data?.tabs ?? [currentTab]).map((x) => ({ value: x, label: x })), { value: NEW_TAB, label: t('Un nouvel onglet « Commandes Zuri » (colonnes de Zuri)', 'A new “Commandes Zuri” tab (Zuri columns)') }]}
          wrapClass="max-w-md"
        />
      </div>

      {tab === NEW_TAB ? (
        <p className="text-[13px] text-muted">{t('Zuri ajoute un onglet à votre fichier, avec ses propres colonnes. Vos autres onglets ne sont pas touchés.', 'Zuri adds a tab to your file, with its own columns. Your other tabs are not touched.')}</p>
      ) : isPending ? (
        <Skeleton className="h-48 rounded-lg" />
      ) : error || !data ? (
        <p className="text-[13px] text-red-600">{t('Impossible de lire cet onglet.', 'Could not read this tab.')}</p>
      ) : (
        <>
          <div>
            <p className="text-sm font-medium">{t('À quoi correspond chaque colonne ?', 'What does each column mean?')}</p>
            <p className="mt-0.5 text-[12.5px] text-muted">
              {t(
                'Vos colonnes restent à leur place avec leurs noms. Pour chacune, dites à quoi elle correspond dans Zuri, ou laissez « Ma colonne » : Zuri n’y écrira rien.',
                'Your columns stay where they are with their names. For each one, say what it means in Zuri, or leave “My column”: Zuri will not write in it.',
              )}{' '}
              {data.rows > 0 && t(`${data.rows} ligne(s) déjà dans l’onglet : elles ne sont pas modifiées, sauf les commandes Zuri retrouvées par leur numéro.`, `${data.rows} row(s) already in the tab: they are not changed, except Zuri orders found by their number.`)}
            </p>
            {data.columns.filter((c) => c.header).length === 0 ? (
              <p className="mt-2 rounded-lg border border-line p-3 text-[13px] text-muted">{t('Cet onglet n’a pas d’en-têtes en ligne 1. Choisissez les champs à envoyer ci-dessous : Zuri écrira leurs noms en ligne 1.', 'This tab has no headers in row 1. Pick the fields to send below: Zuri will write their names in row 1.')}</p>
            ) : (
              <ul className="mt-2 divide-y divide-line rounded-lg border border-line">
                {data.columns
                  .filter((c) => c.header)
                  .map((c) => {
                    const key = assign[c.index] ?? null
                    return (
                      <li key={c.index} className={cx('grid gap-2 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.2fr)] sm:items-center', !key && 'bg-surface-2/40')}>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{c.header}</p>
                          {c.samples.length > 0 && <p className="truncate text-[12px] text-subtle">{c.samples.join(' · ')}</p>}
                        </div>
                        <ArrowRight className="hidden size-4 text-subtle sm:block" />
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                          <Select aria-label={`${t('Correspondance de', 'Match for')} ${c.header}`} value={key ?? ''} onChange={(e) => setAssign((a) => ({ ...a, [c.index]: (e.target.value || null) as SheetField | null }))} options={fieldOptions(c.index)} wrapClass="min-w-48 flex-1" />
                          {key && SHEET_EDITABLE.includes(key) && <Switch size="sm" checked={editable[key] ?? true} onChange={(v) => setEditable((x) => ({ ...x, [key]: v }))} label={<span className="text-[12.5px] text-muted">{t('Modifiable', 'Editable')}</span>} />}
                          {key && !SHEET_EDITABLE.includes(key) && <span className="text-[12px] text-subtle">{t('Écrit par Zuri', 'Written by Zuri')}</span>}
                        </div>
                      </li>
                    )
                  })}
              </ul>
            )}
          </div>

          <div>
            <p className="text-sm font-medium">{t('Champs Zuri à ajouter au bout du tableau', 'Zuri fields to add at the end of the table')}</p>
            <p className="mt-0.5 text-[12.5px] text-muted">{t('Ceux qui n’existent pas encore dans votre sheet. Zuri crée la colonne après les vôtres.', 'Those not in your sheet yet. Zuri creates the column after yours.')}</p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {missing.map((k) => (
                <label key={k} className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox checked={extra.includes(k)} onChange={(v) => setExtra((x) => (v ? [...x, k] : x.filter((y) => y !== k)))} label={label(k)} />
                  {label(k)}
                </label>
              ))}
            </div>
            {!ready && (
              <p className="mt-2 flex items-start gap-1.5 text-[12.5px] text-amber-700 dark:text-amber-400">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                {t('Le numéro de commande est obligatoire : c’est lui qui permet de retrouver chaque commande dans le sheet. Associez-le à une de vos colonnes ou cochez-le ci-dessus.', 'The order number is required: it is how each order is found in the sheet. Match it to one of your columns or tick it above.')}
              </p>
            )}
          </div>

          {hasStatus && (
            <div>
              <p className="text-sm font-medium">{t('Les mots de votre équipe pour les statuts', 'Your team’s words for the statuses')}</p>
              <p className="mt-0.5 text-[12.5px] text-muted">{t('Zuri écrit ces mots dans le sheet, et les comprend quand vos closers les choisissent. Laissez vide pour garder le mot de Zuri.', 'Zuri writes these words in the sheet, and understands them when your closers pick them. Leave empty to keep Zuri’s word.')}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {FULFILLMENT_STATUSES.map((s) => (
                  <Input key={s} label={SHEET_STATUS_LABEL[s][lang()]} value={words[s] ?? ''} placeholder={SHEET_STATUS_LABEL[s][lang()]} maxLength={40} onChange={(e) => setWords((w) => ({ ...w, [s]: e.target.value }))} />
                ))}
              </div>
              {unknownWords.length > 0 && (
                <p className="mt-2 text-[12.5px] text-amber-700 dark:text-amber-400">
                  {t('Valeurs déjà dans votre colonne que Zuri ne reconnaît pas encore :', 'Values already in your column that Zuri does not recognise yet:')} <strong>{unknownWords.join(', ')}</strong>.{' '}
                  {t('Écrivez-les en face du bon statut, sinon ces lignes seront signalées.', 'Write them next to the right status, otherwise those rows will be flagged.')}
                </p>
              )}
            </div>
          )}
        </>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={submit} loading={saving} disabled={tab !== NEW_TAB && (!data || !ready)}>
          {t('Valider et lancer la synchro', 'Confirm and start syncing')}
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            {t('Annuler', 'Cancel')}
          </Button>
        )}
      </div>
    </div>
  )
}
