/**
 * Door check-in, made for a phone at the entrance: scan the QR code (or type the ticket code), a big green or red answer,
 * the field is ready again for the next person. Codes are accepted in any case, with or without the dash.
 */
import { ArrowLeft, Camera, CameraOff, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Button, cx, EmptyState, ErrorState, ListSkeleton, Select } from '@/components/ui'
import { useStoreId } from '@/hooks/auth'
import { isPast, useCheckIn, useEvents, type CheckInResult } from '@/hooks/tickets'
import { errorMessage } from '@/lib/api'
import { intlLocale, t } from '@/lib/i18n'
import { Scanner } from './Scanner'

type Shown = { at: number; code: string; result: CheckInResult | { ok: false; reason: 'error'; message: string } }

const hour = (iso: string) => new Intl.DateTimeFormat(intlLocale(), { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

/** Short vibration on phones: one for OK, three for refused (the staff does not need to look twice). */
const buzz = (ok: boolean) => {
  try {
    navigator.vibrate?.(ok ? 80 : [90, 60, 90, 60, 90])
  } catch {
    /* not supported */
  }
}

function Answer({ s }: { s: Shown }) {
  const r = s.result
  if (r.ok)
    return (
      <div role="status" className="rounded-2xl bg-emerald-600 p-6 text-white">
        <CheckCircle2 className="size-10" />
        <p className="mt-2 text-2xl font-bold">{t('Entrée validée', 'Entrance OK')}</p>
        <p className="mt-1 text-lg">{r.ticket.holderName || t('Sans nom', 'No name')}</p>
        <p className="text-sm opacity-90">
          {r.ticket.typeName ? `${r.ticket.typeName} · ` : ''}
          {r.ticket.code} · {r.orderNumber}
        </p>
      </div>
    )
  const title =
    r.reason === 'used'
      ? t('Déjà contrôlé', 'Already checked in')
      : r.reason === 'cancelled'
        ? t('Billet annulé', 'Ticket cancelled')
        : r.reason === 'unpaid'
          ? t('Paiement non confirmé', 'Payment not confirmed')
          : r.reason === 'error'
            ? t('Vérification impossible', 'Could not check')
            : t('Code inconnu', 'Unknown code')
  const detail =
    r.reason === 'used' && r.ticket?.usedAt
      ? t(`Ce billet a déjà été contrôlé à ${hour(r.ticket.usedAt)}${r.usedByName ? ` par ${r.usedByName}` : ''}.`, `This ticket was already checked at ${hour(r.ticket.usedAt)}${r.usedByName ? ` by ${r.usedByName}` : ''}.`)
      : r.reason === 'cancelled'
        ? t('La commande a été remboursée.', 'The order was refunded.')
        : r.reason === 'error'
          ? r.message
          : r.reason === 'not_found'
            ? t('Vérifiez le code, ou l’événement choisi en haut.', 'Check the code, or the event chosen above.')
            : null
  return (
    <div role="alert" className={cx('rounded-2xl p-6 text-white', r.reason === 'error' ? 'bg-zinc-700' : 'bg-red-600')}>
      {r.reason === 'error' ? <ShieldAlert className="size-10" /> : <XCircle className="size-10" />}
      <p className="mt-2 text-2xl font-bold">{title}</p>
      {'ticket' in r && r.ticket && (
        <p className="mt-1 text-lg">
          {r.ticket.holderName || t('Sans nom', 'No name')}
          {r.ticket.typeName ? ` · ${r.ticket.typeName}` : ''}
        </p>
      )}
      {detail && <p className="mt-1 text-sm opacity-90">{detail}</p>}
      <p className="mt-2 font-mono text-sm opacity-80">{s.code}</p>
    </div>
  )
}

export default function CheckIn() {
  const storeId = useStoreId()
  const [params, setParams] = useSearchParams()
  const events = useEvents()
  const check = useCheckIn()
  const input = useRef<HTMLInputElement>(null)
  const [code, setCode] = useState('')
  const [shown, setShown] = useState<Shown | null>(null)
  const [history, setHistory] = useState<Shown[]>([])
  // Camera on by default on phones the staff already allowed; remembered per device.
  const [camera, setCamera] = useState(() => localStorage.getItem('zuri.checkin.camera') === '1')
  const toggleCamera = () =>
    setCamera((on) => {
      localStorage.setItem('zuri.checkin.camera', on ? '0' : '1')
      return !on
    })

  // Event chosen in the URL, otherwise the next one to come (or the only one).
  const list = events.data ?? []
  const upcoming = list.filter((e) => !isPast(e.event)).sort((a, b) => a.event.startsAt.localeCompare(b.event.startsAt))
  const eventId = params.get('event') ?? upcoming[0]?.id ?? list[0]?.id ?? ''
  const current = list.find((e) => e.id === eventId)

  useEffect(() => {
    if (!camera) input.current?.focus()
  }, [eventId, camera])

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    run(code.trim())
  }

  // Scanned again within a minute: show the answer already given, no new check and no new line.
  const scanned = (c: string) => {
    const prev = history.find((h) => h.code === c.toUpperCase() && Date.now() - h.at < 60_000)
    if (prev) return setShown({ ...prev, at: Date.now() })
    run(c)
  }

  const run = (c: string) => {
    if (!c || check.isPending) return
    check.mutate(
      { code: c, productId: eventId || null },
      {
        onSuccess: (result) => {
          const s = { at: Date.now(), code: c.toUpperCase(), result }
          buzz(result.ok)
          setShown(s)
          // One line per ticket: a new answer for the same code replaces its previous line.
          setHistory((h) => [s, ...h.filter((x) => x.code !== s.code)].slice(0, 20))
          setCode('')
          if (!camera) input.current?.focus()
        },
        onError: (err) => {
          buzz(false)
          setShown({ at: Date.now(), code: c.toUpperCase(), result: { ok: false, reason: 'error', message: errorMessage(err) } })
          if (!camera) input.current?.focus()
        },
      },
    )
  }

  if (events.error && !events.data) return <ErrorState error={events.error} onRetry={() => void events.refetch()} />
  if (events.isPending) return <ListSkeleton rows={3} />
  if (!list.length) return <EmptyState title={t('Aucun événement', 'No events')} description={t('Créez d’abord un événement dans la Billetterie.', 'First create an event in Ticketing.')} />

  return (
    <div className="mx-auto max-w-lg">
      <Link to={`/stores/${storeId}/tickets${eventId ? `/${eventId}` : ''}`} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> {t('Billetterie', 'Ticketing')}
      </Link>
      <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{t('Contrôle à l’entrée', 'Door check-in')}</h1>

      {list.length > 1 && (
        <Select
          label={t('Événement', 'Event')}
          value={eventId}
          onChange={(e) => setParams({ event: e.target.value }, { replace: true })}
          options={[...upcoming, ...list.filter((e) => !upcoming.includes(e))].map((e) => ({ value: e.id, label: e.name }))}
          wrapClass="mt-4"
        />
      )}

      {current && (
        <p className="tabular mt-3 text-sm text-muted">
          <span className="text-lg font-semibold text-fg">{current.checkedIn}</span> / {current.sold} {t('entrés', 'in')}
        </p>
      )}

      <Button type="button" onClick={toggleCamera} variant={camera ? 'secondary' : 'primary'} className="mt-4 h-12 w-full text-base">
        {camera ? <CameraOff className="size-5" /> : <Camera className="size-5" />} {camera ? t('Fermer la caméra', 'Close camera') : t('Scanner le QR code', 'Scan the QR code')}
      </Button>
      {camera && (
        <div className="mt-3">
          <Scanner onCode={scanned} paused={check.isPending} />
          <div className="mt-3" aria-live="assertive">
            {shown && <Answer key={shown.at} s={shown} />}
          </div>
        </div>
      )}

      <form onSubmit={submit} className="mt-4 flex gap-2">
        <input
          ref={input}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="XXXXX-XXXXX"
          aria-label={t('Code du billet', 'Ticket code')}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="go"
          className="h-14 min-w-0 flex-1 rounded-xl border border-line-strong bg-surface px-4 font-mono text-xl tracking-widest uppercase outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        <Button type="submit" variant="primary" loading={check.isPending} className="h-14 px-5 text-base">
          {t('Valider', 'Check')}
        </Button>
      </form>

      {!camera && (
        <div className="mt-4" aria-live="assertive">
          {shown && <Answer key={shown.at} s={shown} />}
        </div>
      )}

      {history.length > 1 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-semibold text-muted">{t('Derniers contrôles', 'Last checks')}</h2>
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
            {history.slice(1).map((h) => (
              <li key={h.at} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-mono">{h.code}</span>
                  {h.result.ok ? ` · ${h.result.ticket.holderName ?? ''}` : ''}
                </span>
                <span className={h.result.ok ? 'font-medium text-emerald-600' : 'font-medium text-red-600'}>{h.result.ok ? t('Validé', 'OK') : t('Refusé', 'Refused')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
