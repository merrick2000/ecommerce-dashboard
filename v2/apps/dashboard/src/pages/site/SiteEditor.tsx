/**
 * Store site editor (beta): pages (home, shop, contact, cart, categories, the seller's pages) made of sections,
 * menus, logo, a live preview of the draft, and publishing. The draft is saved automatically; customers only
 * see what is published.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate } from 'react-router'
import { ExternalLink, Eye, FileText, House, LayoutGrid, Mail, MessageSquareHeart, Monitor, Plus, ShoppingBag, ShoppingCart, Smartphone, Trash2 } from 'lucide-react'
import { categorySlug, defaultSiteHeader, SITE_FONT_FAMILY, SITE_FONTS, type SiteFont, type SiteHeader, type SiteLinkTarget, type SiteNavItem, type SitePage, type SiteSection, type SiteSectionType, type StoreSite } from '@zuri/shared'
import { Badge, Button, Card, cx, ErrorState, Input, PageHeader, Segmented, Skeleton, Switch, Textarea } from '@/components/ui'
import { ConfirmDialog, Dialog } from '@/components/Dialog'
import { Select } from '@/components/Select'
import { DragHandle, draggingClass, useSortable } from '@/components/Sortable'
import { useToast } from '@/components/Toast'
import { useCurrentStore, useStoreId } from '@/hooks/auth'
import { useProducts } from '@/hooks/resources'
import { api } from '@/lib/api'
import { dateTime } from '@/lib/format'
import { t } from '@/lib/i18n'
import { platformStoreUrl, storefrontUrl } from '@/lib/storefront'
import { ImageUpload } from '@/pages/products/editor/fields'
import { Group, makeSection, Mover, move, newId, SECTION_INFO, SectionList, SiteLinksContext, type ListProps, type SiteData } from './sections'

type PageKey = 'home' | 'shop' | 'contact' | 'cart' | 'collections' | `page:${string}`
type Tab = 'pages' | 'menu' | 'identity'

/** Address part typed by the seller, cleaned as they type: lowercase, dashes, no accents. */
const slugify = (v: string) =>
  v
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-/, '')
    .slice(0, 60)

const SYSTEM_LABEL = { shop: () => t('Boutique', 'Shop'), contact: () => t('Contact', 'Contact'), cart: () => t('Panier', 'Cart') }

/** Store path of a page of the site (for the preview and the address shown to the seller). */
function pagePath(site: StoreSite, key: PageKey, firstCategory: string | null): string {
  if (key === 'home') return '/'
  if (key === 'shop' || key === 'contact' || key === 'cart') return `/${site.system[key].slug}`
  if (key === 'collections') return firstCategory ? `/${site.system.collections.slug}/${categorySlug(firstCategory)}` : `/${site.system.shop.slug}`
  const page = site.pages.find((p) => `page:${p.id}` === key)
  return page ? `/pages/${page.slug}` : '/'
}

