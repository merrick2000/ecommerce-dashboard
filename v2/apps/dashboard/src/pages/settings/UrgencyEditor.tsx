/**
 * Éléments d'urgence (compte à rebours, stock limité, visiteurs) : pour chacun, ses réglages,
 * son emplacement sur la page, son style et sa couleur ; aperçu en direct de la page de vente.
 */
import { URGENCY_COLORS, URGENCY_PLACEMENTS, URGENCY_STYLES, type CheckoutSettings, type UrgencyPlacement } from '@zuri/shared'
import { ChevronDown, Clock, Eye, Flame } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cx, Field, Input, Segmented, Select, Switch } from '@/components/ui'
import type { Errors } from '@/lib/form'
import { NumberField } from '../products/editor/fields'
import { intlLocale, lmap, t } from '@/lib/i18n'

type Urgency = CheckoutSettings['urgency']
type Countdown = NonNullable<Urgency['countdown']>
type Stock = NonNullable<Urgency['limitedStock']>
type Viewers = NonNullable<Urgency['viewers']>
type Look = { placement?: UrgencyPlacement; style?: (typeof URGENCY_STYLES)[number]; color?: (typeof URGENCY_COLORS)[number] }

const PLACEMENT_LABEL: Record<UrgencyPlacement, string> = lmap({
  top_bar: ['Bandeau tout en haut de la page', 'Banner at the very top of the page'],
  under_title: ['Sous le nom du produit', 'Under the product name'],
  above_price: ['Au-dessus du prix', 'Above the price'],
  under_cta: ['Sous le bouton d’achat', 'Under the buy button'],
  above_form: ['Au-dessus du formulaire de commande', 'Above the order form'],
})
const STYLE_LABEL: Record<(typeof URGENCY_STYLES)[number], string> = lmap({ soft: ['Fond doux', 'Soft background'], outline: ['Contour', 'Outline'], solid: ['Plein', 'Solid'], minimal: ['Texte seul', 'Text only'], pill: ['Pastille', 'Pill'] })
const COLOR: Record<(typeof URGENCY_COLORS)[number], { readonly label: string; swatch: string; soft: string; outline: string; solid: string; text: string }> = {
  orange: { get label() { return t('Orange', 'Orange') }, swatch: 'bg-amber-600', soft: 'bg-amber-50 text-amber-800', outline: 'border-amber-700 text-amber-800', solid: 'bg-amber-600 text-white', text: 'text-amber-800' },
  red: { get label() { return t('Rouge', 'Red') }, swatch: 'bg-red-700', soft: 'bg-red-50 text-red-700', outline: 'border-red-700 text-red-700', solid: 'bg-red-700 text-white', text: 'text-red-700' },
  accent: { get label() { return t('Couleur de la boutique', 'Store color') }, swatch: 'bg-accent', soft: 'bg-accent/10 text-accent', outline: 'border-accent text-accent', solid: 'bg-accent text-white', text: 'text-accent' },
  green: { get label() { return t('Vert', 'Green') }, swatch: 'bg-emerald-700', soft: 'bg-emerald-50 text-emerald-700', outline: 'border-emerald-700 text-emerald-700', solid: 'bg-emerald-700 text-white', text: 'text-emerald-700' },
  dark: { get label() { return t('Sombre', 'Dark') }, swatch: 'bg-gray-900', soft: 'bg-gray-100 text-gray-900', outline: 'border-gray-900 text-gray-900', solid: 'bg-gray-900 text-white', text: 'text-gray-900' },
}

/** Classe d'un élément dans l'aperçu (mêmes styles que la page de vente). */
function lookClass(l: Look) {
  const c = COLOR[l.color ?? 'orange']
  switch (l.style ?? 'soft') {
    case 'outline':
      return cx('rounded-md border-[1.5px] bg-transparent px-2 py-1', c.outline)
    case 'solid':
      return cx('rounded-md px-2 py-1', c.solid)
    case 'minimal':
      return cx('px-0 py-0.5', c.text)
    case 'pill':
      return cx('mx-auto w-fit rounded-full px-3 py-1', c.soft)
    default:
      return cx('rounded-md px-2 py-1', c.soft)
  }
}

