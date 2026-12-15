import { useQuery } from '@tanstack/react-query'
import { FileSpreadsheet, X } from 'lucide-react'
import { useState } from 'react'
import { ButtonLink } from '@/components/ui'
import { useCan, useCurrentStore, useStoreId } from '@/hooks/auth'
import { api } from '@/lib/api'
import { readLocal, writeLocal } from '@/lib/storage'
import { t } from '@/lib/i18n'

const DISMISS_DAYS = 14

/**
 * Cash on delivery stores without a linked Google Sheet: tells the owner their closers can work from a sheet
 * that stays in sync with the orders. Hidden 14 days when closed, gone once a sheet is linked.
 */
export function SheetsPromo() {
  const storeId = useStoreId()
  const { store } = useCurrentStore()
  const owner = useCan('integrations.manage')
  const key = `zuri:sheets-promo:${storeId}`
  const [hidden, setHidden] = useState(() => {
    const at = Number(readLocal(key) ?? 0)
    return at > 0 && Date.now() - at < DISMISS_DAYS * 86400_000
  })
  const physical = store?.kind !== 'digital'
  const { data } = useQuery({
    queryKey: ['sheets', storeId],
    queryFn: () => api.get<{ available: boolean; connected: boolean; spreadsheetId: string | null }>(`/stores/${storeId}/sheets`),
    enabled: owner && physical && !hidden,
    staleTime: 5 * 60_000,
  })
  if (hidden || !owner || !physical || !data?.available || (data.connected && data.spreadsheetId)) return null
  const dismiss = () => {
    writeLocal(key, String(Date.now()))
    setHidden(true)
  }
  return (
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-line bg-surface px-3.5 py-3 sm:px-4">
      <span className="mt-0.5 hidden size-8 shrink-0 items-center justify-center rounded-full bg-green-600/10 text-green-700 sm:flex dark:text-green-400">
        <FileSpreadsheet className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{t('Vos closers travaillent sur Google Sheets ?', 'Do your closers work in Google Sheets?')}</p>
        <p className="mt-0.5 text-[13px] text-muted">
          {t(
            'Reliez votre sheet : vos commandes à la livraison s’y écrivent, et ce que vos closers y changent (statut, appels, note, livreur) revient ici. Tout seul chaque minute avec Pro et Business, d’un clic avec les autres formules. Votre sheet actuel et ses colonnes peuvent être gardés.',
            'Link your sheet: your cash on delivery orders are written to it, and what your closers change there (status, calls, note, courier) comes back here. On its own every minute on Pro and Business, in one click on the other plans. Your current sheet and its columns can be kept.',
          )}
        </p>
        <div className="mt-2">
          <ButtonLink to={`/stores/${storeId}/api?tab=integrations`} size="sm" variant="primary">
            {t('Relier mon Google Sheets', 'Link my Google Sheet')}
          </ButtonLink>
        </div>
      </div>
      <button type="button" onClick={dismiss} className="-mr-1 rounded-md p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label={t('Plus tard', 'Later')}>
        <X className="size-4" />
      </button>
    </div>
  )
}