export default function SiteEditor() {
  const storeId = useStoreId()
  const { store } = useCurrentStore()
  const toast = useToast()
  const qc = useQueryClient()
  const key = ['store', storeId, 'site']
  const q = useQuery({ queryKey: key, queryFn: () => api.get<SiteData>(`/stores/${storeId}/site`), retry: false })
  const [site, setSite] = useState<StoreSite | null>(null)
  const [tab, setTab] = useState<Tab>('pages')
  const [current, setCurrent] = useState<PageKey>('home')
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
      toast.success(what === 'publish' ? t('Publié : vos clients voient le nouveau site (une minute environ).', 'Published: your customers see the new site (about a minute).') : what === 'unpublish' ? t('Votre boutique a retrouvé sa page d’accueil classique.', 'Your store is back to its classic home page.') : t('Modifications annulées', 'Changes discarded'))
    },
    onError: (e) => toast.error(e),
  })

  const products = useProducts()
  const productList = useMemo(() => (products.data ?? []).filter((p) => p.isActive), [products.data])
  const categories = useMemo(() => [...new Set(productList.map((p) => p.category).filter((c): c is string => !!c))].sort(), [productList])
  // Pages offered in the link fields of the sections.
  const links = useMemo(() => {
    if (!site) return []
    return [
      { value: '/', label: t('Accueil', 'Home') },
      { value: `/${site.system.shop.slug}`, label: site.system.shop.title || SYSTEM_LABEL.shop() },
      { value: `/${site.system.contact.slug}`, label: site.system.contact.title || SYSTEM_LABEL.contact() },
      { value: `/${site.system.cart.slug}`, label: site.system.cart.title || SYSTEM_LABEL.cart() },
      ...site.pages.map((p) => ({ value: `/pages/${p.slug}`, label: p.title })),
      ...categories.map((c) => ({ value: `/${site.system.collections.slug}/${categorySlug(c)}`, label: t(`Catégorie : ${c}`, `Category: ${c}`) })),
    ]
  }, [site, categories])

  // No beta access (yet): the presentation page explains it and holds the sign-up button when it is open.
  if (q.isError && (q.error as { code?: string }).code === 'site_beta_closed') return <Navigate to={`/stores/${storeId}/beta`} replace />
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  if (!site || !q.data || !store) return <Skeleton className="h-96" />

  const data = q.data
  const unpublished = saving === 'idle' && JSON.stringify(data.draft) !== JSON.stringify(data.published)
  const path = pagePath(site, tab === 'pages' ? current : 'home', categories[0] ?? null)
  const previewUrl = `${platformStoreUrl(store.slug)}${path === '/' ? '/' : path}?site_preview=${encodeURIComponent(data.preview.token)}&v=${reload}`
  const status = saving === 'pending' || saving === 'saving' ? t('Enregistrement…', 'Saving…') : saving === 'error' ? t('Non enregistré', 'Not saved') : t('Brouillon enregistré', 'Draft saved')
  const preview = <iframe key={`${device}-${path}`} title={t('Aperçu du site', 'Site preview')} src={previewUrl} className={cx('h-full w-full rounded-xl border border-line bg-white', device === 'mobile' && 'mx-auto block max-w-[390px]')} />

  return (
    <SiteLinksContext value={links}>
      <div className="space-y-5">
        <PageHeader
          title={
            <span className="flex flex-wrap items-center gap-2">
              {t('Site de la boutique', 'Store site')} <Badge tone="amber">{t('Bêta', 'Beta')}</Badge>
            </span>
          }
          description={t('Composez vos pages avec des sections et réglez votre menu. Vos changements sont enregistrés en brouillon : vos clients ne les voient qu’une fois publiés.', 'Build your pages from sections and set your menu. Changes are saved as a draft: customers only see them once published.')}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-muted" aria-live="polite">
                {status}
              </span>
              <FeedbackButton storeId={store.id} page={tab} />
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
          {data.published ? <span>{t(`En ligne depuis le ${dateTime(data.publishedAt!)}`, `Live since ${dateTime(data.publishedAt!)}`)}</span> : <span>{t('Pas encore publié : vos clients voient la page d’accueil classique.', 'Not published yet: customers see the classic home page.')}</span>}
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

        {!data.published && !data.updatedAt && (
          <div className="rounded-xl border border-accent/40 bg-accent/5 p-4 text-sm">
            <p className="font-semibold">{t('Bienvenue dans la bêta du site de votre boutique', 'Welcome to the store site beta')}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">
              <li>{t('Ajoutez votre logo et choisissez votre style dans Apparence.', 'Add your logo and pick your style in Look.')}</li>
              <li>{t('Composez l’accueil avec des sections : diaporama, vidéo, univers de marque…', 'Build the home page from sections: slideshow, video, brand story…')}</li>
              <li>{t('Créez vos pages et réglez le menu, puis publiez quand tout vous plaît.', 'Create your pages and set the menu, then publish when you like it.')}</li>
            </ol>
            <p className="mt-2 text-[12.5px] text-muted">{t('Une idée ou un souci ? Écrivez-nous : vos retours décident de la suite.', 'An idea or an issue? Write to us: your feedback shapes what comes next.')}</p>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-4">
            <Segmented
              label={t('Partie du site', 'Site part')}
              className="w-full"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'pages', label: t('Pages', 'Pages') },
                { value: 'menu', label: t('Menu', 'Menu') },
                { value: 'identity', label: t('Apparence', 'Look') },
              ]}
            />
            {tab === 'pages' && <PagesPanel site={site} setSite={setSite} current={current} setCurrent={setCurrent} productList={productList} categories={categories} storeHost={storefrontUrl(store.slug).replace(/^https?:\/\//, '')} />}
            {tab === 'menu' && <MenuPanel site={site} setSite={setSite} productList={productList} categories={categories} />}
            {tab === 'identity' && (
              <Card title={t('Logo', 'Logo')} description={t('Affiché en haut de chaque page. Sans logo, le nom de la boutique apparaît en texte.', 'Shown at the top of every page. Without a logo, the store name appears as text.')}>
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
            )}
            {tab === 'identity' && <ThemeCard site={site} setSite={setSite} />}
          </div>

          <div className="hidden min-w-0 lg:block">
            <div className="sticky top-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate text-[13px] font-medium">
                  {t('Aperçu du brouillon', 'Draft preview')} <span className="font-normal text-muted">{path}</span>
                </p>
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
          <div className="h-[70vh]">{mobilePreview && <iframe title={t('Aperçu du site', 'Site preview')} src={previewUrl} className="h-full w-full rounded-xl border border-line bg-white" />}</div>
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
          message={t('Vos clients reverront la liste de vos produits comme avant, sans les autres pages. Votre travail reste en brouillon, vous pourrez le republier.', 'Customers will see your product list as before, without the other pages. Your work stays as a draft and can be published again.')}
          confirmLabel={t('Revenir à la page classique', 'Back to the classic page')}
        />
      </div>
    </SiteLinksContext>
  )
}

/** Sections of one page, with the "add a section" dialog. */
function PageSections({ sections, setSections, productList, categories }: { sections: SiteSection[]; setSections: (s: SiteSection[]) => void; productList: ListProps['productList']; categories: string[] }) {
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const update = (id: string, patch: Partial<SiteSection>) => setSections(sections.map((s) => (s.id === id ? ({ ...s, ...patch } as SiteSection) : s)))
  return (
    <>
      <SectionList sections={sections} setSections={setSections} open={open} setOpen={setOpen} update={update} productList={productList} categories={categories} />
      <Button className="mt-3 w-full" onClick={() => setAdding(true)} disabled={sections.length >= 30}>
        <Plus className="size-4" /> {t('Ajouter une section', 'Add a section')}
      </Button>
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
    </>
  )
}

function SlugField({ label, prefix, value, onChange, host }: { label: string; prefix: string; value: string; onChange: (v: string) => void; host: string }) {
  return <Input label={label} value={value} onChange={(e) => onChange(slugify(e.target.value))} maxLength={60} hint={`${host}${prefix}${value || '…'}`} />
}

function PagesPanel({ site, setSite, current, setCurrent, productList, categories, storeHost }: { site: StoreSite; setSite: (s: StoreSite) => void; current: PageKey; setCurrent: (k: PageKey) => void; productList: ListProps['productList']; categories: string[]; storeHost: string }) {
  const [removing, setRemoving] = useState<SitePage | null>(null)
  const homePage = site.homePageId ? site.pages.find((p) => p.id === site.homePageId) : null
  const setSystem = <K extends 'shop' | 'contact' | 'cart'>(k: K, patch: Partial<StoreSite['system'][K]>) => setSite({ ...site, system: { ...site.system, [k]: { ...site.system[k], ...patch } } })
  const setPage = (id: string, patch: Partial<SitePage>) => setSite({ ...site, pages: site.pages.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
  const addPage = () => {
    const taken = new Set(site.pages.map((p) => p.slug))
    let n = site.pages.length + 1
    while (taken.has(`page-${n}`)) n++
    const page: SitePage = { id: newId(), slug: `page-${n}`, title: t(`Nouvelle page ${n}`, `New page ${n}`), seoTitle: '', seoDescription: '', sections: [makeSection('richText')] }
    setSite({ ...site, pages: [...site.pages, page] })
    setCurrent(`page:${page.id}`)
  }
  const rows: { key: PageKey; icon: typeof House; label: string; sub: string }[] = [
    { key: 'home', icon: House, label: t('Accueil', 'Home'), sub: homePage ? t(`Affiche « ${homePage.title} »`, `Shows "${homePage.title}"`) : '/' },
    { key: 'shop', icon: ShoppingBag, label: site.system.shop.title || SYSTEM_LABEL.shop(), sub: `/${site.system.shop.slug}` },
    { key: 'contact', icon: Mail, label: site.system.contact.title || SYSTEM_LABEL.contact(), sub: `/${site.system.contact.slug}` },
    { key: 'cart', icon: ShoppingCart, label: site.system.cart.title || SYSTEM_LABEL.cart(), sub: `/${site.system.cart.slug}` },
    { key: 'collections', icon: LayoutGrid, label: t('Catégories', 'Categories'), sub: `/${site.system.collections.slug}/…` },
    ...site.pages.map((p) => ({ key: `page:${p.id}` as PageKey, icon: FileText, label: p.title, sub: `/pages/${p.slug}` })),
  ]
  const page = current.startsWith('page:') ? site.pages.find((p) => `page:${p.id}` === current) : null

  return (
    <div className="space-y-4">
      <Card title={t('Pages', 'Pages')} description={t('Les pages connues de Zuri, puis les vôtres. Choisissez celle à modifier.', 'Pages Zuri knows, then yours. Pick the one to edit.')}>
        <ul className="space-y-1">
          {rows.map((r) => {
            const Icon = r.icon
            return (
              <li key={r.key}>
                <button type="button" onClick={() => setCurrent(r.key)} className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition', current === r.key ? 'bg-accent/10 ring-1 ring-accent' : 'hover:bg-surface')} aria-current={current === r.key ? 'true' : undefined}>
                  <Icon className="size-4 shrink-0 text-accent" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{r.label}</span>
                    <span className="block truncate text-[12px] text-muted">{r.sub}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <Button className="mt-3 w-full" onClick={addPage} disabled={site.pages.length >= 30}>
          <Plus className="size-4" /> {t('Nouvelle page', 'New page')}
        </Button>
      </Card>

      {current === 'home' && (
        <Card title={t('Accueil', 'Home')} description={homePage ? undefined : t('Glissez pour changer l’ordre. L’œil masque une section sans la supprimer.', 'Drag to reorder. The eye hides a section without deleting it.')}>
          {homePage ? (
            <div className="space-y-3 text-sm">
              <p>{t(`Votre page « ${homePage.title} » sert de page d’accueil.`, `Your page "${homePage.title}" is used as the home page.`)}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setCurrent(`page:${homePage.id}`)}>
                  {t('Modifier cette page', 'Edit this page')}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setSite({ ...site, homePageId: null })}>
                  {t('Revenir aux sections d’accueil', 'Back to the home sections')}
                </Button>
              </div>
            </div>
          ) : (
            <PageSections sections={site.home.sections} setSections={(s) => setSite({ ...site, home: { sections: s } })} productList={productList} categories={categories} />
          )}
        </Card>
      )}

      {(current === 'shop' || current === 'contact') && (
        <Card title={site.system[current].title || SYSTEM_LABEL[current]()} description={current === 'shop' ? t('Tous vos produits avec les filtres par catégorie. Les sections s’affichent au-dessus.', 'All your products with category filters. Sections show above them.') : t('Vos coordonnées (WhatsApp, téléphone, email de la boutique). Les sections s’affichent en dessous.', 'Your contact details (store WhatsApp, phone, email). Sections show below them.')}>
          <div className="space-y-3">
            <Input label={t('Titre de la page', 'Page title')} optional value={site.system[current].title} onChange={(e) => setSystem(current, { title: e.target.value })} maxLength={80} placeholder={SYSTEM_LABEL[current]()} />
            <SlugField label={t('Adresse', 'Address')} prefix="/" value={site.system[current].slug} onChange={(v) => setSystem(current, { slug: v })} host={storeHost} />
            <PageSections sections={site.system[current].sections} setSections={(s) => setSystem(current, { sections: s })} productList={productList} categories={categories} />
          </div>
        </Card>
      )}

      {current === 'cart' && (
        <Card title={site.system.cart.title || SYSTEM_LABEL.cart()} description={t('La liste des produits ajoutés et le bouton pour commander. Elle n’apparaît que si le panier est activé dans Page de vente.', 'The list of added products and the order button. It only shows when the cart is turned on in Sales page.')}>
          <div className="space-y-3">
            <Input label={t('Titre de la page', 'Page title')} optional value={site.system.cart.title} onChange={(e) => setSystem('cart', { title: e.target.value })} maxLength={80} placeholder={SYSTEM_LABEL.cart()} />
            <SlugField label={t('Adresse', 'Address')} prefix="/" value={site.system.cart.slug} onChange={(v) => setSystem('cart', { slug: v })} host={storeHost} />
          </div>
        </Card>
      )}

      {current === 'collections' && (
        <Card title={t('Pages de catégorie', 'Category pages')} description={t('Une page par catégorie de produits, créée automatiquement. Ajoutez une bannière et un court texte si vous le souhaitez.', 'One page per product category, created automatically. Add a banner and a short text if you like.')}>
          <div className="space-y-3">
            <SlugField label={t('Début de l’adresse', 'Address start')} prefix="/" value={site.system.collections.slug} onChange={(v) => setSite({ ...site, system: { ...site.system, collections: { slug: v } } })} host={storeHost} />
            {!categories.length && <p className="text-[13px] text-muted">{t('Aucune catégorie : ajoutez une catégorie à vos produits pour avoir des pages de catégorie.', 'No category: add a category to your products to get category pages.')}</p>}
            {categories.map((c) => {
              const banner = site.collections.find((x) => x.category === c) ?? { category: c, image: null, text: '' }
              const set = (patch: Partial<typeof banner>) => setSite({ ...site, collections: [...site.collections.filter((x) => x.category !== c), { ...banner, ...patch }] })
              return (
                <Group key={c} title={c}>
                  <p className="text-[12px] text-muted">{`${storeHost}/${site.system.collections.slug}/${categorySlug(c)}`}</p>
                  <ImageUpload value={banner.image} onChange={(v) => set({ image: v })} preset="cover" aspect="video" label={t('Bannière (facultatif)', 'Banner (optional)')} />
                  <Textarea label={t('Texte', 'Text')} optional value={banner.text} onChange={(e) => set({ text: e.target.value })} maxLength={500} rows={2} />
                </Group>
              )
            })}
          </div>
        </Card>
      )}

      {page && (
        <Card title={page.title || t('Page', 'Page')}>
          <div className="space-y-3">
            <Input label={t('Titre de la page', 'Page title')} value={page.title} onChange={(e) => setPage(page.id, { title: e.target.value })} maxLength={80} />
            <SlugField label={t('Adresse', 'Address')} prefix="/pages/" value={page.slug} onChange={(v) => setPage(page.id, { slug: v })} host={storeHost} />
            <Switch label={t('Utiliser comme page d’accueil', 'Use as home page')} description={t('Pratique pour une page de lancement ou une promo. Vous pourrez revenir à l’accueil habituel à tout moment.', 'Handy for a launch or promo page. You can go back to the usual home page anytime.')} checked={site.homePageId === page.id} onChange={(v) => setSite({ ...site, homePageId: v ? page.id : null })} />
            <details className="rounded-xl border border-line p-3">
              <summary className="cursor-pointer text-[13px] font-medium">{t('Google (facultatif)', 'Google (optional)')}</summary>
              <div className="mt-3 space-y-3">
                <Input label={t('Titre pour Google', 'Title for Google')} optional value={page.seoTitle} onChange={(e) => setPage(page.id, { seoTitle: e.target.value })} maxLength={80} />
                <Textarea label={t('Description pour Google', 'Description for Google')} optional value={page.seoDescription} onChange={(e) => setPage(page.id, { seoDescription: e.target.value })} maxLength={200} rows={2} />
              </div>
            </details>
            <PageSections sections={page.sections} setSections={(s) => setPage(page.id, { sections: s })} productList={productList} categories={categories} />
            <div className="border-t border-line pt-3">
              <Button size="sm" variant="ghost" onClick={() => setRemoving(page)}>
                <Trash2 className="size-4 text-red-600" /> {t('Supprimer la page', 'Delete page')}
              </Button>
            </div>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return
          setSite({ ...site, pages: site.pages.filter((p) => p.id !== removing.id), homePageId: site.homePageId === removing.id ? null : site.homePageId })
          setCurrent('home')
          setRemoving(null)
        }}
        title={t('Supprimer cette page ?', 'Delete this page?')}
        message={t('Les liens du menu vers cette page disparaîtront. Rien n’est en ligne avant la publication.', 'Menu links to this page will disappear. Nothing goes live before publishing.')}
        confirmLabel={t('Supprimer', 'Delete')}
        danger
      />
    </div>
  )
}

/** Where a menu entry leads: a page Zuri knows, a category, one of the seller's pages, a product, or a web address. */
function TargetPicker({ value, onChange, site, productList, categories }: { value: SiteLinkTarget; onChange: (v: SiteLinkTarget) => void; site: StoreSite; productList: ListProps['productList']; categories: string[] }) {
  const kinds: { value: SiteLinkTarget['kind']; label: string }[] = [
    { value: 'home', label: t('Accueil', 'Home') },
    { value: 'shop', label: site.system.shop.title || SYSTEM_LABEL.shop() },
    { value: 'contact', label: site.system.contact.title || SYSTEM_LABEL.contact() },
    { value: 'cart', label: site.system.cart.title || SYSTEM_LABEL.cart() },
    { value: 'collection', label: t('Une catégorie', 'A category') },
    { value: 'page', label: t('Une de mes pages', 'One of my pages') },
    { value: 'product', label: t('Un produit', 'A product') },
    { value: 'url', label: t('Lien externe', 'Outside link') },
  ]
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Select label={t('Mène vers', 'Leads to')} value={value.kind} onChange={(e) => onChange({ kind: e.target.value as SiteLinkTarget['kind'], ref: '' })} options={kinds} />
      {value.kind === 'collection' && <Select label={t('Catégorie', 'Category')} value={value.ref} onChange={(e) => onChange({ ...value, ref: e.target.value })} options={categories.map((c) => ({ value: c, label: c }))} placeholder={t('Choisir', 'Choose')} />}
      {value.kind === 'page' && <Select label={t('Page', 'Page')} value={value.ref} onChange={(e) => onChange({ ...value, ref: e.target.value })} options={site.pages.map((p) => ({ value: p.id, label: p.title }))} placeholder={site.pages.length ? t('Choisir', 'Choose') : t('Aucune page', 'No page')} />}
      {value.kind === 'product' && <Select label={t('Produit', 'Product')} value={value.ref} onChange={(e) => onChange({ ...value, ref: e.target.value })} options={productList.map((p) => ({ value: p.id, label: p.name }))} placeholder={t('Choisir', 'Choose')} />}
      {value.kind === 'url' && <Input label={t('Adresse', 'Address')} value={value.ref} onChange={(e) => onChange({ ...value, ref: e.target.value.trim() })} placeholder="https://wa.me/..." />}
    </div>
  )
}

type Leaf = Omit<SiteNavItem, 'children'>

function LinkRow({ item, onChange, site, productList, categories, actions }: { item: Leaf; onChange: (v: Leaf) => void; site: StoreSite; productList: ListProps['productList']; categories: string[]; actions: ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-end gap-2">
        <Input wrapClass="min-w-0 flex-1" label={t('Texte du lien', 'Link text')} optional value={item.label} onChange={(e) => onChange({ ...item, label: e.target.value })} maxLength={60} placeholder={t('Nom de la page', 'Page name')} />
        {actions}
      </div>
      <TargetPicker value={item.target} onChange={(target) => onChange({ ...item, target })} site={site} productList={productList} categories={categories} />
    </div>
  )
}

function MenuPanel({ site, setSite, productList, categories }: { site: StoreSite; setSite: (s: StoreSite) => void; productList: ListProps['productList']; categories: string[] }) {
  const header = site.nav.header
  const setHeader = (h: SiteNavItem[]) => setSite({ ...site, nav: { ...site.nav, header: h } })
  const footer = site.nav.footer
  const setFooter = (f: StoreSite['nav']['footer']) => setSite({ ...site, nav: { ...site.nav, footer: f } })
  const sort = useSortable(header, setHeader)
  const newLeaf = (): Leaf => ({ id: newId(), label: '', target: { kind: 'home', ref: '' } })
  return (
    <div className="space-y-4">
      <HeaderCard site={site} setSite={setSite} />
      <CartCard site={site} setSite={setSite} />
      <AnnouncementCard site={site} setSite={setSite} productList={productList} categories={categories} />
      <Card collapsible id="site-menu-links" title={t('Liens du menu', 'Menu links')} summary={t(`${header.length} lien${header.length > 1 ? 's' : ''}`, `${header.length} link${header.length > 1 ? 's' : ''}`)} description={t('Les liens en haut de chaque page. Glissez pour changer l’ordre. Un texte vide reprend le nom de la page.', 'Links at the top of every page. Drag to reorder. An empty text uses the page name.')}>
        <ul ref={sort.listRef} className={cx('space-y-2', sort.dragging && 'select-none')}>
          {header.map((n, i) => (
            <li key={n.id} {...sort.itemProps(i)} className={cx('space-y-3 rounded-xl border border-line bg-surface p-3', sort.dragIndex === i && draggingClass)}>
              <div className="flex gap-2">
                <DragHandle {...sort.handleProps(i, n.label || t('Lien', 'Link'))} className="mt-7" />
                <div className="min-w-0 flex-1">
                  <LinkRow
                    item={n}
                    onChange={(v) => setHeader(header.map((x) => (x.id === n.id ? { ...x, ...v } : x)))}
                    site={site}
                    productList={productList}
                    categories={categories}
                    actions={
                      <Button size="sm" variant="ghost" onClick={() => setHeader(header.filter((x) => x.id !== n.id))} aria-label={t('Retirer le lien', 'Remove link')}>
                        <Trash2 className="size-4 text-red-600" />
                      </Button>
                    }
                  />
                </div>
              </div>
              {n.children.map((c, k) => (
                <div key={c.id} className="ml-6 rounded-xl border border-line bg-page p-3">
                  <LinkRow
                    item={c}
                    onChange={(v) => setHeader(header.map((x) => (x.id === n.id ? { ...x, children: x.children.map((y) => (y.id === c.id ? v : y)) } : x)))}
                    site={site}
                    productList={productList}
                    categories={categories}
                    actions={<Mover index={k} count={n.children.length} onMove={(to) => setHeader(header.map((x) => (x.id === n.id ? { ...x, children: move(x.children, k, to) } : x)))} onRemove={() => setHeader(header.map((x) => (x.id === n.id ? { ...x, children: x.children.filter((y) => y.id !== c.id) } : x)))} removeLabel={t('Retirer le sous-lien', 'Remove sub-link')} />}
                  />
                </div>
              ))}
              {n.children.length < 10 && (
                <Button size="sm" variant="ghost" className="ml-6" onClick={() => setHeader(header.map((x) => (x.id === n.id ? { ...x, children: [...x.children, newLeaf()] } : x)))}>
                  <Plus className="size-4" /> {t('Ajouter un sous-lien', 'Add a sub-link')}
                </Button>
              )}
            </li>
          ))}
        </ul>
        <Button className="mt-3 w-full" onClick={() => setHeader([...header, { ...newLeaf(), children: [] }])} disabled={header.length >= 12}>
          <Plus className="size-4" /> {t('Ajouter un lien', 'Add a link')}
        </Button>
      </Card>

      <Card collapsible id="site-menu-footer" title={t('Pied de page', 'Footer')} summary={footer.columns.length ? t(`${footer.columns.length} colonne${footer.columns.length > 1 ? 's' : ''} de liens`, `${footer.columns.length} link column${footer.columns.length > 1 ? 's' : ''}`) : t('Aucune colonne de liens', 'No link column')} description={t('Jusqu’à 3 colonnes de liens et un court texte de présentation, en bas de chaque page.', 'Up to 3 link columns and a short about text, at the bottom of every page.')}>
        <div className="space-y-3">
          <Textarea label={t('Texte de présentation', 'About text')} optional value={footer.text} onChange={(e) => setFooter({ ...footer, text: e.target.value })} maxLength={500} rows={3} />
          {footer.columns.map((col, ci) => (
            <Group
              key={col.id}
              title={t(`Colonne ${ci + 1}`, `Column ${ci + 1}`)}
              actions={
                <Button size="sm" variant="ghost" onClick={() => setFooter({ ...footer, columns: footer.columns.filter((x) => x.id !== col.id) })} aria-label={t('Retirer la colonne', 'Remove column')}>
                  <Trash2 className="size-4 text-red-600" />
                </Button>
              }
            >
              <Input label={t('Titre de la colonne', 'Column title')} optional value={col.title} onChange={(e) => setFooter({ ...footer, columns: footer.columns.map((x) => (x.id === col.id ? { ...x, title: e.target.value } : x)) })} maxLength={60} placeholder={t('Informations', 'Information')} />
              {col.links.map((l, k) => (
                <div key={l.id} className="rounded-xl border border-line bg-surface p-3">
                  <LinkRow
                    item={l}
                    onChange={(v) => setFooter({ ...footer, columns: footer.columns.map((x) => (x.id === col.id ? { ...x, links: x.links.map((y) => (y.id === l.id ? v : y)) } : x)) })}
                    site={site}
                    productList={productList}
                    categories={categories}
                    actions={<Mover index={k} count={col.links.length} onMove={(to) => setFooter({ ...footer, columns: footer.columns.map((x) => (x.id === col.id ? { ...x, links: move(x.links, k, to) } : x)) })} onRemove={() => setFooter({ ...footer, columns: footer.columns.map((x) => (x.id === col.id ? { ...x, links: x.links.filter((y) => y.id !== l.id) } : x)) })} removeLabel={t('Retirer le lien', 'Remove link')} />}
                  />
                </div>
              ))}
              {col.links.length < 10 && (
                <Button size="sm" variant="ghost" onClick={() => setFooter({ ...footer, columns: footer.columns.map((x) => (x.id === col.id ? { ...x, links: [...x.links, newLeaf()] } : x)) })}>
                  <Plus className="size-4" /> {t('Ajouter un lien', 'Add a link')}
                </Button>
              )}
            </Group>
          ))}
          {footer.columns.length < 3 && (
            <Button size="sm" onClick={() => setFooter({ ...footer, columns: [...footer.columns, { id: newId(), title: '', links: [newLeaf()] }] })}>
              <Plus className="size-4" /> {t('Ajouter une colonne', 'Add a column')}
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

/** A choice shown as a card: small drawing, title and one line of explanation. */
function ChoiceCards<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; title: string; text: string; art?: ReactNode }[] }) {
  return (
    <div className="space-y-2" role="radiogroup" aria-label={label}>
      <p className="text-[13px] font-medium">{label}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className={cx('flex flex-col justify-start rounded-xl border p-3 text-left transition', value === o.value ? 'border-accent bg-accent/5 ring-1 ring-accent' : 'border-line hover:border-fg/30')}>
            {o.art && <span className="mb-2 block text-muted">{o.art}</span>}
            <span className="block text-[13.5px] font-semibold">{o.title}</span>
            <span className="mt-0.5 block text-[12px] leading-snug text-muted">{o.text}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Tiny drawing of a header layout: logo block, menu lines, icons. */
function LayoutArt({ kind }: { kind: SiteHeader['layout'] }) {
  const logo = 'fill-current opacity-70'
  const line = 'fill-current opacity-35'
  return (
    <svg viewBox="0 0 120 40" className="h-9 w-full rounded-md border border-line bg-page" aria-hidden="true">
      {kind === 'classic' && (
        <>
          <rect x="8" y="15" width="18" height="10" rx="2" className={logo} />
          <rect x="40" y="18" width="12" height="4" rx="2" className={line} />
          <rect x="55" y="18" width="12" height="4" rx="2" className={line} />
          <rect x="70" y="18" width="12" height="4" rx="2" className={line} />
          <circle cx="108" cy="20" r="4" className={line} />
        </>
      )}
      {kind === 'left' && (
        <>
          <rect x="8" y="15" width="18" height="10" rx="2" className={logo} />
          <rect x="32" y="18" width="12" height="4" rx="2" className={line} />
          <rect x="47" y="18" width="12" height="4" rx="2" className={line} />
          <rect x="62" y="18" width="12" height="4" rx="2" className={line} />
          <circle cx="108" cy="20" r="4" className={line} />
        </>
      )}
      {kind === 'center' && (
        <>
          <rect x="51" y="6" width="18" height="10" rx="2" className={logo} />
          <circle cx="108" cy="11" r="4" className={line} />
          <rect x="35" y="26" width="14" height="4" rx="2" className={line} />
          <rect x="53" y="26" width="14" height="4" rx="2" className={line} />
          <rect x="71" y="26" width="14" height="4" rx="2" className={line} />
        </>
      )}
    </svg>
  )
}

function ColorPick({ label, value, fallback, onChange }: { label: string; value: string | null; fallback: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-2 text-[13px]">
      <input type="color" aria-label={label} value={value ?? fallback} onChange={(e) => onChange(e.target.value)} className="h-9 w-11 cursor-pointer rounded-lg border border-line-strong bg-surface p-1" />
      <span>{label}</span>
    </label>
  )
}

const STICKY_LABEL: Record<SiteHeader['sticky'], () => string> = {
  always: () => t('Toujours visible', 'Always visible'),
  reveal: () => t('Réapparaît en remontant', 'Comes back when scrolling up'),
  none: () => t('Défile avec la page', 'Scrolls with the page'),
}
const COLORS_LABEL: Record<SiteHeader['colors'], () => string> = {
  light: () => t('Clair', 'Light'),
  dark: () => t('Sombre', 'Dark'),
  brand: () => t('Couleur de la boutique', 'Store color'),
  custom: () => t('Sur mesure', 'Custom'),
}

/** The header bar: how it behaves on scroll, its layout and colours. */
function HeaderCard({ site, setSite }: { site: StoreSite; setSite: (s: StoreSite) => void }) {
  const hd = { ...defaultSiteHeader(), ...site.header }
  const set = (patch: Partial<SiteHeader>) => setSite({ ...site, header: { ...hd, ...patch } })
  const hasHero = (() => {
    const first = site.home.sections.find((x) => x.visible)
    return Boolean(first && (first.type === 'slideshow' || first.type === 'video'))
  })()
  return (
    <Card
      collapsible
      id="site-menu-bar"
      title={t('Barre du menu', 'Menu bar')}
      summary={`${STICKY_LABEL[hd.sticky]()} · ${COLORS_LABEL[hd.colors]()}`}
      description={t('Comment la barre du haut se comporte quand on fait défiler la page, sa disposition et ses couleurs.', 'How the top bar behaves when the page scrolls, its layout and its colors.')}
    >
      <div className="space-y-5">
        <ChoiceCards
          label={t('Au défilement', 'On scroll')}
          value={hd.sticky}
          onChange={(sticky) => set({ sticky })}
          options={[
            { value: 'always', title: STICKY_LABEL.always(), text: t('La barre reste collée en haut de l’écran.', 'The bar stays stuck at the top of the screen.') },
            { value: 'reveal', title: STICKY_LABEL.reveal(), text: t('Se cache quand on descend, revient dès qu’on remonte. Plus de place pour vos produits.', 'Hides when going down, comes back as soon as you scroll up. More room for your products.') },
            { value: 'none', title: STICKY_LABEL.none(), text: t('La barre reste en haut de la page et disparaît en descendant.', 'The bar stays at the top of the page and goes away when scrolling down.') },
          ]}
        />
        <Switch
          label={t('Barre plus fine en défilant', 'Slimmer bar when scrolling')}
          description={t('La barre et le logo rétrécissent un peu, avec une légère ombre.', 'The bar and logo get a little smaller, with a soft shadow.')}
          checked={hd.shrink}
          onChange={(shrink) => set({ shrink })}
        />
        <div className="space-y-3 rounded-xl border border-line p-4">
          <Switch
            label={t('Choix de la devise', 'Currency picker')}
            description={t('Vos clients choisissent la devise des prix (euro, dollar, franc CFA…). Par défaut, celle de leur pays. Il apparaît quand vos produits se vendent dans plusieurs devises : prix fixés dans Produits, ou conversion automatique dans Paramètres.', 'Your customers pick the currency of the prices (euro, dollar, CFA franc…). By default, their country’s. It shows when your products sell in several currencies: prices set in Products, or automatic conversion in Settings.')}
            checked={hd.currency !== false}
            onChange={(currency) => set({ currency })}
          />
          {hd.currency !== false && (
            <>
              <ChoiceCards
                label={t('Emplacement', 'Placement')}
                value={hd.currencyPlace ?? 'header'}
                onChange={(currencyPlace) => set({ currencyPlace })}
                options={[
                  { value: 'header', title: t('Barre du haut', 'Top bar'), text: t('À droite, à côté du panier. Toujours visible.', 'On the right, next to the cart. Always in sight.') },
                  { value: 'floating', title: t('Bouton flottant', 'Floating button'), text: t('En bas à gauche de l’écran, sur toutes les pages.', 'Bottom left of the screen, on every page.') },
                  { value: 'footer', title: t('Bas de page', 'Footer'), text: t('Discret, tout en bas de chaque page.', 'Discreet, at the very bottom of each page.') },
                ]}
              />
              <CurrencyChoice value={hd.currencies ?? []} onChange={(currencies) => set({ currencies })} />
            </>
          )}
        </div>
        <ChoiceCards
          label={t('Disposition', 'Layout')}
          value={hd.layout}
          onChange={(layout) => set({ layout })}
          options={[
            { value: 'classic', title: t('Classique', 'Classic'), text: t('Logo à gauche, menu au centre.', 'Logo on the left, menu in the middle.'), art: <LayoutArt kind="classic" /> },
            { value: 'left', title: t('Tout à gauche', 'All left'), text: t('Le menu suit le logo.', 'The menu follows the logo.'), art: <LayoutArt kind="left" /> },
            { value: 'center', title: t('Logo centré', 'Centered logo'), text: t('Logo au milieu, menu en dessous.', 'Logo in the middle, menu below.'), art: <LayoutArt kind="center" /> },
          ]}
        />
        <div className="space-y-2">
          <Select
            label={t('Couleurs de la barre', 'Bar colors')}
            value={hd.colors}
            onChange={(e) => set({ colors: e.target.value as SiteHeader['colors'] })}
            options={(['light', 'dark', 'brand', 'custom'] as const).map((c) => ({ value: c, label: COLORS_LABEL[c]() }))}
          />
          {hd.colors === 'custom' && (
            <div className="flex flex-wrap gap-4">
              <ColorPick label={t('Fond', 'Background')} value={hd.background} fallback="#ffffff" onChange={(background) => set({ background })} />
              <ColorPick label={t('Texte et icônes', 'Text and icons')} value={hd.foreground} fallback="#111111" onChange={(foreground) => set({ foreground })} />
            </div>
          )}
        </div>
        <Switch
          label={t('Transparente sur le diaporama d’accueil', 'See-through over the home slideshow')}
          description={
            hasHero
              ? t('Quand l’accueil commence par un diaporama ou une vidéo, la barre se pose dessus en texte blanc, puis reprend ses couleurs dès qu’on descend.', 'When the home page starts with a slideshow or a video, the bar sits on it in white text, then gets its colors back as soon as you scroll.')
              : t('Ajoutez d’abord un diaporama ou une vidéo tout en haut de l’accueil.', 'First add a slideshow or a video at the very top of the home page.')
          }
          checked={hd.transparent}
          onChange={(transparent) => set({ transparent })}
        />
      </div>
    </Card>
  )
}

const CART_PLACE_LABEL: Record<SiteHeader['cartPlace'], () => string> = {
  header: () => t('Barre du haut', 'Top bar'),
  floating: () => t('Bouton flottant', 'Floating button'),
}
const CART_STYLE_LABEL: Record<SiteHeader['cartStyle'], () => string> = {
  icon: () => t('Chariot', 'Cart'),
  bag: () => t('Sac', 'Bag'),
  pill: () => t('Pastille pleine', 'Filled pill'),
  text: () => t('Mot « Panier »', 'Word “Cart”'),
}

/** Small drawing of each cart look, as it shows in the top bar. */
function CartStyleArt({ kind }: { kind: SiteHeader['cartStyle'] }) {
  const badge = <circle cx={kind === 'pill' || kind === 'text' ? 0 : 47} cy="13" r="6" fill="var(--color-accent, #f59e0b)" />
  return (
    <svg viewBox="0 0 80 40" className="h-10 w-20" aria-hidden="true">
      <rect x="0.5" y="0.5" width="79" height="39" rx="8" fill="none" stroke="currentColor" strokeOpacity=".15" />
      {kind === 'icon' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" transform="translate(28 9)">
          <circle cx="7" cy="20" r="1.2" />
          <circle cx="17" cy="20" r="1.2" />
          <path d="M1 2h2.5l2.6 12h11l2.4-9H5" />
        </g>
      )}
      {kind === 'bag' && (
        <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" transform="translate(29 8)">
          <path d="M3 7h16l1 15H2L3 7Z" />
          <path d="M7 10V6a4 4 0 0 1 8 0v4" />
        </g>
      )}
      {(kind === 'icon' || kind === 'bag') && badge}
      {kind === 'pill' && (
        <g>
          <rect x="18" y="10" width="44" height="20" rx="10" fill="currentColor" />
          <circle cx="51" cy="20" r="6" fill="var(--color-accent, #f59e0b)" />
          <path d="M26 15h2l2 8h7l1.6-5.5H29" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'text' && (
        <g>
          <rect x="10" y="10" width="60" height="20" rx="10" fill="none" stroke="currentColor" strokeOpacity=".35" />
          <rect x="18" y="18" width="28" height="4" rx="2" fill="currentColor" />
          <circle cx="58" cy="20" r="6" fill="var(--color-accent, #f59e0b)" />
        </g>
      )}
    </svg>
  )
}

/** The cart button: where it sits, its look, and what a tap opens. */
function CartCard({ site, setSite }: { site: StoreSite; setSite: (s: StoreSite) => void }) {
  const hd = { ...defaultSiteHeader(), ...site.header }
  const set = (patch: Partial<SiteHeader>) => setSite({ ...site, header: { ...hd, ...patch } })
  const summary = hd.cartPlace === 'floating' ? CART_PLACE_LABEL.floating() : `${CART_PLACE_LABEL.header()} · ${CART_STYLE_LABEL[hd.cartStyle]()}`
  return (
    <Card
      collapsible
      defaultOpen={false}
      id="site-menu-cart"
      title={t('Bouton du panier', 'Cart button')}
      summary={`${summary} · ${hd.cartOpen === 'drawer' ? t('Volet', 'Side panel') : t('Page panier', 'Cart page')}`}
      description={t('Où vos clients trouvent leur panier, son allure, et ce qui s’ouvre quand ils le touchent. Le nombre d’articles s’affiche dessus.', 'Where your customers find their cart, its look, and what opens when they tap it. The number of items shows on it.')}
    >
      <div className="space-y-5">
        <ChoiceCards
          label={t('Emplacement', 'Placement')}
          value={hd.cartPlace}
          onChange={(cartPlace) => set({ cartPlace })}
          options={[
            { value: 'header', title: CART_PLACE_LABEL.header(), text: t('À droite dans la barre du menu, comme sur la plupart des boutiques.', 'On the right of the menu bar, like most stores.') },
            { value: 'floating', title: CART_PLACE_LABEL.floating(), text: t('Rond, en bas à droite de l’écran, sous le pouce. Apparaît dès qu’il y a un article.', 'Round, bottom right of the screen, under the thumb. Shows as soon as there is an item.') },
          ]}
        />
        {hd.cartPlace === 'header' && (
          <ChoiceCards
            label={t('Style', 'Style')}
            value={hd.cartStyle}
            onChange={(cartStyle) => set({ cartStyle })}
            options={(['icon', 'bag', 'pill', 'text'] as const).map((k) => ({
              value: k,
              title: CART_STYLE_LABEL[k](),
              text:
                k === 'icon'
                  ? t('Discret, l’icône classique.', 'Discreet, the classic icon.')
                  : k === 'bag'
                    ? t('Élégant, pour la mode et la beauté.', 'Elegant, for fashion and beauty.')
                    : k === 'pill'
                      ? t('Bien visible, on ne le rate pas.', 'Stands out, hard to miss.')
                      : t('Le plus clair pour tous.', 'The clearest for everyone.'),
              art: <CartStyleArt kind={k} />,
            }))}
          />
        )}
        <ChoiceCards
          label={t('Quand on touche le panier', 'When the cart is tapped')}
          value={hd.cartOpen}
          onChange={(cartOpen) => set({ cartOpen })}
          options={[
            { value: 'drawer', title: t('Volet sur le côté', 'Side panel'), text: t('Le panier glisse par-dessus la page : le client reste où il était.', 'The cart slides over the page: the customer stays where they were.') },
            { value: 'page', title: t('Page panier', 'Cart page'), text: t('Ouvre la page Panier du site, en plein écran.', 'Opens the site’s Cart page, full screen.') },
          ]}
        />
      </div>
    </Card>
  )
}

/** Thin bar above the header: free delivery, a promotion, a new collection. */
function AnnouncementCard({ site, setSite, productList, categories }: { site: StoreSite; setSite: (s: StoreSite) => void; productList: ListProps['productList']; categories: string[] }) {
  const hd = { ...defaultSiteHeader(), ...site.header }
  const ann = hd.announcement
  const set = (patch: Partial<SiteHeader['announcement']>) => setSite({ ...site, header: { ...hd, announcement: { ...ann, ...patch } } })
  const preview = ann.colors === 'brand' ? { background: 'var(--color-accent, #f59e0b)', color: '#111' } : ann.colors === 'custom' ? { background: ann.background ?? '#111111', color: ann.foreground ?? '#ffffff' } : { background: '#141416', color: '#fff' }
  return (
    <Card
      collapsible
      defaultOpen={false}
      id="site-menu-announcement"
      title={t('Bandeau d’annonce', 'Announcement bar')}
      summary={ann.text ? ann.text : t('Désactivé', 'Off')}
      description={t('Une ligne tout en haut du site : livraison offerte, promotion, nouvelle collection… Laissez vide pour ne rien afficher.', 'One line at the very top of the site: free delivery, a promotion, a new collection… Leave empty to show nothing.')}
    >
      <div className="space-y-3">
        <Input label={t('Message', 'Message')} optional value={ann.text} onChange={(e) => set({ text: e.target.value })} maxLength={160} placeholder={t('Livraison offerte à Dakar dès 20 000 FCFA', 'Free delivery from $50')} />
        <Switch label={t('Le bandeau mène vers une page', 'The bar leads to a page')} checked={Boolean(ann.link)} onChange={(on) => set({ link: on ? { kind: 'shop', ref: '' } : null })} />
        {ann.link && <TargetPicker value={ann.link} onChange={(link) => set({ link })} site={site} productList={productList} categories={categories} />}
        <Segmented
          showLabel
          label={t('Couleurs', 'Colors')}
          value={ann.colors}
          onChange={(colors) => set({ colors })}
          options={[
            { value: 'dark', label: t('Sombre', 'Dark') },
            { value: 'brand', label: t('Boutique', 'Store') },
            { value: 'custom', label: t('Sur mesure', 'Custom') },
          ]}
        />
        {ann.colors === 'custom' && (
          <div className="flex flex-wrap gap-4">
            <ColorPick label={t('Fond', 'Background')} value={ann.background} fallback="#111111" onChange={(background) => set({ background })} />
            <ColorPick label={t('Texte', 'Text')} value={ann.foreground} fallback="#ffffff" onChange={(foreground) => set({ foreground })} />
          </div>
        )}
        {ann.text && (
          <div className="truncate rounded-lg px-3 py-2 text-center text-[13px] font-semibold" style={preview}>
            {ann.text}
          </div>
        )}
      </div>
    </Card>
  )
}

const FONT_LABEL: Record<SiteFont, () => string> = {
  system: () => t('Système (la plus rapide)', 'System (fastest)'),
  poppins: () => t('Poppins (moderne)', 'Poppins (modern)'),
  montserrat: () => t('Montserrat (affirmée)', 'Montserrat (bold)'),
  'dm-sans': () => t('DM Sans (douce)', 'DM Sans (soft)'),
  playfair: () => t('Playfair Display (élégante)', 'Playfair Display (elegant)'),
  lora: () => t('Lora (classique)', 'Lora (classic)'),
}

/** Font, buttons and the menu on product pages. The font is shown in itself in the list. */
function ThemeCard({ site, setSite }: { site: StoreSite; setSite: (s: StoreSite) => void }) {
  const theme = site.theme
  const set = (patch: Partial<StoreSite['theme']>) => setSite({ ...site, theme: { ...theme, ...patch } })
  // Fonts of the list, loaded in the dashboard so the seller sees each one.
  useEffect(() => {
    const families = SITE_FONTS.map((f) => SITE_FONT_FAMILY[f].family).filter(Boolean)
    const id = 'zuri-site-fonts'
    if (document.getElementById(id)) return
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&')}&display=swap`
    document.head.appendChild(link)
  }, [])
  const radius = theme.buttons === 'pill' ? '999px' : theme.buttons === 'square' ? '4px' : '12px'
  return (
    <Card title={t('Style', 'Style')} description={t('La police et les boutons de toutes les pages du site.', 'The font and buttons of every page of the site.')}>
      <div className="space-y-4">
        <div className="space-y-2">
          <p className="text-[13px] font-medium">{t('Police', 'Font')}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {SITE_FONTS.map((f) => (
              <button key={f} type="button" onClick={() => set({ font: f })} className={cx('rounded-xl border p-3 text-left transition', theme.font === f ? 'border-accent bg-accent/5 ring-1 ring-accent' : 'border-line hover:border-fg/30')} aria-pressed={theme.font === f}>
                <span className="block text-[17px] font-semibold" style={{ fontFamily: SITE_FONT_FAMILY[f].css }}>
                  {t('Ma belle boutique', 'My lovely store')}
                </span>
                <span className="block text-[12px] text-muted">{FONT_LABEL[f]()}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Segmented
            showLabel
            label={t('Boutons', 'Buttons')}
            value={theme.buttons}
            onChange={(v) => set({ buttons: v })}
            options={[
              { value: 'rounded', label: t('Arrondis', 'Rounded') },
              { value: 'pill', label: t('Pilule', 'Pill') },
              { value: 'square', label: t('Carrés', 'Square') },
            ]}
          />
          <span className="inline-flex items-center bg-accent px-4 py-2 text-sm font-semibold text-white" style={{ borderRadius: radius }}>
            {t('Commander', 'Order now')}
          </span>
        </div>
        <Switch
          label={t('Menu du site sur les pages produit', 'Site menu on product pages')}
          description={t('Vos clients gardent le logo et le menu en ouvrant un produit. Désactivez-le si vos pages produit servent surtout de pages de publicité.', 'Customers keep the logo and menu when they open a product. Turn it off if your product pages are mostly ad landing pages.')}
          checked={theme.productHeader}
          onChange={(v) => set({ productHeader: v })}
        />
        <p className="text-[12.5px] text-muted">{t('La couleur principale se règle dans Page de vente, elle s’applique aussi au site.', 'The main color is set in Sales page, it also applies to the site.')}</p>
      </div>
    </Card>
  )
}

/** « Donner mon avis » : the seller writes what works or not without leaving the editor (Super admin > Messages). */
function FeedbackButton({ storeId, page }: { storeId: string; page: string }) {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const send = useMutation({
    mutationFn: () => api.post('/site-beta/feedback', { message: text.trim(), storeId, page }),
    onSuccess: () => {
      toast.success(t('Merci ! Votre avis est bien arrivé, nous vous répondons par email.', 'Thank you! Your feedback reached us, we will answer by email.'))
      setText('')
      setOpen(false)
    },
    onError: (e) => toast.error(e),
  })
  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <MessageSquareHeart className="size-4" /> {t('Donner mon avis', 'Give feedback')}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t('Votre avis sur la bêta', 'Your feedback on the beta')}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (text.trim().length >= 3) send.mutate()
          }}
        >
          <p className="text-sm text-muted">{t('Ce qui vous plaît, ce qui bloque, ce qui manque : tout nous aide à finir le site avec vous. Nous lisons chaque message et répondons par email.', 'What you like, what blocks you, what is missing: everything helps us finish the site with you. We read every message and answer by email.')}</p>
          <Textarea label={t('Votre message', 'Your message')} rows={6} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Ex. : j’aimerais pouvoir changer la couleur du bouton du diaporama…', 'E.g. I would like to change the colour of the slideshow button…')} autoFocus />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              {t('Annuler', 'Cancel')}
            </Button>
            <Button type="submit" variant="primary" disabled={text.trim().length < 3} loading={send.isPending}>
              {t('Envoyer', 'Send')}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  )
}

const PICKABLE = ['EUR', 'USD', 'CAD', 'GBP', 'CHF', 'XOF', 'XAF', 'MAD', 'NGN', 'GHS', 'GNF', 'CDF', 'KES', 'AED', 'SAR']
const USUAL_CURRENCIES = ['EUR', 'USD', 'CAD', 'GBP', 'CHF', 'XOF', 'XAF']

/** Currencies offered in the picker: the usual ones by default, or the seller's own selection. */
function CurrencyChoice({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const custom = value.length > 0
  const shown = custom ? value : USUAL_CURRENCIES
  const toggle = (c: string) => {
    const next = shown.includes(c) ? shown.filter((x) => x !== c) : [...shown, c]
    onChange(next.length ? next : [])
  }
  return (
    <div>
      <p className="text-sm font-medium">{t('Devises proposées', 'Currencies offered')}</p>
      <p className="mt-0.5 text-[13px] text-muted">{t('Touchez une devise pour l’ajouter ou la retirer. La devise de votre boutique et celle du pays du client sont toujours proposées.', 'Tap a currency to add or remove it. Your store currency and the customer’s country currency are always offered.')}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {PICKABLE.map((c) => {
          const on = shown.includes(c)
          return (
            <button key={c} type="button" aria-pressed={on} onClick={() => toggle(c)} className={cx('h-9 rounded-full border px-3 text-[13px] font-semibold transition-colors', on ? 'border-accent bg-accent-soft text-fg' : 'border-line text-muted hover:border-line-strong hover:text-fg')}>
              {c === 'XOF' ? 'FCFA (XOF)' : c === 'XAF' ? 'FCFA (XAF)' : c}
            </button>
          )
        })}
      </div>
      {custom && (
        <button type="button" className="mt-2 text-[13px] font-medium text-accent hover:underline" onClick={() => onChange([])}>
          {t('Revenir aux devises habituelles', 'Back to the usual currencies')}
        </button>
      )}
    </div>
  )
}
