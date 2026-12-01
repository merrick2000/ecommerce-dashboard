import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { BillingPromo } from '@zuri/shared'
import { useState } from 'react'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, ErrorState, Input, Select, Skeleton, Switch, Textarea } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { LAST_STORE_KEY, writeLocal } from '@/lib/storage'
import { fdate, fmt } from './shared'

interface PlatformSettings {
  paymentsOnline: boolean
  billingEnabled: boolean
  billingAccount: { storeId?: string } | null
  urlImport: boolean
  cartEnabled: boolean
  cartEnv: boolean
  contact: { email: string; whatsapp: string | null; socials: string[]; clarity?: { site: string | null; app: string | null }; livechat?: LiveChatConf | null }
  ai: { configured: boolean }
  billingPromo: BillingPromo
  firecrawl: { configured: boolean; source: 'admin' | 'env' | null; hint: string | null }
  po: { configured: boolean; source: 'admin' | 'env' | null; hint: string | null; livemode: boolean | null; webhookSecretSet: boolean; webhookUrl: string }
  myStores: { id: string; name: string; accounts: { provider: string; enabled: boolean; mode: string }[] }[]
}

export default function AdminSettings() {
  const qc = useQueryClient()
  const toast = useToast()
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['admin', 'settings'], queryFn: () => api.get<PlatformSettings>('/admin/settings') })
  const payments = useQuery({ queryKey: ['admin', 'billing-payments'], queryFn: () => api.get<{ id: number; email: string; plan: string; months: number; amount: number; status: string; provider: string; error?: string | null; createdAt: string }[]>('/admin/billing-payments') })
  const save = useMutation({ mutationFn: (body: unknown) => api.put('/admin/settings', body) })
  const put = (body: unknown, msg: string) => save.mutate(body, { onSuccess: () => (toast.success(msg), void qc.invalidateQueries({ queryKey: ['admin', 'settings'] })), onError: (e) => toast.error(e) })
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-96 rounded-xl" />
  const billingStore = data.myStores.find((s) => s.id === data.billingAccount?.storeId)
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
      <Card collapsible title={t('Payment Orchestrator de la plateforme', 'Platform Payment Orchestrator')} description={t('Ton compte payment.zurisell.store : il encaisse les abonnements Zuri et les ventes de tes propres boutiques. Jamais celles des autres vendeurs (ils connectent leur propre compte).', 'Your payment.zurisell.store account: it collects Zuri subscriptions and sales from your own stores. Never other sellers’ sales (they connect their own account).')}>
        <PoPlatform po={data.po} onSave={(body, msg) => put(body, msg)} />
      </Card>
      <Card collapsible title={t('Offre sur les formules', 'Plan offer')} description={t('Réduction appliquée au paiement des abonnements, affichée sur la page Abonnement, le tableau de bord des vendeurs, le site (tarifs et bandeau) et les emails de relance.', 'Discount applied to subscription payments, shown on the Subscription page, the seller dashboard, the site (pricing and banner) and reminder emails.')}>
        <PromoForm promo={data.billingPromo} billingOpen={data.billingEnabled} onSave={(billingPromo, msg) => put({ billingPromo }, msg)} />
      </Card>
      <Card collapsible title={t('Ouverture des paiements', 'Payments access')} description={t('Tant que c’est désactivé, seules tes boutiques (et les comptes que tu autorises dans leur fiche) encaissent en ligne. Les autres vendeurs restent en paiement à la livraison.', 'While this is off, only your stores (and the accounts you allow on their page) collect payments online. Other sellers stay on cash on delivery.')}>
        <div className="space-y-3">
          <Switch label={t('Paiement en ligne (Payment Orchestrator, Mobile Money) ouvert à tous les vendeurs', 'Online payment (Payment Orchestrator, Mobile Money) open to all sellers')} checked={data.paymentsOnline} onChange={(v) => put({ paymentsOnline: v }, v ? t('Paiements en ligne ouverts à tous', 'Online payments open to all') : t('Paiements en ligne réservés', 'Online payments restricted'))} />
          <Switch label={t('Paiement des abonnements ouvert à tous', 'Subscription payment open to all')} checked={data.billingEnabled} onChange={(v) => put({ billingEnabled: v }, v ? t('Abonnements payants ouverts', 'Paid subscriptions open') : t('Abonnements payants réservés', 'Paid subscriptions restricted'))} />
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
      <Card collapsible title={t('Compte d’encaissement des abonnements', 'Subscription collection account')} description={t('Les abonnements sont payés sur les comptes FedaPay, FeexPay ou pawaPay connectés à cette boutique (Paramètres, Paiements).', 'Subscriptions are paid to the FedaPay, FeexPay or pawaPay accounts connected to this store (Settings, Payments).')}>
        <Select
          label={t('Boutique qui encaisse', 'Collecting store')}
          value={data.billingAccount?.storeId ?? ''}
          onChange={(e) => put({ billingStoreId: e.target.value || null }, t('Compte d’encaissement enregistré', 'Collection account saved'))}
          options={[{ value: '', label: t('Aucune (paiement désactivé)', 'None (payment off)') }, ...data.myStores.map((s) => ({ value: s.id, label: s.name }))]}
        />
        {billingStore && (
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {billingStore.accounts.length === 0 ? (
              <span className="text-red-600">{t('Aucun compte FedaPay, FeexPay ou pawaPay connecté sur cette boutique.', 'No FedaPay, FeexPay or pawaPay account connected on this store.')}</span>
            ) : (
              billingStore.accounts.map((a) => (
                <Badge key={a.provider} tone={a.enabled ? 'green' : 'neutral'}>
                  {a.provider} · {a.mode === 'live' ? t('réel', 'live') : 'test'}
                </Badge>
              ))
            )}
          </div>
        )}
      </Card>
      <Card collapsible title={t('Derniers paiements d’abonnement', 'Latest subscription payments')}>
        {payments.data?.length ? (
          <ul className="divide-y divide-line text-sm">
            {payments.data.map((p) => (
              <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>{p.email}</span>
                <span>
                  {p.plan} · {p.months} {t('mois', 'mo')} · {p.provider}
                </span>
                <span className="tabular">{fmt(p.amount)} F</span>
                <span className="text-muted">{fdate(p.createdAt, true)}</span>
                <Badge tone={p.status === 'paid' ? 'green' : p.status === 'failed' ? 'red' : 'neutral'}>{p.status === 'paid' ? t('payé', 'paid') : p.status === 'failed' ? t('échoué', 'failed') : t('en attente', 'pending')}</Badge>
                {p.status === 'failed' && p.error && <span className="w-full text-[12px] text-red-700 dark:text-red-300">{p.error}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{t('Aucun paiement pour l’instant.', 'No payments yet.')}</p>
        )}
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
function PoPlatform({ po, onSave }: { po: PlatformSettings['po']; onSave: (body: unknown, msg: string) => void }) {
  const [secretKey, setSecretKey] = useState('')
  const [webhookSecret, setWebhookSecret] = useState('')
  const [test, setTest] = useState<string | null>(null)
  return (
    <div className="space-y-3">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        {po.configured ? (
          <>
            <Badge tone="green">{t('configuré', 'configured')}</Badge>
            <Badge tone={po.livemode ? 'blue' : 'amber'}>{po.livemode ? 'production' : 'test'}</Badge>
            <code className="text-[12px]">{po.hint}</code>
            <span className="text-[12px] text-muted">({po.source === 'admin' ? t('enregistré ici', 'saved here') : t('variable d’environnement', 'environment variable')})</span>
            {!po.webhookSecretSet && <Badge tone="amber">{t('secret de webhook manquant', 'webhook secret missing')}</Badge>}
          </>
        ) : (
          <Badge tone="amber">{t('non configuré : abonnements payés par l’ancien moyen', 'not configured: subscriptions paid the old way')}</Badge>
        )}
      </p>
      <form
        className="grid gap-2 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          const body: Record<string, string> = {}
          if (secretKey.trim()) body.poSecretKey = secretKey.trim()
          if (webhookSecret.trim()) body.poWebhookSecret = webhookSecret.trim()
          if (!Object.keys(body).length) return
          onSave(body, t('Compte Payment Orchestrator enregistré', 'Payment Orchestrator account saved'))
          setSecretKey('')
          setWebhookSecret('')
        }}
      >
        <Input label={t('Clé secrète', 'Secret key')} placeholder={t('sk_test_… puis sk_live_…', 'sk_test_… then sk_live_…')} value={secretKey} onChange={(e) => setSecretKey(e.target.value)} autoComplete="new-password" data-lpignore="true" type="password" />
        <Input label={t('Secret de webhook', 'Webhook secret')} placeholder="whsec_…" value={webhookSecret} onChange={(e) => setWebhookSecret(e.target.value)} autoComplete="new-password" data-lpignore="true" type="password" />
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <Button type="submit" variant="primary" disabled={!secretKey.trim() && !webhookSecret.trim()}>
            {t('Enregistrer', 'Save')}
          </Button>
          <Button
            type="button"
            disabled={!po.configured}
            onClick={async () => {
              setTest('…')
              const r = await api.post<{ ok: boolean; merchant?: { name: string }; livemode?: boolean; error?: string }>('/admin/po/test').catch((e) => ({ ok: false, error: String(e) }) as { ok: false; error: string })
              setTest(r.ok ? t(`Connecté à « ${r.merchant?.name} » (${r.livemode ? 'production' : 'test'})`, `Connected to "${r.merchant?.name}" (${r.livemode ? 'production' : 'test'})`) : t(`Échec : ${r.error}`, `Failed: ${r.error}`))
            }}
          >
            {t('Tester la connexion', 'Test the connection')}
          </Button>
          {po.source === 'admin' && (
            <Button type="button" variant="ghost" onClick={() => onSave({ poSecretKey: null, poWebhookSecret: null }, t('Compte Payment Orchestrator retiré', 'Payment Orchestrator account removed'))}>
              {t('Retirer', 'Remove')}
            </Button>
          )}
          {test && <span className="text-[13px] text-muted">{test}</span>}
        </div>
      </form>
      <div>
        <p className="mb-1 text-[13px] font-medium">{t('URL de webhook à ajouter dans payment.zurisell.store (Développeurs, Webhooks)', 'Webhook URL to add in payment.zurisell.store (Developers, Webhooks)')}</p>
        <code className="block truncate rounded-lg bg-surface-2 px-3 py-2 text-[12.5px]" title={po.webhookUrl}>
          {po.webhookUrl}
        </code>
      </div>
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
