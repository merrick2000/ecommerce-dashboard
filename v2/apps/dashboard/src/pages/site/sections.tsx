/** Store site editor (beta): the list of sections of a page and the form of each section type. */
import { createContext, lazy, Suspense, use, useMemo, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, BadgeCheck, BookOpen, ChevronDown, CircleHelp, Copy, Eye, EyeOff, GalleryHorizontal, LayoutGrid, Package, Plus, Star, Trash2, Type, Video, type LucideIcon } from 'lucide-react'
import { SITE_FEATURE_ICONS, siteSectionSchema, type SiteSection, type SiteSectionType, type StoreSite } from '@zuri/shared'
import { Button, Checkbox, cx, Input, Segmented, Skeleton, Switch, Textarea } from '@/components/ui'
import { Select, type SelectOption } from '@/components/Select'
import { DragHandle, draggingClass, useSortable } from '@/components/Sortable'
import { t } from '@/lib/i18n'
import { ImageUpload } from '@/pages/products/editor/fields'

const RichText = lazy(() => import('@/pages/products/editor/RichText'))

/** Pages of the site offered as button links (home, shop, contact, the seller's pages, categories). */
export const SiteLinksContext = createContext<{ value: string; label: string }[]>([])

export type SiteData = { draft: StoreSite; published: StoreSite | null; publishedAt: string | null; updatedAt: string | null; preview: { token: string; expiresAt: string } }

export const SECTION_INFO: Record<SiteSectionType, { icon: LucideIcon; label: () => string; description: () => string }> = {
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

export const newId = () => Math.random().toString(36).slice(2, 10)

/** A new section with sensible content, so the preview shows something right away. */
export function makeSection(type: SiteSectionType): SiteSection {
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

export type ListProps = {
  sections: SiteSection[]
  setSections: (s: SiteSection[]) => void
  open: string | null
  setOpen: (id: string | null) => void
  update: (id: string, patch: Partial<SiteSection>) => void
  productList: { id: string; name: string; category?: string | null }[]
  categories: string[]
}

export function SectionList({ sections, setSections, open, setOpen, update, productList, categories }: ListProps) {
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

/** Where a button leads: a page of the site, a category, a product, or any address (web, WhatsApp, phone). */
export function LinkInput({ value, onChange, productList, categories, label }: { value: string; onChange: (v: string) => void; productList: ListProps['productList']; categories: string[]; label?: string }) {
  const pages = use(SiteLinksContext)
  void categories
  const CUSTOM = '__custom'
  const options: SelectOption[] = [
    { value: '', label: t('Aucun lien', 'No link') },
    ...pages.map((o) => ({ value: o.value, label: o.label, meta: o.label.includes(':') ? undefined : t('Page', 'Page') })),
    ...productList.map((p) => ({ value: `/p/${p.id}`, label: p.name, meta: t('Produit', 'Product') })),
    { value: CUSTOM, label: t('Autre adresse (site web, WhatsApp, téléphone)', 'Other address (website, WhatsApp, phone)') },
  ]
  const known = options.some((o) => o.value === value && o.value !== CUSTOM)
  const [custom, setCustom] = useState(!known && !!value)
  const selected = custom ? CUSTOM : known ? value : ''
  return (
    <div className="space-y-2">
      <Select
        label={label ?? t('Lien du bouton', 'Button link')}
        value={selected}
        options={options}
        searchable={options.length > 8}
        onChange={(e) => {
          const v = e.target.value
          if (v === CUSTOM) {
            setCustom(true)
            if (known) onChange('')
          } else {
            setCustom(false)
            onChange(v)
          }
        }}
        hint={custom ? undefined : t('Une page de votre site, une catégorie ou un produit. Pour un lien WhatsApp ou un autre site, choisissez « Autre adresse ».', 'A page of your site, a category or a product. For a WhatsApp link or another site, choose “Other address”.')}
      />
      {custom && (
        <Input
          label={t('Adresse', 'Address')}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... · https://wa.me/229... · tel:+229..."
          hint={t('Collez l’adresse complète : un site (https://…), WhatsApp (https://wa.me/ suivi du numéro) ou un appel (tel:+ suivi du numéro).', 'Paste the full address: a website (https://…), WhatsApp (https://wa.me/ then the number) or a call (tel:+ then the number).')}
          autoFocus
        />
      )}
    </div>
  )
}

export function Rich({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Suspense fallback={<Skeleton className="h-40" />}>
      <RichText label={label} value={value} onChange={onChange} actions />
    </Suspense>
  )
}

export function Mover({ index, count, onMove, onRemove, removeLabel }: { index: number; count: number; onMove: (to: number) => void; onRemove: () => void; removeLabel: string }) {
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

export const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list]
  const [it] = next.splice(from, 1)
  next.splice(to, 0, it!)
  return next
}

export function Group({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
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

export function SectionEditor({ s, update, productList, categories }: { s: SiteSection; update: (patch: Partial<SiteSection>) => void; productList: ListProps['productList']; categories: string[] }) {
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
          {s.source === 'pick' && <ProductPicker productList={productList} value={s.productIds} onChange={(ids) => update({ productIds: ids })} />}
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


/** Products to show, picked in a searchable list (large catalogs): chosen ones first, then 50 results at most. */
function ProductPicker({ productList, value, onChange }: { productList: ListProps['productList']; value: string[]; onChange: (ids: string[]) => void }) {
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const picked = value.map((id) => productList.find((p) => p.id === id)).filter((p): p is ListProps['productList'][number] => !!p)
  const matches = productList.filter((p) => !value.includes(p.id) && (!needle || p.name.toLowerCase().includes(needle)))
  const shown = matches.slice(0, 50)
  return (
    <div className="space-y-2">
      <Input label={t('Rechercher un produit', 'Search a product')} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Nom du produit', 'Product name')} />
      <div className="max-h-72 space-y-1 overflow-y-auto rounded-xl border border-line p-2">
        {picked.map((p) => (
          <Checkbox key={p.id} checked onChange={() => onChange(value.filter((x) => x !== p.id))} label={p.name} />
        ))}
        {shown.map((p) => (
          <Checkbox key={p.id} checked={false} onChange={() => onChange([...value, p.id])} label={p.name} />
        ))}
        {matches.length > shown.length && <p className="p-2 text-[12px] text-muted">{t(`${matches.length - shown.length} autres produits : précisez la recherche.`, `${matches.length - shown.length} more products: refine the search.`)}</p>}
        {!productList.length && <p className="p-2 text-[13px] text-muted">{t('Aucun produit en ligne.', 'No live product.')}</p>}
      </div>
      <p className="text-[12px] text-muted">{t(`${value.length} produit(s) choisi(s), affichés dans l’ordre du choix.`, `${value.length} product(s) picked, shown in the order picked.`)}</p>
    </div>
  )
}
