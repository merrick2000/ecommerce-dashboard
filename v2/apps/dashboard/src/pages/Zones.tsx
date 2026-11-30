import { deliveryZoneInputSchema } from '@zuri/shared'
import { MapPin, Pencil, Plus, Trash2, Truck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ConfirmDialog, Dialog, useDialogState } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, cx, EmptyState, ErrorState, Input, ListSkeleton, PageHeader, Select, Switch, TagInput } from '@/components/ui'
import { DragHandle, draggingClass, useSortable } from '@/components/Sortable'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useCurrentStore, useStoreId } from '@/hooks/auth'
import { useStoreInfo, useZones } from '@/hooks/resources'
import { serverErrors, strOrNull, validate, type Errors } from '@/lib/form'
import { currencyLabel, money } from '@/lib/format'
import { t } from '@/lib/i18n'
import { COUNTRIES, countryName } from '@/lib/labels'
import type { DeliveryZone } from '@/lib/types'
import { NumberField } from './products/editor/fields'

interface ZoneForm {
  name: string
  country: string
  cities: string[]
  fee: number | null
  freeAbove: number | null
  courierCost: number | null
  returnCost: number | null
  codAllowed: boolean
  etaLabel: string
  isActive: boolean
  position: number
}

const toForm = (z: DeliveryZone | null, country: string, position: number): ZoneForm =>
  z
    ? { name: z.name, country: z.country, cities: z.cities, fee: z.fee, freeAbove: z.freeAbove, courierCost: z.courierCost ?? null, returnCost: z.returnCost ?? null, codAllowed: z.codAllowed, etaLabel: z.etaLabel ?? '', isActive: z.isActive, position: z.position }
    : { name: '', country, cities: [], fee: null, freeAbove: null, courierCost: null, returnCost: null, codAllowed: true, etaLabel: '', isActive: true, position }

