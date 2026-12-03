import { useSearchParams } from 'react-router'
import { cx } from '@/components/ui'

/** Onglets d'une page, mémorisés dans l'adresse (?tab=…). Renvoie l'onglet actif et la barre d'onglets. */
export function usePageTabs<T extends string>(tabs: { id: T; label: string }[], ariaLabel: string) {
  const [params, setParams] = useSearchParams()
  const tab = (tabs.find((x) => x.id === params.get('tab'))?.id ?? tabs[0]?.id) as T
  const bar =
    tabs.length > 1 ? (
      <div className="scrollbar-none -mx-4 mb-5 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0" role="tablist" aria-label={ariaLabel}>
        <div className="flex w-max gap-1">
          {tabs.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              onClick={() => setParams({ tab: x.id }, { replace: true })}
              className={cx('relative px-3 py-3 text-sm font-medium whitespace-nowrap', tab === x.id ? 'text-fg' : 'text-muted hover:text-fg')}
            >
              {x.label}
              {tab === x.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent" />}
            </button>
          ))}
        </div>
      </div>
    ) : null
  return { tab, bar }
}
