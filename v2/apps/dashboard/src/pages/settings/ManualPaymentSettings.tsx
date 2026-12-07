import { manualPaymentSchema, type ManualPaymentMethod } from '@zuri/shared'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, HandCoins, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Flag } from '@/components/Flag'
import { useToast } from '@/components/Toast'
import { Button, cx, Input, Select, Skeleton, Textarea } from '@/components/ui'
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
  const [openId, setOpenId] = useState<string | null>(null)
  const add = () => {
    const id = newId()
    setMethods((list) => [...list, { id, name: '', details: '', countries: [] }])
    setOpenId(id)
  }
  const remove = (i: number) => setMethods((list) => list.filter((_, k) => k !== i))
  // A method with an error to fix opens by itself.
  const withError = methods.findIndex((_, i) => errors[`methods.${i}.name`] || errors[`methods.${i}.details`])
  const isOpen = (m: ManualPaymentMethod, i: number) => openId === m.id || withError === i

  if (query.isPending) return <Skeleton className="h-32 rounded-xl" />
  return (
    <div className="space-y-2.5">
      {methods.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line-strong bg-surface px-4 py-7 text-center">
          <span className="grid size-10 place-items-center rounded-full bg-surface-2 text-muted" aria-hidden>
            <HandCoins className="size-5" />
          </span>
          <div>
            <p className="text-[14px] font-semibold">{t('Aucun moyen pour le moment', 'No method yet')}</p>
            <p className="mt-0.5 text-[13px] text-muted">{t('Ajoute par exemple Wave avec ton numéro, pour le Sénégal et la Côte d’Ivoire.', 'For example, add Wave with your number, for Senegal and Côte d’Ivoire.')}</p>
          </div>
          <Button size="sm" variant="primary" onClick={add}>
            <Plus className="size-4" />
            {t('Ajouter un moyen de paiement', 'Add a payment method')}
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {methods.map((m, i) => {
            const open = isOpen(m, i)
            return (
              <div key={m.id}>
                <button type="button" onClick={() => setOpenId(open ? null : m.id)} aria-expanded={open} className="flex w-full items-center gap-3 px-3.5 py-3 text-left hover:bg-surface-2/40 focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:outline-none sm:px-5 sm:py-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-[15px] font-bold text-accent" aria-hidden>
                    {(m.name.trim() || '?').charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-semibold">{m.name.trim() || t('Nouveau moyen', 'New method')}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted">
                      {m.countries.length ? (
                        <>
                          <span className="flex shrink-0 gap-0.5">
                            {m.countries.slice(0, 4).map((c) => (
                              <Flag key={c} code={c} className="h-3 w-4 rounded-[2px]" />
                            ))}
                          </span>
                          <span className="truncate">{m.countries.map(countryName).join(', ')}</span>
                        </>
                      ) : (
                        <span className="truncate">{t('Tous les pays', 'Every country')}</span>
                      )}
                    </span>
                  </span>
                  <ChevronDown className={cx('size-4 shrink-0 text-muted transition-transform duration-200', open && 'rotate-180')} aria-hidden />
                </button>
                {open && (
                  <div className="space-y-4 border-t border-line bg-surface-2/40 px-3.5 py-4 sm:px-5">
                    <Input
                      label={t('Nom du moyen', 'Method name')}
                      placeholder={t('Ex. Wave, Nita, Virement', 'E.g. Wave, Nita, Bank transfer')}
                      value={m.name}
                      onChange={(e) => update(i, { name: e.target.value })}
                      error={errors[`methods.${i}.name`]}
                    />
                    <Textarea
                      label={t('Instructions pour le client', 'Instructions for the customer')}
                      placeholder={t('Ex. Envoyez le montant au +227 90 00 00 00 (Aïcha Diallo).', 'E.g. Send the amount to +227 90 00 00 00 (Aïcha Diallo).')}
                      rows={3}
                      value={m.details}
                      onChange={(e) => update(i, { details: e.target.value })}
                      error={errors[`methods.${i}.details`]}
                    />
                    <CountryPicker value={m.countries} onChange={(countries) => update(i, { countries })} />
                    <div className="flex justify-end">
                      <button type="button" onClick={() => remove(i)} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[13px] font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">
                        <Trash2 className="size-4" aria-hidden />
                        {t('Retirer ce moyen', 'Remove this method')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
          <button type="button" onClick={add} className="flex w-full items-center justify-center gap-2 px-4 py-3 text-[13.5px] font-medium text-accent hover:bg-surface-2/40">
            <Plus className="size-4" aria-hidden />
            {t('Ajouter un moyen de paiement', 'Add a payment method')}
          </button>
        </div>
      )}
      <p className="text-[12.5px] text-muted">{t('À choisir ensuite sur chaque produit, dans Paiement.', 'Then pick it on each product, under Payment.')}</p>
    </div>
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
