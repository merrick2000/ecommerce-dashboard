/** Events store: the "Event" tab of the product editor (date, place, ticket types with price and seats). */
import { eventSections, type EventSection as SectionKey, type ProductEvent } from '@zuri/shared'
import { Eye, EyeOff, Trash2 } from 'lucide-react'
import { DragHandle, draggingClass, useSortable } from '@/components/Sortable'
import { Button, Card, cx, Input, Segmented, Switch, Textarea } from '@/components/ui'
import { currencyLabel } from '@/lib/format'
import { t } from '@/lib/i18n'
import { ImageUpload, NumberField } from './fields'
import { TicketDesignCard } from './ticket-design'
import type { Form, SectionProps } from './sections'

/** ISO date (any offset) -> value of a datetime-local field, in the seller's time zone. */
function toLocalInput(iso: string | null | undefined) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}
/** datetime-local value -> ISO with the seller's offset (empty = not set). */
function fromLocalInput(v: string) {
  if (!v) return ''
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return ''
  const off = -d.getTimezoneOffset()
  const p = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, '0')
  return `${v.length === 16 ? `${v}:00` : v}${off >= 0 ? '+' : '-'}${p(off / 60)}:${p(off % 60)}`
}

export const EMPTY_EVENT: ProductEvent = { startsAt: '', endsAt: null, venue: '', city: null, address: null, mapUrl: null, info: null, maxPerOrder: 10, salesStartAt: null, salesEndAt: null, namedTickets: false, reminder: true, showMap: true, calendarButton: true, theme: 'dark' }

const nul = (s: string) => (s.trim() === '' ? null : s)

const SECTION_LABEL: Record<SectionKey, () => string> = {
  info: () => t('Infos pratiques', 'Practical info'),
  description: () => t('À propos (description)', 'About (description)'),
  video: () => t('Vidéo', 'Video'),
  custom_text: () => t('Texte personnalisé', 'Custom text'),
  features: () => t('Points forts', 'Highlights'),
  trust_badges: () => t('Badges de confiance', 'Trust badges'),
  guarantee: () => t('Garantie', 'Guarantee'),
  testimonials: () => t('Témoignages', 'Testimonials'),
  faq: () => t('FAQ', 'FAQ'),
  gallery: () => t('Photos', 'Photos'),
  venue: () => t('Le lieu', 'Venue'),
}

