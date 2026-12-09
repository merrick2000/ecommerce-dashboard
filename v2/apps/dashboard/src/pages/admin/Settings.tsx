import { Link } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { BillingPromo, CardContact, LaunchCalendar } from '@zuri/shared'
import { useState, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { CopyButton } from '../settings/PaymentsSettings'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, ErrorState, Input, Segmented, Select, Skeleton, Switch, Textarea } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { LAST_STORE_KEY, writeLocal } from '@/lib/storage'
import { fdate, fmt } from './shared'

interface PlatformSettings {
  paymentsOnline: boolean
  billingEnabled: boolean
  urlImport: boolean
  cartEnabled: boolean
  siteEnabled: boolean
  cartEnv: boolean
  contact: { email: string; whatsapp: string | null; socials: string[]; clarity?: { site: string | null; app: string | null }; livechat?: LiveChatConf | null }
  ai: { configured: boolean }
  billingPromo: BillingPromo
  launch: LaunchCalendar
  cardContact: CardContact
  firecrawl: { configured: boolean; source: 'admin' | 'env' | null; hint: string | null }
  po: { configured: boolean; source: 'admin' | 'env' | null; hint: string | null; livemode: boolean | null; webhookSecretSet: boolean; webhookUrl: string }
  whop: { configured: true; mode: 'sandbox' | 'live'; companyId: string; name: string | null; hint: string; connectedAt: string } | { configured: false }
  myStores: { id: string; name: string; accounts: { provider: string; enabled: boolean; mode: string }[] }[]
}

