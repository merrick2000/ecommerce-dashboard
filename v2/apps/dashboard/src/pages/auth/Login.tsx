import { loginSchema } from '@zuri/shared'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { Button, Input } from '@/components/ui'
import { useLogin, useMe } from '@/hooks/auth'
import { errorMessage } from '@/lib/api'
import { validate, type Errors } from '@/lib/form'
import { AuthLayout } from './AuthLayout'
import { GOOGLE_ERRORS, GoogleButton } from './GoogleButton'
import { t } from '@/lib/i18n'

/** N'accepte que des chemins internes pour ?next= (pas de redirection ouverte). */
const safeNext = (n: string | null) => (n && n.startsWith('/') && !n.startsWith('//') ? n : '/')

export default function Login() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { data: me } = useMe()
  const login = useLogin()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const next = safeNext(params.get('next'))
  const googleError = GOOGLE_ERRORS[params.get('error') ?? '']

  if (me) return <Navigate to={next} replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = validate(loginSchema, form)
    if (v.errors) return setErrors(v.errors)
    setErrors({})
    login.mutate(v.data, { onSuccess: () => navigate(next, { replace: true }) })
  }

  return (
    <AuthLayout
      title={t('Connexion', 'Sign in')}
      subtitle={t('Accédez à votre espace vendeur.', 'Access your seller dashboard.')}
      footer={
        <>
          {t('Pas encore de compte ?', 'No account yet?')}{' '}
          <Link to="/register" className="font-medium text-accent hover:underline">
            {t('Créer ma boutique', 'Create my store')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {googleError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {googleError}
          </p>
        )}
        <GoogleButton next={next} />
        <Input label="Email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} autoFocus />
        <Input label={t('Mot de passe', 'Password')} type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={errors.password} />
        <div className="-mt-2 flex justify-end">
          <Link to={`/forgot-password${form.email ? `?email=${encodeURIComponent(form.email)}` : ''}`} className="text-sm font-medium text-accent hover:underline">
            {t('Mot de passe oublié ?', 'Forgot password?')}
          </Link>
        </div>
        {login.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {errorMessage(login.error)}
          </p>
        )}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={login.isPending}>
          {t('Se connecter', 'Sign in')}
        </Button>
      </form>
    </AuthLayout>
  )
}
