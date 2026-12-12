/**
 * Events store: the ticket design (style, color, poster, details printed, conditions) with a live preview.
 * The preview uses the same renderer as the email, the order page and the printed PDF: what you see is what buyers get.
 */
import { DEFAULT_TICKET_DESIGN, formatEventDate, renderTicket, TICKET_STYLES, type ProductEvent, type TicketDesign } from '@zuri/shared'
import { useMemo, useState } from 'react'
import { Card, Checkbox, cx, Field, Input, Segmented, Textarea } from '@/components/ui'
import { useCurrentStore } from '@/hooks/auth'
import { useCheckoutSettings } from '@/hooks/resources'
import { money } from '@/lib/format'
import { getLang, t } from '@/lib/i18n'
import { ImageUpload } from './fields'
import type { Form } from './sections'

const STYLE_LABEL: Record<(typeof TICKET_STYLES)[number], () => string> = {
  classic: () => t('Classique', 'Classic'),
  night: () => t('Nuit', 'Night'),
  minimal: () => t('Épuré', 'Clean'),
}

/** Stand-in QR for the preview (real codes are drawn on each ticket). */
const SAMPLE_QR = (() => {
  const n = 21
  // Finder square (7x7) at a corner: outer ring and 3x3 center.
  const finder = (x: number, y: number) => {
    for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]] as const) {
      const fx = x - ox
      const fy = y - oy
      if (fx >= 0 && fx < 7 && fy >= 0 && fy < 7) return fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4) ? 1 : 0
    }
    return -1
  }
  let cells = ''
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const f = finder(x, y)
      const near = finder(x - 1, y) >= 0 || finder(x, y - 1) >= 0 || finder(x + 1, y) >= 0 || finder(x, y + 1) >= 0
      const on = f >= 0 ? f === 1 : !near && (x * 7 + y * 13 + x * y) % 3 === 0
      if (on) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`
    }
  return `<svg viewBox="0 0 ${n} ${n}" width="150" height="150" fill="#111827" shape-rendering="crispEdges" style="display:block">${cells}</svg>`
})()

export function TicketDesignCard({ form, ev, setEv }: { form: Form; ev: ProductEvent; setEv: (patch: Partial<ProductEvent>) => void }) {
  const { store } = useCurrentStore()
  const checkout = useCheckoutSettings()
  const accent = checkout.data?.settings.primaryColor ?? '#f59e0b'
  const d: TicketDesign = { ...DEFAULT_TICKET_DESIGN, ...(ev.ticket ?? {}), show: { ...DEFAULT_TICKET_DESIGN.show, ...(ev.ticket?.show ?? {}) } }
  const setD = (patch: Partial<TicketDesign>) => setEv({ ticket: { ...d, ...patch } })
  const setShow = (patch: Partial<TicketDesign['show']>) => setD({ show: { ...d.show, ...patch } })
  const currency = store?.currency ?? 'XOF'
  const [imageMode, setImageMode] = useState<'event' | 'custom' | 'none'>(!d.image ? 'none' : d.imageUrl ? 'custom' : 'event')

  const html = useMemo(() => {
    const firstType = form.variants.find((v) => v.isActive !== false)
    let when = t('Samedi 9 janvier 2027, 18:00', 'Saturday, January 9, 2027, 18:00')
    try {
      if (ev.startsAt) when = formatEventDate(ev, getLang() === 'en' ? 'en' : 'fr', Intl.DateTimeFormat().resolvedOptions().timeZone)
    } catch {
      /* incomplete date while typing */
    }
    const price = firstType?.price ?? form.price
    return renderTicket(
      {
        code: 'K7M2Q-9XH4T',
        eventName: form.name || t('Nom de votre événement', 'Your event name'),
        typeName: firstType?.name || 'Standard',
        holderName: 'Awa Koné',
        when,
        venue: ev.venue || t('Lieu', 'Venue'),
        city: ev.city,
        price: price != null ? money(Number(price), currency) : null,
        orderNumber: 'ZR-24817',
        index: 1,
        total: 2,
        image: form.coverImage && /^https?:\/\//.test(form.coverImage) ? form.coverImage : null,
        storeName: store?.name ?? 'Zuri',
      },
      d,
      { accent, qr: SAMPLE_QR, lang: getLang() === 'en' ? 'en' : 'fr', page: '#eeedea' },
    )
  }, [form.name, form.variants, form.price, form.coverImage, ev, d, accent, currency, store?.name])

  const color = d.color ?? accent
  const wide = d.layout === 'landscape'
  return (
    <Card collapsible title={t('Modèle de billet', 'Ticket design')} description={t('Ce que vos clients reçoivent par email, voient sur leur page et impriment.', 'What your buyers get by email, see on their page and print.')}>
      {/* Preview always on the right and sticky; wider column for the landscape ticket. */}
      <div className={cx('grid gap-6', wide ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]' : 'lg:grid-cols-[minmax(0,1fr)_380px]')}>
        <div className="space-y-5">
          <Segmented
            showLabel
            label={t('Format', 'Format')}
            value={d.layout}
            onChange={(layout) => setD({ layout })}
            options={[
              { value: 'portrait', label: t('Vertical', 'Portrait') },
              { value: 'landscape', label: t('Horizontal', 'Landscape') },
            ]}
          />
          <Segmented showLabel label={t('Style', 'Style')} value={d.style} onChange={(style) => setD({ style })} options={TICKET_STYLES.map((s) => ({ value: s, label: STYLE_LABEL[s]() }))} />
          <Field label={t('Couleur', 'Color')}>
            <div className="flex items-center gap-2">
              <input type="color" aria-label={t('Choisir la couleur', 'Pick the color')} value={color} onChange={(e) => setD({ color: e.target.value })} className="h-10 w-12 cursor-pointer rounded-lg border border-line-strong bg-surface p-1" />
              <span className="font-mono text-sm text-muted">{color}</span>
              {d.color && (
                <button type="button" onClick={() => setD({ color: null })} className="text-sm text-accent hover:underline">
                  {t('Couleur de la boutique', 'Store color')}
                </button>
              )}
            </div>
          </Field>
          <Segmented
            showLabel
            label={t('Image du billet', 'Ticket image')}
            value={imageMode}
            onChange={(m) => {
              setImageMode(m)
              if (m === 'none') setD({ image: false })
              else if (m === 'event') setD({ image: true, imageUrl: null })
              else setD({ image: true })
            }}
            options={[
              { value: 'event', label: t('Affiche de l’événement', 'Event poster') },
              { value: 'custom', label: t('Autre image', 'Other image') },
              { value: 'none', label: t('Aucune', 'None') },
            ]}
          />
          {imageMode === 'event' && !form.coverImage && <p className="-mt-3 text-[12.5px] text-muted">{t('Pas encore d’affiche : ajoutez-la en haut de l’onglet Événement.', 'No poster yet: add it at the top of the Event tab.')}</p>}
          {imageMode === 'custom' && (
            <ImageUpload
              label={t('Image du billet', 'Ticket image')}
              hint={t('Envoyez une image ou collez un lien : elle est compressée automatiquement (format large conseillé).', 'Upload an image or paste a link: it is compressed automatically (wide format recommended).')}
              preset="cover"
              aspect="video"
              importUrl
              value={d.imageUrl}
              onChange={(imageUrl) => setD({ imageUrl, image: true })}
            />
          )}
          <Input label={t('Présenté par', 'Presented by')} optional placeholder={store?.name} value={d.organizer ?? ''} onChange={(e) => setD({ organizer: e.target.value.trim() ? e.target.value : null })} />
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t('Informations imprimées', 'Details printed')}</legend>
            <p className="mb-2 text-[12.5px] text-muted">{t('Le nom de l’événement, la date, le QR code et le code sont toujours sur le billet.', 'Event name, date, QR code and code are always on the ticket.')}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ['holder', t('Nom du participant', 'Attendee name')],
                  ['type', t('Type de billet', 'Ticket type')],
                  ['venue', t('Lieu', 'Venue')],
                  ['price', t('Prix', 'Price')],
                  ['order', t('N° de commande', 'Order number')],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="flex cursor-pointer items-center gap-2.5 text-sm">
                  <Checkbox checked={d.show[k]} onChange={(v) => setShow({ [k]: v })} label={label} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <Textarea label={t('Conditions en bas du billet', 'Terms at the bottom')} optional rows={2} maxLength={300} placeholder={t('Ex. Entrée dès 18 h. Billet ni repris ni échangé.', 'E.g. Doors open 6 pm. No refunds or exchanges.')} value={d.note ?? ''} onChange={(e) => setD({ note: e.target.value.trim() ? e.target.value : null })} />
        </div>
        <div>
          <p className="mb-2 text-[12.5px] font-medium text-muted">{t('Aperçu', 'Preview')}</p>
          <div className="rounded-2xl bg-[#eeedea] p-4 lg:sticky lg:top-4" dangerouslySetInnerHTML={{ __html: html }} />
          {wide && <p className="mt-2 text-[12.5px] text-muted">{t('Sur un petit écran de téléphone, le billet horizontal se replie automatiquement en vertical.', 'On a small phone screen, the landscape ticket folds into a vertical one automatically.')}</p>}
        </div>
      </div>
    </Card>
  )
}