export default function AdminSettings() {
  const qc = useQueryClient()
  const toast = useToast()
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['admin', 'settings'], queryFn: () => api.get<PlatformSettings>('/admin/settings') })
  const save = useMutation({ mutationFn: (body: unknown) => api.put('/admin/settings', body) })
  const put = (body: unknown, msg: string) => save.mutate(body, { onSuccess: () => (toast.success(msg), void qc.invalidateQueries({ queryKey: ['admin', 'settings'] })), onError: (e) => toast.error(e) })
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-96 rounded-xl" />
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('Réglages de la plateforme', 'Platform settings')}</h1>
      <Card collapsible title={t('Contact Zuri', 'Zuri contact')} description={t('Affichés sur la page contact du site, en bouton WhatsApp sur les pages marketing, et dans les emails d’accompagnement des vendeurs (les réponses arrivent sur cet email).', 'Shown on the site contact page, as a WhatsApp button on marketing pages, and in seller onboarding emails (replies go to this email).')}>
        <ContactSettings contact={data.contact} onSave={(body) => put(body, t('Coordonnées de contact enregistrées', 'Contact details saved'))} saving={save.isPending} />
      </Card>
      <Card
        collapsible
        title={t('Chat en direct (Tawk.to)', 'Live chat (Tawk.to)')}
        summary={data.contact.livechat ? [data.contact.livechat.site && t('site', 'site'), data.contact.livechat.app && t('tableau de bord', 'dashboard')].filter(Boolean).join(t(' et ', ' and ')) || t('Désactivé', 'Off') : t('Non configuré', 'Not set up')}
        description={t('Une bulle de discussion pour répondre aux visiteurs et aux vendeurs. Crée un compte gratuit sur tawk.to, puis va dans Administration, Canaux, Widget de chat : copie le « Code du widget » et colle-le ici en entier, Zuri garde seulement l’identifiant. Tu réponds depuis tawk.to ou l’application Tawk.to sur ton téléphone. Les vendeurs arrivent identifiés (nom, email, boutique).', 'A chat bubble to answer visitors and sellers. Create a free account on tawk.to, then go to Administration, Channels, Chat widget: copy the “Widget code” and paste it here in full, Zuri keeps only the ID. Reply from tawk.to or the Tawk.to phone app. Sellers arrive identified (name, email, store).')}
      >
        <LiveChatSettings conf={data.contact.livechat ?? null} onSave={(livechat) => put({ livechat }, t('Chat en direct enregistré', 'Live chat saved'))} saving={save.isPending} />
      </Card>
      <Card
        collapsible
        title="Microsoft Clarity"
        summary={data.contact.clarity?.site || data.contact.clarity?.app ? t('Actif', 'On') : t('Non configuré', 'Not set up')}
        description={t('Enregistrements des visites et cartes de chaleur, pour voir où les visiteurs décrochent. Crée un projet par site sur clarity.microsoft.com, puis colle son identifiant (Paramètres, Vue d’ensemble). Les champs saisis dans le tableau de bord sont toujours masqués, et rien n’est enregistré pour les comptes super admin.', 'Session recordings and heatmaps, to see where visitors drop off. Create one project per site on clarity.microsoft.com, then paste its ID (Settings, Overview). Fields typed in the dashboard are always masked, and nothing is recorded for super admin accounts.')}
      >
        <ClaritySettings clarity={data.contact.clarity} onSave={(body) => put(body, t('Clarity enregistré', 'Clarity saved'))} saving={save.isPending} />
      </Card>
      <Card
        collapsible
        title={t('Encaissement des abonnements', 'Subscription payments')}
        summary={!data.po.configured ? t('Non configuré', 'Not set up') : !data.po.webhookSecretSet ? t('Secret de webhook manquant', 'Webhook secret missing') : !data.po.livemode ? t('Mode test', 'Test mode') : data.billingEnabled ? t('En production, ouvert à tous', 'Live, open to all') : t('En production, réservé', 'Live, restricted')}
        description={t('Les vendeurs paient leur formule par Mobile Money sur ton compte payment.zurisell.store. Il encaisse aussi les ventes de tes propres boutiques, jamais celles des autres vendeurs.', 'Sellers pay their plan by Mobile Money to your payment.zurisell.store account. It also collects sales from your own stores, never other sellers’ sales.')}
      >
        <PoPlatform po={data.po} billingEnabled={data.billingEnabled} onSave={(body, msg) => put(body, msg)} />
      </Card>
      <Card
        collapsible
        title={t('Abonnements par carte (Whop)', 'Card subscriptions (Whop)')}
        summary={data.whop.configured ? (data.whop.mode === 'live' ? t('En production', 'Live') : t('Mode test', 'Test mode')) : t('Non configuré', 'Not set up')}
        description={t('Les vendeurs paient leur formule par carte, en dollars ou en euros, sur ton compte Whop. Au mois, le prélèvement est automatique jusqu’à ce que le vendeur l’arrête. Le paiement des formules doit aussi être ouvert (bloc précédent).', 'Sellers pay their plan by card, in dollars or euros, to your Whop account. Monthly plans are charged automatically until the seller stops them. Plan payments must also be open (previous block).')}
      >
        <WhopPlatform whop={data.whop} />
      </Card>
      <Card
        collapsible
        title={t('Calendrier de lancement', 'Launch calendar')}
        summary={new Date(data.launch.unlimitedUntil).getTime() > Date.now() ? t(`Gratuit jusqu’au ${fdate(data.launch.unlimitedUntil)}`, `Free until ${fdate(data.launch.unlimitedUntil)}`) : t(`Payant depuis le ${fdate(data.launch.unlimitedUntil)}`, `Paid since ${fdate(data.launch.unlimitedUntil)}`)}
        description={t('La date de passage au payant s’applique partout : comptes des vendeurs, site (accueil, tarifs, bandeau, compte à rebours) et emails.', 'The switch-to-paid date applies everywhere: seller accounts, the site (home, pricing, banner, countdown) and emails.')}
      >
        <LaunchForm key={`${data.launch.unlimitedUntil}${data.launch.earlyBirdUntil}${data.launch.freePlanUntil}`} launch={data.launch} onSave={(launch, msg) => put({ launch }, msg)} />
      </Card>
      <Card
        collapsible
        title={t('Paiement par carte : contact', 'Card payment: contact')}
        summary={data.cardContact.channel === 'whatsapp' ? `WhatsApp ${data.cardContact.whatsapp ?? data.contact.whatsapp ?? ''}` : data.cardContact.email}
        description={t('La page Abonnement annonce « paiement par carte bientôt disponible ». Le vendeur qui veut payer par carte dès maintenant contacte le support par ce moyen.', 'The Subscription page says card payment is coming soon. Sellers who want to pay by card now contact support this way.')}
      >
        <CardContactForm value={data.cardContact} fallbackWa={data.contact.whatsapp} onSave={(cardContact) => put({ cardContact }, t('Contact enregistré', 'Contact saved'))} />
      </Card>
      <Card collapsible title={t('Offre sur les formules', 'Plan offer')} description={t('Réduction appliquée au paiement des abonnements, affichée sur la page Abonnement, le tableau de bord des vendeurs, le site (tarifs et bandeau) et les emails de relance.', 'Discount applied to subscription payments, shown on the Subscription page, the seller dashboard, the site (pricing and banner) and reminder emails.')}>
        <PromoForm promo={data.billingPromo} billingOpen={data.billingEnabled} onSave={(billingPromo, msg) => put({ billingPromo }, msg)} />
      </Card>
      <Card collapsible title={t('Ouverture des paiements', 'Payments access')} description={t('Tant que c’est désactivé, seules tes boutiques (et les comptes que tu autorises dans leur fiche) encaissent en ligne. Les autres vendeurs restent en paiement à la livraison.', 'While this is off, only your stores (and the accounts you allow on their page) collect payments online. Other sellers stay on cash on delivery.')}>
        <div className="space-y-3">
          <Switch label={t('Paiement en ligne (Payment Orchestrator, Mobile Money) ouvert à tous les vendeurs', 'Online payment (Payment Orchestrator, Mobile Money) open to all sellers')} checked={data.paymentsOnline} onChange={(v) => put({ paymentsOnline: v }, v ? t('Paiements en ligne ouverts à tous', 'Online payments open to all') : t('Paiements en ligne réservés', 'Online payments restricted'))} />
        </div>
      </Card>
      <Card collapsible title={t('Import de produit par lien', 'Product import by link')} description={t('Lecture des pages produit protégées (AliExpress, Amazon…) avec un navigateur distant Firecrawl, puis IA. Chaque import consomme des crédits Firecrawl : tant que c’est fermé, seuls toi et les comptes que tu autorises (fiche du compte) le voient.', 'Reads protected product pages (AliExpress, Amazon…) with a remote Firecrawl browser, then AI. Each import uses Firecrawl credits: while it is closed, only you and the accounts you allow (account page) see it.')}>
        <div className="space-y-4">
          <Switch label={t('Import par lien ouvert à tous les vendeurs', 'Link import open to all sellers')} checked={data.urlImport} onChange={(v) => put({ urlImport: v }, v ? t('Import par lien ouvert à tous', 'Link import open to all') : t('Import par lien réservé', 'Link import restricted'))} />
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium">{t('Rédaction et images IA (clé KIE)', 'AI writing and images (KIE key)')}</span>
            {data.ai.configured ? <Badge tone="green">{t('configurée', 'configured')}</Badge> : <Badge tone="amber">{t('manquante : ajoutez KIE_API_KEY dans Dokploy', 'missing: add KIE_API_KEY in Dokploy')}</Badge>}
          </p>
          <FirecrawlKey firecrawl={data.firecrawl} onSave={(key, msg) => put({ firecrawlKey: key }, msg)} />
        </div>
      </Card>
      <Card collapsible title={t('Panier (en observation)', 'Cart (under observation)')} description={t('Plusieurs produits dans une seule commande, et catégories sur la page d’accueil des boutiques. Fermé : personne ne le voit, sauf toi et les comptes que tu ouvres dans leur fiche. Le vendeur doit ensuite l’activer dans ses réglages.', 'Several products in a single order, and categories on the store home page. Closed: nobody sees it, except you and the accounts you open on their page. The seller then has to turn it on in their settings.')}>
        <Switch
          label={t('Panier ouvert à tous les vendeurs', 'Cart open to all sellers')}
          checked={data.cartEnabled || data.cartEnv}
          disabled={data.cartEnv}
          description={data.cartEnv ? t('Ouvert par la variable CART_ENABLED du serveur.', 'Opened by the server CART_ENABLED variable.') : undefined}
          onChange={(v) => put({ cartEnabled: v }, v ? t('Panier ouvert à tous', 'Cart open to all') : t('Panier réservé', 'Cart restricted'))}
        />
      </Card>
      <Card collapsible title={t('Site de la boutique (bêta)', 'Store site (beta)')} summary={data.siteEnabled ? t('Ouvert à tous', 'Open to all') : t('Sur invitation', 'By invitation')} description={t('Accueil composé de sections (diaporama, vidéo, univers de marque…) et logo. Fermé : seuls toi et les comptes que tu ouvres dans leur fiche le voient.', 'Home page built from sections (slideshow, video, brand story…) and logo. Closed: only you and the accounts you open on their page see it.')}>
        <Switch label={t('Site ouvert à tous les vendeurs', 'Site open to all sellers')} checked={data.siteEnabled} onChange={(v) => put({ siteEnabled: v }, v ? t('Site ouvert à tous', 'Site open to all') : t('Site sur invitation', 'Site by invitation'))} />
      </Card>
      <Card title={t('Paiements d’abonnement', 'Subscription payments')} description={t('Chiffres, historique et vendeurs à relancer sont dans la page Abonnements.', 'Figures, history and sellers to remind are on the Subscriptions page.')}>
        <Link to="/admin/subscriptions" className="text-sm font-medium text-accent hover:underline">
          {t('Ouvrir la page Abonnements', 'Open the Subscriptions page')}
        </Link>
      </Card>
      <ResetAccount />
    </div>
  )
}

