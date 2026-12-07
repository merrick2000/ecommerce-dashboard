import { manualPaymentSchema, type ManualPaymentMethod } from '@zuri/shared'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { HandCoins, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Flag } from '@/components/Flag'
import { useToast } from '@/components/Toast'
import { Button, Card, Input, Select, Skeleton, Textarea } from '@/components/ui'
import { useStoreId } from '@/hooks/auth'
import { api, errorMessage } from '@/lib/api'
import { COUNTRIES, countryName } from '@/lib/labels'
import { t } from '@/lib/i18n'

type State = { dirty: boolean; save: () => Promise<void>; discard: () => void }

const newId = () => Math.random().toString(36).slice(2, 10)

export function useManualPayment() {
  const storeId = useStoreId()
  return useQuery({ queryKey: ['stores', storeId, 'manual-payment'], queryFn: () => api.get<{ methods: ManualPaymentMethod[] }>(`/stores/${storeId}/manual-payment`) })
}

/**
 * Manual payment (Nita, Wave, bank transfer...): the seller writes how to pay, country by country.
 * Customers see the methods of their phone country after ordering; the seller marks the order paid.
 * Saved with the page's single save bar (same `report` contract as the provider cards).
 */
export function ManualPaymentCard({ report }: { report: (key: string, state: State) => void }) {
  const storeId = useStoreId()
  const qc = useQueryClient()
  const toast = useToast()
  const query = useManualPayment()
  const saved = query.data?.methods ?? []
  const [methods, setMethods] = useState<ManualPaymentMethod[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const loaded = useRef(false)
  useEffect(() => {
    if (query.data && !loaded.current) {
      loaded.current = true
      setMethods(query.data.methods)
    }
  }, [query.data])
  const dirty = loaded.current && JSON.stringify(methods) !== JSON.stringify(saved)

  const save = async () => {
    const parsed = manualPaymentSchema.safeParse({ methods })
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      for (const i of parsed.error.issues) errs[i.path.join('.')] = i.message
      setErrors(errs)
      toast.error(t('Vérifie les moyens de paiement manuel.', 'Check the manual payment methods.'))
      throw new Error('invalid')
    }
    setErrors({})
    try {
      const r = await api.put<{ methods: ManualPaymentMethod[] }>(`/stores/${storeId}/manual-payment`, parsed.data)
      qc.setQueryData(['stores', storeId, 'manual-payment'], r)
      setMethods(r.methods)
      toast.success(t('Paiement manuel enregistré', 'Manual payment saved'))
    } catch (err) {
      toast.error(errorMessage(err))
      throw err
    }
  }
  const discard = () => {
    setMethods(saved)
    setErrors({})
  }
  const latest = useRef({ save, discard })
  latest.current = { save, discard }
  useEffect(() => {
    report('manual', { dirty, save: () => latest.current.save(), discard: () => latest.current.discard() })
  }, [dirty, report])

  const update = (i: number, patch: Partial<ManualPaymentMethod>) => setMethods((list) => list.map((m, k) => (k === i ? { ...m, ...patch } : m)))
  const add = () => setMethods((list) => [...list, { id: newId(), name: '', details: '', countries: [] }])
  const remove = (i: number) => setMethods((list) => list.filter((_, k) => k !== i))

  return (
    <Card
      collapsible
      title={
        <span className="flex items-center gap-2">
          <HandCoins className="size-4 text-muted" aria-hidden />
          {t('Paiement manuel', 'Manual payment')}
        </span>
      }
      description={t(
        'Pour les moyens que Zuri ne relie pas (Nita, Wave, virement, PayPal...). Après sa commande, le client voit les instructions de son pays et vous envoie la preuve. Vous marquez ensuite la commande payée. À choisir sur chaque produit, dans Paiement.',
        'For methods Zuri does not connect (Nita, Wave, bank transfer, PayPal...). After ordering, customers see the instructions for their country and send you the proof. You then mark the order paid. Pick it on each product, under Payment.',
      )}
      summary={methods.length ? methods.map((m) => m.name || t('Sans nom', 'Untitled')).join(', ') : t('Aucun moyen', 'No method')}
    >
      {query.isPending ? (
        <Skeleton className="h-32 rounded-lg" />
      ) : (
        <div className="space-y-4">
          {methods.map((m, i) => (
            <div key={m.id} className="space-y-3 rounded-lg border border-line p-3 sm:p-4">
              <div className="flex items-start gap-2">
                <Input
                  label={t('Nom du moyen', 'Method name')}
                  placeholder={t('Ex. Wave, Nita, Virement', 'E.g. Wave, Nita, Bank transfer')}
                  value={m.name}
                  onChange={(e) => update(i, { name: e.target.value })}
                  error={errors[`methods.${i}.name`]}
                  wrapClass="flex-1"
                />
                <button type="button" onClick={() => remove(i)} className="mt-7 rounded-md p-2 text-muted hover:bg-surface-2 hover:text-red-600" aria-label={t('Retirer ce moyen', 'Remove this method')}>
                  <Trash2 className="size-4" />
                </button>
              </div>
              <Textarea
                label={t('Instructions pour le client', 'Instructions for the customer')}
                placeholder={t('Ex. Envoyez le montant au +227 90 00 00 00 (Aïcha Diallo), puis envoyez la capture sur WhatsApp.', 'E.g. Send the amount to +227 90 00 00 00 (Aïcha Diallo), then send the screenshot on WhatsApp.')}
                rows={3}
                value={m.details}
                onChange={(e) => update(i, { details: e.target.value })}
                error={errors[`methods.${i}.details`]}
              />
              <CountryPicker value={m.countries} onChange={(countries) => update(i, { countries })} />
            </div>
          ))}
          <Button size="sm" onClick={add}>
            <Plus className="size-4" />
            {t('Ajouter un moyen de paiement', 'Add a payment method')}
          </Button>
        </div>
      )}
    </Card>
  )
}

/** Countries where a method is shown; none selected = every country. */
function CountryPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const options = COUNTRIES.filter((c) => !value.includes(c.code)).map((c) => ({ value: c.code, label: c.name }))
  return (
    <div className="space-y-2">
      <Select
        label={t('Pays concernés', 'Countries')}
        value=""
        onChange={(e) => e.target.value && onChange([...value, e.target.value])}
        options={[{ value: '', label: t('Ajouter un pays...', 'Add a country...') }, ...options]}
        hint={value.length ? undefined : t('Aucun pays choisi : affiché aux clients de tous les pays.', 'No country picked: shown to customers in every country.')}
      />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((code) => (
            <span key={code} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 py-1 pr-1 pl-2.5 text-[13px]">
              <Flag code={code} className="h-3 w-4 rounded-[2px]" />
              {countryName(code)}
              <button type="button" onClick={() => onChange(value.filter((c) => c !== code))} className="rounded-full p-0.5 text-muted hover:bg-surface hover:text-fg" aria-label={`${t('Retirer', 'Remove')} ${countryName(code)}`}>
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
