import { STORE_DOMAIN } from '@/lib/storefront'
import { COUNTRY_CURRENCY, CURRENCIES, storeCreateSchema } from '@zuri/shared'
import { ArrowLeft, Download, Package, Store, Ticket } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Logo } from '@/components/layout/Guards'
import { useToast } from '@/components/Toast'
import { Button, cx, Input, Select } from '@/components/ui'
import { useMe } from '@/hooks/auth'
import { useCreateStore } from '@/hooks/resources'
import { serverErrors, validate, type Errors } from '@/lib/form'
import { slugify } from '@/lib/format'
import { t } from '@/lib/i18n'
import { COUNTRIES, CURRENCY_NAME } from '@/lib/labels'

export default function Onboarding() {
  const { data: me, refetch } = useMe()
  const navigate = useNavigate()
  const toast = useToast()
  const create = useCreateStore()
  // Langue de la boutique (page de vente, emails aux clients) : celle du navigateur par défaut, modifiable.
  const browserLocale: 'fr' | 'en' = /^en\b/i.test(navigator.language) ? 'en' : 'fr'
  const [form, setForm] = useState({ name: '', slug: '', currency: 'XOF', country: 'BJ', kind: 'physical' as 'physical' | 'digital', ticketing: false, locale: browserLocale })
  const [slugTouched, setSlugTouched] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const first = !me?.stores.length

  const setName = (name: string) => setForm((f) => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = validate(storeCreateSchema, form)
    if (v.errors) return setErrors(v.errors)
    setErrors({})
    create.mutate(v.data, {
      onSuccess: async (store) => {
        await refetch()
        toast.success(t('Boutique créée', 'Store created'))
        navigate(`/stores/${store.id}`, { replace: true })
      },
      onError: (err) => {
        const fe = serverErrors(err)
        if (fe) setErrors(fe)
        else if (err instanceof Error && 'code' in err && err.code === 'store_taken') setErrors({ slug: t('Ce lien est déjà pris, choisissez-en un autre.', 'This link is already taken, choose another one.') })
        else toast.error(err)
      },
    })
  }

  return (
    <div className="flex min-h-dvh flex-col items-center px-4 py-10 sm:justify-center">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Logo className="text-lg" />
          {!first && (
            <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
              <ArrowLeft className="size-4" /> {t('Retour', 'Back')}
            </Link>
          )}
        </div>
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-7">
          <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Store className="size-5" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">{first ? t('Créez votre boutique', 'Create your store') : t('Nouvelle boutique', 'New store')}</h1>
          <p className="mt-1 text-sm text-muted">{t('Quelques informations pour commencer. Tout reste modifiable dans les paramètres.', 'A few details to get started. You can change everything later in settings.')}</p>
          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">{t('Que vendez-vous ?', 'What do you sell?')}</legend>
              <div className={cx('grid gap-2', me?.features.ticketing ? 'grid-cols-3' : 'grid-cols-2')}>
                {[
                  { id: 'physical', kind: 'physical' as const, ticketing: false, icon: Package, title: t('Produits physiques', 'Physical products'), text: t('Livrés, paiement à la livraison possible', 'Delivered, cash on delivery available') },
                  { id: 'digital', kind: 'digital' as const, ticketing: false, icon: Download, title: t('Produits digitaux', 'Digital products'), text: t('Ebooks, formations, fichiers', 'Ebooks, courses, files') },
                  // Events store (ticketing): only for the accounts where it was opened.
                  ...(me?.features.ticketing ? [{ id: 'events', kind: 'digital' as const, ticketing: true, icon: Ticket, title: t('Événements', 'Events'), text: t('Billets : concerts, soirées, formations', 'Tickets: concerts, parties, trainings') }] : []),
                ].map((o) => {
                  const on = form.kind === o.kind && form.ticketing === o.ticketing
                  return (
                    <button
                      key={o.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setForm({ ...form, kind: o.kind, ticketing: o.ticketing })}
                      className={cx('rounded-xl border p-3 text-left transition', on ? 'border-accent bg-accent-soft' : 'border-line hover:border-line-strong')}
                    >
                      <o.icon className={cx('size-5', on ? 'text-accent' : 'text-muted')} />
                      <span className="mt-1.5 block text-sm font-semibold">{o.title}</span>
                      <span className="block text-[12px] text-muted">{o.text}</span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-1.5 text-[12px] text-muted">{me?.features.ticketing ? t('Une boutique vend un seul type. Pour en vendre plusieurs, crée une boutique par type.', 'A store sells one type only. To sell several, create one store per type.') : t('Une boutique vend l’un ou l’autre. Pour vendre les deux, crée une deuxième boutique.', 'A store sells one or the other. To sell both, create a second store.')}</p>
            </fieldset>
            <Input label={t('Nom de la boutique', 'Store name')} value={form.name} onChange={(e) => setName(e.target.value)} error={errors.name} placeholder={t('Ex. Awa Beauté', 'E.g. Awa Beauty')} autoFocus />
            <Input
              label={t('Lien de la boutique', 'Store link')}
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true)
                setForm({ ...form, slug: e.target.value.toLowerCase() })
              }}
              error={errors.slug}
              hint={form.slug ? `${form.slug}.${STORE_DOMAIN}` : t('Lettres minuscules, chiffres et tirets.', 'Lowercase letters, numbers and hyphens.')}
              autoCapitalize="off"
              autoCorrect="off"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select label={t('Pays', 'Country')} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value, currency: COUNTRY_CURRENCY[e.target.value] ?? form.currency })} options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))} error={errors.country} />
              <Select label={t('Devise', 'Currency')} value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} options={CURRENCIES.map((c) => ({ value: c, label: `${c} | ${CURRENCY_NAME[c] ?? c}` }))} error={errors.currency} />
              <Select
                label={t('Langue de la boutique', 'Store language')}
                hint={t('Page de vente et emails envoyés à vos clients. Modifiable ensuite dans Paramètres.', 'Sales page and emails sent to your customers. You can change it later in Settings.')}
                value={form.locale}
                onChange={(e) => setForm({ ...form, locale: e.target.value as 'fr' | 'en' })}
                options={[
                  { value: 'fr', label: 'Français' },
                  { value: 'en', label: 'English' },
                ]}
              />
            </div>
            <Button type="submit" variant="primary" size="lg" className="w-full" loading={create.isPending}>
              {t('Créer la boutique', 'Create the store')}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
