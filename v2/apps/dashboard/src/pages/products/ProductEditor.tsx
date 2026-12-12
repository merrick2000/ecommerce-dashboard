import { productContentSchema, productInputSchema, type ProductType } from '@zuri/shared'
import { ArrowLeft, Box, Eye, FileDown, Rocket, Sparkles, Ticket } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useBeforeUnload, useBlocker, useLocation, useNavigate, useParams } from 'react-router'
import { ConfirmDialog } from '@/components/Dialog'
import { SaveBar } from '@/components/SaveBar'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, ErrorState, Segmented, Skeleton, CollapseAll } from '@/components/ui'
import { useCan, useCurrency, useCurrentStore, useMe, useStoreId } from '@/hooks/auth'
import { keys, useProduct, useSaveProduct } from '@/hooks/resources'
import { t } from '@/lib/i18n'
import { trackSeller } from '@/lib/sellerEvents'
import { api } from '@/lib/api'
import { productPreviewUrl } from '@/lib/storefront'
import { serverErrors, validate, type Errors } from '@/lib/form'
import type { Product } from '@/lib/types'
import { BundleSection, FunnelSection } from './editor/funnel'
import { CustomPageSection } from './editor/customPage'
import { newCtaId } from './editor/ctaSlot'
import { EMPTY_EVENT, EventSection } from './editor/event'
import { DeliverySection, GeneralSection, MediaSection, OffersSection, OrderFormSection, PaymentSection, SalesPageSection, type Form, type SectionProps } from './editor/sections'

type Tab = 'general' | 'page' | 'media' | 'delivery' | 'offers' | 'funnel' | 'payment'

const TABS: { id: Tab; label: string; physicalOnly?: boolean; match: (k: string) => boolean }[] = [
  { id: 'general', get label() { return t('Général', 'General') }, match: (k) => /^(name|isActive|price|compareAtPrice|costPrice|promo|currencyPrices|bundle)/.test(k) },
  { id: 'page', get label() { return t('Page de vente', 'Sales page') }, match: (k) => k === 'description' || (k.startsWith('content.') && !k.startsWith('content.gallery')) },
  { id: 'media', get label() { return t('Médias', 'Media') }, match: (k) => /^(coverImage|thumbnail|content\.gallery)/.test(k) },
  { id: 'delivery', get label() { return t('Livraison', 'Delivery') }, match: (k) => /^(delivery|sku|trackInventory|stock|weightGrams|variantLabel|variants)/.test(k) },
  { id: 'offers', get label() { return t('Offres', 'Offers') }, physicalOnly: true, match: (k) => k.startsWith('offers') },
  { id: 'funnel', get label() { return t('Tunnel', 'Funnel') }, match: (k) => k.startsWith('funnel') },
  { id: 'payment', get label() { return t('Paiement', 'Payment') }, match: (k) => /^(payment|externalProductId)/.test(k) },
]

/** Events: what the buyer receives, sent by Zuri on its own (nothing to upload). */
function TicketDeliveryNote() {
  return (
    <Card title={t('Envoi des billets', 'Ticket delivery')}>
      <ul className="space-y-2 text-sm text-muted">
        <li>{t('Dès le paiement, l’acheteur reçoit ses billets par email : un code par billet.', 'As soon as they pay, the buyer gets their tickets by email: one code per ticket.')}</li>
        <li>{t('Ses billets restent aussi sur sa page de commande, à montrer à l’entrée.', 'Their tickets also stay on their order page, to show at the entrance.')}</li>
        <li>{t('Rien à envoyer de votre côté.', 'Nothing to send on your side.')}</li>
      </ul>
    </Card>
  )
}

function emptyForm(type: ProductType, ticketing = false): Form {
  if (ticketing) return { ...emptyForm('digital'), delivery: null, trackInventory: true, stock: null, event: EMPTY_EVENT }
  return {
    type,
    name: '',
    isActive: false,
    description: '',
    price: 0,
    compareAtPrice: null,
    costPrice: null,
    currencyPrices: [],
    promo: { type: 'none', value: 0, display: 'strikethrough' },
    offers: [],
    coverImage: null,
    thumbnail: null,
    content: productContentSchema.parse({}),
    payment: { method: type === 'physical' ? 'cod' : 'native', integration: null },
    delivery: type === 'digital' ? { type: 'file', filePath: null } : null,
    externalProductId: null,
    category: null,
    sku: null,
    trackInventory: false,
    stock: null,
    allowBackorder: false,
    weightGrams: null,
    variantLabel: null,
    variants: [],
    bundle: null,
    funnel: null,
    event: null,
  }
}

