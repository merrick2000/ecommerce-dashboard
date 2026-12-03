/**
 * Popups marketing : liste (ordre de priorité, résultats, test), modèles prêts à l'emploi,
 * éditeur complet (moments multiples, message, image, offre, bouton, design libre, ciblage)
 * avec un aperçu fidèle téléphone / ordinateur (même rendu que la page de vente : @zuri/shared/popup-render).
 */
import { MKT_TRIGGERS, popupDesignSchema, popupTriggers, type MarketingPopup, type MktTrigger, type PopupDesign, type PopupTrigger } from '@zuri/shared'
import { POPUP_CSS, POPUP_TEXTS, popupInnerHtml, popupRootClass, popupRootStyle, type RenderPopup } from '@zuri/shared/popup-render'
import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, ChevronDown, Copy, ExternalLink, Maximize2, Monitor, MousePointerClick, Pencil, Plus, ShoppingBag, Smartphone, Tag, Trash2, X } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router'
import { Dialog } from '@/components/Dialog'
import { Button, cx, Field, Input, Segmented, Select, Switch, Textarea } from '@/components/ui'
import { useCurrentStore } from '@/hooks/auth'
import { useProducts, usePromoCodes } from '@/hooks/resources'
import { api } from '@/lib/api'
import { money } from '@/lib/format'
import { storefrontProductUrl } from '@/lib/storefront'
import { ImageUpload, NumberField } from '../products/editor/fields'
import { t } from '@/lib/i18n'

type P = MarketingPopup
const MAX = 10
const MAX_TRIGGERS = 5
const newId = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0')
const DEFAULT_DESIGN: PopupDesign = popupDesignSchema.parse({})

export const TRIGGER: Record<MktTrigger, { readonly label: string; readonly short: string; readonly hint: string; unit?: 's' | '%'; def: number }> = {
  exit: { get label() { return t('Quand il veut quitter la page', 'When they try to leave the page') }, get short() { return t('veut partir', 'about to leave') }, get hint() { return t('Souris qui file vers la fermeture sur ordinateur, remontée rapide sur téléphone.', 'Mouse heading to close the tab on computer, quick scroll up on phone.') }, def: 0 },
  delay: { get label() { return t('Après un temps sur la page', 'After some time on the page') }, get short() { return t('temps sur la page', 'time on page') }, get hint() { return t('Après le nombre de secondes choisi.', 'After the number of seconds you choose.') }, unit: 's', def: 15 },
  scroll: { get label() { return t('Après avoir lu une partie de la page', 'After reading part of the page') }, get short() { return t('a lu la page', 'read the page') }, get hint() { return t('Quand il a fait défiler ce pourcentage de la page.', 'When they have scrolled this percentage of the page.') }, unit: '%', def: 60 },
  idle: { get label() { return t('Quand il ne fait plus rien', 'When they stop doing anything') }, get short() { return t('inactif', 'idle') }, get hint() { return t('Aucun mouvement pendant le nombre de secondes choisi.', 'No movement for the number of seconds you choose.') }, unit: 's', def: 25 },
  form_abandon: { get label() { return t('Formulaire commencé mais pas envoyé', 'Form started but not sent') }, get short() { return t('formulaire abandonné', 'form abandoned') }, get hint() { return t('Il a commencé à remplir puis s’arrête, ou veut partir.', 'They started filling it in then stopped, or are about to leave.') }, unit: 's', def: 20 },
  cta_no_order: { get label() { return t('Arrivé au formulaire sans le remplir', 'Reached the form without filling it in') }, get short() { return t('hésite au formulaire', 'hesitating at the form') }, get hint() { return t('Il a cliqué sur Commander ou vu le formulaire, sans rien remplir.', 'They clicked Order or saw the form, without filling anything in.') }, unit: 's', def: 25 },
  return_visit: { get label() { return t('Quand il revient sur la page', 'When they come back to the page') }, get short() { return t('visiteur de retour', 'returning visitor') }, get hint() { return t('Deuxième visite (ou plus) de ce visiteur sur ce produit.', 'Second visit (or more) by this visitor on this product.') }, unit: 's', def: 3 },
  tab_return: { get label() { return t('Quand il revient sur l’onglet', 'When they come back to the tab') }, get short() { return t('revient sur l’onglet', 'back on the tab') }, get hint() { return t('Il était parti ailleurs (WhatsApp, un autre site) et revient.', 'They went somewhere else (WhatsApp, another site) and come back.') }, def: 0 },
}
const triggerSummary = (p: P) => {
  const list = popupTriggers(p)
  return list.map((tr) => TRIGGER[tr.type].short + (TRIGGER[tr.type].unit ? ` ${tr.value}${TRIGGER[tr.type].unit === '%' ? ' %' : ' s'}` : '')).join(p.triggerMode === 'all' ? t(' et ', ' and ') : t(' ou ', ' or '))
}

const BASE: Omit<P, 'id' | 'name' | 'title'> = {
  enabled: true,
  trigger: 'exit',
  value: 0,
  triggers: [],
  triggerMode: 'any',
  design: DEFAULT_DESIGN,
  image: 'product',
  autoApply: true,
  countdown: 'none',
  countdownMinutes: 15,
  collectPhone: false,
  ctaAction: 'order',
  layout: 'center',
  theme: 'light',
  teaser: true,
  devices: 'all',
  frequency: 'day',
  scope: 'all',
  productIds: [],
}

