/**
 * Partie vivante de la page commande : Purchase (une fois), suivi du paiement en attente,
 * finalisation du paiement, téléchargement des produits digitaux.
 */
import { useEffect, useRef, useState } from 'preact/hooks'
import { api } from '../client/http'
import { getJSON } from '../client/storage'
import { purchaseOnce, setTrackConfig } from '../client/track'
import type { ManualStrings, OrderStrings, PayStrings } from '../lib/i18n'
import ManualPay from './ManualPay'
import { money } from '../lib/format'
import PaymentStep from './PaymentStep'
import PoPayStep from './PoPayStep'
import type { PaymentGateway } from '../lib/types'

export interface OrderLiveProps {
  token: string
  slug: string
  storeId: string
  storeCountry: string
  locale: string
  total: number
  currency: string
  eventId: string | null
  pixelEvent?: 'Purchase' | 'Lead'
  numItems: number
  paymentMethod: string
  paymentStatus: string
  fulfillmentStatus: string
  canDownload: boolean
  access?: { minutes: number; openedAt: string | null; expiresAt: string | null; expired: boolean; email: string | null } | null
  storeWhatsapp?: string | null
  orderNumber?: string
  t: OrderStrings
  pt: PayStrings
  gateway?: PaymentGateway
  externalPayment?: { platform: string | null; url: string | null } | null
  /** Manual payment not received yet: how to pay (the seller marks the order paid). */
  manualMethods?: { name: string; details: string }[] | null
  mt?: ManualStrings
}

/** Produit livré : fichier ou lien, et texte libre du vendeur (HTML nettoyé par le serveur). */
interface DigitalItem {
  productId: string
  name: string
  url: string | null
  external: boolean
  content: string | null
}

const POLL_MS = 4000
const POLL_MAX_MS = 3 * 60_000

