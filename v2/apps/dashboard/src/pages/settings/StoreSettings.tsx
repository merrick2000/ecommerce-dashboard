import { STORE_DOMAIN } from '@/lib/storefront'
import { CURRENCIES, LOCALES, storeUpdateSchema } from '@zuri/shared'
import { useState, type FormEvent } from 'react'
import { useToast } from '@/components/Toast'
import { Button, Card, ErrorState, Input, Select, Skeleton, Switch } from '@/components/ui'
import { Link } from 'react-router'
import { Lock } from 'lucide-react'
import { useStoreInfo, useUpdateStore } from '@/hooks/resources'
import { serverErrors, strOrNull, validate, type Errors } from '@/lib/form'
import { COUNTRIES, CURRENCY_NAME } from '@/lib/labels'
import type { Store } from '@/lib/types'
import { SaveBar } from '@/components/SaveBar'
import { StoreLifecycle } from './StoreLifecycle'
import { CustomDomainPanel } from './CustomDomainPanel'
import { t } from '@/lib/i18n'

const toForm = (s: Store) => ({
  name: s.name,
  slug: s.slug,
  currency: s.currency as string,
  locale: s.locale as string,
  country: s.country,
  subdomain: s.subdomain ?? '',
  customDomain: s.customDomain ?? '',
  supportPhone: s.supportPhone ?? '',
  supportEmail: s.supportEmail ?? '',
  hideBranding: Boolean(s.hideBranding),
  autoCurrency: Boolean(s.autoCurrency),
})

