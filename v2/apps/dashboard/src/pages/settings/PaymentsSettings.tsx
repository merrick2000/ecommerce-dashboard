import { Check, Copy, Lock } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, EmptyState, ErrorState, Input, Segmented, Select, Skeleton, Switch } from '@/components/ui'
import { useCan, useStoreId } from '@/hooks/auth'
import { usePaymentAccounts, useSavePaymentAccount } from '@/hooks/resources'
import { api, ApiError, errorMessage } from '@/lib/api'
import { FIELD_LABEL, PROVIDER_LABEL } from '@/lib/labels'
import { SaveBar } from '@/components/SaveBar'
import { ManualPaymentCard } from './ManualPaymentSettings'
import type { PaymentAccount } from '@/lib/types'
import { t } from '@/lib/i18n'

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  const toast = useToast()
  return (
    <Button
      size="sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        } catch {
          toast.error(t('Copie impossible : sélectionnez le texte manuellement', 'Could not copy: select the text manually'))
        }
      }}
      aria-label={t('Copier l’URL du webhook', 'Copy the webhook URL')}
    >
      {done ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
      {done ? t('Copié', 'Copied') : t('Copier', 'Copy')}
    </Button>
  )
}

/** Une phrase par prestataire, affichée sous son nom. */
const PROVIDER_INFO: Partial<Record<PaymentAccount['provider'], () => string>> = {
  orchestrator: () => t('Crée tes clés sur payment.zurisell.store (Développeurs, Clés API), colle-les ici, puis ajoute l’URL de webhook dans Développeurs, Webhooks. Commence en test.', 'Create your keys on payment.zurisell.store (Developers, API keys), paste them here, then add the webhook URL in Developers, Webhooks. Start in test mode.'),
  feexpay: () => t('Ton compte FeexPay : Mobile Money en Afrique de l’Ouest.', 'Your FeexPay account: Mobile Money in West Africa.'),
  fedapay: () => t('Ton compte FedaPay : Mobile Money en Afrique de l’Ouest et centrale.', 'Your FedaPay account: Mobile Money in West and Central Africa.'),
  paydunya: () => t('Ton compte PayDunya : Mobile Money en Afrique de l’Ouest.', 'Your PayDunya account: Mobile Money in West Africa.'),
  pawapay: () => t('Ton compte pawaPay : Mobile Money dans de nombreux pays d’Afrique.', 'Your pawaPay account: Mobile Money in many African countries.'),
  chariow: () => t('Le client paie sur Chariow ; Zuri reçoit la vente et livre l’accès.', 'The customer pays on Chariow; Zuri receives the sale and delivers access.'),
  maketou: () => t('Le client paie sur Maketou ; Zuri reçoit la vente et livre l’accès.', 'The customer pays on Maketou; Zuri receives the sale and delivers access.'),
}

