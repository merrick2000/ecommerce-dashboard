/**
 * Presentation page of the store site beta, opened from the campaign email, the push and the home card.
 * Explains what the beta opens, shows the time left, and lets the seller join in one click.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { ArrowRight, Check, ChevronDown, Clock, Lock, PartyPopper, Sparkles } from 'lucide-react'
import { Badge, Button, buttonClass, cx, Skeleton } from '@/components/ui'
import { useToast } from '@/components/Toast'
import { meKey, useMe, useStoreId } from '@/hooks/auth'
import { siteBetaKey, useSiteBeta } from '@/hooks/siteBeta'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'

const ART = '/illustrations/site-beta'

/** Time left before sign-ups close, ticking every second. */
function useLeft(iso: string | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!iso) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [iso])
  const ms = iso ? Math.max(0, new Date(iso).getTime() - now) : 0
  return { ms, h: Math.floor(ms / 3_600_000), m: Math.floor((ms % 3_600_000) / 60_000), s: Math.floor((ms % 60_000) / 1000) }
}

function Countdown({ closesAt }: { closesAt: string }) {
  const { h, m, s } = useLeft(closesAt)
  const cell = (v: number, label: string) => (
    <div className="min-w-[64px] rounded-xl bg-[#1c1917] px-3 py-2 text-center text-white">
      <p className="text-2xl font-extrabold tabular-nums leading-none sm:text-3xl">{String(v).padStart(2, '0')}</p>
      <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-white/60">{label}</p>
    </div>
  )
  return (
    <div className="flex items-center gap-2" aria-label={t(`Il reste ${h} heures et ${m} minutes`, `${h} hours and ${m} minutes left`)}>
      {cell(h, t('heures', 'hours'))}
      {cell(m, t('min', 'min'))}
      {cell(s, t('sec', 'sec'))}
    </div>
  )
}

