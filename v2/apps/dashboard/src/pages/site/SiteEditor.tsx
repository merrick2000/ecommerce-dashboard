/**
 * Store site editor (beta): the home page as a list of sections, the logo, a live preview of the draft,
 * and publishing. The draft is saved automatically; customers only see what is published.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, BadgeCheck, BookOpen, ChevronDown, CircleHelp, Copy, ExternalLink, Eye, EyeOff, GalleryHorizontal, LayoutGrid, Monitor, Package, Plus, Smartphone, Star, Trash2, Type, Video, type LucideIcon } from 'lucide-react'
import { SITE_FEATURE_ICONS, siteSectionSchema, type SiteSection, type SiteSectionType, type StoreSite } from '@zuri/shared'
import { Badge, Button, Card, Checkbox, cx, ErrorState, Input, PageHeader, Segmented, Skeleton, Switch, Textarea } from '@/components/ui'
import { ConfirmDialog, Dialog } from '@/components/Dialog'
import { Select } from '@/components/Select'
import { DragHandle, draggingClass, useSortable } from '@/components/Sortable'
import { useToast } from '@/components/Toast'
import { useCurrentStore, useStoreId } from '@/hooks/auth'
import { useProducts } from '@/hooks/resources'
import { api } from '@/lib/api'
import { dateTime } from '@/lib/format'
import { t } from '@/lib/i18n'
import { storefrontUrl } from '@/lib/storefront'
import { ImageUpload } from '@/pages/products/editor/fields'

const RichText = lazy(() => import('@/pages/products/editor/RichText'))

type SiteData = { draft: StoreSite; published: StoreSite | null; publishedAt: string | null; updatedAt: string | null; preview: { token: string; expiresAt: string } }

const SECTION_INFO: Record<SiteSectionType, { icon: LucideIcon; label: () => string; description: () => string }> = {
  slideshow: { icon: GalleryHorizontal, label: () => t('Diaporama', 'Slideshow'), description: () => t('De grands visuels qui défilent, avec un titre et un bouton.', 'Large pictures that slide, with a title and a button.') },
  video: { icon: Video, label: () => t('Vidéo', 'Video'), description: () => t('Une vidéo YouTube, Vimeo ou un fichier, chargée seulement au clic.', 'A YouTube, Vimeo or file video, loaded only on click.') },
  products: { icon: Package, label: () => t('Produits', 'Products'), description: () => t('Tout le catalogue, une catégorie ou une sélection, en grille ou en carrousel.', 'The whole catalog, a category or a selection, as a grid or a carousel.') },
  categories: { icon: LayoutGrid, label: () => t('Catégories', 'Categories'), description: () => t('Des tuiles avec image qui mènent à chaque catégorie.', 'Picture tiles leading to each category.') },
  imageText: { icon: BookOpen, label: () => t('Univers de marque', 'Brand story'), description: () => t('Un texte mis en forme à côté d’une image : votre histoire, votre concept.', 'Formatted text next to a picture: your story, your concept.') },
  richText: { icon: Type, label: () => t('Texte libre', 'Free text'), description: () => t('Du texte, des liens et des boutons (WhatsApp, téléchargement…).', 'Text, links and buttons (WhatsApp, download…).') },
  testimonials: { icon: Star, label: () => t('Avis clients', 'Customer reviews'), description: () => t('Les avis 4 et 5 étoiles déjà saisis sur vos produits.', 'The 4 and 5 star reviews already on your products.') },
  faq: { icon: CircleHelp, label: () => t('Questions fréquentes', 'FAQ'), description: () => t('Questions et réponses qui s’ouvrent au clic.', 'Questions and answers that open on click.') },
  features: { icon: BadgeCheck, label: () => t('Atouts', 'Highlights'), description: () => t('3 ou 4 points forts avec une icône : livraison, paiement sécurisé…', '3 or 4 strengths with an icon: delivery, secure payment…') },
}

const ICON_LABEL: Record<(typeof SITE_FEATURE_ICONS)[number], () => string> = {
  truck: () => t('Livraison', 'Delivery'),
  shield: () => t('Sécurité', 'Security'),
  refresh: () => t('Retour, échange', 'Returns'),
  chat: () => t('Discussion', 'Chat'),
  star: () => t('Étoile', 'Star'),
  gift: () => t('Cadeau', 'Gift'),
  clock: () => t('Horloge', 'Clock'),
  leaf: () => t('Naturel', 'Natural'),
  heart: () => t('Cœur', 'Heart'),
  phone: () => t('Téléphone', 'Phone'),
}

const newId = () => Math.random().toString(36).slice(2, 10)

/** A new section with sensible content, so the preview shows something right away. */
function makeSection(type: SiteSectionType): SiteSection {
  const base = { id: newId(), type }
  switch (type) {
    case 'slideshow':
      return siteSectionSchema.parse({ ...base, slides: [{}] })
    case 'faq':
      return siteSectionSchema.parse({ ...base, title: t('Questions fréquentes', 'Frequently asked questions'), items: [{ q: '', a: '' }] })
    case 'features':
      return siteSectionSchema.parse({
        ...base,
        items: [
          { icon: 'truck', title: t('Livraison rapide', 'Fast delivery'), text: '' },
          { icon: 'shield', title: t('Paiement sécurisé', 'Secure payment'), text: '' },
          { icon: 'chat', title: t('Service client à l’écoute', 'Helpful customer service'), text: '' },
        ],
      })
    case 'imageText':
      return siteSectionSchema.parse({ ...base, title: t('Notre histoire', 'Our story') })
    case 'testimonials':
      return siteSectionSchema.parse({ ...base, title: t('Ils nous font confiance', 'What our customers say') })
    default:
      return siteSectionSchema.parse(base)
  }
}

