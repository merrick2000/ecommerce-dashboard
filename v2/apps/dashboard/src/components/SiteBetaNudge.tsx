/**
 * Announcement of the store site beta on the dashboard home: shown to accounts opened to the beta whose
 * site is not published yet. Closing it hides it for good on this device.
 */
import { PanelsTopLeft, X } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Badge, buttonClass } from '@/components/ui'
import { useCan, useMe, useStoreId } from '@/hooks/auth'
import { api } from '@/lib/api'
import { readLocal, writeLocal } from '@/lib/storage'
import { t } from '@/lib/i18n'

export function SiteBetaNudge() {
  const storeId = useStoreId()
  const { data: me } = useMe()
  const canEdit = useCan('store.settings')
  const key = `site-beta-nudge:${storeId}`
  const [closed, setClosed] = useState(() => readLocal(key) === '1')
  const open = !!me?.features.siteBuilder && canEdit && !closed
  const site = useQuery({ queryKey: ['store', storeId, 'site'], queryFn: () => api.get<{ published: unknown | null }>(`/stores/${storeId}/site`), enabled: open, retry: false, staleTime: 60_000 })
  if (!open || !site.data || site.data.published) return null
  return (
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-accent/40 bg-accent/5 px-4 py-3" role="status">
      <PanelsTopLeft className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
      <div className="min-w-0 flex-1 text-sm">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {t('Nouveau : le site de votre boutique', 'New: your store website')} <Badge tone="amber">{t('Bêta', 'Beta')}</Badge>
        </p>
        <p className="mt-0.5 text-muted">{t('Une vraie page d’accueil avec diaporama, vidéo et histoire de votre marque, des pages (à propos, livraison…), un menu et votre logo. Vous préparez tout en brouillon, vos clients ne voient rien avant la publication.', 'A real home page with slideshow, video and your brand story, pages (about, delivery…), a menu and your logo. You prepare everything as a draft, customers see nothing before you publish.')}</p>
        <Link to={`/stores/${storeId}/site`} className={`${buttonClass('primary', 'sm')} mt-2`}>
          {t('Créer mon site', 'Build my site')}
        </Link>
      </div>
      <button
        type="button"
        onClick={() => {
          writeLocal(key, '1')
          setClosed(true)
        }}
        className="rounded-lg p-1 text-muted hover:bg-line/50 hover:text-fg"
        aria-label={t('Fermer', 'Close')}
      >
        <X className="size-4" />
      </button>
    </div>
  )
}
