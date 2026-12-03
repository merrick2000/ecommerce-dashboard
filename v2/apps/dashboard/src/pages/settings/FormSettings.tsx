import { checkoutSettingsSchema, orderFormSchema, type OrderForm } from '@zuri/shared'
import { useState, type FormEvent } from 'react'
import { useToast } from '@/components/Toast'
import { Button, ErrorState, Skeleton } from '@/components/ui'
import { useCurrentStore } from '@/hooks/auth'
import { useCheckoutSettings, useSaveCheckoutSettings } from '@/hooks/resources'
import { serverErrors, validate } from '@/lib/form'
import { SaveBar } from '@/components/SaveBar'
import { normalizeForm, OrderFormBuilder } from './OrderFormBuilder'
import { t } from '@/lib/i18n'

/** Formulaire de commande de la boutique : s'applique à tous les produits (sauf formulaire propre au produit). */
export function FormSettings({ canEdit }: { canEdit: boolean }) {
  const { data, error, isPending, refetch } = useCheckoutSettings()
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-96 rounded-xl" />
  const parsed = checkoutSettingsSchema.safeParse(data.settings)
  const settings = parsed.success ? parsed.data : checkoutSettingsSchema.parse({})
  return <Editor initial={normalizeForm(settings.form as OrderForm)} canEdit={canEdit} />
}

function Editor({ initial, canEdit }: { initial: OrderForm; canEdit: boolean }) {
  const { store } = useCurrentStore()
  const settingsQuery = useCheckoutSettings()
  const save = useSaveCheckoutSettings()
  const toast = useToast()
  const [form, setForm] = useState(initial)
  const [base, setBase] = useState(() => JSON.stringify(initial))
  const dirty = JSON.stringify(form) !== base

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = validate(orderFormSchema, form)
    if (v.errors) {
      toast.error(Object.values(v.errors)[0] ?? t('Certains champs sont à corriger', 'Some fields need fixing'))
      return
    }
    // Les autres réglages de la page de vente sont renvoyés tels quels (dernière version connue).
    const current = checkoutSettingsSchema.safeParse(settingsQuery.data?.settings)
    const settings = current.success ? current.data : checkoutSettingsSchema.parse({})
    save.mutate(
      { ...settings, form: v.data },
      {
        onSuccess: () => {
          setBase(JSON.stringify(form))
          toast.success(t('Formulaire de commande mis à jour', 'Order form updated'))
        },
        onError: (err) => {
          const fe = serverErrors(err)
          toast.error(fe ? (Object.values(fe)[0] ?? t('Données invalides', 'Invalid data')) : err)
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <p className="text-sm text-muted">{t('S’applique à tous vos produits. Un produit peut avoir son propre formulaire (éditeur produit, onglet Paiement).', 'Applies to all your products. A product can have its own form (product editor, Payment tab).')}</p>
      <OrderFormBuilder value={form} onChange={setForm} storeName={store?.name ?? t('Ma boutique', 'My store')} currency={store?.currency ?? 'XOF'} disabled={!canEdit} />
      {canEdit && <SaveBar submit dirty={dirty} saving={save.isPending} onDiscard={() => setForm(JSON.parse(base) as typeof form)} />}
    </form>
  )
}
