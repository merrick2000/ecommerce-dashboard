import { Check, ChevronDown, ChevronRight, Copy, CreditCard, HandCoins, Lock, Smartphone, Store } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useToast } from '@/components/Toast'
import { Badge, Button, cx, EmptyState, ErrorState, Input, Segmented, Select, Skeleton, Switch } from '@/components/ui'
import { PayLogo } from '@/components/PayLogo'
import { useCan, useStoreId } from '@/hooks/auth'
import { usePaymentAccounts, useSavePaymentAccount } from '@/hooks/resources'
import { api, ApiError, errorMessage } from '@/lib/api'
import { FIELD_LABEL, PROVIDER_LABEL } from '@/lib/labels'
import { SaveBar } from '@/components/SaveBar'
import { ManualPaymentCard, useManualPayment } from './ManualPaymentSettings'
import { ZuriCardSettings } from './ZuriCardSettings'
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
  stripe: () => t('Ton propre compte Stripe : l’argent des ventes arrive directement sur ton compte, Zuri n’y touche jamais.', 'Your own Stripe account: sales money goes straight to your account, Zuri never touches it.'),
  paypal: () => t('Ton propre compte PayPal Business : l’argent arrive directement chez toi. PayPal n’accepte pas le franc CFA : le client paie en euros, au taux fixe (655,957 F pour 1 €).', 'Your own PayPal Business account: the money goes straight to you. PayPal does not accept CFA francs: customers pay in euros, at the fixed rate (655.957 F for €1).'),
  whop: () => t('Ton propre compte Whop : le client paie par carte et l’argent arrive sur ton solde Whop, Zuri n’y touche jamais. Une commande en franc CFA est payée en euros, au taux fixe (655,957 F pour 1 €).', 'Your own Whop account: customers pay by card and the money goes to your Whop balance, Zuri never touches it. A CFA franc order is paid in euros, at the fixed rate (655.957 F for €1).'),
}

/** Whop: where to find the API key and the company id. */
function WhopGuide() {
  const steps = [
    t('Ouvre ton compte sur whop.com (ou crée-le, c’est gratuit). Pour essayer sans vrai paiement, utilise sandbox.whop.com.', 'Open your account on whop.com (or create one, it is free). To try without real payments, use sandbox.whop.com.'),
    t('Copie l’identifiant de ton entreprise : il commence par biz_ et se trouve dans l’adresse de ton tableau de bord (whop.com/dashboard/biz_…).', 'Copy your company ID: it starts with biz_ and is in the address of your dashboard (whop.com/dashboard/biz_…).'),
    t('Va dans Développeur, puis crée une clé API avec les droits paiements, checkout et webhooks. Copie-la.', 'Go to Developer, then create an API key with payments, checkout and webhooks permissions. Copy it.'),
    t('Colle les deux ci-dessous (clés de test pour sandbox.whop.com, de production pour whop.com) et enregistre. Zuri installe tout seul les notifications dans ton compte Whop.', 'Paste both below (test keys for sandbox.whop.com, live keys for whop.com) and save. Zuri sets up the notifications in your Whop account by itself.'),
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
      <p className="mt-2 text-[12.5px] text-muted">{t('Les remboursements et contestations se font dans Whop : Zuri les reporte tout seul sur la commande.', 'Refunds and disputes are handled in Whop: Zuri reports them on the order by itself.')}</p>
    </details>
  )
}

/** PayPal: where to find the client ID and secret. */
function PaypalGuide() {
  const steps = [
    t('Il te faut un compte PayPal Business. Connecte-toi sur developer.paypal.com avec ce compte.', 'You need a PayPal Business account. Log in to developer.paypal.com with it.'),
    t('Ouvre « Apps & Credentials » et crée une app (type Merchant). L’onglet Sandbox sert à essayer, l’onglet Live à vendre.', 'Open “Apps & Credentials” and create an app (Merchant type). The Sandbox tab is for trying, the Live tab for selling.'),
    t('Copie le « Client ID » et le « Secret » de l’app, et colle-les ci-dessous dans les clés du même mode (test pour Sandbox, production pour Live).', 'Copy the app “Client ID” and “Secret”, and paste them below in the keys of the same mode (test for Sandbox, live for Live).'),
    t('Enregistre : Zuri vérifie les identifiants et installe tout seul les notifications dans ton app PayPal.', 'Save: Zuri checks the credentials and sets up the notifications in your PayPal app by itself.'),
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
      <p className="mt-2 text-[12.5px] text-muted">{t('Les remboursements et litiges se font dans PayPal : Zuri les reporte tout seul sur la commande.', 'Refunds and disputes are handled in PayPal: Zuri reports them on the order by itself.')}</p>
    </details>
  )
}