function StoreForm({ store, canEdit }: { store: Store; canEdit: boolean }) {
  const update = useUpdateStore()
  const toast = useToast()
  const [form, setForm] = useState(() => toForm(store))
  const [errors, setErrors] = useState<Errors>({})
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))
  const dirty = JSON.stringify(form) !== JSON.stringify(toForm(store))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const payload = {
      ...form,
      subdomain: strOrNull(form.subdomain),
      customDomain: strOrNull(form.customDomain),
      supportPhone: strOrNull(form.supportPhone),
      supportEmail: strOrNull(form.supportEmail),
    }
    const v = validate(storeUpdateSchema, payload)
    if (v.errors) return setErrors(v.errors)
    setErrors({})
    update.mutate(v.data, {
      onSuccess: (s) => {
        setForm(toForm(s))
        toast.success(t('Boutique mise à jour', 'Store updated'))
      },
      onError: (err) => {
        const fe = serverErrors(err)
        if (fe) setErrors(fe)
        else if (err instanceof Error && 'code' in err && err.code === 'store_taken') setErrors({ slug: t('Déjà utilisé', 'Already taken'), subdomain: t('Déjà utilisé', 'Already taken'), customDomain: t('Déjà utilisé', 'Already taken') })
        else toast.error(err)
      },
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <fieldset disabled={!canEdit} className="space-y-4">
        <Card collapsible title={t('Identité', 'Identity')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={t('Nom', 'Name')} value={form.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} />
            <Input label={t('Identifiant (slug)', 'Handle (slug)')} value={form.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase() })} error={errors.slug} autoCapitalize="off" />
            <Select label={t('Devise', 'Currency')} value={form.currency} onChange={(e) => set({ currency: e.target.value })} options={CURRENCIES.map((c) => ({ value: c, label: `${c} | ${CURRENCY_NAME[c] ?? c}` }))} error={errors.currency} />
            <Select label={t('Langue', 'Language')} value={form.locale} onChange={(e) => set({ locale: e.target.value })} options={LOCALES.map((l) => ({ value: l, label: l === 'fr' ? 'Français' : 'English' }))} />
            <Select label={t('Pays', 'Country')} value={form.country} onChange={(e) => set({ country: e.target.value })} options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))} />
          </div>
        </Card>

        <Card
          collapsible
          title={t('Prix dans la devise du visiteur', 'Prices in the visitor’s currency')}
          summary={form.autoCurrency ? t('Conversion automatique', 'Automatic conversion') : t('Prix fixés seulement', 'Set prices only')}
          description={t('La boutique détecte le pays du visiteur. S’il vient d’un pays où vous avez fixé un prix (dans la fiche produit, « Prix dans d’autres devises »), il voit et paie ce prix. Il peut aussi choisir lui-même sa devise dans le formulaire de commande.', 'The store detects the visitor’s country. If they come from a country where you set a price (on the product page, “Prices in other currencies”), they see and pay that price. They can also pick their currency in the order form.')}
          actions={<Switch checked={form.autoCurrency} onChange={(on) => set({ autoCurrency: on })} ariaLabel={t('Convertir automatiquement les prix', 'Convert prices automatically')} />}
        >
          <div className="space-y-2 text-[13px] text-muted">
            <p>
              {form.autoCurrency
                ? t('Activé : pour les autres pays, vos prix sont convertis au taux du jour dans la devise du visiteur. Les prix que vous avez fixés passent toujours en premier.', 'On: for other countries, your prices are converted at today’s rate into the visitor’s currency. Prices you set always come first.')
                : t('Désactivé : seuls les prix que vous avez fixés s’appliquent. Les visiteurs des autres pays voient vos prix en', 'Off: only the prices you set apply. Visitors from other countries see your prices in')}
              {!form.autoCurrency && <> {form.currency === 'XOF' || form.currency === 'XAF' ? 'FCFA' : form.currency}.</>}
            </p>
            <p>{t('Livraison, offres par quantité et codes promo suivent la même devise. Le tableau de bord affiche toujours l’équivalent dans votre devise.', 'Delivery, quantity offers and promo codes follow the same currency. Your dashboard always shows the equivalent in your currency.')}</p>
            <p>{t('Concerne le paiement à la livraison, le paiement en ligne par Payment Orchestrator et les liens de paiement. Les autres moyens de paiement en ligne et Chariow ou Maketou restent dans votre devise.', 'Applies to cash on delivery, online payment through Payment Orchestrator and payment links. Other online payment methods and Chariow or Maketou stay in your currency.')}</p>
          </div>
        </Card>

        <Card collapsible title={t('Adresse web', 'Web address')}>
          <div className="space-y-4">
            <Input label={t('Sous-domaine', 'Subdomain')} value={form.subdomain} onChange={(e) => set({ subdomain: e.target.value.toLowerCase() })} error={errors.subdomain} suffix={`.${STORE_DOMAIN}`} autoCapitalize="off" />
            <div>
              <Input
                label={t('Domaine personnalisé', 'Custom domain')}
                optional
                placeholder={t('www.maboutique.com', 'www.mystore.com')}
                value={form.customDomain}
                onChange={(e) => set({ customDomain: e.target.value.toLowerCase() })}
                error={errors.customDomain}
                autoCapitalize="off"
                hint={t('Un domaine que vous avez acheté (Namecheap, GoDaddy, Hostinger, OVH…). Enregistrez : Zuri vous indique le réglage à faire, puis s’occupe du reste, certificat HTTPS compris. Gratuit.', 'A domain you bought (Namecheap, GoDaddy, Hostinger, OVH…). Save: Zuri shows you the setting to add, then handles the rest, HTTPS certificate included. Free.')}
              />
              <CustomDomainPanel store={store} canEdit={canEdit} />
            </div>
          </div>
        </Card>

        <Card collapsible title={t('Support client', 'Customer support')} description={t('Affiché aux clients sur les pages et dans les emails.', 'Shown to customers on your pages and in emails.')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={t('Téléphone WhatsApp', 'WhatsApp number')} optional type="tel" inputMode="tel" placeholder="+229 01 97 00 00 00" value={form.supportPhone} onChange={(e) => set({ supportPhone: e.target.value })} error={errors.supportPhone} hint={t('Avec l’indicatif du pays. Vos clients peuvent vous écrire depuis la boutique, et depuis la page de paiement si un paiement échoue.', 'With the country code. Customers can message you from your store, and from the payment page if a payment fails.')} />
            <Input label={t('Email', 'Email')} optional type="email" value={form.supportEmail} onChange={(e) => set({ supportEmail: e.target.value })} error={errors.supportEmail} />
          </div>
        </Card>

        <Card
          collapsible
          title={t('Mention Zuri', 'Zuri badge')}
          description={t('Petite mention « Boutique créée avec Zuri » en bas de vos pages. Elle porte votre lien de parrainage : une boutique créée depuis ce lien vous est attribuée.', 'Small "Store built with Zuri" badge at the bottom of your pages. It carries your referral link: a store created from it is credited to you.')}
          actions={
            <Switch
              checked={!form.hideBranding}
              onChange={(on) => set({ hideBranding: !on })}
              disabled={!store.brandingRemovable && !form.hideBranding}
              ariaLabel={t('Afficher la mention Zuri', 'Show the Zuri badge')}
            />
          }
        >
          {store.brandingRemovable ? (
            <p className="text-[13px] text-muted">{form.hideBranding ? t('La mention est retirée de toutes vos pages.', 'The badge is removed from all your pages.') : t('La mention est affichée. Désactivez-la pour la retirer de toutes vos pages.', 'The badge is shown. Turn it off to remove it from all your pages.')}</p>
          ) : (
            <p className="flex items-start gap-2 text-[13px] text-muted">
              <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                {t('Retirer la mention est inclus à partir de la formule Pro.', 'Removing the badge is included from the Pro plan.')}{' '}
                <Link to="/billing" className="font-medium text-accent hover:underline">
                  {t('Voir les formules', 'See plans')}
                </Link>
              </span>
            </p>
          )}
        </Card>
      </fieldset>
      {canEdit && <SaveBar submit dirty={dirty} saving={update.isPending} onDiscard={() => setForm(toForm(store))} />}
    </form>
  )
}

export function StoreSettings({ canEdit }: { canEdit: boolean }) {
  const { data, error, isPending, refetch } = useStoreInfo()
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-96 rounded-xl" />
  return (
    <div className="space-y-4">
      <StoreForm key={data.updatedAt} store={data} canEdit={canEdit} />
      <StoreLifecycle store={data} />
    </div>
  )
}