export default function OrderLive(p: OrderLiveProps) {
  const pendingOnline = p.paymentStatus === 'pending' && p.paymentMethod !== 'cod' && p.paymentMethod !== 'manual'
  const pendingManual = p.paymentStatus === 'pending' && p.paymentMethod === 'manual'
  const [showPay, setShowPay] = useState(false)
  const [items, setItems] = useState<DigitalItem[] | null>(null)
  const [expiresAt, setExpiresAt] = useState<number | null>(p.access?.expiresAt && !p.access.expired ? Date.parse(p.access.expiresAt) : null)
  const [expired, setExpired] = useState(!!p.access?.expired)
  const [now, setNow] = useState(Date.now())
  const [mail, setMail] = useState<{ busy: boolean; sent: string | null; error: string | null }>({ busy: false, sent: null, error: null })
  const [dlBusy, setDlBusy] = useState(false)
  const [dlError, setDlError] = useState<string | null>(null)
  const [stalled, setStalled] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Purchase : COD dès la commande, paiement en ligne une fois payé, une seule fois par commande.
  useEffect(() => {
    const isSale = p.paymentStatus === 'paid' || (p.paymentMethod === 'cod' && p.fulfillmentStatus !== 'cancelled')
    const saved = getJSON<{ fb: string | null; tt: string | null; productId: string; name: string; storeId: string }>(`sf_o_${p.token}`)
    if (isSale && saved && (saved.fb || saved.tt)) {
      setTrackConfig({ storeId: saved.storeId, productId: saved.productId, fb: saved.fb, tt: saved.tt, name: saved.name, value: p.total, currency: p.currency })
      purchaseOnce(p.token, { value: p.total, currency: p.currency, eventId: p.eventId, numItems: p.numItems, event: p.pixelEvent })
    }
  }, [])

  // Paiement en ligne en attente : on interroge le statut (le provider peut confirmer à tout moment).
  const poll = (start: number) => {
    timer.current = setTimeout(async () => {
      const r = await api<{ status: string }>(`/orders/${p.token}/payment-status`, { timeoutMs: 15_000 })
      if (r.data?.status === 'paid') return location.reload()
      if (Date.now() - start > POLL_MAX_MS) return setStalled(true)
      poll(start)
    }, POLL_MS)
  }
  useEffect(() => {
    if (pendingOnline) poll(Date.now())
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  // Paiement sur une plateforme : lien direct (Selar…), sinon session de paiement créée à la demande (Chariow, Maketou).
  const [extBusy, setExtBusy] = useState(false)
  const [extError, setExtError] = useState<string | null>(null)
  const payExternal = async () => {
    const url = p.externalPayment?.url
    if (url) return void (location.href = url)
    setExtBusy(true)
    setExtError(null)
    const r = await api<{ status: string; redirectUrl?: string }>(`/orders/${p.token}/pay`, { body: { country: p.storeCountry, network: 'web' }, timeoutMs: 30_000 })
    if (r.ok && r.data?.status === 'redirect' && r.data.redirectUrl) return void (location.href = r.data.redirectUrl)
    setExtBusy(false)
    setExtError(r.error?.error ?? p.pt.failed)
  }

  const download = async () => {
    setDlBusy(true)
    setDlError(null)
    const r = await api<{ items: DigitalItem[]; expiresAt: string | null }>(`/orders/${p.token}/download`, { body: {} })
    setDlBusy(false)
    if (r.error?.code === 'access_expired') return setExpired(true)
    if (!r.ok || !r.data) return setDlError(r.error?.error ?? p.pt.failed)
    setItems(r.data.items)
    if (r.data.expiresAt) setExpiresAt(Date.parse(r.data.expiresAt))
    // Un seul fichier sans texte : téléchargement direct (même onglet, pas de pop-up bloquée après await).
    const only = r.data.items.length === 1 ? r.data.items[0]! : null
    if (only?.url && !only.content && !only.external) location.href = only.url
  }
  // Accès déjà ouvert (retour sur la page dans les minutes qui suivent) : le contenu se réaffiche.
  useEffect(() => {
    if (p.canDownload && expiresAt && !expired) void download()
  }, [])
  // Compte à rebours, puis la page se referme.
  useEffect(() => {
    if (!expiresAt || expired) return
    const id = setInterval(() => {
      const n = Date.now()
      setNow(n)
      if (n >= expiresAt) {
        setExpired(true)
        setItems(null)
      }
    }, 1000)
    return () => clearInterval(id)
  }, [expiresAt, expired])
  const sendByEmail = async () => {
    setMail({ busy: true, sent: null, error: null })
    const r = await api<{ email: string }>(`/orders/${p.token}/send-access`, { body: {} })
    setMail({ busy: false, sent: r.ok && r.data ? r.data.email : null, error: r.ok ? null : (r.error?.error ?? p.pt.failed) })
  }
  const left = expiresAt ? Math.max(0, Math.ceil((expiresAt - now) / 1000)) : 0
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  const email = p.access?.email ?? null
  const wa = p.storeWhatsapp ? `https://wa.me/${p.storeWhatsapp.replace(/\D/g, '')}` : null
  const emailBlock = email ? (
    mail.sent ? (
      <p class="notice ok">{p.t.emailSent.replace('{email}', mail.sent)}</p>
    ) : (
      <button type="button" class="btn btn-ghost btn-block" onClick={sendByEmail} disabled={mail.busy}>
        {p.t.sendEmailTo.replace('{email}', email)}
      </button>
    )
  ) : (
    <>
      <p class="muted small">{p.t.noEmail}</p>
      {wa && (
        <a class="btn btn-ghost btn-block" href={wa} target="_blank" rel="noopener">
          {p.t.contactSeller}
        </a>
      )}
    </>
  )

  return (
    <div class="live">
      {p.canDownload && (
        <div class="dl">
          {expired ? (
            <>
              <p class="notice warn">{p.t.accessExpired}</p>
              {emailBlock}
            </>
          ) : items ? (
            <>
              {expiresAt && (
                <p class="access-left" aria-live="off">
                  {p.t.accessLeft.replace('{time}', clock)}
                </p>
              )}
              {items.map((it) => (
                <div class="dl-item" key={it.productId}>
                  {items.length > 1 && <h3 class="dl-name">{it.name}</h3>}
                  {it.content && <div class="dl-content" dangerouslySetInnerHTML={{ __html: it.content }} />}
                  {it.url && (
                    <a class="btn btn-block" href={it.url} target="_blank" rel="noopener">
                      {it.external ? p.t.open : p.t.download}
                    </a>
                  )}
                </div>
              ))}
              {mail.error && <p class="err">{mail.error}</p>}
              {email && emailBlock}
            </>
          ) : (
            <>
              <button type="button" class="btn btn-block btn-lg" onClick={download} disabled={dlBusy}>
                {dlBusy ? p.t.downloading : p.t.accessOpen}
              </button>
              <p class="muted small">{p.t.accessNote.replace('{min}', String(p.access?.minutes ?? 5))}</p>
            </>
          )}
          {dlError && <p class="err">{dlError}</p>}
        </div>
      )}

      {pendingManual && p.mt && (
        <ManualPay methods={p.manualMethods ?? []} amount={money(p.total, p.currency, p.locale)} orderNumber={p.orderNumber ?? ''} whatsapp={p.storeWhatsapp} t={p.mt} />
      )}

      {pendingOnline && (
        <div class="pending">
          {p.externalPayment ? (
            <>
              <p class="notice" aria-live="polite">{p.t.extWaiting}</p>
              <button type="button" class="btn btn-block btn-lg" disabled={extBusy} onClick={payExternal}>
                {extBusy ? p.t.extPaying : p.t.finish}
              </button>
              {extError && <p class="err">{extError}</p>}
            </>
          ) : (
            !showPay && (
              <p class="notice" aria-live="polite">
                {!stalled && <span class="spinner" aria-hidden="true" />} {stalled ? p.pt.stillPending : p.t.waiting}
              </p>
            )
          )}
          {p.paymentMethod === 'mobile_money' &&
            (showPay ? (
              p.gateway?.kind === 'orchestrator' ? (
                <PoPayStep token={p.token} total={p.total} currency={p.currency} locale={p.locale} gateway={p.gateway} orderUrl={location.pathname} t={p.pt} />
              ) : (
              <PaymentStep token={p.token} slug={p.slug} total={p.total} currency={p.currency} locale={p.locale} storeCountry={p.storeCountry} t={p.pt} onPaid={() => location.reload()} />
              )
            ) : (
              <button type="button" class="btn btn-block btn-lg" onClick={() => setShowPay(true)}>
                {p.t.finish}
              </button>
            ))}
          {wa && (
            <a class="btn btn-block btn-wa" href={`${wa}?text=${encodeURIComponent(p.t.payHelpMessage.replace('{n}', p.orderNumber ?? ''))}`} target="_blank" rel="noopener">
              <WaIcon /> {p.t.payHelp}
            </a>
          )}
          {stalled && !p.externalPayment && (
            <button type="button" class="btn btn-ghost btn-block" onClick={() => (setStalled(false), poll(Date.now()))}>
              {p.pt.checkAgain}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

const WaIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.6.7.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.3-18.1C18.1 1.5 15.1.2 12 .2 5.5.2.2 5.5.2 12c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.6c1.7.9 3.7 1.4 5.6 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.5-8.3z" />
  </svg>
)
