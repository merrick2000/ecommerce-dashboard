import { BILLING_FREE_MONTHS, BILLING_MONTHS, intlPriceFor, periodLabel, PLANS, priceFor, promoPrice, promoPriceIntl, type BillingCurrency, type BillingMonths, type BillingPromo, type CardContact, type EffectivePlan, type PlanDef } from '@zuri/shared'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, BellRing, Building2, CalendarClock, Check, ChevronDown, CreditCard, Handshake, Loader2, Mail, MessageCircle, Receipt, ShieldCheck, Smartphone, Tag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, ErrorState, Input, Segmented, Select, Skeleton, Textarea } from '@/components/ui'
import { meKey, useMe } from '@/hooks/auth'
import { api } from '@/lib/api'
import { intlLocale, t } from '@/lib/i18n'
import { openPoCheckout } from '@/lib/poWidget'
import { COUNTRIES } from '@/lib/labels'
import { LAST_STORE_KEY, readLocal } from '@/lib/storage'
import { Logo } from '@/components/layout/Guards'

interface BillingInfo {
  plan: EffectivePlan
  plans: PlanDef[]
  usage: { stores: number }
  canPay: boolean
  networks: { country: string; networks: string[] }[]
  /** Payment Orchestrator (widget) si le compte de la plateforme est configuré. */
  gateway?: { kind: 'orchestrator'; widgetMode: 'auto' | 'modal' | 'redirect'; locale: string | null; widgetUrl: string; test: boolean } | { kind: 'direct' }
  payments: { id: number; plan: string; months: number; amount: number; currency: string; status: string; provider: string; createdAt: string; paidAt: string | null }[]
  /** Offre en cours (Black Friday…), déjà appliquée par le serveur au moment du paiement. */
  promo?: BillingPromo | null
  /** Devise d'affichage détectée (pays du profil ou de la connexion). */
  display?: { country: string | null; currency: BillingCurrency }
  /** Paiement par carte bientôt : contact du support (WhatsApp ou email). */
  cardContact?: CardContact & { href: string }
  /** Card through Whop (dollars or euros), when Zuri's account is connected. */
  card?: { test: boolean; currencies: readonly ('usd' | 'eur')[] } | null
  /** Monthly card renewal in progress; canceled: it stops at the end of the paid period. */
  renewal?: { canceled: boolean; until: string } | null
}

const fcfa = (n: number) => `${new Intl.NumberFormat(intlLocale()).format(n)} F`
/** Montant dans la devise affichée (FCFA, euro ou dollar). */
const money = (n: number, cur: BillingCurrency) =>
  cur === 'xof' ? fcfa(n) : new Intl.NumberFormat(intlLocale(), { style: 'currency', currency: cur === 'eur' ? 'EUR' : 'USD', minimumFractionDigits: n % 1 ? 2 : 0 }).format(n)
/** Amount of a payment in its own currency (FCFA, or dollars and euros by card). */
const paidMoney = (n: number, currency: string) => money(n, currency === 'USD' ? 'usd' : currency === 'EUR' ? 'eur' : 'xof')
const CUR_KEY = 'zuri-billing-cur'
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(intlLocale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '')
const NETWORK: Record<string, string> = { mtn: 'MTN MoMo', moov: 'Moov Money', orange: 'Orange Money', wave: 'Wave', celtiis: 'Celtiis Cash', tmoney: 'Mixx by Yas (T-Money)', free: 'Free Money', airtel: 'Airtel Money', airteltigo: 'AirtelTigo', telecel: 'Telecel Cash', africell: 'Afrimoney', mpesa: 'M-Pesa' }
const lim = (v: number | null, unit: string, unitEn: string) => (v === null ? t(`${unit.charAt(0).toUpperCase()}${unit.slice(1)} illimités`, `Unlimited ${unitEn}`) : `${v} ${t(unit, unitEn)}`)

export function planSummary(p: EffectivePlan) {
  const name = PLANS[p.plan].name
  switch (p.reason) {
    case 'launch':
      return { title: t('Offre de lancement : tout est gratuit et illimité', 'Launch offer: everything is free and unlimited'), text: t(`Jusqu’au ${date(p.until)}. Ensuite, ton premier mois en Pro est offert.`, `Until ${date(p.until)}. After that, your first month of Pro is free.`) }
    case 'early':
      return { title: t('Ton mois offert en Pro', 'Your free month of Pro'), text: t(`Formule Pro offerte jusqu’au ${date(p.until)}. Choisis ta formule avant pour ne pas être interrompu.`, `Free Pro plan until ${date(p.until)}. Pick your plan before then so nothing stops.`) }
    case 'subscription':
      return { title: t(`Formule ${name}`, `${name} plan`), text: t(`Active jusqu’au ${date(p.until)}.`, `Active until ${date(p.until)}.`) }
    case 'trial':
      return { title: t('Essai Pro de 3 jours', '3-day Pro trial'), text: t(`Toutes les fonctions Pro jusqu’au ${date(p.until)}. Ensuite, ton compte passe à l’offre gratuite : rien n’est supprimé, et tout revient dès que tu choisis une formule.`, `Every Pro feature until ${date(p.until)}. After that, your account moves to the free plan: nothing is deleted, and everything comes back as soon as you pick a plan.`) }
    case 'free':
      return { title: t('Offre gratuite (limitée)', 'Free plan (limited)'), text: t('Ta boutique principale reste en ligne, les fonctions Pro sont en pause. Rien n’est supprimé : choisis une formule et tout revient.', 'Your main store stays online, Pro features are paused. Nothing is deleted: pick a plan and everything comes back.') }
    case 'expired':
      return { title: t('Aucune formule active', 'No active plan'), text: t('L’offre gratuite est terminée. Choisis une formule pour continuer à ajouter des produits.', 'The free offer has ended. Pick a plan to keep adding products.') }
  }
}

