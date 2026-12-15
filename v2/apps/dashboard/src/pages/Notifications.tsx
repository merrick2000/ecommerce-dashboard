import type { ChannelPrefs, NotificationChannel, NotificationEvent, NotificationPrefs } from '@zuri/shared'
import { Bell, BellOff, Check, Laptop, Mail, Play, Send, Share, Smartphone, Trash2, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ConfirmDialog, useDialogState } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Badge, Button, Card, cx, ErrorState, ListSkeleton, PageHeader, Switch } from '@/components/ui'
import { useDevices, useNotificationConfig, useNotificationPrefs, useRemoveDevice, useSaveNotificationPrefs, useTelegramLink, useTelegramUnlink, useTestNotification } from '@/hooks/notifications'
import { errorMessage } from '@/lib/api'
import { relative } from '@/lib/format'
import { getLang, t } from '@/lib/i18n'

/** Libellés anglais des événements (le serveur les renvoie en français). */
const EVENT_EN: Record<string, { label: string; description: string }> = {
  'order.new': { label: 'New order', description: 'A cash on delivery order just came in.' },
  'order.paid': { label: 'Payment received', description: 'An online sale has been paid.' },
  'order.assigned': { label: 'Order assigned', description: 'Someone assigns an order to you.' },
  'order.status': { label: 'Status changed', description: 'A member confirms, ships, delivers or cancels an order.' },
  'lead.abandoned': { label: 'Abandoned cart', description: 'A customer started an order without finishing it.' },
  'order.followup': { label: 'Order to confirm', description: 'A cash on delivery order has been waiting 10 minutes with no call or confirmation.' },
  'team.activity': { label: 'Team', description: 'A member joins the team or accepts an invitation.' },
  'sheets.issue': { label: 'Google Sheets problem', description: 'A change in the sheet could not be applied, or the sync stopped.' },
}
const eventText = (e: { event: string; label: string; description: string }) => (getLang() === 'en' && EVENT_EN[e.event]) || e
import { disablePush, enablePush, getPushState, isIOS, type PushState } from '@/lib/push'
import { getSoundSettings, playSound, setSoundSettings, SOUNDS, type SoundId, type SoundSettings } from '@/lib/sound'

const CHANNELS: { key: NotificationChannel; label: string; icon: typeof Bell }[] = [
  { key: 'push', label: 'Push', icon: Smartphone },
  { key: 'email', label: 'Email', icon: Mail },
  { key: 'telegram', label: 'Telegram', icon: Send },
]

/** Section « Cet appareil » : activer le push ici (téléphone ou PC). */
function ThisDevice({ onChange }: { onChange: () => void }) {
  const toast = useToast()
  const [state, setState] = useState<PushState | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    void getPushState().then(setState)
  }, [])

  const enable = async () => {
    setBusy(true)
    try {
      const s = await enablePush()
      setState(s)
      if (s === 'on') {
        toast.success(t('Notifications activées sur cet appareil', 'Notifications turned on for this device'))
        playSound()
        onChange()
      } else if (s === 'denied') toast.error(t('Notifications refusées par le navigateur', 'Notifications blocked by the browser'))
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }
  const disable = async () => {
    setBusy(true)
    await disablePush().catch(() => undefined)
    setState('off')
    setBusy(false)
    onChange()
  }

  if (state === null) return <ListSkeleton rows={1} />
  if (state === 'on')
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
          <Check className="size-4" /> {t('Activées sur cet appareil', 'On for this device')}
        </p>
        <Button size="sm" variant="ghost" onClick={disable} loading={busy}>
          <BellOff className="size-3.5" /> {t('Désactiver ici', 'Turn off here')}
        </Button>
      </div>
    )
  if (state === 'ios-needs-install')
    return (
      <div className="space-y-2 rounded-lg bg-surface-2 p-3 text-sm">
        <p className="font-medium">{t('Sur iPhone, ajoutez d’abord Zuri à l’écran d’accueil :', 'On iPhone, first add Zuri to your home screen:')}</p>
        <ol className="list-decimal space-y-1 pl-5 text-muted">
          <li>
            {t('Touchez', 'Tap')} <Share className="inline size-3.5 align-text-bottom" /> <strong className="text-fg">{t('Partager', 'Share')}</strong> {t('en bas de Safari.', 'at the bottom of Safari.')}
          </li>
          <li>
            {t('Choisissez', 'Choose')} <strong className="text-fg">{t('Sur l’écran d’accueil', 'Add to Home Screen')}</strong>.
          </li>
          <li>{t('Ouvrez Zuri depuis l’icône, revenez ici et activez les notifications.', 'Open Zuri from the icon, come back here and turn on notifications.')}</li>
        </ol>
      </div>
    )
  if (state === 'unsupported') return <p className="text-sm text-muted">{t('Ce navigateur ne prend pas en charge les notifications push. Utilisez Chrome, Edge, Firefox ou Safari récent, ou reliez Telegram.', 'This browser does not support push notifications. Use a recent Chrome, Edge, Firefox or Safari, or connect Telegram.')}</p>
  if (state === 'denied')
    return (
      <p className="text-sm text-muted">
        {t('Les notifications sont bloquées pour Zuri dans ce navigateur. Autorisez-les dans les réglages du site (icône à gauche de l’adresse), puis rechargez la page.', 'Notifications are blocked for Zuri in this browser. Allow them in the site settings (icon to the left of the address), then reload the page.')}
      </p>
    )
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted">{t('Recevez une alerte sur cet appareil à chaque vente, même quand Zuri est fermé.', 'Get an alert on this device for every sale, even when Zuri is closed.')}</p>
      <Button variant="primary" onClick={enable} loading={busy}>
        <Bell className="size-4" /> {t('Activer sur cet appareil', 'Turn on for this device')}
      </Button>
    </div>
  )
}

