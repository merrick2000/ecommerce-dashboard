import { PLAN_IDS, PLANS, type EffectivePlan, type PlanId } from '@zuri/shared'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Copy, KeyRound, Pencil } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useToast } from '@/components/Toast'
import { Dialog } from '@/components/Dialog'
import { UserAvatar } from '@/components/UserAvatar'
import { COUNTRIES } from '@/lib/labels'
import { Badge, Button, Card, ErrorState, Input, Select, Skeleton, Switch } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { lmap, t } from '@/lib/i18n'
import { ManualPaymentDialog } from './ManualPaymentDialog'
import { RetryDialog } from './RetryDialog'
import { ago, fdate, fmt, NUDGE_LABEL, PlanBadge, StageBadge, StatusBadge, type Stage } from './shared'

interface Detail {
  user: { id: number; email: string; name: string; phone: string | null; country: string | null; isPlatformAdmin: boolean; createdAt: string; lastLoginAt: string | null; disabledAt: string | null; features: Record<string, boolean> | null; signupSource: Record<string, string> | null; googleSub: string | null; avatarUrl: string | null }
  stores: { id: string; name: string; slug: string; status: string; role: string; createdAt: string }[]
  payments: { id: number; plan: string; months: number; amount: number; status: string; provider: string; error?: string | null; createdAt: string; method: string | null; note: string | null; proofKey: string | null }[]
  subscription: { plan: PlanId; currentPeriodEnd: string; source: string; note: string | null } | null
  plan: EffectivePlan
  stage: Stage
  nudges: { kind: string; step: number; at: string }[]
  referral: { parent: { id: number; name: string } | null; referred: number }
}

const SOURCE_LABEL: Record<string, string> = lmap({ utmSource: ['utm_source', 'utm_source'], utmMedium: ['utm_medium', 'utm_medium'], utmCampaign: ['utm_campaign', 'utm_campaign'], referrer: ['Site d’origine', 'Referring site'], landing: ['Première page vue', 'First page viewed'], from: ['Clic depuis', 'Clicked from'], firstSeen: ['Première visite', 'First visit'], method: ['Méthode', 'Method'] })

