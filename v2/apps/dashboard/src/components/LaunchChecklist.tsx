/**
 * « Lancez votre boutique » : les étapes jusqu'à la première vente, cochées d'après ce que le vendeur a vraiment fait.
 * Disparaît une fois tout terminé (ou masquée par le vendeur sur cet appareil).
 */
import { useQuery } from '@tanstack/react-query'
import { Check, ChevronRight, Copy, MessageCircle, Rocket, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useToast } from '@/components/Toast'
import { buttonClass, cx } from '@/components/ui'
import { useCan, useStoreId } from '@/hooks/auth'
import { api } from '@/lib/api'
import { readLocal, writeLocal } from '@/lib/storage'
import { t } from '@/lib/i18n'

type Step = 'store' | 'product' | 'delivery' | 'payment' | 'notifications' | 'share' | 'order' | 'checkin'
interface Launch {
  steps: { key: Step; done: boolean }[]
  done: boolean
  kind: 'physical' | 'digital'
  ticketing?: boolean
  storeUrl: string
  productUrl: string | null
}

export function LaunchChecklist() {
  const storeId = useStoreId()
  const toast = useToast()
  const canEdit = useCan('products.edit')
  const hideKey = `launch-hidden:${storeId}`
  const [hidden, setHidden] = useState(() => readLocal(hideKey) === '1')
  const { data } = useQuery({ queryKey: ['store', storeId, 'launch'], queryFn: () => api.get<Launch>(`/stores/${storeId}/launch`), enabled: canEdit && !hidden, staleTime: 60_000 })
  if (!data || data.done || hidden) return null

  const base = `/stores/${storeId}`
  const link = data.productUrl ?? data.storeUrl
  const copy = async () => {
    await navigator.clipboard?.writeText(link)
    toast.success(t('Lien copié', 'Link copied'))
  }
  const wa = `https://wa.me/?text=${encodeURIComponent(`${t('Découvrez ma boutique :', 'Check out my store:')} ${link}`)}`
  const doneCount = data.steps.filter((s) => s.done).length
  const pct = Math.round((doneCount / data.steps.length) * 100)
  const next = data.steps.find((s) => !s.done)?.key

  const STEPS: Record<Step, { title: string; text: string; action?: ReactNode }> = data.ticketing ? eventSteps() : {
    store: { title: t('Créer la boutique', 'Create the store'), text: t('C’est fait, votre boutique est en ligne.', 'Done, your store is online.') },
    product: {
      title: data.kind === 'digital' ? t('Ajouter votre produit et son fichier', 'Add your product and its file') : t('Ajouter votre premier produit', 'Add your first product'),
      text: data.kind === 'digital' ? t('Le fichier ou le lien est envoyé tout seul au client après paiement.', 'The file or link is sent to the customer automatically after payment.') : t('Photos, prix et description : votre page de vente est prête.', 'Photos, price and description: your sales page is ready.'),
      action: (
        <Link to={`${base}/products/new`} className={buttonClass('primary', 'sm')}>
          {t('Ajouter un produit', 'Add a product')}
        </Link>
      ),
    },
    delivery: {
      title: t('Ajouter vos zones de livraison', 'Add your delivery zones'),
      text: t('Villes livrées, frais et délai : le client voit le prix exact avant de commander.', 'Cities, fees and delivery time: the customer sees the exact price before ordering.'),
      action: (
        <Link to={`${base}/zones`} className={buttonClass('primary', 'sm')}>
          {t('Ajouter une zone', 'Add a zone')}
        </Link>
      ),
    },
    payment: {
      title: t('Brancher le paiement Mobile Money', 'Connect Mobile Money payments'),
      text: t('L’argent arrive directement sur votre compte, retrait le jour même ou sous 24 h.', 'The money goes straight to your account, with same-day or 24-hour withdrawal.'),
      action: (
        <Link to={`${base}/settings?tab=payments`} className={buttonClass('primary', 'sm')}>
          {t('Connecter un paiement', 'Connect a payment method')}
        </Link>
      ),
    },
    notifications: {
      title: t('Recevoir vos commandes sur le téléphone', 'Get your orders on your phone'),
      text: t('Une alerte à chaque commande, pour appeler le client tout de suite.', 'An alert for every order, so you can call the customer right away.'),
      action: (
        <Link to={`${base}/notifications`} className={buttonClass('primary', 'sm')}>
          {t('Activer les alertes', 'Turn on alerts')}
        </Link>
      ),
    },
    share: {
      title: t('Partager votre lien', 'Share your link'),
      text: t('En statut WhatsApp, dans vos groupes, votre bio ou vos pubs Facebook et TikTok.', 'In your WhatsApp status, your groups, your bio or your Facebook and TikTok ads.'),
      action: (
        <span className="flex flex-wrap gap-2">
          <a href={wa} target="_blank" rel="noopener" className={buttonClass('primary', 'sm')}>
            <MessageCircle className="size-3.5" /> WhatsApp
          </a>
          <button type="button" onClick={() => void copy()} className={buttonClass('secondary', 'sm')}>
            <Copy className="size-3.5" /> {t('Copier le lien', 'Copy link')}
          </button>
        </span>
      ),
    },
    order: { title: t('Recevoir votre première commande', 'Get your first order'), text: t('Elle apparaîtra ici dès qu’un client commande. Vous serez prévenu sur votre téléphone.', 'It will show up here as soon as a customer orders. You will be alerted on your phone.') },
    checkin: { title: '', text: '' },
  }

  /** Events store: the same journey, told for an organizer (event, tickets, entrance). */
  function eventSteps(): Record<Step, { title: string; text: string; action?: ReactNode }> {
    const shareAction = (
      <span className="flex flex-wrap gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(`${t('Réservez votre billet :', 'Get your ticket:')} ${link}`)}`} target="_blank" rel="noopener" className={buttonClass('primary', 'sm')}>
          <MessageCircle className="size-3.5" /> WhatsApp
        </a>
        <button type="button" onClick={() => void copy()} className={buttonClass('secondary', 'sm')}>
          <Copy className="size-3.5" /> {t('Copier le lien', 'Copy link')}
        </button>
      </span>
    )
    const go = (to: string, label: string) => (
      <Link to={`${base}/${to}`} className={buttonClass('primary', 'sm')}>
        {label}
      </Link>
    )
    const none = { title: '', text: '' }
    return {
      product: { title: t('Créer votre événement', 'Create your event'), text: t('Date, lieu, prix et places.', 'Date, place, price and seats.'), action: go('products/new', t('Créer', 'Create')) },
      payment: { title: t('Brancher le paiement', 'Connect payments'), text: t('Mobile money et carte, l’argent arrive sur votre compte.', 'Mobile money and card, straight to your account.'), action: go('settings?tab=payments', t('Brancher', 'Connect')) },
      share: { title: t('Partager le lien', 'Share the link'), text: t('WhatsApp, groupes, réseaux.', 'WhatsApp, groups, social media.'), action: shareAction },
      order: { title: t('Vendre votre premier billet', 'Sell your first ticket'), text: t('Le client reçoit son code par email.', 'The customer gets their code by email.') },
      store: none,
      notifications: none,
      checkin: none,
      delivery: none,
    }
  }

  return (
    <section className="mb-4 rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-semibold">
            <Rocket className="size-4 text-accent" /> {data.ticketing ? t('Lancez votre billetterie', 'Launch your ticketing') : t('Lancez votre boutique', 'Launch your store')}
          </p>
          <p className="mt-0.5 text-[13px] text-muted">
            {doneCount} {doneCount > 1 ? t('étapes', 'steps') : t('étape', 'step')} {t('sur', 'of')} {data.steps.length} {data.ticketing ? t('.', 'done.') : t(': encore un peu et vous recevez vos premières commandes.', 'done: a little more and you will get your first orders.')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            writeLocal(hideKey, '1')
            setHidden(true)
          }}
          className="rounded-md p-1 text-muted hover:bg-surface-2 hover:text-fg"
          aria-label={t('Masquer', 'Hide')}
          title={t('Masquer', 'Hide')}
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="mt-3 h-2 rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('Progression', 'Progress')}>
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
      </div>
      <ol className="mt-4 space-y-2">
        {data.steps.map((s) => {
          const info = STEPS[s.key]
          const isNext = s.key === next
          return (
            <li key={s.key} className={cx('flex gap-3 rounded-lg p-3', isNext ? 'border border-accent/40 bg-accent/5' : 'border border-transparent')}>
              <span className={cx('mt-0.5 grid size-6 shrink-0 place-items-center rounded-full', s.done ? 'bg-emerald-500 text-white' : 'border border-line-strong text-muted')}>
                {s.done ? <Check className="size-3.5" /> : <ChevronRight className="size-3.5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cx('text-sm font-medium', s.done && 'text-muted line-through')}>{info.title}</p>
                {!s.done && <p className="mt-0.5 text-[13px] text-muted">{info.text}</p>}
                {!s.done && isNext && info.action && <div className="mt-2">{info.action}</div>}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
