/**
 * « API et IA » : clés personnelles pour piloter Zuri depuis Claude, ChatGPT, Cursor ou une automatisation,
 * via le serveur MCP (outils en anglais) ou l'API REST. Une clé n'a jamais plus de droits que son propriétaire.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bot, Check, Copy, KeyRound, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog, useDialogState } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, EmptyState, ErrorState, Input, ListSkeleton, PageHeader, Select } from '@/components/ui'
import { useCurrentStore } from '@/hooks/auth'
import { api, errorMessage } from '@/lib/api'
import { relative } from '@/lib/format'
import { t } from '@/lib/i18n'

interface ApiKeyRow {
  id: number
  name: string
  prefix: string
  scope: 'read' | 'write'
  storeId: string | null
  storeName: string | null
  lastUsedAt: string | null
  createdAt: string
}

const MCP_URL = `${window.location.origin}/api/mcp`
const KEY = ['api-keys'] as const

function CopyBlock({ text, label }: { text: string; label?: string }) {
  const toast = useToast()
  const [done, setDone] = useState(false)
  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-lg border border-line bg-surface-2 p-3 pr-12 text-[12.5px] leading-relaxed whitespace-pre-wrap break-all">{text}</pre>
      <button
        type="button"
        aria-label={label ?? t('Copier', 'Copy')}
        onClick={() => {
          void navigator.clipboard?.writeText(text).then(() => {
            setDone(true)
            toast.success(t('Copié', 'Copied'))
            setTimeout(() => setDone(false), 1500)
          })
        }}
        className="absolute top-2 right-2 rounded-md border border-line bg-surface p-1.5 text-muted hover:text-fg"
      >
        {done ? <Check className="size-4" /> : <Copy className="size-4" />}
      </button>
    </div>
  )
}

const CLIENTS = [
  {
    id: 'claude-code',
    label: 'Claude Code',
    get help() {
      return t('Dans un terminal :', 'In a terminal:')
    },
    snippet: (k: string) => `claude mcp add --transport http zuri ${MCP_URL} --header "Authorization: Bearer ${k}"`,
  },
  {
    id: 'claude-desktop',
    label: 'Claude Desktop',
    get help() {
      return t('Réglages > Développeur > Modifier la configuration, ajoute ce bloc puis redémarre Claude (Node.js requis) :', 'Settings > Developer > Edit Config, add this block then restart Claude (Node.js required):')
    },
    snippet: (k: string) =>
      JSON.stringify({ mcpServers: { zuri: { command: 'npx', args: ['-y', 'mcp-remote', MCP_URL, '--header', `Authorization: Bearer ${k}`] } } }, null, 2),
  },
  {
    id: 'cursor',
    label: 'Cursor, Windsurf, VS Code',
    get help() {
      return t('Fichier mcp.json (Cursor : Settings > MCP) :', 'mcp.json file (Cursor: Settings > MCP):')
    },
    snippet: (k: string) => JSON.stringify({ mcpServers: { zuri: { url: MCP_URL, headers: { Authorization: `Bearer ${k}` } } } }, null, 2),
  },
  {
    id: 'rest',
    label: 'API REST, n8n, Make',
    get help() {
      return t('Toutes les routes du tableau de bord acceptent la clé, par exemple :', 'All dashboard routes accept the key, for example:')
    },
    snippet: (k: string) => `curl ${window.location.origin}/api/auth/me \\\n  -H "Authorization: Bearer ${k}"`,
  },
] as const

/** Exemples pour une boutique digitale : paiements, accès, paniers. */
const DIGITAL_EXAMPLES = () => [
  t('Fais-moi le récap des ventes du mois : taux de paiement, raisons des refus, opérateurs utilisés.', 'Give me this month’s sales recap: payment rate, decline reasons, operators used.'),
  t('Liste les paiements refusés de cette semaine et envoie le lien de paiement à chacun par email.', 'List this week’s declined payments and email each person the payment link.'),
  t('Awa dit qu’elle n’a pas reçu son ebook : renvoie-lui l’accès à awa.diop@gmail.com.', 'Awa says she did not get her ebook: resend her access to awa.diop@gmail.com.'),
  t('Relance par email tous les paniers abandonnés d’hier.', 'Send an email reminder to all of yesterday’s abandoned carts.'),
  t('Crée un pack « Formation + coaching » à 25 000 FCFA avec une offre complémentaire après l’achat.', 'Create a "Course + coaching" bundle at 25,000 FCFA with an upsell after purchase.'),
  t('Crée le code BLACKFRIDAY à -30 % valable jusqu’à dimanche.', 'Create the code BLACKFRIDAY for 30% off, valid until Sunday.'),
]

