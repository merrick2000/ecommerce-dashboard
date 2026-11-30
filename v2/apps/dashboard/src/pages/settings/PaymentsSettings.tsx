import { Check, Copy, Lock } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, EmptyState, ErrorState, Input, Segmented, Select, Skeleton, Switch } from '@/components/ui'
import { useCan, useStoreId } from '@/hooks/auth'
import { usePaymentAccounts, useSavePaymentAccount } from '@/hooks/resources'
import { api, ApiError, errorMessage } from '@/lib/api'
import { FIELD_LABEL, PROVIDER_LABEL } from '@/lib/labels'
import { SaveBar } from '@/components/SaveBar'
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
  const configured = account.fields.every((f) => account[account.mode][f])

  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          {PROVIDER_LABEL[account.provider]}
          {account.enabled ? <Badge tone="green">{t('Activé', 'On')}</Badge> : <Badge>{t('Désactivé', 'Off')}</Badge>}
          {account.enabled && !configured && <Badge tone="orange">{t('Identifiants incomplets', 'Credentials incomplete')}</Badge>}
        </span>
      }
      actions={<Switch checked={enabled} onChange={setEnabled} ariaLabel={`${t('Activer', 'Turn on')} ${PROVIDER_LABEL[account.provider]}`} />}
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[13px] font-medium">{t('Mode actif', 'Active mode')}</span>
          <Segmented
            label={t('Mode actif', 'Active mode')}
            value={mode}
            onChange={(m) => {
              setMode(m)
              setCredMode(m)
            }}
            options={[
              { value: 'sandbox', label: t('Test (sandbox)', 'Test (sandbox)') },
              { value: 'live', label: t('Production', 'Live') },
            ]}
          />
        </div>
        <div className="rounded-lg border border-line p-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-muted">{t('Identifiants', 'Credentials')}</span>
            <Segmented
              label={t('Identifiants à modifier', 'Credentials to edit')}
              value={credMode}
              onChange={setCredMode}
              options={[
                { value: 'sandbox', label: t('Test', 'Test') },
                { value: 'live', label: t('Production', 'Live') },
              ]}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {isPo && <p className="mb-2 text-[12px] text-muted">{t('Pas besoin de choisir l’onglet : une clé sk_test_ est rangée en test, une clé sk_live_ en production.', 'No need to pick the tab: an sk_test_ key goes to test, an sk_live_ key goes to live.')}</p>}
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
          <div className="space-y-3 rounded-lg border border-line p-3">
            <p className="text-[13px] font-medium text-muted">{t('Paiement sur ta boutique', 'Payment on your store')}</p>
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
        )}
        {account.webhookUrl ? (
          <div>
            <p className="mb-1.5 text-[13px] font-medium">{t('URL de webhook', 'Webhook URL')}</p>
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
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{t('Les identifiants sont chiffrés. Les valeurs actuelles ne sont jamais affichées en entier.', 'Credentials are encrypted. Current values are never shown in full.')}</p>
        <Button variant="primary" onClick={() => void saveAll()} loading={saving} disabled={!dirtyCards.length}>
          {t('Enregistrer', 'Save')}
        </Button>
      </div>
      <p className="rounded-lg bg-accent-soft p-3 text-[13px]">
        <strong>{t('Recommandé : Payment Orchestrator.', 'Recommended: Payment Orchestrator.')}</strong> {t('Un seul compte pour MTN, Moov, Orange, Wave… avec bascule automatique vers un autre prestataire en cas de panne. Crée tes clés sur payment.zurisell.store (Développeurs, Clés API), colle la clé secrète et le secret de webhook ci-dessous, puis ajoute l’URL de webhook affichée dans Développeurs, Webhooks. Commence en mode test.', 'One account for MTN, Moov, Orange, Wave… with automatic switch to another provider if one goes down. Create your keys on payment.zurisell.store (Developers, API keys), paste the secret key and the webhook secret below, then add the webhook URL shown in Developers, Webhooks. Start in test mode.')}
      </p>
      {data.map((a) => (
        <ProviderCard key={`${a.provider}-${a.enabled}-${a.mode}-${JSON.stringify(a.sandbox)}-${JSON.stringify(a.live)}`} account={a} report={report} />
      ))}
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
    <section aria-labelledby="coming-soon-title" className="pt-2">
      <h2 id="coming-soon-title" className="mb-1 text-[15px] font-semibold">
        {t('Bientôt disponible', 'Coming soon')}
      </h2>
      <p className="mb-3 text-[13px] text-muted">{t('D’autres moyens de paiement arrivent sur Zuri. Ils ne peuvent pas encore être activés.', 'More payment methods are coming to Zuri. They cannot be turned on yet.')}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {COMING_SOON.map((p) => (
          <li key={p.name} aria-disabled="true" className="flex cursor-not-allowed items-start gap-3 rounded-xl border border-dashed border-line bg-surface-2/50 p-4 opacity-70 select-none">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface text-[15px] font-bold text-muted" aria-hidden>
              {p.name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{p.name}</span>
                <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-muted ring-1 ring-line">{t('Bientôt disponible', 'Coming soon')}</span>
              </div>
              <p className="mt-0.5 text-[12.5px] text-muted">{p.text}</p>
            </div>
            <span className="mt-1 inline-flex h-5 w-9 shrink-0 rounded-full bg-line" role="switch" aria-checked="false" aria-disabled="true" aria-label={`${p.name}${t(' : bientôt disponible', ': coming soon')}`} />
          </li>
        ))}
      </ul>
    </section>
  )
}
