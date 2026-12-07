/**
 * Sections de l'éditeur produit. Chaque section reçoit l'état complet du
 * formulaire (forme `ProductInput` du schéma partagé) et un setter partiel.
 */
import {
  checkoutSettingsSchema,
  CTA_STYLES,
  CURRENCIES,
  INTEGRATION_PLATFORMS,
  NATIVE_PROVIDERS,
  type IntegrationPlatform,
  type OrderForm,
  type PaymentChoice,
  type ProductContent,
  type ProductInput,
  type QuantityOffer,
} from '@zuri/shared'
import { CreditCard, ExternalLink, FileUp, GripVertical, HandCoins, Paperclip, Star, Trash2, Truck, Wallet } from 'lucide-react'
import { useManualPayment } from '@/pages/settings/ManualPaymentSettings'
import { DescriptionAI } from './DescriptionAI'
import { lazy, Suspense, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, Field, Input, Segmented, Select, Skeleton, Switch, Textarea } from '@/components/ui'
import { DragHandle, draggingClass, useSortable } from '@/components/Sortable'
import { useCan, useCurrentStore } from '@/hooks/auth'
import { uploadFile, useCheckoutSettings, usePaymentAccounts, useProducts } from '@/hooks/resources'
import { normalizeForm, OrderFormBuilder } from '@/pages/settings/OrderFormBuilder'
import { errorMessage } from '@/lib/api'
import type { Errors } from '@/lib/form'
import { currencyLabel, fileSize, money } from '@/lib/format'
import { intlLocale, lmap, t } from '@/lib/i18n'
import { CTA_STYLE_LABEL, PROVIDER_LABEL } from '@/lib/labels'
import { ImageUpload, ListEditor, NumberField, PreviewImage } from './fields'
import { INSERT_CTA_EVENT, newCtaId } from './ctaSlot'

const RichText = lazy(() => import('./RichText'))

export type Form = ProductInput
export interface SectionProps {
  form: Form
  set: (patch: Partial<Form>) => void
  errors: Errors
  currency: string
}

const setContent = (p: SectionProps, patch: Partial<ProductContent>) => p.set({ content: { ...p.form.content, ...patch } })
const opt = (s: string) => (s.trim() === '' ? undefined : s)
const nul = (s: string) => (s.trim() === '' ? null : s)

// ─── Général ─────────────────────────────────────────────────────────────────