const EXAMPLES = () => [
  t('Fais-moi le récap des ventes de la semaine dernière comparé à la semaine d’avant, par produit.', 'Give me last week’s sales recap compared to the week before, by product.'),
  t('Quelles commandes sont à appeler depuis plus de 24 h ? Classe-les par ville.', 'Which orders have been waiting for a call for more than 24 h? Sort them by city.'),
  t('Importe ce produit depuis ce lien, réécris la page de vente pour des femmes à Abidjan, prix 15 000 FCFA, et mets-le en vente.', 'Import this product from this link, rewrite the sales page for women in Abidjan, price 15,000 FCFA, and put it on sale.'),
  t('Ajoute 3 questions fréquentes sur la livraison et un pack de 2 à la fiche « Perruque lisse ».', 'Add 3 delivery FAQs and a 2-pack to the "Straight wig" product.'),
  t('Quel closer a le meilleur taux de confirmation ce mois-ci ?', 'Which closer has the best confirmation rate this month?'),
  t('Crée le code TABASKI à -15 % valable jusqu’à dimanche.', 'Create the code TABASKI for 15% off, valid until Sunday.'),
]

export default function ApiKeys({ embedded = false }: { embedded?: boolean }) {
  const { store, storeId } = useCurrentStore()
  const toast = useToast()
  const qc = useQueryClient()
  const keys = useQuery({ queryKey: KEY, queryFn: () => api.get<ApiKeyRow[]>('/api-keys') })
  const [name, setName] = useState('Claude')
  const [scope, setScope] = useState<'write' | 'read'>('write')
  const [where, setWhere] = useState<'store' | 'all'>('store')
  const [created, setCreated] = useState<string | null>(null)
  const [client, setClient] = useState<(typeof CLIENTS)[number]['id']>('claude-code')
  const revoke = useDialogState<ApiKeyRow>()

  const create = useMutation({
    mutationFn: () => api.post<{ key: string }>('/api-keys', { name: name.trim() || t('Clé', 'Key'), scope, storeId: where === 'store' && store ? storeId : null }),
    onSuccess: (r) => {
      setCreated(r.key)
      void qc.invalidateQueries({ queryKey: KEY })
    },
    onError: (e) => toast.error(errorMessage(e)),
  })
  const remove = useMutation({
    mutationFn: (id: number) => api.del(`/api-keys/${id}`),
    onSuccess: () => {
      toast.success(t('Clé révoquée : elle ne fonctionne plus', 'Key revoked: it no longer works'))
      revoke.close()
      void qc.invalidateQueries({ queryKey: KEY })
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const shownKey = created ?? t('zk_live_TA_CLE', 'zk_live_YOUR_KEY')
  const current = CLIENTS.find((c) => c.id === client)!

  return (
    <div>
      {embedded ? (
        <p className="mb-4 max-w-3xl text-sm text-muted">{t('Pilote ta boutique depuis Claude, ChatGPT, Cursor ou tes automatisations : créer et modifier des fiches produit, suivre les commandes, sortir tes récaps de ventes sur n’importe quelle période.', 'Run your store from Claude, ChatGPT, Cursor or your automations: create and edit products, track orders, get sales recaps for any period.')}</p>
      ) : (
        <PageHeader
          title={t('API et IA', 'API and AI')}
          description={t('Pilote ta boutique depuis Claude, ChatGPT, Cursor ou tes automatisations : créer et modifier des fiches produit, suivre les commandes, sortir tes récaps de ventes sur n’importe quelle période.', 'Run your store from Claude, ChatGPT, Cursor or your automations: create and edit products, track orders, get sales recaps for any period.')}
        />
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_minmax(0,22rem)]">
        <div className="space-y-4">
          <Card collapsible title={t('1. Crée une clé', '1. Create a key')} description={t('Une clé agit en ton nom, avec exactement tes droits. Garde-la secrète comme un mot de passe.', 'A key acts on your behalf, with exactly your permissions. Keep it secret like a password.')}>
            {created ? (
              <div className="space-y-3">
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{t('Clé créée. Copie-la maintenant : elle ne sera plus jamais affichée.', 'Key created. Copy it now: it will never be shown again.')}</p>
                <CopyBlock text={created} label={t('Copier la clé', 'Copy the key')} />
                <Button size="sm" variant="ghost" onClick={() => setCreated(null)}>
                  {t('C’est fait, j’ai copié la clé', 'Done, I copied the key')}
                </Button>
              </div>
            ) : (
              <form
                className="grid gap-3 sm:grid-cols-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  create.mutate()
                }}
              >
                <Input label={t('Nom', 'Name')} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Claude, n8n…" />
                <Select
                  label={t('Boutiques', 'Stores')}
                  value={where}
                  onChange={(e) => setWhere(e.target.value as 'store' | 'all')}
                  options={[
                    { value: 'store', label: store ? t(`Seulement ${store.name}`, `Only ${store.name}`) : t('Cette boutique', 'This store') },
                    { value: 'all', label: t('Toutes mes boutiques', 'All my stores') },
                  ]}
                />
                <Select
                  label={t('Droits', 'Permissions')}
                  value={scope}
                  onChange={(e) => setScope(e.target.value as 'write' | 'read')}
                  options={[
                    { value: 'write', label: t('Lecture et modifications', 'Read and edit') },
                    { value: 'read', label: t('Lecture seule (stats, commandes)', 'Read only (stats, orders)') },
                  ]}
                />
                <div className="sm:col-span-3">
                  <Button type="submit" variant="primary" loading={create.isPending}>
                    <KeyRound className="size-4" /> {t('Créer la clé', 'Create the key')}
                  </Button>
                </div>
              </form>
            )}
          </Card>

          <Card collapsible title={t('2. Branche ton IA', '2. Connect your AI')} description={`${t('Adresse du serveur MCP :', 'MCP server address:')} ${MCP_URL}`}>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {CLIENTS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setClient(c.id)}
                  className={cx('rounded-full border px-3 py-1 text-[13px] font-medium', client === c.id ? 'border-accent bg-accent-soft text-fg' : 'border-line text-muted hover:text-fg')}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <p className="mb-2 text-[13px] text-muted">{current.help}</p>
            <CopyBlock text={current.snippet(shownKey)} />
            {!created && <p className="mt-2 text-[12px] text-muted">{t('Remplace zk_live_TA_CLE par ta clé (affichée une seule fois à sa création).', 'Replace zk_live_YOUR_KEY with your key (shown only once when created).')}</p>}
          </Card>

          <Card collapsible title={t('Mes clés', 'My keys')}>
            {keys.isPending ? (
              <ListSkeleton rows={2} />
            ) : keys.error ? (
              <ErrorState error={keys.error} onRetry={() => void keys.refetch()} />
            ) : !keys.data.length ? (
              <EmptyState icon={<KeyRound className="size-5" />} title={t('Aucune clé pour le moment', 'No keys yet')} description={t('Crée une clé ci-dessus pour connecter ton assistant.', 'Create a key above to connect your assistant.')} />
            ) : (
              <ul className="divide-y divide-line">
                {keys.data.map((k) => (
                  <li key={k.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                        {k.name}
                        <Badge tone={k.scope === 'write' ? 'amber' : 'neutral'}>{k.scope === 'write' ? t('Lecture et modifications', 'Read and edit') : t('Lecture seule', 'Read only')}</Badge>
                        <Badge>{k.storeName ?? t('Toutes les boutiques', 'All stores')}</Badge>
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted">
                        <code>{k.prefix}…</code> · {t('créée', 'created')} {relative(k.createdAt)} · {k.lastUsedAt ? `${t('utilisée', 'used')} ${relative(k.lastUsedAt)}` : t('jamais utilisée', 'never used')}
                      </p>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => revoke.show(k)}>
                      <Trash2 className="size-3.5" /> {t('Révoquer', 'Revoke')}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card collapsible title={t('Ce que tu peux demander', 'What you can ask')}>
            <ul className="space-y-2.5">
              {(store?.kind === 'digital' ? DIGITAL_EXAMPLES() : EXAMPLES()).map((x) => (
                <li key={x} className="flex gap-2 text-[13px]">
                  <Bot className="mt-0.5 size-4 shrink-0 text-accent" />
                  <span>« {x} »</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card collapsible title={t('Sécurité', 'Security')}>
            <ul className="list-disc space-y-1.5 pl-4 text-[13px] text-muted">
              <li>{t('La clé a tes droits, jamais plus : un closer ne voit que ses produits, sans montants s’il n’y a pas accès.', 'The key has your permissions, never more: a closer only sees their products, without amounts if they have no access.')}</li>
              <li>{t('Pas d’accès aux clés de paiement, à l’abonnement ni aux autres clés.', 'No access to payment keys, the subscription or other keys.')}</li>
              <li>{t('Les suppressions demandent une confirmation explicite.', 'Deletions require explicit confirmation.')}</li>
              <li>{t('Chaque action faite par l’IA apparaît dans l’Activité avec la mention « via API ».', 'Every action done by the AI shows up in Activity marked "via API".')}</li>
              <li>{t('Une clé perdue se révoque en un clic.', 'A lost key can be revoked in one click.')}</li>
            </ul>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={revoke.open}
        onClose={revoke.close}
        onConfirm={() => revoke.value && remove.mutate(revoke.value.id)}
        title={t('Révoquer cette clé ?', 'Revoke this key?')}
        message={t(`« ${revoke.value?.name ?? ''} » cessera immédiatement de fonctionner. Les assistants qui l’utilisent devront recevoir une nouvelle clé.`, `"${revoke.value?.name ?? ''}" will stop working right away. Assistants using it will need a new key.`)}
        confirmLabel={t('Révoquer', 'Revoke')}
        danger
        loading={remove.isPending}
      />
    </div>
  )
}
