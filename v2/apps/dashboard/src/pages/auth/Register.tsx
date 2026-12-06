import { registerSchema } from '@zuri/shared'
import { Lock } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Button, ButtonLink, Input } from '@/components/ui'
import { useMe, useRegister } from '@/hooks/auth'
import { ApiError, errorMessage } from '@/lib/api'
import { serverErrors, validate, type Errors } from '@/lib/form'
import { AuthLayout } from './AuthLayout'
import { GoogleButton } from './GoogleButton'
import { t } from '@/lib/i18n'

export default function Register() {
  const navigate = useNavigate()
  const { data: me } = useMe()
  const register = useRegister()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [errors, setErrors] = useState<Errors>({})
  // Lien de parrainage (…/register?ref=CODE) : code gardé en cookie, lu par l'API à l'inscription (email ou Google).
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref')?.trim().toUpperCase()
    if (!ref || !/^[A-Z0-9]{4,12}$/.test(ref)) return
    const base = ['zurisell.store', 'zurisell.dev'].find((d) => location.hostname.endsWith(d))
    const domain = base ? `;domain=.${base}` : ''
    document.cookie = `zuri_ref=${ref}${domain};path=/;max-age=7776000;samesite=lax${location.protocol === 'https:' ? ';secure' : ''}`
  }, [])

  if (me) return <Navigate to="/" replace />

  // Environnement de test uniquement : le compte est créé mais attend la validation d'un administrateur.
  const pending = register.error instanceof ApiError && register.error.code === 'account_pending'
  if (pending)
    return (
      <AuthLayout title={t('Compte en attente de validation', 'Account awaiting approval')}>
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-surface-2">
            <Lock className="size-5 text-muted" />
          </div>
          <p className="text-sm text-muted">{t('Ton compte est bien créé. Un administrateur doit le valider avant que tu puisses te connecter.', 'Your account has been created. An administrator must approve it before you can sign in.')}</p>
          <ButtonLink to="/login" variant="primary" className="mt-5 w-full">
            {t('Aller à la connexion', 'Go to sign in')}
          </ButtonLink>
        </div>
      </AuthLayout>
    )

  const closed = register.error instanceof ApiError && register.error.code === 'registration_closed'
  if (closed)
    return (
      <AuthLayout title={t('Inscriptions fermées', 'Sign-ups closed')}>
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-surface-2">
            <Lock className="size-5 text-muted" />
          </div>
          <p className="text-sm text-muted">{register.error?.message}. {t('Le compte principal existe déjà : connectez-vous avec ses identifiants.', 'The main account already exists: sign in with its credentials.')}</p>
          <ButtonLink to="/login" variant="primary" className="mt-5 w-full">
            {t('Aller à la connexion', 'Go to sign in')}
          </ButtonLink>
        </div>
      </AuthLayout>
    )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const from = new URLSearchParams(window.location.search).get('from')
    const payload = { ...form, phone: form.phone.trim() || undefined, source: from ? { from: from.slice(0, 200) } : undefined }
    const v = validate(registerSchema, payload)
    if (v.errors) return setErrors(v.errors)
    setErrors({})
    register.mutate(v.data, {
      onSuccess: () => navigate('/onboarding', { replace: true }),
      onError: (err) => setErrors(serverErrors(err) ?? {}),
    })
  }

  return (
    <AuthLayout
      title={t('Créer ma boutique', 'Create my store')}
      subtitle={t('Gratuit pour commencer. Votre boutique est en ligne en quelques minutes.', 'Free to start. Your store is online in minutes.')}
      footer={
        <>
          {t('Déjà un compte ?', 'Already have an account?')}{' '}
          <Link to="/login" className="font-medium text-accent hover:underline">
            {t('Se connecter', 'Sign in')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <GoogleButton label={t('S’inscrire avec Google', 'Sign up with Google')} />
        <Input label={t('Nom complet', 'Full name')} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} autoFocus />
        <Input label="Email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <Input label={t('Téléphone', 'Phone')} optional type="tel" autoComplete="tel" inputMode="tel" placeholder="+229 97 00 00 00" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
        <Input label={t('Mot de passe', 'Password')} type="password" autoComplete="new-password" hint={t('10 caractères minimum.', 'At least 10 characters.')} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
        {register.error && !serverErrors(register.error) && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {errorMessage(register.error)}
          </p>
        )}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={register.isPending}>
          {t('Créer mon compte', 'Create my account')}
        </Button>
      </form>
    </AuthLayout>
  )
}
