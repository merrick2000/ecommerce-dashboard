import { ArrowLeft, FileSpreadsheet, Link2 } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/ui'
import { useEffect } from 'react'
import { useMe, useStoreId } from '@/hooks/auth'
import { t } from '@/lib/i18n'
import { trackSeller } from '@/lib/sellerEvents'

/** Choix du mode d'import : fichier CSV (plusieurs produits) ou adresse d'une page produit. */
export default function ImportHub() {
  const storeId = useStoreId()
  const { data: me } = useMe()
  useEffect(() => trackSeller('product_import_open', storeId), [storeId])
  const base = `/stores/${storeId}/products`
  const back = (
    <Link to={base} className="mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
      <ArrowLeft className="size-4" /> {t('Produits', 'Products')}
    </Link>
  )
  const cards = [
    // Import par lien : visible seulement quand le super admin l'a ouvert (globalement ou pour ce compte).
    ...(me?.features.urlImport ? [{
      to: `${base}/import/url`,
      icon: Link2,
      title: t('Depuis une URL', 'From a URL'),
      text: t('Collez le lien d’une page produit, physique (Shopify, AliExpress, Amazon, Jumia…) ou digital (Selar, Chariow, Gumroad, Systeme.io…) : nom, prix, images et texte sont repris automatiquement.', 'Paste the link to a product page, physical (Shopify, AliExpress, Amazon, Jumia…) or digital (Selar, Chariow, Gumroad, Systeme.io…): name, price, images and text are copied over automatically.'),
      tag: t('Le plus rapide', 'Fastest'),
    }] : []),
    {
      to: `${base}/import/csv`,
      icon: FileSpreadsheet,
      title: t('Depuis un fichier CSV', 'From a CSV file'),
      text: t('Importez plusieurs produits d’un coup : notre modèle, un export Shopify ou votre propre tableau (Excel, Google Sheets).', 'Import many products at once: our template, a Shopify export or your own spreadsheet (Excel, Google Sheets).'),
      tag: t('Plusieurs produits', 'Many products'),
    },
  ]
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader back={back} title={t('Importer des produits', 'Import products')} description={t('Gagnez du temps : vos produits sont créés inactifs, vous les vérifiez puis vous les activez.', 'Save time: your products are created inactive, you check them, then turn them on.')} />
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className="group rounded-2xl border border-line bg-surface p-5 transition hover:border-accent hover:shadow-sm focus-visible:outline-2 focus-visible:outline-accent">
            <span className="flex size-11 items-center justify-center rounded-xl bg-accent/12 text-accent">
              <c.icon className="size-5" />
            </span>
            <span className="mt-4 flex items-center gap-2">
              <span className="text-base font-semibold">{c.title}</span>
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted">{c.tag}</span>
            </span>
            <span className="mt-1.5 block text-sm text-muted">{c.text}</span>
            <span className="mt-4 inline-block text-sm font-semibold text-accent group-hover:underline">{t('Commencer →', 'Start →')}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
