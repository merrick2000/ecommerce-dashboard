/**
 * Super admin : boîte mail de Zuri. Messages de la page contact et emails reçus sur @zurisell.store
 * (contact@, sena@…), rangés par boîte et par conversation. Réponse et nouvel email envoyés au nom de la boîte ;
 * la réponse du correspondant revient dans la même conversation.
 */
import { Pager } from '@/components/Pager'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ban, Check, Inbox, Mail, MessageCircle, Paperclip, PenSquare, RotateCcw, Search, Send, Settings2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, buttonClass, cx, EmptyState, ErrorState, Input, ListSkeleton, Segmented, Select, TagInput, Textarea } from '@/components/ui'
import { useDebounced } from '@/hooks/useDebounced'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { fdate } from './shared'

type Attachment = { name: string; type: string; size: number; url: string | null }
interface Reply {
  at: string
  body: string
  by: string
  dir?: 'in' | 'out'
  html?: string | null
  attachments?: Attachment[]
  from?: string | null
}
interface Message {
  id: number
  name: string
  email: string
  phone: string | null
  message: string
  subject: string | null
  html: string | null
  mailbox: string | null
  page: string | null
  lang: string | null
  status: 'new' | 'done' | 'spam'
  source: 'form' | 'email' | 'sent' | 'beta'
  handledAt: string | null
  replies: Reply[]
  attachments: Attachment[]
  createdAt: string
  lastAt: string
  userId: number | null
}
interface InboxData {
  total: number
  page: number
  pageSize: number
  counts: { new: number; done: number; spam?: number }
  mailboxUrl: string | null
  boxes: string[]
  domain: string
  rootSending: boolean
  data: Message[]
}

const size = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`)

function Files({ list }: { list?: Attachment[] }) {
  if (!list?.length) return null
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {list.map((a) =>
        a.url ? (
          <a key={a.url} href={a.url} target="_blank" rel="noopener" className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-[13px] hover:bg-surface-2">
            <Paperclip className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{a.name}</span>
            <span className="shrink-0 text-muted">{size(a.size)}</span>
          </a>
        ) : (
          <span key={a.name} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-line px-2.5 py-1 text-[13px] text-muted">
            <Paperclip className="size-3.5" aria-hidden /> {a.name} ({t('non conservée', 'not kept')})
          </span>
        ),
      )}
    </div>
  )
}

/** Version mise en forme de l'email, dans un cadre isolé (aucun script, liens dans un nouvel onglet). */
function HtmlView({ html }: { html: string }) {
  const [open, setOpen] = useState(false)
  if (!open)
    return (
      <button type="button" className="mt-2 text-[13px] font-medium text-accent hover:underline" onClick={() => setOpen(true)}>
        {t('Afficher la version mise en forme', 'Show formatted version')}
      </button>
    )
  const doc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; font-src https: data:"><base target="_blank"><style>body{font-family:system-ui,sans-serif;font-size:14px;margin:12px;color:#18181b;background:#fff;word-wrap:break-word}img{max-width:100%;height:auto}</style>${html}`
  return <iframe title={t('Email mis en forme', 'Formatted email')} sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={doc} className="mt-2 h-96 w-full rounded-lg border border-line bg-white" />
}

function Bubble({ who, at, body, html, files, out }: { who: string; at: string; body: string; html?: string | null; files?: Attachment[]; out?: boolean }) {
  return (
    <div className={cx('mt-3 rounded-lg px-3 py-2', out ? 'border-l-2 border-accent bg-surface-2' : 'border border-line')}>
      <p className="text-[12px] text-muted">
        {who} · {fdate(at, true)}
      </p>
      <p className="mt-1 text-sm break-words whitespace-pre-wrap">{body}</p>
      {html && <HtmlView html={html} />}
      <Files list={files} />
    </div>
  )
}

