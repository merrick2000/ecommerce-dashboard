/**
 * « Recommanderiez-vous Zuri à un autre vendeur ? » : posé une seule fois, après les premières ventes.
 * Note de 0 à 10, puis un mot (témoignage publiable avec accord, ou ce qu'il faut améliorer).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Heart, X } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '@/components/Toast'
import { Button, Checkbox, cx, Input, Textarea } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'

export function ReviewPrompt() {
  const qc = useQueryClient()
  const toast = useToast()
  const { data } = useQuery({ queryKey: ['seller-review'], queryFn: () => api.get<{ ask: boolean; addWord?: boolean }>('/reviews'), staleTime: 10 * 60_000 })
  const [score, setScore] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [consent, setConsent] = useState(true)
  const [role, setRole] = useState('')
  const [done, setDone] = useState(false)
  const send = useMutation({
    mutationFn: () => api.post('/reviews', { score, comment: comment.trim() || undefined, consent: score != null && score >= 7 && consent, publishRole: role.trim() || undefined }),
    onSuccess: () => {
      setDone(true)
      void qc.invalidateQueries({ queryKey: ['seller-review'] })
    },
    onError: (e) => toast.error(e),
  })
  const dismiss = useMutation({ mutationFn: () => api.post('/reviews/dismiss'), onSuccess: () => void qc.setQueryData(['seller-review'], { ask: false }) })

  const sentConsent = score != null && score >= 7 && consent
  // Avis positif envoyé sans texte (maintenant ou avant) : on propose d'ajouter un mot, sans obligation.
  if ((done && sentConsent && !comment.trim()) || (!done && data?.addWord)) return <AddWord />
  if (done)
    return (
      <div className="mb-4 rounded-xl border border-line bg-surface p-4 text-sm">
        <p className="font-semibold">{t('Merci pour votre réponse.', 'Thanks for your answer.')}</p>
        <p className="mt-0.5 text-muted">{score != null && score <= 6 ? t('Nous allons vous contacter pour comprendre ce qui ne va pas et le corriger.', 'We will contact you to understand what is wrong and fix it.') : t('Elle nous aide énormément à faire connaître Zuri.', 'It really helps us spread the word about Zuri.')}</p>
      </div>
    )
  if (!data?.ask) return null
  const happy = score != null && score >= 7
  return (
    <div className="mb-4 rounded-xl border border-accent/30 bg-accent/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Heart className="size-4 text-accent" /> {t('Recommanderiez-vous Zuri à un autre vendeur ?', 'Would you recommend Zuri to another seller?')}
        </p>
        <button type="button" onClick={() => dismiss.mutate()} className="rounded-md p-1 text-muted hover:bg-surface-2 hover:text-fg" aria-label={t('Plus tard', 'Later')} title={t('Plus tard', 'Later')}>
          <X className="size-4" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label={t('Note de 0 à 10', 'Score from 0 to 10')}>
        {Array.from({ length: 11 }, (_, n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={score === n}
            onClick={() => setScore(n)}
            className={cx('tabular size-9 rounded-lg border text-sm font-semibold transition-colors', score === n ? 'border-accent bg-accent text-accent-fg' : 'border-line bg-surface hover:border-accent')}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[12px] text-muted sm:max-w-[33rem]">
        <span>{t('Pas du tout', 'Not at all')}</span>
        <span>{t('Oui, sans hésiter', 'Yes, without a doubt')}</span>
      </div>
      {score != null && (
        <div className="mt-3 space-y-3">
          <Textarea
            label={happy ? t('En une ou deux phrases, qu’est-ce que Zuri a changé pour vous ?', 'In one or two sentences, what has Zuri changed for you?') : t('Qu’est-ce qui vous manque ou vous gêne ?', 'What is missing or bothering you?')}
            rows={3}
            maxLength={1000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={happy ? t('Ex. Je reçois mes commandes sur mon téléphone et mon équipe confirme tout de suite.', 'E.g. I get my orders on my phone and my team confirms them right away.') : t('Ex. Je n’arrive pas à configurer la livraison.', 'E.g. I can’t set up delivery.')}
          />
          {happy && (
            <>
              <Input label={t('Ce que vous vendez et votre ville', 'What you sell and your city')} optional value={role} onChange={(e) => setRole(e.target.value)} maxLength={120} placeholder={t('Ex. Boutique de perruques, Abidjan', 'E.g. Wig shop, Abidjan')} />
              <label className="flex cursor-pointer items-start gap-2 text-[13px]">
                <Checkbox checked={consent} onChange={setConsent} label={t('Accord de publication', 'Permission to publish')} className="mt-0.5" />
                <span>{t('J’accepte que ce témoignage soit publié sur zurisell.store avec mon prénom et le lien de ma boutique.', 'I agree that this testimonial may be published on zurisell.store with my first name and my store link.')}</span>
              </label>
            </>
          )}
          <Button variant="primary" onClick={() => send.mutate()} loading={send.isPending}>
            {t('Envoyer', 'Send')}
          </Button>
        </div>
      )}
    </div>
  )
}

/** « Un mot pour les autres vendeurs ? » : proposé une seule fois après un avis positif sans texte. */
function AddWord() {
  const qc = useQueryClient()
  const toast = useToast()
  const [text, setText] = useState('')
  const [sent, setSent] = useState<'word' | 'skip' | null>(null)
  const send = useMutation({
    mutationFn: (comment: string) => api.post('/reviews/word', { comment }),
    onSuccess: (_r, comment) => {
      setSent(comment ? 'word' : 'skip')
      qc.setQueryData(['seller-review'], { ask: false, addWord: false })
    },
    onError: (e) => toast.error(e),
  })
  if (sent === 'skip') return null
  if (sent === 'word')
    return (
      <div className="mb-4 rounded-xl border border-line bg-surface p-4 text-sm">
        <p className="font-semibold">{t('Merci beaucoup.', 'Thank you so much.')}</p>
        <p className="mt-0.5 text-muted">{t('Votre témoignage apparaîtra bientôt sur zurisell.store, avec le lien de votre boutique.', 'Your testimonial will soon appear on zurisell.store, with your store link.')}</p>
      </div>
    )
  return (
    <div className="mb-4 rounded-xl border border-accent/30 bg-accent/5 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Heart className="size-4 text-accent" /> {t('Merci pour votre note. Un mot pour les autres vendeurs ?', 'Thanks for your score. A word for other sellers?')}
      </p>
      <p className="mt-1 text-[13px] text-muted">{t('Avec une ou deux phrases, votre témoignage peut apparaître sur zurisell.store avec le lien de votre boutique : de la visibilité en plus pour vous.', 'With one or two sentences, your testimonial can appear on zurisell.store with your store link: extra visibility for you.')}</p>
      <Textarea
        wrapClass="mt-3"
        aria-label={t('Votre témoignage', 'Your testimonial')}
        rows={3}
        maxLength={1000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t('Ex. Je reçois mes commandes sur mon téléphone et mon équipe confirme tout de suite.', 'E.g. I get my orders on my phone and my team confirms them right away.')}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="primary" disabled={text.trim().length < 10} loading={send.isPending && !!text} onClick={() => send.mutate(text.trim())}>
          {t('Envoyer', 'Send')}
        </Button>
        <Button variant="ghost" disabled={send.isPending} onClick={() => send.mutate('')}>
          {t('Non merci', 'No thanks')}
        </Button>
      </div>
    </div>
  )
}
