/** Super admin : messages reçus par la page contact du site (zurisell.store/contact). */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Mail, MessageCircle, RotateCcw, Search, Send } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useToast } from '@/components/Toast'
import { Badge, Button, buttonClass, EmptyState, ErrorState, Input, ListSkeleton, Segmented, Textarea } from '@/components/ui'
import { useDebounced } from '@/hooks/useDebounced'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { fdate } from './shared'

interface Message {
  id: number
  name: string
  email: string
  phone: string | null
  message: string
  page: string | null
  lang: string | null
  status: 'new' | 'done'
  source: 'form' | 'email'
  handledAt: string | null
  replies: { at: string; body: string; by: string }[]
  createdAt: string
  userId: number | null
}

/** Réponse envoyée par Zuri depuis contact@zurisell.store (le client voit cette adresse, pas ton Gmail). */
function ReplyBox({ m, onDone }: { m: Message; onDone: () => void }) {
  const toast = useToast()
  const [body, setBody] = useState('')
  const send = useMutation({
    mutationFn: () => api.post(`/admin/messages/${m.id}/reply`, { body: body.trim() }),
    onSuccess: () => {
      toast.success(t('Réponse envoyée depuis contact@zurisell.store', 'Reply sent from contact@zurisell.store'))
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
        hint={t(`Envoyée à ${m.email} depuis contact@zurisell.store, avec son message cité en dessous. Sa réponse arrivera sur contact@zurisell.store.`, `Sent to ${m.email} from contact@zurisell.store, with their message quoted below. Their reply will arrive at contact@zurisell.store.`)}
      />
      <Button type="submit" size="sm" variant="primary" loading={send.isPending} disabled={body.trim().length < 2}>
        <Send className="size-3.5" /> {t('Envoyer la réponse', 'Send reply')}
      </Button>
    </form>
  )
}

export default function AdminMessages() {
  const qc = useQueryClient()
  const toast = useToast()
  const [status, setStatus] = useState<'new' | 'done' | 'all'>('new')
  const [search, setSearch] = useState('')
  const [openReply, setOpenReply] = useState<number | null>(null)
  const q = useDebounced(search.trim(), 300)
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['admin', 'messages', status, q],
    queryFn: () => api.get<{ total: number; counts: { new: number; done: number }; mailboxUrl: string | null; data: Message[] }>('/admin/messages', { status, q: q || undefined }),
    placeholderData: keepPreviousData,
  })
  const mark = useMutation({
    mutationFn: (v: { id: number; status: 'new' | 'done' }) => api.patch(`/admin/messages/${v.id}`, { status: v.status }),
    onSuccess: (_r, v) => {
      toast.success(v.status === 'done' ? t('Message marqué traité', 'Message marked as handled') : t('Message remis à traiter', 'Message moved back to inbox'))
      void qc.invalidateQueries({ queryKey: ['admin', 'messages'] })
      void qc.invalidateQueries({ queryKey: ['admin', 'overview'] })
    },
    onError: (e) => toast.error(e),
  })
  const counts = data?.counts
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{t('Messages', 'Messages')}</h1>
        <p className="text-sm text-muted">{t('Envoyés depuis la page contact du site, ou reçus sur contact@zurisell.store.', 'Sent from the site contact page, or received at contact@zurisell.store.')}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Segmented
          label={t('État', 'Status')}
          value={status}
          onChange={setStatus}
          options={[
            { value: 'new', label: `${t('À traiter', 'To handle')}${counts ? ` (${counts.new})` : ''}` },
            { value: 'done', label: `${t('Traités', 'Handled')}${counts ? ` (${counts.done})` : ''}` },
            { value: 'all', label: t('Tous', 'All') },
          ]}
        />
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 z-[1] size-4 -translate-y-1/2 text-subtle" />
          <Input type="search" aria-label={t('Rechercher', 'Search')} placeholder={t('Nom, email, contenu', 'Name, email, content')} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton rows={4} />
      ) : !data.data.length ? (
        <EmptyState icon={<Mail className="size-5" />} title={status === 'new' ? t('Aucun message à traiter', 'No messages to handle') : t('Aucun message', 'No messages')} description={t('Les messages envoyés depuis zurisell.store/contact apparaissent ici.', 'Messages sent from zurisell.store/contact appear here.')} />
      ) : (
        <ul className="space-y-3">
          {data.data.map((m) => {
            const wa = m.phone ? `https://wa.me/${m.phone.replace(/\D/g, '')}` : null
            return (
              <li key={m.id} className="rounded-xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{m.name}</span>
                      {m.status === 'new' ? <Badge tone="amber">{t('À traiter', 'To handle')}</Badge> : <Badge tone="green">{t('Traité', 'Handled')}</Badge>}
                      <Badge tone="neutral">{m.source === 'email' ? t('Email reçu', 'Email received') : t('Formulaire', 'Form')}</Badge>
                      {m.lang === 'en' && <Badge tone="neutral">{t('Anglais', 'English')}</Badge>}
                      {m.userId && (
                        <Link to={`/admin/users/${m.userId}`} className="text-[13px] font-medium text-accent hover:underline">
                          {t('Voir le compte', 'View account')}
                        </Link>
                      )}
                    </p>
                    <p className="mt-0.5 text-[13px] break-all text-muted">{[m.email, m.phone].filter(Boolean).join(' · ')}</p>
                  </div>
                  <span className="text-[13px] text-muted">
                    {fdate(m.createdAt, true)}
                    {m.page ? ` · ${m.page}` : ''}
                  </span>
                </div>
                <p className="mt-3 text-sm whitespace-pre-wrap">{m.message}</p>
                {m.replies?.map((r) => (
                  <div key={r.at} className="mt-3 rounded-lg border-l-2 border-accent bg-surface-2 px-3 py-2">
                    <p className="text-[12px] text-muted">
                      {t('Réponse de', 'Reply by')} {r.by} · {fdate(r.at, true)}
                    </p>
                    <p className="mt-1 text-sm whitespace-pre-wrap">{r.body}</p>
                  </div>
                ))}
                {openReply === m.id && <ReplyBox m={m} onDone={() => (setOpenReply(null), void qc.invalidateQueries({ queryKey: ['admin', 'messages'] }), void qc.invalidateQueries({ queryKey: ['admin', 'overview'] }))} />}
                <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                  {openReply !== m.id && (
                    <Button size="sm" variant="primary" onClick={() => setOpenReply(m.id)}>
                      <Mail className="size-3.5" /> {m.replies?.length ? t('Répondre encore', 'Reply again') : t('Répondre', 'Reply')}
                    </Button>
                  )}
                  {m.source === 'email' && data.mailboxUrl && (
                    <a className={buttonClass('secondary', 'sm')} href={data.mailboxUrl} target="_blank" rel="noopener">
                      <Mail className="size-3.5" /> {t('Ouvrir la boîte mail', 'Open the mailbox')}
                    </a>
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
                      <RotateCcw className="size-3.5" /> {t('Remettre à traiter', 'Move back to inbox')}
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