/** One line under the section name, so the list reads without opening anything. */
function summaryOf(s: SiteSection): string {
  switch (s.type) {
    case 'slideshow':
      return t(`${s.slides.filter((x) => x.image).length} visuel(s)`, `${s.slides.filter((x) => x.image).length} picture(s)`)
    case 'video':
      return s.url ? s.title || s.url : t('Aucune vidéo', 'No video')
    case 'products':
      return s.title || (s.source === 'all' ? t('Tous les produits', 'All products') : s.source === 'category' ? s.category || t('Choisir une catégorie', 'Pick a category') : t(`${s.productIds.length} produit(s) choisi(s)`, `${s.productIds.length} product(s) picked`))
    case 'categories':
      return s.items.length ? t(`${s.items.length} catégorie(s)`, `${s.items.length} category(ies)`) : t('Toutes les catégories', 'All categories')
    case 'faq':
      return t(`${s.items.filter((i) => i.q).length} question(s)`, `${s.items.filter((i) => i.q).length} question(s)`)
    case 'features':
      return s.items.map((i) => i.title).filter(Boolean).join(', ') || t('Aucun atout', 'No highlight')
    default:
      return s.title || ''
  }
}

export default function SiteEditor() {
  const storeId = useStoreId()
  const { store } = useCurrentStore()
  const toast = useToast()
  const qc = useQueryClient()
  const key = ['store', storeId, 'site']
  const q = useQuery({ queryKey: key, queryFn: () => api.get<SiteData>(`/stores/${storeId}/site`), retry: false })
  const [site, setSite] = useState<StoreSite | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [mobilePreview, setMobilePreview] = useState(false)
  const [confirm, setConfirm] = useState<'discard' | 'unpublish' | null>(null)
  const [reload, setReload] = useState(0)
  const [saving, setSaving] = useState<'idle' | 'pending' | 'saving' | 'error'>('idle')

  useEffect(() => {
    if (q.data && !site) setSite(q.data.draft)
  }, [q.data, site])

  const save = useMutation({
    mutationFn: (body: StoreSite) => api.put<Omit<SiteData, 'preview'>>(`/stores/${storeId}/site`, body),
    onSuccess: (data) => {
      qc.setQueryData<SiteData>(key, (old) => (old ? { ...old, ...data } : old))
      setSaving('idle')
      setReload((n) => n + 1)
    },
    onError: (e) => {
      setSaving('error')
      toast.error(e)
    },
  })
  // Automatic save, shortly after the last change.
  const first = useRef(true)
  useEffect(() => {
    if (!site) return
    if (first.current) {
      first.current = false
      return
    }
    setSaving('pending')
    const h = setTimeout(() => {
      setSaving('saving')
      save.mutate(site)
    }, 700)
    return () => clearTimeout(h)
  }, [site]) // eslint-disable-line react-hooks/exhaustive-deps

  const action = useMutation({
    mutationFn: (what: 'publish' | 'unpublish' | 'discard') => api.post<Omit<SiteData, 'preview'>>(`/stores/${storeId}/site/${what}`),
    onSuccess: (data, what) => {
      qc.setQueryData<SiteData>(key, (old) => (old ? { ...old, ...data } : old))
      if (what === 'discard') {
        first.current = true
        setSite(data.draft)
        setReload((n) => n + 1)
      }
      setConfirm(null)
      toast.success(what === 'publish' ? t('Publié : vos clients voient la nouvelle page d’accueil (une minute environ).', 'Published: your customers see the new home page (about a minute).') : what === 'unpublish' ? t('Votre boutique a retrouvé sa page d’accueil classique.', 'Your store is back to its classic home page.') : t('Modifications annulées', 'Changes discarded'))
    },
    onError: (e) => toast.error(e),
  })

  const products = useProducts()
  const productList = useMemo(() => (products.data ?? []).filter((p) => p.isActive), [products.data])
  const categories = useMemo(() => [...new Set(productList.map((p) => p.category).filter((c): c is string => !!c))].sort(), [productList])

  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  if (!site || !q.data || !store) return <Skeleton className="h-96" />

  const data = q.data
  const sections = site.home.sections
  const setSections = (next: SiteSection[]) => setSite({ ...site, home: { sections: next } })
  const update = (id: string, patch: Partial<SiteSection>) => setSections(sections.map((s) => (s.id === id ? ({ ...s, ...patch } as SiteSection) : s)))
  const unpublished = saving === 'idle' && JSON.stringify(data.draft) !== JSON.stringify(data.published)
  const previewUrl = `${storefrontUrl(store.slug)}/?site_preview=${encodeURIComponent(data.preview.token)}&v=${reload}`
  const status = saving === 'pending' || saving === 'saving' ? t('Enregistrement…', 'Saving…') : saving === 'error' ? t('Non enregistré', 'Not saved') : t('Brouillon enregistré', 'Draft saved')

  const preview = (
    <iframe key={device} title={t('Aperçu de la page d’accueil', 'Home page preview')} src={previewUrl} className={cx('h-full w-full rounded-xl border border-line bg-white', device === 'mobile' && 'mx-auto max-w-[390px]')} />
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-2">
            {t('Site de la boutique', 'Store site')} <Badge tone="amber">{t('Bêta', 'Beta')}</Badge>
          </span>
        }
        description={t('Composez votre page d’accueil avec des sections. Vos changements sont enregistrés en brouillon : vos clients ne les voient qu’une fois publiés.', 'Build your home page from sections. Changes are saved as a draft: customers only see them once published.')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] text-muted" aria-live="polite">
              {status}
            </span>
            <a className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:underline" href={storefrontUrl(store.slug)} target="_blank" rel="noopener noreferrer">
              {t('Voir la boutique', 'View store')} <ExternalLink className="size-3.5" />
            </a>
            <Button variant="primary" onClick={() => action.mutate('publish')} disabled={!unpublished && !!data.published} loading={action.isPending && action.variables === 'publish'}>
              {data.published ? (unpublished ? t('Publier les changements', 'Publish changes') : t('À jour', 'Up to date')) : t('Publier', 'Publish')}
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
        {data.published ? (
          <span>{t(`En ligne depuis le ${dateTime(data.publishedAt!)}`, `Live since ${dateTime(data.publishedAt!)}`)}</span>
        ) : (
          <span>{t('Pas encore publié : vos clients voient la page d’accueil classique.', 'Not published yet: customers see the classic home page.')}</span>
        )}
        {unpublished && data.published && (
          <button type="button" className="font-medium text-fg underline-offset-2 hover:underline" onClick={() => setConfirm('discard')}>
            {t('Annuler les changements non publiés', 'Discard unpublished changes')}
          </button>
        )}
        {data.published && (
          <button type="button" className="font-medium text-fg underline-offset-2 hover:underline" onClick={() => setConfirm('unpublish')}>
            {t('Revenir à la page classique', 'Back to the classic page')}
          </button>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <Card collapsible defaultOpen={false} title={t('Logo', 'Logo')} summary={site.logo ? t('Logo ajouté', 'Logo added') : t('Nom de la boutique en texte', 'Store name as text')} description={t('Affiché en haut de chaque page. Sans logo, le nom de la boutique apparaît en texte.', 'Shown at the top of every page. Without a logo, the store name appears as text.')}>
            <div className="space-y-3">
              <ImageUpload value={site.logo} onChange={(v) => setSite({ ...site, logo: v })} preset="thumbnail" label={t('Logo (PNG transparent ou WebP)', 'Logo (transparent PNG or WebP)')} />
              {site.logo && (
                <Segmented
                  showLabel
                  label={t('Taille', 'Size')}
                  value={String(site.logoHeight)}
                  onChange={(v) => setSite({ ...site, logoHeight: Number(v) })}
                  options={[
                    { value: '32', label: t('Petit', 'Small') },
                    { value: '40', label: t('Moyen', 'Medium') },
                    { value: '56', label: t('Grand', 'Large') },
                  ]}
                />
              )}
            </div>
          </Card>

          <Card title={t('Sections de la page d’accueil', 'Home page sections')} description={t('Glissez pour changer l’ordre. L’œil masque une section sans la supprimer.', 'Drag to reorder. The eye hides a section without deleting it.')}>
            <SectionList sections={sections} setSections={setSections} open={open} setOpen={setOpen} update={update} productList={productList} categories={categories} />
            <Button className="mt-3 w-full" onClick={() => setAdding(true)} disabled={sections.length >= 30}>
              <Plus className="size-4" /> {t('Ajouter une section', 'Add a section')}
            </Button>
          </Card>
        </div>

        <div className="hidden min-w-0 lg:block">
          <div className="sticky top-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium">{t('Aperçu du brouillon', 'Draft preview')}</p>
              <Segmented
                label={t('Écran', 'Screen')}
                value={device}
                onChange={setDevice}
                options={[
                  { value: 'desktop', label: <Monitor className="size-4" aria-label={t('Ordinateur', 'Computer')} /> },
                  { value: 'mobile', label: <Smartphone className="size-4" aria-label={t('Téléphone', 'Phone')} /> },
                ]}
              />
            </div>
            <div className="h-[calc(100vh-150px)] min-h-[480px]">{preview}</div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-20 z-30 flex justify-center lg:hidden">
        <Button variant="primary" className="shadow-lg" onClick={() => setMobilePreview(true)}>
          <Eye className="size-4" /> {t('Aperçu', 'Preview')}
        </Button>
      </div>
      <Dialog open={mobilePreview} onClose={() => setMobilePreview(false)} title={t('Aperçu du brouillon', 'Draft preview')} size="xl">
        <div className="h-[70vh]">{mobilePreview && <iframe title={t('Aperçu de la page d’accueil', 'Home page preview')} src={previewUrl} className="h-full w-full rounded-xl border border-line bg-white" />}</div>
      </Dialog>

      <Dialog open={adding} onClose={() => setAdding(false)} title={t('Ajouter une section', 'Add a section')} size="lg">
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(SECTION_INFO) as SiteSectionType[]).map((type) => {
            const info = SECTION_INFO[type]
            const Icon = info.icon
            return (
              <button
                key={type}
                type="button"
                className="flex items-start gap-3 rounded-xl border border-line p-3 text-left transition hover:border-accent hover:bg-accent/5"
                onClick={() => {
                  const s = makeSection(type)
                  setSections([...sections, s])
                  setOpen(s.id)
                  setAdding(false)
                }}
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-accent" />
                <span>
                  <span className="block text-sm font-semibold">{info.label()}</span>
                  <span className="block text-[12.5px] text-muted">{info.description()}</span>
                </span>
              </button>
            )
          })}
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirm === 'discard'}
        onClose={() => setConfirm(null)}
        onConfirm={() => action.mutate('discard')}
        loading={action.isPending}
        title={t('Annuler les changements ?', 'Discard changes?')}
        message={t('Le brouillon revient à la version en ligne. Les changements non publiés seront perdus.', 'The draft goes back to the live version. Unpublished changes will be lost.')}
        confirmLabel={t('Annuler les changements', 'Discard changes')}
        danger
      />
      <ConfirmDialog
        open={confirm === 'unpublish'}
        onClose={() => setConfirm(null)}
        onConfirm={() => action.mutate('unpublish')}
        loading={action.isPending}
        title={t('Revenir à la page classique ?', 'Back to the classic page?')}
        message={t('Vos clients reverront la liste de vos produits comme avant. Votre travail reste en brouillon, vous pourrez le republier.', 'Customers will see your product list as before. Your work stays as a draft and can be published again.')}
        confirmLabel={t('Revenir à la page classique', 'Back to the classic page')}
      />
    </div>
  )
}

