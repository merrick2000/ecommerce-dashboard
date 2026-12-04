import { BILLING_MONTHS, PLAN_IDS, PLANS, priceFor, type PlanId } from '@zuri/shared'
import { useMutation } from '@tanstack/react-query'
import { Paperclip } from 'lucide-react'
import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import { useToast } from '@/components/Toast'
import { Button, Input, Select, Switch, Textarea } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { fdate, fmt } from './shared'

const METHODS = ['Wave Sénégal (dépôt direct)', 'Wave Côte d’Ivoire (dépôt direct)', 'Orange Money (dépôt direct)', 'MTN MoMo (dépôt direct)', 'Moov Money (dépôt direct)', 'Virement bancaire', 'Espèces']
const today = () => new Date().toISOString().slice(0, 10)
const listPrice = (plan: PlanId, months: number) => ((BILLING_MONTHS as readonly number[]).includes(months) ? priceFor(plan, months) : PLANS[plan].priceXof * months)

/** Paiement reçu hors prestataire : abonnement activé, confirmation et facture envoyées au vendeur. */
export function ManualPaymentDialog({ user, onClose, onSaved }: { user: { id: number; name: string; email: string }; onClose: () => void; onSaved: (msg: string) => void }) {
  const toast = useToast()
  const [plan, setPlan] = useState<PlanId>('pro')
  const [months, setMonths] = useState('12')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState(METHODS[0]!)
  const [other, setOther] = useState('')
  const [paidAt, setPaidAt] = useState(today)
  const [note, setNote] = useState('')
  const [proof, setProof] = useState<File | null>(null)
  const [notify, setNotify] = useState(true)
  const [confirm, setConfirm] = useState(false)

  const m = Number(months)
  const list = plan !== 'free' && m >= 1 ? listPrice(plan, m) : 0
  const paid = Number(amount)
  const pct = list && paid && paid < list ? Math.round(((list - paid) / list) * 100) : 0
  const methodLabel = method === 'other' ? other.trim() : method
  const ready = plan !== 'free' && m >= 1 && m <= 36 && paid > 0 && methodLabel.length >= 2

  const save = useMutation({
    mutationFn: () => {
      const fd = new FormData()
      fd.set('plan', plan)
      fd.set('months', String(m))
      fd.set('amount', String(paid))
      fd.set('listAmount', String(list))
      fd.set('method', methodLabel)
      fd.set('paidAt', new Date(`${paidAt}T12:00:00Z`).toISOString())
      fd.set('note', note)
      fd.set('notify', String(notify))
      if (proof) fd.set('proof', proof)
      return api.post<{ id: number; start: string; end: string }>(`/admin/users/${user.id}/manual-payment`, fd)
    },
  })

  const submit = () =>
    save.mutate(undefined, {
      onSuccess: (r) => onSaved(notify ? t(`Abonnement activé jusqu’au ${fdate(r.end)}. Confirmation et facture envoyées à ${user.email}.`, `Plan active until ${fdate(r.end)}. Confirmation and invoice sent to ${user.email}.`) : t(`Abonnement activé jusqu’au ${fdate(r.end)}.`, `Plan active until ${fdate(r.end)}.`)),
      onError: (e) => (setConfirm(false), toast.error(e)),
    })

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title={t(`Paiement manuel : ${user.name}`, `Manual payment: ${user.name}`)}
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => (confirm ? setConfirm(false) : onClose())}>
            {confirm ? t('Retour', 'Back') : t('Annuler', 'Cancel')}
          </Button>
          {confirm ? (
            <Button variant="primary" loading={save.isPending} onClick={submit}>
              {t('Oui, activer', 'Yes, activate')}
            </Button>
          ) : (
            <Button variant="primary" disabled={!ready} onClick={() => setConfirm(true)}>
              {t('Enregistrer et activer', 'Save and activate')}
            </Button>
          )}
        </div>
      }
    >
      {confirm ? (
        <div className="space-y-2 text-sm">
          <p>
            {t('Zuri', 'Zuri')} <strong>{PLANS[plan].name}</strong>, <strong>{m} {t('mois', 'months')}</strong>, {t('payé', 'paid')} <strong>{fmt(paid)} FCFA</strong> {t('par', 'by')} {methodLabel}.
          </p>
          <p className="text-muted">
            {notify
              ? t(`${user.email} recevra la confirmation d’activation puis la facture, dans sa langue.`, `${user.email} will get the activation confirmation then the invoice, in their language.`)
              : t('Aucun email ne sera envoyé au vendeur.', 'No email will be sent to the seller.')}
          </p>
          <p className="text-muted">{t('Si une formule payée est en cours, la nouvelle période s’ajoute à la suite.', 'If a paid plan is running, the new period is added after it.')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label={t('Formule', 'Plan')} value={plan} onChange={(e) => setPlan(e.target.value as PlanId)} options={PLAN_IDS.filter((p) => p !== 'free').map((p) => ({ value: p, label: PLANS[p].name }))} />
            <Input label={t('Durée (mois)', 'Duration (months)')} type="number" min={1} max={36} value={months} onChange={(e) => setMonths(e.target.value)} hint={m === 12 ? t('12 mois dont 2 offerts', '12 months, 2 free') : m === 24 ? t('24 mois dont 6 offerts', '24 months, 6 free') : undefined} />
            <Input
              label={t('Montant reçu (FCFA)', 'Amount received (FCFA)')}
              type="number"
              min={1}
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              hint={list ? t(`Prix normal : ${fmt(list)} FCFA${pct ? `, remise de ${pct} % sur la facture` : ''}`, `List price: ${fmt(list)} FCFA${pct ? `, ${pct}% discount on the invoice` : ''}`) : undefined}
            />
            <Input label={t('Date du paiement', 'Payment date')} type="date" max={today()} value={paidAt} onChange={(e) => setPaidAt(e.target.value)} />
          </div>
          <Select label={t('Moyen de paiement', 'Payment method')} value={method} onChange={(e) => setMethod(e.target.value)} options={[...METHODS.map((x) => ({ value: x, label: x })), { value: 'other', label: t('Autre…', 'Other…') }]} />
          {method === 'other' && <Input label={t('Précisez le moyen de paiement', 'Specify the payment method')} value={other} maxLength={80} onChange={(e) => setOther(e.target.value)} />}
          <Textarea label={t('Raison ou commentaire (interne)', 'Reason or comment (internal)')} optional maxLength={250} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('Ex. Wave Sénégal en panne, dépôt direct, offre Black Friday', 'E.g. Wave Senegal down, direct deposit, Black Friday offer')} />
          <div>
            <p className="mb-1.5 text-sm font-medium">{t('Capture du paiement', 'Payment screenshot')} <span className="font-normal text-muted">({t('facultatif', 'optional')})</span></p>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-line-strong px-3 py-2 text-sm hover:bg-surface-2">
              <Paperclip className="size-4 shrink-0 text-muted" />
              <span className="min-w-0 truncate">{proof ? proof.name : t('Choisir une image ou un PDF (10 Mo max.)', 'Choose an image or PDF (10 MB max)')}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,application/pdf" className="sr-only" onChange={(e) => setProof(e.target.files?.[0] ?? null)} />
            </label>
          </div>
          <Switch label={t('Envoyer la confirmation et la facture au vendeur', 'Send the confirmation and invoice to the seller')} checked={notify} onChange={setNotify} />
        </div>
      )}
    </Dialog>
  )
}