/** Modèles : textes dans la langue de l'interface (lus au moment du choix). */
const templates = (): { key: string; label: string; hint: string; make: Partial<P> & Pick<P, 'name' | 'title'> }[] => [
  { key: 'exit', label: t('Avant de partir', 'Before leaving'), hint: t('Une réduction au moment où il quitte la page, avec compte à rebours.', 'A discount when they leave the page, with a countdown.'), make: { name: t('Avant de partir', 'Before leaving'), trigger: 'exit', title: t('Attendez ! Une réduction rien que pour vous', 'Wait! A discount just for you'), text: t('Profitez-en maintenant, cette offre ne dure pas.', 'Grab it now, this offer will not last.'), countdown: 'minutes', countdownMinutes: 15, ctaText: t('J’en profite', 'Claim my offer') } },
  { key: 'form', label: t('Formulaire commencé', 'Form started'), hint: t('Il a commencé à commander puis s’arrête : on l’aide à terminer.', 'They started ordering then stopped: help them finish.'), make: { name: t('Formulaire abandonné', 'Form abandoned'), trigger: 'form_abandon', value: 20, title: t('Plus qu’une étape pour recevoir votre commande', 'Just one step left to get your order'), text: t('Terminez maintenant : vous ne payez qu’à la livraison.', 'Finish now: you only pay on delivery.'), ctaText: t('Terminer ma commande', 'Finish my order'), layout: 'bottom', image: 'none' } },
  { key: 'phone', label: t('Code contre numéro WhatsApp', 'Code for a WhatsApp number'), hint: t('Il laisse son numéro pour voir le code : vous pouvez le relancer ensuite.', 'They leave their number to see the code: you can follow up with them later.'), make: { name: t('Numéro WhatsApp', 'WhatsApp number'), trigger: 'exit', collectPhone: true, title: t('Débloquez votre réduction', 'Unlock your discount'), text: t('Laissez votre numéro WhatsApp et recevez votre code tout de suite.', 'Leave your WhatsApp number and get your code right away.'), ctaText: t('Commander avec ma réduction', 'Order with my discount') } },
  { key: 'return', label: t('Visiteur de retour', 'Returning visitor'), hint: t('Il revient sur la page : il hésite, un petit cadeau le décide.', 'They come back to the page: they are hesitating, a small gift helps them decide.'), make: { name: t('Visiteur de retour', 'Returning visitor'), trigger: 'return_visit', value: 3, title: t('Content de vous revoir !', 'Good to see you again!'), text: t('Pour votre retour, voici un petit cadeau sur votre commande.', 'Welcome back: here is a small gift on your order.'), frequency: 'week' } },
  { key: 'hesitate', label: t('Hésitation', 'Hesitation'), hint: t('Arrivé au formulaire sans le remplir : on lui propose de poser sa question.', 'Reached the form without filling it in: invite them to ask their question.'), make: { name: t('Hésitation', 'Hesitation'), trigger: 'cta_no_order', value: 25, title: t('Une question avant de commander ?', 'A question before ordering?'), text: t('Écrivez-nous sur WhatsApp, on vous répond tout de suite.', 'Message us on WhatsApp, we reply right away.'), ctaAction: 'whatsapp', ctaText: t('Poser ma question', 'Ask my question'), layout: 'side', image: 'none' } },
  { key: 'reader', label: t('Lecteur intéressé', 'Interested reader'), hint: t('Il a lu une bonne partie de la page depuis un moment : on le rassure.', 'They have read a good part of the page for a while: reassure them.'), make: { name: t('Lecteur intéressé', 'Interested reader'), triggers: [{ type: 'scroll', value: 60 }, { type: 'delay', value: 30 }], triggerMode: 'all', trigger: 'scroll', value: 60, title: t('Livraison rapide, paiement à la réception', 'Fast delivery, pay when you receive it'), text: t('Commandez aujourd’hui, vous payez seulement quand vous recevez votre colis.', 'Order today, you only pay when you receive your parcel.'), layout: 'side', ctaText: t('Commander maintenant', 'Order now') } },
  { key: 'back', label: t('Retour sur l’onglet', 'Back on the tab'), hint: t('Il était parti voir ailleurs et revient : on relance son attention.', 'They went elsewhere and come back: grab their attention again.'), make: { name: t('Retour sur l’onglet', 'Back on the tab'), trigger: 'tab_return', title: t('Toujours intéressé ?', 'Still interested?'), text: t('Votre produit vous attend. Les stocks partent vite.', 'Your product is waiting for you. Stock is going fast.'), layout: 'bottom' } },
  { key: 'blank', label: t('Partir de zéro', 'Start from scratch'), hint: t('Une popup vide, à régler comme vous voulez.', 'An empty popup, to set up however you like.'), make: { name: t('Nouvelle popup', 'New popup'), trigger: 'delay', value: 15, title: t('Votre titre ici', 'Your title here') } },
]

type Stats = Record<string, { views: number; clicks: number; leads: number; orders: number }>

