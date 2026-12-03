/**
 * Popup de ventes récentes : apparence (style, position, aperçu en direct), texte du message,
 * messages ajoutés rapidement (lignes compactes, clavier, liste collée, génération par l'IA).
 */
import type { CheckoutSettings } from '@zuri/shared'
import { useQuery } from '@tanstack/react-query'
import { ClipboardList, Plus, Sparkles, Trash2, Type, X } from 'lucide-react'
import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Button, cx, Field, Input, Segmented, Select, Switch, Textarea } from '@/components/ui'
import { useCurrentStore, useMe } from '@/hooks/auth'
import { useProducts, useZones } from '@/hooks/resources'
import { api } from '@/lib/api'
import type { Errors } from '@/lib/form'
import { NumberField } from '../products/editor/fields'
import { t } from '@/lib/i18n'

type Popup = CheckoutSettings['salesPopup']
type Entry = NonNullable<Popup['entries']>[number]
const MAX = 30

const STYLES: { id: Popup['style']; readonly label: string; readonly hint: string }[] = [
  { id: 'card', get label() { return t('Carte', 'Card') }, get hint() { return t('Avec la photo du produit', 'With the product photo') } },
  { id: 'minimal', get label() { return t('Discret', 'Subtle') }, get hint() { return t('Petit et léger', 'Small and light') } },
  { id: 'pill', get label() { return t('Pastille', 'Pill') }, get hint() { return t('Une ligne arrondie', 'One rounded line') } },
  { id: 'notif', get label() { return t('Notification', 'Notification') }, get hint() { return t('En haut, comme sur un téléphone', 'At the top, like on a phone') } },
  { id: 'dark', get label() { return t('Sombre', 'Dark') }, get hint() { return t('Fond foncé, bien visible', 'Dark background, easy to see') } },
]

const short = (s: string, n = 46) => (s.length > n ? `${s.slice(0, n - 2).trimEnd()}…` : s)

