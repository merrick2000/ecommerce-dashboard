import { forgotPasswordSchema } from '@zuri/shared'
import { MailCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Button, ButtonLink, Input } from '@/components/ui'
import { useForgotPassword } from '@/hooks/auth'
import { errorMessage } from '@/lib/api'
import { validate, type Errors } from '@/lib/form'
import { t } from '@/lib/i18n'
import { AuthLayout } from './AuthLayout'

export default function ForgotPassword() {
  const [params] = useSearchParams()
  const forgot = useForgotPassword()
  const [email, setEmail] = useState(params.get('email') ?? '')
  const [errors, setErrors] = useState<Errors>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = validate(forgotPasswordSchema, { email })
    if (v.errors) return setErrors(v.errors)
    setErrors({})
    forgot.mutate(v.data)
  }

  if (forgot.isSuccess)
    return (
      <AuthLayout title={t('Vérifiez vos emails', 'Check your email')}>
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-accent/10">
            <MailCheck className="size-5 text-accent" />
          </div>
          <p className="text-sm text-muted">
            {t('Si un compte existe pour', 'If an account exists for')} <strong className="text-fg">{email.trim().toLowerCase()}</strong>, {t('vous allez recevoir un lien pour choisir un nouveau mot de passe. Il est valable 30 minutes.', 'you will get a link to choose a new password. It is valid for 30 minutes.')}
          </p>
          <p className="mt-3 text-xs text-muted">{t('Rien reçu après quelques minutes ? Regardez dans les spams, ou réessayez.', 'Nothing after a few minutes? Check your spam folder, or try again.')}</p>
          <ButtonLink to="/login" variant="primary" className="mt-5 w-full">
            {t('Retour à la connexion', 'Back to sign in')}
          </ButtonLink>
          <button type="button" onClick={() => forgot.reset()} className="mt-3 text-sm font-medium text-accent hover:underline">
            {t('Renvoyer un lien', 'Send another link')}
          </button>
        </div>
      </AuthLayout>
    )

  return (
    <AuthLayout
      title={t('Mot de passe oublié', 'Forgot password')}
      subtitle={t('Entrez l’email de votre compte : nous vous envoyons un lien pour en choisir un nouveau.', 'Enter your account email and we will send you a link to choose a new one.')}
      footer={
        <Link to="/login" className="font-medium text-accent hover:underline">
          {t('Retour à la connexion', 'Back to sign in')}
        </Link>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoFocus />
        {forgot.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {errorMessage(forgot.error)}
          </p>
        )}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={forgot.isPending}>
          {t('Envoyer le lien', 'Send the link')}
        </Button>
      </form>
    </AuthLayout>
  )
}
