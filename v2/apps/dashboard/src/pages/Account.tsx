import { emailChangeSchema, passwordChangeSchema, profileUpdateSchema, type Me } from '@zuri/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Camera, CheckCircle2, KeyRound, Mail, Pencil, Trash2, UserRound } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { Badge, Button, Card, Input, Select, Skeleton } from '@/components/ui'
import { Logo } from '@/components/layout/Guards'
import { UserAvatar } from '@/components/UserAvatar'
import { useToast } from '@/components/Toast'
import { meKey, useMe } from '@/hooks/auth'
import { api } from '@/lib/api'
import { serverErrors, validate, type Errors } from '@/lib/form'
import { intlLocale, t } from '@/lib/i18n'
import { COUNTRIES } from '@/lib/labels'
import { LAST_STORE_KEY, readLocal } from '@/lib/storage'

export default function Account() {
  const { data: me } = useMe()
  const last = readLocal(LAST_STORE_KEY) ?? me?.stores[0]?.id
  const embedded = Boolean(useParams().storeId)
  return (
    <div className={embedded ? '' : 'min-h-dvh bg-bg'}>
      {!embedded && (
        <>
          <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-4 sm:px-6">
            <Logo />
            {last && (
              <Link to={`/stores/${last}`} className="flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
                <ArrowLeft className="size-4" /> <span className="hidden sm:inline">{t('Retour à ma boutique', 'Back to my store')}</span>
                <span className="sm:hidden">{t('Retour', 'Back')}</span>
              </Link>
            )}
          </header>
        </>
      )}
      <main className={embedded ? 'mx-auto max-w-3xl space-y-5' : 'mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6 sm:py-8'}>
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <UserRound className="size-6 text-accent" /> {t('Mon compte', 'My account')}
          </h1>
          <p className="mt-1 text-muted">{t('Vos informations personnelles, votre adresse de connexion et votre mot de passe.', 'Your personal details, your sign-in email and your password.')}</p>
        </div>
        {!me ? (
          <Skeleton className="h-96 rounded-xl" />
        ) : (
          <>
            <ProfileHeader me={me} />
            <ProfileCard me={me} />
            <EmailCard me={me} />
            <PasswordCard me={me} />
          </>
        )}
      </main>
    </div>
  )
}

function useSetMe() {
  const qc = useQueryClient()
  return (me: Me) => qc.setQueryData(meKey, me)
}

function ProfileHeader({ me }: { me: Me }) {
  const toast = useToast()
  const setMe = useSetMe()
  const input = useRef<HTMLInputElement>(null)
  const upload = useMutation({ mutationFn: (file: File) => api.upload<Me>('/auth/me/avatar', file) })
  const remove = useMutation({ mutationFn: () => api.del<Me>('/auth/me/avatar') })
  const since = new Date(me.createdAt).toLocaleDateString(intlLocale(), { month: 'long', year: 'numeric' })
  const pick = (file?: File) => {
    if (!file) return
    if (file.size > 8 * 1024 * 1024) return toast.error(t('Image trop lourde (8 Mo maximum).', 'Image too large (8 MB max).'))
    upload.mutate(file, { onSuccess: (m) => (setMe(m), toast.success(t('Photo mise à jour', 'Photo updated'))), onError: (e) => toast.error(e) })
  }
  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-line bg-surface p-5 text-center sm:flex-row sm:text-left">
      <div className="relative">
        <UserAvatar me={me} size="lg" />
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={upload.isPending}
          className="absolute -right-1 -bottom-1 flex size-9 items-center justify-center rounded-full border-2 border-surface bg-fg text-surface shadow-sm transition hover:opacity-90 disabled:opacity-60"
          aria-label={t('Changer la photo', 'Change photo')}
          title={t('Changer la photo', 'Change photo')}
        >
          <Camera className="size-4" />
        </button>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => (pick(e.target.files?.[0]), (e.target.value = ''))} />
      </div>
      <div className="w-full min-w-0 sm:w-auto sm:flex-1">
        <p className="truncate text-lg font-semibold">{me.name}</p>
        <p className="truncate text-sm text-muted">{me.email}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
          <Badge tone="neutral">{t(`Membre depuis ${since}`, `Member since ${since}`)}</Badge>
          {me.googleLinked && <Badge tone="green">{t('Connexion Google reliée', 'Google sign-in linked')}</Badge>}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" onClick={() => input.current?.click()} loading={upload.isPending}>
          {me.avatarUrl ? t('Changer la photo', 'Change photo') : t('Ajouter une photo', 'Add a photo')}
        </Button>
        {me.avatarUrl && (
          <Button size="sm" variant="ghost" onClick={() => remove.mutate(undefined, { onSuccess: (m) => (setMe(m), toast.success(t('Photo retirée', 'Photo removed'))), onError: (e) => toast.error(e) })} loading={remove.isPending} aria-label={t('Retirer la photo', 'Remove photo')}>
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>
    </section>
  )
}