const lookSummary = (l: Look) => `${PLACEMENT_LABEL[l.placement ?? 'under_cta']} · ${STYLE_LABEL[l.style ?? 'soft']} · ${COLOR[l.color ?? 'orange'].label}`

const toLocalInput = (iso?: string) => {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export function UrgencyEditor({ value, onChange, errors }: { value: Urgency; onChange: (u: Urgency) => void; errors: Errors }) {
  const u = value ?? {}
  const cd = u.countdown
  const st = u.limitedStock
  const vw = u.viewers
  const setCd = (p: Partial<Countdown>) => onChange({ ...u, countdown: { minutes: 15, mode: 'visitor', format: 'clock', placement: 'under_cta', style: 'soft', color: 'orange', enabled: false, ...cd, ...p } })
  const setSt = (p: Partial<Stock>) => onChange({ ...u, limitedStock: { remaining: 12, showBar: false, placement: 'under_cta', style: 'soft', color: 'orange', enabled: false, ...st, ...p } })
  const setVw = (p: Partial<Viewers>) => onChange({ ...u, viewers: { base: 8, vary: true, placement: 'under_cta', style: 'soft', color: 'orange', enabled: false, ...vw, ...p } })

  return (
    <div className="space-y-4">
      <p className="text-[13px] text-muted">{t('Chaque élément se place où vous voulez sur la page, avec son style et sa couleur. Un produit peut aussi les masquer ou afficher son propre stock (onglet Page de vente du produit).', 'Place each element wherever you want on the page, with its own style and color. A product can also hide them or show its own stock (product Sales page tab).')}</p>

      <Item icon={<Clock className="size-4" />} title={t('Compte à rebours', 'Countdown')} summary={cd ? [cd.mode === 'daily' ? t('Jusqu’à minuit', 'Until midnight') : cd.mode === 'date' ? `${t('Jusqu’au', 'Until')} ${cd.endsAt ? new Date(cd.endsAt).toLocaleString(intlLocale(), { dateStyle: 'short', timeStyle: 'short' }) : '…'}` : `${t('Durée par visiteur,', 'Time per visitor,')} ${cd.minutes} min`, lookSummary(cd)].join(' · ') : undefined} on={!!cd?.enabled} onToggle={(enabled) => setCd({ enabled })}>
        {cd && (
          <>
            <Segmented showLabel
              label={t('Jusqu’à quand', 'Until when')}
              value={cd.mode ?? 'visitor'}
              onChange={(mode) => setCd({ mode })}
              options={[
                { value: 'visitor', label: t('Durée par visiteur', 'Time per visitor') },
                { value: 'daily', label: t('Minuit, chaque jour', 'Midnight, every day') },
                { value: 'date', label: t('Date précise', 'Specific date') },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              {(cd.mode ?? 'visitor') === 'visitor' && <NumberField label={t('Durée pour chaque visiteur', 'Time for each visitor')} value={cd.minutes} onChange={(v) => setCd({ minutes: v ?? 15 })} suffix="min" error={errors['urgency.countdown.minutes']} hint={t('Elle ne repart pas si le visiteur revient pendant l’offre.', 'It does not restart if the visitor comes back during the offer.')} />}
              {cd.mode === 'date' && (
                <Input
                  label={t('Fin de l’offre', 'Offer ends')}
                  type="datetime-local"
                  value={toLocalInput(cd.endsAt)}
                  onChange={(e) => setCd({ endsAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                  error={errors['urgency.countdown.endsAt'] ?? (!cd.endsAt ? t('Choisissez la date de fin', 'Choose the end date') : undefined)}
                />
              )}
              <Input label={t('Texte', 'Text')} optional placeholder={t('L’offre expire dans', 'Offer ends in')} value={cd.label ?? ''} maxLength={80} onChange={(e) => setCd({ label: e.target.value || undefined })} />
            </div>
            <Segmented showLabel label={t('Affichage du temps', 'Time display')} value={cd.format ?? 'clock'} onChange={(format) => setCd({ format })} options={[{ value: 'clock', label: t('Texte : 18 min 15 s', 'Text: 18 min 15 s') }, { value: 'blocks', label: t('Cases : 00 h 18 min 15 s', 'Boxes: 00 h 18 min 15 s') }]} />
            <p className="text-[12px] text-muted">{(cd.mode ?? 'visitor') === 'visitor' ? t('Une fois la durée écoulée, le compte à rebours disparaît pour ce visiteur pendant 24 h, puis une nouvelle offre démarre. Si vous changez la durée, il repart pour tout le monde. Dans votre aperçu, il démarre toujours plein.', 'Once the time is up, the countdown disappears for that visitor for 24 hours, then a new offer starts. If you change the time, it restarts for everyone. In your preview, it always starts full.') : t('Une fois l’heure passée, le compte à rebours disparaît.', 'Once the time has passed, the countdown disappears.')}</p>
            <LookFields look={cd} onChange={(l) => setCd(l)} />
          </>
        )}
      </Item>

      <Item icon={<Flame className="size-4" />} title={t('Stock limité', 'Limited stock')} summary={st ? [`${st.remaining} ${st.remaining > 1 ? t('pièces', 'items') : t('pièce', 'item')}${st.showBar ? t(', avec jauge', ', with gauge') : ''}`, lookSummary(st)].join(' · ') : undefined} on={!!st?.enabled} onToggle={(enabled) => setSt({ enabled })}>
        {st && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField label={t('Pièces restantes affichées', 'Items left shown')} value={st.remaining} onChange={(v) => setSt({ remaining: v ?? 1 })} error={errors['urgency.limitedStock.remaining']} />
              <Input label={t('Texte', 'Text')} optional placeholder={t('Plus que {n} en stock', 'Only {n} left in stock')} value={st.label ?? ''} maxLength={80} onChange={(e) => setSt({ label: e.target.value || undefined })} hint={t('{n} est remplacé par le nombre.', '{n} is replaced by the number.')} />
            </div>
            <Switch checked={!!st.showBar} onChange={(showBar) => setSt({ showBar })} label={t('Barre de stock', 'Stock bar')} description={t('Une jauge presque vide sous le texte.', 'An almost empty gauge under the text.')} />
            {st.showBar && <NumberField label={t('Stock de départ (pour la jauge)', 'Starting stock (for the gauge)')} value={st.total ?? null} onChange={(v) => setSt({ total: v ?? undefined })} wrapClass="sm:max-w-xs" hint={`${t('Vide :', 'Empty:')} ${st.remaining * 4}.`} />}
            <LookFields look={st} onChange={(l) => setSt(l)} />
          </>
        )}
      </Item>

      <Item icon={<Eye className="size-4" />} title={t('Visiteurs en ce moment', 'Visitors right now')} summary={vw ? [`${vw.base} ${vw.base > 1 ? t('visiteurs', 'visitors') : t('visiteur', 'visitor')}${vw.vary === false ? '' : t(', variable', ', varying')}`, lookSummary(vw)].join(' · ') : undefined} on={!!vw?.enabled} onToggle={(enabled) => setVw({ enabled })}>
        {vw && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField label={t('Nombre affiché', 'Number shown')} value={vw.base} onChange={(v) => setVw({ base: v ?? 1 })} error={errors['urgency.viewers.base']} />
              <Input label={t('Texte', 'Text')} optional placeholder={t('{n} personnes regardent ce produit', '{n} people are viewing this product')} value={vw.label ?? ''} maxLength={80} onChange={(e) => setVw({ label: e.target.value || undefined })} hint={t('{n} est remplacé par le nombre.', '{n} is replaced by the number.')} />
            </div>
            <Switch checked={vw.vary !== false} onChange={(vary) => setVw({ vary })} label={t('Faire varier le nombre', 'Make the number vary')} description={t('Il bouge un peu toutes les quelques secondes, autour de votre nombre.', 'It changes a little every few seconds, around your number.')} />
            <LookFields look={vw} onChange={(l) => setVw(l)} />
          </>
        )}
      </Item>

      {(cd?.enabled || st?.enabled || vw?.enabled) && <PagePreview u={u} />}
    </div>
  )
}

/** Un élément : interrupteur + accordéon (fermé avec son résumé, ouvert aussitôt qu'on l'active). */
function Item({ icon, title, summary, on, onToggle, children }: { icon: ReactNode; title: string; summary?: string; on: boolean; onToggle: (v: boolean) => void; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const expanded = on && open
  return (
    <div className={cx('rounded-xl border transition-colors', on ? 'border-line-strong' : 'border-line')}>
      <div className="flex items-center gap-3 px-3.5 py-3">
        <button type="button" onClick={() => on && setOpen(!open)} aria-expanded={expanded} disabled={!on} className="flex min-w-0 flex-1 items-center gap-3 text-left disabled:cursor-default">
          <span className={cx('grid size-8 shrink-0 place-items-center rounded-lg', on ? 'bg-accent/10 text-accent' : 'bg-surface-2 text-muted')}>{icon}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">{title}</span>
            {on && !expanded && summary && <span className="block truncate text-[12.5px] text-muted">{summary}</span>}
            {!on && <span className="block text-[12.5px] text-muted">{t('Désactivé', 'Off')}</span>}
          </span>
          {on && <ChevronDown className={cx('size-4 shrink-0 text-muted transition-transform duration-200', expanded && 'rotate-180')} aria-hidden />}
        </button>
        <Switch
          checked={on}
          onChange={(v) => {
            onToggle(v)
            setOpen(v)
          }}
          label={<span className="sr-only">{title}</span>}
        />
      </div>
      <div className={cx('grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none', expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="min-h-0 overflow-hidden" inert={!expanded}>
          {on && <div className="space-y-4 border-t border-line px-3.5 py-4">{children}</div>}
        </div>
      </div>
    </div>
  )
}

function LookFields({ look, onChange }: { look: Look; onChange: (l: Look) => void }) {
  return (
    <div className="grid gap-3 rounded-lg bg-surface-2/60 p-3 sm:grid-cols-[1.4fr_1fr]">
      <Select label={t('Emplacement', 'Placement')} value={look.placement ?? 'under_cta'} onChange={(e) => onChange({ placement: e.target.value as UrgencyPlacement })} options={URGENCY_PLACEMENTS.map((p) => ({ value: p, label: PLACEMENT_LABEL[p] }))} />
      <Select label={t('Style', 'Style')} value={look.style ?? 'soft'} onChange={(e) => onChange({ style: e.target.value as Look['style'] })} options={URGENCY_STYLES.map((s) => ({ value: s, label: STYLE_LABEL[s] }))} />
      <Field label={t('Couleur', 'Color')} className="sm:col-span-2">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('Couleur', 'Color')}>
          {URGENCY_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={(look.color ?? 'orange') === c}
              onClick={() => onChange({ color: c })}
              className={cx('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12.5px]', (look.color ?? 'orange') === c ? 'border-accent ring-1 ring-accent' : 'border-line hover:bg-surface')}
            >
              <span className={cx('size-3 rounded-full', COLOR[c].swatch)} />
              {COLOR[c].label}
            </button>
          ))}
        </div>
      </Field>
    </div>
  )
}

/** Maquette de la page de vente : chaque élément actif à son emplacement. */
function PagePreview({ u }: { u: Urgency }) {
  const items: { at: UrgencyPlacement; node: ReactNode }[] = []
  if (u.countdown?.enabled)
    items.push({
      at: u.countdown.placement ?? 'under_cta',
      node: (
        <div className={cx('flex flex-wrap items-center justify-center gap-1.5 text-[11.5px] font-semibold', lookClass(u.countdown))}>
          <Clock className="size-3.5" /> {u.countdown.label || t('L’offre expire dans', 'Offer ends in')}
          {u.countdown.format === 'blocks' ? (
            <span className="inline-flex gap-0.5">
              {['00 h', '18 min', '15 s'].map((x) => (
                <span key={x} className={cx('rounded px-1', u.countdown?.style === 'solid' ? 'bg-white/20' : cx(COLOR[u.countdown?.color ?? 'orange'].solid))}>
                  {x}
                </span>
              ))}
            </span>
          ) : (
            <span className="tabular-nums font-extrabold">18 min 15 s</span>
          )}
        </div>
      ),
    })
  if (u.limitedStock?.enabled) {
    const n = u.limitedStock.remaining
    const pct = Math.max(4, Math.min(100, Math.round((n / Math.max(u.limitedStock.total ?? n * 4, n)) * 100)))
    items.push({
      at: u.limitedStock.placement ?? 'under_cta',
      node: (
        <div className={cx('text-center text-[11.5px] font-semibold', lookClass(u.limitedStock))}>
          <span className="inline-flex items-center gap-1.5">
            <Flame className="size-3.5" /> {u.limitedStock.label ? u.limitedStock.label.replace(/\{n\}/gi, String(n)) : t(`Plus que ${n} en stock`, `Only ${n} left in stock`)}
          </span>
          {u.limitedStock.showBar && (
            <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-current/20">
              <span className="block h-full rounded-full bg-current" style={{ width: `${pct}%` }} />
            </span>
          )}
        </div>
      ),
    })
  }
  if (u.viewers?.enabled)
    items.push({
      at: u.viewers.placement ?? 'under_cta',
      node: (
        <div className={cx('flex items-center justify-center gap-1.5 text-[11.5px] font-semibold', lookClass(u.viewers))}>
          <span className={cx('size-1.5 rounded-full', u.viewers.style === 'solid' ? 'bg-white' : 'bg-red-500')} />
          {u.viewers.label ? u.viewers.label.replace(/\{n\}/gi, String(u.viewers.base)) : t(`${u.viewers.base} personnes regardent ce produit`, `${u.viewers.base} people are viewing this product`)}
        </div>
      ),
    })
  const at = (p: UrgencyPlacement) => {
    const list = items.filter((i) => i.at === p)
    return list.length ? <div className={cx('space-y-1', p === 'top_bar' ? '' : 'my-1.5')}>{list.map((i, k) => <div key={k} className={p === 'top_bar' ? '[&>div]:rounded-none' : ''}>{i.node}</div>)}</div> : null
  }
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{t('Aperçu de la page', 'Page preview')}</p>
      <div className="mx-auto max-w-[340px] overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        {at('top_bar')}
        <div className="space-y-2 p-3">
          <div className="aspect-[16/9] rounded-lg bg-surface-2" />
          <div>
            <div className="h-3.5 w-3/4 rounded bg-fg/80" />
            {at('under_title')}
          </div>
          {at('above_price')}
          <div className="h-4 w-1/3 rounded bg-fg/70" />
          <div className="rounded-lg bg-accent py-2 text-center text-[12px] font-semibold text-white">{t('Acheter maintenant', 'Buy now')}</div>
          {at('under_cta')}
          <div className="rounded-lg border border-dashed border-line p-2">
            {at('above_form')}
            <div className="space-y-1.5">
              <div className="h-6 rounded bg-surface-2" />
              <div className="h-6 rounded bg-surface-2" />
              <div className="h-7 rounded bg-fg/80" />
            </div>
            <p className="mt-1 text-center text-[10.5px] text-muted">{t('Formulaire de commande', 'Order form')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
