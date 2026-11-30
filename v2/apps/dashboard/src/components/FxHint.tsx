import { useCurrency } from '../hooks/auth'
import { money } from '../lib/format'
import { t } from '../lib/i18n'
import type { OrderBase } from '../lib/types'

/**
 * Commande passée dans une autre devise que la boutique (produit vendu en naira dans une boutique en FCFA…) :
 * petite ligne « ≈ 1 100 FCFA » sous le montant, pour lire toutes les ventes dans la même devise.
 */
export function FxHint({ order, className }: { order: Pick<OrderBase, 'currency' | 'storeTotal'>; className?: string }) {
  const storeCurrency = useCurrency()
  if (order.storeTotal == null || order.currency === storeCurrency) return null
  return (
    <span className={className ?? 'block text-[11px] font-normal text-muted'} title={t('Équivalent dans la devise de la boutique', 'Equivalent in the store currency')}>
      ≈ {money(order.storeTotal, storeCurrency)}
    </span>
  )
}
