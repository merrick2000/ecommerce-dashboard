import { ImagePlus, Link2, Loader2, Trash2, Upload, X } from 'lucide-react'
import { DragHandle, draggingClass, useSortable } from '@/components/Sortable'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useToast } from '@/components/Toast'
import { Button, cx, Field, Input } from '@/components/ui'
import { useStoreId } from '@/hooks/auth'
import { uploadImage } from '@/hooks/resources'
import { api, errorMessage } from '@/lib/api'
import { t } from '@/lib/i18n'

/**
 * Champ numérique : garde le texte saisi localement (« 15 000 », « 12, ») et
 * émet un nombre (ou null si vide). Évite les sauts de curseur des <input type=number>.
 */
export function NumberField({
  value,
  onChange,
  label,
  error,
  hint,
  suffix,
  placeholder,
  integer = true,
  optional,
  wrapClass,
  ariaLabel,
}: {
  value: number | null | undefined
  onChange: (v: number | null) => void
  label?: ReactNode
  error?: string
  hint?: ReactNode
  suffix?: ReactNode
  placeholder?: string
  integer?: boolean
  optional?: boolean
  wrapClass?: string
  ariaLabel?: string
}) {
  const fmt = (v: number | null | undefined) => (v == null ? '' : String(v))
  const [text, setText] = useState(fmt(value))
  const last = useRef(value)
  useEffect(() => {
    if (value !== last.current) {
      last.current = value
      setText(fmt(value))
    }
  }, [value])
  return (
    <Input
      label={label}
      error={error}
      hint={hint}
      suffix={suffix}
      optional={optional}
      wrapClass={wrapClass}
      aria-label={ariaLabel}
      inputMode={integer ? 'numeric' : 'decimal'}
      placeholder={placeholder}
      value={text}
      onChange={(e) => {
        const raw = e.target.value
        setText(raw)
        const cleaned = raw.replace(/[\s  ]/g, '').replace(',', '.')
        const n = cleaned === '' ? null : Number(cleaned)
        if (n === null || Number.isFinite(n)) {
          last.current = n
          onChange(n)
        }
      }}
    />
  )
}

/** Liste éditable générique (FAQ, témoignages, points forts…) avec réordonnancement. */
export function ListEditor<T>({
  items,
  onChange,
  render,
  create,
  addLabel,
  max,
  empty,
}: {
  items: T[]
  onChange: (items: T[]) => void
  render: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode
  create: () => T
  addLabel: string
  max?: number
  empty?: string
}) {
  const sort = useSortable(items, onChange)
  return (
    <div className="space-y-2.5">
      {items.length === 0 && empty && <p className="text-sm text-muted">{empty}</p>}
      <div ref={sort.listRef} className={cx('space-y-2.5', sort.dragging && 'select-none')}>
        {items.map((item, i) => (
          <div key={stableKey(item, i)} {...sort.itemProps(i)} className={cx('rounded-xl border border-line bg-surface-2/40 p-3', sort.dragIndex === i && draggingClass)}>
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[12px] font-medium text-subtle">
                <DragHandle {...sort.handleProps(i, `${t('l’élément', 'item')} ${i + 1}`)} className="-ml-1" />#{i + 1}
              </span>
              <Button size="sm" variant="ghost" onClick={() => onChange(items.filter((_, k) => k !== i))} aria-label={t('Supprimer', 'Delete')} className="text-red-600 dark:text-red-400">
                <Trash2 className="size-4" />
              </Button>
            </div>
            {render(item, (patch) => onChange(items.map((x, k) => (k === i ? keepKey(x, { ...x, ...patch }) : x))), i)}
          </div>
        ))}
      </div>
      {(max === undefined || items.length < max) && (
        <Button size="sm" onClick={() => onChange([...items, create()])}>
          + {addLabel}
        </Button>
      )}
    </div>
  )
}

/** Clé stable par objet (les champs gardent le focus quand la liste est réordonnée). */
const keys = new WeakMap<object, number>()
let nextKey = 1
function stableKey(item: unknown, i: number): string | number {
  if (item && typeof item === 'object') {
    let k = keys.get(item)
    if (!k) keys.set(item, (k = nextKey++))
    return `k${k}`
  }
  return i
}
/** Le nouvel objet (après modification) garde la clé de l'ancien. */
function keepKey<T>(prev: T, next: T): T {
  if (prev && typeof prev === 'object' && next && typeof next === 'object') {
    const k = keys.get(prev)
    if (k) keys.set(next, k)
  }
  return next
}