/** Aperçu de la popup avec le style choisi et le premier message. */
function Preview({ popup, entry, image }: { popup: Popup; entry?: Entry; image?: string | null }) {
  const name = entry?.firstName || 'Awa'
  const city = entry?.city || 'Cotonou'
  const product = short(entry?.product || t('Votre produit', 'Your product'))
  const tpl = entry?.text || popup.template
  const msg = tpl ? tpl.replace(/\{prenom\}/gi, name).replace(/\{ville\}/gi, city).replace(/\{produit\}/gi, product) : null
  const style = popup.style ?? 'card'
  const store = useCurrentStore().store?.name ?? t('Ma boutique', 'My store')
  const when = entry ? popup.recentLabel || t('il y a 12 min', '12 min ago') : t('il y a 5 min', '5 min ago')
  if (style === 'notif')
    return (
      <div className="flex min-h-[110px] items-start justify-center rounded-xl bg-gradient-to-b from-gray-300 to-gray-100 p-2.5 dark:from-gray-700 dark:to-gray-900">
        <div className="relative flex w-full max-w-[360px] items-start gap-2.5 rounded-[20px] border border-white/50 bg-white/75 px-3 pt-2.5 pb-3 text-[13px] shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-gray-800/75">
          {image ? <img src={image} alt="" className="size-10 shrink-0 rounded-[10px] object-cover" /> : <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-accent font-extrabold text-white">{store.charAt(0).toUpperCase()}</span>}
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2 text-[11.5px] text-muted">
              <span className="truncate font-semibold">{store}</span>
              <span className="shrink-0">{when}</span>
            </div>
            <p className="font-bold">{t('Nouvelle commande', 'New order')}</p>
            <p className="line-clamp-2 leading-snug">{msg ?? <><strong>{name}</strong> {t('de', 'from')} {city} {t('vient de commander', 'just ordered')} {t(`« ${product} »`, `"${product}"`)}</>}</p>
          </div>
          <span className="absolute bottom-1 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-black/15 dark:bg-white/20" />
        </div>
      </div>
    )
  return (
    <div className={cx('flex min-h-[92px] items-end rounded-xl bg-surface-2 p-3', (popup.position ?? 'left') === 'right' ? 'justify-end' : 'justify-start')}>
      <div
        className={cx(
          'flex max-w-[300px] items-center gap-2.5 border shadow-md',
          style === 'card' && 'rounded-2xl border-line bg-surface px-3 py-2.5 text-sm',
          style === 'minimal' && 'rounded-lg border-line bg-surface px-3 py-2 text-[12.5px]',
          style === 'pill' && 'rounded-full border-accent/50 bg-surface px-4 py-2 text-[13px]',
          style === 'dark' && 'rounded-2xl border-gray-900 bg-gray-900 px-3 py-2.5 text-sm text-gray-50',
        )}
      >
        {style === 'card' && (image ? <img src={image} alt="" className="size-11 shrink-0 rounded-lg object-cover" /> : <span className="size-11 shrink-0 rounded-lg bg-surface-2" />)}
        <div className="min-w-0">
          <p className={cx('leading-snug', style === 'pill' ? 'line-clamp-1' : 'line-clamp-2')}>{msg ?? <><strong>{name}</strong> {t('de', 'from')} {city} {t('vient de commander', 'just ordered')} {t(`« ${product} »`, `"${product}"`)}</>}</p>
          {style !== 'pill' && <p className={cx('text-[11.5px]', style === 'dark' ? 'text-gray-300' : 'text-muted')}>{when}</p>}
        </div>
      </div>
    </div>
  )
}

export function SalesPopupEditor({ value, onChange, errors }: { value: Popup; onChange: (p: Popup) => void; errors: Errors }) {
  const { data: products } = useProducts()
  const zones = useZones().list.data
  const { data: me } = useMe()
  const entries = value.entries ?? []
  const set = (patch: Partial<Popup>) => onChange({ ...value, ...patch })
  const setEntries = (next: Entry[]) => set({ entries: next.slice(0, MAX) })
  const cities = [...new Set((zones ?? []).flatMap((z) => z.cities ?? []))].filter(Boolean)
  const firstProduct = products?.[0]
  const [paste, setPaste] = useState(false)
  const [ai, setAi] = useState(false)
  const focusRow = (i: number) => requestAnimationFrame(() => document.querySelector<HTMLInputElement>(`[data-popup-first="${i}"]`)?.focus())

  const add = (focus = true) => {
    if (entries.length >= MAX) return
    const prev = entries.at(-1)
    // Nouveau message : même produit et même ville que le précédent, on ne change que le prénom.
    const p = (prev && products?.find((x) => x.id === prev.productId || x.name === prev.product)) ?? firstProduct
    setEntries([...entries, { firstName: '', city: prev?.city, product: p?.name ?? prev?.product ?? '', productId: p?.id }])
    if (focus) focusRow(entries.length)
  }
  const update = (i: number, patch: Partial<Entry>) => setEntries(entries.map((e, k) => (k === i ? { ...e, ...patch } : e)))
  const productImage = (id?: string) => products?.find((p) => p.id === id)?.thumbnail ?? null

  return (
    <div className="space-y-5">
      <Switch checked={value.enabled} onChange={(enabled) => set({ enabled })} label={t('Afficher la popup sur les pages de vente', 'Show the popup on sales pages')} description={t('Vos vraies commandes récentes, puis les messages ci-dessous. Chaque produit peut aussi l’activer ou la masquer (onglet Page de vente).', 'Your real recent orders, then the messages below. Each product can also turn it on or hide it (Sales page tab).')} />

      <Field label={t('Apparence', 'Appearance')}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" role="radiogroup" aria-label={t('Style de la popup', 'Popup style')}>
          {STYLES.map((st) => (
            <button
              key={st.id}
              type="button"
              role="radio"
              aria-checked={value.style === st.id}
              onClick={() => set({ style: st.id })}
              className={cx('rounded-lg border p-2.5 text-left text-sm', value.style === st.id ? 'border-accent bg-accent/5 ring-1 ring-accent' : 'border-line hover:bg-surface-2')}
            >
              <span className="block font-semibold">{st.label}</span>
              <span className="block text-[12px] text-muted">{st.hint}</span>
            </button>
          ))}
        </div>
      </Field>
      <div className="flex flex-wrap items-end gap-4">
        {value.style !== 'notif' && <Segmented showLabel label={t('Position', 'Position')} value={value.position ?? 'left'} onChange={(position) => set({ position })} options={[{ value: 'left', label: t('En bas à gauche', 'Bottom left') }, { value: 'right', label: t('En bas à droite', 'Bottom right') }]} />}
        <NumberField label={t('Une popup toutes les', 'One popup every')} value={value.intervalSeconds} onChange={(v) => set({ intervalSeconds: v ?? 20 })} suffix="s" wrapClass="w-44" error={errors['salesPopup.intervalSeconds']} />
      </div>
      <Preview popup={value} entry={entries[0]} image={productImage(entries[0]?.productId) ?? firstProduct?.thumbnail} />

      <Input
        label={t('Texte du message', 'Message text')}
        optional
        value={value.template ?? ''}
        onChange={(e) => set({ template: e.target.value || undefined })}
        maxLength={160}
        placeholder={t('{prenom} de {ville} vient de commander « {produit} »', '{prenom} from {ville} just ordered "{produit}"')}
        hint={t('Repères : {prenom}, {ville}, {produit}. Les noms de produits trop longs sont raccourcis automatiquement.', 'Placeholders: {prenom} (first name), {ville} (city), {produit} (product). Product names that are too long are shortened automatically.')}
      />

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">
            {t('Messages', 'Messages')} <span className="text-muted">({entries.length}/{MAX})</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {me?.features.urlImport && (
              <Button size="sm" onClick={() => setAi(true)} disabled={entries.length >= MAX}>
                <Sparkles className="size-4" /> {t('Générer avec l’IA', 'Generate with AI')}
              </Button>
            )}
            <Button size="sm" variant="secondary" onClick={() => setPaste(true)} disabled={entries.length >= MAX}>
              <ClipboardList className="size-4" /> {t('Coller une liste', 'Paste a list')}
            </Button>
            {entries.length > 0 && (
              <Button size="sm" variant="ghost" onClick={() => window.confirm(t('Retirer tous les messages ?', 'Remove all messages?')) && setEntries([])}>
                {t('Tout retirer', 'Remove all')}
              </Button>
            )}
          </div>
        </div>
        <datalist id="popup-cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
        {entries.length > 0 && (
          <ul className="divide-y divide-line rounded-lg border border-line">
            {entries.map((e, i) => (
              <EntryRow
                key={i}
                entry={e}
                index={i}
                products={products ?? []}
                errors={errors}
                onChange={(patch) => update(i, patch)}
                onRemove={() => setEntries(entries.filter((_, k) => k !== i))}
                onEnterLast={() => (i === entries.length - 1 ? add() : focusRow(i + 1))}
              />
            ))}
          </ul>
        )}
        <button type="button" onClick={() => add()} disabled={entries.length >= MAX} className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-accent hover:bg-accent/10 disabled:opacity-40">
          <Plus className="size-4" /> {t('Ajouter un message', 'Add a message')}
        </button>
        <p className="mt-1 text-[12px] text-muted">{t('Astuce : Entrée passe au message suivant et en crée un nouveau à la fin.', 'Tip: Enter moves to the next message and creates a new one at the end.')}</p>
      </div>

      {entries.length > 0 && (
        <Input
          label={t('Moment affiché sous vos messages', 'Time shown under your messages')}
          optional
          value={value.recentLabel ?? ''}
          onChange={(e) => set({ recentLabel: e.target.value || undefined })}
          maxLength={40}
          placeholder={t('Varié automatiquement', 'Varied automatically')}
          wrapClass="sm:max-w-md"
          hint={t('Vide (recommandé) : un moment différent pour chaque message, comme « il y a 4 min », « il y a 23 min » ou « il y a 2 h ». Rempli : ce texte sous tous vos messages.', 'Empty (recommended): a different time for each message, like "4 min ago", "23 min ago" or "2 h ago". Filled in: this text under all your messages.')}
        />
      )}
      <RecentSalesCount />

      {paste && (
        <PasteDialog
          products={products ?? []}
          room={MAX - entries.length}
          onClose={() => setPaste(false)}
          onAdd={(list) => {
            setEntries([...entries, ...list])
            setPaste(false)
          }}
        />
      )}
      {ai && (
        <AiDialog
          products={products ?? []}
          room={MAX - entries.length}
          onClose={() => setAi(false)}
          onAdd={(list, replace) => {
            setEntries(replace ? list : [...entries, ...list])
            setAi(false)
          }}
        />
      )}
    </div>
  )
}

type ProductLite = { id: string; name: string; thumbnail: string | null }

/** Une ligne compacte : prénom, ville, produit ; texte libre sur demande. */
function EntryRow({ entry, index, products, errors, onChange, onRemove, onEnterLast }: { entry: Entry; index: number; products: ProductLite[]; errors: Errors; onChange: (p: Partial<Entry>) => void; onRemove: () => void; onEnterLast: () => void }) {
  const [showText, setShowText] = useState(Boolean(entry.text))
  const enter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onEnterLast()
    }
  }
  const options = products.map((p) => ({ value: p.id, label: short(p.name, 40) }))
  // Anciens messages sans identifiant : produit retrouvé par son nom.
  const current = products.find((p) => p.id === entry.productId) ?? products.find((p) => p.name === entry.product)
  const known = Boolean(current)
  return (
    <li className="space-y-2 p-2">
      <div className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[1fr_1fr_1.4fr_auto]">
        <Input data-popup-first={index} aria-label={`${t('Prénom du message', 'First name for message')} ${index + 1}`} placeholder={t('Prénom', 'First name')} value={entry.firstName} onChange={(e) => onChange({ firstName: e.target.value })} onKeyDown={enter} error={errors[`salesPopup.entries.${index}.firstName`]} />
        <Input aria-label={t('Ville', 'City')} placeholder={t('Ville', 'City')} list="popup-cities" value={entry.city ?? ''} onChange={(e) => onChange({ city: e.target.value || undefined })} onKeyDown={enter} />
        <div className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto" title={entry.product}>
          <Select
            aria-label={t('Produit', 'Product')}
            value={current?.id ?? ''}
            onChange={(e) => {
              const p = products.find((x) => x.id === e.target.value)
              if (p) onChange({ productId: p.id, product: p.name })
            }}
            options={[...(known ? [] : [{ value: '', label: entry.product ? short(entry.product, 40) : t('Choisir un produit', 'Choose a product') }]), ...options]}
          />
        </div>
        <div className="flex items-start gap-0.5">
          <button type="button" onClick={() => setShowText((v) => !v)} className={cx('rounded-md p-2 hover:bg-surface-2', showText || entry.text ? 'text-accent' : 'text-muted')} aria-label={t('Texte libre', 'Custom text')} title={t('Texte libre pour ce message', 'Custom text for this message')}>
            <Type className="size-4" />
          </button>
          <button type="button" onClick={onRemove} className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-red-600" aria-label={t('Retirer ce message', 'Remove this message')} title={t('Retirer', 'Remove')}>
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
      {showText && <Input aria-label={t('Texte libre', 'Custom text')} placeholder={t('Texte libre, ex. {prenom} a pris 2 boîtes', 'Custom text, e.g. {prenom} took 2 boxes')} value={entry.text ?? ''} onChange={(e) => onChange({ text: e.target.value || undefined })} maxLength={160} />}
    </li>
  )
}

