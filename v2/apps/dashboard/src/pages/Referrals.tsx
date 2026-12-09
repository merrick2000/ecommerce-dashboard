/**
 * Parrainage : le lien personnel du vendeur, comment ça marche, ses filleuls et les mois gagnés.
 * Un mois Pro offert au parrain et au filleul dès la première vente du filleul.
 */
import { Pager } from '@/components/Pager'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Copy, Gift, MessageCircle, Share2, Store, UserPlus, Wallet } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Logo } from '@/components/layout/Guards'
import { useToast } from '@/components/Toast'
import { Badge, Button, buttonClass, Card, ErrorState, Skeleton } from '@/components/ui'
import { useMe } from '@/hooks/auth'
import { api } from '@/lib/api'
import { intlLocale, lmap, t } from '@/lib/i18n'
import { LAST_STORE_KEY, readLocal } from '@/lib/storage'

interface ReferralData {
  code: string
  link: string
  reward: { plan: string; months: number; cap: number }
  stats: { signed: number; sold: number; monthsEarned: number }
  referrals: { name: string; createdAt: string; stage: 'signed' | 'store' | 'sold' }[]
  page: number
  pageSize: number
}

const STAGE_LABEL = lmap({ signed: ['Inscrit', 'Signed up'], store: ['Boutique créée', 'Store created'], sold: ['A vendu : mois gagné', 'Has sold: month earned'] })
const STAGE_TONE = { signed: 'neutral', store: 'amber', sold: 'green' } as const

export default function Referrals() {
  const { data: me } = useMe()
  const toast = useToast()
  const [page, setPage] = useState(1)
  const { data, error, isPending, refetch } = useQuery({ queryKey: ['referrals', page], queryFn: () => api.get<ReferralData>('/referrals', { page }), placeholderData: (prev) => prev })
  const last = readLocal(LAST_STORE_KEY) ?? me?.stores[0]?.id
  const message = data ? t(`Je vends en ligne avec Zuri : paiement à la livraison, Mobile Money, commandes sur le téléphone, sans commission. Crée ta boutique gratuitement avec mon lien : ${data.link}`, `I sell online with Zuri: cash on delivery, Mobile Money, orders on my phone, no commission. Create your store for free with my link: ${data.link}`) : ''
  const copy = async (text: string, msg: string) => {
    await navigator.clipboard?.writeText(text)
    toast.success(msg)
  }
  const share = async () => {
    if (navigator.share) await navigator.share({ title: 'Zuri', text: message }).catch(() => undefined)
    else await copy(message, t('Message copié', 'Message copied'))
  }

  const embedded = Boolean(useParams().storeId)
  return (
    <div className={embedded ? '' : 'min-h-dvh bg-bg'}>
      {!embedded && (
        <>
          <header className="flex h-14 items-center justify-between border-b border-line bg-surface px-4 sm:px-6">
            <Logo />
            {last && (
              <Link to={`/stores/${last}`} className="flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
                <ArrowLeft className="size-4" /> {t('Retour à ma boutique', 'Back to my store')}
              </Link>
            )}
          </header>
        </>
      )}
      <main className={embedded ? 'mx-auto max-w-4xl space-y-5' : 'mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6'}>
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Gift className="size-6 text-accent" /> {t('Parrainage', 'Referrals')}
          </h1>
          <p className="mt-1 text-muted">{t('Invitez d’autres vendeurs : à leur première vente, vous gagnez chacun un mois de Zuri Pro offert.', 'Invite other sellers: when they make their first sale, you each get a free month of Zuri Pro.')}</p>
        </div>
        {error && !data ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : isPending ? (
          <Skeleton className="h-64 rounded-xl" />
        ) : (
          <>
            <Card title={t('Votre lien', 'Your link')}>
              <div className="space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <code className="flex-1 truncate rounded-lg border border-line bg-surface-2 px-3 py-2.5 text-sm">{data.link}</code>
                  <Button variant="secondary" onClick={() => void copy(data.link, t('Lien copié', 'Link copied'))}>
                    <Copy className="size-4" /> {t('Copier', 'Copy')}
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a className={buttonClass('primary', 'md')} href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener">
                    <MessageCircle className="size-4" /> {t('Partager sur WhatsApp', 'Share on WhatsApp')}
                  </a>
                  <Button variant="secondary" onClick={() => void share()}>
                    <Share2 className="size-4" /> {t('Autres applications', 'Other apps')}
                  </Button>
                </div>
                <p className="text-[13px] text-muted">{t('Votre code :', 'Your code:')} <strong>{data.code}</strong>. {t('Il reste valable 90 jours sur le téléphone de la personne, même si elle s’inscrit plus tard.', 'It stays valid for 90 days on the person’s phone, even if they sign up later.')}</p>
              </div>
            </Card>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: UserPlus, title: t('1. Partagez votre lien', '1. Share your link'), text: t('En statut WhatsApp, dans vos groupes de vendeurs, à vos amis qui vendent en ligne.', 'In your WhatsApp status, in your seller groups, to friends who sell online.') },
                { icon: Store, title: t('2. Ils créent leur boutique', '2. They create their store'), text: t('Gratuitement, sans carte bancaire, en 2 minutes.', 'For free, no credit card, in 2 minutes.') },
                { icon: Wallet, title: t('3. Première vente : 1 mois offert', '3. First sale: 1 free month'), text: t(`À sa première vente payée ou livrée, vous recevez tous les deux un mois Pro (jusqu’à ${data.reward.cap} mois pour vous).`, `On their first paid or delivered sale, you both get a month of Pro (up to ${data.reward.cap} months for you).`) },
              ].map((s) => (
                <div key={s.title} className="rounded-xl border border-line bg-surface p-4">
                  <s.icon className="size-5 text-accent" />
                  <p className="mt-2 font-semibold">{s.title}</p>
                  <p className="mt-1 text-[13px] text-muted">{s.text}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                [t('Inscrits', 'Signed up'), data.stats.signed],
                [t('Ont vendu', 'Have sold'), data.stats.sold],
                [t('Mois gagnés', 'Months earned'), data.stats.monthsEarned],
              ].map(([label, n]) => (
                <div key={label} className="rounded-xl border border-line bg-surface p-4 text-center">
                  <p className="tabular text-2xl font-bold">{n}</p>
                  <p className="text-[13px] text-muted">{label}</p>
                </div>
              ))}
            </div>

            <Card title={`${t('Vos filleuls', 'Your referrals')} (${data.stats.signed})`}>
              {data.referrals.length ? (
                <ul className="divide-y divide-line text-sm">
                  {data.referrals.map((r, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                      <span>
                        <strong>{r.name || t('Vendeur', 'Seller')}</strong> <span className="text-muted">· {t('inscrit le', 'signed up')} {new Date(r.createdAt).toLocaleDateString(intlLocale(), { day: 'numeric', month: 'short' })}</span>
                      </span>
                      <Badge tone={STAGE_TONE[r.stage]}>{STAGE_LABEL[r.stage]}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">{t('Personne pour l’instant. Partagez votre lien : chaque vendeur qui fait sa première vente vous rapporte un mois.', 'No one yet. Share your link: each seller who makes their first sale earns you a month.')}</p>
              )}
              <Pager page={data.page} pageSize={data.pageSize} total={data.stats.signed} onPage={setPage} />
            </Card>
          </>
        )}
      </main>
    </div>
  )
}
