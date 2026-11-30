/**
 * Exporter le catalogue : lien du flux produits (Google Shopping, Facebook, Instagram, TikTok) à copier,
 * et fichiers au format d'import de Shopify et de WooCommerce. Tout est généré depuis les fiches produits.
 */
import { Copy, Download, Share2 } from 'lucide-react'
import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Button, buttonClass } from '@/components/ui'
import { useCurrentStore } from '@/hooks/auth'
import { t } from '@/lib/i18n'
import { storefrontUrl } from '@/lib/storefront'

export function ExportCatalog() {
  const [open, setOpen] = useState(false)
  const toast = useToast()
  const store = useCurrentStore().store
  if (!store) return null
  const feed = `${storefrontUrl(store.slug)}/feeds/google.xml`
  const file = (format: 'shopify' | 'woocommerce') => `/api/stores/${store.id}/products/export.csv?format=${format}`
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Share2 className="size-4" /> <span className="hidden sm:inline">{t('Exporter', 'Export')}</span>
      </Button>
      {open && (
        <Dialog open onClose={() => setOpen(false)} title={t('Exporter vos produits', 'Export your products')} size="sm">
          <div className="space-y-5 text-sm">
            <section className="space-y-2">
              <p className="font-semibold">{t('Google Shopping, Facebook et Instagram', 'Google Shopping, Facebook and Instagram')}</p>
              <p className="text-muted">{t('Collez ce lien dans Google Merchant Center ou dans le gestionnaire de catalogue Meta. Vos produits, prix et stocks s’y mettent à jour tout seuls.', 'Paste this link into Google Merchant Center or Meta Commerce Manager. Your products, prices and stock update there automatically.')}</p>
              <div className="flex gap-2">
                <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-surface-2 px-3 py-2 text-[12.5px]">{feed}</code>
                <Button
                  variant="secondary"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(feed)
                    toast.success(t('Lien copié', 'Link copied'))
                  }}
                >
                  <Copy className="size-4" /> {t('Copier', 'Copy')}
                </Button>
              </div>
            </section>
            <section className="space-y-2">
              <p className="font-semibold">{t('Fichier pour une autre plateforme', 'File for another platform')}</p>
              <p className="text-muted">{t('Un fichier prêt à importer, avec photos, prix, variantes et stock.', 'A ready-to-import file with photos, prices, variants and stock.')}</p>
              <div className="flex flex-wrap gap-2">
                <a href={file('shopify')} download className={buttonClass('secondary', 'md')}>
                  <Download className="size-4" /> {t('Pour Shopify', 'For Shopify')}
                </a>
                <a href={file('woocommerce')} download className={buttonClass('secondary', 'md')}>
                  <Download className="size-4" /> {t('Pour WooCommerce', 'For WooCommerce')}
                </a>
              </div>
            </section>
          </div>
        </Dialog>
      )}
    </>
  )
}