/** Plusieurs messages d'un coup : une ligne par message, « Prénom, Ville ». */
function PasteDialog({ products, room, onClose, onAdd }: { products: ProductLite[]; room: number; onClose: () => void; onAdd: (e: Entry[]) => void }) {
  const [text, setText] = useState('')
  const [productId, setProductId] = useState(products[0]?.id ?? '')
  const lines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, room)
  const product = products.find((p) => p.id === productId)
  const parsed: Entry[] = lines.map((l, i) => {
    const [firstName = '', city] = l.split(/\s*[,;|]\s*|\s+-\s+/)
    // « Tous les produits » : chaque message prend le produit suivant, à tour de rôle.
    const p = product ?? products[i % Math.max(products.length, 1)]
    return { firstName: firstName.slice(0, 40), city: city?.slice(0, 60) || undefined, product: p?.name ?? '', productId: p?.id }
  })
  return (
    <Dialog
      open
      onClose={onClose}
      title={t('Coller une liste', 'Paste a list')}
      size="sm"
      footer={
        <>
          <Button onClick={onClose}>{t('Annuler', 'Cancel')}</Button>
          <Button variant="primary" disabled={!parsed.length} onClick={() => onAdd(parsed.filter((e) => e.firstName && e.product))}>
            {t('Ajouter', 'Add')} {parsed.length || ''} {parsed.length > 1 ? t('messages', 'messages') : t('message', 'message')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Textarea label={t('Une ligne par message : Prénom, Ville', 'One line per message: First name, City')} rows={7} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Awa, Cotonou\nKoffi, Abomey-Calavi\nFatou, Porto-Novo'} />
        <Select label={t('Produit', 'Product')} value={productId} onChange={(e) => setProductId(e.target.value)} options={[...products.map((p) => ({ value: p.id, label: short(p.name, 48) })), { value: '', label: t('Tous les produits, à tour de rôle', 'All products, in turn') }]} />
        <p className="text-[12px] text-muted">{room < 30 ? t(`Encore ${room} message${room > 1 ? 's' : ''} possible${room > 1 ? 's' : ''}.`, `${room} more message${room > 1 ? 's' : ''} allowed.`) : t('Jusqu’à 30 messages.', 'Up to 30 messages.')}</p>
      </div>
    </Dialog>
  )
}

/** Messages générés par l'IA d'après vos consignes, à relire avant de les ajouter. */
function AiDialog({ products, room, onClose, onAdd }: { products: ProductLite[]; room: number; onClose: () => void; onAdd: (e: Entry[], replace: boolean) => void }) {
  const storeId = useCurrentStore().store?.id
  const toast = useToast()
  const [count, setCount] = useState(String(Math.min(10, Math.max(room, 1))))
  const [selected, setSelected] = useState<string[]>([])
  const [instructions, setInstructions] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Entry[] | null>(null)
  const generate = async () => {
    setBusy(true)
    try {
      setResult(await api.post<Entry[]>(`/stores/${storeId}/sales-popup/generate`, { count: Number(count), instructions: instructions.trim() || undefined, productIds: selected.length ? selected : undefined }))
    } catch (e) {
      toast.error(e)
    } finally {
      setBusy(false)
    }
  }
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  return (
    <Dialog
      open
      onClose={onClose}
      title={t('Générer des messages avec l’IA', 'Generate messages with AI')}
      size="md"
      footer={
        result ? (
          <>
            <Button onClick={() => setResult(null)}>{t('Recommencer', 'Start over')}</Button>
            <Button onClick={() => onAdd(result, true)}>{t('Remplacer les messages', 'Replace messages')}</Button>
            <Button variant="primary" onClick={() => onAdd(result.slice(0, room), false)} disabled={room <= 0}>
              {t('Ajouter', 'Add')} {Math.min(result.length, room)} {result.length > 1 ? t('messages', 'messages') : t('message', 'message')}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={onClose}>{t('Annuler', 'Cancel')}</Button>
            <Button variant="primary" loading={busy} onClick={() => void generate()}>
              <Sparkles className="size-4" /> {t('Générer', 'Generate')}
            </Button>
          </>
        )
      }
    >
      {result ? (
        <ul className="max-h-[50vh] divide-y divide-line overflow-auto rounded-lg border border-line text-sm">
          {result.map((e, i) => (
            <li key={i} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="min-w-0">
                <strong>{e.firstName}</strong>
                {e.city ? ` · ${e.city}` : ''}
                <span className="block truncate text-[12px] text-muted" title={e.product}>
                  {e.text || e.product}
                </span>
              </span>
              <button type="button" onClick={() => setResult(result.filter((_, k) => k !== i))} className="rounded-md p-1 text-muted hover:bg-surface-2" aria-label={t('Retirer', 'Remove')}>
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-4">
          <Select label={t('Nombre de messages', 'Number of messages')} value={count} onChange={(e) => setCount(e.target.value)} options={['5', '10', '15', '20', '30'].map((n) => ({ value: n, label: n }))} />
          <Field label={t('Produits', 'Products')} hint={t('Aucun choisi : tous les produits de la boutique.', 'None selected: all products in the store.')}>
            <div className="flex flex-wrap gap-1.5">
              {products.map((p) => (
                <button key={p.id} type="button" onClick={() => toggle(p.id)} title={p.name} className={cx('max-w-full truncate rounded-full border px-3 py-1.5 text-[13px]', selected.includes(p.id) ? 'border-accent bg-accent/10 font-medium' : 'border-line text-muted hover:text-fg')}>
                  {short(p.name, 34)}
                </button>
              ))}
            </div>
          </Field>
          <Textarea label={t('Consignes', 'Instructions')} optional rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={600} placeholder={t('Ex. prénoms du Bénin, surtout des femmes, villes : Cotonou, Calavi, Porto-Novo. Quelques messages du style « a pris 2 formations ».', 'E.g. first names from Benin, mostly women, cities: Cotonou, Calavi, Porto-Novo. A few messages like "took 2 courses".')} />
        </div>
      )}
    </Dialog>
  )
}

/** Combien de messages la popup peut montrer maintenant (mêmes règles que la page de vente). */
function RecentSalesCount() {
  const slug = useCurrentStore().store?.slug
  const { data } = useQuery({ queryKey: ['recent-sales', slug], queryFn: () => api.get<unknown[]>(`/v1/stores/${slug}/recent-sales`), enabled: !!slug, staleTime: 60_000 })
  if (!data) return null
  return data.length ? (
    <p className="text-[13px] text-muted">
      <strong className="text-fg">{data.length}</strong> {data.length > 1 ? t('messages affichables', 'messages can be shown') : t('message affichable', 'message can be shown')} {t('en ligne (commandes récentes et messages enregistrés).', 'online (recent orders and saved messages).')}
    </p>
  ) : (
    <p className="rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t('Rien d’affiché pour l’instant : ajoutez des messages et enregistrez, ou la popup montrera vos commandes confirmées, payées ou livrées des 14 derniers jours.', 'Nothing shown yet: add messages and save, or the popup will show your confirmed, paid or delivered orders from the last 14 days.')}</p>
  )
}
