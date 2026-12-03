import { useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, ArrowLeft, CheckCircle2, Download, FileSpreadsheet, ImageOff, RefreshCw, Upload, XCircle } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { useToast } from '@/components/Toast'
import { Badge, Button, ButtonLink, Card, Checkbox, cx, PageHeader, Select, Switch } from '@/components/ui'
import { useCurrentStore } from '@/hooks/auth'
import { refreshAfterProductChange } from '@/hooks/resources'
import { api, errorMessage } from '@/lib/api'
import { money } from '@/lib/format'
import { lmap, t } from '@/lib/i18n'

/** Formes renvoyées par l'API (apps/api/src/routes/product-import.ts). */
interface Candidate {
  index: number
  lines: number[]
  name: string
  type: 'physical' | 'digital'
  price: number | null
  compareAtPrice: number | null
  description: string
  images: string[]
  variantLabel: string | null
  variants: { name: string; price: number | null; stock: number | null; sku: string | null }[]
  stock: number | null
  sku: string | null
  isActive: boolean | null
  payment: 'cod' | 'native' | 'integration' | null
  errors: string[]
  warnings: string[]
}
type Mapping = Partial<Record<string, number>>
interface Preview {
  headers: string[]
  mapping: Mapping
  format: 'shopify' | 'zuri' | 'generic'
  products: Candidate[]
  total: number
  needsMapping: boolean
  fields: Record<string, string>
}
interface CommitResult {
  index: number
  ok: boolean
  id?: string
  name: string
  error?: string
  warnings: string[]
}

const MAX_BYTES = 5 * 1024 * 1024
/** Produits envoyés par appel : les images sont téléchargées côté serveur, on garde des appels courts. */
const BATCH = 5
const FORMAT_LABEL = lmap({ shopify: ['Export Shopify', 'Shopify export'], zuri: ['Modèle Zuri', 'Zuri template'], generic: ['Tableau personnalisé', 'Custom spreadsheet'] })

/** UTF-8, sinon Windows-1252 (CSV enregistré par Excel). */
function decode(buf: ArrayBuffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf)
  } catch {
    return new TextDecoder('windows-1252').decode(buf)
  }
}

function Thumb({ src }: { src?: string }) {
  const [broken, setBroken] = useState(false)
  if (!src || broken)
    return (
      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-subtle">
        <ImageOff className="size-4" />
      </span>
    )
  return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="size-11 shrink-0 rounded-lg bg-surface-2 object-contain" />
}