function ZoneDialog({ zone, open, onClose, nextPosition }: { zone: DeliveryZone | null; open: boolean; onClose: () => void; nextPosition: number }) {
  const { save } = useZones()
  const toast = useToast()
  const { store } = useCurrentStore()
  const currency = store?.currency ?? 'XOF'
  const country = useStoreInfo().data?.country ?? 'BJ'
  const [form, setForm] = useState<ZoneForm>(() => toForm(zone, country, nextPosition))
  const [errors, setErrors] = useState<Errors>({})
  const [prevKey, setPrevKey] = useState<string | null>(null)
  const key = open ? String(zone?.id ?? 'new') : null
  if (key !== prevKey) {
    setPrevKey(key)
    if (open) {
      setForm(toForm(zone, country, nextPosition))
      setErrors({})
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = validate(deliveryZoneInputSchema, { ...form, fee: form.fee ?? undefined, etaLabel: strOrNull(form.etaLabel) })
    if (v.errors) return setErrors(v.errors)
    save.mutate(
      { id: zone?.id ?? null, body: v.data },
      {
        onSuccess: () => {
          toast.success(zone ? t('Zone mise à jour', 'Zone updated') : t('Zone créée', 'Zone created'))
          onClose()
        },
        onError: (err) => {
          const fe = serverErrors(err)
          if (fe) setErrors(fe)
          else toast.error(err)
        },
      },
    )
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={zone ? t('Modifier la zone', 'Edit zone') : t('Nouvelle zone de livraison', 'New delivery zone')}
      footer={
        <>
          <Button onClick={onClose}>{t('Annuler', 'Cancel')}</Button>
          <Button type="submit" form="zone-form" variant="primary" loading={save.isPending}>
            {t('Enregistrer', 'Save')}
          </Button>
        </>
      }
    >
      <form id="zone-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Input
          label={t('Nom de la zone', 'Zone name')}
          placeholder={t('Ex. Cotonou et environs', 'E.g. Cotonou and nearby')}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          error={errors.name}
          wrapClass="sm:col-span-2"
        />
        <Select label={t('Pays', 'Country')} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))} error={errors.country} />
        <Input label={t('Délai affiché', 'Delivery time shown')} optional placeholder={t('Ex. 24 à 48 h', 'E.g. 24 to 48 h')} value={form.etaLabel} onChange={(e) => setForm({ ...form, etaLabel: e.target.value })} error={errors.etaLabel} />
        <div className="sm:col-span-2">
          <TagInput
            label={t('Villes', 'Cities')}
            placeholder={t('Tapez une ville puis Entrée', 'Type a city, then press Enter')}
            value={form.cities}
            onChange={(cities) => setForm({ ...form, cities })}
            hint={t('Le client choisit la zone ; les villes l’aident à se repérer.', 'The customer picks the zone; the cities help them find the right one.')}
            error={errors.cities}
          />
        </div>
        <NumberField label={t('Frais de livraison', 'Delivery fee')} value={form.fee} onChange={(fee) => setForm({ ...form, fee })} suffix={currencyLabel(currency)} error={errors.fee} />
        <NumberField label={t('Gratuite à partir de', 'Free from')} optional value={form.freeAbove} onChange={(freeAbove) => setForm({ ...form, freeAbove })} suffix={currencyLabel(currency)} error={errors.freeAbove} />
        <NumberField
          label={t('Ce que te coûte le livreur', 'What the courier costs you')}
          optional
          value={form.courierCost}
          onChange={(courierCost) => setForm({ ...form, courierCost })}
          suffix={currencyLabel(currency)}
          error={errors.courierCost}
          hint={t('Par livraison. Pour ton bénéfice réel, jamais affiché au client.', 'Per delivery. For your real profit, never shown to the customer.')}
        />
        <NumberField
          label={t('Coût d’un retour', 'Return cost')}
          optional
          value={form.returnCost}
          onChange={(returnCost) => setForm({ ...form, returnCost })}
          suffix={currencyLabel(currency)}
          error={errors.returnCost}
          hint={t('Colis refusé : ce que tu paies quand même (en plus de la livraison).', 'Refused parcel: what you still pay (on top of delivery).')}
        />
        <div className="space-y-4 sm:col-span-2">
          <Switch checked={form.codAllowed} onChange={(codAllowed) => setForm({ ...form, codAllowed })} label={t('Paiement à la livraison accepté', 'Cash on delivery accepted')} />
          <Switch checked={form.isActive} onChange={(isActive) => setForm({ ...form, isActive })} label={t('Zone active', 'Zone active')} description={t('Visible sur les pages de vente.', 'Shown on your sales pages.')} />
        </div>
      </form>
    </Dialog>
  )
}

