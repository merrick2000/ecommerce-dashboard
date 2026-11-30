/**
 * Sélecteur de langue FR / EN : change l'interface tout de suite, et la mémorise sur le compte si la
 * personne est connectée (elle la retrouve sur ses autres appareils).
 */
import { useQueryClient } from '@tanstack/react-query'
import { meKey } from '@/hooks/auth'
import { cx } from '@/components/ui'
import { request } from '@/lib/api'
import { setLang, t, useLang, type Lang } from '@/lib/i18n'
import type { Me } from '@zuri/shared'

export function LangSwitch({ className, compact = false }: { className?: string; compact?: boolean }) {
  const lang = useLang()
  const qc = useQueryClient()
  const choose = (next: Lang) => {
    if (next === lang) return
    setLang(next)
    const me = qc.getQueryData<Me | null>(meKey)
    if (me) {
      qc.setQueryData(meKey, { ...me, uiLocale: next })
      void request('/auth/me', { method: 'PATCH', body: { uiLocale: next } }).catch(() => undefined)
    }
  }
  return (
    <div role="radiogroup" aria-label={t('Langue', 'Language')} className={cx('inline-flex rounded-lg border border-line bg-surface-2 p-0.5 text-[12px] font-semibold', className)}>
      {(['fr', 'en'] as const).map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={lang === l}
          onClick={() => choose(l)}
          title={l === 'fr' ? 'Français' : 'English'}
          className={cx('rounded-md uppercase transition-colors', compact ? 'px-1.5 py-1' : 'px-2 py-1', lang === l ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg')}
        >
          {l}
        </button>
      ))}
    </div>
  )
}
