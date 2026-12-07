import { RefreshCw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui'
import { t } from '@/lib/i18n'

declare const __BUILD_ID__: string

const CHECK_EVERY_MS = 5 * 60_000

/** Asks the server which build is live; null when unknown (offline, local dev). */
async function liveBuildId(): Promise<string | null> {
  try {
    const res = await fetch('/version.json', { cache: 'no-store' })
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) return null
    return ((await res.json()) as { id?: string }).id ?? null
  } catch {
    return null
  }
}

/**
 * A new version was deployed while the dashboard was open: a small card offers to reload.
 * Checked every 5 minutes and whenever the tab comes back to the foreground.
 */
export function UpdateNotice() {
  const [available, setAvailable] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (import.meta.env.DEV) return
    let stopped = false
    const check = async () => {
      if (document.visibilityState !== 'visible') return
      const id = await liveBuildId()
      if (!stopped && id && id !== __BUILD_ID__) setAvailable(true)
    }
    const timer = window.setInterval(() => void check(), CHECK_EVERY_MS)
    document.addEventListener('visibilitychange', check)
    void check()
    return () => {
      stopped = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  if (!available || dismissed) return null
  return (
    <div className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center lg:inset-x-auto lg:right-5 lg:bottom-5" role="status" aria-live="polite">
      <div className="flex w-full max-w-sm items-center gap-3 rounded-xl border border-line bg-surface p-3 shadow-lg">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
          <RefreshCw className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{t('Nouvelle version disponible', 'New version available')}</p>
          <p className="text-xs text-muted">{t('Recharge pour profiter des dernières améliorations.', 'Reload to get the latest improvements.')}</p>
        </div>
        <Button size="sm" variant="primary" onClick={() => window.location.reload()}>
          {t('Recharger', 'Reload')}
        </Button>
        <button type="button" onClick={() => setDismissed(true)} className="-mr-1 rounded-md p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label={t('Plus tard', 'Later')}>
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}
