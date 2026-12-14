/** Event page: tickets added by hand (sold in cash, or free invitations). Inline panel, no modal. */
import { useState } from 'react'
import { useToast } from '@/components/Toast'
import { Button, Card, Input, Segmented } from '@/components/ui'
import { useAddTickets, type TicketType } from '@/hooks/tickets'
import { errorMessage } from '@/lib/api'
import { money } from '@/lib/format'
import { t } from '@/lib/i18n'

export function AddTickets({ productId, types, currency, onDone }: { productId: string; types: TicketType[]; currency: string; onDone: () => void }) {
  const toast = useToast()
  const add = useAddTickets(productId)
  const active = types.filter((x) => x.isActive)
  const [kind, setKind] = useState<'cash' | 'invite'>('cash')
  const [variantId, setVariantId] = useState<number | null>(active[0]?.id ?? null)
  const [quantity, setQuantity] = useState(1)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    add.mutate(
      { kind, variantId, quantity, name: name.trim(), phone: phone.trim(), email: email.trim() || null },
      {
        onSuccess: () => {
          toast.success(email.trim() ? t('Billets créés et envoyés par email', 'Tickets created and emailed') : t('Billets créés', 'Tickets created'))
          onDone()
        },
        onError: (err) => toast.error(errorMessage(err)),
      },
    )
  }

  return (
    <Card title={t('Ajouter des billets', 'Add tickets')} description={t('Vente en espèces ou invitations : les billets sont créés tout de suite, avec un code chacun.', 'Cash sale or invitations: tickets are created at once, each with its own code.')} className="mb-6">
      <form onSubmit={submit} className="space-y-4">
        <Segmented
          value={kind}
          label={t('Type d’ajout', 'Kind')}
          onChange={setKind}
          options={[
            { value: 'cash', label: t('Payé en espèces', 'Paid in cash') },
            { value: 'invite', label: t('Invitation gratuite', 'Free invitation') },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {active.length > 0 && (
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium">{t('Type de billet', 'Ticket type')}</span>
              <select className="h-10 w-full rounded-lg border border-line bg-surface px-3" value={variantId ?? ''} onChange={(e) => setVariantId(Number(e.target.value))}>
                {active.map((ty) => (
                  <option key={ty.id} value={ty.id}>
                    {ty.name}
                    {ty.price != null && kind === 'cash' ? ` · ${money(ty.price, currency)}` : ''}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Input label={t('Nombre de billets', 'Number of tickets')} type="number" min={1} max={100} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} />
          <Input label={t('Nom', 'Name')} required value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Ex. Awa Koné', 'E.g. Awa Kone')} />
          <Input label={t('Téléphone', 'Phone')} required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+229 97 00 00 00" />
          <Input label={t('Email', 'Email')} optional type="email" value={email} onChange={(e) => setEmail(e.target.value)} hint={t('Pour lui envoyer ses codes.', 'To send them their codes.')} />
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="primary" loading={add.isPending} disabled={name.trim().length < 2 || phone.trim().length < 6}>
            {t('Créer les billets', 'Create tickets')}
          </Button>
          <Button type="button" variant="ghost" onClick={onDone}>
            {t('Annuler', 'Cancel')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