function ProfileCard({ me }: { me: Me }) {
  const toast = useToast()
  const setMe = useSetMe()
  const [form, setForm] = useState({ name: me.name, phone: me.phone ?? '', country: me.country ?? '' })
  const [errors, setErrors] = useState<Errors>({})
  useEffect(() => setForm({ name: me.name, phone: me.phone ?? '', country: me.country ?? '' }), [me.name, me.phone, me.country])
  const save = useMutation({ mutationFn: (body: unknown) => api.patch<Me>('/auth/me', body) })
  const dirty = form.name !== me.name || form.phone !== (me.phone ?? '') || form.country !== (me.country ?? '')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const body = { name: form.name, phone: form.phone.trim() || null, country: form.country || null }
    const r = validate(profileUpdateSchema, body)
    if (r.errors) return setErrors(r.errors)
    setErrors({})
    save.mutate(r.data, { onSuccess: (m) => (setMe(m), toast.success(t('Informations enregistrées', 'Details saved'))), onError: (err) => setErrors(serverErrors(err) ?? (toast.error(err), {})) })
  }
  return (
    <Card title={t('Informations personnelles', 'Personal details')} description={t('Votre nom apparaît auprès de votre équipe et dans les emails que Zuri vous envoie.', 'Your name is shown to your team and in the emails Zuri sends you.')}>
      <form onSubmit={submit} className="space-y-4">
        <Input label={t('Nom complet', 'Full name')} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('Téléphone ou WhatsApp', 'Phone or WhatsApp')} optional type="tel" inputMode="tel" autoComplete="tel" placeholder="+229 01 23 45 67" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
          <Select
            label={t('Pays', 'Country')}
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            options={[{ value: '', label: t('Non renseigné', 'Not set') }, ...COUNTRIES.map((c) => ({ value: c.code, label: c.name }))]}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="primary" loading={save.isPending} disabled={!dirty} className="w-full sm:w-auto">
            {t('Enregistrer', 'Save')}
          </Button>
        </div>
      </form>
    </Card>
  )
}