const closing = (iso: string) => new Date(iso).toLocaleString(t('fr-FR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

function Feature({ n, art, title, text, points, flip }: { n: string; art: string; title: string; text: string; points: string[]; flip?: boolean }) {
  return (
    <section className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
      <img src={`${ART}/${art}.svg`} alt="" className={cx('w-full rounded-2xl', flip && 'md:order-2')} loading="lazy" width={480} height={320} />
      <div>
        <p className="text-[12px] font-extrabold tracking-widest text-amber-700">{n}</p>
        <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">{title}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
        <ul className="mt-4 space-y-2">
          {points.map((p) => (
            <li key={p} className="flex gap-2 text-[14.5px]">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Faq({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="group rounded-xl border border-line bg-surface px-4 py-3 open:pb-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
        {q}
        <ChevronDown className="size-4 shrink-0 text-muted transition group-open:rotate-180" aria-hidden />
      </summary>
      <div className="mt-2 text-[14.5px] leading-relaxed text-muted">{children}</div>
    </details>
  )
}

export default function SiteBeta() {
  const storeId = useStoreId()
  const { data: me } = useMe()
  const toast = useToast()
  const qc = useQueryClient()
  const [params, setParams] = useSearchParams()
  const q = useSiteBeta()
  const join = useMutation({ mutationFn: () => api.post<{ joined: boolean; already: boolean }>('/site-beta/join') })

  // Counted once per account on the server (super admins left out).
  useEffect(() => {
    void api.post('/site-beta/view').catch(() => undefined)
  }, [])

  // Back from the email confirmation: say it worked, once.
  useEffect(() => {
    if (params.get('joined') !== '1') return
    toast.success(t('Inscription confirmée : la bêta est ouverte sur votre compte.', 'Sign-up confirmed: the beta is open on your account.'))
    params.delete('joined')
    setParams(params, { replace: true })
    void qc.invalidateQueries({ queryKey: meKey })
  }, [params, setParams, toast, qc])

  if (q.isLoading || !q.data) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Skeleton className="h-[420px] w-full rounded-3xl" />
        <Skeleton className="h-60 w-full rounded-3xl" />
      </div>
    )
  }
  const b = q.data
  const editor = `/stores/${storeId}/site`

  const doJoin = () =>
    join.mutate(undefined, {
      onSuccess: () => {
        toast.success(t('C’est fait : la bêta est ouverte. Un guide arrive par email.', 'Done: the beta is open. A guide is on its way by email.'))
        void qc.invalidateQueries({ queryKey: siteBetaKey })
        void qc.invalidateQueries({ queryKey: meKey })
      },
      onError: (e) => {
        toast.error(e)
        void qc.invalidateQueries({ queryKey: siteBetaKey })
      },
    })

  const cta = (big = false) => {
    if (b.joined)
      return (
        <Link to={editor} className={cx(buttonClass('primary', big ? 'lg' : 'md'), 'w-full sm:w-auto')}>
          {t('Ouvrir l’éditeur du site', 'Open the site editor')} <ArrowRight className="size-4" />
        </Link>
      )
    if (b.state === 'open')
      return (
        <Button variant="primary" size={big ? 'lg' : 'md'} className="w-full sm:w-auto" loading={join.isPending} onClick={doJoin}>
          {t('Je m’inscris à la bêta', 'Join the beta')} <ArrowRight className="size-4" />
        </Button>
      )
    return null
  }

  const statusPanel = () => {
    if (b.joined)
      return (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-600/30 bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
          <PartyPopper className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">{t('Vous faites partie de la bêta', 'You are in the beta')}</p>
            <p className="mt-0.5 text-[14px] opacity-90">{t('Ouvrez l’éditeur pour créer votre site. Rien n’est visible par vos clients avant que vous publiiez.', 'Open the editor to build your site. Nothing is visible to your customers before you publish.')}</p>
          </div>
        </div>
      )
    if (b.state === 'open' && b.closesAt)
      return (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-amber-800 dark:text-amber-300">
            <Clock className="size-4" aria-hidden /> {t('Les inscriptions ferment dans', 'Sign-ups close in')}
          </p>
          <Countdown closesAt={b.closesAt} />
          <p className="text-[12.5px] text-muted">{t(`Fin : ${closing(b.closesAt)}. Ensuite, nous ne prendrons plus personne.`, `Ends: ${closing(b.closesAt)}. After that, we will not take anyone else.`)}</p>
        </div>
      )
    if (b.state === 'closed')
      return (
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
          <Lock className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
          <div>
            <p className="font-semibold">{t('Les inscriptions sont fermées', 'Sign-ups are closed')}</p>
            <p className="mt-0.5 text-[14px] text-muted">{t('Merci de votre intérêt. Le site de boutique ouvrira à tous après la bêta, nous vous préviendrons.', 'Thank you for your interest. The store website will open to everyone after the beta, we will let you know.')}</p>
          </div>
        </div>
      )
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
        <Sparkles className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
        <div>
          <p className="font-semibold">{t('Bientôt', 'Coming soon')}</p>
          <p className="mt-0.5 text-[14px] text-muted">
            {me?.isPlatformAdmin
              ? t('Aperçu super admin : la campagne n’est pas encore lancée. Les vendeurs verront ici le compte à rebours et le bouton d’inscription.', 'Super admin preview: the campaign has not started. Sellers will see the countdown and the sign-up button here.')
              : t('Les inscriptions à la bêta ne sont pas encore ouvertes.', 'Sign-ups to the beta are not open yet.')}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-14 pb-10 sm:space-y-20">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-[#f5efe4] text-[#1c1917] dark:bg-[#211d19] dark:text-[#f5efe4]">
        <div className="grid items-center gap-8 p-5 sm:p-8 md:grid-cols-[1.05fr_1fr] md:p-10">
          <div className="min-w-0 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="amber">{t('Bêta privée', 'Private beta')}</Badge>
              <span className="text-[13px] font-semibold opacity-70">{t('Inscriptions ouvertes 24 h', 'Sign-ups open for 24h')}</span>
            </div>
            <h1 className="text-[28px] font-extrabold leading-[1.08] tracking-tight sm:text-4xl md:text-[42px]">{t('Votre boutique mérite un vrai site.', 'Your store deserves a real website.')}</h1>
            <p className="text-[15.5px] leading-relaxed opacity-80 sm:text-base">
              {t(
                'Une page d’accueil qui donne envie, des pages, un menu, votre style. Créez le site de votre boutique sans aucune compétence technique, et publiez-le quand vous êtes prêt.',
                'A home page that makes people want to buy, pages, a menu, your style. Build your store website with no technical skill, and publish it when you are ready.',
              )}
            </p>
            {statusPanel()}
            <div className="space-y-2">
              {cta(true)}
              {!b.joined && b.state === 'open' && <p className="text-[12.5px] opacity-70">{t('Accès immédiat, offert pendant toute la bêta, quelle que soit votre formule.', 'Immediate access, free for the whole beta, whatever your plan.')}</p>}
            </div>
          </div>
          <img src={`${ART}/hero.svg`} alt={t('Aperçu d’un site de boutique sur ordinateur et téléphone', 'Preview of a store website on computer and phone')} className="w-full" width={640} height={400} />
        </div>
      </section>

      {/* What the beta opens */}
      <div className="space-y-12 px-1 sm:space-y-16">
        <div className="max-w-2xl">
          <p className="text-[12px] font-extrabold uppercase tracking-widest text-amber-700">{t('Ce que la bêta vous ouvre', 'What the beta opens for you')}</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{t('Tout ce qu’il faut pour un site à votre image', 'Everything for a website that looks like you')}</h2>
        </div>
        <Feature
          n="01"
          art="sections"
          title={t('Une page d’accueil qui raconte votre marque', 'A home page that tells your brand story')}
          text={t('Composez votre accueil avec des sections prêtes à remplir. Ajoutez, déplacez, retirez : l’aperçu se met à jour à côté, sur ordinateur et sur téléphone.', 'Build your home page with sections ready to fill. Add, move, remove: the preview updates next to it, on computer and phone.')}
          points={[
            t('Grand diaporama de photos avec texte et bouton', 'Big photo slideshow with text and button'),
            t('Vidéo YouTube, Vimeo ou fichier', 'YouTube, Vimeo or file video'),
            t('Produits mis en avant, catégories, histoire de votre marque', 'Featured products, categories, your brand story'),
            t('Avis de vos clients, questions fréquentes, points forts', 'Customer reviews, FAQ, highlights'),
          ]}
        />
        <Feature
          flip
          n="02"
          art="pages"
          title={t('Des pages et un menu, comme un vrai site', 'Pages and a menu, like a real website')}
          text={t('Les pages essentielles sont déjà prêtes. Ajoutez les vôtres et organisez votre menu comme vous le voulez.', 'The essential pages are ready. Add your own and organise your menu the way you want.')}
          points={[
            t('Boutique, Catégories, Contact et Panier prêtes à l’emploi', 'Shop, Categories, Contact and Cart ready to use'),
            t('Vos pages : À propos, Livraison, Conditions de vente…', 'Your pages: About, Delivery, Terms of sale…'),
            t('Menu du haut avec sous-menus, pied de page en colonnes', 'Top menu with sub-menus, footer in columns'),
            t('Barre de menu qui reste visible, réapparaît en remontant, ou défile', 'Menu bar that stays visible, comes back when scrolling up, or scrolls away'),
          ]}
        />
        <Feature
          n="03"
          art="style"
          title={t('Votre style, partout', 'Your style, everywhere')}
          text={t('Votre site ressemble à votre marque, et vos pages produit suivent le même style.', 'Your site looks like your brand, and your product pages follow the same style.')}
          points={[
            t('Votre logo et une police parmi six', 'Your logo and one of six fonts'),
            t('Boutons arrondis, pilule ou carrés', 'Rounded, pill or square buttons'),
            t('Couleurs de la barre de menu, barre transparente sur le diaporama', 'Menu bar colors, see-through bar over the slideshow'),
            t('Bandeau d’annonce tout en haut : livraison offerte, promotion…', 'Announcement bar at the very top: free delivery, a promotion…'),
          ]}
        />
        <Feature
          flip
          n="04"
          art="publish"
          title={t('Vous publiez quand vous êtes prêt', 'You publish when you are ready')}
          text={t('Tout est enregistré en brouillon, tout seul. Vos clients ne voient rien tant que vous n’avez pas cliqué sur Publier.', 'Everything is saved as a draft, automatically. Your customers see nothing until you click Publish.')}
          points={[
            t('Aperçu du brouillon avant de publier', 'Draft preview before publishing'),
            t('Vos liens de produits, paiements et commandes ne changent pas', 'Your product links, payments and orders do not change'),
            t('Retour à l’ancienne page à tout moment', 'Back to the previous page at any time'),
          ]}
        />
      </div>

      {/* Coming soon: card and PayPal payments */}
      <section className="overflow-hidden rounded-3xl bg-[#1c1917] text-white">
        <div className="grid items-center gap-8 p-5 sm:p-8 md:grid-cols-[1fr_1.05fr] md:p-10">
          <img src={`${ART}/payments.svg`} alt={t('Paiement par carte réussi sur téléphone', 'Successful card payment on a phone')} className="w-full rounded-2xl" loading="lazy" width={480} height={320} />
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-accent px-2.5 py-1 text-[12px] font-extrabold text-[#1c1917]">{t('Bientôt', 'Coming soon')}</span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{t('Les paiements par carte et PayPal arrivent', 'Card and PayPal payments are coming')}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-white/70">{t('En plus du Mobile Money, vos clients pourront bientôt payer par carte bancaire et par PayPal, partout dans le monde.', 'On top of Mobile Money, your customers will soon pay by bank card and PayPal, anywhere in the world.')}</p>
            <ul className="mt-5 space-y-4">
              {[
                [t('Votre argent, directement chez vous', 'Your money, straight to you'), t('Reliez votre propre compte (Stripe, PayPal…) : les paiements arrivent directement sur votre compte, sans commission de Zuri. Seuls les frais habituels de votre prestataire s’appliquent.', 'Connect your own account (Stripe, PayPal…): payments go straight to your account, with no Zuri commission. Only your provider’s usual fees apply.')],
                [t('Ou on encaisse pour vous', 'Or we collect for you'), t('Vous préférez que Zuri encaisse à votre place ? Ce sera possible. Les frais, les conditions et les règles d’utilisation vous seront communiqués avant l’ouverture.', 'Prefer Zuri to collect for you? That will be possible. Fees, conditions and usage rules will be shared with you before it opens.')],
                [t('Un tuto pour bien démarrer', 'A tutorial to get started'), t('Vous ne savez pas encore comment recevoir des paiements par carte ? Nous vous enverrons un guide pas à pas pour ouvrir et relier votre compte.', 'Not sure yet how to receive card payments? We will send you a step-by-step guide to open and connect your account.')],
                [t('Stripe n’est pas disponible dans votre pays ?', 'Stripe not available in your country?'), t('Pas de souci : nous vous indiquerons des solutions fiables qui fonctionnent chez vous.', 'No problem: we will point you to reliable options that work where you are.')],
              ].map(([title, text]) => (
                <li key={title} className="flex gap-3">
                  <span className="mt-2 size-2 shrink-0 rounded-full bg-accent" aria-hidden />
                  <p className="text-[14.5px] leading-relaxed text-white/75">
                    <strong className="block text-white">{title}</strong>
                    {text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="space-y-5">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t('Comment ça se passe', 'How it works')}</h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {[
            [t('Inscrivez-vous', 'Sign up'), t('Un clic sur « Je m’inscris à la bêta », ici ou dans l’email reçu.', 'One click on “Join the beta”, here or in the email you received.')],
            [t('L’accès s’ouvre', 'Access opens'), t('Tout de suite. Un guide pas à pas arrive par email, et Site (bêta) apparaît dans votre menu.', 'Right away. A step-by-step guide arrives by email, and Site (beta) shows up in your menu.')],
            [t('Créez, puis publiez', 'Build, then publish'), t('Prenez votre temps. Publiez quand tout vous plaît, en un clic.', 'Take your time. Publish when you like everything, in one click.')],
          ].map(([title, text], i) => (
            <li key={title} className="rounded-2xl border border-line bg-surface p-5">
              <span className="grid size-9 place-items-center rounded-full bg-accent text-sm font-extrabold text-[#1c1917]">{i + 1}</span>
              <p className="mt-3 font-bold">{title}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t('Questions fréquentes', 'Frequently asked questions')}</h2>
        <div className="space-y-2">
          <Faq q={t('Est-ce que mes clients verront des changements tout de suite ?', 'Will my customers see changes right away?')}>
            {t('Non. Tout ce que vous faites reste en brouillon. Vos clients voient votre boutique exactement comme aujourd’hui jusqu’à ce que vous cliquiez sur Publier.', 'No. Everything you do stays a draft. Your customers see your store exactly as today until you click Publish.')}
          </Faq>
          <Faq q={t('Est-ce payant ?', 'Does it cost anything?')}>
            {t('L’accès est offert pendant toute la bêta, quelle que soit votre formule.', 'Access is free for the whole beta, whatever your plan.')}
          </Faq>
          <Faq q={t('Que se passe-t-il après les 24 heures ?', 'What happens after the 24 hours?')}>
            {t('Les inscriptions ferment et nous ne prenons plus personne. Ceux qui sont inscrits gardent leur accès et leur site.', 'Sign-ups close and we no longer take anyone. Those who signed up keep their access and their site.')}
          </Faq>
          <Faq q={t('Mes liens de produits et mes publicités vont-ils changer ?', 'Will my product links and ads change?')}>
            {t('Non. Les adresses de vos produits, vos paiements et vos commandes restent les mêmes. Vous pouvez même garder vos pages produit sans le menu du site, pour vos publicités.', 'No. Your product addresses, payments and orders stay the same. You can even keep your product pages without the site menu, for your ads.')}
          </Faq>
          <Faq q={t('Quand arrivent les paiements par carte et PayPal ?', 'When do card and PayPal payments arrive?')}>
            {t('Très bientôt. Nous vous préviendrons par email avec un guide pas à pas. Avec votre propre compte, l’argent arrive directement chez vous sans commission de Zuri ; si vous préférez qu’on encaisse pour vous, les frais et conditions vous seront communiqués avant.', 'Very soon. We will let you know by email with a step-by-step guide. With your own account, the money goes straight to you with no Zuri commission; if you prefer us to collect for you, fees and conditions will be shared beforehand.')}
          </Faq>
          <Faq q={t('Puis-je revenir en arrière ?', 'Can I go back?')}>
            {t('Oui, à tout moment. Un bouton remet votre ancienne page d’accueil, et votre travail reste enregistré en brouillon.', 'Yes, at any time. One button brings back your previous home page, and your work stays saved as a draft.')}
          </Faq>
          <Faq q={t('C’est une bêta : qu’attendez-vous de moi ?', 'It is a beta: what do you expect from me?')}>
            {t('Simplement vos retours. Une question, un souci, une idée de section qui manque : répondez à l’email de bienvenue, nous lisons tout.', 'Just your feedback. A question, an issue, a missing section idea: reply to the welcome email, we read everything.')}
          </Faq>
        </div>
      </section>

      {/* Final call */}
      {(b.joined || b.state === 'open') && (
        <section className="rounded-3xl bg-[#1c1917] p-6 text-white sm:p-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{b.joined ? t('Votre site vous attend', 'Your site is waiting') : t('Prêt à créer votre site ?', 'Ready to build your site?')}</h2>
              <p className="mt-2 text-white/70">{b.joined ? t('Commencez par la page d’accueil : un diaporama, vos produits phares, votre histoire.', 'Start with the home page: a slideshow, your best products, your story.') : t('Les inscriptions ferment bientôt. Un clic suffit.', 'Sign-ups close soon. One click is enough.')}</p>
            </div>
            <div className="shrink-0">{cta(true)}</div>
          </div>
        </section>
      )}
    </div>
  )
}
