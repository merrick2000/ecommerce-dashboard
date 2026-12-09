import { STORE_DOMAIN, storefrontProductUrl } from '@/lib/storefront'
import { Camera, Copy, ExternalLink, Link2, MoreVertical, Package, Pencil, Plus, Search, Sparkles, Trash2, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ConfirmDialog, useDialogState } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, ButtonLink, cx, EmptyState, ErrorState, Input, ListSkeleton, PageHeader, Switch } from '@/components/ui'
import { useCan, useCurrentStore, useMe } from '@/hooks/auth'
import { ExportCatalog } from './ExportCatalog'
import { PhotoNudge } from '@/components/PhotoNudge'
import { useDeleteProduct, useDuplicateProduct, useProductsPage, useStoreInfo, useToggleProductActive } from '@/hooks/resources'
import { useDebounced } from '@/hooks/useDebounced'
import { Pager } from '@/components/Pager'
import { publicProductUrl } from '@/lib/storefront'
import { money, num } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { ProductListItem } from '@/lib/types'

function Thumb({ src, name }: { src: string | null; name: string }) {
  const [broken, setBroken] = useState(false)
  if (!src || broken)
    return (
      <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-line-strong text-subtle" title={t('Sans photo : ajoutez-en une, elle attire les clients', 'No photo: add one, it draws customers in')}>
        <Camera className="size-5" aria-hidden />
        <span className="sr-only">{t('Sans photo', 'No photo')}</span>
      </div>
    )
  return <img src={src} alt={name} loading="lazy" onError={() => setBroken(true)} className="size-14 shrink-0 rounded-lg bg-surface-2 object-contain" />
}

function Price({ p }: { p: ProductListItem }) {
  const promo = p.price.effective < p.price.regular
  return (
    <span className="tabular">
      <span className="font-semibold">{money(p.price.effective, p.price.currency)}</span>
      {promo && <span className="ml-1.5 text-[13px] text-subtle line-through">{money(p.price.regular, p.price.currency)}</span>}
    </span>
  )
}

/** Adresse publique de la page de vente (sous-domaine de la boutique). */
export const salesPageUrl = (storeSlug: string, productId: string) => `${storefrontProductUrl(storeSlug, productId)}?notrack`

const MENU_WIDTH = 208

/**
 * Menu d'actions d'une ligne. Affiché en position fixe (au-dessus de la page) pour ne jamais
 * être coupé par le tableau ; s'ouvre vers le haut s'il n'y a pas la place en dessous.
 */
