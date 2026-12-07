import { checkoutSettingsSchema, CTA_STYLES, PAGE_BLOCKS, STICKY_CTA_DEFAULTS, TEMPLATES, type CheckoutSettings, type StickyCta } from '@zuri/shared'
import { Eye, EyeOff } from 'lucide-react'
import { DragHandle, draggingClass, useSortable } from '@/components/Sortable'
import { useState, type FormEvent } from 'react'
import { useToast } from '@/components/Toast'
import { Button, Card, CollapseAll, cx, ErrorState, Field, Input, Segmented, Select, Skeleton, Switch, TagInput } from '@/components/ui'
import { useCheckoutSettings, useProducts, usePromoCodes, useSaveCheckoutSettings } from '@/hooks/resources'
import { useCurrentStore, useMe } from '@/hooks/auth'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { serverErrors, validate, type Errors } from '@/lib/form'
import { CTA_STYLE_LABEL, PAGE_BLOCK_LABEL, TEMPLATE_LABEL } from '@/lib/labels'
import { SaveBar } from '@/components/SaveBar'
import { NumberField } from '../products/editor/fields'
import { SalesPopupEditor } from './SalesPopupEditor'
import { UrgencyEditor } from './UrgencyEditor'
import { MarketingPopupsEditor } from './MarketingPopupsEditor'
import { lmap, t } from '@/lib/i18n'

const PAYMENT_LOGOS = ['mtn', 'moov', 'orange', 'wave', 'free', 'airtel', 'mpesa', 'visa', 'mastercard', 'paypal', 'celtiis', 'togocom']

const LAYOUTS: { value: CheckoutSettings['desktopLayout']; readonly label: string; readonly description: string }[] = [
  { value: 'product_split', get label() { return t('Style boutique', 'Store style') }, get description() { return t('Image à gauche ; titre, prix et formulaire à droite.', 'Image on the left; title, price and form on the right.') } },
  { value: 'form_side', get label() { return t('Formulaire à droite', 'Form on the right') }, get description() { return t('Toute la page à gauche, le formulaire à côté.', 'The whole page on the left, the form next to it.') } },
  { value: 'single', get label() { return t('Une colonne', 'One column') }, get description() { return t('Comme sur téléphone, centré.', 'Like on a phone, centered.') } },
]

/** Petit schéma de la mise en page (image, texte, formulaire). */
function LayoutSketch({ kind, titleAbove }: { kind: CheckoutSettings['desktopLayout']; titleAbove: boolean }) {
  const img = 'rounded bg-line-strong/60'
  const line = 'h-1.5 rounded bg-line-strong'
  const form = 'rounded border border-accent/60 bg-accent/15'
  return (
    <div className="aspect-[16/10] rounded-lg border border-line bg-surface-2 p-2" aria-hidden>
      {kind === 'product_split' && (
        <div className="flex h-full flex-col gap-1.5">
          {titleAbove && <div className={cx(line, 'w-2/3 h-2')} />}
          <div className="grid flex-1 grid-cols-2 gap-1.5">
            <div className={img} />
            <div className="flex flex-col gap-1">
              {!titleAbove && <div className={cx(line, 'h-2 w-5/6')} />}
              <div className={cx(line, 'w-1/2')} />
              <div className={cx(form, 'flex-1')} />
            </div>
          </div>
        </div>
      )}
      {kind === 'form_side' && (
        <div className="grid h-full grid-cols-[1.4fr_1fr] gap-1.5">
          <div className="flex flex-col gap-1">
            <div className={cx(img, 'h-1/2')} />
            <div className={cx(line, 'w-5/6')} />
            <div className={cx(line, 'w-2/3')} />
            <div className={cx(line, 'w-3/4')} />
          </div>
          <div className={form} />
        </div>
      )}
      {kind === 'single' && (
        <div className="mx-auto flex h-full w-1/2 flex-col gap-1">
          <div className={cx(img, 'h-2/5')} />
          <div className={cx(line, 'w-5/6')} />
          <div className={cx(form, 'flex-1')} />
        </div>
      )}
    </div>
  )
}

