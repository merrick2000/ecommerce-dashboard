/**
 * Page HTML libre : le vendeur colle une page complète (ChatGPT, Lovable, un autre constructeur…)
 * qui remplace le modèle. Les repères {{formulaire}}, {{prix}}… deviennent les vrais éléments Zuri.
 * L'API nettoie le HTML (scripts, formulaires étrangers retirés) ; l'original reste éditable ici.
 */
import { CUSTOM_PAGE_TOKENS } from '@zuri/shared'
import { Code2, ExternalLink, FileUp, RefreshCw } from 'lucide-react'
import { useRef, useState } from 'react'
import { useToast } from '@/components/Toast'
import { Button, Card, cx, Switch } from '@/components/ui'
import { useCurrentStore } from '@/hooks/auth'
import { lmap, t } from '@/lib/i18n'
import { storefrontProductUrl } from '@/lib/storefront'
import type { SectionProps } from './sections'

const TOKEN_HELP: Record<(typeof CUSTOM_PAGE_TOKENS)[number], string> = lmap({
  formulaire: ['Formulaire de commande (packs, livraison, order bump, offres)', 'Order form (packs, delivery, order bump, offers)'],
  bouton: ['Bouton qui descend au formulaire', 'Button that scrolls down to the form'],
  prix: ['Prix de vente', 'Sale price'],
  prix_barre: ['Ancien prix barré', 'Old price, crossed out'],
  nom: ['Nom du produit', 'Product name'],
  boutique: ['Nom de la boutique', 'Store name'],
  pack: ['Contenu du pack', 'Pack contents'],
  urgence: ['Compte à rebours, stock limité (réglages de la boutique)', 'Countdown, limited stock (store settings)'],
  whatsapp: ['Bouton WhatsApp', 'WhatsApp button'],
})

const starter = () => `<section style="max-width:720px;margin:0 auto;padding:32px 16px;text-align:center">
  <h1 style="font-size:32px;margin-bottom:12px">{{nom}}</h1>
  <p style="font-size:20px">${t('Seulement', 'Only')} <strong>{{prix}}</strong> {{prix_barre}}</p>
  {{bouton}}
</section>

{{formulaire}}
`