function EmailCard({ me }: { me: Me }) {
  const toast = useToast()
  const qc = useQueryClient()
  const [step, setStep] = useState<'view' | 'edit' | 'code'>('view')
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState<{ email: string; ticket: string } | null>(null)
  const [code, setCode] = useState('')
  const send = useMutation({ mutationFn: (body: unknown) => api.post<{ email: string; ticket: string }>('/auth/me/email/code', body) })
  const verify = useMutation({ mutationFn: (body: unknown) => api.post<{ email: string }>('/auth/me/email/verify', body) })
  const needsPassword = !me.googleLinked
  const cancel = () => (setStep('view'), setForm({ email: '', password: '' }), setErrors({}), setPending(null), setCode(''))
  const sendCode = (body: { email: string; password?: string }) =>
    send.mutate(body, {
      onSuccess: (x) => (setPending({ email: x.email, ticket: x.ticket }), setCode(''), setErrors({}), setStep('code')),
      onError: (err) => {
        const c = (err as { code?: string }).code
        if (c === 'bad_password') setErrors({ password: t('Mot de passe incorrect', 'Wrong password') })
        else if (c === 'email_taken' || c === 'same_email') setErrors({ email: (err as Error).message })
        else setErrors(serverErrors(err) ?? (toast.error(err), {}))
      },
    })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const r = validate(emailChangeSchema, { email: form.email, password: form.password || undefined })
    if (r.errors) return setErrors(r.errors)
    if (needsPassword && !form.password) return setErrors({ password: t('Entrez votre mot de passe actuel', 'Enter your current password') })
    setErrors({})
    sendCode(r.data)
  }
  const confirm = (e: FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(code.trim())) return setErrors({ code: t('Entrez les 6 chiffres reçus', 'Enter the 6 digits you received') })
    verify.mutate(
      { ticket: pending!.ticket, code: code.trim() },
      {
        onSuccess: (x) => {
          void qc.invalidateQueries({ queryKey: meKey })
          toast.success(t(`Adresse mise à jour : ${x.email}`, `Address updated: ${x.email}`))
          cancel()
        },
        onError: (err) => {
          const c = (err as { code?: string }).code
          if (c === 'email_otp_wrong') setErrors({ code: t('Code incorrect, vérifiez les 6 chiffres', 'Wrong code, check the 6 digits') })
          else if (c === 'email_otp_expired' || c === 'email_otp_locked' || c === 'email_otp_invalid') setErrors({ code: (err as Error).message })
          else setErrors(serverErrors(err) ?? (toast.error(err), {}))
        },
      },
    )
  }
  return (
    <Card title={t('Adresse email', 'Email address')} description={t('C’est l’adresse avec laquelle vous vous connectez et où vous recevez les emails de Zuri.', 'This is the address you sign in with and where Zuri emails you.')}>
      <div className="flex items-center gap-3 rounded-lg bg-surface-2 px-3 py-2.5">
        <Mail className="size-4 shrink-0 text-muted" />
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{me.email}</span>
        {step === 'view' ? (
          <button
            type="button"
            onClick={() => setStep('edit')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[13px] font-medium hover:border-accent hover:text-accent"
            aria-label={t('Modifier l’adresse email', 'Edit the email address')}
          >
            <Pencil className="size-3.5" /> <span className="hidden sm:inline">{t('Modifier', 'Edit')}</span>
          </button>
        ) : (
          <Badge tone="green">{t('Actuelle', 'Current')}</Badge>
        )}
      </div>

      {step === 'edit' && (
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div className={needsPassword ? 'grid gap-4 sm:grid-cols-2' : ''}>
            <Input label={t('Nouvelle adresse email', 'New email address')} type="email" autoComplete="email" inputMode="email" autoFocus value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
            {needsPassword && <Input label={t('Mot de passe actuel', 'Current password')} type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />}
          </div>
          <p className="text-[13px] text-muted">{t('Vous allez recevoir un code à 6 chiffres sur la nouvelle adresse. Votre adresse change seulement après avoir saisi ce code.', 'You will get a 6-digit code at the new address. Your address only changes once you enter that code.')}</p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={cancel}>
              {t('Annuler', 'Cancel')}
            </Button>
            <Button type="submit" variant="primary" loading={send.isPending} disabled={!form.email}>
              {t('Recevoir le code', 'Get the code')}
            </Button>
          </div>
        </form>
      )}

      {step === 'code' && pending && (
        <form onSubmit={confirm} className="mt-4 space-y-4">
          <div className="flex gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
            <p>
              {t('Code envoyé à', 'Code sent to')} <strong className="break-all">{pending.email}</strong>. {t('Il est valable 15 minutes. Pensez à regarder dans les spams.', 'It is valid for 15 minutes. Check your spam folder too.')}
            </p>
          </div>
          <Input
            label={t('Code reçu par email', 'Code received by email')}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            placeholder="123456"
            maxLength={6}
            className="text-center font-mono text-xl tracking-[0.5em]"
            error={errors.code}
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
              <button type="button" onClick={() => sendCode({ email: pending.email, password: form.password || undefined })} disabled={send.isPending} className="font-medium text-accent hover:underline disabled:opacity-50">
                {t('Renvoyer le code', 'Resend the code')}
              </button>
              <button type="button" onClick={() => (setStep('edit'), setErrors({}))} className="font-medium text-muted hover:text-fg">
                {t('Changer d’adresse', 'Use another address')}
              </button>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="ghost" onClick={cancel}>
                {t('Annuler', 'Cancel')}
              </Button>
              <Button type="submit" variant="primary" loading={verify.isPending} disabled={code.length !== 6}>
                {t('Confirmer', 'Confirm')}
              </Button>
            </div>
          </div>
        </form>
      )}
    </Card>
  )
}