/** Guide pas à pas des plateformes hébergées (où trouver la clé, où coller l'adresse de notification). */
function HostedGuide({ provider, webhookUrl }: { provider: 'chariow' | 'maketou'; webhookUrl: string | null }) {
  const steps =
    provider === 'chariow'
      ? [
          t('Dans ton espace Chariow, section API ou Développeurs, crée une clé avec les autorisations « checkout.write » et « sales.read », et colle-la ci-dessous dans « Clé API ».', 'In your Chariow account, API or Developers section, create a key with the “checkout.write” and “sales.read” permissions, and paste it below in “API key”.'),
          t('Ouvre Automatisations, puis Pulses, et crée un Pulse sur l’événement « successful.sale ». Colle l’adresse de notification affichée en bas de cette carte.', 'Open Automations, then Pulses, and create a Pulse on the “successful.sale” event. Paste the notification URL shown at the bottom of this card.'),
          t('Chariow affiche alors un code secret qui commence par whsec_ : colle-le ci-dessous dans « Secret webhook ». Zuri vérifie ainsi que chaque notification vient bien de Chariow.', 'Chariow then shows a secret starting with whsec_: paste it below in “Webhook secret”. Zuri uses it to check that each notification really comes from Chariow.'),
          t('Sur chaque produit Zuri, choisis Paiement, Intégration, Chariow, et colle l’identifiant du produit Chariow. Garde le même prix des deux côtés.', 'On each Zuri product, choose Payment, Integration, Chariow, and paste the Chariow product ID. Keep the same price on both sides.'),
        ]
      : [
          t('Dans ton espace Maketou, section API ou Développeurs, crée une clé API. Colle-la ci-dessous dans « Clé API ».', 'In your Maketou account, API or Developers section, create an API key. Paste it below in “API key”.'),
          t('Rien à coller pour les notifications : Zuri les demande à Maketou à chaque paiement, et vérifie leur signature.', 'Nothing to paste for notifications: Zuri requests them from Maketou on each payment and checks their signature.'),
          t('Sur chaque produit Zuri, choisis Paiement, Intégration, Maketou, et colle l’identifiant du produit Maketou. Si le produit est en « Prix libre » sur Maketou, coche la case : le client paiera le total affiché sur Zuri.', 'On each Zuri product, choose Payment, Integration, Maketou, and paste the Maketou product ID. If the product uses “Free pricing” on Maketou, tick the box: the customer will pay the total shown on Zuri.'),
        ]
  return (
    <details className="group rounded-lg border border-line p-3 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer items-center justify-between gap-2 text-[13px] font-semibold">
        {t('Comment le connecter', 'How to connect it')}
        <span className="text-[12px] font-normal text-muted">{t(`${steps.length} étapes`, `${steps.length} steps`)}</span>
      </summary>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-[13px]">
        {steps.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
      {provider === 'chariow' && !webhookUrl && <p className="mt-2 text-[12.5px] text-muted">{t('L’adresse de notification apparaît après le premier enregistrement.', 'The notification URL appears after the first save.')}</p>}
      <p className="mt-2 text-[12.5px] text-muted">{t('Une vente d’abord refusée puis payée (Mobile Money validé en retard) est encore vérifiée pendant 48 heures, puis livrée automatiquement.', 'A sale first declined then paid (Mobile Money confirmed late) is still checked for 48 hours, then delivered automatically.')}</p>
    </details>
  )
}

/** Ce que chaque carte expose à la page : un seul enregistrement pour tous les moyens modifiés. */
type CardState = { dirty: boolean; save: () => Promise<void>; discard: () => void }

function ProviderCard({ account, report }: { account: PaymentAccount; report: (provider: string, state: CardState) => void }) {
  const save = useSavePaymentAccount()
  const toast = useToast()
  const [enabled, setEnabled] = useState(account.enabled)
  const [mode, setMode] = useState(account.mode)
  const [values, setValues] = useState<Record<'sandbox' | 'live', Record<string, string>>>({ sandbox: {}, live: {} })
  const [cleared, setCleared] = useState<Record<string, boolean>>({})
  const [credMode, setCredMode] = useState<'sandbox' | 'live'>(account.mode)
  const isPo = account.provider === 'orchestrator'
  const initialSettings = account.settings ?? { widgetMode: 'auto' as const, locale: null, allowedCountries: [], allowedOperators: [], defaultCountry: null }
  const [settings, setSettings] = useState(initialSettings)
  const [testing, setTesting] = useState<string | null>(null)
  const storeId = useStoreId()
  const dirty =
    enabled !== account.enabled ||
    mode !== account.mode ||
    Object.values(values.sandbox).some(Boolean) ||
    Object.values(values.live).some(Boolean) ||
    Object.values(cleared).some(Boolean) ||
    (isPo && JSON.stringify(settings) !== JSON.stringify(initialSettings))
  const testConnection = async () => {
    setTesting('…')
    try {
      const r = await api.post<{ ok: boolean; merchant?: { name: string }; livemode?: boolean; error?: string }>(`/stores/${storeId}/payment-accounts/orchestrator/test`)
      setTesting(r.ok ? t(`Connecté à « ${r.merchant?.name} » (${r.livemode ? 'production' : 'test'})`, `Connected to "${r.merchant?.name}" (${r.livemode ? 'live' : 'test'})`) : `${t('Échec :', 'Failed:')} ${r.error}`)
    } catch (e) {
      setTesting(`${t('Échec :', 'Failed:')} ${errorMessage(e)}`)
    }
  }

  const discard = () => {
    setEnabled(account.enabled)
    setMode(account.mode)
    setValues({ sandbox: {}, live: {} })
    setCleared({})
    setSettings(initialSettings)
  }
  const save_ = async () => {
    // Champ vide = conserver ; null = effacer.
    const build = (m: 'sandbox' | 'live') => {
      const out: Record<string, string | null> = {}
      for (const f of account.fields) {
        if (cleared[`${m}.${f}`]) out[f] = null
        else if (values[m][f]?.trim()) out[f] = values[m][f]!.trim()
      }
      return out
    }
    try {
      await save.mutateAsync({ provider: account.provider, body: { enabled, mode, sandbox: build('sandbox'), live: build('live'), ...(isPo ? { settings } : {}) } })
      setValues({ sandbox: {}, live: {} })
      setCleared({})
      toast.success(`${PROVIDER_LABEL[account.provider]} ${t('enregistré', 'saved')}`)
    } catch (err) {
      toast.error(err)
      throw err
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void save_().catch(() => undefined)
  }
  // La page rassemble l'état de toutes les cartes (fonctions à jour à chaque rendu).
  const latest = useRef({ save: save_, discard })
  latest.current = { save: save_, discard }
  useEffect(() => {
    report(account.provider, { dirty, save: () => latest.current.save(), discard: () => latest.current.discard() })
  }, [dirty]) // eslint-disable-line react-hooks/exhaustive-deps

  const current = account[credMode]
  const filled = (m: 'sandbox' | 'live') => account.fields.every((f) => account[m][f])
  const configured = filled(account.mode)
  const other: 'sandbox' | 'live' = credMode === 'live' ? 'sandbox' : 'live'
  // État en un coup d'oeil (carte repliée).
  const state = account.enabled
    ? configured
      ? account.mode === 'live'
        ? { tone: 'green' as const, label: t('Actif', 'On') }
        : { tone: 'amber' as const, label: t('Actif en test', 'On in test mode') }
      : { tone: 'orange' as const, label: t('Clés manquantes', 'Keys missing') }
    : filled('live') || filled('sandbox')
      ? { tone: 'neutral' as const, label: t('Prêt, désactivé', 'Ready, off') }
      : { tone: 'neutral' as const, label: t('Non configuré', 'Not set up') }
  const summary = account.enabled
    ? `${account.mode === 'live' ? t('Production : les clients paient pour de vrai', 'Live: customers pay for real') : t('Test : aucun vrai paiement', 'Test: no real payment')}${configured ? '' : t(' · clés à compléter', ' · keys to complete')}`
    : PROVIDER_INFO[account.provider]?.() ?? ''

  return (
    <Card
      collapsible
      defaultOpen={false}
      id={`pay-${account.provider}`}
      title={
        <span className="flex min-w-0 items-center gap-2.5">
          <span className={cx('grid size-8 shrink-0 place-items-center rounded-lg text-[13px] font-bold', account.enabled && configured ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-muted')} aria-hidden>
            {PROVIDER_LABEL[account.provider].charAt(0)}
          </span>
          <span className="truncate">{PROVIDER_LABEL[account.provider]}</span>
          <Badge tone={state.tone}>{state.label}</Badge>
        </span>
      }
      summary={summary}
      actions={<Switch checked={enabled} onChange={setEnabled} ariaLabel={`${t('Activer', 'Turn on')} ${PROVIDER_LABEL[account.provider]}`} />}
    >
      <form onSubmit={submit} className="space-y-5">
        {PROVIDER_INFO[account.provider] && <p className="text-[13px] text-muted">{PROVIDER_INFO[account.provider]!()}</p>}
        {(account.provider === 'chariow' || account.provider === 'maketou') && <HostedGuide provider={account.provider} webhookUrl={account.webhookUrl ?? null} />}
        <div>
          <p className="mb-1.5 text-[13px] font-semibold">{t('1. Mode', '1. Mode')}</p>
          <Segmented
            label={t('Mode actif', 'Active mode')}
            value={mode}
            onChange={(m) => {
              setMode(m)
              setCredMode(m)
            }}
            options={[
              { value: 'sandbox', label: t('Test', 'Test') },
              { value: 'live', label: t('Production', 'Live') },
            ]}
          />
          <p className="mt-1.5 text-[12.5px] text-muted">{mode === 'live' ? t('Les clients paient pour de vrai. Utilise tes clés de production.', 'Customers pay for real. Use your live keys.') : t('Aucun vrai paiement : pour essayer avant d’ouvrir les ventes.', 'No real payment: to try it before opening sales.')}</p>
        </div>
        <div>
          <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[13px] font-semibold">{credMode === 'live' ? t('2. Clés de production', '2. Live keys') : t('2. Clés de test', '2. Test keys')}</p>
            <button type="button" onClick={() => setCredMode(other)} className="text-[12.5px] font-medium text-accent hover:underline">
              {other === 'live' ? t('Modifier les clés de production', 'Edit live keys') : t('Modifier les clés de test', 'Edit test keys')}
            </button>
          </div>
          {isPo && <p className="mb-2 text-[12.5px] text-muted">{t('Une clé sk_test_ est rangée en test, une clé sk_live_ en production, quel que soit l’onglet.', 'An sk_test_ key goes to test and an sk_live_ key to live, whatever the tab.')}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
        {/* autoComplete new-password : le navigateur ne remplit pas les clés avec un mot de passe enregistré. */}
        {account.fields.map((f) => {
              const key = `${credMode}.${f}`
              const masked = current[f]
              return (
                <div key={key}>
                  <Input
                    label={
                      <span className="inline-flex items-center gap-2">
                        {FIELD_LABEL[f] ?? f}
                        {masked && !cleared[key] && <code className="rounded bg-surface-2 px-1.5 text-[12px] font-normal text-muted">{masked}</code>}
                      </span>
                    }
                    type="password"
                    autoComplete="new-password"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    placeholder={masked && !cleared[key] ? t('laisser vide pour conserver', 'leave empty to keep it') : t('Non renseigné', 'Not set')}
                    value={values[credMode][f] ?? ''}
                    onChange={(e) => {
                      setValues((v) => ({ ...v, [credMode]: { ...v[credMode], [f]: e.target.value } }))
                      setCleared((c) => ({ ...c, [key]: false }))
                    }}
                  />
                  {masked && (
                    <button type="button" onClick={() => setCleared((c) => ({ ...c, [key]: !c[key] }))} className="mt-1 text-[12px] font-medium text-red-600 hover:underline dark:text-red-400">
                      {cleared[key] ? t('Annuler', 'Cancel') : t('Effacer', 'Clear')}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        {isPo && (
          <details className="group rounded-lg border border-line p-3 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer items-center justify-between gap-2 text-[13px] font-semibold">
              {t('Réglages avancés (facultatif)', 'Advanced settings (optional)')}
              <span className="text-[12px] font-normal text-muted">{t('affichage, langue, pays et opérateurs', 'display, language, countries and operators')}</span>
            </summary>
            <div className="mt-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label={t('Affichage du paiement', 'Payment display')}
                value={settings.widgetMode}
                onChange={(e) => setSettings({ ...settings, widgetMode: e.target.value as typeof settings.widgetMode })}
                options={[
                  { value: 'auto', label: t('Auto (fenêtre sur ordinateur, page sur mobile)', 'Auto (popup on computer, page on mobile)') },
                  { value: 'modal', label: t('Fenêtre sur la page de vente', 'Popup on the sales page') },
                  { value: 'redirect', label: t('Page de paiement séparée', 'Separate payment page') },
                ]}
              />
              <Select
                label={t('Langue', 'Language')}
                value={settings.locale ?? ''}
                onChange={(e) => setSettings({ ...settings, locale: (e.target.value || null) as typeof settings.locale })}
                options={[
                  { value: '', label: t('Celle du navigateur du client', 'The customer browser language') },
                  { value: 'fr', label: t('Français', 'French') },
                  { value: 'en', label: t('Anglais', 'English') },
                ]}
              />
              <Input
                label={t('Pays autorisés', 'Allowed countries')}
                optional
                placeholder={t('BJ, CI, SN (vide = tous)', 'BJ, CI, SN (empty = all)')}
                value={settings.allowedCountries.join(', ')}
                onChange={(e) => setSettings({ ...settings, allowedCountries: e.target.value.toUpperCase().split(/[\s,;]+/).filter((x) => /^[A-Z]{2}$/.test(x)) })}
              />
              <Input
                label={t('Opérateurs autorisés', 'Allowed operators')}
                optional
                placeholder={t('mtn, moov, wave (vide = tous)', 'mtn, moov, wave (empty = all)')}
                value={settings.allowedOperators.join(', ')}
                onChange={(e) => setSettings({ ...settings, allowedOperators: e.target.value.toLowerCase().split(/[\s,;]+/).filter((x) => /^[a-z0-9_-]{2,20}$/.test(x)) })}
              />
              <Input
                label={t('Pays présélectionné', 'Preselected country')}
                optional
                placeholder={t('Pays de la boutique par défaut', 'Store country by default')}
                maxLength={2}
                value={settings.defaultCountry ?? ''}
                onChange={(e) => setSettings({ ...settings, defaultCountry: /^[A-Za-z]{2}$/.test(e.target.value) ? e.target.value.toUpperCase() : null })}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm" onClick={testConnection} disabled={!account[account.mode].secretKey}>
                {t('Tester la connexion', 'Test connection')}
              </Button>
              {testing && <span className="text-[13px] text-muted">{testing}</span>}
            </div>
            </div>
          </details>
        )}
        {account.provider === 'maketou' ? null : account.webhookUrl ? (
          <div>
            <p className="mb-1.5 text-[13px] font-semibold">{t('3. URL de webhook', '3. Webhook URL')}</p>
            <div className="flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-surface-2 px-3 py-2 text-[12.5px]" title={account.webhookUrl}>
                {account.webhookUrl}
              </code>
              <CopyButton text={account.webhookUrl} />
            </div>
            <p className="mt-1 text-[12.5px] text-muted">{t('À coller dans le tableau de bord de', 'Paste it in the dashboard of')} {PROVIDER_LABEL[account.provider]}.</p>
          </div>
        ) : (
          <p className="text-[12.5px] text-muted">{t('L’URL de webhook apparaîtra après le premier enregistrement.', 'The webhook URL will appear after the first save.')}</p>
        )}
      </form>
    </Card>
  )
}

export function PaymentsSettings() {
  const isOwner = useCan('payments.manage')
  const { data, error, isPending, refetch } = usePaymentAccounts(isOwner)
  const [cards, setCards] = useState<Record<string, CardState>>({})
  const [saving, setSaving] = useState(false)
  const report = useCallback((provider: string, state: CardState) => setCards((c) => ({ ...c, [provider]: state })), [])
  const dirtyCards = Object.values(cards).filter((c) => c.dirty)
  const saveAll = async () => {
    setSaving(true)
    try {
      for (const c of dirtyCards) await c.save()
    } catch {
      /* erreur déjà affichée par la carte */
    } finally {
      setSaving(false)
    }
  }
  const discardAll = () => dirtyCards.forEach((c) => c.discard())
  const forbidden = !isOwner || (error instanceof ApiError && error.status === 403)
  if (forbidden) return <EmptyState icon={<Lock className="size-5" />} title={t('Réservé au propriétaire', 'Owner only')} description={t('Seul le propriétaire de la boutique peut voir et modifier les moyens de paiement.', 'Only the store owner can view and edit payment methods.')} />
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending)
    return (
      <div className="space-y-4">
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
      </div>
    )
  const byId = (ids: string[]) => data.filter((a) => ids.includes(a.provider))
  const card = (a: PaymentAccount) => <ProviderCard key={`${a.provider}-${a.enabled}-${a.mode}-${JSON.stringify(a.sandbox)}-${JSON.stringify(a.live)}`} account={a} report={report} />
  const active = data.filter((a) => a.enabled && a.fields.every((f) => a[a.mode][f]))
  const groups = [
    { key: 'po', title: t('Recommandé', 'Recommended'), hint: t('Un seul compte pour tous les réseaux, avec bascule automatique si un prestataire tombe en panne.', 'One account for every network, with automatic switch if a provider goes down.'), items: byId(['orchestrator']) },
    { key: 'mm', title: t('Autres prestataires Mobile Money', 'Other Mobile Money providers'), hint: t('Si tu as déjà un compte chez l’un d’eux. Un seul suffit.', 'If you already have an account with one of them. One is enough.'), items: byId(['feexpay', 'fedapay', 'paydunya', 'pawapay']) },
    { key: 'ext', title: t('Plateformes de produits digitaux', 'Digital product platforms'), hint: t('Pour encaisser avec ton compte Chariow ou Maketou.', 'To collect payments with your Chariow or Maketou account.'), items: byId(['chariow', 'maketou']) },
  ].filter((g) => g.items.length)
  return (
    <div className="space-y-6">
      {/* État général : ce que voient les clients aujourd'hui. */}
      <div className={cx('rounded-xl border p-4', active.length ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/30' : 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30')}>
        <p className="text-sm font-semibold">
          {active.length
            ? active.length > 1
              ? t(`${active.length} moyens de paiement actifs`, `${active.length} payment methods on`)
              : t('1 moyen de paiement actif', '1 payment method on')
            : t('Aucun paiement en ligne actif', 'No online payment on')}
        </p>
        <p className="mt-0.5 text-[13px] text-muted">
          {active.length
            ? active.map((a) => `${PROVIDER_LABEL[a.provider]} (${a.mode === 'live' ? t('production', 'live') : t('test', 'test')})`).join(', ')
            : t('Tes clients ne peuvent pas encore payer en ligne. Active Payment Orchestrator ci-dessous : ça prend 5 minutes.', 'Your customers cannot pay online yet. Turn on Payment Orchestrator below: it takes 5 minutes.')}
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-[12px] text-muted">
          <Lock className="size-3.5" aria-hidden />
          {t('Clés chiffrées, jamais affichées en entier.', 'Keys are encrypted and never shown in full.')}
        </p>
      </div>
      {groups.map((g) => (
        <section key={g.key} aria-labelledby={`pay-g-${g.key}`} className="space-y-3">
          <div>
            <h2 id={`pay-g-${g.key}`} className="text-[15px] font-semibold">
              {g.title}
            </h2>
            <p className="text-[13px] text-muted">{g.hint}</p>
          </div>
          {g.items.map(card)}
        </section>
      ))}
      <section aria-labelledby="pay-g-manual" className="space-y-3">
        <div>
          <h2 id="pay-g-manual" className="text-[15px] font-semibold">
            {t('Paiement manuel', 'Manual payment')}
          </h2>
          <p className="text-[13px] text-muted">{t('Le client paie lui-même (Nita, Wave, virement...) selon tes instructions, pays par pays.', 'Customers pay themselves (Nita, Wave, bank transfer...) following your instructions, country by country.')}</p>
        </div>
        <ManualPaymentCard report={report} />
      </section>
      <ComingSoonProviders />
      {/* Une seule barre pour toute la page : elle enregistre tous les moyens de paiement modifiés. */}
      <SaveBar dirty={dirtyCards.length > 0} saving={saving} onSave={() => void saveAll()} onDiscard={discardAll} alwaysOnMobile={false} label={dirtyCards.length > 1 ? `${t('Enregistrer', 'Save')} (${dirtyCards.length})` : t('Enregistrer', 'Save')} />
    </div>
  )
}

/** Moyens de paiement prévus : affichés grisés, non activables, sans date annoncée. */
const COMING_SOON: { name: string; readonly text: string }[] = [
  { name: 'Stripe', get text() { return t('Cartes bancaires Visa et Mastercard, Apple Pay et Google Pay, pour vendre dans de nombreux pays.', 'Visa and Mastercard cards, Apple Pay and Google Pay, to sell in many countries.') } },
  { name: 'Dodo Payments', get text() { return t('Paiement par carte dans le monde entier, taxes et factures gérées pour toi.', 'Card payments worldwide, with taxes and invoices handled for you.') } },
  { name: 'PayPal', get text() { return t('Le compte PayPal du client ou sa carte, très utilisé en Europe et en Amérique du Nord.', 'The customer PayPal account or card, widely used in Europe and North America.') } },
  { name: 'Paystack', get text() { return t('Cartes, virements et Mobile Money au Nigeria, au Ghana, au Kenya et en Afrique du Sud.', 'Cards, bank transfers and Mobile Money in Nigeria, Ghana, Kenya and South Africa.') } },
  { name: 'Flutterwave', get text() { return t('Cartes et Mobile Money dans de nombreux pays d’Afrique.', 'Cards and Mobile Money in many African countries.') } },
]

function ComingSoonProviders() {
  return (
    <section aria-labelledby="coming-soon-title" className="space-y-2">
      <h2 id="coming-soon-title" className="text-[15px] font-semibold">
        {t('Bientôt disponible', 'Coming soon')}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {COMING_SOON.map((p) => (
          <li key={p.name} aria-disabled="true" title={p.text} className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-dashed border-line bg-surface-2/60 py-1.5 pr-3 pl-1.5 text-[13px] text-muted select-none">
            <span className="grid size-6 place-items-center rounded-full bg-surface text-[11px] font-bold" aria-hidden>
              {p.name.charAt(0)}
            </span>
            {p.name}
          </li>
        ))}
      </ul>
      <p className="text-[12.5px] text-muted">{t('Cartes bancaires, PayPal et d’autres moyens arrivent sur Zuri. Ils ne peuvent pas encore être activés.', 'Bank cards, PayPal and more are coming to Zuri. They cannot be turned on yet.')}</p>
    </section>
  )
}