function SoundPicker() {
  const [s, setS] = useState<SoundSettings>(getSoundSettings)
  const update = (patch: Partial<SoundSettings>) => {
    const next = { ...s, ...patch }
    setS(next)
    setSoundSettings(next)
  }
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(SOUNDS) as SoundId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              update({ sound: id })
              playSound(id, s.volume)
            }}
            className={cx('flex items-start gap-3 rounded-xl border p-3 text-left transition', s.sound === id ? 'border-accent bg-accent/10' : 'border-line hover:border-line-strong')}
          >
            <span className={cx('mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full', s.sound === id ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-muted')}>
              {id === 'none' ? <BellOff className="size-3.5" /> : <Play className="size-3.5" />}
            </span>
            <span>
              <span className="block text-sm font-semibold">{SOUNDS[id].label}</span>
              <span className="block text-xs text-muted">{SOUNDS[id].description}</span>
            </span>
          </button>
        ))}
      </div>
      <label className="flex items-center gap-3 text-sm">
        <Volume2 className="size-4 text-muted" />
        <span className="w-16 shrink-0">Volume</span>
        <input type="range" min={0} max={1} step={0.05} value={s.volume} onChange={(e) => update({ volume: Number(e.target.value) })} onPointerUp={() => playSound(s.sound, s.volume)} className="w-full accent-[var(--color-accent,#f59e0b)]" />
      </label>
      <p className="text-xs text-muted">
        {t('Ce son est joué quand Zuri est ouvert. Application fermée, c’est le son de notification du téléphone qui s’applique (Android et iPhone ne permettent pas de le personnaliser). Pour un son d’encaissement partout, reliez Telegram et choisissez votre son dans la conversation.', 'This sound plays when Zuri is open. When the app is closed, the phone notification sound is used (Android and iPhone do not let you change it). For a cash register sound everywhere, connect Telegram and pick your sound in the chat.')}
      </p>
    </div>
  )
}

function Telegram() {
  const toast = useToast()
  const config = useNotificationConfig()
  const link = useTelegramLink()
  const unlink = useTelegramUnlink()
  const tg = config.data?.telegram
  if (!tg) return <ListSkeleton rows={1} />
  if (!tg.enabled) return <p className="text-sm text-muted">{t('Le bot Telegram n’est pas encore configuré sur Zuri.', 'The Telegram bot is not set up on Zuri yet.')}</p>
  if (tg.linked)
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
          <Check className="size-4" /> {t('Telegram relié', 'Telegram connected')}{tg.botUsername ? ` (@${tg.botUsername})` : ''}
        </p>
        <Button size="sm" variant="ghost" loading={unlink.isPending} onClick={() => unlink.mutate(undefined, { onSuccess: () => toast.success(t('Telegram délié', 'Telegram disconnected')) })}>
          {t('Délier', 'Disconnect')}
        </Button>
      </div>
    )
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted">{t('Recevez vos ventes dans Telegram, avec le son de votre choix.', 'Get your sales in Telegram, with the sound of your choice.')}</p>
      <Button
        loading={link.isPending}
        onClick={() =>
          link.mutate(undefined, {
            onSuccess: ({ url }) => {
              window.open(url, '_blank', 'noopener')
              toast.success(t('Appuyez sur « Démarrer » dans Telegram, puis revenez ici', 'Tap "Start" in Telegram, then come back here'))
              // Le webhook relie le compte : on vérifie le statut quelques secondes plus tard.
              setTimeout(() => void config.refetch(), 8000)
              setTimeout(() => void config.refetch(), 20000)
            },
            onError: (e) => toast.error(e),
          })
        }
      >
        <Send className="size-4" /> {t('Relier Telegram', 'Connect Telegram')}
      </Button>
    </div>
  )
}

