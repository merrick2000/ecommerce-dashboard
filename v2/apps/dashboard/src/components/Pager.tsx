/** Page links under a long list (dashboard and super admin): previous, "Page x / y · total", next. */
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './ui'
import { t } from '@/lib/i18n'

export function Pager({ page, pageSize, total, onPage, unit }: { page: number; pageSize: number; total: number; onPage: (p: number) => void; /** Counted item, e.g. t('messages', 'messages'). */ unit?: string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages <= 1) return null
  const go = (p: number) => {
    onPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <nav className="mt-4 flex items-center justify-center gap-3" aria-label={t('Pagination', 'Pagination')}>
      <Button size="sm" disabled={page <= 1} onClick={() => go(page - 1)} aria-label={t('Page précédente', 'Previous page')}>
        <ChevronLeft className="size-4" />
      </Button>
      <span className="text-sm text-muted">
        {t('Page', 'Page')} {page} / {pages}
        {unit ? ` · ${total} ${unit}` : ''}
      </span>
      <Button size="sm" disabled={page >= pages} onClick={() => go(page + 1)} aria-label={t('Page suivante', 'Next page')}>
        <ChevronRight className="size-4" />
      </Button>
    </nav>
  )
}