type Preset = 'cover' | 'thumbnail' | 'content' | 'gallery'

/** Envoi d'image vers /uploads/image, avec repli « coller une URL » (utile si S3 indisponible). */
export function ImageUpload({
  value,
  onChange,
  preset,
  label,
  hint,
  aspect = 'square',
  error,
  importUrl = false,
}: {
  value: string | null
  onChange: (v: string | null) => void
  preset: Preset
  label: string
  hint?: string
  aspect?: 'square' | 'video'
  error?: string
  /** Pasted link: downloaded and compressed by our image engine (WebP), not stored as an outside link. */
  importUrl?: boolean
}) {
  const storeId = useStoreId()
  const toast = useToast()
  const input = useRef<HTMLInputElement>(null)
  /**
   * idle : rien en cours. uploading : envoi (progress 0..1, puis 1 = optimisation serveur).
   * finalizing : envoyé, on attend que l'image définitive soit chargée avant de retirer l'indicateur.
   */
  const [phase, setPhase] = useState<'idle' | 'uploading' | 'finalizing'>('idle')
  const [progress, setProgress] = useState(0)
  const [localPreview, setLocalPreview] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [urlMode, setUrlMode] = useState(false)
  const [url, setUrl] = useState('')
  const [importing, setImporting] = useState(false)
  const busy = phase !== 'idle'

  useEffect(() => () => {
    if (localPreview) URL.revokeObjectURL(localPreview)
  }, [localPreview])

  // Empêche de quitter la page en plein envoi (l'image serait perdue).
  useEffect(() => {
    if (!busy) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [busy])

  const finish = () => {
    setPhase('idle')
    setProgress(0)
    setLocalPreview(null)
    if (input.current) input.current.value = ''
  }

  const pick = async (file: File | undefined) => {
    if (!file || busy) return
    if (!file.type.startsWith('image/')) return setUploadError(t('Choisissez un fichier image (JPG, PNG, WebP).', 'Choose an image file (JPG, PNG, WebP).'))
    if (file.size > 15 * 1024 * 1024) return setUploadError(t('Image trop lourde : 15 Mo maximum.', 'Image too large: 15 MB max.'))
    setUploadError(null)
    // Aperçu immédiat de la photo choisie, pendant tout l'envoi.
    setLocalPreview(URL.createObjectURL(file))
    setProgress(0)
    setPhase('uploading')
    let finalUrl: string
    try {
      const r = await uploadImage(storeId, file, preset, setProgress)
      finalUrl = r.url ?? r.key
    } catch (e) {
      setUploadError(errorMessage(e))
      return finish()
    }
    // On garde l'indicateur jusqu'à ce que l'image définitive (CDN) soit prête à s'afficher.
    setPhase('finalizing')
    await new Promise<void>((resolve) => {
      if (!/^https?:\/\//.test(finalUrl)) return resolve()
      const img = new Image()
      const done = () => resolve()
      img.onload = done
      img.onerror = done
      setTimeout(done, 15_000)
      img.src = finalUrl
    })
    onChange(finalUrl)
    toast.success(t('Image ajoutée', 'Image added'))
    finish()
  }

  const shown = localPreview ?? value
  return (
    <Field label={label} hint={hint} error={error ?? uploadError ?? undefined}>
      <div
        className={cx('relative overflow-hidden rounded-xl border border-dashed border-line-strong bg-surface-2', aspect === 'video' ? 'aspect-video' : 'aspect-square max-w-48')}
        aria-busy={busy}
      >
        {shown ? (
          <>
            <PreviewImage src={shown} dimmed={busy} />
            {busy && <UploadOverlay progress={phase === 'finalizing' ? null : progress} />}
            {!busy && (
              <button type="button" onClick={() => onChange(null)} className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80" aria-label={t('Retirer l’image', 'Remove image')}>
                <X className="size-4" />
              </button>
            )}
          </>
        ) : (
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="flex size-full flex-col items-center justify-center gap-1.5 text-sm text-muted hover:text-fg">
            <ImagePlus className="size-6" />
            {t('Choisir une image', 'Choose an image')}
            <span className="text-xs">{t('JPG, PNG ou WebP · 15 Mo max', 'JPG, PNG or WebP · 15 MB max')}</span>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
      <div className="flex flex-wrap gap-2">
        {value && !busy && (
          <Button size="sm" onClick={() => input.current?.click()} disabled={busy}>
            <Upload className="size-3.5" /> {t('Remplacer', 'Replace')}
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => setUrlMode(!urlMode)} disabled={busy}>
          <Link2 className="size-3.5" /> {t('Coller une URL', 'Paste a URL')}
        </Button>
      </div>
      {urlMode && (
        <div className="flex gap-2">
          <Input aria-label={t('URL de l’image', 'Image URL')} placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} />
          <Button
            loading={importing}
            onClick={async () => {
              const link = url.trim()
              if (!/^https?:\/\//.test(link)) return toast.error(t('URL http(s) attendue', 'An http(s) URL is required'))
              if (importUrl) {
                setImporting(true)
                try {
                  const r = await api.post<{ key: string; url: string | null }>(`/stores/${storeId}/uploads/image-url`, { url: link, preset })
                  onChange(r.url ?? r.key)
                } catch (e) {
                  setImporting(false)
                  return toast.error(errorMessage(e))
                }
                setImporting(false)
              } else onChange(link)
              setUrl('')
              setUrlMode(false)
            }}
          >
            OK
          </Button>
        </div>
      )}
    </Field>
  )
}

/** Image avec état de chargement et message clair si elle ne peut pas s'afficher. */
export function PreviewImage({ src, dimmed }: { src: string; dimmed?: boolean }) {
  // État lié à l'URL : une nouvelle URL repart en « chargement » dès le rendu, sans effet décalé.
  // (Avant, un effet remettait « chargement » APRÈS l'événement load d'une image déjà en cache,
  // juste préchargée par l'envoi : l'indicateur tournait alors indéfiniment.)
  const [status, setStatus] = useState<{ src: string; state: 'ok' | 'error' } | null>(null)
  const state = status?.src === src ? status.state : 'loading'
  const check = (img: HTMLImageElement | null) => {
    // Image déjà en cache : complete est vrai avant même que React n'écoute load.
    if (img?.complete && state === 'loading') setStatus({ src, state: img.naturalWidth > 0 ? 'ok' : 'error' })
  }
  return (
    <>
      {state === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface-2" aria-hidden>
          <Loader2 className="size-6 animate-spin text-muted" />
        </div>
      )}
      {state === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-3 text-center text-xs text-muted">
          <ImagePlus className="size-5" />
          {t('Image indisponible pour le moment', 'Image unavailable right now')}
        </div>
      )}
      <img
        key={src}
        ref={check}
        src={src}
        alt=""
        onLoad={() => setStatus({ src, state: 'ok' })}
        onError={() => setStatus({ src, state: 'error' })}
        className={cx('size-full object-contain transition-opacity', state === 'ok' ? 'opacity-100' : 'opacity-0', dimmed && 'opacity-60')}
      />
    </>
  )
}

/**
 * Indicateur posé sur l'aperçu pendant l'envoi : bien visible, au centre, et bloque les clics
 * (on ne relance pas l'envoi deux fois). progress null = étape finale (optimisation, affichage).
 */
export function UploadOverlay({ progress }: { progress: number | null }) {
  const pct = Math.round((progress ?? 0) * 100)
  const finishing = progress === null || progress >= 1
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 px-4 text-white backdrop-blur-[1px]" role="status" aria-live="polite">
      <Loader2 className="size-8 animate-spin" />
      <p className="text-sm font-semibold">{finishing ? t('Finalisation de l’image…', 'Finishing the image…') : `${t('Envoi de l’image…', 'Uploading image…')} ${pct} %`}</p>
      <div className="h-1.5 w-full max-w-56 overflow-hidden rounded-full bg-white/25">
        <div className={cx('h-full rounded-full bg-accent transition-[width] duration-200', finishing && 'animate-pulse')} style={{ width: `${finishing ? 100 : pct}%` }} />
      </div>
      <p className="text-xs text-white/80">{t('Ne fermez pas la page', 'Do not close the page')}</p>
    </div>
  )
}