function Devices() {
  const devices = useDevices()
  const remove = useRemoveDevice()
  const dialog = useDialogState<number>()
  if (devices.isPending) return <ListSkeleton rows={2} />
  if (devices.error && !devices.data) return <ErrorState error={devices.error} onRetry={() => devices.refetch()} />
  if (!devices.data.length) return <p className="text-sm text-muted">{t('Aucun appareil pour l’instant.', 'No devices yet.')}</p>
  return (
    <ul className="divide-y divide-line">
      {devices.data.map((d) => (
        <li key={d.id} className="flex items-center gap-3 py-2.5">
          <span className="flex size-8 items-center justify-center rounded-full bg-surface-2 text-muted">{/Android|iPhone|iPad/.test(d.label) ? <Smartphone className="size-4" /> : <Laptop className="size-4" />}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{d.label}</p>
            <p className="text-xs text-muted">{d.lastUsedAt ? `${t('Dernière notification', 'Last notification')} ${relative(d.lastUsedAt)}` : `${t('Ajouté', 'Added')} ${relative(d.createdAt)}`}</p>
          </div>
          <Button size="sm" variant="ghost" onClick={() => dialog.show(d.id)} aria-label={`${t('Retirer', 'Remove')} ${d.label}`}>
            <Trash2 className="size-3.5" />
          </Button>
        </li>
      ))}
      <ConfirmDialog
        open={dialog.open}
        onClose={dialog.close}
        title={t('Retirer cet appareil ?', 'Remove this device?')}
        message={t('Il ne recevra plus de notifications push.', 'It will no longer get push notifications.')}
        confirmLabel={t('Retirer', 'Remove')}
        danger
        loading={remove.isPending}
        onConfirm={() => dialog.value !== null && remove.mutate(dialog.value, { onSuccess: () => dialog.close() })}
      />
    </ul>
  )
}