function ReplyBox({ m, domain, onDone }: { m: Message; domain: string; onDone: () => void }) {
  const toast = useToast()
  const [body, setBody] = useState('')
  const box = m.mailbox ?? `contact@${domain}`
  const send = useMutation({
    mutationFn: () => api.post<{ from: string }>(`/admin/messages/${m.id}/reply`, { body: body.trim() }),
    onSuccess: () => {
      toast.success(t(`Réponse envoyée depuis ${box}`, `Reply sent from ${box}`))
      setBody('')
      onDone()
    },
    onError: (e) => toast.error(e),
  })
  return (
    <form
      className="mt-3 space-y-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (body.trim().length >= 2) send.mutate()
      }}
    >
      <Textarea
        label={t('Ta réponse', 'Your reply')}
        rows={4}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={m.lang === 'en' ? 'Hello, thanks for your message…' : 'Bonjour, merci pour votre message…'}
        hint={t(`Envoyée à ${m.email} depuis ${box}, avec son dernier message cité. Sa réponse revient ici.`, `Sent to ${m.email} from ${box}, with their last message quoted. Their reply comes back here.`)}
      />
      <Button type="submit" size="sm" variant="primary" loading={send.isPending} disabled={body.trim().length < 2}>
        <Send className="size-3.5" /> {t('Envoyer la réponse', 'Send reply')}
      </Button>
    </form>
  )
}

function Compose({ open, onClose, boxes, domain, initialBox }: { open: boolean; onClose: () => void; boxes: string[]; domain: string; initialBox: string }) {
  const toast = useToast()
  const qc = useQueryClient()
  const [box, setBox] = useState(initialBox)
  const [to, setTo] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const send = useMutation({
    mutationFn: () => api.post('/admin/messages/compose', { box, to: to.trim(), subject: subject.trim(), body: body.trim() }),
    onSuccess: () => {
      toast.success(t(`Email envoyé depuis ${box}@${domain}`, `Email sent from ${box}@${domain}`))
      setTo('')
      setSubject('')
      setBody('')
      void qc.invalidateQueries({ queryKey: ['admin', 'messages'] })
      onClose()
    },
    onError: (e) => toast.error(e),
  })
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('Nouvel email', 'New email')}
      size="lg"
      footer={
        <Button variant="primary" loading={send.isPending} disabled={!to.includes('@') || !subject.trim() || body.trim().length < 2} onClick={() => send.mutate()}>
          <Send className="size-4" /> {t('Envoyer', 'Send')}
        </Button>
      }
    >
      <div className="space-y-3">
        <Select label={t('De', 'From')} value={box} onChange={(e) => setBox(e.target.value)} options={boxes.map((b) => ({ value: b, label: `${b}@${domain}` }))} />
        <Input label={t('À', 'To')} type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="client@exemple.com" autoCapitalize="off" />
        <Input label={t('Objet', 'Subject')} value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={300} />
        <Textarea label={t('Message', 'Message')} rows={8} value={body} onChange={(e) => setBody(e.target.value)} hint={t('La réponse de ton correspondant arrivera dans cette boîte, dans la même conversation.', 'Your contact’s reply will arrive in this mailbox, in the same conversation.')} />
      </div>
    </Dialog>
  )
}

function BoxSettings({ open, onClose, boxes, domain, rootSending }: { open: boolean; onClose: () => void; boxes: string[]; domain: string; rootSending: boolean }) {
  const toast = useToast()
  const qc = useQueryClient()
  const [list, setList] = useState(boxes.filter((b) => b !== 'contact'))
  const save = useMutation({
    mutationFn: () => api.put('/admin/messages/boxes', { boxes: list.map((b) => b.toLowerCase().replace(/@.*$/, '')) }),
    onSuccess: () => {
      toast.success(t('Boîtes enregistrées', 'Mailboxes saved'))
      void qc.invalidateQueries({ queryKey: ['admin', 'messages'] })
      onClose()
    },
    onError: (e) => toast.error(e),
  })
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('Boîtes mail', 'Mailboxes')}
      footer={
        <Button variant="primary" loading={save.isPending} onClick={() => save.mutate()}>
          {t('Enregistrer', 'Save')}
        </Button>
      }
    >
      <div className="space-y-4 text-sm">
        <TagInput
          label={t(`Adresses en plus de contact@${domain}`, `Addresses besides contact@${domain}`)}
          value={list}
          onChange={setList}
          placeholder="sena, support, partenariats"
          hint={t('Seulement la partie avant le @. Chacune a son onglet et peut écrire. Les emails envoyés à une adresse qui n’est pas dans la liste arrivent quand même, dans « Toutes ».', 'Only the part before the @. Each gets its own tab and can send. Emails to an address not in the list still arrive, under “All”.')}
        />
        <div className="rounded-lg border border-line p-3 text-[13px] text-muted">
          {rootSending
            ? t(`Les emails partent de ${domain} (par exemple contact@${domain}).`, `Emails are sent from ${domain} (for example contact@${domain}).`)
            : t(`Les emails partent pour l’instant de l’adresse d’envoi technique (par exemple contact@send.${domain}) : ils arrivent bien et les réponses reviennent ici. Pour qu’ils partent de ${domain}, ajoute ${domain} dans Resend (Domains) et valide-le.`, `Emails are currently sent from the technical sending address (for example contact@send.${domain}): they arrive fine and replies come back here. To send from ${domain}, add ${domain} in Resend (Domains) and verify it.`)}
        </div>
      </div>
    </Dialog>
  )
}