export default function Zones() {
  const { store } = useCurrentStore()
  const currency = store?.currency ?? 'XOF'
  const toast = useToast()
  const { list, remove } = useZones()
  const [editing, setEditing] = useState<{ zone: DeliveryZone | null } | null>(null)
  const del = useDialogState<DeliveryZone>()
  const nextPosition = (list.data?.reduce((m, z) => Math.max(m, z.position), 0) ?? 0) + 1
  // Ordre affiché pendant/après un glisser-déposer, en attendant le rechargement.
  const [order, setOrder] = useState<DeliveryZone[] | null>(null)
  const zones = order ?? list.data ?? []
  const qc = useQueryClient()
  const storeId = useStoreId()
  const sort = useSortable(zones, setOrder, {
    mode: 'grid',
    onEnd: (final) =>
      api
        .put(`/stores/${storeId}/zones/order`, { ids: final.map((z) => z.id) })
        .then(() => qc.invalidateQueries({ queryKey: ['store', storeId, 'zones'] }))
        .then(() => setOrder(null))
        .catch((e) => {
          toast.error(e)
          setOrder(null)
        }),
  })

  return (
    <>
      <PageHeader
        title={t('Livraison', 'Delivery')}
        description={t(
          'Zones, frais et délais proposés au client. Glissez une zone pour changer l’ordre dans le formulaire.',
          'Zones, fees and delivery times offered to the customer. Drag a zone to change its order in the form.',
        )}
        actions={
          <Button variant="primary" onClick={() => setEditing({ zone: null })}>
            <Plus className="size-4" /> {t('Nouvelle zone', 'New zone')}
          </Button>
        }
      />
      {list.error && !list.data ? (
        <ErrorState error={list.error} onRetry={() => void list.refetch()} />
      ) : list.isPending ? (
        <ListSkeleton rows={3} />
      ) : list.data.length === 0 ? (
        <EmptyState
          icon={<Truck className="size-5" />}
          title={t('Aucune zone de livraison', 'No delivery zones')}
          description={t(
            'Créez au moins une zone (ex. votre ville) pour que les clients puissent commander vos produits physiques.',
            'Create at least one zone (e.g. your city) so customers can order your physical products.',
          )}
          action={
            <Button variant="primary" onClick={() => setEditing({ zone: null })}>
              <Plus className="size-4" /> {t('Créer une zone', 'Create a zone')}
            </Button>
          }
        />
      ) : (
        <ul ref={sort.listRef} className={cx('grid gap-3 md:grid-cols-2', sort.dragging && 'select-none')}>
          {zones.map((z, i) => (
            <li key={z.id} {...sort.itemProps(i)} className={cx('rounded-xl border border-line bg-surface p-4', sort.dragIndex === i && draggingClass)}>
              <div className="flex items-start justify-between gap-3">
                <DragHandle {...sort.handleProps(i, z.name)} className="-ml-1.5 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-semibold">
                    {z.name}
                    {!z.isActive && <Badge>{t('Inactive', 'Inactive')}</Badge>}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[13px] text-muted">
                    <MapPin className="size-3.5" /> {countryName(z.country)}
                    {z.etaLabel && ` · ${z.etaLabel}`}
                  </p>
                </div>
                <div className="flex shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => setEditing({ zone: z })} aria-label={`${t('Modifier', 'Edit')} ${z.name}`}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => del.show(z)} aria-label={`${t('Supprimer', 'Delete')} ${z.name}`} className="text-red-600 dark:text-red-400">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone="amber">{z.fee > 0 ? money(z.fee, currency) : t('Gratuite', 'Free')}</Badge>
                {z.freeAbove != null && (
                  <Badge tone="green">
                    {t('Offerte dès', 'Free from')} {money(z.freeAbove, currency)}
                  </Badge>
                )}
                {z.courierCost != null && (
                  <Badge>
                    {t('Livreur', 'Courier')} {money(z.courierCost, currency)}
                  </Badge>
                )}
                <Badge tone={z.codAllowed ? 'blue' : 'neutral'}>{z.codAllowed ? t('COD accepté', 'COD accepted') : t('Sans COD', 'No COD')}</Badge>
              </div>
              {z.cities.length > 0 && <p className="mt-2 line-clamp-2 text-[13px] text-muted">{z.cities.join(', ')}</p>}
            </li>
          ))}
        </ul>
      )}

      <ZoneDialog open={editing !== null} zone={editing?.zone ?? null} onClose={() => setEditing(null)} nextPosition={nextPosition} />
      <ConfirmDialog
        open={del.open}
        onClose={del.close}
        title={t('Supprimer la zone ?', 'Delete the zone?')}
        message={t(
          `« ${del.value?.name ?? ''} » ne sera plus proposée. Les commandes existantes ne changent pas.`,
          `"${del.value?.name ?? ''}" will no longer be offered. Existing orders do not change.`,
        )}
        confirmLabel={t('Supprimer', 'Delete')}
        danger
        loading={remove.isPending}
        onConfirm={() =>
          del.value &&
          remove.mutate(del.value.id, {
            onSuccess: () => {
              toast.success(t('Zone supprimée', 'Zone deleted'))
              del.close()
            },
            onError: (e) => toast.error(e),
          })
        }
      />
    </>
  )
}
