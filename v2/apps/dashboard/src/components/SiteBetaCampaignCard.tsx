/**
 * Dashboard home card while sign-ups to the store site beta are open (24 hours): time left and a link to the
 * presentation page. Hidden once the seller has joined or when sign-ups close.
 */
import { Clock, PanelsTopLeft } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, buttonClass } from '@/components/ui'
import { useCan, useStoreId } from '@/hooks/auth'
import { t } from '@/lib/i18n'
import { useSiteBeta } from '@/hooks/siteBeta'

export function SiteBetaCampaignCard() {
  const storeId = useStoreId()
  const canEdit = useCan('store.settings')
  const { data } = useSiteBeta(canEdit)
  if (!data || data.joined || data.state !== 'open' || !data.closesAt) return null
  const left = Math.max(0, new Date(data.closesAt).getTime() - Date.now())
  const h = Math.floor(left / 3_600_000)
  const m = Math.floor((left % 3_600_000) / 60_000)
  return (
    <div className="mb-4 overflow-hidden rounded-2xl bg-[#1c1917] text-white" role="status">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <img src="/illustrations/site-beta/hero.svg" alt="" className="hidden w-40 shrink-0 rounded-xl sm:block" width={160} height={100} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            <PanelsTopLeft className="size-5 text-amber-400" aria-hidden />
            {t('Bêta du site de boutique', 'Store website beta')} <Badge tone="amber">{t('24 h seulement', '24h only')}</Badge>
          </p>
          <p className="mt-1 text-[14px] text-white/75">{t('Créez un vrai site pour votre boutique : page d’accueil, pages, menu, votre style. Les inscriptions ferment bientôt.', 'Build a real website for your store: home page, pages, menu, your style. Sign-ups close soon.')}</p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-amber-300">
            <Clock className="size-4" aria-hidden /> {t(`Encore ${h} h ${String(m).padStart(2, '0')} pour s’inscrire`, `${h}h ${String(m).padStart(2, '0')}m left to sign up`)}
          </p>
        </div>
        <Link to={`/stores/${storeId}/beta`} className={`${buttonClass('primary', 'md')} w-full shrink-0 sm:w-auto`}>
          {t('Découvrir la bêta', 'Discover the beta')}
        </Link>
      </div>
    </div>
  )
}