function fromProduct(p: Product): Form {
  const content = productContentSchema.safeParse(p.content ?? {})
  // Tolère d'anciens produits dont le paiement n'a pas encore la forme { method, integration }.
  const payment = p.payment && 'method' in p.payment ? p.payment : emptyForm(p.type).payment
  return {
    type: p.type,
    name: p.name,
    isActive: p.isActive,
    description: p.description ?? '',
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    costPrice: p.costPrice ?? null,
    currencyPrices: p.currencyPrices ?? [],
    promo: p.promo ?? { type: 'none', value: 0, display: 'strikethrough' },
    offers: p.offers ?? [],
    coverImage: p.coverImage,
    thumbnail: p.thumbnail,
    // Chaque bouton de la description a un repère (pour le placer dans le texte par glisser-déposer).
    content: (() => {
      const c = content.success ? content.data : productContentSchema.parse({})
      return { ...c, descriptionCtas: c.descriptionCtas.map((x) => (x.id ? x : { ...x, id: newCtaId() })) }
    })(),
    payment,
    // Events: no file to deliver, the tickets are the delivery.
    delivery: p.type === 'digital' && !p.event ? (p.delivery ?? { type: 'file', filePath: null }) : null,
    externalProductId: p.externalProductId,
    category: p.category ?? null,
    sku: p.sku,
    trackInventory: p.trackInventory,
    stock: p.stock,
    allowBackorder: p.allowBackorder ?? false,
    weightGrams: p.weightGrams,
    variantLabel: p.variantLabel,
    variants: p.variants.map((v) => ({ id: v.id, name: v.name, sku: v.sku, price: v.price, costPrice: v.costPrice ?? null, stock: v.stock, isActive: v.isActive })),
    bundle: p.bundle ?? null,
    funnel: p.funnel ?? null,
    event: p.event ?? null,
  }
}