export function CustomPageSection({ form, set, productId, saved }: SectionProps & { productId: string | null; saved: boolean }) {
  const toast = useToast()
  const { store } = useCurrentStore()
  const area = useRef<HTMLTextAreaElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const [reload, setReload] = useState(0)
  const page = form.content.customPage
  const on = !!page?.enabled
  const source = page?.source ?? ''
  const setPage = (patch: Partial<NonNullable<typeof page>>) =>
    set({ content: { ...form.content, customPage: { enabled: false, source: '', html: '', css: '', fonts: [], tailwind: false, ...page, ...patch } } })

  const insert = (token: string) => {
    const el = area.current
    const text = `{{${token}}}`
    if (!el) return setPage({ source: source + text })
    const start = el.selectionStart ?? source.length
    const end = el.selectionEnd ?? source.length
    setPage({ source: source.slice(0, start) + text + source.slice(end) })
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + text.length, start + text.length)
    })
  }
  const load = async (f: File | undefined) => {
    if (!f) return
    if (f.size > 400_000) return toast.error(t('Fichier trop lourd (400 Ko maximum)', 'File too large (400 KB max)'))
    setPage({ source: await f.text(), enabled: true })
    toast.success(t('Page chargée : vérifie les repères puis enregistre', 'Page loaded: check the placeholders, then save'))
  }
  const url = productId && store ? `${storefrontProductUrl(store.slug, productId)}?notrack&v=${reload}` : null
  const missingForm = on && source.trim() && !/\{\{\s*(formulaire|commande)\s*\}\}/i.test(source)

  return (
    <Card collapsible
      title={t('Page HTML libre', 'Custom HTML page')}
      description={t('Colle une page complète faite ailleurs (ChatGPT, Lovable, un constructeur de pages). Elle remplace le modèle ; Zuri y ajoute son formulaire, ses prix et son suivi.', 'Paste a full page made elsewhere (ChatGPT, Lovable, a page builder). It replaces the template; Zuri adds its form, prices and tracking.')}
    >
      <Switch
        checked={on}
        onChange={(v) => setPage({ enabled: v, source: source || (v ? starter() : '') })}
        label={t('Utiliser ma propre page HTML', 'Use my own HTML page')}
        description={on ? t('Les sections ci-dessous (en-tête, description, points forts…) ne sont plus affichées.', 'The sections below (header, description, key points…) are no longer shown.') : t('Sinon, la page est construite avec le modèle et les sections ci-dessous.', 'Otherwise, the page is built from the template and the sections below.')}
      />
      {on && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => file.current?.click()}>
              <FileUp className="size-4" /> {t('Importer un fichier .html', 'Import an .html file')}
            </Button>
            <input ref={file} type="file" accept=".html,.htm,text/html" className="hidden" onChange={(e) => void load(e.target.files?.[0])} />
            <span className="text-[12px] text-muted">{t('ou colle le code ci-dessous', 'or paste the code below')}</span>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-medium">{t('Repères (clic pour insérer à l’endroit du curseur)', 'Placeholders (click to insert at the cursor)')}</p>
            <div className="flex flex-wrap gap-1.5">
              {CUSTOM_PAGE_TOKENS.map((k) => (
                <button key={k} type="button" title={TOKEN_HELP[k]} onClick={() => insert(k)} className="rounded-md border border-line bg-surface-2 px-2 py-1 font-mono text-[12px] hover:border-accent">
                  {`{{${k}}}`}
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <Code2 className="pointer-events-none absolute top-2.5 right-3 size-4 text-subtle" />
            <textarea
              ref={area}
              aria-label={t('Code HTML de la page', 'Page HTML code')}
              value={source}
              onChange={(e) => setPage({ source: e.target.value })}
              spellCheck={false}
              rows={18}
              maxLength={400_000}
              className="w-full rounded-lg border border-line-strong bg-surface p-3 font-mono text-[12.5px] leading-relaxed outline-none focus:border-accent"
              placeholder="<section>…</section>"
            />
            <p className="mt-1 text-right text-[11px] text-muted">{Math.round(source.length / 1000)} {t('Ko', 'KB')} / 400 {t('Ko', 'KB')}</p>
          </div>
          {missingForm && <p className="rounded-lg bg-amber-50 p-3 text-[13px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t('Pas de repère', 'No')} {'{{formulaire}}'} {t(': le formulaire de commande sera ajouté à la fin de ta page.', 'placeholder: the order form will be added at the end of your page.')}</p>}
          <ul className="list-disc space-y-1 pl-5 text-[12.5px] text-muted">
            <li>{t('Gardés : mise en page, styles, images, vidéos YouTube, polices Google, Tailwind.', 'Kept: layout, styles, images, YouTube videos, Google Fonts, Tailwind.')}</li>
            <li>{t('Retirés pour la sécurité de tes clients : scripts, formulaires étrangers, iframes non vidéo. Les liens vers #commander descendent au formulaire.', 'Removed to keep your customers safe: scripts, outside forms, non-video iframes. Links to #commander scroll down to the form.')}</li>
            <li>{t('Le pixel, le suivi des visites, l’order bump et les offres après commande fonctionnent comme sur le modèle.', 'The pixel, visit tracking, order bump and post-order offers work just like on the template.')}</li>
          </ul>
          {url && !form.isActive && <p className="text-[13px] text-muted">{t('L’aperçu s’affiche quand le produit est en vente (onglet Général).', 'The preview shows once the product is on sale (General tab).')}</p>}
          {url && form.isActive && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">{t('Aperçu', 'Preview')} {saved ? '' : <span className="text-[12px] font-normal text-amber-700 dark:text-amber-400">{t('(enregistre pour voir tes derniers changements)', '(save to see your latest changes)')}</span>}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setReload((r) => r + 1)}>
                    <RefreshCw className="size-3.5" /> {t('Actualiser', 'Refresh')}
                  </Button>
                  <a href={url} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-3 text-sm hover:bg-surface-2">
                    <ExternalLink className="size-3.5" /> {t('Ouvrir', 'Open')}
                  </a>
                </div>
              </div>
              <iframe key={reload} title={t('Aperçu de la page', 'Page preview')} src={url} className={cx('h-[640px] w-full rounded-xl border border-line bg-white')} loading="lazy" />
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
