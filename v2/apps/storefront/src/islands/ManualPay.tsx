/**
 * Manual payment (Wave, Nita, bank transfer...): the store's instructions, a copy button per method
 * and a WhatsApp button to send the proof. Shown after ordering and on the order page until paid.
 */
import { useState } from 'preact/hooks'
import type { ManualStrings } from '../lib/i18n'

export interface ManualMethod {
  name: string
  details: string
  countries?: string[]
}

/** Methods for the customer's country first, then the ones shown everywhere (same rule as the API). */
export function methodsFor(methods: ManualMethod[], country: string | null | undefined): ManualMethod[] {
  const c = country?.toUpperCase() ?? null
  return [...methods.filter((m) => c && m.countries?.includes(c)), ...methods.filter((m) => !m.countries?.length)]
}

export default function ManualPay(p: { methods: ManualMethod[]; amount: string; orderNumber: string; whatsapp?: string | null; t: ManualStrings }) {
  const [copied, setCopied] = useState<number | null>(null)
  const copy = async (i: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(i)
      setTimeout(() => setCopied((c) => (c === i ? null : c)), 2000)
    } catch {
      // Clipboard refused (old browser, iframe): the text stays selectable.
    }
  }
  const wa = p.whatsapp ? p.whatsapp.replace(/\D/g, '') : ''
  const fill = (s: string) => s.replace('{n}', p.orderNumber).replace('{amount}', p.amount)
  return (
    <div class="manual-pay">
      <h3 class="manual-title">{p.t.title}</h3>
      <p class="manual-intro">{fill(p.methods.length ? p.t.intro : p.t.none)}</p>
      {p.methods.map((m, i) => (
        <div class="manual-method" key={`${m.name}-${i}`}>
          <div class="manual-head">
            <strong>{m.name}</strong>
            <button type="button" class="manual-copy" onClick={() => copy(i, m.details)}>
              {copied === i ? p.t.copied : p.t.copy}
            </button>
          </div>
          <p class="manual-details">{m.details}</p>
        </div>
      ))}
      {wa ? (
        <a class="btn btn-block btn-wa" href={`https://wa.me/${wa}?text=${encodeURIComponent(fill(p.t.proofMessage))}`} target="_blank" rel="noopener">
          {p.t.proof}
        </a>
      ) : (
        <p class="muted small">{p.t.keepProof}</p>
      )}
    </div>
  )
}