type ListProps = {
  sections: SiteSection[]
  setSections: (s: SiteSection[]) => void
  open: string | null
  setOpen: (id: string | null) => void
  update: (id: string, patch: Partial<SiteSection>) => void
  productList: { id: string; name: string; category?: string | null }[]
  categories: string[]
}

function SectionList({ sections, setSections, open, setOpen, update, productList, categories }: ListProps) {
  const sort = useSortable(sections, setSections)
  if (!sections.length) return <p className="rounded-xl border border-dashed border-line p-4 text-center text-sm text-muted">{t('Aucune section : ajoutez-en une pour commencer.', 'No section: add one to start.')}</p>
  return (
    <ul ref={sort.listRef} className={cx('space-y-2', sort.dragging && 'select-none')}>
      {sections.map((s, i) => {
        const info = SECTION_INFO[s.type]
        const Icon = info.icon
        const isOpen = open === s.id
        return (
          <li key={s.id} {...sort.itemProps(i)} className={cx('rounded-xl border border-line bg-surface', sort.dragIndex === i && draggingClass, !s.visible && 'opacity-60')}>
            <div className="flex items-center gap-2 p-2">
              <DragHandle {...sort.handleProps(i, info.label())} />
              <button type="button" className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}>
                <Icon className="size-4 shrink-0 text-accent" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{info.label()}</span>
                  <span className="block truncate text-[12px] text-muted">{summaryOf(s) || ' '}</span>
                </span>
              </button>
              <button type="button" className="rounded-lg p-1.5 text-muted hover:bg-line/50 hover:text-fg" onClick={() => update(s.id, { visible: !s.visible })} aria-label={s.visible ? t('Masquer la section', 'Hide section') : t('Afficher la section', 'Show section')}>
                {s.visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
              <button type="button" className="rounded-lg p-1.5 text-muted hover:bg-line/50 hover:text-fg" onClick={() => setOpen(isOpen ? null : s.id)} aria-label={isOpen ? t('Replier', 'Collapse') : t('Modifier', 'Edit')}>
                <ChevronDown className={cx('size-4 transition', isOpen && 'rotate-180')} />
              </button>
            </div>
            {isOpen && (
              <div className="space-y-4 border-t border-line bg-page p-3">
                <SectionEditor s={s} update={(patch) => update(s.id, patch)} productList={productList} categories={categories} />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <Segmented
                    label={t('Écrans', 'Screens')}
                    value={s.device}
                    onChange={(v) => update(s.id, { device: v })}
                    options={[
                      { value: 'all', label: t('Partout', 'All') },
                      { value: 'mobile', label: t('Téléphone', 'Phone') },
                      { value: 'desktop', label: t('Ordinateur', 'Computer') },
                    ]}
                  />
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => setSections([...sections.slice(0, i + 1), { ...structuredClone(s), id: newId() }, ...sections.slice(i + 1)])} aria-label={t('Dupliquer', 'Duplicate')}>
                      <Copy className="size-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setSections(sections.filter((x) => x.id !== s.id))} aria-label={t('Supprimer', 'Delete')}>
                      <Trash2 className="size-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** Link field with suggestions: home, catalog, categories, products, or any web address. */
function LinkInput({ value, onChange, productList, categories, label }: { value: string; onChange: (v: string) => void; productList: ListProps['productList']; categories: string[]; label?: string }) {
  const id = useMemo(() => `links-${newId()}`, [])
  return (
    <>
      <Input
        label={label ?? t('Lien du bouton', 'Button link')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        list={id}
        placeholder="/p/... ou https://..."
        hint={t('Choisissez dans la liste ou collez une adresse (https://, WhatsApp wa.me, tel:).', 'Pick from the list or paste an address (https://, WhatsApp wa.me, tel:).')}
      />
      <datalist id={id}>
        <option value="/">{t('Accueil', 'Home')}</option>
        <option value="/#catalogue">{t('Tous les produits', 'All products')}</option>
        {categories.map((c) => (
          <option key={c} value={`/?cat=${encodeURIComponent(c)}#catalogue`}>
            {t(`Catégorie : ${c}`, `Category: ${c}`)}
          </option>
        ))}
        {productList.map((p) => (
          <option key={p.id} value={`/p/${p.id}`}>
            {p.name}
          </option>
        ))}
      </datalist>
    </>
  )
}

function Rich({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Suspense fallback={<Skeleton className="h-40" />}>
      <RichText label={label} value={value} onChange={onChange} actions />
    </Suspense>
  )
}

function Mover({ index, count, onMove, onRemove, removeLabel }: { index: number; count: number; onMove: (to: number) => void; onRemove: () => void; removeLabel: string }) {
  return (
    <div className="flex gap-1">
      <Button size="sm" variant="ghost" disabled={index === 0} onClick={() => onMove(index - 1)} aria-label={t('Monter', 'Move up')}>
        <ArrowUp className="size-4" />
      </Button>
      <Button size="sm" variant="ghost" disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label={t('Descendre', 'Move down')}>
        <ArrowDown className="size-4" />
      </Button>
      <Button size="sm" variant="ghost" onClick={onRemove} aria-label={removeLabel}>
        <Trash2 className="size-4 text-red-600" />
      </Button>
    </div>
  )
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list]
  const [it] = next.splice(from, 1)
  next.splice(to, 0, it!)
  return next
}

function Group({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-xl border border-line p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-semibold">{title}</p>
        {actions}
      </div>
      {children}
    </div>
  )
}

function SectionEditor({ s, update, productList, categories }: { s: SiteSection; update: (patch: Partial<SiteSection>) => void; productList: ListProps['productList']; categories: string[] }) {
  const title = <Input label={t('Titre', 'Title')} optional value={'title' in s ? s.title : ''} onChange={(e) => update({ title: e.target.value } as Partial<SiteSection>)} maxLength={120} />
  switch (s.type) {
    case 'slideshow':
      return (
        <div className="space-y-3">
          {s.slides.map((sl, i) => {
            const set = (patch: Partial<typeof sl>) => update({ slides: s.slides.map((x, k) => (k === i ? { ...x, ...patch } : x)) })
            return (
              <Group key={i} title={t(`Visuel ${i + 1}`, `Picture ${i + 1}`)} actions={<Mover index={i} count={s.slides.length} onMove={(to) => update({ slides: move(s.slides, i, to) })} onRemove={() => update({ slides: s.slides.filter((_, k) => k !== i) })} removeLabel={t('Retirer ce visuel', 'Remove this picture')} />}>
                <ImageUpload value={sl.image} onChange={(v) => set({ image: v })} preset="cover" aspect="video" label={t('Image (format paysage)', 'Picture (landscape)')} />
                <ImageUpload value={sl.imageMobile} onChange={(v) => set({ imageMobile: v })} preset="cover" label={t('Image pour téléphone (facultatif, format portrait ou carré)', 'Phone picture (optional, portrait or square)')} />
                <Input label={t('Titre', 'Title')} optional value={sl.title} onChange={(e) => set({ title: e.target.value })} maxLength={120} />
                <Textarea label={t('Texte', 'Text')} optional value={sl.text} onChange={(e) => set({ text: e.target.value })} maxLength={300} rows={2} />
                <Input label={t('Texte du bouton', 'Button text')} optional value={sl.button.label} onChange={(e) => set({ button: { ...sl.button, label: e.target.value } })} maxLength={60} placeholder={t('Découvrir', 'Discover')} />
                {sl.button.label && <LinkInput value={sl.button.link} onChange={(v) => set({ button: { ...sl.button, link: v } })} productList={productList} categories={categories} />}
              </Group>
            )
          })}
          {s.slides.length < 6 && (
            <Button size="sm" onClick={() => update({ slides: [...s.slides, { image: null, imageMobile: null, title: '', text: '', button: { label: '', link: '' } }] })}>
              <Plus className="size-4" /> {t('Ajouter un visuel', 'Add a picture')}
            </Button>
          )}
          <Segmented
            showLabel
            label={t('Hauteur', 'Height')}
            value={s.height}
            onChange={(v) => update({ height: v })}
            options={[
              { value: 'small', label: t('Basse', 'Low') },
              { value: 'medium', label: t('Moyenne', 'Medium') },
              { value: 'large', label: t('Haute', 'Tall') },
            ]}
          />
          <Switch label={t('Défilement automatique', 'Autoplay')} checked={s.autoplay} onChange={(v) => update({ autoplay: v })} />
        </div>
      )
    case 'video':
      return (
        <div className="space-y-3">
          <Input label={t('Adresse de la vidéo', 'Video address')} value={s.url} onChange={(e) => update({ url: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." hint={t('YouTube, Vimeo, ou un lien direct vers un fichier .mp4.', 'YouTube, Vimeo, or a direct link to an .mp4 file.')} />
          {title}
          <Textarea label={t('Texte', 'Text')} optional value={s.text} onChange={(e) => update({ text: e.target.value })} maxLength={500} rows={2} />
          <ImageUpload value={s.cover} onChange={(v) => update({ cover: v })} preset="cover" aspect="video" label={t('Image de couverture (facultatif)', 'Cover picture (optional)')} hint={t('Pour YouTube, l’image de la vidéo est prise par défaut.', 'For YouTube, the video picture is used by default.')} />
        </div>
      )
    case 'products':
      return (
        <div className="space-y-3">
          {title}
          <Segmented
            showLabel
            label={t('Produits affichés', 'Products shown')}
            value={s.source}
            onChange={(v) => update({ source: v })}
            options={[
              { value: 'all', label: t('Tous', 'All') },
              { value: 'category', label: t('Une catégorie', 'A category') },
              { value: 'pick', label: t('Mon choix', 'My pick') },
            ]}
          />
          {s.source === 'category' &&
            (categories.length ? (
              <Select label={t('Catégorie', 'Category')} value={s.category} onChange={(e) => update({ category: e.target.value })} options={categories.map((c) => ({ value: c, label: c }))} placeholder={t('Choisir', 'Choose')} />
            ) : (
              <p className="text-[13px] text-muted">{t('Aucune catégorie : ajoutez une catégorie à vos produits pour l’utiliser ici.', 'No category: add a category to your products to use it here.')}</p>
            ))}
          {s.source === 'pick' && (
            <div className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-line p-2">
              {productList.map((p) => {
                const on = s.productIds.includes(p.id)
                return <Checkbox key={p.id} checked={on} onChange={(v) => update({ productIds: v ? [...s.productIds, p.id] : s.productIds.filter((x) => x !== p.id) })} label={p.name} />
              })}
              {!productList.length && <p className="p-2 text-[13px] text-muted">{t('Aucun produit en ligne.', 'No live product.')}</p>}
            </div>
          )}
          <Segmented
            showLabel
            label={t('Présentation', 'Layout')}
            value={s.layout}
            onChange={(v) => update({ layout: v })}
            options={[
              { value: 'grid', label: t('Grille', 'Grid') },
              { value: 'carousel', label: t('Carrousel', 'Carousel') },
            ]}
          />
          <Input label={t('Nombre maximum', 'Maximum number')} type="number" min={0} max={48} value={String(s.limit)} onChange={(e) => update({ limit: Math.max(0, Math.min(48, Number(e.target.value) || 0)) })} hint={t('0 : tous. « Tous » en grille sans limite affiche aussi les filtres par catégorie.', '0: all. "All" as a grid with no limit also shows the category filters.')} />
        </div>
      )
    case 'categories':
      return (
        <div className="space-y-3">
          {title}
          {!categories.length && <p className="text-[13px] text-muted">{t('Aucune catégorie : ajoutez une catégorie à vos produits pour utiliser cette section.', 'No category: add a category to your products to use this section.')}</p>}
          <p className="text-[12.5px] text-muted">{t('Sans sélection, toutes les catégories s’affichent avec l’image d’un de leurs produits.', 'With nothing selected, every category shows with one of its product pictures.')}</p>
          {categories.map((c) => {
            const item = s.items.find((i) => i.category === c)
            return (
              <Group key={c} title={c} actions={<Checkbox checked={!!item} onChange={(v) => update({ items: v ? [...s.items, { category: c, image: null }] : s.items.filter((i) => i.category !== c) })} label={t('Afficher', 'Show')} />}>
                {item && <ImageUpload value={item.image} onChange={(v) => update({ items: s.items.map((i) => (i.category === c ? { ...i, image: v } : i)) })} preset="thumbnail" label={t('Image (facultatif)', 'Picture (optional)')} />}
              </Group>
            )
          })}
        </div>
      )
    case 'imageText':
      return (
        <div className="space-y-3">
          {title}
          <Rich label={t('Texte', 'Text')} value={s.html} onChange={(v) => update({ html: v })} />
          <ImageUpload value={s.image} onChange={(v) => update({ image: v })} preset="content" label={t('Image', 'Picture')} />
          {s.image && (
            <Segmented
              showLabel
              label={t('Image sur ordinateur', 'Picture on computers')}
              value={s.imagePosition}
              onChange={(v) => update({ imagePosition: v })}
              options={[
                { value: 'left', label: t('À gauche', 'Left') },
                { value: 'right', label: t('À droite', 'Right') },
              ]}
            />
          )}
          <Input label={t('Texte du bouton', 'Button text')} optional value={s.button.label} onChange={(e) => update({ button: { ...s.button, label: e.target.value } })} maxLength={60} />
          {s.button.label && <LinkInput value={s.button.link} onChange={(v) => update({ button: { ...s.button, link: v } })} productList={productList} categories={categories} />}
        </div>
      )
    case 'richText':
      return (
        <div className="space-y-3">
          {title}
          <Rich label={t('Texte', 'Text')} value={s.html} onChange={(v) => update({ html: v })} />
          <Segmented
            showLabel
            label={t('Alignement', 'Alignment')}
            value={s.align}
            onChange={(v) => update({ align: v })}
            options={[
              { value: 'left', label: t('À gauche', 'Left') },
              { value: 'center', label: t('Centré', 'Centered') },
            ]}
          />
        </div>
      )
    case 'testimonials':
      return (
        <div className="space-y-3">
          {title}
          <Input label={t('Nombre d’avis', 'Number of reviews')} type="number" min={1} max={12} value={String(s.limit)} onChange={(e) => update({ limit: Math.max(1, Math.min(12, Number(e.target.value) || 1)) })} />
          <p className="text-[12.5px] text-muted">{t('Les avis 4 et 5 étoiles saisis dans vos produits (partie Avis clients). La section reste cachée tant qu’il n’y en a aucun.', 'The 4 and 5 star reviews entered on your products (Customer reviews part). The section stays hidden while there are none.')}</p>
        </div>
      )
    case 'faq':
      return (
        <div className="space-y-3">
          {title}
          {s.items.map((it, i) => (
            <Group key={i} title={t(`Question ${i + 1}`, `Question ${i + 1}`)} actions={<Mover index={i} count={s.items.length} onMove={(to) => update({ items: move(s.items, i, to) })} onRemove={() => update({ items: s.items.filter((_, k) => k !== i) })} removeLabel={t('Retirer la question', 'Remove question')} />}>
              <Input label={t('Question', 'Question')} value={it.q} onChange={(e) => update({ items: s.items.map((x, k) => (k === i ? { ...x, q: e.target.value } : x)) })} maxLength={200} />
              <Textarea label={t('Réponse', 'Answer')} value={it.a} onChange={(e) => update({ items: s.items.map((x, k) => (k === i ? { ...x, a: e.target.value } : x)) })} maxLength={2000} rows={3} />
            </Group>
          ))}
          {s.items.length < 30 && (
            <Button size="sm" onClick={() => update({ items: [...s.items, { q: '', a: '' }] })}>
              <Plus className="size-4" /> {t('Ajouter une question', 'Add a question')}
            </Button>
          )}
        </div>
      )
    case 'features':
      return (
        <div className="space-y-3">
          {title}
          {s.items.map((it, i) => (
            <Group key={i} title={t(`Atout ${i + 1}`, `Highlight ${i + 1}`)} actions={<Mover index={i} count={s.items.length} onMove={(to) => update({ items: move(s.items, i, to) })} onRemove={() => update({ items: s.items.filter((_, k) => k !== i) })} removeLabel={t('Retirer l’atout', 'Remove highlight')} />}>
              <Select label={t('Icône', 'Icon')} value={it.icon} onChange={(e) => update({ items: s.items.map((x, k) => (k === i ? { ...x, icon: e.target.value as typeof it.icon } : x)) })} options={SITE_FEATURE_ICONS.map((ic) => ({ value: ic, label: ICON_LABEL[ic]() }))} />
              <Input label={t('Titre', 'Title')} value={it.title} onChange={(e) => update({ items: s.items.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)) })} maxLength={80} />
              <Input label={t('Texte', 'Text')} optional value={it.text} onChange={(e) => update({ items: s.items.map((x, k) => (k === i ? { ...x, text: e.target.value } : x)) })} maxLength={200} />
            </Group>
          ))}
          {s.items.length < 4 && (
            <Button size="sm" onClick={() => update({ items: [...s.items, { icon: 'star', title: '', text: '' }] })}>
              <Plus className="size-4" /> {t('Ajouter un atout', 'Add a highlight')}
            </Button>
          )}
        </div>
      )
    default:
      return null
  }
}