function PasswordCard({ me }: { me: Me }) {
  const toast = useToast()
  const [form, setForm] = useState({ current: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [linkSent, setLinkSent] = useState(false)
  const change = useMutation({ mutationFn: (body: unknown) => api.post('/auth/me/password', body) })
  const link = useMutation({ mutationFn: () => api.post('/auth/me/password/link', {}) })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const r = validate(passwordChangeSchema, { current: form.current, password: form.password })
    if (r.errors) return setErrors(r.errors)
    if (!form.current) return setErrors({ current: t('Entrez votre mot de passe actuel', 'Enter your current password') })
    if (form.password !== form.confirm) return setErrors({ confirm: t('Les deux mots de passe ne sont pas identiques', 'The two passwords do not match') })
    setErrors({})
    change.mutate(r.data, {
      onSuccess: () => (setForm({ current: '', password: '', confirm: '' }), toast.success(t('Mot de passe modifié. Vos autres appareils ont été déconnectés.', 'Password changed. Your other devices were signed out.'))),
      onError: (err) => {
        const code = (err as { code?: string }).code
        if (code === 'bad_password') setErrors({ current: t('Mot de passe incorrect', 'Wrong password') })
        else if (code === 'same_password') setErrors({ password: (err as Error).message })
        else setErrors(serverErrors(err) ?? (toast.error(err), {}))
      },
    })
  }
  const sendLink = () => link.mutate(undefined, { onSuccess: () => setLinkSent(true), onError: (e) => toast.error(e) })
  return (
    <Card title={t('Mot de passe', 'Password')} description={t('Changer de mot de passe déconnecte vos autres appareils. Vous recevez un email de sécurité.', 'Changing your password signs out your other devices. You get a security email.')}>
      <form onSubmit={submit} className="space-y-4">
        <Input label={t('Mot de passe actuel', 'Current password')} type="password" autoComplete="current-password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} error={errors.current} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('Nouveau mot de passe', 'New password')} type="password" autoComplete="new-password" hint={t('10 caractères minimum', 'At least 10 characters')} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
          <Input label={t('Confirmer', 'Confirm')} type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} error={errors.confirm} />
        </div>
        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          {linkSent ? (
            <p className="flex items-center gap-1.5 text-[13px] text-emerald-600">
              <CheckCircle2 className="size-4" /> {t(`Lien envoyé à ${me.email}`, `Link sent to ${me.email}`)}
            </p>
          ) : (
            <button type="button" onClick={sendLink} disabled={link.isPending} className="flex items-center justify-center gap-1.5 text-[13px] font-medium text-muted hover:text-fg sm:justify-start">
              <KeyRound className="size-4" />
              {me.googleLinked ? t('Vous vous connectez avec Google ? Recevoir un lien pour créer un mot de passe', 'Signing in with Google? Get a link to create a password') : t('Mot de passe oublié ? Recevoir un lien par email', 'Forgot it? Get a link by email')}
            </button>
          )}
          <Button type="submit" variant="primary" loading={change.isPending} disabled={!form.current || !form.password} className="w-full sm:w-auto">
            {t('Changer le mot de passe', 'Change password')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