export default function ImportCsv() {
  const { storeId, store } = useCurrentStore()
  const currency = store?.currency ?? 'XOF'
  const toast = useToast()
  const qc = useQueryClient()
  const input = useRef<HTMLInputElement>(null)
  const base = `/stores/${storeId}`
  const [fileName, setFileName] = useState<string | null>(null)
  const [text, setText] = useState<string | null>(null)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [mapping, setMapping] = useState<Mapping>({})
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [activate, setActivate] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [results, setResults] = useState<CommitResult[] | null>(null)
  const [open, setOpen] = useState<number | null>(null)

  const runPreview = async (csv: string, map?: Mapping) => {
    setLoading(true)
    setError(null)
    try {
      const p = await api.post<Preview>(`/stores/${storeId}/products/import/csv/preview`, { text: csv, mapping: map })
      setPreview(p)
      setMapping(p.mapping)
      // Par défaut : tous les produits sans erreur sont cochés.
      setSelected(new Set(p.products.filter((x) => !x.errors.length).map((x) => x.index)))
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  const pick = async (file: File | undefined) => {
    if (!file) return
    if (file.size > MAX_BYTES) return setError(t('Fichier trop lourd (5 Mo maximum).', 'File too large (5 MB max).'))
    if (!/\.(csv|txt)$/i.test(file.name) && !file.type.includes('csv') && !file.type.startsWith('text/')) {
      return setError(t('Enregistrez votre tableau au format CSV (Excel : Fichier, Enregistrer sous, CSV UTF-8).', 'Save your spreadsheet as CSV (Excel: File, Save As, CSV UTF-8).'))
    }
    const csv = decode(await file.arrayBuffer())
    setFileName(file.name)
    setText(csv)
    setResults(null)
    await runPreview(csv)
    if (input.current) input.current.value = ''
  }

  const downloadTemplate = async () => {
    try {
      const res = await fetch(`/api/stores/${storeId}/products/import/csv/template`, { credentials: 'include' })
      if (!res.ok) throw new Error()
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = 'modele-import-zuri.csv'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error(t('Téléchargement du modèle impossible', 'Could not download the template'))
    }
  }

  const products = preview?.products ?? []
  const importable = products.filter((p) => !p.errors.length)
  const chosen = products.filter((p) => selected.has(p.index) && !p.errors.length)

  const runImport = async () => {
    if (!chosen.length) return
    const all: CommitResult[] = []
    setProgress({ done: 0, total: chosen.length })
    for (let i = 0; i < chosen.length; i += BATCH) {
      const items = chosen.slice(i, i + BATCH).map(({ lines: _l, errors: _e, warnings: _w, isActive: _a, ...rest }) => rest)
      try {
        const r = await api.post<{ results: CommitResult[] }>(`/stores/${storeId}/products/import/csv/commit`, { items, activate })
        all.push(...r.results)
      } catch (e) {
        // Lot en échec (réseau…) : on le note et on continue avec les suivants.
        for (const it of items) all.push({ index: it.index, ok: false, name: it.name, error: errorMessage(e), warnings: [] })
      }
      setProgress({ done: Math.min(i + BATCH, chosen.length), total: chosen.length })
    }
    setResults(all)
    setProgress(null)
    refreshAfterProductChange(qc, storeId)
    const ok = all.filter((r) => r.ok).length
    if (ok) toast.success(`${ok} ${ok > 1 ? t('produits importés', 'products imported') : t('produit importé', 'product imported')}`)
  }

  const back = (
    <Link to={`${base}/products/import`} className="mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
      <ArrowLeft className="size-4" /> {t('Importer', 'Import')}
    </Link>
  )

  // ─── Résultat ───
  if (results) {
    const created = results.filter((r) => r.ok)
    const failed = results.filter((r) => !r.ok)
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader back={back} title={t('Import terminé', 'Import complete')} />
        <Card>
          <div className="space-y-4 p-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/40">
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{created.length}</p>
                <p className="text-sm text-muted">{created.length > 1 ? t('créés', 'created') : t('créé', 'created')}{activate ? (created.length > 1 ? t(' et activés', ' and turned on') : t(' et activé', ' and turned on')) : t(' (inactifs)', ' (inactive)')}</p>
              </div>
              <div className="rounded-xl bg-surface-2 p-4">
                <p className="text-2xl font-bold">{products.length - chosen.length}</p>
                <p className="text-sm text-muted">{products.length - chosen.length > 1 ? t('ignorés', 'skipped') : t('ignoré', 'skipped')}</p>
              </div>
              <div className={cx('rounded-xl p-4', failed.length ? 'bg-red-50 dark:bg-red-950/40' : 'bg-surface-2')}>
                <p className={cx('text-2xl font-bold', failed.length > 0 && 'text-red-700 dark:text-red-400')}>{failed.length}</p>
                <p className="text-sm text-muted">{t('en erreur', 'with errors')}</p>
              </div>
            </div>
            {created.length > 0 && (
              <ul className="divide-y divide-line rounded-xl border border-line">
                {created.map((r) => (
                  <li key={r.index} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                    <Link to={`${base}/products/${r.id}`} className="min-w-0 flex-1 truncate font-medium hover:underline">
                      {r.name}
                    </Link>
                    {r.warnings.length > 0 && <span className="text-xs text-amber-700 dark:text-amber-400">{r.warnings.join(' · ')}</span>}
                  </li>
                ))}
              </ul>
            )}
            {failed.length > 0 && (
              <ul className="divide-y divide-line rounded-xl border border-red-200 dark:border-red-900">
                {failed.map((r) => (
                  <li key={r.index} className="flex items-start gap-3 px-4 py-2.5 text-sm">
                    <XCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                    <span className="min-w-0 flex-1">
                      <span className="font-medium">{r.name || t('Sans nom', 'Untitled')}</span>
                      <span className="block text-xs text-red-700 dark:text-red-400">{r.error}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-2">
              <ButtonLink to={`${base}/products`} variant="primary">
                {t('Voir mes produits', 'View my products')}
              </ButtonLink>
              <Button
                onClick={() => {
                  setResults(null)
                  setPreview(null)
                  setText(null)
                  setFileName(null)
                }}
              >
                {t('Importer un autre fichier', 'Import another file')}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  const columnField = (col: number) => Object.entries(mapping).find(([, c]) => c === col)?.[0] ?? ''
  const setColumnField = (col: number, field: string) => {
    const next: Mapping = {}
    for (const [f, c] of Object.entries(mapping)) if (c !== col && f !== field && c !== undefined) next[f] = c
    if (field) next[field] = col
    setMapping(next)
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader back={back} title={t('Importer depuis un fichier CSV', 'Import from a CSV file')} description={t('Modèle Zuri, export Shopify ou votre propre tableau. Les produits sont créés inactifs par défaut.', 'Zuri template, Shopify export or your own spreadsheet. Products are created inactive by default.')} />

      <div className="space-y-4">
        <Card>
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                void pick(e.dataTransfer.files[0])
              }}
              disabled={loading || !!progress}
              className="flex flex-1 items-center gap-4 rounded-xl border border-dashed border-line-strong bg-surface-2/50 p-5 text-left transition hover:border-accent"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
                {loading ? <RefreshCw className="size-5 animate-spin" /> : <FileSpreadsheet className="size-5" />}
              </span>
              <span>
                <span className="block text-sm font-semibold">{fileName ?? t('Choisir ou déposer un fichier CSV', 'Choose or drop a CSV file')}</span>
                <span className="block text-xs text-muted">{loading ? t('Analyse du fichier…', 'Reading the file…') : t('CSV séparé par « , » ou « ; », 5 Mo et 500 produits maximum', 'CSV separated by "," or ";", 5 MB and 500 products max')}</span>
              </span>
            </button>
            <Button variant="ghost" onClick={downloadTemplate}>
              <Download className="size-4" /> {t('Télécharger le modèle', 'Download the template')}
            </Button>
            <input ref={input} type="file" accept=".csv,text/csv,text/plain" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
          </div>
          {error && (
            <p role="alert" className="mx-5 mb-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}
        </Card>

        {preview && (
          <Card
            title={t('Correspondance des colonnes', 'Column matching')}
            description={preview.needsMapping ? t('Indiquez au moins la colonne du nom et celle du prix.', 'Pick at least the name column and the price column.') : `${FORMAT_LABEL[preview.format]} ${t('détecté. Ajustez si une colonne a été mal reconnue.', 'detected. Adjust if a column was not recognized correctly.')}`}
            actions={
              <Button size="sm" onClick={() => text && runPreview(text, mapping)} loading={loading} disabled={mapping.name === undefined || mapping.price === undefined}>
                <RefreshCw className="size-3.5" /> {t('Appliquer', 'Apply')}
              </Button>
            }
          >
            <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
              {preview.headers.map((h, col) => (
                <Select
                  key={`${h}-${col}`}
                  label={h || `${t('Colonne', 'Column')} ${col + 1}`}
                  value={columnField(col)}
                  onChange={(e) => setColumnField(col, e.target.value)}
                  options={[{ value: '', label: t('Ignorer', 'Skip') }, ...Object.entries(preview.fields).map(([value, label]) => ({ value, label }))]}
                />
              ))}
            </div>
          </Card>
        )}

        {products.length > 0 && (
          <Card
            title={`${products.length} ${products.length > 1 ? t('produits détectés', 'products found') : t('produit détecté', 'product found')}`}
            description={`${importable.length} ${importable.length > 1 ? t('prêts', 'ready') : t('prêt', 'ready')}, ${products.length - importable.length} ${t('en erreur', 'with errors')}`}
            actions={
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={chosen.length === importable.length && importable.length > 0}
                  onChange={(v) => setSelected(new Set(v ? importable.map((p) => p.index) : []))}
                  label={t('Tout sélectionner', 'Select all')}
                />
                {t('Tout', 'All')}
              </label>
            }
          >
            <ul className="divide-y divide-line">
              {products.map((p) => {
                const status = p.errors.length ? 'error' : p.warnings.length ? 'warn' : 'ok'
                const expanded = open === p.index
                return (
                  <li key={p.index} className={cx('px-4 py-3 sm:px-5', status === 'error' && 'bg-red-50/40 dark:bg-red-950/20')}>
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selected.has(p.index) && status !== 'error'}
                        onChange={(v) =>
                          setSelected((s) => {
                            const n = new Set(s)
                            if (v) n.add(p.index)
                            else n.delete(p.index)
                            return n
                          })
                        }
                        label={`${t('Importer', 'Import')} ${p.name || t('ce produit', 'this product')}`}
                      />
                      <Thumb src={p.images[0]} />
                      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setOpen(expanded ? null : p.index)} aria-expanded={expanded}>
                        <span className="block truncate text-sm font-semibold">{p.name || <span className="text-muted">{t('Sans nom', 'Untitled')}</span>}</span>
                        <span className="block text-xs text-muted">
                          {p.type === 'digital' ? t('Digital', 'Digital') : t('Physique', 'Physical')} · {p.variants.length ? `${p.variants.length} ${p.variants.length > 1 ? t('variantes', 'variants') : t('variante', 'variant')}` : t('sans variante', 'no variants')} · {p.images.length} {p.images.length > 1 ? t('images', 'images') : t('image', 'image')} · {p.lines.length > 1 ? t('lignes', 'rows') : t('ligne', 'row')} {p.lines.join(', ')}
                        </span>
                      </button>
                      <span className="tabular hidden text-sm font-semibold sm:block">
                        {p.price != null ? money(p.price, currency) : '-'}
                        {p.compareAtPrice != null && <s className="ml-1.5 text-xs font-normal text-muted">{money(p.compareAtPrice, currency)}</s>}
                      </span>
                      {status === 'error' ? (
                        <Badge tone="red">{t('Erreur', 'Error')}</Badge>
                      ) : status === 'warn' ? (
                        <Badge tone="amber">{t('À vérifier', 'Check')}</Badge>
                      ) : (
                        <Badge tone="green">{t('Prêt', 'Ready')}</Badge>
                      )}
                    </div>
                    {(expanded || status === 'error') && (p.errors.length > 0 || p.warnings.length > 0 || p.variants.length > 0) && (
                      <div className="mt-2 ml-[4.75rem] space-y-1 text-xs">
                        {p.errors.map((e) => (
                          <p key={e} className="flex items-center gap-1.5 text-red-700 dark:text-red-400">
                            <XCircle className="size-3.5" /> {e}
                          </p>
                        ))}
                        {p.warnings.map((w) => (
                          <p key={w} className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                            <AlertTriangle className="size-3.5" /> {w}
                          </p>
                        ))}
                        {expanded && p.variants.length > 0 && (
                          <p className="text-muted">
                            {p.variantLabel} : {p.variants.map((v) => (v.price != null ? `${v.name} (${money(v.price, currency)})` : v.name)).join(', ')}
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </Card>
        )}

        {products.length > 0 && (
          <Card>
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex-1">
                <Switch checked={activate} onChange={setActivate} label={t('Activer directement', 'Turn on right away')} description={t('Sinon, les produits sont créés inactifs : vous les vérifiez avant de les mettre en vente.', 'Otherwise, products are created inactive: you check them before putting them on sale.')} />
              </div>
              <Button variant="primary" size="lg" onClick={runImport} disabled={!chosen.length || !!progress} loading={!!progress}>
                <Upload className="size-4" /> {t('Importer', 'Import')} {chosen.length} {chosen.length > 1 ? t('produits', 'products') : t('produit', 'product')}
              </Button>
            </div>
            {progress && (
              <div className="px-5 pb-5" role="status" aria-live="polite">
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium">{t('Import en cours, images comprises…', 'Importing, images included…')}</span>
                  <span className="tabular text-muted">
                    {progress.done} / {progress.total} {t('produits importés', 'products imported')}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${Math.max(4, (progress.done / progress.total) * 100)}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-muted">{t('Gardez cette page ouverte jusqu’à la fin.', 'Keep this page open until it finishes.')}</p>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  )
}