export function MarketingPopupsEditor({ value, onChange, accent }: { value: P[]; onChange: (v: P[]) => void; accent?: string }) {
  const { store, storeId } = useCurrentStore()
  const { data: products } = useProducts()
  const stats = useQuery({ queryKey: ['store', storeId, 'marketing-popups', 'stats'], queryFn: () => api.get<Stats>(`/stores/${storeId}/marketing-popups/stats`), staleTime: 60_000 })
  const [editing, setEditing] = useState<P | null>(null)
  const [picking, setPicking] = useState(false)
  const list = value ?? []
  const save = (p: P) => {
    onChange(list.some((x) => x.id === p.id) ? list.map((x) => (x.id === p.id ? p : x)) : [...list, p].slice(0, MAX))
    setEditing(null)
  }
  const move = (i: number, d: -1 | 1) => {
    const next = [...list]
    const [x] = next.splice(i, 1)
    next.splice(i + d, 0, x!)
    onChange(next)
  }
  const testUrl = (p: P) => {
    const pid = p.scope === 'selected' ? p.productIds[0] : (products?.find((x) => x.isActive)?.id ?? products?.[0]?.id)
    return store?.slug && pid ? `${storefrontProductUrl(store.slug, pid)}?zuri_popup=${p.id}&notrack` : null
  }

  return (
    <div className="space-y-4">
      <p className="text-[13px] text-muted">
        {t('Un message qui s’ouvre au bon moment : quand le visiteur veut partir, hésite, a commencé à commander… Ajoutez un code promo, un compte à rebours, ou demandez son numéro WhatsApp. Une seule popup s’ouvre par visite : la première de la liste dont le moment arrive. Jamais après une commande.', 'A message that opens at the right time: when the visitor is about to leave, hesitates, has started ordering… Add a promo code, a countdown, or ask for their WhatsApp number. Only one popup opens per visit: the first one in the list whose moment comes. Never after an order.')}
      </p>

      {list.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {list.map((p, i) => {
            const st = stats.data?.[p.id]
            const url = testUrl(p)
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="flex flex-col">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-0.5 text-muted hover:text-fg disabled:opacity-30" aria-label={t('Monter (plus prioritaire)', 'Move up (higher priority)')}>
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} className="rounded p-0.5 text-muted hover:text-fg disabled:opacity-30" aria-label={t('Descendre', 'Move down')}>
                    <ArrowDown className="size-3.5" />
                  </button>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-muted">
                    <span className="first-letter:uppercase">{triggerSummary(p)}</span>
                    {p.promoCode && (
                      <span className="inline-flex items-center gap-1 text-accent">
                        <Tag className="size-3" /> {p.promoCode}
                      </span>
                    )}
                    {p.scope === 'selected' && <span>{p.productIds.length} {p.productIds.length > 1 ? t('produits', 'products') : t('produit', 'product')}</span>}
                  </p>
                  {st && (
                    <p className="mt-1 flex flex-wrap gap-x-3 text-[12px] text-muted">
                      <span>
                        <strong className="text-fg">{st.views}</strong> {st.views > 1 ? t('vues', 'views') : t('vue', 'view')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MousePointerClick className="size-3" />
                        <strong className="text-fg">{st.clicks}</strong> {st.clicks > 1 ? t('clics', 'clicks') : t('clic', 'click')}
                      </span>
                      {p.collectPhone && (
                        <span>
                          <strong className="text-fg">{st.leads}</strong> {st.leads > 1 ? t('numéros', 'numbers') : t('numéro', 'number')}
                        </span>
                      )}
                      {p.promoCode && (
                        <span className="inline-flex items-center gap-1">
                          <ShoppingBag className="size-3" />
                          <strong className="text-fg">{st.orders}</strong> {st.orders > 1 ? t('commandes avec le code', 'orders with the code') : t('commande avec le code', 'order with the code')}
                        </span>
                      )}
                      <span>{t('30 derniers jours', 'Last 30 days')}</span>
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Switch checked={p.enabled} onChange={(enabled) => onChange(list.map((x) => (x.id === p.id ? { ...x, enabled } : x)))} label={<span className="sr-only">{t('Activer', 'Turn on')} {p.name}</span>} />
                  {url && (
                    <a href={url} target="_blank" rel="noopener" className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-fg" title={t('Tester sur la page (enregistrez d’abord)', 'Test on the page (save first)')} aria-label={t('Tester sur la page', 'Test on the page')}>
                      <ExternalLink className="size-4" />
                    </a>
                  )}
                  <button type="button" onClick={() => setEditing(p)} className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-fg" aria-label={t('Modifier', 'Edit')} title={t('Modifier', 'Edit')}>
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => list.length < MAX && onChange([...list, { ...p, id: newId(), name: `${p.name} ${t('(copie)', '(copy)')}`.slice(0, 60), enabled: false }])}
                    disabled={list.length >= MAX}
                    className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-30"
                    aria-label={t('Dupliquer', 'Duplicate')}
                    title={t('Dupliquer', 'Duplicate')}
                  >
                    <Copy className="size-4" />
                  </button>
                  <button type="button" onClick={() => window.confirm(t(`Supprimer la popup « ${p.name} » ?`, `Delete the popup "${p.name}"?`)) && onChange(list.filter((x) => x.id !== p.id))} className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-red-600" aria-label={t('Supprimer', 'Delete')} title={t('Supprimer', 'Delete')}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Button onClick={() => setPicking(true)} disabled={list.length >= MAX}>
        <Plus className="size-4" /> {t('Nouvelle popup', 'New popup')}
      </Button>
      {list.length > 0 && <p className="text-[12px] text-muted">{t('Le bouton de test ouvre la popup tout de suite sur la page de vente (pensez à enregistrer avant). Les flèches changent la priorité.', 'The test button opens the popup right away on the sales page (remember to save first). The arrows change the priority.')}</p>}

      {picking && (
        <Dialog open onClose={() => setPicking(false)} title={t('Choisir un modèle', 'Choose a template')} size="lg">
          <div className="grid gap-2 sm:grid-cols-2">
            {templates().map((tp) => (
              <button
                key={tp.key}
                type="button"
                onClick={() => {
                  setPicking(false)
                  const draft: P = { ...BASE, value: TRIGGER[tp.make.trigger ?? 'exit'].def, ...tp.make, id: newId() }
                  setEditing({ ...draft, triggers: popupTriggers(draft) })
                }}
                className="rounded-xl border border-line p-3 text-left hover:border-accent hover:bg-accent/5"
              >
                <span className="block font-semibold">{tp.label}</span>
                <span className="mt-0.5 block text-[12.5px] text-muted">{tp.hint}</span>
              </button>
            ))}
          </div>
        </Dialog>
      )}
      {editing && <PopupDialog initial={editing} accent={accent} onClose={() => setEditing(null)} onSave={save} />}
    </div>
  )
}

/** Section repliable de l'éditeur (accordéon), avec un résumé quand elle est fermée. */
function Section({ title, summary, defaultOpen = false, children }: { title: string; summary?: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="rounded-xl border border-line">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 px-3.5 py-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{title}</span>
          {!open && summary && <span className="block truncate text-[12.5px] text-muted">{summary}</span>}
        </span>
        <ChevronDown className={cx('size-4 shrink-0 text-muted transition-transform duration-200', open && 'rotate-180')} aria-hidden />
      </button>
      <div className={cx('grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="min-h-0 overflow-hidden" inert={!open}>
          <div className="space-y-3 border-t border-line px-3.5 py-4">{children}</div>
        </div>
      </div>
    </section>
  )
}

function ColorField({ label, value, onChange }: { label: string; value?: string; onChange: (v?: string) => void }) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-1.5">
        <input type="color" aria-label={label} value={value ?? '#ffffff'} onChange={(e) => onChange(e.target.value)} className="h-9 w-11 cursor-pointer rounded-lg border border-line-strong bg-surface p-1" />
        <span className={cx('font-mono text-[12.5px]', value ? 'text-fg' : 'text-muted')}>{value ?? t('Thème', 'Theme')}</span>
        {value && (
          <button type="button" onClick={() => onChange(undefined)} className="rounded p-1 text-muted hover:text-fg" aria-label={`${t('Couleur du thème pour', 'Theme color for')} ${label}`} title={t('Revenir à la couleur du thème', 'Back to the theme color')}>
            <X className="size-3.5" />
          </button>
        )}
      </div>
    </Field>
  )
}

function PopupDialog({ initial, accent, onClose, onSave }: { initial: P; accent?: string; onClose: () => void; onSave: (p: P) => void }) {
  const { storeId, store } = useCurrentStore()
  const { data: products } = useProducts()
  const promos = usePromoCodes().list.data
  const [p, setP] = useState<P>({ ...initial, triggers: popupTriggers(initial), design: { ...DEFAULT_DESIGN, ...initial.design } })
  const [err, setErr] = useState<string | null>(null)
  const set = (patch: Partial<P>) => setP((x) => ({ ...x, ...patch }))
  const setD = (patch: Partial<PopupDesign>) => setP((x) => ({ ...x, design: { ...x.design, ...patch } }))
  const d = p.design
  const cur = store?.currency ?? 'XOF'
  const now = Date.now()
  const promo = promos?.find((x) => x.code === p.promoCode)
  const promoProblem = promo
    ? !promo.isActive
      ? t('Ce code est désactivé : il ne sera pas montré.', 'This code is turned off: it will not be shown.')
      : promo.endsAt && Date.parse(promo.endsAt) < now
        ? t('Ce code a expiré : il ne sera pas montré.', 'This code has expired: it will not be shown.')
        : promo.maxUses != null && promo.usedCount >= promo.maxUses
          ? t('Ce code a atteint son nombre maximum d’utilisations.', 'This code has reached its maximum number of uses.')
          : null
    : p.promoCode
      ? t('Ce code n’existe plus.', 'This code no longer exists.')
      : null
  const promoLabel = promo ? (promo.type === 'percentage' ? `-${promo.value}%` : `-${money(promo.value, cur)}`) : null
  const productImage = (p.scope === 'selected' ? products?.find((x) => x.id === p.productIds[0]) : products?.[0])?.thumbnail ?? null
  const imageSrc = p.image === 'custom' ? (p.imageUrl ?? null) : p.image === 'product' ? productImage : null
  const triggers = p.triggers
  const setTrigger = (i: number, patch: Partial<PopupTrigger>) => set({ triggers: triggers.map((tr, k) => (k === i ? { ...tr, ...patch } : tr)) })

  const submit = () => {
    if (!p.name.trim()) return setErr(t('Donnez un nom à la popup.', 'Give the popup a name.'))
    if (!p.title.trim()) return setErr(t('Le titre est obligatoire.', 'The title is required.'))
    if (!triggers.length) return setErr(t('Choisissez au moins un moment.', 'Choose at least one moment.'))
    if (p.ctaAction === 'url' && !/^https?:\/\/\S+$/.test(p.ctaUrl ?? '')) return setErr(t('Entrez une adresse web complète pour le bouton (https://…).', 'Enter a full web address for the button (https://…).'))
    if (p.scope === 'selected' && !p.productIds.length) return setErr(t('Choisissez au moins un produit, ou « Tous les produits ».', 'Choose at least one product, or "All products".'))
    if (p.image === 'custom' && !p.imageUrl) return setErr(t('Ajoutez votre image, ou choisissez « Photo du produit ».', 'Add your image, or choose "Product photo".'))
    if (p.collectPhone && !p.promoCode) return setErr(t('La demande de numéro sert à débloquer un code : choisissez un code promo.', 'Asking for a number is used to unlock a code: choose a promo code.'))
    const clean = triggers.map((tr) => ({ type: tr.type, value: TRIGGER[tr.type].unit ? tr.value : 0 }))
    onSave({ ...p, name: p.name.trim(), title: p.title.trim(), triggers: clean, trigger: clean[0]!.type, value: clean[0]!.value })
  }

  const render: RenderPopup = {
    id: p.id,
    title: p.title || t('Votre titre', 'Your title'),
    text: p.text,
    image: p.image,
    imageSrc,
    promo: p.promoCode && !promoProblem && promoLabel ? { code: p.promoCode, label: promoLabel, endsAt: promo?.endsAt ?? null, minText: promo?.minSubtotal ? t(`Dès ${money(promo.minSubtotal, cur)} d’achat`, `On orders from ${money(promo.minSubtotal, cur)}`) : null } : null,
    collectPhone: p.collectPhone,
    countdown: p.countdown,
    ctaText: p.ctaText,
    ctaAction: p.ctaAction,
    dismissText: p.dismissText,
    layout: p.layout,
    theme: p.theme,
    design: d,
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={initial.title ? `${t('Popup :', 'Popup:')} ${initial.name}` : t('Nouvelle popup', 'New popup')}
      size="xl"
      footer={
        <>
          {err && <p className="mr-auto text-sm text-red-600">{err}</p>}
          <Button onClick={onClose}>{t('Annuler', 'Cancel')}</Button>
          <Button variant="primary" onClick={submit}>
            {t('Valider la popup', 'Confirm popup')}
          </Button>
        </>
      }
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-3">
          <Input label={t('Nom (pour vous seulement)', 'Name (only for you)')} value={p.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} />

          <Section title={t('Quand l’afficher', 'When to show it')} summary={triggerSummary(p)} defaultOpen>
            {triggers.map((tr, i) => (
              <div key={i} className="rounded-lg bg-surface-2/60 p-3">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <Select
                      label={triggers.length > 1 ? `${t('Moment', 'Moment')} ${i + 1}` : t('Moment', 'Moment')}
                      value={tr.type}
                      onChange={(e) => setTrigger(i, { type: e.target.value as MktTrigger, value: TRIGGER[e.target.value as MktTrigger].def })}
                      options={MKT_TRIGGERS.map((x) => ({ value: x, label: TRIGGER[x].label }))}
                      hint={TRIGGER[tr.type].hint}
                    />
                  </div>
                  {triggers.length > 1 && (
                    <button type="button" onClick={() => set({ triggers: triggers.filter((_, k) => k !== i) })} className="mt-7 rounded-md p-2 text-muted hover:bg-surface hover:text-red-600" aria-label={t('Retirer ce moment', 'Remove this moment')}>
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
                {TRIGGER[tr.type].unit && (
                  <NumberField
                    label={TRIGGER[tr.type].unit === '%' ? t('Partie de la page lue', 'Part of the page read') : tr.type === 'form_abandon' ? t('Secondes sans écrire', 'Seconds without typing') : tr.type === 'return_visit' ? t('Secondes après son arrivée', 'Seconds after arriving') : t('Secondes', 'Seconds')}
                    value={tr.value}
                    onChange={(v) => setTrigger(i, { value: Math.min(TRIGGER[tr.type].unit === '%' ? 100 : 600, Math.max(0, v ?? TRIGGER[tr.type].def)) })}
                    suffix={TRIGGER[tr.type].unit}
                    wrapClass="mt-3 sm:max-w-xs"
                  />
                )}
              </div>
            ))}
            {triggers.length < MAX_TRIGGERS && (
              <button type="button" onClick={() => set({ triggers: [...triggers, { type: triggers.some((x) => x.type === 'delay') ? 'scroll' : 'delay', value: triggers.some((x) => x.type === 'delay') ? 60 : 15 }] })} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-accent hover:bg-accent/10">
                <Plus className="size-4" /> {t('Ajouter un moment', 'Add a moment')}
              </button>
            )}
            {triggers.length > 1 && (
              <Segmented
                showLabel
                label={t('La popup s’ouvre…', 'The popup opens…')}
                value={p.triggerMode}
                onChange={(triggerMode) => set({ triggerMode })}
                options={[
                  { value: 'any', label: t('Dès que l’un arrive', 'As soon as one happens') },
                  { value: 'all', label: t('Quand tous sont arrivés', 'When all have happened') },
                ]}
              />
            )}
            {triggers.length > 1 && (
              <p className="text-[12px] text-muted">
                {p.triggerMode === 'all' ? t('Exemple : « a lu 60 % de la page » et « 30 secondes sur la page » : elle s’ouvre quand les deux sont vrais, dans n’importe quel ordre.', 'Example: "read 60% of the page" and "30 seconds on the page": it opens when both are true, in any order.') : t('Elle s’ouvre au premier de ces moments qui arrive.', 'It opens at the first of these moments to happen.')}
              </p>
            )}
          </Section>

          <Section title={t('Message', 'Message')} summary={p.title}>
            <Input label={t('Titre', 'Title')} value={p.title} maxLength={90} onChange={(e) => set({ title: e.target.value })} />
            <Textarea label={t('Texte', 'Text')} optional rows={3} value={p.text ?? ''} maxLength={300} onChange={(e) => set({ text: e.target.value || undefined })} hint={t('Les retours à la ligne sont gardés.', 'Line breaks are kept.')} />
          </Section>

          <Section title={t('Image', 'Image')} summary={p.image === 'none' ? t('Sans image', 'No image') : `${p.image === 'product' ? t('Photo du produit', 'Product photo') : t('Mon image', 'My image')} · ${d.imageFit === 'contain' ? t('entière', 'full') : t('recadrée', 'cropped')} · ${d.imagePosition === 'top' ? t('en haut', 'top') : d.imagePosition === 'left' ? t('à gauche', 'left') : t('en fond', 'background')}`}>
            <Segmented
              showLabel
              label={t('Image', 'Image')}
              value={p.image}
              onChange={(image) => set({ image })}
              options={[
                { value: 'product', label: t('Photo du produit', 'Product photo') },
                { value: 'custom', label: t('Mon image', 'My image') },
                { value: 'none', label: t('Aucune image', 'No image') },
              ]}
            />
            {p.image === 'custom' && <ImageUpload preset="content" label={t('Votre image', 'Your image')} value={p.imageUrl ?? null} onChange={(v) => set({ imageUrl: v ?? undefined })} aspect="video" hint={t('Une affiche, un visuel promo : elle s’affiche en entier si vous choisissez « Image entière ».', 'A poster, a promo visual: it shows in full if you choose "Full image".')} />}
            {p.image !== 'none' && (
              <>
                <Segmented
                  showLabel
                  label={t('Affichage', 'Display')}
                  value={d.imageFit}
                  onChange={(imageFit) => setD({ imageFit })}
                  options={[
                    { value: 'contain', label: t('Image entière', 'Full image') },
                    { value: 'cover', label: t('Recadrée pour remplir', 'Cropped to fill') },
                  ]}
                />
                <Segmented
                  showLabel
                  label={t('Position', 'Position')}
                  value={d.imagePosition}
                  onChange={(imagePosition) => setD({ imagePosition })}
                  options={[
                    { value: 'top', label: t('En haut', 'Top') },
                    { value: 'left', label: t('À gauche (ordinateur)', 'Left (computer)') },
                    { value: 'background', label: t('En fond, texte par-dessus', 'Background, text on top') },
                  ]}
                />
              </>
            )}
          </Section>

          <Section title={t('Offre', 'Offer')} summary={[p.promoCode ? `${t('Code', 'Code')} ${p.promoCode}` : t('Sans code', 'No code'), p.countdown !== 'none' ? t('compte à rebours', 'countdown') : '', p.collectPhone ? t('numéro WhatsApp demandé', 'WhatsApp number requested') : ''].filter(Boolean).join(' · ')}>
            <Select
              label={t('Code promo', 'Promo code')}
              value={p.promoCode ?? ''}
              onChange={(e) => set({ promoCode: e.target.value || undefined, ...(e.target.value ? {} : { collectPhone: false, countdown: p.countdown === 'promo_end' ? 'none' : p.countdown }) })}
              options={[{ value: '', label: t('Aucun code', 'No code') }, ...(promos ?? []).map((x) => ({ value: x.code, label: `${x.code} (${x.type === 'percentage' ? `-${x.value}%` : `-${money(x.value, cur)}`})${x.isActive ? '' : t(', désactivé', ', off')}` }))]}
              hint={
                <>
                  {t('Vérifié à chaque visite : désactivé, expiré ou épuisé, il n’est pas montré.', 'Checked on every visit: if it is off, expired or used up, it is not shown.')}{' '}
                  <Link to={`/stores/${storeId}/marketing?tab=promos`} target="_blank" className="font-medium text-accent hover:underline">
                    {t('Créer un code promo', 'Create a promo code')}
                  </Link>
                </>
              }
            />
            {promoProblem && <p className="rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{promoProblem}</p>}
            {p.promoCode && (
              <>
                <Switch checked={p.autoApply} onChange={(autoApply) => set({ autoApply })} label={t('Appliquer le code automatiquement', 'Apply the code automatically')} description={t('Au clic sur le bouton, le code est mis dans le formulaire : le client n’a rien à taper.', 'When the button is clicked, the code is added to the form: the customer has nothing to type.')} />
                <Switch checked={p.collectPhone} onChange={(collectPhone) => set({ collectPhone })} label={t('Demander son numéro WhatsApp pour voir le code', 'Ask for their WhatsApp number to see the code')} description={t('Le numéro rejoint vos paniers à relancer, même s’il ne commande pas tout de suite.', 'The number joins your carts to follow up on, even if they do not order right away.')} />
                <Switch checked={p.teaser} onChange={(teaser) => set({ teaser })} label={t('Rappel du code après fermeture', 'Code reminder after closing')} description={t('Une petite pastille reste dans un coin de l’écran : un clic rouvre la popup.', 'A small badge stays in a corner of the screen: one click reopens the popup.')} />
              </>
            )}
            <Segmented
              showLabel
              label={t('Compte à rebours', 'Countdown')}
              value={p.countdown}
              onChange={(countdown) => set({ countdown })}
              options={[
                { value: 'none', label: t('Aucun', 'None') },
                { value: 'minutes', label: t('Durée par visiteur', 'Time per visitor') },
                ...(promo?.endsAt ? [{ value: 'promo_end' as const, label: t('Fin du code promo', 'Promo code end') }] : []),
              ]}
            />
            {p.countdown === 'minutes' && <NumberField label={t('Durée pour chaque visiteur', 'Time for each visitor')} value={p.countdownMinutes} onChange={(v) => set({ countdownMinutes: Math.min(1440, Math.max(1, v ?? 15)) })} suffix="min" wrapClass="sm:max-w-xs" hint={t('Elle ne repart pas si le visiteur revient.', 'It does not restart if the visitor comes back.')} />}
          </Section>

          <Section title={t('Bouton', 'Button')} summary={`${p.ctaText || (p.ctaAction === 'order' ? t('J’en profite', 'Claim my offer') : t('Continuer', 'Continue'))} · ${p.ctaAction === 'order' ? t('va au formulaire', 'goes to the form') : p.ctaAction === 'whatsapp' ? t('ouvre WhatsApp', 'opens WhatsApp') : p.ctaAction === 'url' ? t('ouvre un lien', 'opens a link') : t('ferme', 'closes')}`}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label={t('Texte du bouton', 'Button text')} optional value={p.ctaText ?? ''} maxLength={40} placeholder={p.ctaAction === 'order' ? t('J’en profite', 'Claim my offer') : t('Continuer', 'Continue')} onChange={(e) => set({ ctaText: e.target.value || undefined })} />
              <Input label={t('Lien pour refuser', 'Decline link')} optional value={p.dismissText ?? ''} maxLength={40} placeholder={t('Non merci', 'No thanks')} onChange={(e) => set({ dismissText: e.target.value || undefined })} />
            </div>
            <Segmented
              showLabel
              label={t('Le bouton…', 'The button…')}
              value={p.ctaAction}
              onChange={(ctaAction) => set({ ctaAction })}
              options={[
                { value: 'order', label: t('Va au formulaire', 'Goes to the form') },
                { value: 'whatsapp', label: t('Ouvre WhatsApp', 'Opens WhatsApp') },
                { value: 'url', label: t('Ouvre un lien', 'Opens a link') },
                { value: 'close', label: t('Ferme', 'Closes') },
              ]}
            />
            {p.ctaAction === 'whatsapp' && <p className="text-[12px] text-muted">{t('Utilise le numéro du bouton WhatsApp du produit. Sans ce bouton, il mène au formulaire.', 'Uses the number from the product WhatsApp button. Without that button, it goes to the form.')}</p>}
            {p.ctaAction === 'url' && <Input label={t('Adresse', 'Address')} value={p.ctaUrl ?? ''} placeholder="https://…" onChange={(e) => set({ ctaUrl: e.target.value || undefined })} />}
          </Section>

          <Section title={t('Design', 'Design')} summary={`${p.layout === 'center' ? t('Au centre', 'Centered') : p.layout === 'bottom' ? t('En bas', 'Bottom') : t('Dans un coin', 'In a corner')} · ${p.theme === 'light' ? t('clair', 'light') : p.theme === 'dark' ? t('sombre', 'dark') : t('couleur de la boutique', 'store color')} · ${t('téléphone :', 'phone:')} ${d.mobileLayout === 'bottom' ? t('panneau en bas', 'bottom panel') : d.mobileLayout === 'center' ? t('au centre', 'centered') : t('plein écran', 'full screen')}`}>
            <Segmented showLabel label={t('Position sur ordinateur', 'Position on computer')} value={p.layout} onChange={(layout) => set({ layout })} options={[{ value: 'center', label: t('Au centre', 'Centered') }, { value: 'bottom', label: t('En bas', 'Bottom') }, { value: 'side', label: t('Dans un coin', 'In a corner') }]} />
            <Segmented showLabel label={t('Sur téléphone', 'On phone')} value={d.mobileLayout} onChange={(mobileLayout) => setD({ mobileLayout })} options={[{ value: 'bottom', label: t('Panneau en bas', 'Bottom panel') }, { value: 'center', label: t('Au centre', 'Centered') }, { value: 'fullscreen', label: t('Plein écran', 'Full screen') }]} />
            <Segmented showLabel label={t('Thème', 'Theme')} value={p.theme} onChange={(theme) => set({ theme })} options={[{ value: 'light', label: t('Clair', 'Light') }, { value: 'dark', label: t('Sombre', 'Dark') }, { value: 'accent', label: t('Couleur de la boutique', 'Store color') }]} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <ColorField label={t('Fond', 'Background')} value={d.bg} onChange={(bg) => setD({ bg })} />
              <ColorField label={t('Texte', 'Text')} value={d.fg} onChange={(fg) => setD({ fg })} />
              <ColorField label={t('Bouton', 'Button')} value={d.btnBg} onChange={(btnBg) => setD({ btnBg })} />
              <ColorField label={t('Texte du bouton', 'Button text')} value={d.btnFg} onChange={(btnFg) => setD({ btnFg })} />
              <ColorField label={t('Pastille de réduction', 'Discount badge')} value={d.badgeBg} onChange={(badgeBg) => setD({ badgeBg })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label={t('Largeur', 'Width')} value={d.width} onChange={(e) => setD({ width: e.target.value as PopupDesign['width'] })} options={[{ value: 'sm', label: t('Étroite', 'Narrow') }, { value: 'md', label: t('Moyenne', 'Medium') }, { value: 'lg', label: t('Large', 'Wide') }]} />
              <Select label={t('Taille du titre', 'Title size')} value={d.titleSize} onChange={(e) => setD({ titleSize: e.target.value as PopupDesign['titleSize'] })} options={[{ value: 'sm', label: t('Petit', 'Small') }, { value: 'md', label: t('Moyen', 'Medium') }, { value: 'lg', label: t('Grand', 'Large') }]} />
              <Select label={t('Alignement du texte', 'Text alignment')} value={d.align} onChange={(e) => setD({ align: e.target.value as PopupDesign['align'] })} options={[{ value: 'center', label: t('Centré', 'Centered') }, { value: 'left', label: t('À gauche', 'Left') }]} />
              <Select label={t('Forme du bouton', 'Button shape')} value={d.btnShape} onChange={(e) => setD({ btnShape: e.target.value as PopupDesign['btnShape'] })} options={[{ value: 'rounded', label: t('Arrondi', 'Rounded') }, { value: 'pill', label: t('Pilule', 'Pill') }, { value: 'square', label: t('Carré', 'Square') }]} />
              <Select label={t('Animation d’ouverture', 'Opening animation')} value={d.animation} onChange={(e) => setD({ animation: e.target.value as PopupDesign['animation'] })} options={[{ value: 'slide', label: t('Glisse', 'Slide') }, { value: 'fade', label: t('Fondu', 'Fade') }, { value: 'zoom', label: t('Zoom', 'Zoom') }, { value: 'none', label: t('Aucune', 'None') }]} />
              <NumberField label={t('Arrondi des coins', 'Corner radius')} value={d.radius} onChange={(v) => setD({ radius: Math.min(40, Math.max(0, v ?? 18)) })} suffix="px" />
              <NumberField label={t('Assombrissement du fond', 'Background dimming')} value={d.overlay} onChange={(v) => setD({ overlay: Math.min(90, Math.max(0, v ?? 50)) })} suffix="%" />
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <Switch checked={d.showBadge} onChange={(showBadge) => setD({ showBadge })} label={t('Pastille de réduction', 'Discount badge')} />
              <Switch checked={d.showClose} onChange={(showClose) => setD({ showClose })} label={t('Croix de fermeture', 'Close button (X)')} />
              <Switch checked={d.showDismiss} onChange={(showDismiss) => setD({ showDismiss })} label={t('Lien « Non merci »', '"No thanks" link')} />
            </div>
            {!d.showClose && !d.showDismiss && <p className="text-[12px] text-amber-700 dark:text-amber-300">{t('Sans croix ni lien de refus, le visiteur ferme avec Échap ou en touchant le fond. Gardez au moins l’un des deux sur téléphone.', 'Without a close button or decline link, visitors close it with Esc or by tapping the background. Keep at least one of the two on phones.')}</p>}
            <Textarea label={t('CSS libre (avancé)', 'Custom CSS (advanced)')} optional rows={3} value={d.customCss ?? ''} maxLength={4000} onChange={(e) => setD({ customCss: e.target.value || undefined })} placeholder=".mkp-title { letter-spacing: -0.02em } .mkp-cta { text-transform: uppercase }" hint={t('Pour aller plus loin : classes .mkp-card, .mkp-title, .mkp-text, .mkp-cta, .mkp-badge, .mkp-img.', 'To go further: classes .mkp-card, .mkp-title, .mkp-text, .mkp-cta, .mkp-badge, .mkp-img.')} className="font-mono text-[12.5px]" />
          </Section>

          <Section title={t('Pour qui', 'Who sees it')} summary={`${p.devices === 'all' ? t('Téléphone et ordinateur', 'Phone and computer') : p.devices === 'mobile' ? t('Téléphone', 'Phone') : t('Ordinateur', 'Computer')} · ${t('une fois par', 'once per')} ${p.frequency === 'session' ? t('visite', 'visit') : p.frequency === 'day' ? t('jour', 'day') : p.frequency === 'week' ? t('semaine', 'week') : t('visiteur', 'visitor')} · ${p.scope === 'all' ? t('tous les produits', 'all products') : `${p.productIds.length} ${p.productIds.length > 1 ? t('produits', 'products') : t('produit', 'product')}`}`}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select label={t('Appareils', 'Devices')} value={p.devices} onChange={(e) => set({ devices: e.target.value as P['devices'] })} options={[{ value: 'all', label: t('Téléphone et ordinateur', 'Phone and computer') }, { value: 'mobile', label: t('Téléphone seulement', 'Phone only') }, { value: 'desktop', label: t('Ordinateur seulement', 'Computer only') }]} />
              <Select label={t('Pas plus d’une fois par', 'No more than once per')} value={p.frequency} onChange={(e) => set({ frequency: e.target.value as P['frequency'] })} options={[{ value: 'session', label: t('Visite', 'Visit') }, { value: 'day', label: t('Jour', 'Day') }, { value: 'week', label: t('Semaine', 'Week') }, { value: 'once', label: t('Une seule fois en tout', 'Only once ever') }]} />
            </div>
            <Segmented showLabel label={t('Produits', 'Products')} value={p.scope} onChange={(scope) => set({ scope })} options={[{ value: 'all', label: t('Tous les produits', 'All products') }, { value: 'selected', label: t('Produits choisis', 'Selected products') }]} />
            {p.scope === 'selected' && (
              <Field label={t('Produits concernés', 'Products included')} hint={t('Chaque produit peut aussi masquer toutes les popups (onglet Page de vente du produit).', 'Each product can also hide all popups (product Sales page tab).')}>
                <div className="flex flex-wrap gap-1.5">
                  {(products ?? []).map((x) => {
                    const on = p.productIds.includes(x.id)
                    return (
                      <button key={x.id} type="button" title={x.name} onClick={() => set({ productIds: on ? p.productIds.filter((i) => i !== x.id) : [...p.productIds, x.id] })} className={cx('max-w-full truncate rounded-full border px-3 py-1.5 text-[13px]', on ? 'border-accent bg-accent/10 font-medium' : 'border-line text-muted hover:text-fg')}>
                        {x.name.length > 34 ? `${x.name.slice(0, 32)}…` : x.name}
                      </button>
                    )
                  })}
                </div>
              </Field>
            )}
          </Section>
        </div>

        <div className="lg:sticky lg:top-0 lg:self-start">
          <PopupPreview popup={render} accent={accent} />
        </div>
      </div>
    </Dialog>
  )
}

/** Couleur de texte lisible sur la couleur de la boutique. */
const onAccent = (hex?: string) => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex ?? '')
  if (!m) return '#111111'
  const n = parseInt(m[1]!, 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.45 ? '#111111' : '#ffffff'
}

/** Page de test : le vrai rendu de la popup sur une fausse page de vente. */
function previewDoc(popup: RenderPopup, accent?: string) {
  const a = /^#[0-9a-f]{6}$/i.test(accent ?? '') ? accent! : '#f59e0b'
  const inner = popupInnerHtml(popup, POPUP_TEXTS.fr, { stage: popup.collectPhone && popup.promo ? 'phone' : 'code', dial: '229', cdText: popup.countdown !== 'none' ? '14 min 59 s' : undefined })
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{--accent:${a};--on-accent:${onAccent(a)};--page:#fff;--fg:#111827;--muted:#6b7280;--line:#e5e7eb;--radius-btn:12px}
html,body{margin:0;height:100%;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#fff;color:#111827}
.fake{max-width:1100px;margin:0 auto;padding:20px;display:grid;gap:14px}.fake i{display:block;border-radius:12px;background:#eceef1}
@media(min-width:768px){.fake{grid-template-columns:1.3fr 1fr}}
${POPUP_CSS}
</style></head><body><div class="fake"><i style="height:260px"></i><div style="display:grid;gap:12px"><i style="height:26px;width:80%"></i><i style="height:18px;width:45%"></i><i style="height:50px;background:${a}"></i><i style="height:120px"></i></div></div>
<div class="${popupRootClass(popup)} mkp-in" style="${popupRootStyle(popup)}">${inner}</div></body></html>`
}

function PopupPreview({ popup, accent }: { popup: RenderPopup; accent?: string }) {
  const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile')
  const [big, setBig] = useState(false)
  const doc = useMemo(() => previewDoc(popup, accent), [popup, accent])
  const size = device === 'mobile' ? { w: 390, h: 680 } : { w: 1280, h: 800 }
  const scale = 320 / size.w
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{t('Aperçu', 'Preview')}</p>
        <div className="flex items-center gap-1">
          <Segmented
            label={t('Appareil de l’aperçu', 'Preview device')}
            value={device}
            onChange={setDevice}
            options={[
              { value: 'mobile', label: <Smartphone className="size-4" aria-label={t('Téléphone', 'Phone')} /> },
              { value: 'desktop', label: <Monitor className="size-4" aria-label={t('Ordinateur', 'Computer')} /> },
            ]}
          />
          <button type="button" onClick={() => setBig(true)} className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-fg" title={t('Voir en grand', 'View larger')} aria-label={t('Voir en grand', 'View larger')}>
            <Maximize2 className="size-4" />
          </button>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-line bg-surface-2" style={{ width: 320, height: size.h * scale }}>
        <iframe title={t('Aperçu de la popup', 'Popup preview')} srcDoc={doc} sandbox="" style={{ width: size.w, height: size.h, transform: `scale(${scale})`, transformOrigin: '0 0', border: 0, pointerEvents: 'none' }} />
      </div>
      <p className="mt-1.5 text-[12px] text-muted">{device === 'mobile' ? t('Téléphone', 'Phone') : t('Ordinateur', 'Computer')}{t(' : exactement le rendu de la page de vente.', ': exactly how it looks on the sales page.')}</p>
      {big &&
        createPortal(
          <div className="fixed inset-0 z-[200] flex flex-col bg-black/80 p-3 sm:p-6" role="dialog" aria-label={t('Aperçu en grand', 'Large preview')}>
            <div className="mb-3 flex items-center justify-between gap-2 text-white">
              <Segmented
                label={t('Appareil de l’aperçu', 'Preview device')}
                value={device}
                onChange={setDevice}
                options={[
                  { value: 'mobile', label: t('Téléphone', 'Phone') },
                  { value: 'desktop', label: t('Ordinateur', 'Computer') },
                ]}
              />
              <button type="button" onClick={() => setBig(false)} className="rounded-full bg-white/15 p-2 hover:bg-white/25" aria-label={t('Fermer l’aperçu', 'Close preview')}>
                <X className="size-5" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center">
              <iframe title={t('Aperçu en grand', 'Large preview')} srcDoc={doc} sandbox="" className="h-full rounded-xl border-0 bg-white" style={{ width: device === 'mobile' ? 390 : '100%', maxHeight: device === 'mobile' ? 844 : undefined }} />
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
