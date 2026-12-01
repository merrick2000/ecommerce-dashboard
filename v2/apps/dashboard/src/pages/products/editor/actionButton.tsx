/**
 * Bouton d'action dans le texte de livraison d'un produit digital : télécharger, ouvrir un lien,
 * écrire sur WhatsApp, rejoindre un groupe ou une chaîne WhatsApp.
 * Enregistré comme <p class="dl-btn-row"><a class="dl-btn …" href="…" target="_blank">Texte</a></p> :
 * la page d'accès et l'email l'affichent comme un vrai bouton (couleur selon le type).
 */
import { Node, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from '@tiptap/react'
import { Pencil, X } from 'lucide-react'
import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import { Button, cx, Input, Segmented } from '@/components/ui'
import { t } from '@/lib/i18n'

export type ActionKind = 'download' | 'link' | 'whatsapp'
export interface ActionAttrs {
  href: string
  label: string
  kind: ActionKind
}

const CLASS: Record<ActionKind, string> = { download: 'dl-btn', link: 'dl-btn dl-btn-dark', whatsapp: 'dl-btn dl-btn-wa' }
const kindOf = (cls: string): ActionKind => (/dl-btn-wa/.test(cls) ? 'whatsapp' : /dl-btn-dark/.test(cls) ? 'link' : 'download')

/** Numéro (+229 01 97…) → wa.me ; lien de groupe ou de chaîne sans https → complété. */
export function normalizeActionUrl(kind: ActionKind, raw: string): string | null {
  const v = raw.trim()
  if (!v) return null
  if (kind === 'whatsapp') {
    if (/^\+?[\d\s().-]{8,20}$/.test(v)) {
      const d = v.replace(/\D/g, '')
      return d.length >= 8 && !d.startsWith('0') ? `https://wa.me/${d}` : null
    }
    if (/^(chat\.whatsapp\.com|(www\.)?whatsapp\.com\/channel|wa\.me)\//i.test(v)) return `https://${v}`
  }
  return /^https?:\/\/[^\s]+\.[^\s]+/i.test(v) ? v : null
}

export function ActionDialog({ open, initial, onClose, onSave }: { open: boolean; initial?: ActionAttrs; onClose: () => void; onSave: (a: ActionAttrs) => void }) {
  const [kind, setKind] = useState<ActionKind>(initial?.kind ?? 'download')
  const [label, setLabel] = useState(initial?.label ?? '')
  const [url, setUrl] = useState(initial?.href ?? '')
  const [error, setError] = useState<string | null>(null)
  const placeholder = { download: t('Télécharger le guide', 'Download the guide'), link: t('Accéder à la formation', 'Access the course'), whatsapp: t('Rejoindre le groupe WhatsApp', 'Join the WhatsApp group') }[kind]
  const save = () => {
    const href = normalizeActionUrl(kind, url)
    if (!href) return setError(kind === 'whatsapp' ? t('Numéro avec indicatif (+229…) ou lien de groupe ou de chaîne WhatsApp', 'Number with country code (+229…) or a WhatsApp group or channel link') : t('Adresse complète attendue (https://…)', 'A full address is required (https://…)'))
    onSave({ kind, href, label: label.trim() || placeholder })
    onClose()
  }
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initial ? t('Modifier le bouton', 'Edit the button') : t('Ajouter un bouton', 'Add a button')}
      footer={
        <>
          <Button onClick={onClose}>{t('Annuler', 'Cancel')}</Button>
          <Button variant="primary" onClick={save}>
            {initial ? t('Enregistrer', 'Save') : t('Ajouter', 'Add')}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Segmented
          label={t('Type de bouton', 'Button type')}
          value={kind}
          onChange={(k) => (setKind(k), setError(null))}
          options={[
            { value: 'download', label: t('Télécharger', 'Download') },
            { value: 'link', label: t('Lien', 'Link') },
            { value: 'whatsapp', label: 'WhatsApp' },
          ]}
        />
        <Input label={t('Texte du bouton', 'Button text')} placeholder={placeholder} value={label} onChange={(e) => setLabel(e.target.value)} maxLength={60} />
        <Input
          label={kind === 'whatsapp' ? t('Numéro ou lien WhatsApp', 'WhatsApp number or link') : t('Adresse', 'Address')}
          placeholder={kind === 'whatsapp' ? '+229 01 97 00 00 00 · https://chat.whatsapp.com/…' : kind === 'download' ? 'https://drive.google.com/…' : 'https://…'}
          value={url}
          onChange={(e) => (setUrl(e.target.value), setError(null))}
          error={error ?? undefined}
          hint={
            kind === 'whatsapp'
              ? t('Votre numéro (le client vous écrit), ou le lien d’invitation d’un groupe ou d’une chaîne WhatsApp.', 'Your number (the customer messages you), or the invite link of a WhatsApp group or channel.')
              : kind === 'download'
                ? t('Lien direct vers le fichier (Google Drive, Dropbox…). Pour un fichier envoyé sur Zuri, utilisez le mode « Fichier » au-dessus.', 'Direct link to the file (Google Drive, Dropbox…). For a file uploaded to Zuri, use the "File" mode above.')
                : undefined
          }
        />
      </div>
    </Dialog>
  )
}

function ActionView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const [editing, setEditing] = useState(false)
  const a = node.attrs as ActionAttrs
  return (
    <NodeViewWrapper contentEditable={false} className={cx('my-3 flex items-center gap-2 rounded-lg px-1 py-1', selected && 'ring-2 ring-accent/40')}>
      <span className={cx('inline-block rounded-lg px-4 py-2 text-sm font-bold', a.kind === 'whatsapp' ? 'bg-green-600 text-white' : a.kind === 'link' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'bg-accent text-white')}>{a.label}</span>
      <span className="min-w-0 truncate text-[12px] text-muted">{a.href}</span>
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setEditing(true)} className="rounded-md p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label={t('Modifier le bouton', 'Edit the button')}>
        <Pencil className="size-4" />
      </button>
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => deleteNode()} className="rounded-md p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label={t('Retirer le bouton', 'Remove the button')}>
        <X className="size-4" />
      </button>
      {editing && <ActionDialog open initial={a} onClose={() => setEditing(false)} onSave={(v) => updateAttributes(v)} />}
    </NodeViewWrapper>
  )
}

export const ActionButton = Node.create({
  name: 'actionButton',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return {
      href: { default: '' },
      label: { default: '' },
      kind: { default: 'download' },
    }
  },
  parseHTML() {
    return [
      {
        tag: 'p.dl-btn-row',
        priority: 100,
        getAttrs: (el) => {
          const a = (el as HTMLElement).querySelector('a')
          return a ? { href: a.getAttribute('href') ?? '', label: a.textContent ?? '', kind: kindOf(a.className) } : false
        },
      },
    ]
  },
  renderHTML({ node }) {
    const a = node.attrs as ActionAttrs
    return ['p', { class: 'dl-btn-row' }, ['a', { class: CLASS[a.kind] ?? CLASS.download, href: a.href, target: '_blank' }, a.label]]
  },
  addNodeView() {
    return ReactNodeViewRenderer(ActionView)
  },
})