/** Stripe: where to find the key, and what Zuri does with it. */
function StripeGuide() {
  const steps = [
    t('Ouvre ton compte sur stripe.com (ou crée-le, c’est gratuit).', 'Open your account on stripe.com (or create one, it is free).'),
    t('Va dans Développeurs, puis Clés API, et copie la « Clé secrète ». Elle commence par sk_test_ pour essayer, sk_live_ pour vendre.', 'Go to Developers, then API keys, and copy the “Secret key”. It starts with sk_test_ to try, sk_live_ to sell.'),
    t('Colle-la ci-dessous et enregistre. Zuri vérifie la clé et installe tout seul les notifications dans ton compte Stripe : rien d’autre à copier.', 'Paste it below and save. Zuri checks the key and sets up the notifications in your Stripe account by itself: nothing else to copy.'),
    t('Avant de vendre pour de vrai, termine l’activation de ton compte Stripe (identité, compte bancaire), puis colle ta clé sk_live_.', 'Before selling for real, finish activating your Stripe account (identity, bank account), then paste your sk_live_ key.'),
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
      <p className="mt-2 text-[12.5px] text-muted">{t('Les remboursements et contestations se font dans Stripe : Zuri les reporte tout seul sur la commande.', 'Refunds and disputes are handled in Stripe: Zuri reports them on the order by itself.')}</p>
    </details>
  )
}