function PlanCard({ plan, current, months, onPick, canPay, promo, cur, card }: { plan: PlanDef; current: boolean; months: BillingMonths; onPick: () => void; canPay: boolean; promo?: BillingPromo | null; cur: BillingCurrency; card: boolean }) {
  const xof = promoPrice(priceFor(plan.id, months), promo)
  const full = cur === 'xof' ? priceFor(plan.id, months) : intlPriceFor(plan.id, cur, months)
  const price = cur === 'xof' ? xof : promoPriceIntl(full, promo)
  const perMonth = cur === 'xof' ? Math.round(price / months) : Math.round((price / months) * 100) / 100
  const fmtc = (n: number) => money(n, cur)
  return (
    <div className={cx('flex flex-col rounded-xl border bg-surface p-5', plan.highlight ? 'border-accent ring-1 ring-accent' : 'border-line')}>
      <div className="flex items-center justify-between">
        <p className="text-lg font-semibold">{plan.name}</p>
        {plan.highlight && <Badge tone="amber">{t('Le plus choisi', 'Most popular')}</Badge>}
        {current && <Badge tone="green">{t('Actuelle', 'Current')}</Badge>}
      </div>
      <p className="mt-3">
        {plan.priceXof > 0 && price < full && <span className="tabular mr-2 text-base text-muted line-through">{fmtc(full)}</span>}
        <span className="tabular text-3xl font-bold">{fmtc(plan.priceXof ? price : 0)}</span>
        <span className="text-sm text-muted"> {plan.priceXof ? (months === 1 ? t('/ mois', '/ month') : t(`pour ${periodLabel(months)}`, `for ${periodLabel(months, true)}`)) : ''}</span>
      </p>
      {months > 1 && plan.priceXof > 0 && (
        <p className={cx('text-[12px] font-medium', BILLING_FREE_MONTHS[months] ? 'text-emerald-600' : 'text-muted')}>
          {BILLING_FREE_MONTHS[months]
            ? t(`${BILLING_FREE_MONTHS[months]} mois offerts, soit ${fmtc(perMonth)} par mois`, `${BILLING_FREE_MONTHS[months]} months free, that is ${fmtc(perMonth)} per month`)
            : t(`Soit ${fmtc(perMonth)} par mois, payé en une fois`, `That is ${fmtc(perMonth)} per month, paid at once`)}
        </p>
      )}
      {cur !== 'xof' && plan.priceXof > 0 && !card && <p className="mt-1 text-[12px] text-muted">{t(`Réglé aujourd’hui en FCFA par Mobile Money : ${fcfa(xof)}`, `Paid today in CFA francs by Mobile Money: ${fcfa(xof)}`)}</p>}
      {card && plan.priceXof > 0 && <p className="mt-1 text-[12px] text-muted">{months === 1 ? t('Par carte : renouvelé chaque mois, arrêt en un clic', 'By card: renews monthly, stop in one click') : t('Payé en une fois, par carte ou Mobile Money', 'Paid once, by card or Mobile Money')}</p>}
      <ul className="mt-4 flex-1 space-y-2 text-sm">
        <li className="flex gap-2"><Check className="size-4 shrink-0 text-emerald-600" /> {plan.limits.stores === 1 ? t('1 boutique', '1 store') : lim(plan.limits.stores, 'boutiques', 'stores')}</li>
        <li className="flex gap-2"><Check className="size-4 shrink-0 text-emerald-600" /> {plan.limits.products === 1 ? t('1 produit', '1 product') : lim(plan.limits.products, 'produits', 'products')}</li>
        <li className="flex gap-2"><Check className="size-4 shrink-0 text-emerald-600" /> {plan.limits.ordersPerMonth === null ? t('Commandes illimitées', 'Unlimited orders') : t(`${new Intl.NumberFormat('fr-FR').format(plan.limits.ordersPerMonth)} commandes par mois`, `${new Intl.NumberFormat('en-US').format(plan.limits.ordersPerMonth)} orders per month`)}</li>
        <li className="flex gap-2"><Check className="size-4 shrink-0 text-emerald-600" /> {plan.limits.members === null ? t('Équipe illimitée', 'Unlimited team') : plan.limits.members === 1 ? t('Toi seul', 'Just you') : t(`${plan.limits.members} membres d’équipe`, `${plan.limits.members} team members`)}</li>
        <li className={cx('flex gap-2', !plan.features.onlinePayments && 'text-muted line-through')}><Check className="size-4 shrink-0 text-emerald-600" /> {t('Mobile Money sur ta boutique', 'Mobile Money on your store')}</li>
        <li className={cx('flex gap-2', !plan.features.cardPayments && 'text-muted line-through')}><Check className="size-4 shrink-0 text-emerald-600" /> {t('Carte bancaire et PayPal avec ton propre compte', 'Bank card and PayPal with your own account')}</li>
        <li className={cx('flex gap-2', !plan.features.removeBranding && 'text-muted line-through')}><Check className="size-4 shrink-0 text-emerald-600" /> {t('Sans la mention « Boutique créée avec Zuri »', 'Without the "Store built with Zuri" badge')}</li>
        <li className={cx('flex gap-2', !plan.features.sheets && 'text-muted line-through')}><Check className="size-4 shrink-0 text-emerald-600" /> {t('Google Sheets synchronisé tout seul, dans les deux sens', 'Google Sheet synced on its own, both ways')}</li>
        <li className="flex gap-2"><Check className="size-4 shrink-0 text-emerald-600" /> {t('Paiement à la livraison, 0 % de commission', 'Cash on delivery, 0% commission')}</li>
        <li className="flex gap-2"><Check className="size-4 shrink-0 text-emerald-600" /> {plan.features.capi ? t('Pixel Facebook, API Conversions, TikTok', 'Facebook pixel, Conversions API, TikTok') : t('Pixel Facebook seul', 'Facebook pixel only')}</li>
      </ul>
      {plan.priceXof > 0 && (
        <Button className="mt-5" variant={plan.highlight ? 'primary' : 'secondary'} onClick={onPick} disabled={!canPay}>
          {canPay ? t(`Choisir ${plan.name}`, `Choose ${plan.name}`) : t('Bientôt disponible', 'Coming soon')}
        </Button>
      )}
    </div>
  )
}