interface ResetPreview {
  stores: { id: string; name: string; slug: string }[]
  products: number
  orders: number
  customers: number
}

/** Remise à zéro de mon compte : mes boutiques et tout leur contenu sont effacés, le compte reste. */
function ResetAccount() {
  const toast = useToast()
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState('')
  const preview = useQuery({ queryKey: ['admin', 'reset-preview'], queryFn: () => api.get<ResetPreview>('/admin/me/reset'), enabled: open })
  const reset = useMutation({
    mutationFn: () => api.post<{ stores: number; files: number }>('/admin/me/reset', { confirm }),
    onSuccess: (r) => {
      writeLocal(LAST_STORE_KEY, null)
      qc.clear()
      toast.success(t(`Compte remis à zéro : ${r.stores} boutique${r.stores > 1 ? 's' : ''} et ${r.files} fichier${r.files > 1 ? 's' : ''} effacés`, `Account reset: ${r.stores} store${r.stores > 1 ? 's' : ''} and ${r.files} file${r.files > 1 ? 's' : ''} deleted`))
      window.location.assign('/')
    },
    onError: (e) => toast.error(e),
  })
  const p = preview.data
  return (
    <Card collapsible title={t('Remettre mon compte à zéro', 'Reset my account')}>
      <div className="space-y-3 text-sm">
        <p className="text-muted">
          {t('Efface', 'Deletes')} <strong className="text-fg">{t('toutes tes boutiques', 'all your stores')}</strong> {t('et tout ce qu’elles contiennent : produits, commandes, clients, stats, équipe, réglages, moyens de paiement, photos et fichiers. Ton compte, ton mot de passe, ton accès super admin, ton abonnement et ton code de parrainage sont gardés. Les comptes des autres vendeurs ne sont pas touchés.', 'and everything in them: products, orders, customers, stats, team, settings, payment methods, photos and files. Your account, password, super admin access, subscription and referral code are kept. Other sellers’ accounts are not touched.')}
        </p>
        {!open ? (
          <Button variant="secondary" className="text-red-600 dark:text-red-400" onClick={() => setOpen(true)}>
            {t('Remettre à zéro…', 'Reset…')}
          </Button>
        ) : !p ? (
          <Skeleton className="h-16 rounded-lg" />
        ) : !p.stores.length ? (
          <p>{t('Aucune boutique à effacer : ton compte est déjà vide.', 'No stores to delete: your account is already empty.')}</p>
        ) : (
          <div className="space-y-3 rounded-lg border border-red-300 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/30">
            <p>
              {t('Seront effacés définitivement :', 'Will be permanently deleted:')} <strong>{p.stores.map((s) => s.name).join(', ')}</strong>, {t(`soit ${fmt(p.products)} produit${p.products > 1 ? 's' : ''}, ${fmt(p.orders)} commande${p.orders > 1 ? 's' : ''} et ${fmt(p.customers)} client${p.customers > 1 ? 's' : ''}. Impossible de revenir en arrière.`, `that is ${fmt(p.products)} product${p.products > 1 ? 's' : ''}, ${fmt(p.orders)} order${p.orders > 1 ? 's' : ''} and ${fmt(p.customers)} customer${p.customers > 1 ? 's' : ''}. This cannot be undone.`)}
            </p>
            <Input label={t('Tape EFFACER pour confirmer', 'Type EFFACER to confirm')} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
            <div className="flex flex-wrap gap-2">
              <Button variant="danger" loading={reset.isPending} disabled={confirm !== 'EFFACER'} onClick={() => reset.mutate()}>
                {t('Tout effacer', 'Delete everything')}
              </Button>
              <Button variant="ghost" onClick={() => (setOpen(false), setConfirm(''))}>
                {t('Annuler', 'Cancel')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}

/** Clé Firecrawl : enregistrée chiffrée en base (prioritaire sur la variable d'environnement). */
function FirecrawlKey({ firecrawl, onSave }: { firecrawl: PlatformSettings['firecrawl']; onSave: (key: string | null, msg: string) => void }) {
  const [key, setKey] = useState('')
  return (
    <div className="space-y-2">
      <p className="text-sm">
        {t('Clé Firecrawl', 'Firecrawl key')} :{' '}
        {firecrawl.configured ? (
          <>
            <Badge tone="green">{t('configurée', 'configured')}</Badge> <code className="text-[12px]">{firecrawl.hint}</code> <span className="text-[12px] text-muted">({firecrawl.source === 'admin' ? t('enregistrée ici', 'saved here') : t('variable d’environnement', 'environment variable')})</span>
          </>
        ) : (
          <Badge tone="amber">{t('absente : les sites protégés passent par l’IA ou le texte collé', 'missing: protected sites go through AI or pasted text')}</Badge>
        )}
      </p>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!key.trim()) return
          onSave(key.trim(), t('Clé Firecrawl enregistrée', 'Firecrawl key saved'))
          setKey('')
        }}
      >
        <Input label={t('Nouvelle clé', 'New key')} placeholder="fc-…" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" wrapClass="min-w-64 flex-1" />
        <Button type="submit" variant="primary" disabled={!key.trim()}>
          {t('Enregistrer', 'Save')}
        </Button>
        {firecrawl.source === 'admin' && (
          <Button type="button" variant="ghost" onClick={() => onSave(null, t('Clé Firecrawl retirée', 'Firecrawl key removed'))}>
            {t('Retirer', 'Remove')}
          </Button>
        )}
      </form>
    </div>
  )
}

/** Clés du compte Payment Orchestrator de la plateforme (chiffrées en base, prioritaires sur les variables d'environnement). */
function Step({ n, done, title, children }: { n: number; done: boolean; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className={cx('mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold', done ? 'bg-emerald-600 text-white' : 'bg-surface-2 text-muted')} aria-hidden>
        {done ? <Check className="size-3.5" /> : n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">
          {title} {done && <span className="sr-only">({t('fait', 'done')})</span>}
        </p>
        <div className="mt-1.5">{children}</div>
      </div>
    </li>
  )
}

function PoPlatform({ po, billingEnabled, onSave }: { po: PlatformSettings['po']; billingEnabled: boolean; onSave: (body: unknown, msg: string) => void }) {
  const [secretKey, setSecretKey] = useState('')
  const [webhookSecret, setWebhookSecret] = useState('')
  const [test, setTest] = useState<{ ok: boolean; text: string } | null>(null)
  const [testing, setTesting] = useState(false)
  const runTest = async () => {
    setTesting(true)
    const r = await api.post<{ ok: boolean; merchant?: { name: string }; livemode?: boolean; error?: string }>('/admin/po/test').catch((e) => ({ ok: false, error: String(e) }) as { ok: false; error: string })
    setTesting(false)
    setTest(r.ok ? { ok: true, text: t(`Connecté à « ${r.merchant?.name} » (${r.livemode ? 'production' : 'test'})`, `Connected to "${r.merchant?.name}" (${r.livemode ? 'live' : 'test'})`) } : { ok: false, text: t(`Échec : ${r.error}`, `Failed: ${r.error}`) })
  }
  const ready = po.configured && po.webhookSecretSet && po.livemode
  return (
    <div className="space-y-4">
      <div className={cx('rounded-lg border p-3 text-sm', ready ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200' : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200')}>
        {!po.configured
          ? t('Pas encore branché : les vendeurs ne peuvent pas payer leur formule. Suis les étapes ci-dessous.', 'Not connected yet: sellers cannot pay for their plan. Follow the steps below.')
          : !po.webhookSecretSet
            ? t('Presque prêt : sans le secret de webhook, un paiement réussi peut mettre plusieurs minutes à activer la formule.', 'Almost ready: without the webhook secret, a successful payment can take several minutes to activate the plan.')
            : !po.livemode
              ? t('Branché en mode test : aucun vrai paiement. Remplace la clé sk_test_ par ta clé sk_live_ pour encaisser.', 'Connected in test mode: no real payments. Replace the sk_test_ key with your sk_live_ key to collect.')
              : billingEnabled
                ? t('Prêt : les vendeurs paient leur formule par Mobile Money.', 'Ready: sellers pay for their plan by Mobile Money.')
                : t('Prêt, mais réservé : seuls les comptes que tu autorises peuvent payer. Ouvre-le à tous à l’étape 4.', 'Ready but restricted: only the accounts you allow can pay. Open it to everyone in step 4.')}
      </div>
      <ol className="space-y-5">
        <Step n={1} done={po.configured} title={t('Clé secrète de ton compte payment.zurisell.store', 'Secret key of your payment.zurisell.store account')}>
          {po.configured && (
            <p className="mb-2 flex flex-wrap items-center gap-2 text-[13px]">
              <code>{po.hint}</code>
              <Badge tone={po.livemode ? 'blue' : 'amber'}>{po.livemode ? 'production' : 'test'}</Badge>
              {po.source === 'env' && <span className="text-muted">({t('variable d’environnement du serveur', 'server environment variable')})</span>}
            </p>
          )}
          <p className="mb-2 text-[13px] text-muted">{t('Sur payment.zurisell.store : Développeurs, Clés API.', 'On payment.zurisell.store: Developers, API keys.')}</p>
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault()
              if (!secretKey.trim()) return
              onSave({ poSecretKey: secretKey.trim() }, t('Clé enregistrée', 'Key saved'))
              setSecretKey('')
              setTest(null)
            }}
          >
            <Input aria-label={t('Clé secrète', 'Secret key')} wrapClass="flex-1" placeholder={po.configured ? t('Nouvelle clé (sk_live_…)', 'New key (sk_live_…)') : 'sk_live_…'} value={secretKey} onChange={(e) => setSecretKey(e.target.value)} autoComplete="new-password" data-lpignore="true" type="password" />
            <Button type="submit" disabled={!secretKey.trim()}>
              {t('Enregistrer', 'Save')}
            </Button>
          </form>
        </Step>
        <Step n={2} done={po.webhookSecretSet} title={t('Adresse de notification et son secret', 'Notification address and its secret')}>
          <p className="mb-2 text-[13px] text-muted">{t('Sur payment.zurisell.store : Développeurs, Webhooks, Ajouter. Colle cette adresse, puis copie le secret affiché (whsec_…) ici.', 'On payment.zurisell.store: Developers, Webhooks, Add. Paste this address, then copy the secret shown (whsec_…) here.')}</p>
          <div className="mb-2 flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-lg bg-surface-2 px-3 py-2 text-[12.5px]" title={po.webhookUrl}>
              {po.webhookUrl}
            </code>
            <CopyButton text={po.webhookUrl} />
          </div>
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault()
              if (!webhookSecret.trim()) return
              onSave({ poWebhookSecret: webhookSecret.trim() }, t('Secret de webhook enregistré', 'Webhook secret saved'))
              setWebhookSecret('')
            }}
          >
            <Input aria-label={t('Secret de webhook', 'Webhook secret')} wrapClass="flex-1" placeholder="whsec_…" value={webhookSecret} onChange={(e) => setWebhookSecret(e.target.value)} autoComplete="new-password" data-lpignore="true" type="password" />
            <Button type="submit" disabled={!webhookSecret.trim()}>
              {t('Enregistrer', 'Save')}
            </Button>
          </form>
        </Step>
        <Step n={3} done={Boolean(test?.ok)} title={t('Tester la connexion', 'Test the connection')}>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" disabled={!po.configured} loading={testing} onClick={() => void runTest()}>
              {t('Tester', 'Test')}
            </Button>
            {test && <span className={cx('text-[13px]', test.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600')}>{test.text}</span>}
          </div>
        </Step>
        <Step n={4} done={billingEnabled} title={t('Ouvrir le paiement des formules à tous les vendeurs', 'Open plan payment to all sellers')}>
          <Switch label={billingEnabled ? t('Ouvert : tous les vendeurs peuvent payer leur formule', 'Open: every seller can pay for their plan') : t('Réservé : seuls les comptes que tu autorises', 'Restricted: only the accounts you allow')} checked={billingEnabled} disabled={!po.configured} onChange={(v) => onSave({ billingEnabled: v }, v ? t('Abonnements payants ouverts', 'Paid subscriptions open') : t('Abonnements payants réservés', 'Paid subscriptions restricted'))} />
        </Step>
      </ol>
      {po.source === 'admin' && (
        <Button type="button" size="sm" variant="ghost" onClick={() => onSave({ poSecretKey: null, poWebhookSecret: null }, t('Compte Payment Orchestrator retiré', 'Payment Orchestrator account removed'))}>
          {t('Débrancher ce compte', 'Disconnect this account')}
        </Button>
      )}
    </div>
  )
}

/** Zuri's Whop account: key and company id; Zuri checks them and creates the webhook itself. */
function WhopPlatform({ whop }: { whop: PlatformSettings['whop'] }) {
  const qc = useQueryClient()
  const toast = useToast()
  const [mode, setMode] = useState<'sandbox' | 'live'>(whop.configured ? whop.mode : 'sandbox')
  const [companyId, setCompanyId] = useState(whop.configured ? whop.companyId : '')
  const [apiKey, setApiKey] = useState('')
  const done = () => void qc.invalidateQueries({ queryKey: ['admin', 'settings'] })
  const save = useMutation({ mutationFn: () => api.put<{ ok: boolean; name: string | null }>('/admin/whop', { mode, companyId: companyId.trim(), apiKey: apiKey.trim() }) })
  const remove = useMutation({ mutationFn: () => api.del('/admin/whop') })
  return (
    <div className="space-y-4">
      {whop.configured ? (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
          <p className="flex flex-wrap items-center gap-2">
            {t('Connecté à', 'Connected to')} <strong>{whop.name ?? whop.companyId}</strong>
            <Badge tone={whop.mode === 'live' ? 'blue' : 'amber'}>{whop.mode === 'live' ? 'production' : 'test'}</Badge>
          </p>
          <p className="mt-1 text-[13px]">
            {t('Clé', 'Key')} <code>{whop.hint}</code> · {t('notifications installées par Zuri dans ton compte Whop', 'notifications set up by Zuri in your Whop account')}
          </p>
          {whop.mode === 'sandbox' && <p className="mt-1 text-[13px]">{t('Mode test : aucun vrai paiement (carte 4242 4242 4242 4242). Passe en production avec une clé de whop.com pour encaisser.', 'Test mode: no real payments (card 4242 4242 4242 4242). Switch to live with a whop.com key to collect.')}</p>}
        </div>
      ) : (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          {t('Pas encore branché : la page Abonnement annonce la carte « bientôt ».', 'Not connected yet: the Subscription page shows card as coming soon.')}
        </div>
      )}
      <ol className="list-decimal space-y-1.5 pl-5 text-[13px] text-muted">
        <li>{t('Pour essayer sans vrai paiement, crée un compte sur sandbox.whop.com ; pour encaisser, utilise whop.com.', 'To try without real payments, create an account on sandbox.whop.com; to collect, use whop.com.')}</li>
        <li>{t('L’identifiant d’entreprise commence par biz_ : il est dans l’adresse de ton tableau de bord.', 'The company ID starts with biz_: it is in the address of your dashboard.')}</li>
        <li>{t('Dans Développeur, crée une clé API avec les droits paiements, checkout, abonnements (memberships) et webhooks.', 'In Developer, create an API key with payments, checkout, memberships and webhooks permissions.')}</li>
      </ol>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate(undefined, {
            onSuccess: (r) => {
              setApiKey('')
              toast.success(t(`Whop connecté${r.name ? ` : ${r.name}` : ''}`, `Whop connected${r.name ? `: ${r.name}` : ''}`))
              done()
            },
            onError: (err) => toast.error(err),
          })
        }}
      >
        <Segmented label={t('Compte', 'Account')} value={mode} onChange={(v) => setMode(v as 'sandbox' | 'live')} options={[{ value: 'sandbox', label: t('Test (sandbox.whop.com)', 'Test (sandbox.whop.com)') }, { value: 'live', label: t('Production (whop.com)', 'Live (whop.com)') }]} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label={t('Identifiant d’entreprise', 'Company ID')} placeholder="biz_…" value={companyId} onChange={(e) => setCompanyId(e.target.value)} autoComplete="off" />
          <Input label={t('Clé API', 'API key')} placeholder={whop.configured ? t('Nouvelle clé', 'New key') : t('Clé API Whop', 'Whop API key')} value={apiKey} onChange={(e) => setApiKey(e.target.value)} autoComplete="new-password" data-lpignore="true" type="password" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" loading={save.isPending} disabled={!apiKey.trim() || !/^biz_/.test(companyId.trim())}>
            {whop.configured ? t('Remplacer', 'Replace') : t('Connecter', 'Connect')}
          </Button>
          {whop.configured && (
            <Button type="button" variant="ghost" loading={remove.isPending} onClick={() => remove.mutate(undefined, { onSuccess: () => (toast.success(t('Whop débranché', 'Whop disconnected')), done()), onError: (err) => toast.error(err) })}>
              {t('Débrancher', 'Disconnect')}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

function ContactSettings({ contact, onSave, saving }: { contact: PlatformSettings['contact']; onSave: (body: { contactEmail: string | null; contactWhatsapp: string | null; socialLinks: string[] }) => void; saving: boolean }) {
  const [email, setEmail] = useState(contact.email)
  const [whatsapp, setWhatsapp] = useState(contact.whatsapp ?? '')
  const [socials, setSocials] = useState((contact.socials ?? []).join('\n'))
  return (
    <form
      className="grid gap-3 sm:grid-cols-2 sm:items-end"
      onSubmit={(e) => {
        e.preventDefault()
        onSave({ contactEmail: email.trim() || null, contactWhatsapp: whatsapp.trim() || null, socialLinks: socials.split(/\s+/).map((x) => x.trim()).filter(Boolean) })
      }}
    >
      <Input label={t('Email de contact', 'Contact email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@zurisell.store" />
      <Input label="WhatsApp" optional inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+229 01 23 45 67" />
      <Textarea
        label={t('Réseaux sociaux et fiches', 'Social networks and listings')}
        optional
        rows={3}
        wrapClass="sm:col-span-2"
        value={socials}
        onChange={(e) => setSocials(e.target.value)}
        placeholder={'https://www.facebook.com/zurisell\nhttps://www.linkedin.com/company/zurisell\nhttps://www.producthunt.com/products/zuri'}
        hint={t('Un lien par ligne. Affichés en pied de page et donnés aux moteurs et aux IA comme comptes officiels de Zuri.', 'One link per line. Shown in the footer and given to search engines and AI as Zuri’s official accounts.')}
      />
      <Button type="submit" variant="primary" loading={saving}>
        {t('Enregistrer', 'Save')}
      </Button>
    </form>
  )
}

type LiveChatConf = { id: string | null; site: boolean; app: boolean }

/** Identifiant Tawk.to « propriété/widget », retrouvé dans le code complet ou dans le lien direct du chat. */
const tawkId = (raw: string) => raw.match(/([0-9a-f]{24})\/([A-Za-z0-9]{4,30})/i)?.slice(1, 3).join('/') ?? null

function LiveChatSettings({ conf, onSave, saving }: { conf: LiveChatConf | null; onSave: (body: LiveChatConf) => void; saving: boolean }) {
  const [raw, setRaw] = useState(conf?.id ?? '')
  const [site, setSite] = useState(conf?.site ?? true)
  const [app, setApp] = useState(conf?.app ?? true)
  const id = tawkId(raw)
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        onSave({ id: raw.trim() ? (id ?? raw.trim()) : null, site, app })
      }}
    >
      <Textarea label={t('Code du widget Tawk.to', 'Tawk.to widget code')} optional rows={3} value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="<script> … https://embed.tawk.to/64a1b2c3d4e5f6a7b8c9d0e1/1h2j3k4l5 … </script>" hint={raw.trim() ? (id ? t(`Identifiant trouvé : ${id}`, `ID found: ${id}`) : t('Identifiant introuvable : colle le code complet du widget.', 'ID not found: paste the full widget code.')) : t('Laisse vide pour retirer la bulle partout.', 'Leave empty to remove the bubble everywhere.')} />
      <Switch label={t('Sur le site zurisell.store (visiteurs)', 'On zurisell.store (visitors)')} checked={site} onChange={setSite} />
      <Switch label={t('Dans le tableau de bord (vendeurs)', 'In the dashboard (sellers)')} checked={app} onChange={setApp} />
      <Button type="submit" variant="primary" loading={saving}>
        {t('Enregistrer', 'Save')}
      </Button>
    </form>
  )
}

function ClaritySettings({ clarity, onSave, saving }: { clarity?: { site: string | null; app: string | null }; onSave: (body: { claritySite: string | null; clarityApp: string | null }) => void; saving: boolean }) {
  const [site, setSite] = useState(clarity?.site ?? '')
  const [app, setApp] = useState(clarity?.app ?? '')
  return (
    <form
      className="grid gap-3 sm:grid-cols-2 sm:items-end"
      onSubmit={(e) => {
        e.preventDefault()
        onSave({ claritySite: site.trim() || null, clarityApp: app.trim() || null })
      }}
    >
      <Input label={t('Site vitrine (zurisell.store)', 'Marketing site (zurisell.store)')} optional value={site} onChange={(e) => setSite(e.target.value)} placeholder="k2x9abc1de" hint={t('Inscriptions : d’où viennent les visiteurs et où ils décrochent.', 'Sign-ups: where visitors come from and where they drop off.')} />
      <Input label={t('Tableau de bord (app.zurisell.store)', 'Dashboard (app.zurisell.store)')} optional value={app} onChange={(e) => setApp(e.target.value)} placeholder="m7q2xyz8pa" hint={t('Où les vendeurs se perdent : boutique, produit, paiements.', 'Where sellers get stuck: store, product, payments.')} />
      <Button type="submit" variant="primary" loading={saving}>
        {t('Enregistrer', 'Save')}
      </Button>
    </form>
  )
}

function CardContactForm({ value, fallbackWa, onSave }: { value: CardContact; fallbackWa: string | null; onSave: (v: CardContact) => void }) {
  const [channel, setChannel] = useState(value.channel)
  const [email, setEmail] = useState(value.email)
  const [wa, setWa] = useState(value.whatsapp ?? fallbackWa ?? '')
  return (
    <div className="space-y-3">
      <Segmented label={t('Moyen de contact', 'Contact method')} value={channel} onChange={(v) => setChannel(v as CardContact['channel'])} options={[{ value: 'email', label: 'Email' }, { value: 'whatsapp', label: 'WhatsApp' }]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label={t('Email du support', 'Support email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label={t('Numéro WhatsApp', 'WhatsApp number')} type="tel" placeholder="+229 01 23 45 67" value={wa} onChange={(e) => setWa(e.target.value)} hint={t('Utilisé si WhatsApp est choisi.', 'Used when WhatsApp is chosen.')} />
      </div>
      <Button variant="primary" disabled={!email || (channel === 'whatsapp' && !wa)} onClick={() => onSave({ channel, email: email.trim(), whatsapp: wa.trim() || null })}>
        {t('Enregistrer', 'Save')}
      </Button>
    </div>
  )
}

function LaunchForm({ launch, onSave }: { launch: LaunchCalendar; onSave: (l: LaunchCalendar | null, msg: string) => void }) {
  const [paid, setPaid] = useState(launch.unlimitedUntil.slice(0, 10))
  const [early, setEarly] = useState(launch.earlyBirdUntil.slice(0, 10))
  const [free, setFree] = useState(launch.freePlanUntil.slice(0, 10))
  const iso = (d: string) => new Date(`${d}T23:59:59Z`).toISOString()
  const bad = !paid || !early || !free || early < paid || free < paid
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <Input label={t('Zuri devient payant après le', 'Zuri becomes paid after')} type="date" value={paid} onChange={(e) => setPaid(e.target.value)} hint={t('Jusqu’à cette date incluse, tout est gratuit et illimité.', 'Until this date included, everything is free and unlimited.')} />
        <Input label={t('Mois Pro offert jusqu’au', 'Free Pro month until')} type="date" value={early} onChange={(e) => setEarly(e.target.value)} hint={t('Pour les comptes inscrits avant le passage au payant.', 'For accounts created before the switch to paid.')} />
        <Input label={t('Offre gratuite limitée jusqu’au', 'Limited free plan until')} type="date" value={free} onChange={(e) => setFree(e.target.value)} hint={t('Ensuite, une formule payante est nécessaire.', 'After that, a paid plan is required.')} />
      </div>
      {bad && <p className="text-[13px] text-red-600">{t('Les deux dernières dates doivent être après la date de passage au payant.', 'The last two dates must be after the switch-to-paid date.')}</p>}
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" disabled={bad} onClick={() => onSave({ unlimitedUntil: iso(paid), earlyBirdUntil: iso(early), freePlanUntil: iso(free) }, t('Calendrier enregistré', 'Calendar saved'))}>
          {t('Enregistrer', 'Save')}
        </Button>
        <Button variant="ghost" onClick={() => onSave(null, t('Dates par défaut rétablies', 'Default dates restored'))}>
          {t('Revenir aux dates par défaut', 'Restore default dates')}
        </Button>
      </div>
    </div>
  )
}

function PromoForm({ promo, billingOpen, onSave }: { promo: BillingPromo; billingOpen: boolean; onSave: (p: BillingPromo, msg: string) => void }) {
  const [label, setLabel] = useState(promo.label)
  const [percent, setPercent] = useState(String(promo.percent))
  const [end, setEnd] = useState(promo.endsAt.slice(0, 10))
  const live = promo.active && new Date(promo.endsAt).getTime() > Date.now()
  const body = (active: boolean): BillingPromo => ({ active, label: label.trim() || 'Black Friday', percent: Number(percent) || 0, endsAt: new Date(`${end}T23:59:59Z`).toISOString() })
  return (
    <div className="space-y-3">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        {live ? <Badge tone="green">{t('en cours', 'running')}</Badge> : <Badge tone="neutral">{promo.active ? t('terminée', 'ended') : t('arrêtée', 'stopped')}</Badge>}
        <span>
          {promo.label} : -{promo.percent} % {t('jusqu’au', 'until')} {fdate(promo.endsAt)}
        </span>
        {live && !billingOpen && <Badge tone="amber">{t('paiement des abonnements fermé : seuls les comptes autorisés la voient', 'subscription payment closed: only allowed accounts see it')}</Badge>}
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Input label={t('Nom de l’offre', 'Offer name')} value={label} onChange={(e) => setLabel(e.target.value)} maxLength={40} />
        <Input label={t('Réduction (%)', 'Discount (%)')} type="number" min={5} max={90} value={percent} onChange={(e) => setPercent(e.target.value)} />
        <Input label={t('Jusqu’au (inclus)', 'Until (included)')} type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => onSave(body(true), t('Offre enregistrée et active', 'Offer saved and active'))}>
          {t('Enregistrer et activer', 'Save and activate')}
        </Button>
        {promo.active && (
          <Button variant="ghost" onClick={() => onSave(body(false), t('Offre arrêtée', 'Offer stopped'))}>
            {t('Arrêter l’offre', 'Stop the offer')}
          </Button>
        )}
      </div>
    </div>
  )
}