/** Account connected with the keys of the shown mode (Stripe, PayPal), and its notifications. */
function ConnectionStatus({ account, mode }: { account: PaymentAccount; mode: 'sandbox' | 'live' }) {
  const c = account.connection?.[mode]
  const name = PROVIDER_LABEL[account.provider]
  if (!c) return <p className="text-[12.5px] text-muted">{t('Installées automatiquement quand tu enregistres tes clés.', 'Set up automatically when you save your keys.')}</p>
  const where = [c.country, c.currency].filter(Boolean).join(', ')
  return (
    <div className="space-y-1.5 text-[13px]">
      <p className="flex items-center gap-2">
        <StatusDot tone="green" />
        <span className="min-w-0 break-words">
          {c.accountId || c.name ? (
            <>
              {t('Connecté à', 'Connected to')} <span className="font-semibold">{c.name ?? c.accountId}</span>
              {where && <span className="text-muted"> ({where})</span>}
            </>
          ) : (
            t(`Identifiants vérifiés par ${name}`, `Credentials checked by ${name}`)
          )}
        </span>
      </p>
      <p className="flex items-center gap-2">
        <StatusDot tone={c.webhook ? 'green' : 'amber'} />
        <span>{c.webhook ? t(`Notifications installées dans ton compte ${name}`, `Notifications set up in your ${name} account`) : t('Notifications non installées : les paiements sont quand même confirmés, en quelques minutes.', 'Notifications not set up: payments are still confirmed, within a few minutes.')}</span>
      </p>
      {c.chargesEnabled === false && <p className="text-[12.5px] text-orange-700 dark:text-orange-300">{t('Ton compte Stripe n’accepte pas encore les paiements : termine son activation sur stripe.com.', 'Your Stripe account does not accept payments yet: finish activating it on stripe.com.')}</p>}
    </div>
  )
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
  const isStripe = account.provider === 'stripe'
  const isPaypal = account.provider === 'paypal'
  const isWhop = account.provider === 'whop'
  const connects = isStripe || isPaypal || isWhop
  const locked = account.locked === 'plan'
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
  const [open, setOpen] = useState(false)
  const state = providerState(account)
  const hosted = account.provider === 'chariow' || account.provider === 'maketou'
  let step = 0
  const next = () => ++step

  return (
    <div id={`pay-${account.provider}`} className="scroll-mt-24">
      <div className="flex items-center gap-3 px-3.5 py-3 sm:px-5 sm:py-3.5">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="-my-1 flex min-w-0 flex-1 items-center gap-3 rounded-lg py-1 text-left focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:outline-none">
          <PayLogo id={account.provider} name={PROVIDER_LABEL[account.provider]} />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-[14.5px] font-semibold break-words">{PROVIDER_LABEL[account.provider]}</span>
              {account.provider === 'orchestrator' && <Badge tone="amber">{t('Recommandé', 'Recommended')}</Badge>}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted">
              <StatusDot tone={state.tone} />
              <span className="truncate">{state.label}</span>
              <span className="hidden truncate sm:inline">· {TAGLINE[account.provider]?.() ?? ''}</span>
            </span>
          </span>
          <ChevronDown className={cx('size-4 shrink-0 text-muted transition-transform duration-200', open && 'rotate-180')} aria-hidden />
        </button>
        <Switch checked={enabled} onChange={setEnabled} disabled={locked && !enabled} ariaLabel={`${t('Activer', 'Turn on')} ${PROVIDER_LABEL[account.provider]}`} />
      </div>
      <div className={cx('grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="min-h-0 overflow-hidden" inert={!open}>
          <form onSubmit={submit} className="space-y-5 border-t border-line bg-surface-2/40 px-3.5 py-4 sm:px-5 sm:py-5">
            {PROVIDER_INFO[account.provider] && <p className="text-[13px] text-muted">{PROVIDER_INFO[account.provider]!()}</p>}
            {hosted && <HostedGuide provider={account.provider as 'chariow' | 'maketou'} webhookUrl={account.webhookUrl ?? null} />}
            {connects && locked && <PlanLock />}
            {isStripe && <StripeGuide />}
            {isPaypal && <PaypalGuide />}
            {isWhop && <WhopGuide />}
            <Step n={next()} title={t('Mode', 'Mode')}>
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
            </Step>
            <Step
              n={next()}
              title={credMode === 'live' ? t('Clés de production', 'Live keys') : t('Clés de test', 'Test keys')}
              aside={
                <button type="button" onClick={() => setCredMode(other)} className="text-[12.5px] font-medium text-accent hover:underline">
                  {other === 'live' ? t('Voir les clés de production', 'See live keys') : t('Voir les clés de test', 'See test keys')}
                </button>
              }
            >
              {(isPo || isStripe) && <p className="mb-2 text-[12.5px] text-muted">{t('Une clé sk_test_ est rangée en test, une clé sk_live_ en production, quel que soit l’onglet.', 'An sk_test_ key goes to test and an sk_live_ key to live, whatever the tab.')}</p>}
              <div className="grid gap-3 sm:grid-cols-2">
                {/* autoComplete new-password: the browser does not fill keys with a saved password. */}
                {account.fields.map((f) => {
                  const key = `${credMode}.${f}`
                  const masked = current[f]
                  return (
                    <div key={key}>
                      <Input
                        label={
                          <span className="inline-flex flex-wrap items-center gap-2">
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
            </Step>
            {connects && (
              <Step n={next()} title={t('Compte et notifications', 'Account and notifications')}>
                <ConnectionStatus account={account} mode={credMode} />
              </Step>
            )}
            {account.provider !== 'maketou' && !connects && (
              <Step n={next()} title={t('Adresse de notification (webhook)', 'Notification URL (webhook)')}>
                {account.webhookUrl ? (
                  <>
                    <div className="flex items-center gap-2">
                      <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-surface px-3 py-2 text-[12.5px]" title={account.webhookUrl}>
                        {account.webhookUrl}
                      </code>
                      <CopyButton text={account.webhookUrl} />
                    </div>
                    <p className="mt-1 text-[12.5px] text-muted">{t('À coller dans le tableau de bord de', 'Paste it in the dashboard of')} {PROVIDER_LABEL[account.provider]}.</p>
                  </>
                ) : (
                  <p className="text-[12.5px] text-muted">{t('Elle apparaît après le premier enregistrement.', 'It appears after the first save.')}</p>
                )}
              </Step>
            )}
            {isPo && (
              <details className="group rounded-lg border border-line bg-surface p-3 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-2 text-[13px] font-semibold">
                  {t('Réglages avancés (facultatif)', 'Advanced settings (optional)')}
                  <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" aria-hidden />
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
            {configured || !enabled ? null : <p className="text-[12.5px] text-orange-700 dark:text-orange-300">{t('Complète les clés du mode choisi pour que tes clients puissent payer.', 'Fill in the keys of the chosen mode so customers can pay.')}</p>}
          </form>
        </div>
      </div>
    </div>
  )
}

type Tone = 'green' | 'amber' | 'orange' | 'neutral'
const DOT: Record<Tone, string> = { green: 'bg-emerald-500', amber: 'bg-amber-500', orange: 'bg-orange-500', neutral: 'bg-line-strong' }
function StatusDot({ tone }: { tone: Tone }) {
  return <span className={cx('size-2 shrink-0 rounded-full', DOT[tone])} aria-hidden />
}

/** Saved state of a provider, at a glance. */
function providerState(a: PaymentAccount): { tone: Tone; label: string } {
  const filled = (m: 'sandbox' | 'live') => a.fields.every((f) => a[m][f])
  if (a.locked === 'plan') return { tone: a.enabled ? 'orange' : 'neutral', label: t('Formule Pro requise', 'Pro plan required') }
  if (a.enabled) {
    if (!filled(a.mode)) return { tone: 'orange', label: t('Clés manquantes', 'Keys missing') }
    return a.mode === 'live' ? { tone: 'green', label: t('Actif', 'On') } : { tone: 'amber', label: t('Actif en test', 'On in test mode') }
  }
  return filled('live') || filled('sandbox') ? { tone: 'neutral', label: t('Prêt, désactivé', 'Ready, off') } : { tone: 'neutral', label: t('Non configuré', 'Not set up') }
}
const isLive = (a: PaymentAccount) => a.enabled && a.fields.every((f) => a[a.mode][f])

/** Numbered step inside an opened provider. */
function Step({ n, title, aside, children }: { n: number; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-[13px] font-semibold">
          <span className="grid size-5 place-items-center rounded-full bg-accent/15 text-[11px] font-bold text-accent" aria-hidden>
            {n}
          </span>
          {title}
        </p>
        {aside}
      </div>
      {children}
    </div>
  )
}

/** One-line description next to the state. */
const TAGLINE: Partial<Record<PaymentAccount['provider'], () => string>> = {
  orchestrator: () => t('tous les réseaux, un seul compte', 'every network, one account'),
  feexpay: () => t('Afrique de l’Ouest', 'West Africa'),
  fedapay: () => t('Afrique de l’Ouest et centrale', 'West and Central Africa'),
  paydunya: () => t('Afrique de l’Ouest', 'West Africa'),
  pawapay: () => t('nombreux pays d’Afrique', 'many African countries'),
  chariow: () => t('le client paie sur Chariow', 'customers pay on Chariow'),
  maketou: () => t('le client paie sur Maketou', 'customers pay on Maketou'),
  stripe: () => t('Visa, Mastercard, Apple Pay, Google Pay', 'Visa, Mastercard, Apple Pay, Google Pay'),
  paypal: () => t('compte PayPal ou carte, payé en euros', 'PayPal account or card, paid in euros'),
  whop: () => t('Visa, Mastercard, Apple Pay, Google Pay', 'Visa, Mastercard, Apple Pay, Google Pay'),
}

/** The store's plan does not include the bank card. */
function PlanLock() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300/70 bg-amber-50 px-3 py-2.5 text-[13px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
      <span className="flex items-center gap-2">
        <Lock className="size-4 shrink-0" aria-hidden />
        {t('La carte bancaire et PayPal sont inclus dans les formules Pro et Business.', 'Bank card and PayPal are included in the Pro and Business plans.')}
      </span>
      <Link to="/billing" className="font-semibold underline-offset-2 hover:underline">
        {t('Voir les formules', 'See plans')}
      </Link>
    </div>
  )
}

/** Section of the page: icon, title, one sentence, content. */
function PaySection({ id, icon, title, hint, aside, children }: { id: string; icon: ReactNode; title: string; hint: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-24 space-y-3">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent" aria-hidden>
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-t`} className="text-[16px] leading-tight font-semibold">
            {title}
          </h2>
          <p className="mt-0.5 text-[13px] text-muted">{hint}</p>
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** A bordered list of rows (providers, manual methods). */
export function RowList({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">{children}</div>
}

/** Overview tile: what customers can use today, per kind of payment. */
function KindTile({ href, icon, title, tone, status }: { href: string; icon: ReactNode; title: string; tone: Tone; status: string }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault()
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }}
      className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5 transition-colors hover:border-line-strong hover:bg-surface-2/50 sm:flex-col sm:items-start sm:gap-3 sm:p-4"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-fg" aria-hidden>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold">{title}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted">
          <StatusDot tone={tone} />
          <span className="truncate">{status}</span>
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted sm:hidden" aria-hidden />
    </a>
  )
}

export function PaymentsSettings() {
  const isOwner = useCan('payments.manage')
  const storeId = useStoreId()
  const { data, error, isPending, refetch } = usePaymentAccounts(isOwner)
  const manual = useManualPayment()
  const [cards, setCards] = useState<Record<string, CardState>>({})
  const [saving, setSaving] = useState(false)
  const report = useCallback((provider: string, state: CardState) => setCards((c) => ({ ...c, [provider]: state })), [])
  const dirtyCards = Object.values(cards).filter((c) => c.dirty)
  const saveAll = async () => {
    setSaving(true)
    try {
      for (const c of dirtyCards) await c.save()
    } catch {
      /* error already shown by the card */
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
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )
  const byId = (ids: string[]) => data.filter((a) => ids.includes(a.provider))
  const row = (a: PaymentAccount) => <ProviderCard key={`${a.provider}-${a.enabled}-${a.mode}-${JSON.stringify(a.sandbox)}-${JSON.stringify(a.live)}`} account={a} report={report} />
  const mobile = byId(['orchestrator', 'feexpay', 'fedapay', 'paydunya', 'pawapay'])
  const platforms = byId(['chariow', 'maketou'])
  const cardProviders = byId(['stripe', 'whop', 'paypal'])
  const mmOn = mobile.filter(isLive)
  const cardOn = cardProviders.filter((a) => isLive(a) && a.locked !== 'plan')
  const manualCount = manual.data?.methods.length ?? 0
  return (
    <div className="space-y-8">
      <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-3">
        <KindTile
          href="#pay-kind-mobile"
          icon={<Smartphone className="size-[18px]" />}
          title={t('Mobile Money', 'Mobile Money')}
          tone={mmOn.length ? (mmOn.some((a) => a.mode === 'live') ? 'green' : 'amber') : 'neutral'}
          status={mmOn.length ? mmOn.map((a) => PROVIDER_LABEL[a.provider]).join(', ') : t('Pas encore activé', 'Not turned on yet')}
        />
        <KindTile
          href="#pay-kind-card"
          icon={<CreditCard className="size-[18px]" />}
          title={t('Carte et PayPal', 'Card and PayPal')}
          tone={cardOn.length ? (cardOn.some((a) => a.mode === 'live') ? 'green' : 'amber') : 'neutral'}
          status={cardOn.length ? cardOn.map((a) => `${PROVIDER_LABEL[a.provider]}${a.mode === 'sandbox' ? ' (test)' : ''}`).join(', ') : cardProviders.some((a) => a.locked === 'plan') ? t('Formule Pro', 'Pro plan') : t('Pas encore activé', 'Not turned on yet')}
        />
        <KindTile
          href="#pay-kind-manual"
          icon={<HandCoins className="size-[18px]" />}
          title={t('Paiement manuel', 'Manual payment')}
          tone={manualCount ? 'green' : 'neutral'}
          status={manualCount ? t(`${manualCount} moyen${manualCount > 1 ? 's' : ''} prêt${manualCount > 1 ? 's' : ''}`, `${manualCount} method${manualCount > 1 ? 's' : ''} ready`) : t('Aucun moyen', 'No method')}
        />
      </div>

      <PaySection
        id="pay-kind-mobile"
        icon={<Smartphone className="size-[18px]" />}
        title={t('Mobile Money', 'Mobile Money')}
        hint={t('Le client paie depuis son téléphone (MTN, Moov, Orange, Wave...) et la commande est confirmée toute seule. Un seul prestataire suffit.', 'Customers pay from their phone (MTN, Moov, Orange, Wave...) and the order confirms itself. One provider is enough.')}
      >
        <RowList>{mobile.map(row)}</RowList>
      </PaySection>

      <PaySection
        id="pay-kind-card"
        icon={<CreditCard className="size-[18px]" />}
        title={t('Carte bancaire et PayPal', 'Bank card and PayPal')}
        hint={t('Pour vendre partout dans le monde, diaspora comprise. Le client paie sur la page sécurisée de Stripe, Whop ou PayPal et l’argent arrive directement sur ton compte. Un seul suffit.', 'To sell worldwide, diaspora included. Customers pay on Stripe’s, Whop’s or PayPal’s secure page and the money goes straight to your account. One is enough.')}
      >
        {cardProviders.length > 0 && <RowList>{cardProviders.map(row)}</RowList>}
        <ZuriCardSettings storeId={storeId} />
        <ComingSoonProviders />
      </PaySection>

      <PaySection
        id="pay-kind-manual"
        icon={<HandCoins className="size-[18px]" />}
        title={t('Paiement manuel', 'Manual payment')}
        hint={t('Pour Nita, Wave, un virement ou ton lien PayPal. Après sa commande, le client voit tes instructions pour son pays et t’envoie la preuve. Tu marques ensuite la commande payée.', 'For Nita, Wave, a bank transfer or your PayPal link. After ordering, customers see your instructions for their country and send you the proof. You then mark the order paid.')}
      >
        <ManualPaymentCard report={report} />
      </PaySection>

      {platforms.length > 0 && (
        <PaySection
          id="pay-kind-platforms"
          icon={<Store className="size-[18px]" />}
          title={t('Plateformes de produits digitaux', 'Digital product platforms')}
          hint={t('Si tu vends déjà sur Chariow ou Maketou : le client paie chez eux, Zuri reçoit la vente et livre l’accès.', 'If you already sell on Chariow or Maketou: customers pay there, Zuri receives the sale and delivers access.')}
        >
          <RowList>{platforms.map(row)}</RowList>
        </PaySection>
      )}

      <p className="flex items-center justify-center gap-1.5 text-[12px] text-muted">
        <Lock className="size-3.5" aria-hidden />
        {t('Clés chiffrées, jamais affichées en entier.', 'Keys are encrypted and never shown in full.')}
      </p>
      {/* One bar for the whole page: it saves every edited payment method. */}
      <SaveBar dirty={dirtyCards.length > 0} saving={saving} onSave={() => void saveAll()} onDiscard={discardAll} alwaysOnMobile={false} label={dirtyCards.length > 1 ? `${t('Enregistrer', 'Save')} (${dirtyCards.length})` : t('Enregistrer', 'Save')} />
    </div>
  )
}

/** Planned providers: shown with their logo, not activable, no date announced. */
const COMING_SOON: { id: string; name: string; readonly text: string }[] = [
  { id: 'dodo', name: 'Dodo Payments', get text() { return t('Cartes dans le monde entier', 'Cards worldwide') } },
  { id: 'paystack', name: 'Paystack', get text() { return t('Nigeria, Ghana, Kenya, Afrique du Sud', 'Nigeria, Ghana, Kenya, South Africa') } },
  { id: 'flutterwave', name: 'Flutterwave', get text() { return t('Cartes et Mobile Money en Afrique', 'Cards and Mobile Money in Africa') } },
]

function ComingSoonProviders() {
  return (
    <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {COMING_SOON.map((p) => (
        <li key={p.id} aria-disabled="true" className="flex items-center gap-3 rounded-xl border border-dashed border-line-strong bg-surface/70 p-3 select-none">
          <PayLogo id={p.id} name={p.name} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className="truncate text-[14px] font-semibold">{p.name}</span>
              <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted">{t('Bientôt', 'Soon')}</span>
            </span>
            <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">{p.text}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