const CUSTOM_NEEDS: [string, string][] = [
  ['Plusieurs marques ou boutiques', 'Several brands or stores'],
  ['Gros volume de commandes', 'High order volume'],
  ['Équipe de closers à former', 'A closer team to train'],
  ['Intégration logistique ou ERP', 'Logistics or ERP integration'],
  ['Facturation adaptée', 'Tailored invoicing'],
  ['Accompagnement dédié', 'Dedicated support'],
]

/** Offre sur mesure : carte pleine largeur sous les formules. */
function CustomPlan({ onContact }: { onContact: () => void }) {
  const items: [string, string][] = [
    ['Boutiques et marques sans limite', 'Unlimited stores and brands'],
    ['Gros volumes de commandes', 'High order volumes'],
    ['Accompagnement dédié et formation de ton équipe', 'Dedicated support and team training'],
    ['Intégrations spécifiques (logistique, ERP, paiement)', 'Custom integrations (logistics, ERP, payment)'],
    ['Conditions et facturation adaptées', 'Tailored terms and invoicing'],
  ]
  return (
    <div className="mt-4 overflow-hidden rounded-xl bg-gradient-to-br from-stone-950 via-stone-900 to-stone-800 p-5 text-white sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
        <div className="lg:w-72 lg:shrink-0">
          <p className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-amber-300 uppercase">
            <Building2 className="size-4" /> {t('Sur mesure', 'Custom')}
          </p>
          <p className="mt-2 text-2xl font-bold">{t('Sur devis', 'On quote')}</p>
          <p className="mt-1 text-sm text-stone-300">{t('Pour les grandes marques, les réseaux de boutiques et les gros volumes.', 'For large brands, store networks and high volumes.')}</p>
        </div>
        <ul className="grid flex-1 gap-2 text-sm text-stone-200 sm:grid-cols-2">
          {items.map(([fr, en]) => (
            <li key={fr} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-amber-300" /> {t(fr, en)}
            </li>
          ))}
        </ul>
        <div className="lg:shrink-0">
          <button type="button" onClick={onContact} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-stone-950 transition hover:bg-stone-100 lg:w-auto">
            <Handshake className="size-4" /> {t('Parler de mon projet', 'Tell us about my project')}
          </button>
          <p className="mt-2 text-center text-[12px] text-stone-400">{t('Réponse sous 24 h ouvrées', 'Answer within 1 business day')}</p>
        </div>
      </div>
    </div>
  )
}

function CustomDialog({ onClose, phone }: { onClose: () => void; phone?: string | null }) {
  const toast = useToast()
  const [form, setForm] = useState({ company: '', stores: '', orders: '', phone: phone ?? '', message: '' })
  const [needs, setNeeds] = useState<string[]>([])
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const send = useMutation({ mutationFn: (body: unknown) => api.post('/billing/request', body) })
  const submit = () => {
    if (form.message.trim().length < 10) return setError(t('Décrivez votre projet en quelques mots', 'Describe your project in a few words'))
    setError('')
    send.mutate({ kind: 'custom', ...form, needs }, { onSuccess: () => setSent(true), onError: (e) => toast.error(e) })
  }
  return (
    <Dialog
      open
      onClose={onClose}
      title={t('Parlons de votre projet', 'Let’s talk about your project')}
      footer={
        sent ? (
          <Button variant="primary" onClick={onClose}>
            {t('Fermer', 'Close')}
          </Button>
        ) : (
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={onClose}>
              {t('Annuler', 'Cancel')}
            </Button>
            <Button variant="primary" loading={send.isPending} onClick={submit}>
              {t('Envoyer ma demande', 'Send my request')}
            </Button>
          </div>
        )
      }
    >
      {sent ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
            <Check className="size-6" />
          </span>
          <p className="font-semibold">{t('Demande envoyée', 'Request sent')}</p>
          <p className="text-sm text-muted">{t('L’équipe Zuri vous recontacte sous 24 h ouvrées, par email ou WhatsApp, pour en parler avec vous.', 'The Zuri team will get back to you within 1 business day, by email or WhatsApp.')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted">{t('Quelques informations pour préparer l’échange. On revient vers vous avec une proposition adaptée.', 'A few details to prepare the call. We will come back with a tailored offer.')}</p>
          <Input label={t('Marque ou entreprise', 'Brand or company')} optional value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label={t('Nombre de boutiques', 'Number of stores')} value={form.stores} onChange={(e) => setForm({ ...form, stores: e.target.value })} options={[{ value: '', label: t('À préciser', 'Not sure') }, { value: '1-3', label: '1 à 3' }, { value: '4-10', label: '4 à 10' }, { value: '10+', label: t('Plus de 10', 'More than 10') }]} />
            <Select label={t('Commandes par mois', 'Orders per month')} value={form.orders} onChange={(e) => setForm({ ...form, orders: e.target.value })} options={[{ value: '', label: t('À préciser', 'Not sure') }, { value: '<1000', label: t('Moins de 1 000', 'Under 1,000') }, { value: '1000-5000', label: '1 000 à 5 000' }, { value: '5000+', label: t('Plus de 5 000', 'More than 5,000') }]} />
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-medium">{t('Vos besoins', 'Your needs')}</p>
            <div className="flex flex-wrap gap-2">
              {CUSTOM_NEEDS.map(([fr, en]) => {
                const on = needs.includes(fr)
                return (
                  <button key={fr} type="button" aria-pressed={on} onClick={() => setNeeds(on ? needs.filter((n) => n !== fr) : [...needs, fr])} className={cx('rounded-full border px-3 py-1.5 text-[13px] transition-colors', on ? 'border-accent bg-accent-soft font-medium text-fg' : 'border-line text-muted hover:border-line-strong hover:text-fg')}>
                    {on && <Check className="mr-1 inline size-3.5" />}
                    {t(fr, en)}
                  </button>
                )
              })}
            </div>
          </div>
          <Input label={t('Téléphone ou WhatsApp', 'Phone or WhatsApp')} optional type="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+229 01 97 00 00 00" />
          <Textarea label={t('Votre projet', 'Your project')} rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={error} placeholder={t('Ce que vous vendez, où, comment vous travaillez aujourd’hui…', 'What you sell, where, how you work today…')} />
        </div>
      )}
    </Dialog>
  )
}

