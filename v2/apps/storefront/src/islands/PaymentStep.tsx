/**
 * Native payment. Mobile Money: country + network, then /pay, then redirect, OTP or waiting (polling).
 * Bank card and PayPal: /pay sends the customer to the store's Stripe, Whop or PayPal page, then back to the order page.
 */
import { useEffect, useRef, useState } from 'preact/hooks'
import type { PayStrings } from '../lib/i18n'
import type { PaymentResponse } from '../lib/types'
import { money } from '../lib/format'
import { api, fmt } from '../client/http'
import { dialFor, flag, fullPhone } from '../client/phone'

const NETWORK: Record<string, string> = {
  mtn: 'MTN MoMo', moov: 'Moov Money', orange: 'Orange Money', wave: 'Wave', free: 'Free Money', celtiis: 'Celtiis Cash', tmoney: 'T-Money',
  airtel: 'Airtel Money', airteltigo: 'AirtelTigo', telecel: 'Telecel Cash', mpesa: 'M-Pesa', vodacom: 'Vodacom M-Pesa', africell: 'Africell', telebirr: 'telebirr',
}

const POLL_MS = 4000
const POLL_MAX_MS = 3 * 60_000

export interface PaymentStepProps {
  token: string
  slug: string
  total: number
  currency: string
  locale: string
  storeCountry: string
  phone?: string
  t: PayStrings
  /** Appelé une fois le paiement confirmé. */
  onPaid: () => void
}

type Stage = 'form' | 'sending' | 'otp' | 'processing' | 'stalled' | 'paid'
type Networks = { country: string; networks: string[] }[]
type Method = 'mobile' | 'card' | 'paypal'
type Options = { networks: Networks; card: { provider: string; test: boolean; currencies?: string[] } | null; paypal?: { provider: string; test: boolean; currencies: string[] } | null }

/** FCFA to euro, fixed parity (what the server charges PayPal). */
const XOF_PER_EUR = 655.957

function CardIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M2.5 10h19M6.5 15h4" />
    </svg>
  )
}
function PaypalIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M7 20l2.2-14h6.3c2.6 0 4.1 1.5 3.6 3.9-.5 2.6-2.6 4.1-5.3 4.1h-2.6L10.3 20z" />
      <path d="M5 17l2.2-14" />
    </svg>
  )
}
function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M11 18h2" />
    </svg>
  )
}

function countryName(cc: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: 'region' }).of(cc) ?? cc
  } catch {
    return cc
  }
}