export function EventSection(p: SectionProps) {
  const { form, set, errors, currency } = p
  const ev = form.event ?? EMPTY_EVENT
  const setEv = (patch: Partial<ProductEvent>) => set({ event: { ...ev, ...patch } })
  const types = form.variants
  const setTypes = (variants: Form['variants']) => set({ variants })
  const limited = form.trackInventory
  const sections = eventSections(ev.sections)
  const sort = useSortable(sections, (next) => setEv({ sections: next }))

  return (
    <div className="space-y-4">
      <Card collapsible title={t('L’événement', 'The event')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-4">
            <Input label={t('Nom de l’événement', 'Event name')} placeholder={t('Ex. Concert de Noël 2026', 'E.g. Christmas concert 2026')} value={form.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} />
            <Switch checked={form.isActive} onChange={(isActive) => set({ isActive })} label={t('En vente', 'On sale')} description={t('Désactivé, la page reste visible mais personne ne peut acheter.', 'Off, the page stays visible but nobody can buy.')} />
          </div>
          <ImageUpload label={t('Affiche (facultative)', 'Poster (optional)')} hint={t('En haut de la page et dans les aperçus WhatsApp et Facebook.', 'At the top of the page and in WhatsApp and Facebook previews.')} preset="cover" aspect="video" value={form.coverImage} onChange={(coverImage) => set({ coverImage })} error={errors.coverImage} />
        </div>
      </Card>

      <Card collapsible title={t('Date et lieu', 'Date and place')} description={t('Affichés sur la page de vente, sur le billet et dans l’email du client.', 'Shown on the sales page, on the ticket and in the customer email.')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('Début', 'Starts')} type="datetime-local" value={toLocalInput(ev.startsAt)} onChange={(e) => setEv({ startsAt: fromLocalInput(e.target.value) })} error={errors['event.startsAt'] ?? errors.event} />
          <Input label={t('Fin', 'Ends')} optional type="datetime-local" value={toLocalInput(ev.endsAt)} onChange={(e) => setEv({ endsAt: fromLocalInput(e.target.value) || null })} error={errors['event.endsAt']} hint={t('Les ventes s’arrêtent à la fin (ou au début, sans fin).', 'Sales stop at the end (or at the start, with no end).')} />
          <Input label={t('Lieu', 'Venue')} placeholder={t('Ex. Palais des congrès', 'E.g. Convention center')} value={ev.venue} onChange={(e) => setEv({ venue: e.target.value })} error={errors['event.venue']} />
          <Input label={t('Ville', 'City')} optional value={ev.city ?? ''} onChange={(e) => setEv({ city: nul(e.target.value) })} error={errors['event.city']} />
          <Input label={t('Adresse', 'Address')} optional value={ev.address ?? ''} onChange={(e) => setEv({ address: nul(e.target.value) })} error={errors['event.address']} wrapClass="sm:col-span-2" />
          <Input label={t('Lien Google Maps', 'Google Maps link')} optional placeholder="https://maps.app.goo.gl/…" value={ev.mapUrl ?? ''} onChange={(e) => setEv({ mapUrl: nul(e.target.value) })} error={errors['event.mapUrl']} wrapClass="sm:col-span-2" />
          <Textarea label={t('Infos pratiques', 'Practical info')} optional rows={3} placeholder={t('Ex. Ouverture des portes à 17 h. Tenue correcte exigée.', 'E.g. Doors open at 5 pm. Smart dress code.')} value={ev.info ?? ''} onChange={(e) => setEv({ info: nul(e.target.value) })} error={errors['event.info']} wrapClass="sm:col-span-2" />
        </div>
      </Card>

      <Card collapsible title={t('Billets', 'Tickets')} description={t('Un type par tarif (Standard, VIP…). Chaque billet vendu reçoit son propre code, contrôlé une seule fois à l’entrée.', 'One type per price (Standard, VIP…). Each ticket sold gets its own code, checked once at the entrance.')}>
        <div className="space-y-4">
          <Switch
            checked={limited}
            onChange={(trackInventory) => set({ trackInventory })}
            label={t('Nombre de places limité', 'Limited seats')}
            description={limited ? t('Les ventes s’arrêtent quand il n’y a plus de place. Une place n’est prise qu’une fois le paiement confirmé.', 'Sales stop when no seats are left. A seat is only taken once the payment is confirmed.') : t('Pas de limite : vendez autant de billets que vous voulez.', 'No limit: sell as many tickets as you want.')}
          />
          {!types.length && (
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField label={t('Prix du billet', 'Ticket price')} value={form.price} onChange={(price) => set({ price: price ?? 0 })} suffix={currencyLabel(currency)} error={errors.price} />
              {limited && <NumberField label={t('Nombre de places', 'Number of seats')} placeholder={t('Ex. 200', 'E.g. 200')} value={form.stock} onChange={(stock) => set({ stock })} error={errors.stock} />}
            </div>
          )}
          {types.length > 0 && (
            <ul className="space-y-3">
              {types.map((v, i) => {
                const update = (patch: Partial<Form['variants'][number]>) => setTypes(types.map((x, k) => (k === i ? { ...x, ...patch } : x)))
                return (
                  <li key={v.id ?? `new-${i}`} className="grid grid-cols-2 gap-3 rounded-xl border border-line p-3 sm:grid-cols-[1.4fr_1fr_1fr_auto_auto] sm:items-end">
                    <Input label={t('Type', 'Type')} placeholder={t('Ex. VIP', 'E.g. VIP')} value={v.name} onChange={(e) => update({ name: e.target.value })} error={errors[`variants.${i}.name`]} wrapClass="col-span-2 sm:col-span-1" />
                    <NumberField label={t('Prix', 'Price')} placeholder={String(form.price)} value={v.price ?? null} onChange={(price) => update({ price })} suffix={currencyLabel(currency)} error={errors[`variants.${i}.price`]} />
                    <NumberField label={limited ? t('Places restantes', 'Seats left') : t('Places', 'Seats')} placeholder={limited ? '0' : t('Illimité', 'Unlimited')} value={v.stock ?? null} onChange={(stock) => update({ stock })} error={errors[`variants.${i}.stock`]} />
                    <div className="flex h-10 items-center gap-2">
                      <Switch size="sm" checked={v.isActive} onChange={(isActive) => update({ isActive })} ariaLabel={`${t('Type', 'Type')} ${v.name || i + 1} ${t('en vente', 'on sale')}`} />
                      <span className="text-[13px] text-muted">{t('En vente', 'On sale')}</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setTypes(types.filter((_, k) => k !== i))} aria-label={t('Supprimer ce type', 'Delete this type')} className="justify-self-end text-red-600 dark:text-red-400">
                      <Trash2 className="size-4" />
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
          {types.length < 20 && (
            <Button
              size="sm"
              onClick={() =>
                set({
                  variantLabel: form.variantLabel ?? t('Billet', 'Ticket'),
                  // First type: takes the single price and seats, so nothing is lost.
                  variants: types.length
                    ? [...types, { name: '', isActive: true, sku: null, price: null, stock: null }]
                    : [
                        { name: t('Standard', 'Standard'), isActive: true, sku: null, price: form.price || null, stock: form.stock },
                        { name: 'VIP', isActive: true, sku: null, price: null, stock: null },
                      ],
                })
              }
            >
              + {types.length ? t('Ajouter un type de billet', 'Add a ticket type') : t('Plusieurs types de billets (Standard, VIP…)', 'Several ticket types (Standard, VIP…)')}
            </Button>
          )}
          <NumberField label={t('Billets maximum par personne', 'Max tickets per person')} placeholder="10" value={ev.maxPerOrder} onChange={(n) => setEv({ maxPerOrder: n ?? 10 })} error={errors['event.maxPerOrder']} hint={t('Compté sur le téléphone et l’email de l’acheteur, toutes ses commandes ensemble.', 'Counted on the buyer’s phone and email, all their orders together.')} wrapClass="sm:max-w-xs" />
        </div>
      </Card>

      <TicketDesignCard form={form} ev={ev} setEv={setEv} />

      <Card collapsible title={t('Page de l’événement', 'Event page')} summary={`${ev.theme === 'light' ? t('Fond clair', 'Light') : t('Fond sombre', 'Dark')} · ${sections.filter((x) => x.visible).length} ${t('sections', 'sections')}`} description={t('Le haut de la page, l’ordre des sections et ce qui s’affiche.', 'The top of the page, the order of sections and what shows.')}>
        <div className="space-y-5">
          <Segmented
            showLabel
            label={t('Haut de la page', 'Top of the page')}
            value={ev.theme ?? 'dark'}
            onChange={(theme) => setEv({ theme })}
            options={[
              { value: 'dark', label: t('Fond sombre', 'Dark') },
              { value: 'light', label: t('Fond clair', 'Light') },
            ]}
          />
          <Switch checked={ev.showMap !== false} onChange={(showMap) => setEv({ showMap })} label={t('Afficher le lieu sur une carte', 'Show the venue on a map')} description={t('Désactivé : le lieu est seulement écrit en texte sur la page de vente.', 'Off: the venue is only written as text on the sales page.')} />
          <Switch checked={ev.calendarButton !== false} onChange={(calendarButton) => setEv({ calendarButton })} label={t('Bouton « Ajouter à mon agenda »', '"Add to my calendar" button')} description={t('Le visiteur enregistre la date dans son agenda Google en un clic.', 'Visitors save the date to their Google Calendar in one click.')} />
                  <div>
            <p className="mb-1 text-sm font-medium">{t('Ordre des sections', 'Section order')}</p>
            <p className="mb-2 text-[13px] text-muted">{t('Glissez la poignée pour changer l’ordre ; l’œil affiche ou masque. Une section vide (pas de vidéo, pas de FAQ…) ne s’affiche pas.', 'Drag the handle to reorder; the eye shows or hides. An empty section (no video, no FAQ…) is not shown.')}</p>
            <ol ref={sort.listRef} className={cx('divide-y divide-line rounded-lg border border-line', sort.dragging && 'select-none')}>
              {sections.map((x, i) => (
                <li key={x.key} {...sort.itemProps(i)} className={cx('flex items-center gap-2 px-3 py-2', !x.visible && 'bg-surface-2/50', sort.dragIndex === i && draggingClass)}>
                  <DragHandle {...sort.handleProps(i, SECTION_LABEL[x.key]())} className="-ml-1" />
                  <span className="tabular w-5 text-[12px] text-subtle">{i + 1}</span>
                  <span className={cx('flex-1 text-sm', !x.visible && 'text-muted line-through')}>{SECTION_LABEL[x.key]()}</span>
                  <Button size="sm" variant="ghost" onClick={() => setEv({ sections: sections.map((y, k) => (k === i ? { ...y, visible: !y.visible } : y)) })} aria-label={x.visible ? `${t('Masquer', 'Hide')} ${SECTION_LABEL[x.key]()}` : `${t('Afficher', 'Show')} ${SECTION_LABEL[x.key]()}`}>
                    {x.visible ? <Eye className="size-4" /> : <EyeOff className="size-4 text-subtle" />}
                  </Button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Card>

      <Card collapsible title={t('Vente et billets', 'Sales and tickets')} description={t('Quand la vente ouvre, ce qu’on demande à l’acheteur, le rappel.', 'When sales open, what the buyer is asked, the reminder.')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('Ouverture de la vente', 'Sales open')} optional type="datetime-local" value={toLocalInput(ev.salesStartAt)} onChange={(e) => setEv({ salesStartAt: fromLocalInput(e.target.value) || null })} error={errors['event.salesStartAt']} hint={t('Avant : compte à rebours sur la page. Vide : en vente tout de suite.', 'Before: countdown on the page. Empty: on sale right away.')} />
          <Input label={t('Fermeture de la vente', 'Sales close')} optional type="datetime-local" value={toLocalInput(ev.salesEndAt)} onChange={(e) => setEv({ salesEndAt: fromLocalInput(e.target.value) || null })} error={errors['event.salesEndAt']} hint={t('Vide : jusqu’au début de l’événement.', 'Empty: until the event starts.')} />
          <div className="sm:col-span-2 space-y-3">
            <Switch checked={ev.namedTickets} onChange={(namedTickets) => setEv({ namedTickets })} label={t('Un nom par billet', 'One name per ticket')} description={t('L’acheteur indique le nom de chaque invité ; il est écrit sur le billet et dans la liste des participants.', 'The buyer gives each guest’s name; it is written on the ticket and in the attendee list.')} />
            <Switch checked={ev.reminder} onChange={(reminder) => setEv({ reminder })} label={t('Rappel la veille', 'Reminder the day before')} description={t('Email automatique environ 24 h avant, avec les codes et l’adresse.', 'Automatic email about 24 h before, with the codes and the address.')} />
          </div>
        </div>
      </Card>
    </div>
  )
}