export default function AdminMessages() {
  const qc = useQueryClient()
  const toast = useToast()
  const [status, setStatus] = useState<'new' | 'done' | 'spam' | 'all'>('new')
  const [box, setBox] = useState<string>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [openReply, setOpenReply] = useState<number | null>(null)
  const [composing, setComposing] = useState(false)
  const [settings, setSettings] = useState(false)
  const q = useDebounced(search.trim(), 300)
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['admin', 'messages', status, q, box, page],
    queryFn: () => api.get<InboxData>('/admin/messages', { status, q: q || undefined, box: box || undefined, page, pageSize: 30 }),
    placeholderData: keepPreviousData,
  })
  // Another filter or search starts again at the first page.
  useEffect(() => setPage(1), [status, q, box])
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ['admin', 'messages'] })
    void qc.invalidateQueries({ queryKey: ['admin', 'overview'] })
  }
  const mark = useMutation({
    mutationFn: (v: { id: number; status: 'new' | 'done' | 'spam' }) => api.patch(`/admin/messages/${v.id}`, { status: v.status }),
    onSuccess: (_r, v) => {
      toast.success(v.status === 'done' ? t('Conversation marquée traitée', 'Conversation marked as handled') : v.status === 'spam' ? t('Message rangé dans les indésirables', 'Message moved to junk') : t('Conversation remise à traiter', 'Conversation moved back to inbox'))
      refresh()
    },
    onError: (e) => toast.error(e),
  })
  const counts = data?.counts
  const domain = data?.domain ?? 'zurisell.store'
  const boxes = data?.boxes ?? ['contact']
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('Boîte mail', 'Mailbox')}</h1>
          <p className="text-sm text-muted">{t(`Emails reçus sur @${domain} et messages de la page contact. Tu réponds d’ici, au nom de la boîte.`, `Emails received at @${domain} and contact page messages. Reply from here, on behalf of the mailbox.`)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setSettings(true)} aria-label={t('Réglages des boîtes', 'Mailbox settings')}>
            <Settings2 className="size-4" />
          </Button>
          <Button variant="primary" onClick={() => setComposing(true)}>
            <PenSquare className="size-4" /> {t('Écrire', 'Compose')}
          </Button>
        </div>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label={t('Boîtes', 'Mailboxes')}>
        {['', ...boxes].map((b) => (
          <button key={b || 'all'} type="button" role="tab" aria-selected={box === b} onClick={() => setBox(b)} className={cx('shrink-0 rounded-full border px-3 py-1.5 text-[13px] font-medium', box === b ? 'border-accent bg-accent-soft text-fg' : 'border-line text-muted hover:bg-surface-2')}>
            {b ? `${b}@` : t('Toutes', 'All')}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Segmented
          label={t('État', 'Status')}
          value={status}
          onChange={setStatus}
          options={[
            { value: 'new', label: `${t('À traiter', 'To handle')}${counts ? ` (${counts.new})` : ''}` },
            { value: 'done', label: `${t('Traités', 'Handled')}${counts ? ` (${counts.done})` : ''}` },
            { value: 'spam', label: `${t('Indésirables', 'Junk')}${counts?.spam ? ` (${counts.spam})` : ''}` },
            { value: 'all', label: t('Tous', 'All') },
          ]}
        />
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 z-[1] size-4 -translate-y-1/2 text-subtle" />
          <Input type="search" aria-label={t('Rechercher', 'Search')} placeholder={t('Nom, email, objet, contenu', 'Name, email, subject, content')} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton rows={4} />
      ) : !data.data.length ? (
        <EmptyState icon={<Inbox className="size-5" />} title={status === 'new' ? t('Rien à traiter', 'Nothing to handle') : status === 'spam' ? t('Aucun indésirable', 'No junk') : t('Aucun message', 'No messages')} description={status === 'spam' ? t('Les offres envoyées par des robots via la page contact (inscription Google, référencement, crypto…) arrivent ici, sans email ni alerte.', 'Offers sent by bots through the contact page (Google listing, SEO, crypto…) land here, with no email or alert.') : t(`Les emails reçus sur @${domain} et les messages de la page contact apparaissent ici.`, `Emails received at @${domain} and contact page messages appear here.`)} />
      ) : (
        <ul className="space-y-3">
          {data.data.map((m) => {
            const wa = m.phone ? `https://wa.me/${m.phone.replace(/\D/g, '')}` : null
            const sent = m.source === 'sent'
            return (
              <li key={m.id} className="rounded-xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold break-all">{sent ? `${t('À', 'To')} ${m.email}` : m.name}</span>
                      {m.status === 'new' ? <Badge tone="amber">{t('À traiter', 'To handle')}</Badge> : m.status === 'spam' ? <Badge tone="neutral">{t('Indésirable', 'Junk')}</Badge> : <Badge tone="green">{t('Traité', 'Handled')}</Badge>}
                      <Badge tone="neutral">{sent ? t('Envoyé', 'Sent') : m.source === 'beta' ? t('Avis bêta du site', 'Site beta feedback') : m.source === 'email' ? (m.mailbox ?? t('Email reçu', 'Email received')) : t('Formulaire', 'Form')}</Badge>
                      {m.lang === 'en' && <Badge tone="neutral">{t('Anglais', 'English')}</Badge>}
                      {m.userId && (
                        <Link to={`/admin/users/${m.userId}`} className="text-[13px] font-medium text-accent hover:underline">
                          {t('Voir le compte', 'View account')}
                        </Link>
                      )}
                    </p>
                    {!sent && <p className="mt-0.5 text-[13px] break-all text-muted">{[m.email, m.phone].filter(Boolean).join(' · ')}</p>}
                    {m.subject && <p className="mt-1 text-sm font-medium break-words">{m.subject}</p>}
                  </div>
                  <span className="text-[13px] text-muted">{fdate(m.lastAt ?? m.createdAt, true)}</span>
                </div>
                <Bubble who={sent ? `${t('Envoyé', 'Sent')} · ${m.mailbox ?? ''}` : m.name} at={m.createdAt} body={m.message} html={m.html} files={m.attachments} out={sent} />
                {m.replies?.map((r) => (r.dir === 'in' ? <Bubble key={r.at} who={r.by} at={r.at} body={r.body} html={r.html} files={r.attachments} /> : <Bubble key={r.at} out who={`${t('Réponse de', 'Reply by')} ${r.by}`} at={r.at} body={r.body} />))}
                {openReply === m.id && <ReplyBox m={m} domain={domain} onDone={() => (setOpenReply(null), refresh())} />}
                <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                  {openReply !== m.id && (
                    <Button size="sm" variant="primary" onClick={() => setOpenReply(m.id)}>
                      <Mail className="size-3.5" /> {m.replies?.length || sent ? t('Répondre encore', 'Reply again') : t('Répondre', 'Reply')}
                    </Button>
                  )}
                  {wa && (
                    <a className={buttonClass('secondary', 'sm')} href={wa} target="_blank" rel="noopener">
                      <MessageCircle className="size-3.5" /> WhatsApp
                    </a>
                  )}
                  {m.status === 'new' ? (
                    <Button size="sm" variant="secondary" onClick={() => mark.mutate({ id: m.id, status: 'done' })}>
                      <Check className="size-3.5" /> {t('Marquer traité', 'Mark as handled')}
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => mark.mutate({ id: m.id, status: 'new' })}>
                      <RotateCcw className="size-3.5" /> {m.status === 'spam' ? t('Pas un indésirable', 'Not junk') : t('Remettre à traiter', 'Move back to inbox')}
                    </Button>
                  )}
                  {m.status !== 'spam' && !sent && (
                    <Button size="sm" variant="ghost" onClick={() => mark.mutate({ id: m.id, status: 'spam' })}>
                      <Ban className="size-3.5" /> {t('Indésirable', 'Junk')}
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {data && <Pager page={page} pageSize={data.pageSize} total={data.total} onPage={setPage} unit={t('messages', 'messages')} />}
      {data && <Compose key={composing ? 'open' : 'closed'} open={composing} onClose={() => setComposing(false)} boxes={boxes} domain={domain} initialBox={box && boxes.includes(box) ? box : 'contact'} />}
      {data && <BoxSettings key={settings ? 'open' : 'closed'} open={settings} onClose={() => setSettings(false)} boxes={boxes} domain={domain} rootSending={data.rootSending} />}
    </div>
  )
}