function Preferences() {
  const toast = useToast()
  const prefs = useNotificationPrefs()
  const save = useSaveNotificationPrefs()
  const config = useNotificationConfig()
  const [draft, setDraft] = useState<NotificationPrefs | null>(null)
  useEffect(() => {
    if (prefs.data) setDraft(Object.fromEntries(prefs.data.events.map((e) => [e.event, e.channels])) as NotificationPrefs)
  }, [prefs.data])
  if (prefs.isPending || !draft) return <ListSkeleton rows={4} />
  if (prefs.error && !prefs.data) return <ErrorState error={prefs.error} onRetry={() => prefs.refetch()} />
  const telegramOff = !config.data?.telegram.enabled
  const toggle = (event: NotificationEvent, channel: NotificationChannel, value: boolean) => {
    const next = { ...draft, [event]: { ...(draft[event] as ChannelPrefs), [channel]: value } }
    setDraft(next)
    save.mutate(next, { onError: (e) => toast.error(e) })
  }
  return (
    <div>
      {/* Mobile : un bloc par événement, les canaux en boutons à bascule sur une ligne. */}
      <ul className="divide-y divide-line sm:hidden">
        {prefs.data.events.map((e) => (
          <li key={e.event} className="py-3">
            <p className="text-sm font-medium">{eventText(e).label}</p>
            <p className="text-xs text-muted">{eventText(e).description}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CHANNELS.map((c) => (
                <label key={c.key} className={cx('inline-flex items-center gap-2 rounded-lg border border-line py-1.5 pr-1.5 pl-2.5 text-[13px]', c.key === 'telegram' && telegramOff && 'opacity-50')}>
                  <span className="flex items-center gap-1.5 whitespace-nowrap">
                    <c.icon className="size-3.5 shrink-0 text-muted" />
                    {c.label}
                  </span>
                  <Switch
                    size="sm"
                    ariaLabel={`${eventText(e).label} ${t('par', 'by')} ${c.label}`}
                    checked={Boolean(draft[e.event]?.[c.key])}
                    disabled={c.key === 'telegram' && telegramOff}
                    onChange={(v) => toggle(e.event, c.key, v)}
                  />
                </label>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <table className="hidden w-full text-sm sm:table">
        <thead>
          <tr className="text-left text-xs text-muted">
            <th className="px-4 pb-2 font-medium sm:px-0">{t('Événement', 'Event')}</th>
            {CHANNELS.map((c) => (
              <th key={c.key} className="w-20 pb-2 text-center font-medium">
                <c.icon className="mx-auto mb-0.5 size-4" />
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {prefs.data.events.map((e) => (
            <tr key={e.event}>
              <td className="px-4 py-3 sm:px-0">
                <p className="font-medium">{eventText(e).label}</p>
                <p className="text-xs text-muted">{eventText(e).description}</p>
              </td>
              {CHANNELS.map((c) => (
                <td key={c.key} className="text-center">
                  <div className="inline-flex">
                    <Switch
                      size="sm"
                      ariaLabel={`${eventText(e).label} ${t('par', 'by')} ${c.label}`}
                      checked={Boolean(draft[e.event]?.[c.key])}
                      disabled={c.key === 'telegram' && telegramOff}
                      onChange={(v) => toggle(e.event, c.key, v)}
                    />
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-muted">{t('Vous ne recevez que les notifications des produits et des actions auxquels vous avez accès dans cette boutique.', 'You only get notifications for products and actions you have access to in this store.')}</p>
    </div>
  )
}

export default function Notifications() {
  const toast = useToast()
  const test = useTestNotification()
  const devices = useDevices()
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title={t('Notifications', 'Notifications')}
        description={t('Soyez prévenu à chaque vente, sur votre téléphone, votre ordinateur, par email ou sur Telegram.', 'Get notified for every sale, on your phone, your computer, by email or on Telegram.')}
        actions={
          <Button
            loading={test.isPending}
            onClick={() =>
              test.mutate(undefined, {
                onSuccess: (r) => {
                  if (!r.push && !r.telegram) toast.error(t('Aucun appareil ni Telegram relié pour l’instant', 'No device or Telegram connected yet'))
                  else toast.success(`${t('Test envoyé', 'Test sent')} (${[r.push ? t(`${r.push} appareil(s)`, `${r.push} device(s)`) : null, r.telegram ? 'Telegram' : null].filter(Boolean).join(t(' et ', ' and '))})`)
                },
                onError: (e) => toast.error(e),
              })
            }
          >
            <Bell className="size-4" /> {t('Envoyer un test', 'Send a test')}
          </Button>
        }
      />
      <div className="space-y-4">
        <Card collapsible title={t('Cet appareil', 'This device')} description={isIOS() ? t('iPhone ou iPad', 'iPhone or iPad') : t('Téléphone ou ordinateur que vous utilisez maintenant', 'The phone or computer you are using now')}>
          <div className="p-4 sm:p-5">
            <ThisDevice onChange={() => void devices.refetch()} />
          </div>
        </Card>
        <Card collapsible title={t('Son de vente', 'Sale sound')} description={t('Quand Zuri est ouvert sur cet appareil.', 'When Zuri is open on this device.')}>
          <div className="p-4 sm:p-5">
            <SoundPicker />
          </div>
        </Card>
        <Card collapsible title="Telegram">
          <div className="p-4 sm:p-5">
            <Telegram />
          </div>
        </Card>
        <Card collapsible title={t('Quoi recevoir, et où', 'What to get, and where')} description={t('Pour cette boutique. Les changements sont enregistrés tout de suite.', 'For this store. Changes are saved right away.')}>
          <div className="p-4 sm:p-5">
            <Preferences />
          </div>
        </Card>
        <Card collapsible
          title={t('Mes appareils', 'My devices')}
          actions={
            devices.data?.length ? (
              <Badge>
                {devices.data.length} {devices.data.length > 1 ? t('appareils', 'devices') : t('appareil', 'device')}
              </Badge>
            ) : undefined
          }
        >
          <div className="px-4 py-2 sm:px-5">
            <Devices />
          </div>
        </Card>
      </div>
    </div>
  )
}
