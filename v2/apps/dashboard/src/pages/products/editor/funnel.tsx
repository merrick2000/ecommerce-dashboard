/**
 * Pack de produits et tunnel de vente (order bump, upsells / offres de repli, page de remerciement).
 * Les offres pointent vers d'autres produits de la boutique ; le prix spécial est fixé ici et revérifié par l'API.
 */
import type { FunnelOffer } from '@zuri/shared'
import { useQuery } from '@tanstack/react-query'
import { ArrowDown, Plus, Trash2 } from 'lucide-react'
import { Badge, Button, Card, Input, Select, Switch, Textarea } from '@/components/ui'
import { useCan, useStoreId } from '@/hooks/auth'
import { useProducts } from '@/hooks/resources'
import { api } from '@/lib/api'
import { currencyLabel, isoDay, money } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { ProductListItem } from '@/lib/types'
import { NumberField } from './fields'
import type { Form, SectionProps } from './sections'

type Upsell = NonNullable<Form['funnel']>['upsells'][number]
const newId = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 8)}`
const emptyFunnel = (): NonNullable<Form['funnel']> => ({ bump: null, upsells: [], thankYou: null })

function useCatalog(selfId: string | null, type: Form['type']) {
  const products = useProducts()
  const list = (products.data ?? []).filter((p) => p.id !== selfId && p.type === type)
  return { list, byId: new Map(list.map((p) => [p.id, p])) }
}

function ProductSelect({ value, onChange, list, label = t('Produit', 'Product'), error }: { value: string; onChange: (id: string) => void; list: ProductListItem[]; label?: string; error?: string }) {
  return (
    <Select
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      error={error}
      hint={(() => {
        const name = list.find((p) => p.id === value)?.name
        return name && name.length > 52 ? name : undefined
      })()}
      options={[{ value: '', label: list.length ? t('Choisir un produit…', 'Choose a product…') : t('Crée d’abord un autre produit', 'Create another product first') }, ...list.map((p) => ({ value: p.id, title: p.name, label: p.name, meta: `${p.isActive ? '' : t('Inactif · ', 'Inactive · ')}${money(p.price.effective, p.price.currency)}` }))]}
    />
  )
}

/** Une offre (bump, upsell, repli) : produit, prix spécial, titre, texte, libellés des boutons. */
function OfferFields({ offer, onChange, list, currency, errorPrefix, errors, buttons = true }: { offer: FunnelOffer; onChange: (o: FunnelOffer) => void; list: ProductListItem[]; currency: string; errorPrefix: string; errors: SectionProps['errors']; buttons?: boolean }) {
  const regular = list.find((p) => p.id === offer.productId)?.price.effective
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <ProductSelect
        value={offer.productId}
        list={list}
        error={errors[`${errorPrefix}.productId`]}
        onChange={(productId) => {
          const p = list.find((x) => x.id === productId)
          onChange({ ...offer, productId, price: offer.price || (p ? Math.round(p.price.effective * 0.7) : 0), title: offer.title || (p ? `${t('Ajoute', 'Add')} ${p.name}` : '') })
        }}
      />
      <NumberField label={t('Prix spécial', 'Special price')} value={offer.price} onChange={(v) => onChange({ ...offer, price: v ?? 0 })} suffix={currencyLabel(currency)} error={errors[`${errorPrefix}.price`]} hint={regular ? `${t('Prix normal :', 'Regular price:')} ${money(regular, currency)}` : undefined} />
      <Input label={t('Titre', 'Title')} value={offer.title} onChange={(e) => onChange({ ...offer, title: e.target.value })} maxLength={120} error={errors[`${errorPrefix}.title`]} placeholder={t('Ex. Ajoute la brosse démêlante à -30 %', 'E.g. Add the detangling brush at 30% off')} wrapClass="sm:col-span-2" />
      <Textarea label={t('Texte', 'Text')} optional rows={2} value={offer.text} onChange={(e) => onChange({ ...offer, text: e.target.value })} maxLength={600} placeholder={t('Pourquoi le prendre maintenant, en une ou deux phrases.', 'Why take it now, in one or two sentences.')} wrapClass="sm:col-span-2" />
      {buttons && (
        <>
          <Input label={t('Bouton oui', 'Yes button')} optional value={offer.acceptLabel} onChange={(e) => onChange({ ...offer, acceptLabel: e.target.value })} maxLength={60} placeholder={t('Oui, j’ajoute à ma commande', 'Yes, add it to my order')} />
          <Input label={t('Bouton non', 'No button')} optional value={offer.declineLabel} onChange={(e) => onChange({ ...offer, declineLabel: e.target.value })} maxLength={80} placeholder={t('Non merci, je passe', 'No thanks, skip')} />
        </>
      )}
    </div>
  )
}

const blankOffer = (prefix: string): FunnelOffer => ({ id: newId(prefix), productId: '', variantId: null, price: 0, title: '', text: '', image: null, acceptLabel: '', declineLabel: '' })

// ─── Pack ────────────────────────────────────────────────────────────────────

export function BundleSection({ form, set, errors, currency, productId }: SectionProps & { productId: string | null }) {
  const { list, byId } = useCatalog(productId, form.type)
  const items = form.bundle?.items ?? []
  const on = items.length > 0 || form.bundle !== null
  const separate = items.reduce((a, i) => a + (byId.get(i.productId)?.price.effective ?? 0) * i.quantity, 0)
  const setItems = (next: typeof items) => set({ bundle: { items: next } })
  return (
    <Card collapsible title={t('Pack de produits', 'Product pack')} description={t('Vends plusieurs produits ensemble à un prix de pack. Le stock et le prix d’achat de chaque produit sont pris en compte.', 'Sell several products together at a pack price. The stock and cost of each product are taken into account.')}>
      <Switch
        checked={on}
        onChange={(v) => set({ bundle: v ? { items: [{ productId: '', variantId: null, quantity: 1 }, { productId: '', variantId: null, quantity: 1 }] } : null })}
        label={t('Ce produit est un pack', 'This product is a pack')}
        description={form.type === 'digital' ? t('Ex. 3 ebooks : chaque fichier est livré après paiement.', 'E.g. 3 ebooks: each file is delivered after payment.') : t('Ex. perruque + bonnet + brosse : le stock de chaque produit est réservé.', 'E.g. wig + cap + brush: stock is reserved for each product.')}
      />
      {on && (
        <div className="mt-4 space-y-3">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-[1fr_6rem_auto] items-end gap-2">
              <ProductSelect label={`${t('Produit', 'Product')} ${i + 1}`} value={it.productId} list={list} error={errors[`bundle.items.${i}.productId`]} onChange={(productId) => setItems(items.map((x, k) => (k === i ? { ...x, productId } : x)))} />
              <NumberField label={t('Quantité', 'Quantity')} value={it.quantity} onChange={(v) => setItems(items.map((x, k) => (k === i ? { ...x, quantity: Math.max(1, Math.min(50, v ?? 1)) } : x)))} />
              <Button variant="ghost" size="icon" onClick={() => setItems(items.filter((_, k) => k !== i))} aria-label={t('Retirer du pack', 'Remove from pack')} disabled={items.length <= 2}>
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          {errors['bundle.items'] && <p className="text-[13px] text-red-600">{errors['bundle.items']}</p>}
          <Button size="sm" onClick={() => setItems([...items, { productId: '', variantId: null, quantity: 1 }])} disabled={items.length >= 20}>
            <Plus className="size-4" /> {t('Ajouter un produit', 'Add a product')}
          </Button>
          {separate > 0 && (
            <p className="rounded-lg bg-surface-2 p-3 text-[13px]">
              {t('Valeur séparée :', 'Separate value:')} <strong>{money(separate, currency)}</strong>
              {form.price > 0 && separate > form.price ? (
                <>
                  {' '}· {t('le client économise', 'the customer saves')} <strong>{money(separate - form.price, currency)}</strong> ({Math.round(((separate - form.price) / separate) * 100)} %). {t('Affiché sur la page de vente.', 'Shown on the sales page.')}
                </>
              ) : (
                ` · ${t('fixe un prix de pack plus bas pour afficher l’économie.', 'set a lower pack price to show the savings.')}`
              )}
            </p>
          )}
        </div>
      )}
    </Card>
  )
}

// ─── Tunnel ──────────────────────────────────────────────────────────────────

function FunnelStats({ productId, currency }: { productId: string; currency: string }) {
  const storeId = useStoreId()
  const from = isoDay(new Date(Date.now() - 29 * 86400_000))
  const to = isoDay(new Date())
  const q = useQuery({
    queryKey: ['store', storeId, 'stats', 'funnel', productId, from],
    queryFn: () =>
      api.get<{ ordersWithFunnel: number; bump: { offered: number; accepted: number; rate: number | null; revenueBooked: number | null }; offers: { id: string; title: string; role: string; accepted: number; declined: number; rate: number | null }[]; revenue: { booked: number | null } }>(`/stores/${storeId}/stats/funnel`, { from, to, productId }),
  })
  if (!q.data || !q.data.ordersWithFunnel) return <p className="text-sm text-muted">{t('Pas encore de commande avec ce tunnel sur les 30 derniers jours.', 'No orders with this funnel in the last 30 days yet.')}</p>
  const d = q.data
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-surface-2 p-3">
          <p className="text-[12px] text-muted">{t('Order bump accepté', 'Order bump accepted')}</p>
          <p className="text-lg font-semibold">{d.bump.rate != null ? `${d.bump.rate} %` : '-'}</p>
          <p className="text-[12px] text-muted">
            {d.bump.accepted} {t('sur', 'of')} {d.bump.offered}
          </p>
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <p className="text-[12px] text-muted">{t('Chiffre ajouté par le tunnel', 'Revenue added by the funnel')}</p>
          <p className="text-lg font-semibold">{d.revenue.booked != null ? money(d.revenue.booked, currency) : '-'}</p>
          <p className="text-[12px] text-muted">{t('hors annulées et retours', 'excluding cancellations and returns')}</p>
        </div>
      </div>
      {d.offers.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {d.offers.map((o) => (
            <li key={o.id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <Badge>{o.role === 'downsell' ? t('Repli', 'Downsell') : 'Upsell'}</Badge>
              <span className="min-w-0 flex-1 truncate">{o.title}</span>
              <span className="tabular text-muted">
                {o.accepted} {t('oui', 'yes')} · {o.declined} {t('non', 'no')}
              </span>
              <span className="tabular w-14 text-right font-semibold">{o.rate != null ? `${o.rate} %` : '-'}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function FunnelSection({ form, set, errors, currency, productId }: SectionProps & { productId: string | null }) {
  const { list } = useCatalog(null, form.type)
  const canStats = useCan('stats.view')
  const f = form.funnel ?? emptyFunnel()
  const setF = (patch: Partial<NonNullable<Form['funnel']>>) => {
    const next = { ...f, ...patch }
    set({ funnel: !next.bump && !next.upsells.length && !next.thankYou ? null : next })
  }
  const setUpsell = (i: number, u: Upsell) => setF({ upsells: f.upsells.map((x, k) => (k === i ? u : x)) })
  const isCod = form.payment?.method === 'cod'
  return (
    <div className="space-y-4">
      <Card collapsible title="Order bump" description={t('Une case à cocher sur le formulaire : « Ajoute aussi… ». Le client l’ajoute en un geste, sans quitter la page.', 'A checkbox on the form: "Also add…". The customer adds it in one tap, without leaving the page.')}>
        <Switch checked={!!f.bump} onChange={(v) => setF({ bump: v ? blankOffer('bump') : null })} label={t('Proposer un order bump', 'Offer an order bump')} />
        {f.bump && (
          <div className="mt-4">
            <OfferFields offer={f.bump} onChange={(bump) => setF({ bump })} list={list} currency={currency} errorPrefix="funnel.bump" errors={errors} buttons={false} />
          </div>
        )}
      </Card>

      <Card collapsible
        title={t('Offres après la commande', 'Post-order offers')}
        description={
          isCod
            ? t('Juste après la commande, une offre en un clic. En paiement à la livraison, le produit s’ajoute à la même commande : le livreur encaisse le tout.', 'Right after the order, a one-click offer. With cash on delivery, the product is added to the same order: the courier collects it all.')
            : t('Juste après la commande, avant le paiement : le produit s’ajoute à la commande et le client paie le tout en une fois.', 'Right after the order, before payment: the product is added to the order and the customer pays it all at once.')
        }
      >
        <div className="space-y-4">
          {f.upsells.map((u, i) => (
            <div key={u.id} className="rounded-xl border border-line p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold">{t('Offre', 'Offer')} {i + 1}</p>
                <Button variant="ghost" size="icon" onClick={() => setF({ upsells: f.upsells.filter((_, k) => k !== i) })} aria-label={t('Supprimer l’offre', 'Delete offer')}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <OfferFields offer={u} onChange={(o) => setUpsell(i, { ...u, ...o })} list={list} currency={currency} errorPrefix={`funnel.upsells.${i}`} errors={errors} />
              <div className="mt-4 border-t border-line pt-4">
                <Switch checked={!!u.downsell} onChange={(v) => setUpsell(i, { ...u, downsell: v ? blankOffer('down') : null })} label={t('Offre de repli si le client refuse', 'Fallback offer if the customer says no')} description={t('Ex. un produit moins cher, ou le même à un prix plus bas.', 'E.g. a cheaper product, or the same one at a lower price.')} />
                {u.downsell && (
                  <div className="mt-3 rounded-lg bg-surface-2 p-3">
                    <p className="mb-2 flex items-center gap-1.5 text-[13px] text-muted">
                      <ArrowDown className="size-3.5" /> {t('Proposée seulement si l’offre', 'Shown only if offer')} {i + 1} {t('est refusée', 'is declined')}
                    </p>
                    <OfferFields offer={u.downsell} onChange={(d) => setUpsell(i, { ...u, downsell: d })} list={list} currency={currency} errorPrefix={`funnel.upsells.${i}.downsell`} errors={errors} />
                  </div>
                )}
              </div>
            </div>
          ))}
          {f.upsells.length < 3 && (
            <Button onClick={() => setF({ upsells: [...f.upsells, { ...blankOffer('up'), downsell: null }] })}>
              <Plus className="size-4" /> {t('Ajouter une offre', 'Add an offer')}
            </Button>
          )}
          {form.payment?.method === 'integration' && <p className="text-[13px] text-amber-700 dark:text-amber-400">{t('Paiement sur une plateforme externe : les offres après commande ne s’affichent pas (le client quitte la page pour payer).', 'Payment on an external platform: post-order offers are not shown (the customer leaves the page to pay).')}</p>}
        </div>
      </Card>

      <Card collapsible title={t('Page de remerciement', 'Thank-you page')} description={t('Un bouton d’action après la commande : groupe WhatsApp, chaîne, autre produit… Le titre et le message se règlent dans le formulaire de commande (onglet Paiement).', 'An action button after the order: WhatsApp group, channel, another product… The title and message are set in the order form (Payment tab).')}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label={t('Texte du bouton', 'Button text')} optional value={f.thankYou?.buttonLabel ?? ''} onChange={(e) => setF({ thankYou: e.target.value || f.thankYou?.buttonUrl ? { buttonLabel: e.target.value, buttonUrl: f.thankYou?.buttonUrl ?? '' } : null })} maxLength={60} placeholder={t('Rejoins le groupe WhatsApp', 'Join the WhatsApp group')} error={errors['funnel.thankYou.buttonLabel']} />
          <Input label={t('Lien du bouton', 'Button link')} optional type="url" value={f.thankYou?.buttonUrl ?? ''} onChange={(e) => setF({ thankYou: e.target.value || f.thankYou?.buttonLabel ? { buttonLabel: f.thankYou?.buttonLabel ?? '', buttonUrl: e.target.value } : null })} placeholder="https://chat.whatsapp.com/…" error={errors['funnel.thankYou.buttonUrl']} />
        </div>
      </Card>

      {productId && canStats && (form.funnel?.bump || form.funnel?.upsells.length) ? (
        <Card collapsible title={t('Résultats du tunnel', 'Funnel results')} description={t('30 derniers jours, commandes de ce produit.', 'Last 30 days, orders for this product.')}>
          <FunnelStats productId={productId} currency={currency} />
        </Card>
      ) : null}
    </div>
  )
}
