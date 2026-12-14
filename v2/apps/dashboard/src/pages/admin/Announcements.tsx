/** Super admin : annonces aux vendeurs (bandeau du tableau de bord, notification en option), ciblées. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Megaphone, Trash2 } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, Checkbox, EmptyState, ErrorState, Input, ListSkeleton, Segmented, Switch, Textarea } from '@/components/ui'
import { useDebounced } from '@/hooks/useDebounced'
import { api } from '@/lib/api'
import { lmap, t } from '@/lib/i18n'
import { fdate } from './shared'
import { CardBillingCampaign } from './CardBillingCampaign'
import { CodSheetsCampaign } from './CodSheetsCampaign'
import { SiteBetaCampaign } from './SiteBetaCampaign'

type Stage = 'no_store' | 'no_product' | 'no_order' | 'active'
interface Audience {
  stages?: Stage[]
  langs?: ('fr' | 'en')[]
  kinds?: ('physical' | 'digital')[]
  countries?: string[]
}
interface Announcement {
  id: number
  title: string
  body: string
  ctaLabel: string | null
  ctaUrl: string | null
  tone: 'info' | 'promo' | 'warning'
  audience: Audience
  startsAt: string
  endsAt: string | null
  active: boolean
  push: boolean
  pushedAt: string | null
  pushedCount: number | null
  clicks: number
  dismissed: number
  audienceSize: number
  createdAt: string
}

const STAGES = (): [Stage, string][] => [
  ['no_store', t('Sans boutique', 'No store')],
  ['no_product', t('Sans produit', 'No product')],
  ['no_order', t('Sans vente', 'No sale')],
  ['active', t('Ont vendu', 'Have sold')],
]
const TONE_LABEL = lmap({ info: ['Information', 'Information'], promo: ['Promo', 'Promo'], warning: ['Important', 'Important'] })

function toggle<T>(list: T[] | undefined, v: T): T[] {
  const l = list ?? []
  return l.includes(v) ? l.filter((x) => x !== v) : [...l, v]
}

function Form({ onDone }: { onDone: () => void }) {
  const toast = useToast()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [ctaLabel, setCtaLabel] = useState('')
  const [ctaUrl, setCtaUrl] = useState('')
  const [tone, setTone] = useState<'info' | 'promo' | 'warning'>('promo')
  const [audience, setAudience] = useState<Audience>({})
  const [countries, setCountries] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [push, setPush] = useState(false)
  const [size, setSize] = useState<number | null>(null)
  const full: Audience = { ...audience, countries: countries.split(/[\s,]+/).map((c) => c.trim().toUpperCase()).filter((c) => c.length === 2) }
  const key = useDebounced(JSON.stringify(full), 300)
  useEffect(() => {
    void api.post<{ size: number }>('/admin/announcements/audience', { audience: JSON.parse(key) }).then((r) => setSize(r.size))
  }, [key])
  const save = useMutation({
    mutationFn: () => api.post('/admin/announcements', { title, body, ctaLabel: ctaLabel || null, ctaUrl: ctaUrl || null, tone, audience: full, endsAt: endsAt ? new Date(`${endsAt}T23:59:59`).toISOString() : null, push }),
    onSuccess: () => {
      toast.success(push ? t('Annonce publiée, notifications en cours d’envoi', 'Announcement published, notifications are being sent') : t('Annonce publiée', 'Announcement published'))
      onDone()
    },
    onError: (e) => toast.error(e),
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    save.mutate()
  }
  const chip = (on: boolean, label: string, onClick: () => void) => (
    <button key={label} type="button" onClick={onClick} className={`rounded-full border px-3 py-1.5 text-[13px] font-medium ${on ? 'border-accent bg-accent/10 text-fg' : 'border-line text-muted hover:text-fg'}`}>
      {label}
    </button>
  )
  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label={t('Titre', 'Title')} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder={t('Ex. Plus que 5 jours d’offre de lancement', 'E.g. Only 5 days left on the launch offer')} />
      <Textarea label={t('Texte', 'Text')} rows={3} value={body} onChange={(e) => setBody(e.target.value)} maxLength={600} placeholder={t('Ex. Choisissez votre formule avant le 30 novembre et gardez toutes vos fonctions.', 'E.g. Pick your plan before November 30 and keep all your features.')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label={t('Texte du bouton', 'Button text')} optional value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} maxLength={40} placeholder={t('Voir les formules', 'See the plans')} />
        <Input label={t('Lien du bouton', 'Button link')} optional value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} maxLength={300} placeholder={t('/billing, /referrals ou https://…', '/billing, /referrals or https://…')} />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Ton', 'Tone')} value={tone} onChange={setTone} options={(['promo', 'info', 'warning'] as const).map((v) => ({ value: v, label: TONE_LABEL[v] }))} />
        <Input label={t('Jusqu’au', 'Until')} optional type="date" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
      </div>
      <fieldset className="space-y-2 rounded-lg border border-line p-3">
        <legend className="px-1 text-sm font-semibold">{t('Qui la voit ?', 'Who sees it?')}</legend>
        <p className="text-[12px] text-muted">{t('Rien de coché dans une ligne = tout le monde pour ce critère.', 'Nothing checked in a row = everyone for that criterion.')}</p>
        <div className="flex flex-wrap gap-1.5">{STAGES().map(([v, l]) => chip(!!audience.stages?.includes(v), l, () => setAudience({ ...audience, stages: toggle(audience.stages, v) })))}</div>
        <div className="flex flex-wrap gap-1.5">
          {chip(!!audience.langs?.includes('fr'), t('Français', 'French'), () => setAudience({ ...audience, langs: toggle(audience.langs, 'fr') }))}
          {chip(!!audience.langs?.includes('en'), t('Anglais', 'English'), () => setAudience({ ...audience, langs: toggle(audience.langs, 'en') }))}
          {chip(!!audience.kinds?.includes('physical'), t('Boutiques physiques', 'Physical stores'), () => setAudience({ ...audience, kinds: toggle(audience.kinds, 'physical') }))}
          {chip(!!audience.kinds?.includes('digital'), t('Boutiques digitales', 'Digital stores'), () => setAudience({ ...audience, kinds: toggle(audience.kinds, 'digital') }))}
        </div>
        <Input label={t('Pays', 'Countries')} optional value={countries} onChange={(e) => setCountries(e.target.value)} placeholder={t('Codes pays : BJ, CI, SN…', 'Country codes: BJ, CI, SN…')} />
        <p className="text-sm">
          <strong className="tabular">{size ?? '…'}</strong> {size === 1 ? t('compte concerné', 'account targeted') : t('comptes concernés', 'accounts targeted')}
        </p>
      </fieldset>
      <Switch checked={push} onChange={setPush} label={t('Envoyer aussi une notification sur leur téléphone', 'Also send a notification to their phone')} description={t('Une seule fois, aux vendeurs ciblés qui ont activé les notifications.', 'Only once, to targeted sellers who turned on notifications.')} />
      <Button type="submit" variant="primary" loading={save.isPending} disabled={title.trim().length < 3 || body.trim().length < 5}>
        {t('Publier l’annonce', 'Publish announcement')}
      </Button>
    </form>
  )
}

export default function AdminAnnouncements() {
  const qc = useQueryClient()
  const toast = useToast()
  const [creating, setCreating] = useState(false)
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['admin', 'announcements'], queryFn: () => api.get<Announcement[]>('/admin/announcements') })
  const refresh = () => void qc.invalidateQueries({ queryKey: ['admin', 'announcements'] })
  const patch = useMutation({ mutationFn: (v: { id: number; active: boolean }) => api.patch(`/admin/announcements/${v.id}`, { active: v.active }), onSuccess: refresh, onError: (e) => toast.error(e) })
  const del = useMutation({ mutationFn: (id: number) => api.del(`/admin/announcements/${id}`), onSuccess: () => (toast.success(t('Annonce supprimée', 'Announcement deleted')), refresh()), onError: (e) => toast.error(e) })
  const target = (a: Audience) =>
    [a.stages?.map((s) => STAGES().find((x) => x[0] === s)?.[1]).join(', '), a.langs?.map((l) => (l === 'fr' ? t('Français', 'French') : t('Anglais', 'English'))).join(', '), a.kinds?.map((k) => (k === 'physical' ? t('Physiques', 'Physical') : t('Digitales', 'Digital'))).join(', '), a.countries?.join(', ')].filter(Boolean).join(' · ') || t('Tous les vendeurs', 'All sellers')
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('Annonces', 'Announcements')}</h1>
          <p className="text-sm text-muted">{t('Un bandeau en haut du tableau de bord des vendeurs ciblés, et une notification en option.', 'A banner at the top of the targeted sellers’ dashboard, with an optional notification.')}</p>
        </div>
        {!creating && (
          <Button variant="primary" onClick={() => setCreating(true)}>
            <Megaphone className="size-4" /> {t('Nouvelle annonce', 'New announcement')}
          </Button>
        )}
      </div>
      <CodSheetsCampaign />
      <CardBillingCampaign />
      <SiteBetaCampaign />
      {creating && (
        <Card title={t('Nouvelle annonce', 'New announcement')}>
          <Form
            onDone={() => {
              setCreating(false)
              refresh()
            }}
          />
        </Card>
      )}
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton rows={3} />
      ) : !data.length ? (
        <EmptyState icon={<Megaphone className="size-5" />} title={t('Aucune annonce', 'No announcements')} description={t('Exemples : fin de l’offre de lancement, nouvelle fonction, rappel du parrainage.', 'Examples: end of the launch offer, new feature, referral reminder.')} />
      ) : (
        <ul className="space-y-3">
          {data.map((a) => (
            <li key={a.id} className="rounded-xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <strong>{a.title}</strong>
                    <Badge tone={a.active ? 'green' : 'neutral'}>{a.active ? t('En ligne', 'Live') : t('Arrêtée', 'Stopped')}</Badge>
                    <Badge tone="neutral">{TONE_LABEL[a.tone]}</Badge>
                  </p>
                  <p className="mt-1 text-sm text-muted">{a.body}</p>
                  <p className="mt-1 text-[13px] text-muted">
                    {t('Cible', 'Target')} : {target(a.audience)} ({a.audienceSize} {a.audienceSize > 1 ? t('comptes', 'accounts') : t('compte', 'account')}) · {t('publiée le', 'published')} {fdate(a.createdAt)}
                    {a.endsAt ? ` · ${t('jusqu’au', 'until')} ${fdate(a.endsAt)}` : ''}
                  </p>
                  <p className="mt-1 text-[13px]">
                    <strong className="tabular">{a.clicks}</strong> {a.clicks > 1 ? t('clics', 'clicks') : t('clic', 'click')} · <strong className="tabular">{a.dismissed}</strong> {a.dismissed > 1 ? t('fermées', 'dismissed') : t('fermée', 'dismissed')}
                    {a.push ? ` · ${a.pushedAt ? t(`notification envoyée à ${a.pushedCount ?? 0} téléphone${(a.pushedCount ?? 0) > 1 ? 's' : ''}`, `notification sent to ${a.pushedCount ?? 0} phone${(a.pushedCount ?? 0) > 1 ? 's' : ''}`) : t('notification en attente', 'notification pending')}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-[13px]">
                    <Checkbox checked={a.active} onChange={(active) => patch.mutate({ id: a.id, active })} label={t('Annonce en ligne', 'Announcement live')} /> {t('En ligne', 'Live')}
                  </label>
                  <Button size="icon" variant="ghost" className="text-red-600 dark:text-red-400" aria-label={t('Supprimer', 'Delete')} onClick={() => window.confirm(t('Supprimer cette annonce ?', 'Delete this announcement?')) && del.mutate(a.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