export default function AdminUserDetail() {
  const { userId } = useParams()
  const qc = useQueryClient()
  const toast = useToast()
  const [plan, setPlan] = useState<PlanId>('pro')
  const [months, setMonths] = useState('1')
  const [editing, setEditing] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const [manual, setManual] = useState(false)
  const key = ['admin', 'user', userId]
  const { data, error, isPending, refetch } = useQuery({ queryKey: key, queryFn: () => api.get<Detail>(`/admin/users/${userId}`) })
  const done = (msg: string) => {
    toast.success(msg)
    void qc.invalidateQueries({ queryKey: ['admin'] })
  }
  const patch = useMutation({ mutationFn: (body: unknown) => api.patch(`/admin/users/${userId}`, body) })
  const offer = useMutation({ mutationFn: () => api.post(`/admin/users/${userId}/subscription`, { plan, months: Number(months) }) })
  const revoke = useMutation({ mutationFn: () => api.del(`/admin/users/${userId}/subscription`) })
  const invoice = useMutation({ mutationFn: (id: number) => api.post<{ email: string }>(`/admin/billing-payments/${id}/invoice`) })
  const openProof = (id: number) => {
    // Fenêtre ouverte tout de suite (sinon bloquée par le navigateur), puis dirigée vers le lien signé.
    const w = window.open('about:blank', '_blank')
    api.get<{ url: string }>(`/admin/billing-payments/${id}/proof`).then(
      (r) => (w ? (w.location.href = r.url) : window.open(r.url, '_blank')),
      (e) => (w?.close(), toast.error(e)),
    )
  }
  const storeStatus = useMutation({ mutationFn: (v: { id: string; status: string }) => api.post(`/admin/stores/${v.id}/status`, { status: v.status }) })

  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (isPending) return <Skeleton className="h-96 rounded-xl" />
  const u = data.user
  const features = u.features ?? {}
  const setFeature = (k: string, v: boolean) => patch.mutate({ features: { ...features, [k]: v } }, { onSuccess: () => done(t('Option mise à jour', 'Option updated')), onError: (e) => toast.error(e) })

  return (
    <div className="space-y-4">
      <Link to="/admin/users" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> {t('Comptes', 'Accounts')}
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <UserAvatar me={u} />
        <h1 className="min-w-0 truncate text-2xl font-bold">{u.name}</h1>
        <PlanBadge plan={data.plan} />
        <StageBadge stage={data.stage} />
        {data.referral.parent && (
          <Link to={`/admin/users/${data.referral.parent.id}`} className="text-sm text-muted hover:text-fg">
            {t('Parrainé par', 'Referred by')} <span className="font-medium underline">{data.referral.parent.name}</span>
          </Link>
        )}
        {data.referral.referred > 0 && <Badge tone="green">{data.referral.referred} {data.referral.referred > 1 ? t('filleuls', 'referrals') : t('filleul', 'referral')}</Badge>}
        {u.isPlatformAdmin && <Badge tone="violet">Admin</Badge>}
        {u.disabledAt && <Badge tone="red">{t('Suspendu', 'Suspended')}</Badge>}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          title={t('Compte', 'Account')}
          actions={
            <Button size="sm" onClick={() => setEditing(true)}>
              <Pencil className="size-4" /> {t('Modifier', 'Edit')}
            </Button>
          }
        >
          <dl className="grid grid-cols-[minmax(110px,140px)_1fr] gap-x-3 gap-y-2 text-sm">
            <dt className="text-muted">Email</dt>
            <dd className="min-w-0 break-all">{u.email}</dd>
            <dt className="text-muted">{t('Téléphone', 'Phone')}</dt>
            <dd>{u.phone ?? '-'}</dd>
            <dt className="text-muted">{t('Pays', 'Country')}</dt>
            <dd>{u.country ? (COUNTRIES.find((c) => c.code === u.country)?.name ?? u.country) : '-'}</dd>
            <dt className="text-muted">{t('Inscrit le', 'Signed up')}</dt>
            <dd>{fdate(u.createdAt, true)}</dd>
            <dt className="text-muted">{t('Dernière connexion', 'Last login')}</dt>
            <dd>{ago(u.lastLoginAt)}</dd>
            <dt className="text-muted">Google</dt>
            <dd>{u.googleSub ? t('Relié', 'Linked') : t('Non', 'No')}</dd>
          </dl>
        </Card>
        <Card title={t('Provenance', 'Source')}>
          {u.signupSource ? (
            <dl className="grid grid-cols-[140px_1fr] gap-y-2 text-sm">
              {Object.entries(u.signupSource).map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-muted">{SOURCE_LABEL[k] ?? k}</dt>
                  <dd className="break-all">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted">{t('Inscrit avant le suivi de provenance.', 'Signed up before source tracking.')}</p>
          )}
        </Card>
      </div>

      <AccountAccess userId={u.id} email={u.email} />

      <Card
        title={t('Emails d’accompagnement', 'Onboarding emails')}
        description={(u as { emailOptOutAt?: string | null }).emailOptOutAt ? t('Ce vendeur a demandé à ne plus recevoir ces emails.', 'This seller asked to stop receiving these emails.') : t('Envoyés automatiquement quand le vendeur bloque à une étape (sans boutique, sans produit, sans vente).', 'Sent automatically when the seller gets stuck at a step (no store, no product, no sale).')}
      >
        {data.nudges.length ? (
          <ul className="divide-y divide-line text-sm">
            {data.nudges.map((n) => (
              <li key={`${n.kind}-${n.step}`} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {n.kind.startsWith('billing_') ? t('Terminer le paiement de l’abonnement', 'Finish the subscription payment') : (NUDGE_LABEL[n.kind] ?? n.kind)} <span className="text-muted">· {t('relance', 'reminder')} {n.step}</span>
                </span>
                <span className="text-muted">{fdate(n.at, true)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{t('Aucun email d’accompagnement envoyé pour l’instant.', 'No onboarding emails sent yet.')}</p>
        )}
      </Card>

      <Card title={t('Formule', 'Plan')} description={data.subscription ? `${PLANS[data.subscription.plan].name} ${t('jusqu’au', 'until')} ${fdate(data.subscription.currentPeriodEnd)} (${data.subscription.source === 'offered' ? t('offerte', 'free') : t('payée', 'paid')})` : t('Aucun abonnement : formule selon le calendrier de lancement.', 'No subscription: plan follows the launch schedule.')}>
        <div className="flex flex-wrap items-end gap-3">
          <Select label={t('Formule à offrir', 'Plan to give')} value={plan} onChange={(e) => setPlan(e.target.value as PlanId)} options={PLAN_IDS.map((p) => ({ value: p, label: PLANS[p].name }))} />
          <Input label={t('Durée (mois)', 'Duration (months)')} type="number" min={1} max={36} value={months} onChange={(e) => setMonths(e.target.value)} wrapClass="w-32" />
          <Button variant="primary" loading={offer.isPending} onClick={() => offer.mutate(undefined, { onSuccess: () => done(t('Formule offerte', 'Plan given')), onError: (e) => toast.error(e) })}>
            {t('Offrir', 'Give')}
          </Button>
          <Button onClick={() => setManual(true)}>{t('Paiement manuel', 'Manual payment')}</Button>
          {data.payments.some((p) => p.status !== 'paid') && (
            <Button onClick={() => setRetrying(true)}>
              {t('Relancer pour son abonnement', 'Remind about the subscription')}
            </Button>
          )}
          {data.subscription && (
            <Button variant="danger" loading={revoke.isPending} onClick={() => revoke.mutate(undefined, { onSuccess: () => done(t('Abonnement retiré', 'Subscription removed')), onError: (e) => toast.error(e) })}>
              {t('Retirer l’abonnement', 'Remove the subscription')}
            </Button>
          )}
        </div>
      </Card>

      <Card title={t('Options et accès', 'Options and access')}>
        <div className="space-y-3">
          <Switch label={t('Paiements en ligne (Mobile Money sur ses boutiques)', 'Online payments (Mobile Money on their stores)')} checked={!!features.onlinePayments} onChange={(v) => setFeature('onlinePayments', v)} />
          <Switch label={t('Payer son abonnement en ligne', 'Pay the subscription online')} checked={!!features.billing} onChange={(v) => setFeature('billing', v)} />
          <Switch label={t('Importer des produits par lien (AliExpress, Amazon, boutiques)', 'Import products by link (AliExpress, Amazon, stores)')} checked={!!features.urlImport} onChange={(v) => setFeature('urlImport', v)} />
          <Switch label={t('Panier : plusieurs produits par commande (en observation)', 'Cart: several products per order (under observation)')} checked={!!features.cart} onChange={(v) => setFeature('cart', v)} />
          <Switch label={t('Site de la boutique en bêta : accueil en sections, logo', 'Store site beta: home page in sections, logo')} checked={!!features.siteBuilder} onChange={(v) => setFeature('siteBuilder', v)} />
          <Switch label={t('Billetterie : créer une boutique Événements et vendre des billets (option payante)', 'Ticketing: create an Events store and sell tickets (paid option)')} checked={!!features.ticketing} onChange={(v) => setFeature('ticketing', v)} />
          <Switch
            label={t('Compte suspendu (connexion refusée)', 'Account suspended (login refused)')}
            checked={!!u.disabledAt}
            onChange={(v) => patch.mutate({ disabled: v }, { onSuccess: () => done(v ? t('Compte suspendu', 'Account suspended') : t('Compte réactivé', 'Account reactivated')), onError: (e) => toast.error(e) })}
          />
        </div>
      </Card>

      <Card title={`${t('Boutiques', 'Stores')} (${data.stores.length})`}>
        <ul className="divide-y divide-line text-sm">
          {data.stores.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 py-2.5">
              <Link to={`/stores/${s.id}`} className="font-medium hover:underline">
                {s.name}
              </Link>
              <span className="text-muted">/{s.slug}</span>
              <StatusBadge status={s.status} />
              <Badge>{s.role}</Badge>
              <div className="flex-1" />
              {s.status !== 'active' && (
                <Button size="sm" onClick={() => storeStatus.mutate({ id: s.id, status: 'active' }, { onSuccess: () => done(t('Boutique rouverte', 'Store reopened')) })}>
                  {t('Rouvrir', 'Reopen')}
                </Button>
              )}
              {s.status === 'active' && (
                <Button size="sm" onClick={() => storeStatus.mutate({ id: s.id, status: 'paused' }, { onSuccess: () => done(t('Boutique en pause', 'Store paused')) })}>
                  {t('Pause', 'Pause')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>

      {data.payments.length > 0 && (
        <Card title={t('Paiements d’abonnement', 'Subscription payments')}>
          <ul className="divide-y divide-line text-sm">
            {data.payments.map((p) => (
              <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  {p.plan} · {p.months} {t('mois', 'mo')} · {p.method ?? p.provider}
                </span>
                <span className="tabular">{fmt(p.amount)} F</span>
                <span className="text-muted">{fdate(p.createdAt, true)}</span>
                <Badge tone={p.status === 'paid' ? 'green' : p.status === 'failed' ? 'red' : 'neutral'}>{p.status === 'paid' ? t('payé', 'paid') : p.status === 'failed' ? t('échoué', 'failed') : t('en attente', 'pending')}</Badge>
                {p.status === 'failed' && p.error && <span className="w-full text-[12px] text-red-700 dark:text-red-300">{p.error}</span>}
                {p.note && <span className="w-full text-[12px] text-muted">{p.note}</span>}
                {p.status === 'paid' && (
                  <span className="flex w-full flex-wrap gap-2">
                    {p.proofKey && (
                      <Button size="sm" variant="ghost" onClick={() => openProof(p.id)}>
                        {t('Voir la capture', 'See screenshot')}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" loading={invoice.isPending && invoice.variables === p.id} onClick={() => invoice.mutate(p.id, { onSuccess: (r) => toast.success(t(`Facture envoyée à ${r.email}`, `Invoice sent to ${r.email}`)), onError: (e) => toast.error(e) })}>
                      {t('Renvoyer la facture', 'Resend invoice')}
                    </Button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {editing && <EditUserDialog user={u} onClose={() => setEditing(false)} onSaved={(msg) => (setEditing(false), done(msg))} />}
      {retrying && <RetryDialog user={u} onClose={() => setRetrying(false)} />}
      {manual && <ManualPaymentDialog user={u} onClose={() => setManual(false)} onSaved={(msg) => (setManual(false), done(msg))} />}
    </div>
  )
}


function EditUserDialog({ user, onClose, onSaved }: { user: Detail['user']; onClose: () => void; onSaved: (msg: string) => void }) {
  const toast = useToast()
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone ?? '', country: user.country ?? '' })
  const [notify, setNotify] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const save = useMutation({ mutationFn: (body: unknown) => api.patch(`/admin/users/${user.id}`, body) })
  const emailChanged = form.email.trim().toLowerCase() !== user.email
  const submit = () => {
    const next: Record<string, string> = {}
    if (form.name.trim().length < 2) next.name = t('2 caractères minimum', 'At least 2 characters')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = t('Adresse email invalide', 'Invalid email address')
    setErrors(next)
    if (Object.keys(next).length) return
    save.mutate(
      { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() || null, country: form.country || null, ...(emailChanged ? { notifyEmail: notify } : {}) },
      {
        onSuccess: () => onSaved(t('Compte mis à jour', 'Account updated')),
        onError: (e) => {
          if (e instanceof ApiError && e.code === 'email_taken') setErrors({ email: e.message })
          else if (e instanceof ApiError && e.fieldErrors && Object.keys(e.fieldErrors).length) setErrors(e.fieldErrors)
          else toast.error(e)
        },
      },
    )
  }
  return (
    <Dialog
      open
      onClose={onClose}
      title={t(`Modifier le compte de ${user.name}`, `Edit ${user.name}’s account`)}
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            {t('Annuler', 'Cancel')}
          </Button>
          <Button variant="primary" onClick={submit} loading={save.isPending}>
            {t('Enregistrer', 'Save')}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Input label={t('Nom complet', 'Full name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
        <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} hint={t('Le compte se connectera avec cette adresse.', 'The account will sign in with this address.')} />
        {emailChanged && <Switch checked={notify} onChange={setNotify} label={t('Prévenir l’ancienne adresse par email', 'Notify the old address by email')} description={t('Recommandé : le vendeur sait que son adresse a changé.', 'Recommended: the seller knows their address changed.')} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('Téléphone', 'Phone')} optional type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
          <Select label={t('Pays', 'Country')} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} options={[{ value: '', label: t('Non renseigné', 'Not set') }, ...COUNTRIES.map((c) => ({ value: c.code, label: c.name }))]} />
        </div>
      </div>
    </Dialog>
  )
}

type Delivery = { id: number; subject: string; status: 'sent' | 'failed'; error: string | null; createdAt: string }

/**
 * Seller locked out (forgotten password, email not received): send the reset link by email, or copy it to send
 * by WhatsApp, and see whether the last emails to this address left or why they failed.
 */
function AccountAccess({ userId, email }: { userId: number; email: string }) {
  const toast = useToast()
  const qc = useQueryClient()
  const emails = useQuery({ queryKey: ['admin', 'user', String(userId), 'emails'], queryFn: () => api.get<{ items: Delivery[] }>(`/admin/users/${userId}/emails`) })
  const send = useMutation({ mutationFn: () => api.post<{ email: string }>(`/admin/users/${userId}/password-link`) })
  const copy = useMutation({ mutationFn: () => api.post<{ url: string; minutes: number }>(`/admin/users/${userId}/password-link/copy`) })
  const refresh = () => void qc.invalidateQueries({ queryKey: ['admin', 'user', String(userId), 'emails'] })
  return (
    <Card
      title={t('Accès au compte', 'Account access')}
      description={t(
        'Vendeur qui n’arrive plus à se connecter : envoie-lui un lien pour choisir un nouveau mot de passe. Tu ne vois jamais son mot de passe. Le lien sert une seule fois, il est valable 30 minutes, et un nouveau lien annule le précédent.',
        'Seller who cannot sign in: send a link to choose a new password. You never see the password. The link works once, for 30 minutes, and a new link cancels the previous one.',
      )}
    >
      <div className="flex flex-wrap gap-2">
        <Button size="sm" loading={send.isPending} onClick={() => send.mutate(undefined, { onSuccess: (r) => (toast.success(t(`Email envoyé à ${r.email}`, `Email sent to ${r.email}`)), refresh()), onError: (e) => (toast.error(e), refresh()) })}>
          <KeyRound className="size-4" /> {t('Envoyer le lien par email', 'Send the link by email')}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          loading={copy.isPending}
          onClick={() =>
            copy.mutate(undefined, {
              onSuccess: async (r) => {
                const text = t(
                  `Bonjour, voici votre lien pour choisir un nouveau mot de passe Zuri (valable ${r.minutes} minutes, une seule fois) : ${r.url}`,
                  `Hello, here is your link to choose a new Zuri password (valid for ${r.minutes} minutes, once): ${r.url}`,
                )
                try {
                  await navigator.clipboard.writeText(text)
                  toast.success(t('Message copié : colle-le dans WhatsApp', 'Message copied: paste it in WhatsApp'))
                } catch {
                  window.prompt(t('Copie ce message :', 'Copy this message:'), text)
                }
              },
              onError: (e) => toast.error(e),
            })
          }
        >
          <Copy className="size-4" /> {t('Copier le lien (WhatsApp)', 'Copy the link (WhatsApp)')}
        </Button>
      </div>
      <p className="mt-4 text-sm font-medium">{t(`Derniers emails envoyés à ${email}`, `Last emails sent to ${email}`)}</p>
      {emails.isPending ? (
        <Skeleton className="mt-2 h-16 rounded-lg" />
      ) : !emails.data?.items.length ? (
        <p className="mt-1 text-[13px] text-muted">{t('Aucun email envoyé à cette adresse.', 'No email sent to this address.')}</p>
      ) : (
        <ul className="mt-2 divide-y divide-line rounded-lg border border-line text-sm">
          {emails.data.items.map((d) => (
            <li key={d.id} className="flex items-start justify-between gap-3 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate">{d.subject}</p>
                {d.error && <p className="mt-0.5 text-[12px] text-muted">{d.error}</p>}
              </div>
              <div className="shrink-0 text-right">
                <Badge tone={d.status === 'sent' ? 'green' : 'red'}>{d.status === 'sent' ? t('Parti', 'Sent') : t('Échec', 'Failed')}</Badge>
                <p className="mt-0.5 text-[12px] text-muted">{ago(d.createdAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
