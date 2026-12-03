import { BellRing, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink } from 'react-router'
import { useToast } from '@/components/Toast'
import { Button } from '@/components/ui'
import { errorMessage } from '@/lib/api'
import { enablePush, getPushState, type PushState } from '@/lib/push'
import { playSound } from '@/lib/sound'
import { readLocal, writeLocal } from '@/lib/storage'
import { t } from '@/lib/i18n'

const DISMISS_KEY = 'zuri:notif-banner-dismissed'
const DISMISS_DAYS = 3

/**
 * Incite à activer les notifications sur cet appareil tant qu'elles ne le sont pas :
 * sans elles, une vente peut attendre des heures avant d'être appelée.
 * Masquable 3 jours ; revient ensuite tant que ce n'est pas fait.
 */
export function EnableNotificationsBanner({ settingsHref }: { settingsHref: string }) {
  const toast = useToast()
  const [state, setState] = useState<PushState | null>(null)
  const [busy, setBusy] = useState(false)
  const [hidden, setHidden] = useState(() => {
    const at = Number(readLocal(DISMISS_KEY) ?? 0)
    return at > 0 && Date.now() - at < DISMISS_DAYS * 86400_000
  })

  useEffect(() => {
    void getPushState().then(setState)
  }, [])

  if (hidden || (state !== 'off' && state !== 'ios-needs-install')) return null

  const dismiss = () => {
    writeLocal(DISMISS_KEY, String(Date.now()))
    setHidden(true)
  }
  const enable = async () => {
    setBusy(true)
    try {
      const s = await enablePush()
      setState(s)
      if (s === 'on') {
        toast.success(t('Notifications activées : tu seras prévenu à chaque vente', 'Notifications on: you will be alerted for every sale'))
        playSound()
      } else if (s === 'denied') toast.error(t('Notifications bloquées par le navigateur. Autorise-les dans les réglages du site, puis réessaie.', 'Notifications are blocked by your browser. Allow them in the site settings, then try again.'))
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-accent/40 bg-accent-soft px-3.5 py-3 sm:px-4">
      <span className="mt-0.5 hidden size-8 shrink-0 sm:flex items-center justify-center rounded-full bg-accent/15 text-accent">
        <BellRing className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{t('Active les notifications pour ne rater aucune vente', 'Turn on notifications so you never miss a sale')}</p>
        <p className="mt-0.5 hidden text-[13px] text-muted sm:block">
          {state === 'ios-needs-install'
            ? t('Sur iPhone : ajoute Zuri à l’écran d’accueil (Partager, puis Sur l’écran d’accueil), ouvre-le depuis l’icône et active ici.', 'On iPhone: add Zuri to your Home Screen (Share, then Add to Home Screen), open it from the icon and turn them on here.')
            : t('Ton téléphone ou ton PC sonne dès qu’un client commande, même quand Zuri est fermé. Tu peux aussi recevoir les ventes par email ou Telegram.', 'Your phone or computer rings as soon as a customer orders, even when Zuri is closed. You can also get sales by email or Telegram.')}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {state === 'off' && (
            <Button size="sm" variant="primary" onClick={enable} loading={busy}>
              {t('Activer sur cet appareil', 'Turn on for this device')}
            </Button>
          )}
          <NavLink to={settingsHref} className="text-[13px] font-medium text-accent hover:underline">
            {t('Tous les réglages', 'All settings')}
          </NavLink>
        </div>
      </div>
      <button type="button" onClick={dismiss} className="rounded-full p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label={t('Masquer', 'Hide')}>
        <X className="size-4" />
      </button>
    </div>
  )
}