export function GeneralSection(p: SectionProps) {
  const { form, set, errors, currency } = p
  const cur = currencyLabel(currency)
  const promo = form.promo
  const effective =
    promo.type === 'percentage' ? form.price * (1 - Math.min(promo.value, 100) / 100) : promo.type === 'fixed' ? Math.max(0, form.price - promo.value) : form.price
  return (
    <div className="space-y-4">
      <Card collapsible title={t('Informations', 'Details')}>
        <div className="space-y-4">
          <Input label={t('Nom du produit', 'Product name')} value={form.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} placeholder={t('Ex. Montre connectée X1', 'E.g. X1 smartwatch')} />
          <CategoryField value={form.category ?? ''} onChange={(category) => set({ category: category.trim() || null })} error={errors.category} />
          <Switch checked={form.isActive} onChange={(v) => set({ isActive: v })} label={t('Produit en vente', 'Product on sale')} description={t('Inactif, la page de vente n’accepte pas de commande.', 'When inactive, the sales page does not accept orders.')} />
        </div>
      </Card>

      <Card collapsible title={t('Photos', 'Photos')} description={t('La photo est la première chose que voient vos clients : elle donne envie et rassure. Une photo prise au téléphone, à la lumière du jour, suffit.', 'The photo is the first thing your customers see: it makes them want the product and builds trust. A phone photo taken in daylight is enough.')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageUpload label={t('Photo du produit', 'Product photo')} hint={t('En haut de la page de vente, et dans les aperçus de lien WhatsApp et Facebook.', 'At the top of the sales page, and in WhatsApp and Facebook link previews.')} preset="cover" aspect="video" value={form.coverImage} onChange={(coverImage) => set({ coverImage })} error={errors.coverImage} />
          <ImageUpload label={t('Miniature (facultative)', 'Thumbnail (optional)')} hint={t('Image carrée des listes et du panier. Sans miniature, la photo du produit est utilisée.', 'Square image for lists and the cart. Without a thumbnail, the product photo is used.')} preset="thumbnail" value={form.thumbnail} onChange={(thumbnail) => set({ thumbnail })} error={errors.thumbnail} />
        </div>
        {!form.coverImage && <p className="mt-3 text-[13px] text-muted">{t('Pas encore de photo ? Vous pouvez enregistrer et l’ajouter plus tard, mais un produit avec photo attire nettement plus de clients.', 'No photo yet? You can save and add it later, but a product with a photo draws far more customers.')}</p>}
        <p className="mt-2 text-[13px] text-muted">{t('D’autres photos du produit ? Ajoutez-les dans l’onglet Médias.', 'More product photos? Add them in the Media tab.')}</p>
      </Card>

      <Card collapsible title={t('Prix', 'Price')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label={t('Prix de vente', 'Sale price')} value={form.price} onChange={(v) => set({ price: v ?? 0 })} suffix={cur} error={errors.price} />
          <NumberField label={t('Prix barré', 'Compare-at price')} optional value={form.compareAtPrice} onChange={(v) => set({ compareAtPrice: v })} suffix={cur} error={errors.compareAtPrice} hint={t('Affiché barré pour montrer la réduction.', 'Shown crossed out to highlight the discount.')} />
          <NumberField
            label={t('Prix d’achat (coût)', 'Cost price')}
            optional
            value={form.costPrice ?? null}
            onChange={(v) => set({ costPrice: v })}
            suffix={cur}
            error={errors.costPrice}
            hint={
              form.costPrice != null && form.price > 0
                ? `${t('Marge par unité :', 'Margin per unit:')} ${(form.price - form.costPrice).toLocaleString(intlLocale())} ${cur} (${Math.round(((form.price - form.costPrice) / form.price) * 100)} %), ${t('avant livraison et pub. Jamais visible des clients.', 'before delivery and ads. Never shown to customers.')}`
                : t('Ce que te coûte une unité. Sert à calculer ton bénéfice réel. Jamais visible des clients.', 'What one unit costs you. Used to work out your real profit. Never shown to customers.')
            }
          />
        </div>
        <div className="mt-5 space-y-4 border-t border-line pt-5">
          <Field label={t('Promotion', 'Discount')}>
            <Segmented
              label={t('Type de promotion', 'Discount type')}
              value={promo.type}
              onChange={(type) => set({ promo: { ...promo, type } })}
              options={[
                { value: 'none', label: t('Aucune', 'None') },
                { value: 'percentage', label: t('Pourcentage', 'Percentage') },
                { value: 'fixed', label: t('Montant fixe', 'Fixed amount') },
              ]}
            />
          </Field>
          {promo.type !== 'none' && (
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberField label={t('Valeur', 'Value')} value={promo.value} onChange={(v) => set({ promo: { ...promo, value: v ?? 0 } })} suffix={promo.type === 'percentage' ? '%' : cur} error={errors['promo.value']} />
              <Input label={t('Libellé', 'Label')} optional placeholder={t('Ex. -20 % aujourd’hui', 'E.g. 20% off today')} value={promo.label ?? ''} onChange={(e) => set({ promo: { ...promo, label: opt(e.target.value) } })} error={errors['promo.label']} />
              <Select
                label={t('Affichage', 'Display')}
                value={promo.display}
                onChange={(e) => set({ promo: { ...promo, display: e.target.value as Form['promo']['display'] } })}
                options={[
                  { value: 'strikethrough', label: t('Prix barré', 'Crossed-out price') },
                  { value: 'strikethrough_text', label: t('Prix barré + texte', 'Crossed-out price + text') },
                  { value: 'text_only', label: t('Texte seul', 'Text only') },
                ]}
              />
              <p className="text-sm text-muted sm:col-span-3">
                {t('Prix affiché :', 'Displayed price:')} <strong className="tabular text-fg">{money(effective, currency)}</strong>
              </p>
            </div>
          )}
        </div>
      </Card>

      <Card collapsible title={t('Prix dans d’autres devises', 'Prices in other currencies')} description={t('Les visiteurs de ces pays voient et paient ce prix, et peuvent aussi choisir leur devise. Pour les autres pays : votre prix de base, ou une conversion au taux du jour si vous l’activez dans Paramètres, Boutique.', 'Visitors from these countries see and pay this price, and can also pick their currency. Other countries: your base price, or a conversion at today’s rate if you turn it on in Settings, Store.')}>
        <ListEditor<Form['currencyPrices'][number]>
          items={form.currencyPrices}
          onChange={(currencyPrices) => set({ currencyPrices })}
          create={() => ({ currency: currency === 'XAF' ? 'XOF' : 'XAF', price: 0 })}
          addLabel={t('Ajouter une devise', 'Add a currency')}
          max={CURRENCIES.length}
          render={(cp, update, i) => (
            <div className="grid grid-cols-2 gap-3">
              <Select aria-label={t('Devise', 'Currency')} value={cp.currency} onChange={(e) => update({ currency: e.target.value as Form['currencyPrices'][number]['currency'] })} options={CURRENCIES.filter((c) => c !== currency).map((c) => ({ value: c, label: c }))} />
              <NumberField ariaLabel={t('Prix', 'Price')} value={cp.price} onChange={(v) => update({ price: v ?? 0 })} suffix={currencyLabel(cp.currency)} error={errors[`currencyPrices.${i}.price`]} />
            </div>
          )}
        />
      </Card>
    </div>
  )
}

// ─── Page de vente ───────────────────────────────────────────────────────────

export function SalesPageSection(p: SectionProps) {
  const { form, errors } = p
  const c = form.content
  return (
    <div className="space-y-4">
      <Card collapsible title={t('En-tête de la page', 'Page header')} description={t('Ce que le client voit en premier, à côté ou au-dessus de l’image.', 'What the customer sees first, next to or above the image.')}>
        <div className="space-y-4">
          <Input label={t('Sur-titre', 'Eyebrow text')} optional maxLength={80} placeholder={t('Ex. Complément alimentaire · Hommes dès 40 ans', 'E.g. Dietary supplement · Men 40+')} value={c.kicker ?? ''} onChange={(e) => setContent(p, { kicker: opt(e.target.value) })} error={errors['content.kicker']} />
          <Input
            label={t('Titre accrocheur', 'Catchy headline')}
            optional
            maxLength={160}
            placeholder={t('Ex. Vous vous levez encore 2, 3 fois par nuit ?', 'E.g. Still getting up 2 or 3 times a night?')}
            hint={t('Remplace le nom du produit en grand. Le nom reste affiché juste en dessous.', 'Replaces the large product name. The name still shows just below.')}
            value={c.headline ?? ''}
            onChange={(e) => setContent(p, { headline: opt(e.target.value) })}
            error={errors['content.headline']}
          />
          <Textarea label={t('Accroche', 'Tagline')} optional rows={2} maxLength={300} placeholder={t('Ex. Retrouvez des nuits calmes et votre vitalité, naturellement.', 'E.g. Get back calm nights and your energy, naturally.')} value={c.tagline ?? ''} onChange={(e) => setContent(p, { tagline: opt(e.target.value) })} error={errors['content.tagline']} />
        </div>
      </Card>

      <Card collapsible title={t('Description', 'Description')}>
        <Suspense fallback={<Skeleton className="h-56 rounded-lg" />}>
          <RichText
            label={t('Description du produit', 'Product description')}
            value={form.description}
            onChange={(description) => p.set({ description })}
            placeholder={t('Décrivez le produit, ses bénéfices…', 'Describe the product and its benefits…')}
            images={[...new Set([form.coverImage, ...form.content.gallery].filter((x): x is string => !!x && /^(https?:)?\/\//.test(x)))]}
            ctas={form.content.descriptionCtas.filter((x) => x.id).map((x) => ({ id: x.id!, text: x.text }))}
          />
        </Suspense>
        <DescriptionAI
          html={form.description ?? ''}
          name={form.name}
          features={c.features}
          price={form.price}
          type={form.type}
          onChange={(description) => p.set({ description })}
        />
        {errors.description && <p className="mt-1 text-[13px] text-red-600">{errors.description}</p>}
      </Card>

      <Card collapsible title={t('Texte personnalisé', 'Custom text')} description={t('Bloc libre (HTML simple accepté), placé selon la mise en page de la boutique.', 'Free-form block (simple HTML accepted), placed according to the store layout.')}>
        <Textarea aria-label={t('Texte personnalisé', 'Custom text')} rows={4} value={c.customText ?? ''} onChange={(e) => setContent(p, { customText: opt(e.target.value) })} error={errors['content.customText']} />
      </Card>

      <Card collapsible title={t('Points forts', 'Key points')}>
        <div className="space-y-3">
          <Select
            label={t('Position', 'Position')}
            value={c.featuresPosition}
            onChange={(e) => setContent(p, { featuresPosition: e.target.value as ProductContent['featuresPosition'] })}
            options={[
              { value: 'before_description', label: t('Avant la description', 'Before the description') },
              { value: 'after_description', label: t('Après la description', 'After the description') },
              { value: 'hidden', label: t('Masqués', 'Hidden') },
            ]}
          />
          <ListEditor
            items={c.features}
            onChange={(features) => setContent(p, { features })}
            create={() => ''}
            addLabel={t('Ajouter un point fort', 'Add a key point')}
            max={30}
            render={(f, _u, i) => (
              <Input aria-label={`${t('Point fort', 'Key point')} ${i + 1}`} value={f} placeholder={t('Ex. Livraison en 24 h', 'E.g. Delivery in 24 hours')} onChange={(e) => setContent(p, { features: c.features.map((x, k) => (k === i ? e.target.value : x)) })} error={errors[`content.features.${i}`]} />
            )}
          />
        </div>
      </Card>

      <Card collapsible title={t('Vidéo', 'Video')}>
        <div className="space-y-4">
          <Switch checked={c.video !== null} onChange={(on) => setContent(p, { video: on ? { url: '', position: 'before_description' } : null })} label={t('Afficher une vidéo', 'Show a video')} description={t('YouTube, Facebook, TikTok…', 'YouTube, Facebook, TikTok…')} />
          {c.video && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={t('URL de la vidéo', 'Video URL')} placeholder="https://youtube.com/…" value={c.video.url} onChange={(e) => setContent(p, { video: { ...c.video!, url: e.target.value } })} error={errors['content.video.url']} wrapClass="sm:col-span-2" />
              <Input label={t('Titre', 'Title')} optional value={c.video.title ?? ''} onChange={(e) => setContent(p, { video: { ...c.video!, title: opt(e.target.value) } })} />
              <Select
                label={t('Position', 'Position')}
                value={c.video.position}
                onChange={(e) => setContent(p, { video: { ...c.video!, position: e.target.value as NonNullable<ProductContent['video']>['position'] } })}
                options={[
                  { value: 'after_hero', label: t('Sous l’image principale', 'Below the main image') },
                  { value: 'before_description', label: t('Avant la description', 'Before the description') },
                  { value: 'after_description', label: t('Après la description', 'After the description') },
                ]}
              />
            </div>
          )}
        </div>
      </Card>

      <Card collapsible title={t('Questions fréquentes', 'FAQ')}>
        <ListEditor
          items={c.faqs}
          onChange={(faqs) => setContent(p, { faqs })}
          create={() => ({ question: '', answer: '' })}
          addLabel={t('Ajouter une question', 'Add a question')}
          max={40}
          empty={t('Les FAQ rassurent et répondent aux objections (livraison, garantie…).', 'FAQs reassure customers and answer objections (delivery, warranty…).')}
          render={(f, update, i) => (
            <div className="space-y-3">
              <Input aria-label={t('Question', 'Question')} placeholder={t('Question', 'Question')} value={f.question} onChange={(e) => update({ question: e.target.value })} error={errors[`content.faqs.${i}.question`]} />
              <Textarea aria-label={t('Réponse', 'Answer')} placeholder={t('Réponse', 'Answer')} rows={2} value={f.answer} onChange={(e) => update({ answer: e.target.value })} error={errors[`content.faqs.${i}.answer`]} />
            </div>
          )}
        />
      </Card>

      <Card collapsible
        title={t('Témoignages', 'Testimonials')}
        actions={
          <Select
            aria-label={t('Style des témoignages', 'Testimonial style')}
            className="h-8 w-auto"
            value={c.testimonialsStyle}
            onChange={(e) => setContent(p, { testimonialsStyle: e.target.value as ProductContent['testimonialsStyle'] })}
            options={[
              { value: 'cards', label: t('Cartes', 'Cards') },
              { value: 'minimal', label: t('Minimal', 'Minimal') },
              { value: 'highlight', label: t('Mis en avant', 'Highlighted') },
            ]}
          />
        }
      >
        <ListEditor<ProductContent['testimonials'][number]>
          items={c.testimonials}
          onChange={(testimonials) => setContent(p, { testimonials })}
          create={() => ({ name: '', rating: 5, text: '' })}
          addLabel={t('Ajouter un témoignage', 'Add a testimonial')}
          max={40}
          render={(tm, update, i) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input aria-label={t('Nom', 'Name')} placeholder={t('Nom', 'Name')} value={tm.name} onChange={(e) => update({ name: e.target.value })} error={errors[`content.testimonials.${i}.name`]} />
              <Input aria-label={t('Ville', 'City')} placeholder={t('Ville (facultatif)', 'City (optional)')} value={tm.city ?? ''} onChange={(e) => update({ city: opt(e.target.value) })} />
              <div className="flex items-center gap-1 sm:col-span-2" role="radiogroup" aria-label={t('Note', 'Rating')}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={tm.rating === n} aria-label={`${n} ${n > 1 ? t('étoiles', 'stars') : t('étoile', 'star')}`} onClick={() => update({ rating: n })} className="p-0.5">
                    <Star className={cx('size-5', n <= tm.rating ? 'fill-amber-400 text-amber-400' : 'text-line-strong')} />
                  </button>
                ))}
              </div>
              <Textarea aria-label={t('Avis', 'Review')} placeholder={t('Avis du client', 'Customer review')} rows={2} value={tm.text} onChange={(e) => update({ text: e.target.value })} wrapClass="sm:col-span-2" error={errors[`content.testimonials.${i}.text`]} />
            </div>
          )}
        />
      </Card>

      <Card collapsible title={t('Boutons dans la description', 'Buttons in the description')} description={t('Boutons d’appel à l’action insérés entre les paragraphes.', 'Call-to-action buttons placed between paragraphs.')}>
        <ListEditor<ProductContent['descriptionCtas'][number]>
          items={c.descriptionCtas}
          onChange={(descriptionCtas) => {
            // Bouton supprimé de la liste : son emplacement dans le texte disparaît aussi.
            const keep = new Set(descriptionCtas.map((x) => x.id))
            let description = p.form.description
            for (const r of c.descriptionCtas) if (r.id && !keep.has(r.id)) description = description.replace(new RegExp(`<div[^>]*data-cta-slot="${r.id}"[^>]*>\\s*</div>`, 'g'), '')
            p.set({ description, content: { ...c, descriptionCtas } })
          }}
          create={() => ({ id: newCtaId(), text: t('Commander maintenant', 'Order now'), action: 'scroll_to_form', style: 'default', alignment: 'center', afterParagraph: 1 })}
          addLabel={t('Ajouter un bouton', 'Add a button')}
          max={20}
          render={(cta, update, i) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label={t('Texte', 'Text')} value={cta.text} onChange={(e) => update({ text: e.target.value })} error={errors[`content.descriptionCtas.${i}.text`]} />
              <Input label={t('Sous-texte', 'Subtext')} optional value={cta.subText ?? ''} onChange={(e) => update({ subText: opt(e.target.value) })} />
              <Select
                label={t('Action', 'Action')}
                value={cta.action}
                onChange={(e) => update({ action: e.target.value as 'scroll_to_form' | 'custom_url' })}
                options={[
                  { value: 'scroll_to_form', label: t('Aller au formulaire', 'Go to the form') },
                  { value: 'custom_url', label: t('Ouvrir un lien', 'Open a link') },
                ]}
              />
              {cta.action === 'custom_url' && <Input label={t('Lien', 'Link')} placeholder="https://…" value={cta.url ?? ''} onChange={(e) => update({ url: opt(e.target.value) })} error={errors[`content.descriptionCtas.${i}.url`]} />}
              <Select label={t('Style', 'Style')} value={cta.style} onChange={(e) => update({ style: e.target.value as (typeof CTA_STYLES)[number] })} options={CTA_STYLES.map((s) => ({ value: s, label: CTA_STYLE_LABEL[s] ?? s }))} />
              <Select
                label={t('Alignement', 'Alignment')}
                value={cta.alignment}
                onChange={(e) => update({ alignment: e.target.value as 'left' | 'center' | 'full' })}
                options={[
                  { value: 'left', label: t('Gauche', 'Left') },
                  { value: 'center', label: t('Centré', 'Centered') },
                  { value: 'full', label: t('Pleine largeur', 'Full width') },
                ]}
              />
              <CtaPlacement id={cta.id} placed={!!cta.id && form.description.includes(`data-cta-slot="${cta.id}"`)} afterParagraph={cta.afterParagraph} onParagraph={(v) => update({ afterParagraph: v })} />
            </div>
          )}
        />
      </Card>

      <Card collapsible title={t('Popup de ventes récentes', 'Recent sales popup')} description={t('« Awa de Cotonou vient de commander… ». Style et messages se règlent dans Marketing, Preuve sociale et urgence.', '"Awa from Cotonou just ordered…". Style and messages are set in Marketing, Social proof and urgency.')}>
        <Select
          label={t('Sur ce produit', 'On this product')}
          value={c.salesPopup ?? 'inherit'}
          onChange={(e) => setContent(p, { salesPopup: e.target.value as 'inherit' | 'on' | 'off' })}
          options={[
            { value: 'inherit', label: t('Selon le réglage de la boutique', 'Follow the store setting') },
            { value: 'on', label: t('Toujours affichée', 'Always shown') },
            { value: 'off', label: t('Jamais affichée', 'Never shown') },
          ]}
          wrapClass="sm:max-w-sm"
        />
      </Card>

      <Card collapsible title={t('Popups marketing', 'Marketing popups')} description={t('Code promo à la sortie, formulaire abandonné… Elles se créent dans Marketing, Popups.', 'Exit discount code, abandoned form… Create them in Marketing, Popups.')}>
        <Select
          label={t('Sur ce produit', 'On this product')}
          value={c.marketingPopups ?? 'inherit'}
          onChange={(e) => setContent(p, { marketingPopups: e.target.value as 'inherit' | 'off' })}
          options={[
            { value: 'inherit', label: t('Selon le réglage de chaque popup', 'Follow each popup setting') },
            { value: 'off', label: t('Aucune popup marketing', 'No marketing popups') },
          ]}
          wrapClass="sm:max-w-sm"
        />
      </Card>

      <Card collapsible title={t('Urgence', 'Urgency')} description={t('Compte à rebours, stock limité, visiteurs : réglés dans Marketing, Preuve sociale et urgence.', 'Countdown, limited stock, visitors: set in Marketing, Social proof and urgency.')}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label={t('Sur ce produit', 'On this product')}
            value={c.urgency ?? 'inherit'}
            onChange={(e) => setContent(p, { urgency: e.target.value as 'inherit' | 'off' })}
            options={[
              { value: 'inherit', label: t('Selon le réglage de la boutique', 'Follow the store setting') },
              { value: 'off', label: t('Masquée', 'Hidden') },
            ]}
          />
          {(c.urgency ?? 'inherit') !== 'off' && (
            <NumberField label={t('Stock affiché pour ce produit', 'Stock shown for this product')} value={c.stockLeft ?? null} onChange={(v) => setContent(p, { stockLeft: v ?? undefined })} hint={t('Vide : le nombre de la boutique.', 'Empty: the store number.')} />
          )}
        </div>
      </Card>

      <Card collapsible title={t('Bouton WhatsApp', 'WhatsApp button')}>
        <div className="space-y-4">
          <Switch checked={c.whatsapp.enabled} onChange={(enabled) => setContent(p, { whatsapp: { ...c.whatsapp, enabled } })} label={t('Afficher le bouton WhatsApp flottant', 'Show the floating WhatsApp button')} />
          {c.whatsapp.enabled && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={t('Numéro WhatsApp', 'WhatsApp number')} type="tel" inputMode="tel" placeholder="+229 97 00 00 00" value={c.whatsapp.phone ?? ''} onChange={(e) => setContent(p, { whatsapp: { ...c.whatsapp, phone: opt(e.target.value) } })} error={errors['content.whatsapp.phone']} />
              <Select
                label={t('Position', 'Position')}
                value={c.whatsapp.position}
                onChange={(e) => setContent(p, { whatsapp: { ...c.whatsapp, position: e.target.value as 'left' | 'right' } })}
                options={[
                  { value: 'right', label: t('À droite', 'Right') },
                  { value: 'left', label: t('À gauche', 'Left') },
                ]}
              />
              <Textarea label={t('Message d’accueil', 'Welcome message')} optional rows={2} value={c.whatsapp.welcomeMessage ?? ''} onChange={(e) => setContent(p, { whatsapp: { ...c.whatsapp, welcomeMessage: opt(e.target.value) } })} wrapClass="sm:col-span-2" />
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

// ─── Médias ──────────────────────────────────────────────────────────────────

export function MediaSection(p: SectionProps) {
  const { form, set, errors } = p
  const gallery = form.content.gallery
  const gallerySort = useSortable(gallery, (next) => setContent(p, { gallery: next }), { mode: 'grid' })
  return (
    <div className="space-y-4">
      <Card collapsible title={t('Images principales', 'Main images')}>
        <div className="grid gap-6 sm:grid-cols-[2fr_1fr]">
          <ImageUpload label={t('Photo du produit (16:9)', 'Product photo (16:9)')} hint={t('Image en haut de la page de vente.', 'Image at the top of the sales page.')} preset="cover" aspect="video" value={form.coverImage} onChange={(coverImage) => set({ coverImage })} error={errors.coverImage} />
          <ImageUpload label={t('Miniature (1:1, facultative)', 'Thumbnail (1:1, optional)')} hint={t('Listes et panier. Sans miniature, la photo du produit est utilisée.', 'Lists and cart. Without a thumbnail, the product photo is used.')} preset="thumbnail" value={form.thumbnail} onChange={(thumbnail) => set({ thumbnail })} error={errors.thumbnail} />
        </div>
      </Card>
      {form.type === 'physical' && (
        <Card collapsible title={t('Galerie', 'Gallery')} description={`${t('Photos supplémentaires du produit', 'Extra product photos')} (${gallery.length}/12). ${t('Glissez une photo pour changer l’ordre.', 'Drag a photo to change the order.')}`}>
          <div ref={gallerySort.listRef} className={cx('grid grid-cols-2 gap-4 sm:grid-cols-4', gallerySort.dragging && 'select-none')}>
            {gallery.map((src, i) => (
              <div key={src} {...gallerySort.itemProps(i)} className={cx('relative aspect-square overflow-hidden rounded-xl border border-line bg-surface-2', gallerySort.dragIndex === i && draggingClass)}>
                <PreviewImage src={src} />
                <span className="absolute top-1.5 left-1.5 rounded-full bg-black/60 text-white">
                  <DragHandle {...gallerySort.handleProps(i, `${t('la photo', 'photo')} ${i + 1}`)} className="text-white hover:bg-black/40 hover:text-white" />
                </span>
                <button type="button" onClick={() => setContent(p, { gallery: gallery.filter((_, k) => k !== i) })} className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1.5 text-white" aria-label={`${t('Retirer la photo', 'Remove photo')} ${i + 1}`}>
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
            {gallery.length < 12 && <ImageUpload label={t('Ajouter', 'Add')} preset="gallery" value={null} onChange={(v) => v && setContent(p, { gallery: [...gallery, v] })} />}
          </div>
        </Card>
      )}
    </div>
  )
}

// ─── Livraison (fichier digital ou logistique physique) ──────────────────────

function DigitalDelivery(p: SectionProps) {
  const { form, set, errors } = p
  const { storeId } = useCurrentStore()
  const toast = useToast()
  const input = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [sending, setSending] = useState<{ name: string; size: number } | null>(null)
  const busy = progress !== null
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploaded, setUploaded] = useState<{ name: string; size: number } | null>(null)
  const d = form.delivery ?? { type: 'file' as const, filePath: null }

  const pick = async (f: File | undefined) => {
    if (!f) return
    if (f.size > 500 * 1024 * 1024) return setUploadError(t('Fichier trop lourd : 500 Mo maximum.', 'File too large: 500 MB max.'))
    setUploadError(null)
    setSending({ name: f.name, size: f.size })
    setProgress(0)
    try {
      const r = await uploadFile(storeId, f, setProgress)
      set({ delivery: { type: 'file', filePath: r.key, content: d.content } })
      setUploaded({ name: r.name, size: r.size })
      toast.success(t('Fichier envoyé', 'File uploaded'))
    } catch (e) {
      setUploadError(errorMessage(e))
    } finally {
      setProgress(null)
      setSending(null)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <Card collapsible title={t('Livraison du produit digital', 'Digital product delivery')} description={t('Ce que le client reçoit après paiement.', 'What the customer gets after payment.')}>
      <div className="space-y-4">
        <Segmented
          label={t('Mode de livraison', 'Delivery method')}
          value={d.type}
          onChange={(type) => {
            const content = d.content ?? ''
            set({ delivery: type === 'file' ? { type: 'file', filePath: null, content } : type === 'external_url' ? { type: 'external_url', url: '', content } : { type: 'content', content } })
          }}
          options={[
            { value: 'file', label: t('Fichier', 'File') },
            { value: 'external_url', label: t('Lien externe', 'External link') },
            { value: 'content', label: t('Texte seulement', 'Text only') },
          ]}
        />
        {d.type === 'content' ? null : d.type === 'file' ? (
          <Field label={t('Fichier à télécharger', 'File to download')} error={uploadError ?? errors['delivery.filePath']} hint={t('PDF, ZIP, vidéo… 500 Mo max. Stocké en privé, lien signé après paiement.', 'PDF, ZIP, video… 500 MB max. Stored privately, signed link after payment.')}>
            {busy && sending ? (
              <div className="space-y-2 rounded-lg border border-line bg-surface-2 p-3" role="status" aria-live="polite">
                <div className="flex items-center gap-3">
                  <Paperclip className="size-4 shrink-0 text-muted" />
                  <p className="min-w-0 flex-1 truncate text-sm font-medium">{sending.name}</p>
                  <span className="text-xs text-muted">
                    {(progress ?? 0) >= 1 ? t('Finalisation…', 'Finishing…') : `${Math.round((progress ?? 0) * 100)} % · ${fileSize(sending.size)}`}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-accent transition-[width] duration-200" style={{ width: `${Math.round((progress ?? 0) * 100)}%` }} />
                </div>
                <p className="text-[12px] text-muted">{t('Gardez cette page ouverte pendant l’envoi.', 'Keep this page open while uploading.')}</p>
              </div>
            ) : d.filePath ? (
              <div className="flex items-center gap-3 rounded-lg border border-line bg-surface-2 p-3">
                <Paperclip className="size-4 shrink-0 text-muted" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{uploaded?.name ?? d.filePath.split('/').pop()}</p>
                  {uploaded && <p className="text-[12px] text-muted">{fileSize(uploaded.size)}</p>}
                </div>
                <Button size="sm" onClick={() => input.current?.click()} loading={busy}>
                  {t('Remplacer', 'Replace')}
                </Button>
              </div>
            ) : (
              <Button onClick={() => input.current?.click()} loading={busy} className="w-full sm:w-auto">
                <FileUp className="size-4" /> {t('Envoyer le fichier', 'Upload the file')}
              </Button>
            )}
            <input ref={input} type="file" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
          </Field>
        ) : (
          <Input label={t('Lien d’accès', 'Access link')} placeholder="https://drive.google.com/…" value={d.url} onChange={(e) => set({ delivery: { type: 'external_url', url: e.target.value, content: d.content } })} error={errors['delivery.url']} hint={t('Google Drive, Notion, espace membre…', 'Google Drive, Notion, members area…')} />
        )}
        <Field
          label={d.type === 'content' ? t('Contenu livré', 'Delivered content') : t('Message et boutons', 'Message and buttons')}
          optional={d.type !== 'content'}
          error={errors['delivery.content']}
          hint={t(
            'Affiché sur la page d’accès et envoyé par email : explications, liens, boutons pour télécharger, vous écrire sur WhatsApp ou rejoindre un groupe ou une chaîne. Après le premier accès, la page reste ouverte 5 minutes ; l’email, lui, reste.',
            'Shown on the access page and sent by email: instructions, links, buttons to download, message you on WhatsApp or join a group or channel. After the first access, the page stays open for 5 minutes; the email stays.',
          )}
        >
          <Suspense fallback={<Skeleton className="h-40 rounded-lg" />}>
          <RichText
            label={t('Contenu livré', 'Delivered content')}
            placeholder={t('Ex. Merci pour votre achat ! Voici comment accéder à votre formation…', 'E.g. Thank you for your purchase! Here is how to access your course…')}
            value={d.content ?? ''}
            onChange={(content) => set({ delivery: { ...d, content } as typeof d })}
            actions
          />
          </Suspense>
        </Field>
      </div>
    </Card>
  )
}

function PhysicalDelivery(p: SectionProps) {
  const { form, set, errors, currency } = p
  const hasVariants = form.variants.length > 0
  const variantSort = useSortable(form.variants, (variants) => set({ variants }))
  return (
    <div className="space-y-4">
      <Card collapsible title={t('Inventaire', 'Inventory')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="SKU" optional value={form.sku ?? ''} onChange={(e) => set({ sku: nul(e.target.value) })} error={errors.sku} />
          <NumberField label={t('Poids', 'Weight')} optional value={form.weightGrams} onChange={(weightGrams) => set({ weightGrams })} suffix="g" error={errors.weightGrams} />
          <div className="sm:col-span-2">
            <Switch checked={form.trackInventory} onChange={(trackInventory) => set({ trackInventory })} label={t('Suivre le stock', 'Track stock')} description={t('Le stock baisse à chaque commande et remonte en cas d’annulation ou de retour.', 'Stock goes down with each order and back up on cancellation or return.')} />
          </div>
          {form.trackInventory && !hasVariants && <NumberField label={t('Stock disponible', 'Available stock')} value={form.stock} onChange={(stock) => set({ stock })} error={errors.stock} />}
          {form.trackInventory && hasVariants && <p className="text-[13px] text-muted sm:col-span-2">{t('Le stock est géré par variante ci-dessous.', 'Stock is managed per variant below.')}</p>}
          {form.trackInventory && (
            <div className="sm:col-span-2">
              <Switch
                checked={Boolean(form.allowBackorder)}
                onChange={(allowBackorder) => set({ allowBackorder })}
                label={t('Accepter les réservations en rupture de stock', 'Accept reservations when out of stock')}
                description={
                  form.allowBackorder
                    ? t('En rupture, le client peut quand même remplir le formulaire : il est prévenu que le produit est épuisé et que vous le contacterez dès son retour. La commande arrive marquée « Réservation ». Le panier reste fermé pour ce produit.', 'When out of stock, customers can still fill in the form: they are told the product is sold out and that you will contact them once it is back. The order arrives marked “Reservation”. The cart stays closed for this product.')
                    : t('Désactivé : en rupture, le produit ne peut être ni commandé ni ajouté au panier.', 'Off: when out of stock, the product can be neither ordered nor added to the cart.')
                }
              />
            </div>
          )}
        </div>
      </Card>

      <Card collapsible title={t('Variantes', 'Variants')} description={t('Tailles, couleurs… Laissez le prix vide pour utiliser le prix du produit.', 'Sizes, colors… Leave the price empty to use the product price.')}>
        <div className="space-y-4">
          <Input label={t('Nom de l’option', 'Option name')} placeholder={t('Ex. Couleur, Taille', 'E.g. Color, Size')} value={form.variantLabel ?? ''} onChange={(e) => set({ variantLabel: nul(e.target.value) })} wrapClass="sm:max-w-xs" />
          <div className="hidden grid-cols-[28px_1.4fr_1fr_1fr_1fr_0.8fr_60px_40px] gap-2 px-1 text-[12px] font-medium text-muted md:grid">
            <span />
            <span>{t('Nom', 'Name')}</span>
            <span>SKU</span>
            <span>{t('Prix', 'Price')}</span>
            <span>{t('Coût', 'Cost')}</span>
            <span>{t('Stock', 'Stock')}</span>
            <span>{t('Actif', 'Active')}</span>
            <span />
          </div>
          <ul ref={variantSort.listRef} className={cx('space-y-2', variantSort.dragging && 'select-none')}>
            {form.variants.map((v, i) => {
              const update = (patch: Partial<Form['variants'][number]>) => set({ variants: form.variants.map((x, k) => (k === i ? { ...x, ...patch } : x)) })
              return (
                <li key={v.id ?? `new-${i}`} {...variantSort.itemProps(i)} className={cx('grid grid-cols-[28px_1fr_1fr] gap-2 rounded-xl border border-line p-3 md:grid-cols-[28px_1.4fr_1fr_1fr_1fr_0.8fr_60px_40px] md:items-start md:rounded-none md:border-0 md:p-0', variantSort.dragIndex === i && draggingClass)}>
                  <DragHandle {...variantSort.handleProps(i, `${t('la variante', 'variant')} ${v.name || i + 1}`)} className="row-span-3 mt-2 self-start md:row-span-1" />
                  <Input aria-label={t('Nom de la variante', 'Variant name')} placeholder={t('Nom', 'Name')} value={v.name} onChange={(e) => update({ name: e.target.value })} error={errors[`variants.${i}.name`]} wrapClass="col-span-2 md:col-span-1" />
                  <Input aria-label="SKU" placeholder="SKU" value={v.sku ?? ''} onChange={(e) => update({ sku: nul(e.target.value) })} />
                  <NumberField ariaLabel={t('Prix', 'Price')} placeholder={String(form.price)} value={v.price ?? null} onChange={(price) => update({ price })} suffix={currencyLabel(currency)} />
                  <NumberField ariaLabel={t('Prix d’achat', 'Cost price')} placeholder={form.costPrice != null ? String(form.costPrice) : t('Coût', 'Cost')} value={v.costPrice ?? null} onChange={(costPrice) => update({ costPrice })} suffix={currencyLabel(currency)} />
                  <NumberField ariaLabel="Stock" placeholder={form.trackInventory ? '0' : '-'} value={v.stock ?? null} onChange={(stock) => update({ stock })} error={errors[`variants.${i}.stock`]} />
                  <div className="flex h-10 items-center gap-2">
                    <Switch size="sm" checked={v.isActive} onChange={(isActive) => update({ isActive })} ariaLabel={`${t('Variante', 'Variant')} ${v.name || i + 1} ${t('active', 'active')}`} />
                    <span className="text-[13px] text-muted md:hidden">{t('Active', 'Active')}</span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => set({ variants: form.variants.filter((_, k) => k !== i) })} aria-label={t('Supprimer la variante', 'Delete variant')} className="justify-self-end text-red-600 dark:text-red-400">
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              )
            })}
          </ul>
          {form.variants.length < 50 && (
            <Button size="sm" onClick={() => set({ variants: [...form.variants, { name: '', isActive: true, sku: null, price: null, stock: null }] })}>
              + {t('Ajouter une variante', 'Add a variant')}
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

export function DeliverySection(p: SectionProps) {
  return p.form.type === 'digital' ? <DigitalDelivery {...p} /> : <PhysicalDelivery {...p} />
}

// ─── Offres par quantité ─────────────────────────────────────────────────────

export function OffersSection(p: SectionProps) {
  const { form, set, errors, currency } = p
  const newId = () => `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
  return (
    <Card collapsible title={t('Offres par quantité', 'Quantity offers')} description={t('Ex. 1 pour 15 000, 2 pour 27 000. Le client choisit l’offre sur la page de vente.', 'E.g. 1 for 15,000, 2 for 27,000. The customer picks the offer on the sales page.')}>
      <ListEditor<QuantityOffer>
        items={form.offers}
        onChange={(offers) => set({ offers })}
        create={() => {
          const q = (form.offers.at(-1)?.quantity ?? 1) + 1
          return { id: newId(), quantity: q, price: Math.round(form.price * q * 0.9) }
        }}
        addLabel={t('Ajouter une offre', 'Add an offer')}
        max={6}
        empty={t('Aucune offre : le client commande à l’unité au prix du produit.', 'No offers: the customer orders single units at the product price.')}
        render={(o, update, i) => {
          const full = form.price * o.quantity
          const saving = full > 0 ? Math.round((1 - o.price / full) * 100) : 0
          return (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <NumberField label={t('Quantité', 'Quantity')} value={o.quantity} onChange={(v) => update({ quantity: v ?? 1 })} error={errors[`offers.${i}.quantity`]} />
              <NumberField label={t('Prix total', 'Total price')} value={o.price} onChange={(v) => update({ price: v ?? 0 })} suffix={currencyLabel(currency)} error={errors[`offers.${i}.price`]} />
              <Input label={t('Libellé', 'Label')} optional placeholder={`${o.quantity} ${t('unités', 'units')}`} value={o.label ?? ''} onChange={(e) => update({ label: opt(e.target.value) })} />
              <Input label={t('Badge', 'Badge')} optional placeholder={t('Populaire', 'Popular')} value={o.badge ?? ''} onChange={(e) => update({ badge: opt(e.target.value) })} />
              <p className="tabular col-span-2 text-[13px] text-muted sm:col-span-4">
                {money(o.quantity > 0 ? o.price / o.quantity : 0, currency)} / {t('unité', 'unit')}
                {saving > 0 && <Badge tone="green" className="ml-2">−{saving} %</Badge>}
              </p>
            </div>
          )
        }}
      />
    </Card>
  )
}

// ─── Paiement ────────────────────────────────────────────────────────────────

const PLATFORM_LABEL: Record<IntegrationPlatform, string> = lmap({ chariow: ['Chariow', 'Chariow'], maketou: ['Maketou', 'Maketou'], selar: ['Selar', 'Selar'], link: ['Autre lien de paiement', 'Other payment link'] })

function ChoiceCard({ value, current, onSelect, icon, title, description, disabled, children }: { value: PaymentChoice; current: PaymentChoice; onSelect: (v: PaymentChoice) => void; icon: ReactNode; title: string; description: ReactNode; disabled?: boolean; children?: ReactNode }) {
  const checked = value === current
  return (
    <div className={cx('rounded-xl border transition-colors', checked ? 'border-accent bg-accent-soft/40 ring-1 ring-accent' : 'border-line', disabled && 'opacity-60')}>
      <label className={cx('flex items-start gap-3 p-4', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>
        <input type="radio" name="payment-method" value={value} checked={checked} disabled={disabled} onChange={() => onSelect(value)} className="mt-1 size-4 accent-amber-600" />
        <span className="mt-0.5 text-muted">{icon}</span>
        <span className="min-w-0">
          <span className="block font-medium">{title}</span>
          <span className="mt-0.5 block text-[13px] text-muted">{description}</span>
        </span>
      </label>
      {checked && children && <div className="border-t border-line px-4 pt-3 pb-4">{children}</div>}
    </div>
  )
}

export function PaymentSection(p: SectionProps) {
  const { form, set, errors } = p
  const { storeId } = useCurrentStore()
  const isOwner = useCan('payments.manage')
  const accounts = usePaymentAccounts(isOwner)
  const enabledNative = (accounts.data ?? []).filter((a) => a.enabled && (NATIVE_PROVIDERS as readonly string[]).includes(a.provider))
  // Rôle non propriétaire : la liste est inaccessible (403), on n'empêche pas le choix.
  const nativeKnownUnavailable = isOwner && accounts.isSuccess && enabledNative.length === 0
  const pay = form.payment
  const integ = pay.integration ?? { platform: 'chariow' as IntegrationPlatform, url: null, productId: null, freePrice: false }
  const select = (method: PaymentChoice) => set({ payment: { method, integration: method === 'integration' ? integ : null } })
  const setInteg = (patch: Partial<typeof integ>) => set({ payment: { method: 'integration', integration: { ...integ, ...patch } } })

  return (
    <Card collapsible title={t('Paiement', 'Payment')} description={t('Un seul mode de paiement par produit.', 'One payment method per product.')}>
      <div className="space-y-3" role="radiogroup" aria-label={t('Mode de paiement', 'Payment method')}>
        <ChoiceCard
          value="native"
          current={pay.method}
          onSelect={select}
          icon={<CreditCard className="size-5" />}
          title={t('Paiement intégré', 'Built-in payment')}
          disabled={nativeKnownUnavailable && pay.method !== 'native'}
          description={
            nativeKnownUnavailable ? (
              <>
                {t('Activez d’abord FeexPay, FedaPay, PayDunya ou pawaPay dans', 'First turn on FeexPay, FedaPay, PayDunya or pawaPay in')}{' '}
                <Link to={`/stores/${storeId}/settings?tab=payments`} className="font-medium text-accent underline">
                  {t('Paramètres → Paiements', 'Settings → Payments')}
                </Link>
                .
              </>
            ) : enabledNative.length ? (
              `${t('Mobile money via', 'Mobile money via')} ${enabledNative.map((a) => PROVIDER_LABEL[a.provider]).join(', ')}.`
            ) : (
              t('Mobile money via les moyens de paiement activés de la boutique.', 'Mobile money via the payment methods turned on for your store.')
            )
          }
        >
          {nativeKnownUnavailable && <p className="text-[13px] text-orange-700 dark:text-orange-400">{t('Aucun moyen de paiement n’est activé : les clients ne pourront pas payer.', 'No payment method is turned on: customers will not be able to pay.')}</p>}
        </ChoiceCard>

        <ChoiceCard value="integration" current={pay.method} onSelect={select} icon={<ExternalLink className="size-5" />} title={t('Intégration', 'Integration')} description={t('Paiement hébergé sur Chariow, Maketou, Selar ou un autre lien.', 'Payment hosted on Chariow, Maketou, Selar or another link.')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label={t('Plateforme', 'Platform')} value={integ.platform} onChange={(e) => setInteg({ platform: e.target.value as IntegrationPlatform })} options={INTEGRATION_PLATFORMS.map((x) => ({ value: x, label: PLATFORM_LABEL[x] }))} error={errors['payment.integration.platform'] ?? errors['payment.integration']} />
            {integ.platform === 'chariow' || integ.platform === 'maketou' ? (
              <Input label={`${t('ID produit', 'Product ID')} ${PLATFORM_LABEL[integ.platform]}`} value={integ.productId ?? ''} onChange={(e) => setInteg({ productId: nul(e.target.value) })} error={errors['payment.integration.productId']} hint={t('La clé API se règle dans Paramètres → Paiements.', 'The API key is set in Settings → Payments.')} />
            ) : (
              <Input label={t('Lien de paiement', 'Payment link')} placeholder="https://…" value={integ.url ?? ''} onChange={(e) => setInteg({ url: nul(e.target.value) })} error={errors['payment.integration.url']} />
            )}
            {integ.platform === 'maketou' && (
              <div className="sm:col-span-2">
                <Switch
                  label={t('Ce produit est en « Prix libre » sur Maketou', 'This product uses “Free pricing” on Maketou')}
                  checked={Boolean(integ.freePrice)}
                  onChange={(v) => setInteg({ freePrice: v })}
                />
                <p className="mt-1 text-[13px] text-muted">{t('Coché : le client paie le total affiché sur Zuri (avec les options et la quantité), à condition qu’il dépasse le prix minimum réglé sur Maketou. Décoché : il paie le prix fixé sur Maketou.', 'On: the customer pays the total shown on Zuri (with options and quantity), as long as it is above the minimum price set on Maketou. Off: they pay the price set on Maketou.')}</p>
              </div>
            )}
            {integ.platform === 'chariow' && <p className="text-[13px] text-muted sm:col-span-2">{t('Le client paie le prix fixé sur Chariow : gardez le même prix sur Zuri. Si le montant payé est plus bas, la vente est livrée et signalée dans la commande.', 'The customer pays the price set on Chariow: keep the same price on Zuri. If the amount paid is lower, the sale is delivered and flagged on the order.')}</p>}
            {integ.platform === 'selar' && (
              <Input label={t('Code produit Selar', 'Selar product code')} optional value={form.externalProductId ?? ''} onChange={(e) => set({ externalProductId: nul(e.target.value) })} error={errors.externalProductId} hint={t('Facultatif : Zuri reconnaît déjà le produit grâce à son lien Selar. Utile seulement si le code de la vente diffère (voir Connexions, Intégrations).', 'Optional: Zuri already recognises the product from its Selar link. Only useful if the sale code differs (see Connections, Integrations).')} wrapClass="sm:col-span-2" />
            )}
          </div>
        </ChoiceCard>

        <ChoiceCard
          value="cod"
          current={pay.method}
          onSelect={select}
          icon={form.type === 'physical' ? <Truck className="size-5" /> : <Wallet className="size-5" />}
          title={t('Paiement à la livraison', 'Cash on delivery')}
          disabled={form.type === 'digital'}
          description={form.type === 'digital' ? t('Réservé aux produits physiques.', 'For physical products only.') : t('Le client paie le livreur. Vous confirmez la commande par téléphone ou WhatsApp.', 'The customer pays the courier. You confirm the order by phone or WhatsApp.')}
        />
        <ChoiceCard
          value="manual"
          current={pay.method}
          onSelect={select}
          icon={<HandCoins className="size-5" />}
          title={t('Paiement manuel', 'Manual payment')}
          description={t('Nita, Wave, virement... Après sa commande, le client voit vos instructions pour son pays. Vous marquez la commande payée à réception.', 'Nita, Wave, bank transfer... After ordering, customers see your instructions for their country. You mark the order paid once received.')}
        >
          <ManualPaymentHint />
        </ChoiceCard>
        {errors['payment.method'] && <p className="text-[13px] text-red-600">{errors['payment.method']}</p>}
      </div>
    </Card>
  )
}

/** Manual payment chosen: reminds which methods customers will see, or that none is set up yet. */
function ManualPaymentHint() {
  const { storeId } = useCurrentStore()
  const isOwner = useCan('payments.manage')
  const manual = useManualPayment()
  const methods = manual.data?.methods ?? []
  const link = (
    <Link to={`/stores/${storeId}/settings?tab=payments`} className="font-medium text-accent underline">
      {t('Paramètres → Paiements', 'Settings → Payments')}
    </Link>
  )
  if (!isOwner) return <p className="text-[13px] text-muted">{t('Les instructions se règlent dans', 'Instructions are set in')} {link}.</p>
  if (manual.isPending) return null
  if (!methods.length)
    return (
      <p className="text-[13px] text-orange-700 dark:text-orange-400">
        {t('Aucun moyen de paiement manuel n’est encore réglé : ajoutez vos instructions dans', 'No manual payment method is set up yet: add your instructions in')} {link}.
      </p>
    )
  return (
    <p className="text-[13px] text-muted">
      {t('Moyens proposés :', 'Methods offered:')} {methods.map((m) => m.name).join(', ')}. {t('À modifier dans', 'Edit them in')} {link}.
    </p>
  )
}

// ─── Formulaire de commande (surcharge produit) ──────────────────────────────

export function OrderFormSection(p: SectionProps) {
  const { form } = p
  const { productId } = useParams()
  const { store } = useCurrentStore()
  const storeSettings = useCheckoutSettings()
  const custom = form.content.orderForm ?? null
  const fromStore = () => {
    const parsed = checkoutSettingsSchema.safeParse(storeSettings.data?.settings)
    return normalizeForm(parsed.success ? (parsed.data.form as OrderForm) : null)
  }
  return (
    <div className="mt-4 space-y-4">
      <Card collapsible title={t('Formulaire de commande', 'Order form')} description={t('Par défaut, le produit utilise le formulaire de la boutique (Paramètres, Formulaire de commande).', 'By default, the product uses the store form (Settings, Order form).')}>
        <Segmented
          label={t('Formulaire utilisé', 'Form used')}
          value={custom ? 'custom' : 'store'}
          onChange={(v) => setContent(p, { orderForm: v === 'custom' ? fromStore() : null })}
          options={[
            { value: 'store', label: t('Formulaire de la boutique', 'Store form') },
            { value: 'custom', label: t('Personnalisé pour ce produit', 'Custom for this product') },
          ]}
        />
        {p.errors['content.orderForm'] && <p className="mt-2 text-[13px] text-red-600">{p.errors['content.orderForm']}</p>}
      </Card>
      {custom && (
        <OrderFormBuilder
          value={normalizeForm(custom)}
          onChange={(orderForm) => setContent(p, { orderForm })}
          storeName={store?.name ?? t('Ma boutique', 'My store')}
          currency={p.currency}
          product={{ id: productId ?? null, type: form.type, active: form.isActive }}
        />
      )}
    </div>
  )
}

/** Catégorie du produit : texte libre, avec les catégories déjà utilisées dans la boutique en suggestion. */
function CategoryField({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  const { data } = useProducts()
  const used = [...new Set((data ?? []).map((p) => p.category).filter((c): c is string => !!c))].sort((a, b) => a.localeCompare(b, 'fr'))
  return (
    <>
      <Input label={t('Catégorie', 'Category')} optional list="product-categories" value={value} onChange={(e) => onChange(e.target.value)} maxLength={60} error={error} placeholder={t('Ex. Perruques, Accessoires', 'E.g. Wigs, Accessories')} hint={t('Sert à ranger vos produits sur la page d’accueil de la boutique.', 'Used to group your products on the store home page.')} />
      <datalist id="product-categories">
        {used.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
    </>
  )
}

/** Où apparaît un bouton : glissé dans le texte (visuel), ou à défaut après le paragraphe n°. */
function CtaPlacement({ id, placed, afterParagraph, onParagraph }: { id?: string; placed: boolean; afterParagraph: number; onParagraph: (v: number) => void }) {
  if (!id) return null
  if (placed)
    return (
      <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-[13px] text-emerald-800 sm:col-span-2 dark:bg-emerald-950/40 dark:text-emerald-200">
        {t('Placé dans le texte. Pour le déplacer, faites-le glisser dans la description.', 'Placed in the text. To move it, drag it within the description.')}
      </p>
    )
  return (
    <div className="space-y-2 sm:col-span-2">
      <div className="flex flex-wrap items-center gap-2">
        <span
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData('text/html', `<div data-cta-slot="${id}"></div>`)
            e.dataTransfer.setData('text/plain', '')
            e.dataTransfer.effectAllowed = 'copy'
          }}
          className="inline-flex cursor-grab items-center gap-1.5 rounded-lg border-2 border-dashed border-accent/60 px-3 py-1.5 text-[13px] font-medium active:cursor-grabbing"
          title={t('Faites glisser ce bouton à l’endroit voulu dans la description', 'Drag this button to where you want it in the description')}
        >
          <GripVertical className="size-4 text-muted" aria-hidden /> {t('Glisser dans le texte', 'Drag into the text')}
        </span>
        <Button size="sm" variant="ghost" onClick={() => window.dispatchEvent(new CustomEvent(INSERT_CTA_EVENT, { detail: id }))}>
          {t('Placer à l’endroit du curseur', 'Place at the cursor')}
        </Button>
      </div>
      <NumberField label={t('Sinon, après le paragraphe n°', 'Otherwise, after paragraph no.')} value={afterParagraph} onChange={(v) => onParagraph(v ?? 0)} wrapClass="sm:max-w-xs" />
    </div>
  )
}