/** Complète la mise en page avec les blocs absents (nouveaux blocs ajoutés au produit). */
function normalize(s: CheckoutSettings): CheckoutSettings {
  const present = new Set(s.pageLayout.map((b) => b.block))
  return { ...s, cart: s.cart ?? { enabled: false }, desktopLayout: s.desktopLayout ?? 'form_side', titlePosition: s.titlePosition ?? 'beside', stickyCta: { ...STICKY_CTA_DEFAULTS, ...s.stickyCta }, pageLayout: [...s.pageLayout, ...PAGE_BLOCKS.filter((b) => !present.has(b)).map((block) => ({ block, visible: false }))] }
}

export type CheckoutSection = 'page' | 'popups' | 'proof' | 'recovery'
const SAVED: Record<CheckoutSection, string> = lmap({ page: ['Page de vente mise à jour', 'Sales page updated'], popups: ['Popups enregistrées', 'Popups saved'], proof: ['Preuve sociale et urgence enregistrées', 'Social proof and urgency saved'], recovery: ['Relances enregistrées', 'Follow-ups saved'] })

function Form({ initial, canEdit, section }: { initial: CheckoutSettings; canEdit: boolean; section: CheckoutSection }) {
  const save = useSaveCheckoutSettings()
  const promos = usePromoCodes().list
  // Panier en observation : visible seulement pour les comptes ouverts par le super admin.
  const cartAllowed = !!useMe().data?.features.cart
  const toast = useToast()
  const [s, setS] = useState(() => normalize(initial))
  const [base, setBase] = useState(() => JSON.stringify(normalize(initial)))
  const [errors, setErrors] = useState<Errors>({})
  const set = (patch: Partial<CheckoutSettings>) => setS((x) => ({ ...x, ...patch }))
  const dirty = JSON.stringify(s) !== base
  const u = s.urgency
  const st = s.stickyCta
  const layoutSort = useSortable(s.pageLayout, (pageLayout) => set({ pageLayout }))
  const setSticky = (patch: Partial<StickyCta>) => set({ stickyCta: { ...st, ...patch } })


  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = validate(checkoutSettingsSchema, s)
    if (v.errors) {
      setErrors(v.errors)
      toast.error(t('Certains champs sont à corriger', 'Some fields need fixing'))
      return
    }
    setErrors({})
    save.mutate(v.data, {
      onSuccess: () => {
        setBase(JSON.stringify(s))
        toast.success(SAVED[section])
      },
      onError: (err) => {
        const fe = serverErrors(err)
        if (fe) setErrors(fe)
        else toast.error(err)
      },
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <fieldset disabled={!canEdit} className="space-y-4">
        {(section === 'page' || section === 'proof') && <CollapseAll className="-mb-2" />}
        {section === 'page' && <>
        <Card collapsible title={t('Mise en page sur ordinateur', 'Layout on computer')} description={t('Sur téléphone, tout s’affiche sur une colonne, le formulaire après le prix.', 'On phones, everything shows in one column, with the form after the price.')}>
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              {LAYOUTS.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  onClick={() => set({ desktopLayout: l.value })}
                  aria-pressed={s.desktopLayout === l.value}
                  className={cx('rounded-xl border p-3 text-left transition', s.desktopLayout === l.value ? 'border-accent bg-accent/10 ring-1 ring-accent' : 'border-line hover:border-line-strong')}
                >
                  <LayoutSketch kind={l.value} titleAbove={s.titlePosition === 'above'} />
                  <span className="mt-2 block text-sm font-semibold">{l.label}</span>
                  <span className="block text-xs text-muted">{l.description}</span>
                </button>
              ))}
            </div>
            {s.desktopLayout === 'product_split' && (
              <Field label={t('Position du titre', 'Title position')}>
                <Segmented
                  label={t('Position du titre', 'Title position')}
                  value={s.titlePosition}
                  onChange={(titlePosition) => set({ titlePosition })}
                  options={[
                    { value: 'beside', label: t('À côté de l’image', 'Next to the image') },
                    { value: 'above', label: t('Au-dessus de l’image', 'Above the image') },
                  ]}
                />
              </Field>
            )}
          </div>
        </Card>

        {cartAllowed && <Card collapsible title={t('Panier', 'Cart')} description={t('Le client peut ajouter plusieurs produits de votre boutique et passer une seule commande. Les produits doivent se payer de la même façon (tous à la livraison, ou tous en ligne).', 'Customers can add several products from your store and place a single order. The products must be paid the same way (all on delivery, or all online).')}>
          <Switch checked={s.cart.enabled} onChange={(enabled) => set({ cart: { ...s.cart, enabled } })} label={t('Activer le panier', 'Turn on the cart')} description={s.cart.enabled ? t('Un bouton « Ajouter au panier » apparaît sur vos pages et sur la page d’accueil de la boutique.', 'An "Add to cart" button appears on your pages and on the store home page.') : t('Désactivé : chaque commande concerne un seul produit, comme aujourd’hui.', 'Off: each order is for a single product, as it is today.')} />
          {s.cart.enabled && (
            <div className="mt-4">
              <Segmented
                showLabel
                label={t('Boutons sur la liste des produits', 'Buttons on the product list')}
                value={s.cart.catalogButtons ?? 'cart'}
                onChange={(catalogButtons) => set({ cart: { ...s.cart, catalogButtons } })}
                options={[
                  { value: 'cart', label: t('Ajouter au panier', 'Add to cart') },
                  { value: 'buy', label: t('Acheter', 'Buy') },
                  { value: 'both', label: t('Les deux', 'Both') },
                ]}
              />
              <p className="mt-1.5 text-[13px] text-muted">
                {(s.cart.catalogButtons ?? 'cart') === 'cart'
                  ? t('Le client ajoute les produits au panier sans quitter la liste.', 'Customers add products to the cart without leaving the list.')
                  : (s.cart.catalogButtons ?? 'cart') === 'buy'
                    ? t('« Acheter » ouvre directement le formulaire de commande du produit.', '“Buy” opens the product’s order form directly.')
                    : t('Chaque produit affiche « Ajouter au panier » et « Acheter ».', 'Each product shows “Add to cart” and “Buy”.')}
              </p>
            </div>
          )}
        </Card>}
        <Card collapsible title={t('Apparence', 'Appearance')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label={t('Modèle', 'Template')} value={s.template} onChange={(e) => set({ template: e.target.value as CheckoutSettings['template'] })} options={TEMPLATES.map((tp) => ({ value: tp, label: TEMPLATE_LABEL[tp] ?? tp }))} />
            <Field label={t('Couleur principale', 'Main color')} error={errors.primaryColor}>
              <div className="flex gap-2">
                <input type="color" aria-label={t('Choisir la couleur', 'Pick the color')} value={/^#[0-9a-f]{6}$/i.test(s.primaryColor) ? s.primaryColor : '#f59e0b'} onChange={(e) => set({ primaryColor: e.target.value })} className="h-10 w-12 cursor-pointer rounded-lg border border-line-strong bg-surface p-1" />
                <Input aria-label={t('Code couleur', 'Color code')} value={s.primaryColor} onChange={(e) => set({ primaryColor: e.target.value })} className="font-mono" />
              </div>
            </Field>
            <Input label={t('Texte du bouton', 'Button text')} value={s.ctaText} onChange={(e) => set({ ctaText: e.target.value })} error={errors.ctaText} />
            <Select label={t('Style du bouton', 'Button style')} value={s.ctaStyle} onChange={(e) => set({ ctaStyle: e.target.value as CheckoutSettings['ctaStyle'] })} options={CTA_STYLES.map((c) => ({ value: c, label: CTA_STYLE_LABEL[c] ?? c }))} />
          </div>
        </Card>

        <Card collapsible title={t('Réassurance', 'Trust signals')}>
          <div className="space-y-4">
            <TagInput label={t('Badges de confiance', 'Trust badges')} placeholder={t('Ex. Livraison rapide, Paiement à la livraison', 'E.g. Fast delivery, Cash on delivery')} value={s.trustBadges} onChange={(trustBadges) => set({ trustBadges: trustBadges.slice(0, 8) })} hint={t('8 maximum.', '8 maximum.')} error={errors.trustBadges} />
            <Field label={t('Logos de paiement affichés', 'Payment logos shown')}>
              <div className="flex flex-wrap gap-1.5">
                {PAYMENT_LOGOS.map((l) => {
                  const on = s.paymentLogos.includes(l)
                  return (
                    <button
                      key={l}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set({ paymentLogos: on ? s.paymentLogos.filter((x) => x !== l) : [...s.paymentLogos, l] })}
                      className={cx('rounded-full border px-3 py-1 text-[13px] font-medium capitalize', on ? 'border-accent bg-accent-soft' : 'border-line-strong text-muted hover:text-fg')}
                    >
                      {l}
                    </button>
                  )
                })}
              </div>
            </Field>
          </div>
        </Card>

        <Card collapsible title={t('Ordre des blocs', 'Block order')} description={t('Glissez la poignée pour changer l’ordre ; l’œil affiche ou masque un bloc.', 'Drag the handle to change the order; the eye shows or hides a block.')}>
          <ol ref={layoutSort.listRef} className={cx('divide-y divide-line rounded-lg border border-line', layoutSort.dragging && 'select-none')}>
            {s.pageLayout.map((b, i) => (
              <li key={b.block} {...layoutSort.itemProps(i)} className={cx('flex items-center gap-2 px-3 py-2', !b.visible && 'bg-surface-2/50', layoutSort.dragIndex === i && draggingClass)}>
                <DragHandle {...layoutSort.handleProps(i, PAGE_BLOCK_LABEL[b.block] ?? b.block)} className="-ml-1" />
                <span className="tabular w-5 text-[12px] text-subtle">{i + 1}</span>
                <span className={cx('flex-1 text-sm', !b.visible && 'text-muted line-through')}>{PAGE_BLOCK_LABEL[b.block] ?? b.block}</span>
                <Button size="sm" variant="ghost" onClick={() => set({ pageLayout: s.pageLayout.map((x, k) => (k === i ? { ...x, visible: !x.visible } : x)) })} aria-label={b.visible ? `${t('Masquer', 'Hide')} ${PAGE_BLOCK_LABEL[b.block]}` : `${t('Afficher', 'Show')} ${PAGE_BLOCK_LABEL[b.block]}`}>
                  {b.visible ? <Eye className="size-4" /> : <EyeOff className="size-4 text-subtle" />}
                </Button>
              </li>
            ))}
          </ol>
        </Card>

        <Card collapsible title={t('Bouton d’achat collant', 'Sticky buy button')} summary={st.enabled ? `${t('Activé', 'On')} · ${st.devices === 'all' ? t('mobile et ordinateur', 'mobile and computer') : t('mobile', 'mobile')} · ${st.position === 'top' ? t('en haut', 'top') : t('en bas', 'bottom')}` : t('Désactivé', 'Off')} description={t('Il suit le client pendant qu’il fait défiler la page, pour commander à tout moment.', 'It follows customers as they scroll the page, so they can order at any time.')}>
          <div className="space-y-5">
            <Switch checked={st.enabled} onChange={(enabled) => setSticky({ enabled })} label={t('Afficher le bouton collant', 'Show the sticky button')} />
            {st.enabled && (
              <>
                {/* Aperçu en direct du bandeau. */}
                <div className="overflow-hidden rounded-xl border border-line bg-surface-2 p-3">
                  <div className={cx('flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 shadow-sm', st.position === 'top' && 'flex-row')}>
                    {st.showThumbnail && <span className="size-10 shrink-0 rounded-lg bg-surface-2" aria-hidden />}
                    {st.showPrice && <span className="text-sm font-extrabold whitespace-nowrap">15 000 FCFA</span>}
                    <span className="flex-1 truncate rounded-lg px-3 py-2 text-center text-sm font-bold text-white" style={{ background: s.primaryColor }}>
                      {(st.text.trim() || t('Commander maintenant', 'Order now')).replace('{produit}', t('Montre X1', 'X1 Watch')).replace('{prix}', '15 000 FCFA').replace('{prix_barre}', '18 000 FCFA').replace('{boutique}', t('Ma boutique', 'My store'))}
                    </span>
                  </div>
                  <p className="mt-2 text-center text-xs text-muted">{t('Aperçu :', 'Preview:')} {st.position === 'top' ? t('en haut de l’écran', 'top of the screen') : t('en bas de l’écran', 'bottom of the screen')}, {st.devices === 'all' ? t('mobile et ordinateur', 'mobile and computer') : t('sur mobile', 'on mobile')}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t('Appareils', 'Devices')}>
                    <Segmented label={t('Appareils', 'Devices')} value={st.devices} onChange={(devices) => setSticky({ devices })} options={[{ value: 'mobile', label: t('Mobile', 'Mobile') }, { value: 'all', label: t('Mobile et ordinateur', 'Mobile and computer') }]} />
                  </Field>
                  <Field label={t('Position', 'Position')}>
                    <Segmented label={t('Position', 'Position')} value={st.position} onChange={(position) => setSticky({ position })} options={[{ value: 'bottom', label: t('En bas', 'Bottom') }, { value: 'top', label: t('En haut', 'Top') }]} />
                  </Field>
                </div>
                <Select
                  label={t('Quand l’afficher', 'When to show it')}
                  value={st.trigger}
                  onChange={(e) => setSticky({ trigger: e.target.value as StickyCta['trigger'] })}
                  options={[
                    { value: 'after_hero', label: t('Après l’image principale (recommandé)', 'After the main image (recommended)') },
                    { value: 'immediate', label: t('Dès l’arrivée sur la page', 'As soon as the page opens') },
                    { value: 'scroll', label: t('Après un pourcentage de défilement', 'After scrolling a percentage of the page') },
                  ]}
                />
                {st.trigger === 'scroll' && <NumberField label={t('Défilement', 'Scroll')} value={st.scrollPercent} onChange={(v) => setSticky({ scrollPercent: Math.min(90, Math.max(5, v ?? 25)) })} suffix="%" wrapClass="sm:max-w-xs" error={errors['stickyCta.scrollPercent']} />}
                <Input
                  label={t('Texte du bouton', 'Button text')}
                  optional
                  placeholder={t('Vide : texte par défaut', 'Empty: default text')}
                  maxLength={60}
                  value={st.text}
                  onChange={(e) => setSticky({ text: e.target.value })}
                  hint={t('Variables : {produit}, {prix}, {prix_barre}, {boutique}. Ex. « Je commande à {prix} ».', 'Variables: {produit}, {prix}, {prix_barre}, {boutique}. E.g. "Order now for {prix}".')}
                  error={errors['stickyCta.text']}
                />
                <Select
                  label={t('Animation', 'Animation')}
                  value={st.animation}
                  onChange={(e) => setSticky({ animation: e.target.value as StickyCta['animation'] })}
                  options={[
                    { value: 'none', label: t('Aucune', 'None') },
                    { value: 'pulse', label: t('Pulsation douce', 'Soft pulse') },
                    { value: 'shake', label: t('Petit balancement toutes les 4 s', 'Small shake every 4 s') },
                  ]}
                />
                <div className="space-y-3">
                  <Switch checked={st.showPrice} onChange={(showPrice) => setSticky({ showPrice })} label={t('Afficher le prix', 'Show the price')} />
                  <Switch checked={st.showThumbnail} onChange={(showThumbnail) => setSticky({ showThumbnail })} label={t('Afficher la miniature du produit', 'Show the product thumbnail')} />
                  <Switch checked={st.hideNearForm} onChange={(hideNearForm) => setSticky({ hideNearForm })} label={t('Masquer quand le formulaire est visible', 'Hide when the form is visible')} description={t('Évite un bouton en double à côté du formulaire.', 'Avoids a duplicate button next to the form.')} />
                </div>
              </>
            )}
          </div>
        </Card>
        </>}

        {section === 'proof' && <>
        <Card collapsible title={t('Urgence', 'Urgency')} summary={[u.countdown?.enabled && t('Compte à rebours', 'Countdown'), u.limitedStock?.enabled && t('Stock limité', 'Limited stock'), u.viewers?.enabled && t('Visiteurs', 'Visitors')].filter(Boolean).join(' · ') || t('Rien d’activé', 'Nothing turned on')}>
          <UrgencyEditor value={u} onChange={(urgency) => set({ urgency })} errors={errors} />
        </Card>

        <Card collapsible title={t('Popup de ventes récentes', 'Recent sales popup')} summary={s.salesPopup.enabled ? `${t('Activée', 'On')} · ${(s.salesPopup.entries ?? []).length} ${(s.salesPopup.entries ?? []).length > 1 ? t('messages ajoutés', 'messages added') : t('message ajouté', 'message added')}` : t('Désactivée', 'Off')}>
          <SalesPopupEditor value={s.salesPopup} onChange={(salesPopup) => set({ salesPopup })} errors={errors} />
        </Card>
        </>}

        {section === 'popups' && <>
        <Card collapsible title={t('Popups marketing', 'Marketing popups')} summary={`${(s.marketingPopups ?? []).filter((x) => x.enabled).length} ${t('active(s) sur', 'active out of')} ${(s.marketingPopups ?? []).length}`}>
          <MarketingPopupsEditor value={s.marketingPopups ?? []} onChange={(marketingPopups) => set({ marketingPopups })} accent={s.primaryColor} />
        </Card>
        </>}

        {section === 'recovery' && <>
        <Card collapsible title={t('Panier abandonné', 'Abandoned cart')} summary={s.abandonedCart.enabled ? t('Relances activées', 'Follow-ups on') : t('Désactivé', 'Off')}>
          <div className="space-y-4">
            <Switch checked={s.abandonedCart.enabled} onChange={(enabled) => set({ abandonedCart: { ...s.abandonedCart, enabled } })} label={t('Relancer les paniers abandonnés', 'Follow up on abandoned carts')} description={t('Relance des visiteurs ayant laissé leurs coordonnées sans commander.', 'Follows up with visitors who left their contact details without ordering.')} />
            {s.abandonedCart.enabled && (
              <Select
                label={t('Code promo offert dans la relance', 'Promo code offered in the follow-up')}
                value={s.abandonedCart.promoCodeId != null ? String(s.abandonedCart.promoCodeId) : ''}
                onChange={(e) => set({ abandonedCart: { ...s.abandonedCart, promoCodeId: e.target.value ? Number(e.target.value) : null } })}
                options={[{ value: '', label: t('Aucun', 'None') }, ...(promos.data ?? []).filter((p) => p.isActive).map((p) => ({ value: String(p.id), label: `${p.code} (${p.type === 'percentage' ? `−${p.value} %` : `−${p.value}`})` }))]}
                hint={promos.data?.length === 0 ? t('Créez un code dans « Codes promo » pour en proposer un.', 'Create a code in "Promo codes" to offer one.') : undefined}
                wrapClass="sm:max-w-sm"
              />
            )}
          </div>
        </Card>
        </>}
      </fieldset>

      {canEdit && <SaveBar submit dirty={dirty} saving={save.isPending} onDiscard={() => setS(JSON.parse(base) as CheckoutSettings)} />}
    </form>
  )
}

/** Réglages de la page de vente, une section à la fois (Paramètres : page ; Marketing : popups, preuve sociale, relances). */
export function CheckoutSettingsForm({ canEdit, section = 'page' }: { canEdit: boolean; section?: CheckoutSection }) {
  const { data, error, isPending, refetch } = useCheckoutSettings()
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-96 rounded-xl" />
  const parsed = checkoutSettingsSchema.safeParse(data.settings)
  return <Form initial={parsed.success ? parsed.data : checkoutSettingsSchema.parse({})} canEdit={canEdit} section={section} />
}