function RowMenu({ editHref, viewHref, shareUrl, onDuplicate, onDelete, busy, canEdit = true }: { editHref: string; viewHref: string | null; shareUrl: string | null; onDuplicate: () => void; onDelete: () => void; busy?: boolean; canEdit?: boolean }) {
  const toast = useToast()
  const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const close = () => setPos(null)

  useEffect(() => {
    if (!pos) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [pos])

  const toggle = () => {
    if (pos) return close()
    const r = button.current?.getBoundingClientRect()
    if (!r) return
    const left = Math.max(8, Math.min(r.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8))
    const spaceBelow = window.innerHeight - r.bottom
    setPos(spaceBelow < 200 ? { bottom: window.innerHeight - r.top + 4, left } : { top: r.bottom + 4, left })
  }

  const item = 'flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm hover:bg-surface-2'
  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Button ref={button} variant="ghost" size="icon" aria-label={t('Plus d’actions', 'More actions')} aria-haspopup="menu" aria-expanded={!!pos} onClick={toggle} loading={busy}>
        {!busy && <MoreVertical className="size-4" />}
      </Button>
      {pos && (
        <>
          <div className="fixed inset-0 z-40" onClick={close} aria-hidden />
          <div role="menu" style={{ ...pos, width: MENU_WIDTH }} className="fixed z-50 overflow-hidden rounded-lg border border-line bg-surface py-1 shadow-xl">
            <Link role="menuitem" to={editHref} className={item} onClick={close}>
              <Pencil className="size-4" /> {canEdit ? t('Modifier', 'Edit') : t('Voir', 'View')}
            </Link>
            {shareUrl && (
              <button
                role="menuitem"
                className={item}
                onClick={() => {
                  close()
                  void navigator.clipboard
                    ?.writeText(shareUrl)
                    .then(() => toast.success(t('Lien du produit copié', 'Product link copied')))
                    .catch(() => toast.error(t('Copie impossible : ouvrez la page de vente pour copier le lien', 'Could not copy: open the sales page to copy the link')))
                }}
              >
                <Link2 className="size-4" /> {t('Copier le lien', 'Copy link')}
              </button>
            )}
            {viewHref && (
              <a role="menuitem" href={viewHref} target="_blank" rel="noreferrer" className={item} onClick={close}>
                <ExternalLink className="size-4" /> {t('Voir la page de vente', 'View sales page')}
              </a>
            )}
            {canEdit && (
              <>
            <button
              role="menuitem"
              className={item}
              onClick={() => {
                close()
                onDuplicate()
              }}
            >
              <Copy className="size-4" /> {t('Dupliquer', 'Duplicate')}
            </button>
            <div className="my-1 h-px bg-line" />
            <button
              role="menuitem"
              className={cx(item, 'text-red-600 dark:text-red-400')}
              onClick={() => {
                close()
                onDelete()
              }}
            >
              <Trash2 className="size-4" /> {t('Supprimer', 'Delete')}
            </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default function ProductsList() {
  const { storeId, store } = useCurrentStore()
  const canEdit = useCan('products.edit')
  const { data: me } = useMe()
  const navigate = useNavigate()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const search = useDebounced(q.trim(), 300)
  useEffect(() => setPage(1), [search])
  const list = useProductsPage(search, page)
  const { error, isPending, refetch } = list
  const data = list.data?.data
  // Empty catalog (not just an empty search result): the creation prompt.
  const empty = list.data ? list.data.total === 0 && !search : false
  // Domaine personnalisé et sous-domaine : pour copier l'adresse officielle des produits.
  const info = useStoreInfo()
  const toggle = useToggleProductActive()
  const duplicate = useDuplicateProduct()
  const del = useDeleteProduct()
  const confirmDelete = useDialogState<ProductListItem>()
  const rows = data ?? []

  const onDuplicate = (p: ProductListItem) =>
    duplicate.mutate(p.id, {
      onSuccess: (copy) => {
        toast.success(t('Produit dupliqué (inactif)', 'Product duplicated (inactive)'))
        navigate(String(copy.id))
      },
      onError: (e) => toast.error(e),
    })

  return (
    <>
      <PageHeader
        title={t('Produits', 'Products')}
        actions={
          canEdit && (
            <div className="flex flex-wrap gap-2">
              <ButtonLink to="import">
                <Upload className="size-4" /> {t('Importer', 'Import')}
              </ButtonLink>
              <ExportCatalog />
              <ButtonLink to="new" variant="primary">
                <Plus className="size-4" /> {t('Nouveau produit', 'New product')}
              </ButtonLink>
            </div>
          )
        }
      />

      {list.data && !empty && <PhotoNudge />}
      {list.data && !empty && (
        <div className="mb-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 z-[1] size-4 -translate-y-1/2 text-subtle" />
            <Input type="search" placeholder={t('Rechercher un produit', 'Search products')} value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" aria-label={t('Rechercher un produit', 'Search products')} />
          </div>
        </div>
      )}

      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton />
      ) : empty ? (
        <EmptyState
          icon={<Package className="size-5" />}
          title={t('Aucun produit', 'No products')}
          description={t('Créez votre premier produit : physique avec paiement à la livraison, ou digital (ebook, formation…).', 'Create your first product: physical with cash on delivery, or digital (ebook, course…).')}
          action={
            canEdit && (
              <div className="flex flex-wrap justify-center gap-2">
                {me?.features.urlImport && (
                  <ButtonLink to="import/url">
                    <Sparkles className="size-4" /> {t('Importer depuis un lien avec l’IA', 'Import from a link with AI')}
                  </ButtonLink>
                )}
                <ButtonLink to="new" variant="primary">
                  <Plus className="size-4" /> {t('Créer un produit', 'Create a product')}
                </ButtonLink>
              </div>
            )
          }
        />
      ) : rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">{t('Aucun produit ne correspond à la recherche.', 'No products match your search.')}</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          {/* En-tête de tableau, desktop uniquement */}
          <div className="hidden grid-cols-[1fr_140px_90px_90px_70px_48px] gap-4 border-b border-line px-4 py-2.5 text-[12px] font-medium text-muted md:grid">
            <span>{t('Produit', 'Product')}</span>
            <span>{t('Prix', 'Price')}</span>
            <span>{t('Stock', 'Stock')}</span>
            <span>{t('Ventes', 'Sales')}</span>
            <span>{t('Actif', 'Active')}</span>
            <span />
          </div>
          <ul className="divide-y divide-line">
            {rows.map((p) => (
              <li key={p.id} className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 hover:bg-surface-2/60 md:grid-cols-[1fr_140px_90px_90px_70px_48px] md:gap-4">
                <div className="contents md:flex md:min-w-0 md:items-center md:gap-3">
                  <Thumb src={p.thumbnail} name={p.name} />
                  <div className="min-w-0">
                    <Link to={String(p.id)} className="line-clamp-2 font-medium break-words md:truncate after:absolute after:inset-0 hover:underline md:after:hidden">
                      {p.name}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {!p.isActive && <Badge>{t('Inactif', 'Inactive')}</Badge>}
                      {p.pending > 0 && <Badge tone="amber">{p.pending} {t('à traiter', 'to process')}</Badge>}
                      <span className="text-[13px] md:hidden">
                        <Price p={p} />
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-subtle md:hidden">
                      {num(p.sales)} {p.sales > 1 ? t('ventes', 'sales') : t('vente', 'sale')}
                      {p.trackInventory && p.stock != null && ` · ${t('stock', 'stock')} ${num(p.stock)}`}
                    </p>
                  </div>
                </div>
                <span className="hidden text-sm md:block">
                  <Price p={p} />
                </span>
                <span className={cx('tabular hidden text-sm md:block', p.trackInventory && p.stock != null && p.stock <= 3 && 'font-medium text-orange-600')}>{p.type === 'digital' ? '∞' : p.trackInventory ? (p.stock == null ? t('Par variante', 'By variant') : num(p.stock)) : '-'}</span>
                <span className="tabular hidden text-sm md:block">{num(p.sales)}</span>
                <div className="relative z-[1] flex items-center gap-1 md:contents">
                  <Switch size="sm" disabled={!canEdit} checked={p.isActive} onChange={(v) => toggle.mutate({ id: p.id, isActive: v }, { onError: (e) => toast.error(e) })} ariaLabel={p.isActive ? `${t('Désactiver', 'Turn off')} ${p.name}` : `${t('Activer', 'Turn on')} ${p.name}`} />
                  <div className="flex items-center">
                    <RowMenu busy={duplicate.isPending && duplicate.variables === p.id} editHref={`/stores/${storeId}/products/${p.id}`} viewHref={store ? salesPageUrl(store.slug, p.id) : null} shareUrl={store ? publicProductUrl({ ...store, ...(info.data ?? {}) }, p.id) : null} onDuplicate={() => onDuplicate(p)} onDelete={() => confirmDelete.show(p)} canEdit={canEdit} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {list.data && <Pager page={page} pageSize={list.data.pageSize} total={list.data.total} onPage={setPage} unit={t('produits', 'products')} />}

      <ConfirmDialog
        open={confirmDelete.open}
        onClose={confirmDelete.close}
        title={t('Supprimer ce produit ?', 'Delete this product?')}
        message={
          <>
            <strong className="text-fg">{confirmDelete.value?.name}</strong> {t('sera supprimé définitivement. Les commandes passées restent consultables.', 'will be deleted for good. Past orders stay available.')}
          </>
        }
        confirmLabel={t('Supprimer', 'Delete')}
        danger
        loading={del.isPending}
        onConfirm={() =>
          confirmDelete.value &&
          del.mutate(confirmDelete.value.id, {
            onSuccess: () => {
              toast.success(t('Produit supprimé', 'Product deleted'))
              confirmDelete.close()
            },
            onError: (e) => toast.error(e),
          })
        }
      />
    </>
  )
}