export default function PaymentStep(p: PaymentStepProps) {
  const [networks, setNetworks] = useState<Networks | null>(null)
  const [card, setCard] = useState<Options['card']>(null)
  const [paypal, setPaypal] = useState<Options['paypal']>(null)
  const [method, setMethod] = useState<Method>('mobile')
  const [country, setCountry] = useState(p.storeCountry)
  const [network, setNetwork] = useState('')
  const [phone, setPhone] = useState(p.phone ?? '')
  const [otp, setOtp] = useState('')
  const [ussd, setUssd] = useState<string | null>(null)
  const [stage, setStage] = useState<Stage>('form')
  const [error, setError] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pollStart = useRef(0)

  const load = async () => {
    setError(null)
    let r = await api<Options>(`/stores/${encodeURIComponent(p.slug)}/payment-options`)
    // API not updated yet: Mobile Money only, as before.
    if (!r.ok && !r.network) {
      const old = await api<Networks>(`/stores/${encodeURIComponent(p.slug)}/payment-networks`)
      r = { ...old, data: old.data ? { networks: old.data, card: null, paypal: null } : null } as typeof r
    }
    if (!r.ok || !r.data) {
      setNetworks([])
      setError(r.network ? null : p.t.noNetwork)
      return
    }
    const { networks: list, card: c, paypal: pp = null } = r.data
    setNetworks(list)
    setCard(c)
    setPaypal(pp)
    const here = list.find((x) => x.country === p.storeCountry) ?? list[0]
    if (here) {
      setCountry(here.country)
      setNetwork(here.networks[0] ?? '')
    }
    // Card (else PayPal) first when there is no Mobile Money, or when the customer's number is from a country without it (diaspora).
    const intl = p.phone?.trim().startsWith('+') ? p.phone.replace(/\D/g, '') : ''
    const mmPhone = !intl || list.some((x) => intl.startsWith(dialFor(x.country)))
    const abroad: Method | null = c ? 'card' : pp ? 'paypal' : null
    setMethod(abroad && (!list.length || !mmPhone) ? abroad : list.length ? 'mobile' : (abroad ?? 'mobile'))
  }

  useEffect(() => {
    load()
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const paid = () => {
    if (timer.current) clearTimeout(timer.current)
    setStage('paid')
    p.onPaid()
  }

  const poll = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      const r = await api<{ status: 'paid' | 'pending' | 'failed' }>(`/orders/${p.token}/payment-status`, { timeoutMs: 15_000 })
      if (r.data?.status === 'paid') return paid()
      if (r.data?.status === 'failed') {
        setStage('form')
        setError(p.t.failed)
        return
      }
      if (Date.now() - pollStart.current > POLL_MAX_MS) return setStage('stalled')
      poll()
    }, POLL_MS)
  }

  const startPolling = () => {
    pollStart.current = Date.now()
    setStage('processing')
    poll()
  }

  const handle = (r: PaymentResponse) => {
    if (r.status === 'paid') return paid()
    if (r.status === 'redirect') {
      location.href = r.redirectUrl
      return
    }
    if (r.status === 'otp_required') {
      setUssd(r.ussdInstruction ?? null)
      setStage('otp')
      return
    }
    startPolling()
  }

  const errorOf = (r: { network: boolean; error: { error?: string } | null }) => (r.network ? p.t.failed : r.error?.error || p.t.failed)

  const pay = async (e: Event) => {
    e.preventDefault()
    if (stage === 'sending') return
    const full = fullPhone(dialFor(country), phone)
    if (!full || !network) {
      setError(p.t.badPhone)
      return
    }
    setError(null)
    setStage('sending')
    const r = await api<PaymentResponse>(`/orders/${p.token}/pay`, { body: { country, network, phone: full }, timeoutMs: 45_000 })
    if (!r.ok || !r.data) {
      setStage('form')
      setError(errorOf(r))
      return
    }
    handle(r.data)
  }

  const payHosted = async (e: Event) => {
    e.preventDefault()
    const target = method === 'paypal' ? paypal : card
    if (stage === 'sending' || !target) return
    setError(null)
    setStage('sending')
    const r = await api<PaymentResponse>(`/orders/${p.token}/pay`, { body: { method: method === 'paypal' ? 'wallet' : 'card', provider: target.provider }, timeoutMs: 45_000 })
    if (!r.ok || !r.data) {
      setStage('form')
      setError(errorOf(r))
      return
    }
    handle(r.data)
  }

  const sendOtp = async (e: Event) => {
    e.preventDefault()
    if (otp.trim().length < 3) return
    setError(null)
    setStage('sending')
    const r = await api<PaymentResponse>(`/orders/${p.token}/otp`, { body: { otp: otp.trim() }, timeoutMs: 45_000 })
    if (!r.ok || !r.data) {
      setStage('otp')
      setError(errorOf(r))
      return
    }
    handle(r.data)
  }

  const current = networks?.find((n) => n.country === country)
  const amount = money(p.total, p.currency, p.locale)

  if (stage === 'paid') return <div class="notice ok" role="status">✓ {p.t.paid}</div>

  if (stage === 'processing' || stage === 'stalled') {
    return (
      <div class="pay" aria-live="polite">
        {stage === 'processing' ? (
          <div class="notice">
            <span class="spinner" aria-hidden="true" /> {p.t.processing}
          </div>
        ) : (
          <div class="notice warn">
            <p>{p.t.stillPending}</p>
            <div class="row">
              <button type="button" class="btn" onClick={startPolling}>
                {p.t.checkAgain}
              </button>
              <button type="button" class="btn btn-ghost" onClick={() => setStage('form')}>
                {p.t.retryPay}
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (stage === 'otp' || (stage === 'sending' && otp)) {
    return (
      <form class="pay" onSubmit={sendOtp} noValidate>
        {ussd && <p class="notice">{ussd}</p>}
        <label class="field">
          <span>{p.t.otp}</span>
          <input class="input" inputMode="numeric" autoComplete="one-time-code" placeholder={p.t.otpPh} value={otp} onInput={(e) => setOtp(e.currentTarget.value)} />
        </label>
        {error && <p class="err" role="alert">{error}</p>}
        <button class="btn btn-block" disabled={stage === 'sending'}>
          {stage === 'sending' ? p.t.paying : p.t.otpSend}
        </button>
      </form>
    )
  }

  const hasMobile = (networks?.length ?? 0) > 0
  const methods: Method[] = [...(hasMobile ? (['mobile'] as const) : []), ...(card ? (['card'] as const) : []), ...(paypal ? (['paypal'] as const) : [])]
  const active: Method = methods.includes(method) ? method : (methods[0] ?? 'mobile')
  const hosted = active !== 'mobile'
  // Three choices side by side: the short card label fits down to 320px.
  const LABEL: Record<Method, string> = { mobile: p.t.methodMobile, card: methods.length > 2 ? p.t.methodCardShort : p.t.methodCard, paypal: p.t.methodPaypal }
  const ICON: Record<Method, () => preact.JSX.Element> = { mobile: PhoneIcon, card: CardIcon, paypal: PaypalIcon }
  const title = methods.length > 1 ? p.t.titleAny : active === 'card' ? p.t.cardTitle : active === 'paypal' ? p.t.paypalTitle : p.t.title
  // What PayPal charges when it does not take the order currency.
  const paypalNote = paypal && !paypal.currencies.includes(p.currency.toUpperCase()) ? (['XOF', 'XAF'].includes(p.currency.toUpperCase()) ? fmt(p.t.paypalEuro, money(Math.round((p.total / XOF_PER_EUR) * 100) / 100, 'EUR', p.locale)) : p.t.paypalConvert) : null
  // Card through a provider that does not take the order currency (Whop and FCFA): charged in euros.
  const cardNote = card?.currencies?.length && !card.currencies.includes(p.currency.toUpperCase()) ? (['XOF', 'XAF'].includes(p.currency.toUpperCase()) ? fmt(p.t.cardEuro, money(Math.round((p.total / XOF_PER_EUR) * 100) / 100, 'EUR', p.locale)) : p.t.cardConvert) : null

  return (
    <form class="pay" onSubmit={hosted ? payHosted : pay} noValidate>
      <h3 class="pay-title">{title}</h3>
      {networks === null ? (
        <p class="muted">{p.t.loading}</p>
      ) : !methods.length ? (
        <p class="notice warn">{error ?? p.t.noNetwork}</p>
      ) : (
        <>
          {methods.length > 1 && (
            <div class="chips pay-methods" style={{ gridTemplateColumns: `repeat(${methods.length}, 1fr)` }} role="radiogroup" aria-label={p.t.titleAny}>
              {methods.map((m) => {
                const Icon = ICON[m]
                return (
                  <label class={`chip${active === m ? ' on' : ''}`} key={m}>
                    <input type="radio" name="pay-method" value={m} checked={active === m} onChange={() => (setMethod(m), setError(null))} />
                    <Icon /> {LABEL[m]}
                  </label>
                )
              })}
            </div>
          )}
          {active === 'paypal' ? (
            <>
              <p class="muted">{p.t.paypalHint}</p>
              {paypalNote && <p class="notice">{paypalNote}</p>}
              {paypal!.test && <p class="notice">{p.t.paypalTest}</p>}
            </>
          ) : active === 'card' ? (
            <>
              <p class="muted">{card!.provider.startsWith('whop') ? p.t.cardHintWhop : p.t.cardHint}</p>
              {cardNote && <p class="notice">{cardNote}</p>}
              {card!.test && <p class="notice">{p.t.cardTest}</p>}
            </>
          ) : (
            <>
              {networks.length > 1 && (
                <label class="field">
                  <span>{p.t.country}</span>
                  <select
                    class="input"
                    value={country}
                    onChange={(e) => {
                      const c = e.currentTarget.value
                      setCountry(c)
                      setNetwork(networks.find((n) => n.country === c)?.networks[0] ?? '')
                    }}
                  >
                    {networks.map((n) => (
                      <option value={n.country} key={n.country}>
                        {flag(n.country)} {countryName(n.country, p.locale)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <fieldset class="field">
                <legend>{p.t.network}</legend>
                <div class="chips">
                  {current?.networks.map((n) => (
                    <label class={`chip${network === n ? ' on' : ''}`} key={n}>
                      <input type="radio" name="network" value={n} checked={network === n} onChange={() => setNetwork(n)} />
                      {NETWORK[n] ?? n.toUpperCase()}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label class="field">
                <span>{p.t.phone}</span>
                <div class="tel">
                  <span class="dial">+{dialFor(country)}</span>
                  <input class="input" type="tel" inputMode="tel" autoComplete="tel-national" value={phone} onInput={(e) => setPhone(e.currentTarget.value)} />
                </div>
              </label>
            </>
          )}
          {error && (
            <p class="err" role="alert">
              {error}
            </p>
          )}
          <button class="btn btn-block" disabled={stage === 'sending'}>
            {stage === 'sending' ? (hosted ? p.t.cardRedirect : p.t.paying) : active === 'paypal' ? p.t.paypalPay : fmt(active === 'card' ? p.t.cardPay : p.t.pay, amount)}
          </button>
        </>
      )}
    </form>
  )
}