const CARD_KEY = 'zuri-card-waitlist'

/** Moyens de paiement : Mobile Money disponible, carte bancaire bientôt (demande enregistrée ou support). */
function PaymentMethods({ contact, card }: { contact?: BillingInfo['cardContact']; card?: BillingInfo['card'] }) {
  const toast = useToast()
  const [asked, setAsked] = useState(() => readLocal(CARD_KEY) === '1')
  const ask = useMutation({ mutationFn: () => api.post('/billing/request', { kind: 'card' }) })
  const notifyMe = () =>
    ask.mutate(undefined, {
      onSuccess: () => {
        setAsked(true)
        try {
          localStorage.setItem(CARD_KEY, '1')
        } catch {
          /* stockage indisponible */
        }
        toast.success(t('C’est noté : vous serez prévenu dès que la carte est disponible', 'Noted: you will be told as soon as cards are available'))
      },
      onError: (e) => toast.error(e),
    })
  return (
    <div className="mt-4 grid gap-3 md:grid-cols-2">
      <div className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600">
          <Smartphone className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            Mobile Money <Badge tone="green">{t('Disponible', 'Available')}</Badge>
          </p>
          <p className="mt-0.5 text-[13px] text-muted">{t('Orange Money, MTN MoMo, Moov Money, Wave et plus selon ton pays. Tu valides sur ton téléphone, sans carte.', 'Orange Money, MTN MoMo, Moov Money, Wave and more depending on your country. Confirm on your phone, no card needed.')}</p>
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
            <CreditCard className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              {t('Carte bancaire', 'Bank card')} {card ? <Badge tone="green">{t('Disponible', 'Available')}</Badge> : <Badge tone="amber">{t('Bientôt', 'Soon')}</Badge>}
              {card?.test && <Badge tone="neutral">{t('Mode test', 'Test mode')}</Badge>}
            </p>
            {card ? (
              <p className="mt-0.5 text-[13px] text-muted">{t('Visa, Mastercard, Apple Pay ou Google Pay, en dollars ou en euros, sur la page sécurisée de Whop. Au mois, le renouvellement est automatique et tu l’arrêtes quand tu veux.', 'Visa, Mastercard, Apple Pay or Google Pay, in dollars or euros, on Whop’s secure page. Monthly plans renew automatically and you can stop anytime.')}</p>
            ) : (
            <p className="mt-0.5 text-[13px] text-muted">{t('Visa et Mastercard, en euros ou en dollars. Besoin de payer par carte dès maintenant ? Le support regarde les possibilités avec vous.', 'Visa and Mastercard, in euros or dollars. Need to pay by card now? Support will look at the options with you.')}</p>
            )}
          </div>
        </div>
        {!card && <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {asked ? (
            <span className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-2 text-[13px] font-medium text-emerald-700 dark:text-emerald-300">
              <Check className="size-4" /> {t('Vous serez prévenu', 'You will be notified')}
            </span>
          ) : (
            <Button size="sm" loading={ask.isPending} onClick={notifyMe}>
              <BellRing className="size-4" /> {t('Me prévenir', 'Notify me')}
            </Button>
          )}
          {contact && (
            <a href={contact.href} target={contact.channel === 'whatsapp' ? '_blank' : undefined} rel="noopener" className="inline-flex items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-[13px] font-medium hover:bg-surface-2">
              {contact.channel === 'whatsapp' ? <MessageCircle className="size-4" /> : <Mail className="size-4" />}
              {contact.channel === 'whatsapp' ? t('Écrire sur WhatsApp', 'Message on WhatsApp') : t('Écrire au support', 'Email support')}
            </a>
          )}
        </div>}
      </div>
    </div>
  )
}

