/** Super admin : avis des vendeurs (note sur 10), témoignages à valider avant publication sur zurisell.store. */
import { Pager } from '@/components/Pager'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, MessageSquareQuote, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useToast } from '@/components/Toast'
import { Badge, Button, EmptyState, ErrorState, ListSkeleton, Segmented, Textarea } from '@/components/ui'
import { api } from '@/lib/api'
import { lmap, t } from '@/lib/i18n'
import { fdate } from './shared'

interface Review {
  id: number
  userId: number
  name: string
  email: string
  score: number | null
  comment: string | null
  consent: boolean
  publishName: string | null
  publishRole: string | null
  storeUrl: string | null
  status: 'pending' | 'approved' | 'rejected' | 'private'
  updatedAt: string
}

const STATUS_LABEL = lmap<Review['status']>({
  pending: ['À valider', 'To review'],
  approved: ['Publié', 'Published'],
  rejected: ['Refusé', 'Rejected'],
  private: ['Privé', 'Private'],
})
const STATUS_TONE: Record<Review['status'], 'amber' | 'green' | 'red' | 'neutral'> = { pending: 'amber', approved: 'green', rejected: 'red', private: 'neutral' }

export default function AdminReviews() {
  const qc = useQueryClient()
  const toast = useToast()
  const [status, setStatus] = useState<'all' | 'pending' | 'approved'>('all')
  const [writing, setWriting] = useState<{ id: number; text: string } | null>(null)
  const [page, setPage] = useState(1)
  useEffect(() => setPage(1), [status])
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['admin', 'reviews', status, page], queryFn: () => api.get<{ nps: number | null; answers: number; pending: number; total: number; page: number; pageSize: number; data: Review[] }>('/admin/reviews', { status, page }), placeholderData: (prev) => prev })
  const mark = useMutation({
    mutationFn: (v: { id: number; status: 'approved' | 'rejected'; comment?: string }) => api.patch(`/admin/reviews/${v.id}`, { status: v.status, comment: v.comment }),
    onSuccess: (_r, v) => {
      setWriting(null)
      toast.success(v.status === 'approved' ? t('Témoignage publié sur le site', 'Testimonial published on the site') : t('Témoignage refusé', 'Testimonial rejected'))
      void qc.invalidateQueries({ queryKey: ['admin', 'reviews'] })
      void qc.invalidateQueries({ queryKey: ['admin', 'overview'] })
    },
    onError: (e) => toast.error(e),
  })
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('Avis des vendeurs', 'Seller reviews')}</h1>
          <p className="text-sm text-muted">{t('Demandé dans le tableau de bord après les premières ventes. Les témoignages publiés apparaissent sur zurisell.store.', 'Asked in the dashboard after the first sales. Published testimonials appear on zurisell.store.')}</p>
        </div>
        {data && (
          <div className="text-right">
            <p className="text-[13px] text-muted">{t('Score de recommandation', 'Recommendation score')}</p>
            <p className="tabular text-2xl font-bold">{data.nps == null ? '-' : data.nps}</p>
            <p className="text-[12px] text-muted">{data.answers} {data.answers > 1 ? t('réponses', 'answers') : t('réponse', 'answer')}</p>
          </div>
        )}
      </div>
      <Segmented
        label={t('Filtre', 'Filter')}
        value={status}
        onChange={setStatus}
        options={[
          { value: 'all', label: t('Tous', 'All') },
          { value: 'pending', label: `${t('À valider', 'To review')}${data ? ` (${data.pending})` : ''}` },
          { value: 'approved', label: t('Publiés', 'Published') },
        ]}
      />
      {error && !data ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ListSkeleton rows={4} />
      ) : !data.data.length ? (
        <EmptyState icon={<MessageSquareQuote className="size-5" />} title={t('Aucun avis pour l’instant', 'No reviews yet')} description={t('La question est posée aux vendeurs après leur première vente payée ou livrée.', 'Sellers are asked after their first paid or delivered sale.')} />
      ) : (
        <ul className="space-y-3">
          {data.data.map((r) => (
            <li key={r.id} className="rounded-xl border border-line bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="flex flex-wrap items-center gap-2">
                  <span className={`tabular rounded-md px-2 py-0.5 text-sm font-bold ${r.score == null ? 'bg-surface-2' : r.score >= 9 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : r.score <= 6 ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'}`}>{r.score ?? '-'}/10</span>
                  <Link to={`/admin/users/${r.userId}`} className="font-semibold hover:underline">
                    {r.name}
                  </Link>
                  <Badge tone={STATUS_TONE[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                  {r.consent && <Badge tone="neutral">{t('Accord de publication', 'Publishing consent')}</Badge>}
                </p>
                <span className="text-[13px] text-muted">{fdate(r.updatedAt, true)}</span>
              </div>
              {r.comment && <p className="mt-2 text-sm whitespace-pre-wrap">« {r.comment} »</p>}
              <p className="mt-1 text-[13px] text-muted">{[r.publishName, r.publishRole, r.storeUrl].filter(Boolean).join(' · ')}</p>
              {r.consent && !r.comment && r.status !== 'rejected' && (
                <div className="mt-3 border-t border-line pt-3">
                  {writing?.id === r.id ? (
                    <div className="space-y-2">
                      <Textarea
                        label={t('Texte du témoignage', 'Testimonial text')}
                        hint={t('Écrivez les mots du vendeur (par exemple ce qu’il vous a dit sur WhatsApp), et faites-lui valider avant de publier.', 'Write the seller’s own words (for example what they told you on WhatsApp) and have them approve it before publishing.')}
                        value={writing.text}
                        maxLength={1000}
                        onChange={(e) => setWriting({ id: r.id, text: e.target.value })}
                      />
                      <div className="flex gap-2">
                        <Button size="sm" variant="primary" disabled={writing.text.trim().length < 10 || mark.isPending} onClick={() => mark.mutate({ id: r.id, status: 'approved', comment: writing.text.trim() })}>
                          <Check className="size-3.5" /> {t('Publier sur le site', 'Publish on the site')}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setWriting(null)}>
                          {t('Annuler', 'Cancel')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13px] text-muted">{t('Le vendeur accepte d’être cité mais n’a rien écrit : il faut un texte pour l’afficher sur le site.', 'The seller agreed to be quoted but wrote nothing: a text is needed to show it on the site.')}</p>
                      <Button size="sm" variant="secondary" onClick={() => setWriting({ id: r.id, text: '' })}>
                        <MessageSquareQuote className="size-3.5" /> {t('Ajouter son texte', 'Add their text')}
                      </Button>
                    </div>
                  )}
                </div>
              )}
              {r.consent && r.comment && (
                <div className="mt-3 flex gap-2 border-t border-line pt-3">
                  {r.status !== 'approved' && (
                    <Button size="sm" variant="primary" onClick={() => mark.mutate({ id: r.id, status: 'approved' })}>
                      <Check className="size-3.5" /> {t('Publier sur le site', 'Publish on the site')}
                    </Button>
                  )}
                  {r.status !== 'rejected' && (
                    <Button size="sm" variant="ghost" onClick={() => mark.mutate({ id: r.id, status: 'rejected' })}>
                      <X className="size-3.5" /> {r.status === 'approved' ? t('Retirer du site', 'Remove from the site') : t('Refuser', 'Reject')}
                    </Button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {data && <Pager page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} unit={t('avis', 'reviews')} />}
    </div>
  )
}
