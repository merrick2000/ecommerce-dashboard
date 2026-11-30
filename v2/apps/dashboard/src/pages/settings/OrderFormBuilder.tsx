import {
  CUSTOM_FIELD_TYPES,
  DEFAULT_ORDER_FORM,
  FORM_VARIABLES,
  interpolate,
  resolveFormFields,
  type CustomFieldType,
  type OrderForm,
  type OrderFormField,
  type OrderFormTexts,
} from '@zuri/shared'
import { ChevronDown, Eye, EyeOff, GripVertical, Lock, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { Badge, Button, Card, cx, Input, Segmented, Select, Switch, TagInput, Textarea } from '@/components/ui'
import { useCurrentStore } from '@/hooks/auth'
import { useProducts } from '@/hooks/resources'
import { LiveFormPreview } from './LiveFormPreview'
import { intlLocale, lmap, t } from '@/lib/i18n'

/** Infobulles des variables du formulaire, dans la langue de l'interface. */
const VAR_LABEL = lmap({
  produit: ['Nom du produit', 'Product name'],
  prix: ['Prix unitaire', 'Unit price'],
  quantite: ['Quantité', 'Quantity'],
  offre: ['Offre choisie', 'Chosen offer'],
  sous_total: ['Sous-total', 'Subtotal'],
  livraison: ['Frais de livraison', 'Delivery fee'],
  total: ['Total à payer', 'Total to pay'],
  devise: ['Devise', 'Currency'],
  ville: ['Ville choisie', 'Chosen city'],
  prenom: ['Prénom du client', 'Customer first name'],
  boutique: ['Nom de la boutique', 'Store name'],
  commande: ['N° de commande (message de succès)', 'Order number (success message)'],
}) as Record<string, string | undefined>

export const BUILTIN_LABEL: Record<string, string> = lmap({
  variant: ['Choix (variante)', 'Choice (variant)'],
  quantity: ['Quantité / offres', 'Quantity / offers'],
  name: ['Nom complet', 'Full name'],
  phone: ['Téléphone', 'Phone'],
  email: ['Email', 'Email'],
  city: ['Ville / zone de livraison', 'City / delivery area'],
  address: ['Quartier, repère', 'Neighborhood, landmark'],
  note: ['Note pour le livreur', 'Note for the delivery person'],
})

const TYPE_LABEL: Record<CustomFieldType, string> = lmap({
  text: ['Texte court', 'Short text'],
  textarea: ['Texte long', 'Long text'],
  number: ['Nombre', 'Number'],
  select: ['Liste déroulante', 'Dropdown list'],
  radio: ['Choix unique', 'Single choice'],
  checkbox: ['Cases à cocher', 'Checkboxes'],
  date: ['Date', 'Date'],
})

/** Ce que le vendeur ne peut pas changer, et pourquoi. */
const LOCKS: Record<string, string> = lmap({
  name: ['Toujours visible et obligatoire.', 'Always visible and required.'],
  phone: ['Toujours visible et obligatoire : c’est le numéro appelé pour confirmer.', 'Always visible and required: this is the number called to confirm.'],
  city: ['Toujours demandée pour un produit physique : elle fixe les frais de livraison.', 'Always asked for a physical product: it sets the delivery fee.'],
  variant: ['Affiché seulement si le produit a des variantes.', 'Shown only if the product has variants.'],
})
const PHYSICAL_ONLY = new Set(['variant', 'quantity', 'city', 'address', 'note'])

/** Liste complète et ordonnée (tous les champs intégrés présents), prête à être éditée. */
export function normalizeForm(form: OrderForm | null | undefined): OrderForm {
  const base = form ?? DEFAULT_ORDER_FORM
  return { ...DEFAULT_ORDER_FORM, ...base, texts: { ...DEFAULT_ORDER_FORM.texts, ...base.texts }, fields: resolveFormFields(base, 'physical') }
}

const newKey = () => `cf_${Math.random().toString(36).slice(2, 8)}`

const TEXT_FIELDS: { key: keyof Omit<OrderFormTexts, 'reassurance'>; readonly label: string; readonly hint?: string; long?: boolean }[] = [
  { key: 'title', get label() { return t('Titre du formulaire', 'Form title') }, get hint() { return t('Vide : « Passer ma commande ».', 'Empty: "Place my order".') } },
  { key: 'subtitle', get label() { return t('Sous-titre', 'Subtitle') }, get hint() { return t('Vide : nom du produit et prix.', 'Empty: product name and price.') }, long: true },
  { key: 'submitCod', get label() { return t('Bouton (paiement à la livraison)', 'Button (cash on delivery)') }, get hint() { return t('Vide : « Commander (paiement à la livraison) ».', 'Empty: "Order (cash on delivery)".') } },
  { key: 'submitOnline', get label() { return t('Bouton (paiement en ligne)', 'Button (online payment)') }, get hint() { return t('Vide : texte du bouton de la page de vente | total.', 'Empty: sales page button text | total.') } },
  { key: 'footnote', get label() { return t('Texte sous le bouton', 'Text under the button') }, get hint() { return t('Vide : texte par défaut selon le mode de paiement.', 'Empty: default text based on the payment method.') }, long: true },
  { key: 'successTitle', get label() { return t('Titre après commande', 'Title after ordering') }, get hint() { return t('Vide : « Merci {prenom} ! ».', 'Empty: "Thank you {prenom}!".') } },
  { key: 'successMessage', get label() { return t('Message après commande', 'Message after ordering') }, get hint() { return t('Vide : numéro de commande et « Nous vous appelons très vite… ».', 'Empty: order number and "We will call you very soon…".') }, long: true },
]

/**
 * `product` : éditeur produit (aperçu sur CE produit, type imposé). Sans `product` : réglage boutique,
 * l'aperçu prend un vrai produit de la boutique du type choisi (actif de préférence).
 */
export function OrderFormBuilder({
  value,
  onChange,
  storeName,
  currency,
  disabled,
  product,
}: {
  value: OrderForm
  onChange: (f: OrderForm) => void
  storeName: string
  currency: string
  disabled?: boolean
  product?: { id: string | null; type: 'physical' | 'digital'; active: boolean }
}) {
  const [chosenType, setChosenType] = useState<'physical' | 'digital'>('physical')
  const previewType = product?.type ?? chosenType
  const { store } = useCurrentStore()
  const products = useProducts(!product)
  const previewProductId = useMemo(() => {
    if (product) return product.id && product.active ? product.id : null
    const list = (products.data ?? []).filter((x) => x.type === previewType)
    return (list.find((x) => x.isActive) ?? null)?.id ?? null
  }, [product, products.data, previewType])
  const listRef = useRef<HTMLUListElement>(null)
  const [dragKey, setDragKey] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [addType, setAddType] = useState<CustomFieldType>('text')
  // Dernier champ texte actif : les variables cliquées s'y insèrent à la position du curseur.
  const active = useRef<{ key: keyof OrderFormTexts | `r${number}`; el: HTMLInputElement | HTMLTextAreaElement } | null>(null)

  const fields = value.fields
  const setFields = (next: OrderFormField[]) => onChange({ ...value, fields: next })
  const patchField = (key: string, patch: Partial<OrderFormField>) => setFields(fields.map((f) => (f.key === key ? { ...f, ...patch } : f)))
  const setTexts = (patch: Partial<OrderFormTexts>) => onChange({ ...value, texts: { ...value.texts, ...patch } })
  const move = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= fields.length) return
    const next = [...fields]
    ;[next[i], next[j]] = [next[j]!, next[i]!]
    setFields(next)
  }
  // ─── Glisser-déposer (souris et tactile) : la liste se réordonne en direct sous le doigt ───
  // Le suivi se fait sur la fenêtre (pas de capture du pointeur : déplacer l'élément tenu la ferait perdre).
  const latest = useRef({ fields, setFields })
  latest.current = { fields, setFields }
  const startDrag = (e: ReactPointerEvent<HTMLButtonElement>, key: string) => {
    if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.preventDefault()
    setDragKey(key)
    setOpen(null)
  }
  useEffect(() => {
    if (!dragKey) return
    const move = (e: PointerEvent) => {
      const list = listRef.current
      if (!list) return
      e.preventDefault()
      // Défilement automatique près des bords de l'écran.
      if (e.clientY < 70) window.scrollBy(0, -14)
      else if (e.clientY > window.innerHeight - 70) window.scrollBy(0, 14)
      const others = [...list.querySelectorAll<HTMLElement>('[data-field-key]')].filter((el) => el.dataset.fieldKey !== dragKey)
      let target = 0
      for (const el of others) {
        const r = el.getBoundingClientRect()
        if (e.clientY > r.top + r.height / 2) target++
      }
      const { fields: cur, setFields: commit } = latest.current
      const from = cur.findIndex((f) => f.key === dragKey)
      if (from === -1 || from === target) return
      const next = [...cur]
      const [moved] = next.splice(from, 1)
      next.splice(target, 0, moved!)
      commit(next)
    }
    const end = () => setDragKey(null)
    window.addEventListener('pointermove', move, { passive: false })
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
  }, [dragKey])
  /** Clavier : poignée focalisée + flèches haut/bas. */
  const dragKeys = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number, key: string) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    move(i, e.key === 'ArrowUp' ? -1 : 1)
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLButtonElement>(`[data-handle="${key}"]`)?.focus())
  }

  const addField = () => {
    const key = newKey()
    const needsOptions = addType === 'select' || addType === 'radio'
    setFields([...fields, { key, builtin: false, type: addType, visible: true, required: false, label: TYPE_LABEL[addType], placeholder: '', help: '', width: 'full', options: needsOptions ? ['Option 1', 'Option 2'] : [] }])
    setOpen(key)
  }

  const insertVar = (name: string) => {
    const a = active.current
    if (!a) return
    const token = `{${name}}`
    const el = a.el
    const start = el.selectionStart ?? el.value.length
    const end = el.selectionEnd ?? el.value.length
    const next = el.value.slice(0, start) + token + el.value.slice(end)
    if (a.key.startsWith('r')) {
      const idx = Number(a.key.slice(1))
      setTexts({ reassurance: value.texts.reassurance.map((r, i) => (i === idx ? next : r)) })
    } else setTexts({ [a.key]: next } as Partial<OrderFormTexts>)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + token.length, start + token.length)
    })
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <fieldset disabled={disabled} className="min-w-0 space-y-4">
        <Card title={t('Champs', 'Fields')} description={t('Glissez la poignée pour changer l’ordre. Les champs grisés ne s’appliquent pas au type de produit de l’aperçu.', 'Drag the handle to change the order. Grayed-out fields do not apply to the preview product type.')}>
          <ul ref={listRef} className={cx('divide-y divide-line', dragKey && 'select-none')}>
            {fields.map((f, i) => {
              const lock = LOCKS[f.key]
              const lockedVisible = f.key === 'name' || f.key === 'phone' || f.key === 'city' || f.key === 'variant'
              const inapplicable = previewType === 'digital' && f.builtin && PHYSICAL_ONLY.has(f.key)
              const title = f.label || (f.builtin ? BUILTIN_LABEL[f.key] : TYPE_LABEL[f.type ?? 'text'])
              const expanded = open === f.key
              return (
                <li
                  key={f.key}
                  data-field-key={f.key}
                  className={cx('py-2.5 transition-shadow', inapplicable && dragKey !== f.key && 'opacity-50', dragKey === f.key && 'relative z-10 -mx-2 rounded-lg bg-surface px-2 shadow-lg ring-2 ring-accent')}
                >
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-handle={f.key}
                      className={cx('-ml-1 touch-none rounded-md p-1 text-subtle hover:bg-surface-2 hover:text-fg focus-visible:outline-2 focus-visible:outline-accent', dragKey === f.key ? 'cursor-grabbing text-accent' : 'cursor-grab')}
                      onPointerDown={(e) => startDrag(e, f.key)}
                      onKeyDown={(e) => dragKeys(e, i, f.key)}
                      aria-label={t(`Déplacer « ${title} » (flèches haut et bas)`, `Move "${title}" (up and down arrows)`)}
                      title={t('Glisser pour déplacer', 'Drag to move')}
                    >
                      <GripVertical className="size-4" />
                    </button>
                    <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={() => setOpen(expanded ? null : f.key)} aria-expanded={expanded}>
                      <span className={cx('truncate text-sm font-medium', !f.visible && 'text-muted line-through')}>{title}</span>
                      {!f.builtin && <Badge>{TYPE_LABEL[f.type ?? 'text']}</Badge>}
                      {f.builtin && PHYSICAL_ONLY.has(f.key) && <Badge>{t('Physique', 'Physical')}</Badge>}
                      {f.visible && f.required && <Badge tone="amber">{t('Obligatoire', 'Required')}</Badge>}
                      {f.width === 'half' && <Badge>{t('Demi-largeur', 'Half width')}</Badge>}
                      <ChevronDown className={cx('ml-auto size-4 shrink-0 text-muted transition-transform', expanded && 'rotate-180')} />
                    </button>
                    {lockedVisible ? (
                      <span className="p-1.5 text-subtle" title={lock}>
                        <Lock className="size-4" />
                      </span>
                    ) : (
                      <button type="button" className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-fg" onClick={() => patchField(f.key, { visible: !f.visible })} aria-label={f.visible ? `${t('Masquer', 'Hide')} ${title}` : `${t('Afficher', 'Show')} ${title}`}>
                        {f.visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                      </button>
                    )}
                  </div>
                  {expanded && (
                    <div className="mt-3 grid gap-3 rounded-lg bg-surface-2/60 p-3 sm:grid-cols-2">
                      {lock && <p className="text-[13px] text-muted sm:col-span-2">{lock}</p>}
                      {f.key === 'email' && <p className="text-[13px] text-muted sm:col-span-2">{t('Toujours obligatoire pour un produit digital (le client y reçoit son accès).', 'Always required for a digital product (the customer receives their access there).')}</p>}
                      {!f.builtin && (
                        <Select label={t('Type', 'Type')} value={f.type ?? 'text'} onChange={(e) => patchField(f.key, { type: e.target.value as CustomFieldType })} options={CUSTOM_FIELD_TYPES.map((tp) => ({ value: tp, label: TYPE_LABEL[tp] }))} />
                      )}
                      <Input label={t('Libellé', 'Label')} placeholder={f.builtin ? BUILTIN_LABEL[f.key] : ''} value={f.label} maxLength={80} onChange={(e) => patchField(f.key, { label: e.target.value })} />
                      {f.key !== 'variant' && f.key !== 'quantity' && f.type !== 'radio' && f.type !== 'checkbox' && (
                        <Input label={t('Texte indicatif', 'Placeholder text')} optional value={f.placeholder} maxLength={120} onChange={(e) => patchField(f.key, { placeholder: e.target.value })} />
                      )}
                      <Input label={t('Aide sous le champ', 'Help under the field')} optional value={f.help} maxLength={200} onChange={(e) => patchField(f.key, { help: e.target.value })} wrapClass="sm:col-span-2" />
                      {(f.type === 'select' || f.type === 'radio' || f.type === 'checkbox') && (
                        <div className="sm:col-span-2">
                          <TagInput
                            label={t('Options', 'Options')}
                            placeholder={t('Ajoutez une option puis Entrée', 'Add an option then press Enter')}
                            value={f.options}
                            onChange={(options) => patchField(f.key, { options: options.slice(0, 30) })}
                            hint={f.type === 'checkbox' ? t('Sans option : une seule case « Oui » (accord, consentement).', 'No options: a single "Yes" box (agreement, consent).') : t('Au moins une option.', 'At least one option.')}
                          />
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                        {!lockedVisible && f.key !== 'quantity' && (
                          <Switch checked={f.required} onChange={(required) => patchField(f.key, { required, visible: required ? true : f.visible })} label={t('Obligatoire', 'Required')} />
                        )}
                        {f.key !== 'variant' && (
                          <Segmented
                            label={t('Largeur', 'Width')}
                            value={f.width}
                            onChange={(width) => patchField(f.key, { width })}
                            options={[
                              { value: 'full', label: t('Pleine largeur', 'Full width') },
                              { value: 'half', label: t('Demi-largeur', 'Half width') },
                            ]}
                          />
                        )}
                        {!f.builtin && (
                          <Button size="sm" variant="ghost" className="ml-auto text-red-600" onClick={() => setFields(fields.filter((x) => x.key !== f.key))}>
                            <Trash2 className="size-3.5" /> {t('Supprimer', 'Delete')}
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
          <div className="mt-3 flex flex-wrap items-end gap-2 border-t border-line pt-3">
            <Select label={t('Ajouter un champ', 'Add a field')} value={addType} onChange={(e) => setAddType(e.target.value as CustomFieldType)} options={CUSTOM_FIELD_TYPES.map((tp) => ({ value: tp, label: TYPE_LABEL[tp] }))} wrapClass="min-w-44" />
            <Button onClick={addField} disabled={fields.length >= 40}>
              <Plus className="size-4" /> {t('Ajouter', 'Add')}
            </Button>
          </div>
        </Card>

        <Card title={t('Textes', 'Texts')} description={t('Cliquez dans un texte puis sur une variable pour l’insérer. Les valeurs se mettent à jour en direct chez le client.', 'Click in a text then on a variable to insert it. Values update live for the customer.')}>
          <div className="mb-4 flex flex-wrap gap-1.5" aria-label={t('Variables', 'Variables')}>
            {FORM_VARIABLES.map((v) => (
              <button
                key={v.key}
                type="button"
                title={VAR_LABEL[v.key] ?? v.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertVar(v.key)}
                className="rounded-md border border-line-strong bg-surface px-2 py-1 font-mono text-[12px] text-fg hover:border-accent hover:text-accent"
              >
                {`{${v.key}}`}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {TEXT_FIELDS.map((tf) =>
              tf.long ? (
                <Textarea
                  key={tf.key}
                  label={tf.label}
                  hint={tf.hint}
                  rows={2}
                  value={value.texts[tf.key]}
                  onFocus={(e) => (active.current = { key: tf.key, el: e.currentTarget })}
                  onChange={(e) => setTexts({ [tf.key]: e.target.value } as Partial<OrderFormTexts>)}
                  wrapClass="sm:col-span-2"
                />
              ) : (
                <Input key={tf.key} label={tf.label} hint={tf.hint} value={value.texts[tf.key]} onFocus={(e) => (active.current = { key: tf.key, el: e.currentTarget })} onChange={(e) => setTexts({ [tf.key]: e.target.value } as Partial<OrderFormTexts>)} />
              ),
            )}
          </div>
          <div className="mt-4 space-y-2">
            <p className="text-sm font-medium">{t('Mentions de réassurance (sous le bouton)', 'Trust notes (under the button)')}</p>
            {value.texts.reassurance.map((r, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  aria-label={`${t('Mention', 'Note')} ${i + 1}`}
                  value={r}
                  maxLength={120}
                  onFocus={(e) => (active.current = { key: `r${i}`, el: e.currentTarget })}
                  onChange={(e) => setTexts({ reassurance: value.texts.reassurance.map((x, k) => (k === i ? e.target.value : x)) })}
                  wrapClass="flex-1"
                />
                <Button variant="ghost" aria-label={`${t('Retirer la mention', 'Remove note')} ${i + 1}`} onClick={() => setTexts({ reassurance: value.texts.reassurance.filter((_, k) => k !== i) })}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
            {value.texts.reassurance.length < 6 && (
              <Button size="sm" onClick={() => setTexts({ reassurance: [...value.texts.reassurance, t('Livraison rapide à {ville}', 'Fast delivery to {ville}')] })}>
                <Plus className="size-3.5" /> {t('Ajouter une mention', 'Add a note')}
              </Button>
            )}
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <Switch checked={value.showPromo} onChange={(showPromo) => onChange({ ...value, showPromo })} label={t('Proposer le champ « code promo »', 'Show the "promo code" field')} description={t('Un lien ?promo=CODE continue de s’appliquer même si le champ est masqué.', 'A ?promo=CODE link still applies even if the field is hidden.')} />
          </div>
        </Card>
      </fieldset>

      <div className="lg:sticky lg:top-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">{t('Aperçu', 'Preview')}</p>
          {!product && (
            <Segmented
              label={t('Type de produit de l’aperçu', 'Preview product type')}
              value={previewType}
              onChange={setChosenType}
              options={[
                { value: 'physical', label: t('Physique', 'Physical') },
                { value: 'digital', label: t('Digital', 'Digital') },
              ]}
            />
          )}
        </div>
        {store && previewProductId ? (
          <LiveFormPreview form={value} storeSlug={store.slug} productId={previewProductId} fallback={<OrderFormPreview form={value} productType={previewType} storeName={storeName} currency={currency} />} />
        ) : (
          <div className="space-y-2">
            {(product || !products.isPending) && (
              <p className="rounded-lg bg-surface-2 px-3 py-2 text-[12px] text-muted">
                {product
                  ? product.id
                    ? t('Activez et enregistrez ce produit pour voir l’aperçu réel. Voici une simulation.', 'Activate and save this product to see the live preview. Here is a simulation.')
                    : t('Enregistrez ce produit pour voir l’aperçu réel. Voici une simulation.', 'Save this product to see the live preview. Here is a simulation.')
                  : previewType === 'physical' ? t('Créez un produit physique actif pour voir l’aperçu réel. Voici une simulation.', 'Create an active physical product to see the live preview. Here is a simulation.') : t('Créez un produit digital actif pour voir l’aperçu réel. Voici une simulation.', 'Create an active digital product to see the live preview. Here is a simulation.')}
              </p>
            )}
            <OrderFormPreview form={value} productType={previewType} storeName={storeName} currency={currency} />
          </div>
        )}
      </div>
    </div>
  )
}

/** Aperçu fidèle (sans interaction) du formulaire du storefront, avec des données d'exemple. */
export function OrderFormPreview({ form, productType, storeName, currency }: { form: OrderForm; productType: 'physical' | 'digital'; storeName: string; currency: string }) {
  const physical = productType === 'physical'
  const fields = resolveFormFields(form, productType)
  const devise = currency === 'XOF' || currency === 'XAF' ? 'FCFA' : currency
  const fmt = (n: number) => `${new Intl.NumberFormat(intlLocale()).format(n)} ${devise}`
  const unit = physical ? 15000 : 9900
  const fee = physical ? 1000 : 0
  const vars = {
    produit: physical ? t('Montre connectée X1', 'X1 smartwatch') : t('Formation Excel', 'Excel course'),
    prix: fmt(unit),
    quantite: 1,
    offre: t('1 unité', '1 unit'),
    sous_total: fmt(unit),
    livraison: physical ? fmt(fee) : t('Gratuite', 'Free'),
    total: fmt(unit + fee),
    devise,
    ville: physical ? 'Cotonou' : '',
    prenom: 'Awa',
    boutique: storeName,
    commande: 'ZR-AB12CD',
  }
  const tx = (s: string) => interpolate(s, vars)
  const ft = form.texts
  const cod = physical
  const submit = cod ? (ft.submitCod ? tx(ft.submitCod) : t('Commander (paiement à la livraison)', 'Order (cash on delivery)')) : ft.submitOnline ? tx(ft.submitOnline) : `${t('Acheter maintenant', 'Buy now')} | ${vars.total}`
  const footnote = ft.footnote ? tx(ft.footnote) : cod ? t('Vous payez en espèces à la réception. Nous vous appelons pour confirmer.', 'You pay in cash on delivery. We will call you to confirm.') : t('Paiement 100 % sécurisé par Mobile Money', '100% secure payment by Mobile Money')
  const box = 'h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-[13px] text-subtle flex items-center'

  const render = (f: OrderFormField) => {
    if (!f.visible && !(f.builtin && (f.key === 'variant' || f.key === 'quantity'))) return null
    if (f.key === 'quantity' && !f.visible) return null
    const label = f.label ? tx(f.label) : f.builtin ? BUILTIN_LABEL[f.key]!.replace(' (variante)', '').replace(' / offres', '').replace(' (variant)', '').replace(' / offers', '') : f.key
    const optional = !f.required && f.key !== 'variant' && f.key !== 'quantity' ? t(' (facultatif)', ' (optional)') : ''
    const span = f.width === 'half' ? 'col-span-1' : 'col-span-2'
    let control
    if (f.key === 'variant')
      control = (
        <div className="flex gap-1.5">
          {[t('Noir', 'Black'), t('Argent', 'Silver')].map((x, i) => (
            <span key={x} className={cx('rounded-full border px-3 py-1 text-[12px]', i === 0 ? 'border-accent bg-accent/10' : 'border-line-strong')}>
              {x}
            </span>
          ))}
        </div>
      )
    else if (f.key === 'quantity')
      control = (
        <div className="flex h-10 w-28 items-center justify-between rounded-lg border border-line-strong px-3 text-sm">
          <span>−</span>1<span>+</span>
        </div>
      )
    else if (f.type === 'radio' || f.type === 'checkbox')
      control = (
        <div className="flex flex-wrap gap-1.5">
          {(f.options.length ? f.options : [t('Oui', 'Yes')]).map((o) => (
            <span key={o} className="rounded-full border border-line-strong px-3 py-1 text-[12px]">
              {o}
            </span>
          ))}
        </div>
      )
    else control = <div className={cx(box, f.type === 'textarea' || f.key === 'note' ? 'h-16 items-start pt-2' : '')}>{f.placeholder ? tx(f.placeholder) : f.type === 'select' || f.key === 'city' ? t('Choisissez…', 'Choose…') : ''}</div>
    return (
      <div key={f.key} className={cx(span, 'space-y-1')}>
        <p className="text-[13px] font-semibold">
          {label}
          <span className="font-normal text-muted">{optional}</span>
        </p>
        {control}
        {f.help && <p className="text-[11px] text-muted">{tx(f.help)}</p>}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
        <p className="text-lg font-bold">{ft.title ? tx(ft.title) : t('Passer ma commande', 'Place my order')}</p>
        <p className="mb-3 text-[13px] whitespace-pre-line text-muted">{ft.subtitle ? tx(ft.subtitle) : `${vars.produit} · ${vars.prix}`}</p>
        <div className="grid grid-cols-2 gap-3">{fields.map(render)}</div>
        {form.showPromo && <p className="mt-3 text-[13px] text-muted underline">{t('Vous avez un code promo ?', 'Have a promo code?')}</p>}
        <dl className="mt-3 space-y-1 rounded-lg bg-surface-2 p-3 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-muted">{t('Sous-total', 'Subtotal')}</dt>
            <dd>{vars.sous_total}</dd>
          </div>
          {physical && (
            <div className="flex justify-between">
              <dt className="text-muted">{t('Livraison', 'Delivery')}</dt>
              <dd>{vars.livraison}</dd>
            </div>
          )}
          <div className="flex justify-between font-bold">
            <dt>{t('Total', 'Total')}</dt>
            <dd>{vars.total}</dd>
          </div>
        </dl>
        <div className="mt-3 rounded-xl bg-accent px-3 py-3 text-center text-sm font-bold text-white">{submit}</div>
        {ft.reassurance.length > 0 && (
          <ul className="mt-2 space-y-0.5 text-[12px] text-muted">
            {ft.reassurance.map((r, i) => (
              <li key={i}>
                <span className="font-bold text-green-600">✓</span> {tx(r)}
              </li>
            ))}
          </ul>
        )}
        {footnote && <p className="mt-2 text-center text-[12px] whitespace-pre-line text-muted">{footnote}</p>}
      </div>
      <div className="rounded-2xl border border-line bg-surface p-4 text-center">
        <p className="text-[11px] font-medium tracking-wide text-subtle uppercase">{t('Après la commande', 'After ordering')}</p>
        <p className="mt-1 font-bold">{ft.successTitle ? tx(ft.successTitle) : t(`Merci ${vars.prenom} !`, `Thank you ${vars.prenom}!`)}</p>
        <p className="text-[13px] whitespace-pre-line text-muted">{ft.successMessage ? tx(ft.successMessage) : t(`Votre commande n° ${vars.commande} est bien reçue. Nous vous appelons très vite pour confirmer la livraison.`, `Your order no. ${vars.commande} has been received. We will call you very soon to confirm delivery.`)}</p>
      </div>
    </div>
  )
}