/** Formule actuelle : sobre, nom et statut, échéance et action. */
function CurrentPlan({ plan, title, text, renewal }: { plan: EffectivePlan; title: string; text: string; renewal?: BillingInfo['renewal'] }) {
  const toast = useToast()
  const qc = useQueryClient()
  const [confirmStop, setConfirmStop] = useState(false)
  const toggle = useMutation({ mutationFn: (canceled: boolean) => api.post('/billing/renewal', { canceled }) })
  const setCanceled = (canceled: boolean) =>
    toggle.mutate(canceled, {
      onSuccess: () => {
        setConfirmStop(false)
        toast.success(canceled ? t('Renouvellement arrêté : ta formule reste active jusqu’à la fin de la période payée', 'Renewal stopped: your plan stays active until the end of the paid period') : t('Renouvellement automatique relancé', 'Automatic renewal resumed'))
        void qc.invalidateQueries({ queryKey: ['billing'] })
      },
      onError: (e) => toast.error(e),
    })
  const days = plan.until ? Math.max(0, Math.ceil((Date.parse(plan.until) - Date.now()) / 86_400_000)) : null
  const status =
    plan.reason === 'subscription'
      ? { label: t('Active', 'Active'), tone: 'green' as const }
      : plan.reason === 'expired'
        ? { label: t('Expirée', 'Expired'), tone: 'red' as const }
        : plan.reason === 'free'
          ? { label: t('Gratuite', 'Free'), tone: 'neutral' as const }
          : plan.reason === 'trial'
            ? { label: t('Essai', 'Trial'), tone: 'amber' as const }
          : { label: t('Offerte', 'Complimentary'), tone: 'amber' as const }
  const soon = days !== null && days <= 7 && plan.reason !== 'subscription'
  return (
    <section className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-col sm:flex-row">
        <div className="min-w-0 flex-1 p-5">
          <p className="text-[12px] font-medium tracking-wide text-muted uppercase">{t('Formule actuelle', 'Current plan')}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold">Zuri {PLANS[plan.plan].name}</h2>
            <Badge tone={status.tone}>{status.label}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted">{title !== `Formule ${PLANS[plan.plan].name}` && title !== `${PLANS[plan.plan].name} plan` ? `${title}. ` : ''}{text}</p>
          {renewal && (
            <div className="mt-3 flex flex-col gap-2 rounded-lg bg-surface-2/70 p-3 text-[13px] sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2">
                <CreditCard className="mt-0.5 size-4 shrink-0 text-accent" />
                <span>{renewal.canceled ? t(`Renouvellement arrêté : rien ne sera plus prélevé. Ta formule reste active jusqu’au ${date(renewal.until)}.`, `Renewal stopped: nothing more will be charged. Your plan stays active until ${date(renewal.until)}.`) : t(`Renouvellement automatique par carte, chaque mois. Prochain prélèvement vers le ${date(renewal.until)}.`, `Automatic card renewal every month. Next charge around ${date(renewal.until)}.`)}</span>
              </p>
              {renewal.canceled ? (
                <Button size="sm" loading={toggle.isPending} onClick={() => setCanceled(false)}>
                  {t('Relancer le renouvellement', 'Resume renewal')}
                </Button>
              ) : confirmStop ? (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setConfirmStop(false)}>{t('Garder', 'Keep')}</Button>
                  <Button size="sm" variant="danger" loading={toggle.isPending} onClick={() => setCanceled(true)}>{t('Confirmer l’arrêt', 'Confirm stop')}</Button>
                </div>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => setConfirmStop(true)}>
                  {t('Arrêter le renouvellement', 'Stop renewal')}
                </Button>
              )}
            </div>
          )}
        </div>
        {days !== null && (
          <div className="flex items-center justify-between gap-4 border-t border-line bg-surface-2/60 px-5 py-4 sm:w-64 sm:flex-col sm:items-start sm:justify-center sm:border-t-0 sm:border-l">
            <div>
              <p className="text-[12px] text-muted">{plan.reason === 'subscription' ? t('Renouvellement avant le', 'Renew before') : t('Se termine le', 'Ends on')}</p>
              <p className="text-sm font-medium">{date(plan.until)}</p>
            </div>
            <p className={cx('tabular text-sm', soon ? 'font-semibold text-red-600' : 'text-muted')}>
              <span className="text-2xl font-semibold text-fg">{days}</span> {days === 1 ? t('jour', 'day') : t('jours', 'days')}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

function Faq({ card }: { card: boolean }) {
  const items: [string, string, string, string][] = [
    ['Est-ce que je perds des jours si je paie maintenant ?', 'Non. Si tu paies pendant une offre gratuite ou une formule encore active, ta nouvelle période commence à la fin de celle en cours.', 'Do I lose days if I pay now?', 'No. If you pay during a free offer or an active plan, your new period starts when the current one ends.'],
    card
      ? ['Y a-t-il un engagement ?', 'Aucun. Au mois par carte, le renouvellement est automatique et tu l’arrêtes en un clic sur cette page : ta formule reste active jusqu’à la fin du mois payé. Par Mobile Money, ou d’avance pour 6 mois, 1 an ou 2 ans, rien n’est prélevé automatiquement.', 'Is there a commitment?', 'None. Monthly by card renews automatically and you stop it in one click on this page: your plan stays active until the end of the paid month. By Mobile Money, or upfront for 6 months, 1 year or 2 years, nothing is charged automatically.']
      : ['Y a-t-il un engagement ?', 'Aucun. Tu paies au mois, ou d’avance pour 6 mois, 1 an ou 2 ans pour profiter des mois offerts. Rien n’est prélevé automatiquement.', 'Is there a commitment?', 'None. Pay monthly, or upfront for 6 months, 1 year or 2 years to get free months. Nothing is charged automatically.'],
    ['Que se passe-t-il à la fin de ma formule ?', 'Tu es prévenu par email avant la fin. Si tu ne renouvelles pas, ta boutique, tes produits et tes commandes restent en place : rien n’est supprimé, tu reprends quand tu veux.', 'What happens when my plan ends?', 'You get an email before it ends. If you do not renew, your store, products and orders stay in place: nothing is deleted, you can resume any time.'],
    ['Est-ce que je reçois un reçu ?', 'Oui, un reçu détaillé (formule, durée, montant, dates) part par email juste après chaque paiement. L’historique est aussi en bas de cette page.', 'Do I get a receipt?', 'Yes, a detailed receipt (plan, duration, amount, dates) is emailed right after each payment. The history is also at the bottom of this page.'],
    ['Zuri prend-il une commission sur mes ventes ?', 'Non, 0 % de commission sur toutes les formules. Tu paies seulement l’abonnement.', 'Does Zuri take a commission on my sales?', 'No, 0% commission on every plan. You only pay the subscription.'],
  ]
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">{t('Questions fréquentes', 'Frequently asked questions')}</h2>
      <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {items.map(([q, a, qEn, aEn]) => (
          <details key={q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-medium hover:bg-surface-2 sm:px-5 [&::-webkit-details-marker]:hidden">
              {t(q, qEn)}
              <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-4 pb-4 text-sm text-muted sm:px-5">{t(a, aEn)}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function Checkout({ info, plan, months, cur, onClose }: { info: BillingInfo; plan: PlanDef; months: BillingMonths; cur: BillingCurrency; onClose: () => void }) {
  const toast = useToast()
  const qc = useQueryClient()
  const [country, setCountry] = useState(info.networks[0]?.country ?? '')
  const nets = info.networks.find((n) => n.country === country)?.networks ?? []
  const [network, setNetwork] = useState(nets[0] ?? '')
  const [phone, setPhone] = useState('')
  const [pending, setPending] = useState<{ id: number; message: string } | null>(null)
  useEffect(() => setNetwork(nets[0] ?? ''), [country]) // eslint-disable-line react-hooks/exhaustive-deps
  const po = info.gateway?.kind === 'orchestrator' ? info.gateway : null
  // Card (Whop): offered first to sellers who look at prices in dollars or euros.
  const [method, setMethod] = useState<'mobile_money' | 'card'>(info.card && cur !== 'xof' ? 'card' : 'mobile_money')
  // The card is charged in the currency picked on the page; FCFA is pegged to the euro and Whop does not take it.
  const cardCur: 'usd' | 'eur' = cur === 'usd' ? 'usd' : 'eur'
  const cardPrice = promoPriceIntl(intlPriceFor(plan.id, cardCur, months), info.promo)
  const payCard = useMutation({ mutationFn: () => api.post<{ id: number; status: string; redirectUrl?: string }>('/billing/checkout', { plan: plan.id, months, method: 'card', currency: cardCur }) })
  const startCard = () =>
    payCard.mutate(undefined, {
      onSuccess: (r) => {
        if (r.redirectUrl) window.location.href = r.redirectUrl
      },
      onError: (e) => toast.error(e),
    })
  const card = Boolean(info.card) && method === 'card'
  const start = useMutation({
    mutationFn: () =>
      api.post<{ id: number; status: string; message?: string; redirectUrl?: string; sessionId?: string; url?: string; mode?: 'auto' | 'modal' | 'redirect'; locale?: string }>('/billing/checkout', po ? { plan: plan.id, months } : { plan: plan.id, months, phone, country, network }),
  })
  const payWithPo = () =>
    start.mutate(undefined, {
      onSuccess: (r) => {
        if (!po || r.status !== 'po' || !r.sessionId || !r.url) return
        // Le serveur confirme le paiement (webhook ou lecture de la session) ; on attend sa réponse.
        void openPoCheckout({
          widgetUrl: po.widgetUrl,
          sessionId: r.sessionId,
          url: r.url,
          mode: r.mode ?? po.widgetMode,
          locale: r.locale,
          onSuccess: () => setPending({ id: r.id, message: t('Paiement reçu, confirmation en cours…', 'Payment received, confirming…') }),
          onFailed: () => toast.error(t('Paiement refusé. Vérifie ton solde ou essaie un autre numéro.', 'Payment declined. Check your balance or try another number.')),
        })
      },
      onError: (e) => toast.error(e),
    })
  const poll = useQuery({
    queryKey: ['billing-payment', pending?.id],
    queryFn: () => api.get<{ status: string }>(`/billing/payments/${pending!.id}`),
    enabled: !!pending,
    refetchInterval: (q) => (q.state.data?.status === 'pending' || !q.state.data ? 3000 : false),
  })
  useEffect(() => {
    if (poll.data?.status === 'paid') {
      toast.success(t(`Paiement reçu : formule ${plan.name} activée`, `Payment received: ${plan.name} plan activated`))
      void qc.invalidateQueries({ queryKey: meKey })
      void qc.invalidateQueries({ queryKey: ['billing'] })
      onClose()
    } else if (poll.data?.status === 'failed') {
      toast.error(t('Le paiement a échoué ou a été refusé. Réessaie.', 'The payment failed or was declined. Try again.'))
      setPending(null)
    }
  }, [poll.data?.status]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Dialog
      open
      onClose={onClose}
      title={`${t(`Formule ${plan.name}`, `${plan.name} plan`)} · ${periodLabel(months, t('', 'en') === 'en')} · ${card ? money(cardPrice, cardCur) : fcfa(promoPrice(priceFor(plan.id, months), info.promo))}`}
      size="sm"
      footer={
        !pending && (
          <>
            <Button onClick={onClose}>{t('Annuler', 'Cancel')}</Button>
            {card ? (
              <Button variant="primary" loading={payCard.isPending} onClick={startCard}>
                <CreditCard className="size-4" /> {t(`Payer ${money(cardPrice, cardCur)}`, `Pay ${money(cardPrice, cardCur)}`)}
              </Button>
            ) : po ? (
              <Button variant="primary" loading={start.isPending} onClick={payWithPo}>
                {t('Payer par Mobile Money', 'Pay with Mobile Money')}
              </Button>
            ) : (
            <Button
              variant="primary"
              disabled={!country || !network || phone.trim().length < 6}
              loading={start.isPending}
              onClick={() =>
                start.mutate(undefined, {
                  onSuccess: (r) => {
                    if (r.redirectUrl) window.location.href = r.redirectUrl
                    else setPending({ id: r.id, message: r.message ?? t('Valide le paiement sur ton téléphone', 'Confirm the payment on your phone') })
                  },
                  onError: (e) => toast.error(e),
                })
              }
            >
              {t('Payer', 'Pay')}
            </Button>
            )}
          </>
        )
      }
    >
      {!pending && info.card && (
        <Segmented
          className="mb-4 w-full"
          label={t('Moyen de paiement', 'Payment method')}
          value={method}
          onChange={(v) => setMethod(v as 'mobile_money' | 'card')}
          options={[
            { value: 'card', label: t('Carte bancaire', 'Bank card') },
            { value: 'mobile_money', label: 'Mobile Money' },
          ]}
        />
      )}
      {!pending && card ? (
        <div className="space-y-3 text-sm">
          <p>{months === 1 ? t(`${money(cardPrice, cardCur)} prélevés aujourd’hui, puis automatiquement chaque mois. Tu arrêtes le renouvellement quand tu veux depuis cette page, ta formule reste active jusqu’à la fin du mois payé.`, `${money(cardPrice, cardCur)} charged today, then automatically every month. Stop the renewal anytime from this page; your plan stays active until the end of the paid month.`) : t(`${money(cardPrice, cardCur)} payés une seule fois pour ${periodLabel(months)}. Rien n’est prélevé ensuite.`, `${money(cardPrice, cardCur)} paid once for ${periodLabel(months, true)}. Nothing is charged afterwards.`)}</p>
          <p className="text-[12px] text-muted">{t('Visa, Mastercard, Apple Pay ou Google Pay, sur la page sécurisée de Whop. Tu reviens ici une fois le paiement fait.', 'Visa, Mastercard, Apple Pay or Google Pay, on Whop’s secure page. You come back here once paid.')}</p>
          {info.card?.test && <p className="rounded-lg bg-amber-50 p-2 text-[12px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t('Mode test : aucun argent réel n’est débité (carte 4242 4242 4242 4242).', 'Test mode: no real money is charged (card 4242 4242 4242 4242).')}</p>}
        </div>
      ) : pending ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <Smartphone className="size-10 text-accent" />
          <p className="font-medium">{pending.message}</p>
          <p className="flex items-center gap-2 text-sm text-muted">
            <Loader2 className="size-4 animate-spin" /> {t('En attente de la confirmation de l’opérateur…', 'Waiting for the operator’s confirmation…')}
          </p>
        </div>
      ) : po ? (
        <div className="space-y-2 text-sm">
          <p>{t('Tu choisis ton pays et ton opérateur (MTN, Moov, Orange, Wave…) dans la fenêtre de paiement, puis tu valides sur ton téléphone.', 'You pick your country and operator (MTN, Moov, Orange, Wave…) in the payment window, then confirm on your phone.')}</p>
          <p className="text-[12px] text-muted">{t('Aucune carte bancaire nécessaire.', 'No credit card needed.')}</p>
          {po.test && <p className="rounded-lg bg-amber-50 p-2 text-[12px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t('Mode test : aucun argent réel n’est débité.', 'Test mode: no real money is charged.')}</p>}
        </div>
      ) : info.networks.length === 0 ? (
        <p className="text-sm text-muted">{t('Le paiement en ligne des abonnements n’est pas encore configuré.', 'Online subscription payment is not set up yet.')}</p>
      ) : (
        <div className="space-y-4">
          <Select label={t('Pays', 'Country')} value={country} onChange={(e) => setCountry(e.target.value)} options={info.networks.map((n) => ({ value: n.country, label: COUNTRIES.find((c) => c.code === n.country)?.name ?? n.country }))} />
          <Select label={t('Réseau', 'Network')} value={network} onChange={(e) => setNetwork(e.target.value)} options={nets.map((n) => ({ value: n, label: NETWORK[n] ?? n }))} />
          <Input label={t('Numéro Mobile Money', 'Mobile Money number')} type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01 97 00 00 00" />
          <p className="text-[12px] text-muted">{t('Tu recevras une demande de validation sur ton téléphone. Aucune carte bancaire nécessaire.', 'You will get a confirmation request on your phone. No credit card needed.')}</p>
        </div>
      )}
    </Dialog>
  )
}

/** Retour de la page de paiement (redirection) : /billing?payment=<id>, on attend la confirmation du serveur. */
function ReturnCheck() {
  const toast = useToast()
  const qc = useQueryClient()
  const id = Number(new URLSearchParams(window.location.search).get('payment')) || null
  const poll = useQuery({
    queryKey: ['billing-return', id],
    queryFn: () => api.get<{ status: string }>(`/billing/payments/${id}`),
    enabled: !!id,
    refetchInterval: (q) => (q.state.data?.status === 'pending' || !q.state.data ? 3000 : false),
  })
  useEffect(() => {
    if (poll.data?.status === 'paid') {
      toast.success(t('Paiement reçu : ta formule est activée', 'Payment received: your plan is activated'))
      void qc.invalidateQueries({ queryKey: meKey })
      void qc.invalidateQueries({ queryKey: ['billing'] })
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [poll.data?.status]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!id || poll.data?.status === 'paid' || poll.data?.status === 'failed') return null
  return (
    <p className="mt-4 flex items-center gap-2 rounded-lg bg-surface px-4 py-3 text-sm">
      <Loader2 className="size-4 animate-spin" /> {t('Paiement reçu, confirmation en cours…', 'Payment received, confirming…')}
    </p>
  )
}

export default function Billing() {
  const { data: me } = useMe()
  // Dans l'espace d'une boutique (menu « Abonnement ») : la page s'affiche dans le cadre du tableau de bord.
  const embedded = Boolean(useParams().storeId)
  const [curPick, setCurPick] = useState<BillingCurrency | null>(() => readLocal(CUR_KEY) as BillingCurrency | null)
  const [months, setMonths] = useState<BillingMonths>(1)
  const [picked, setPicked] = useState<PlanDef | null>(null)
  const [custom, setCustom] = useState(false)
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['billing'], queryFn: () => api.get<BillingInfo>('/billing') })
  // Lien d'une relance (?plan=starter&months=1) : la formule choisie s'ouvre directement au paiement.
  const [params, setParams] = useSearchParams()
  useEffect(() => {
    const wanted = params.get('plan')
    if (!wanted || !data?.canPay) return
    const plan = data.plans.find((p) => p.id === wanted && p.id !== 'free')
    if (plan) {
      const m = Number(params.get('months'))
      setMonths((BILLING_MONTHS as readonly number[]).includes(m) ? (m as BillingMonths) : 1)
      setPicked(plan)
    }
    params.delete('plan')
    params.delete('months')
    setParams(params, { replace: true })
  }, [data, params, setParams])
  const last = readLocal(LAST_STORE_KEY) ?? me?.stores[0]?.id
  const sum = data ? planSummary(data.plan) : null
  const cur: BillingCurrency = curPick ?? data?.display?.currency ?? 'xof'
  const pickCur = (c: BillingCurrency) => {
    setCurPick(c)
    try {
      localStorage.setItem(CUR_KEY, c)
    } catch {
      /* stockage indisponible */
    }
  }

  return (
    <div className={embedded ? '' : 'min-h-dvh bg-bg'}>
      {!embedded && (
        <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-4 sm:px-6">
          <Logo />
          {last && (
            <Link to={`/stores/${last}`} className="flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
              <ArrowLeft className="size-4" /> <span className="hidden sm:inline">{t('Retour à ma boutique', 'Back to my store')}</span>
              <span className="sm:hidden">{t('Retour', 'Back')}</span>
            </Link>
          )}
        </header>
      )}
      <main className={embedded ? '' : 'mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8'}>
        <h1 className="text-2xl font-bold">{t('Abonnement', 'Subscription')}</h1>
        <p className="mt-1 text-muted">{t('Une seule formule couvre toutes tes boutiques. Sans engagement, 0 % de commission.', 'One plan covers all your stores. No commitment, 0% commission.')}</p>
        <ReturnCheck />
        {error && !data ? (
          <div className="mt-6">
            <ErrorState error={error} onRetry={() => void refetch()} />
          </div>
        ) : isPending ? (
          <Skeleton className="mt-6 h-96 rounded-xl" />
        ) : (
          <>
            <CurrentPlan plan={data.plan} title={sum?.title ?? ''} text={sum?.text ?? ''} renewal={data.renewal} />
            {data.promo && (
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3">
                <Tag className="mt-0.5 size-5 shrink-0 text-accent" />
                <div className="text-sm">
                  <p className="font-semibold">
                    {data.promo.label} : {t(`-${data.promo.percent} % sur toutes les formules jusqu’au ${date(data.promo.endsAt)}`, `${data.promo.percent}% off all plans until ${date(data.promo.endsAt)}`)}
                  </p>
                  <p className="text-muted">{t('Le prix réduit est appliqué au paiement. Ta période payée commence après l’offre de lancement gratuite : tu ne perds aucun jour.', 'The discounted price is applied at payment. Your paid period starts after the free launch offer: you do not lose a single day.')}</p>
                </div>
              </div>
            )}
            <PaymentMethods contact={data.cardContact} card={data.card} />
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              <Tag className="mt-0.5 size-5 shrink-0" />
              <div className="text-sm">
                <p className="font-semibold">{t('Les prix changent après Noël', 'Prices change after Christmas')}</p>
                <p>{t('Toute période payée avant le 25 décembre garde le prix actuel jusqu’à son terme. La formule Starter disparaîtra en 2027.', 'Any period paid before December 25 keeps today’s price until it ends. The Starter plan will be retired in 2027.')}</p>
              </div>
            </div>
            <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">{t('Les formules', 'Plans')}</h2>
              <div className="flex flex-wrap items-center gap-2">
              <Segmented label={t('Devise', 'Currency')} value={cur} onChange={(v) => pickCur(v as BillingCurrency)} options={[{ value: 'xof', label: 'FCFA' }, { value: 'eur', label: '€ EUR' }, { value: 'usd', label: '$ USD' }]} />
              <Segmented className="max-w-full flex-wrap" label={t('Durée', 'Duration')} value={String(months)} onChange={(v) => setMonths(Number(v) as BillingMonths)} options={[{ value: '1', label: t('1 mois', '1 month') }, { value: '6', label: t('6 mois', '6 months') }, { value: '12', label: <>{t('1 an', '1 year')}<span className="hidden sm:inline">{t(' (2 mois offerts)', ' (2 months free)')}</span><span className="ml-1 text-emerald-600 sm:hidden">-17 %</span></> }, { value: '24', label: <>{t('2 ans', '2 years')}<span className="hidden sm:inline">{t(' (6 mois offerts)', ' (6 months free)')}</span><span className="ml-1 text-emerald-600 sm:hidden">-25 %</span></> }]} />
              </div>
            </div>
            {!data.canPay && <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t('Le paiement des formules ouvre très bientôt. Tu seras prévenu par email avant la fin de ton offre.', 'Plan payments open very soon. You will be notified by email before your offer ends.')}</p>}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.plans.map((p) => (
                <PlanCard key={p.id} plan={p} months={months} current={data.plan.reason === 'subscription' && data.plan.plan === p.id} canPay={data.canPay} promo={data.promo} cur={cur} card={Boolean(data.card)} onPick={() => setPicked(p)} />
              ))}
            </div>
            <CustomPlan onContact={() => setCustom(true)} />
            <div className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
              {[
                [ShieldCheck, t('Sans engagement', 'No commitment'), data.card ? t('Au mois par carte, tu arrêtes le renouvellement en un clic.', 'Monthly by card, stop the renewal in one click.') : t('Rien n’est prélevé automatiquement.', 'Nothing is charged automatically.')],
                [CalendarClock, t('Aucun jour perdu', 'No day lost'), t('La période payée commence après celle en cours.', 'The paid period starts after the current one.')],
                [Receipt, t('Reçu par email', 'Receipt by email'), t('Après chaque paiement, avec la durée et les dates.', 'After each payment, with duration and dates.')],
              ].map(([Icon, title, text]) => {
                const I = Icon as typeof ShieldCheck
                return (
                  <div key={title as string} className="flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5">
                    <I className="mt-0.5 size-5 shrink-0 text-accent" />
                    <div>
                      <p className="font-medium">{title as string}</p>
                      <p className="text-[13px] text-muted">{text as string}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <Faq card={Boolean(data.card)} />
            {data.payments.length > 0 && (
              <Card title={t('Historique des paiements', 'Payment history')} className="mt-8">
                <ul className="divide-y divide-line text-sm">
                  {data.payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <span>
                        {PLANS[p.plan as keyof typeof PLANS]?.name ?? p.plan} · {periodLabel(p.months, t('', 'en') === 'en')}
                      </span>
                      <span className="tabular">{paidMoney(p.amount, p.currency)}</span>
                      <span className="text-muted">{date(p.paidAt ?? p.createdAt)}</span>
                      <Badge tone={p.status === 'paid' ? 'green' : p.status === 'failed' ? 'red' : 'neutral'}>{p.status === 'paid' ? t('Payé', 'Paid') : p.status === 'failed' ? t('Échoué', 'Failed') : t('En attente', 'Pending')}</Badge>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </>
        )}
      </main>
      {custom && <CustomDialog phone={me?.phone} onClose={() => setCustom(false)} />}
      {picked && data && <Checkout info={data} plan={picked} months={months} cur={cur} onClose={() => setPicked(null)} />}
    </div>
  )
}