/** Nettoie l'état du formulaire avant validation (champs vides → null). */
/** Lien saisi sans « https:// » : complété ; vide : null. */
function normalizeUrl(u: string): string | null {
  const s = u.trim()
  if (!s) return null
  return /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s.replace(/^\/+/, '')}`
}

function toPayload(f: Form): Form {
  const video = f.content.video && f.content.video.url.trim() ? f.content.video : null
  // Détails facultatifs qui ne doivent jamais bloquer l'enregistrement :
  // bouton de remerciement sans lien = pas de bouton ; lignes de pack sans produit retirées.
  let funnel = f.funnel
  if (funnel?.thankYou) {
    const url = normalizeUrl(funnel.thankYou.buttonUrl)
    funnel = { ...funnel, thankYou: url ? { buttonLabel: funnel.thankYou.buttonLabel.trim() || t('Continuer', 'Continue'), buttonUrl: url } : null }
    if (!funnel.bump && !funnel.upsells.length && !funnel.thankYou) funnel = null
  }
  let bundle = f.bundle
  if (bundle) {
    const items = bundle.items.filter((i) => i.productId)
    bundle = items.length ? { ...bundle, items } : null
  }
  return {
    ...f,
    funnel,
    bundle,
    content: { ...f.content, video, features: f.content.features.filter((x) => x.trim()) },
    delivery: f.type === 'digital' && !f.event ? f.delivery : null,
    offers: f.type === 'physical' || f.event ? f.offers : [],
    payment: f.type === 'digital' && f.payment.method === 'cod' ? { method: 'native', integration: null } : f.payment,
  }
}

function Editor({ initial, productId }: { initial: Form; productId: string | null }) {
  const { data: me } = useMe()
  useEffect(() => {
    if (!productId) trackSeller('product_editor_open', storeId)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const storeId = useStoreId()
  const currency = useCurrency()
  const navigate = useNavigate()
  const toast = useToast()
  const save = useSaveProduct()
  const canEdit = useCan('products.edit')
  const storeKind = useCurrentStore().store?.kind ?? null
  const storeSlug = useCurrentStore().store?.slug ?? null
  const location = useLocation()
  const qc = useQueryClient()
  // Produit enregistré sans être en vente : on le rappelle tout de suite, avec la mise en vente en un clic.
  const [askActivate, setAskActivate] = useState(() => Boolean((location.state as { askActivate?: boolean } | null)?.askActivate))
  const [activating, setActivating] = useState(false)
  const activate = async () => {
    if (!productId) return
    setActivating(true)
    try {
      await api.patch(`/stores/${storeId}/products/${productId}/active`, { isActive: true })
      setForm((f) => ({ ...f, isActive: true }))
      setSaved((prev) => JSON.stringify({ ...(JSON.parse(prev) as Form), isActive: true }))
      setAskActivate(false)
      void qc.invalidateQueries({ queryKey: keys.products(storeId) })
      toast.success(t('Produit en vente : il est visible dans votre boutique et peut recevoir des commandes', 'Product on sale: it shows in your store and can receive orders'))
    } catch (e) {
      toast.error(e)
    } finally {
      setActivating(false)
    }
  }
  /** Aperçu dans un nouvel onglet : la dernière version enregistrée, produit actif ou non, hors statistiques. */
  const openPreview = async () => {
    if (!productId || !storeSlug) return
    // Onglet ouvert tout de suite (sinon le navigateur bloque la fenêtre ouverte après l'attente).
    const tab = window.open('about:blank', '_blank')
    try {
      const { token } = await api.get<{ token: string }>(`/stores/${storeId}/products/${productId}/preview`)
      const url = productPreviewUrl(storeSlug, productId, token)
      if (tab) tab.location.href = url
      else window.location.assign(url)
      if (dirty) toast.success(t('Aperçu ouvert : il montre la dernière version enregistrée. Enregistrez pour y voir vos modifications.', 'Preview opened: it shows the last saved version. Save to see your changes there.'))
    } catch (e) {
      tab?.close()
      toast.error(e)
    }
  }
  const [form, setForm] = useState<Form>(initial)
  const [saved, setSaved] = useState(() => JSON.stringify(initial))
  const [errors, setErrors] = useState<Errors>({})
  const [tab, setTab] = useState<Tab>('general')
  const leaving = useRef(false)
  // Lecture seule (closer…) : jamais « non enregistré », pas de blocage à la sortie.
  const dirty = canEdit && JSON.stringify(form) !== saved

  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname)
  useBeforeUnload((e) => {
    if (dirty) e.preventDefault()
  })

  const set = (patch: Partial<Form>) => setForm((f) => ({ ...f, ...patch }))
  const switchType = (type: ProductType) => {
    if (type === form.type) return
    set({
      type,
      delivery: type === 'digital' ? { type: 'file', filePath: null } : null,
      payment: type === 'digital' && form.payment.method === 'cod' ? { method: 'native', integration: null } : form.payment,
    })
    if (type === 'digital' && tab === 'offers') setTab('general')
  }

  const ticketing = Boolean(useCurrentStore().store?.ticketing)
  // Events store: everything about the event in the first tab; no delivery, offers, funnel or payment choice.
  const tabs = ticketing
    ? TABS.filter((x) => x.id !== 'payment').map((x) => (x.id === 'general' ? { ...x, label: t('Événement', 'Event'), match: (k: string) => /^(name|isActive|coverImage|event|trackInventory|stock|variants|price)/.test(k) } : x))
    : TABS.filter((x) => !x.physicalOnly || form.type === 'physical')
  const tabErrors = useMemo(() => {
    const keys = Object.keys(errors)
    return Object.fromEntries(tabs.map((x) => [x.id, keys.some(x.match)])) as Record<Tab, boolean>
  }, [errors, tabs])

  const submit = () => {
    // Limited seats: the number is required (no number would silently mean unlimited).
    if (ticketing && form.trackInventory && !form.variants.length && form.stock == null) {
      setErrors({ stock: t('Indiquez le nombre de places, ou désactivez « Nombre de places limité ».', 'Enter the number of seats, or turn off “Limited seats”.') })
      setTab('general')
      toast.error(t('Certains champs sont à corriger', 'Some fields need fixing'))
      return
    }
    const payload = toPayload(form)
    const v = validate(productInputSchema, payload)
    if (v.errors) {
      setErrors(v.errors)
      if (!productId) trackSeller('product_save_error', storeId, { message: `Champs à corriger : ${Object.keys(v.errors).slice(0, 5).join(', ')}`, fields: Object.keys(v.errors).slice(0, 20), where: 'formulaire' })
      const first = tabs.find((x) => Object.keys(v.errors).some(x.match))
      if (first) setTab(first.id)
      toast.error(t('Certains champs sont à corriger', 'Some fields need fixing'))
      return
    }
    setErrors({})
    save.mutate(
      { id: productId, body: v.data },
      {
        onSuccess: (p) => {
          const next = fromProduct(p)
          setForm(next)
          setSaved(JSON.stringify(next))
          toast.success(productId ? t('Produit enregistré', 'Product saved') : t('Produit créé', 'Product created'))
          setAskActivate(!p.isActive)
          if (!productId) {
            leaving.current = true
            navigate(`/stores/${storeId}/products/${p.id}`, { replace: true, state: { askActivate: !p.isActive } })
          }
        },
        onError: (err) => {
          if (!productId) trackSeller('product_save_error', storeId, { message: (err instanceof Error ? err.message : 'Erreur').slice(0, 280), where: 'serveur' })
          const fe = serverErrors(err)
          if (fe) {
            setErrors(fe)
            const first = tabs.find((x) => Object.keys(fe).some(x.match))
            if (first) setTab(first.id)
            toast.error(t('Le serveur a refusé certains champs', 'The server rejected some fields'))
          } else toast.error(err)
        },
      },
    )
  }

  // Ctrl/Cmd + S pour enregistrer.
  const submitRef = useRef(submit)
  submitRef.current = submit
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        submitRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const props: SectionProps = { form, set, errors, currency }

  return (
    <>
      <div className="mb-4">
        <Link to={`/stores/${storeId}/products`} className="mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
          <ArrowLeft className="size-4" /> {t('Produits', 'Products')}
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="min-w-0 truncate text-xl font-semibold tracking-tight sm:text-2xl">{form.name.trim() || (productId ? (ticketing ? t('Événement', 'Event') : t('Produit', 'Product')) : ticketing ? t('Nouvel événement', 'New event') : t('Nouveau produit', 'New product'))}</h1>
          <div className="flex items-center gap-2">
            {dirty && <Badge tone="amber">{t('Non enregistré', 'Unsaved')}</Badge>}
            {!canEdit && <Badge>{t('Lecture seule', 'Read only')}</Badge>}
            {productId && storeSlug && (
              <Button onClick={() => void openPreview()} title={t('Voir la page comme vos clients, même si le produit n’est pas en vente', 'See the page as your customers do, even if the product is not on sale')}>
                <Eye className="size-4" /> <span className="hidden sm:inline">{t('Aperçu', 'Preview')}</span>
              </Button>
            )}
            <div className={canEdit ? 'hidden sm:block' : 'hidden'}>
              <Button variant="primary" onClick={submit} loading={save.isPending}>
                {t('Enregistrer', 'Save')}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {askActivate && productId && canEdit && !form.isActive && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3" role="status">
          <Rocket className="size-5 shrink-0 text-accent" aria-hidden />
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-semibold">{t('Votre produit est enregistré, mais pas encore en vente.', 'Your product is saved, but not on sale yet.')}</span>{' '}
            <span className="text-muted">{t('Il n’apparaît pas dans votre boutique et ne peut pas recevoir de commandes.', 'It does not show in your store and cannot receive orders.')}</span>
          </p>
          <div className="flex gap-2">
            <Button variant="primary" size="sm" loading={activating} onClick={() => void activate()}>
              {t('Mettre en vente', 'Put on sale')}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setAskActivate(false)}>
              {t('Plus tard', 'Later')}
            </Button>
          </div>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        {/* Le type suit la boutique ; le sélecteur n'apparaît que pour un ancien produit d'un autre type. */}
        {storeKind && form.type === storeKind ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[13px] text-muted">
            {ticketing ? <Ticket className="size-4" /> : form.type === 'physical' ? <Box className="size-4" /> : <FileDown className="size-4" />} {ticketing ? t('Événement', 'Event') : form.type === 'physical' ? t('Produit physique', 'Physical product') : t('Produit digital', 'Digital product')}
          </span>
        ) : (
        <Segmented
          label={t('Type de produit', 'Product type')}
          value={form.type}
          onChange={switchType}
          options={[
            {
              value: 'physical',
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <Box className="size-4" /> {t('Physique', 'Physical')}
                </span>
              ),
            },
            {
              value: 'digital',
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <FileDown className="size-4" /> Digital
                </span>
              ),
            },
          ]}
        />
        )}
        {/* Import IA depuis un lien : seulement pour les comptes qui y ont accès (super admin ou ouvert par lui). */}
        {!productId && me?.features.urlImport && (
          <Link to={`/stores/${storeId}/products/import/url`} className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/5 px-3 py-1 text-[13px] font-medium text-fg hover:border-accent">
            <Sparkles className="size-4 text-accent" /> {t('Importer depuis un lien avec l’IA', 'Import from a link with AI')}
          </Link>
        )}
      </div>

      <div className="scrollbar-none sticky top-14 z-20 -mx-4 mb-4 overflow-x-auto border-b border-line bg-bg/95 px-4 backdrop-blur sm:mx-0 sm:px-0 lg:top-0" role="tablist" aria-label={t('Sections', 'Sections')}>
        <div className="flex w-max gap-1">
          {tabs.map((x) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={tab === x.id}
              onClick={() => setTab(x.id)}
              className={cx('relative px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors', tab === x.id ? 'text-fg' : 'text-muted hover:text-fg')}
            >
              {x.label}
              {tabErrors[x.id] && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-red-500 align-middle" aria-label={t('contient des erreurs', 'has errors')} />}
              {tab === x.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent" />}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel">
        <CollapseAll className="mb-2" />
        {tab === 'general' && (
          <div className="space-y-4">
            {ticketing ? (
              <EventSection {...props} />
            ) : (
              <>
                <GeneralSection {...props} />
                <BundleSection {...props} productId={productId} />
              </>
            )}
          </div>
        )}
        {tab === 'page' && (
          <div className="space-y-4">
            <CustomPageSection {...props} productId={productId} saved={!dirty} />
            <SalesPageSection {...props} />
          </div>
        )}
        {tab === 'media' && <MediaSection {...props} />}
        {tab === 'delivery' && (ticketing ? <TicketDeliveryNote /> : <DeliverySection {...props} />)}
        {tab === 'offers' && (form.type === 'physical' || ticketing) && <OffersSection {...props} />}
        {tab === 'funnel' && <FunnelSection {...props} productId={productId} />}
        {tab === 'payment' && (
          <>
            <PaymentSection {...props} />
            <OrderFormSection {...props} />
          </>
        )}
      </div>

      {/* Enregistrer sans remonter : barre collée en bas dès qu'il y a des modifications (toujours visible sur mobile). */}
      {canEdit && <SaveBar dirty={dirty} saving={save.isPending} onSave={submit} onDiscard={() => setForm(JSON.parse(saved) as Form)} label={dirty ? t('Enregistrer', 'Save') : t('Enregistré', 'Saved')} />}

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
        title={t('Quitter sans enregistrer ?', 'Leave without saving?')}
        message={t('Vos modifications seront perdues.', 'Your changes will be lost.')}
        confirmLabel={t('Quitter', 'Leave')}
        danger
      />
    </>
  )
}

export default function ProductEditor() {
  const { productId } = useParams()
  const id = productId ?? null
  const { data, error, isPending, refetch } = useProduct(id)
  const { store } = useCurrentStore()

  // Nouveau produit : du type de la boutique (une boutique vend du physique OU du digital).
  if (id === null) return <Editor key="new" initial={emptyForm(store?.kind ?? 'physical', Boolean(store?.ticketing))} productId={null} />
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending)
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    )
  return <Editor key={data.id} initial={fromProduct(data)} productId={data.id} />
}
