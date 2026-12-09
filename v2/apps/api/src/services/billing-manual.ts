/**
 * Paiements d'abonnement hors prestataire (dépôt direct Wave, virement, espèces…), saisis par un super admin.
 * Le paiement est tracé comme les autres (billing_payments, statut payé), l'abonnement est prolongé,
 * puis le vendeur reçoit la confirmation habituelle et une facture récapitulative, dans sa langue.
 */
import { BILLING_FREE_MONTHS, PLANS, periodLabel, priceFor, type BillingMonths, type PaymentProvider, type PlanId } from '@zuri/shared'
import { eq, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { billingPayments, users } from '../db/schema'
import { env } from '../lib/env'
import { HttpError } from '../lib/errors'
import { escapeHtml } from '../lib/sanitize'
import { extendSubscriptionRange } from './billing'
import { formatMoney } from './emails'
import { sendEmail, ZURI_FROM } from './notify'
import { langOf } from './onboarding'
import { getSetting } from './platform'
import { putObject, signedUrl } from './storage'
import { billingRef } from '../lib/billing-ref'

export const MANUAL_PROVIDER = 'manual' as PaymentProvider

const PROOF_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'application/pdf': 'pdf' }

export interface ManualInput {
  plan: Exclude<PlanId, 'free'>
  months: number
  amount: number
  listAmount?: number | null
  method: string
  paidAt?: string | null
  note?: string | null
  notify: boolean
}

/** Prix normal d'une durée (sans remise), pour la facture. */
export const listPriceFor = (plan: PlanId, months: number) => (BILLING_FREE_MONTHS[months as BillingMonths] !== undefined ? priceFor(plan, months) : PLANS[plan].priceXof * months)

export async function recordManualPayment(adminId: number, userId: number, input: ManualInput, proof: File | null) {
  const [u] = await db.select({ id: users.id }).from(users).where(eq(users.id, userId)).limit(1)
  if (!u) throw new HttpError(404, 'Compte introuvable', 'not_found')
  let proofKey: string | null = null
  if (proof) {
    const ext = PROOF_TYPES[proof.type]
    if (!ext) throw new HttpError(400, 'Capture : image (JPG, PNG, WebP) ou PDF uniquement.', 'bad_request')
    if (proof.size > 10 * 1024 * 1024) throw new HttpError(400, 'Capture trop lourde (10 Mo maximum).', 'bad_request')
    proofKey = `billing/proofs/${userId}/${crypto.randomUUID()}.${ext}`
    await putObject(proofKey, Buffer.from(await proof.arrayBuffer()), proof.type, 'private')
  }
  const paidAt = input.paidAt ? new Date(input.paidAt) : new Date()
  const list = input.listAmount ?? listPriceFor(input.plan, input.months)
  const [bp] = await db
    .insert(billingPayments)
    .values({
      userId,
      plan: input.plan,
      months: input.months,
      amount: input.amount,
      currency: 'XOF',
      provider: MANUAL_PROVIDER,
      providerRef: `manual-${Date.now()}`,
      status: 'paid',
      paidAt,
      method: input.method.trim(),
      note: input.note?.trim() || null,
      proofKey,
      listAmount: list >= input.amount ? list : null,
      recordedBy: adminId,
    })
    .returning()
  const note = `Paiement manuel : ${input.method.trim()}${input.note?.trim() ? `. ${input.note.trim()}` : ''}`.slice(0, 300)
  const { start, end } = await extendSubscriptionRange(userId, input.plan, input.months, 'paid', note)
  if (input.notify) {
    const { onSubscriptionPaid } = await import('./billing-paid')
    await onSubscriptionPaid(bp!, start, end)
    await sendInvoice(bp!.id, { start, end })
  }
  return { id: bp!.id, start: start.toISOString(), end: end.toISOString() }
}

export async function proofUrl(id: number) {
  const [bp] = await db.select({ key: billingPayments.proofKey }).from(billingPayments).where(eq(billingPayments.id, id)).limit(1)
  if (!bp?.key) throw new HttpError(404, 'Aucune capture pour ce paiement', 'not_found')
  return signedUrl(bp.key, 600)
}

// ─── Facture ────────────────────────────────────────────────────────────────

const AMBER = '#f59e0b'
const INK = '#1c1917'
const LOGO = 'https://zurisell.store/brand/zuri-icone-192.png'
const SANS = '-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'

export interface InvoiceData {
  lang: 'fr' | 'en'
  number: string
  issued: Date
  paidAt: Date
  customer: { name: string; email: string; store: string | null; country: string | null }
  plan: string
  months: number
  amount: number
  listAmount: number | null
  currency: string
  method: string
  start: Date
  end: Date
  contact: string
  link: string
}

export function invoiceEmail(d: InvoiceData) {
  const en = d.lang === 'en'
  const day = (x: Date) => x.toLocaleDateString(en ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  const money = (n: number) => formatMoney(n, d.currency)
  const free = BILLING_FREE_MONTHS[d.months as BillingMonths] ?? 0
  const list = d.listAmount && d.listAmount > d.amount ? d.listAmount : d.amount
  const discount = list - d.amount
  const pct = list ? Math.round((discount / list) * 100) : 0
  const e = escapeHtml
  const first = e(d.customer.name.trim().split(/\s+/)[0] ?? '')
  const label = `Zuri ${d.plan}, ${en ? 'subscription' : 'abonnement'} ${periodLabel(d.months, en)}${free ? (en ? ` (${free} months free included)` : ` (dont ${free} mois offerts)`) : ''}`
  const td = 'padding:14px 0;border-bottom:1px solid #ebe5da;font-size:15px;line-height:1.45'
  const subject = en ? `Your Zuri invoice ${d.number}` : `Votre facture Zuri ${d.number}`
  const who = [d.customer.name, d.customer.email, d.customer.store, d.customer.country].filter(Boolean).map((x) => e(String(x))).join('<br>')

  const html = `<!doctype html><html lang="${d.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light only"><title>${e(subject)}</title>
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%}
@media (max-width:560px){.zo{padding:0!important}.zw{border-radius:0!important}.zp{padding-left:22px!important;padding-right:22px!important}.zcol{display:block!important;width:100%!important;text-align:left!important;padding:0 0 16px!important}}
</style></head>
<body style="margin:0;background:#efe9df;font-family:${SANS};color:${INK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zo" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="zw" style="max-width:600px;width:100%;background:#fff;border-radius:20px;overflow:hidden;text-align:left">

<tr><td class="zp" style="padding:28px 36px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td class="zcol" valign="top"><img src="${LOGO}" width="30" height="30" alt="Zuri" style="display:inline-block;vertical-align:middle;border-radius:8px"><span style="vertical-align:middle;margin-left:9px;font-size:20px;font-weight:900;letter-spacing:-.4px">Zuri</span></td>
<td class="zcol" valign="top" align="right"><p style="margin:0;font-size:24px;font-weight:900;letter-spacing:-.5px">${en ? 'Invoice' : 'Facture'}</p><p style="margin:4px 0 0;font-size:13px;color:#78716c">${en ? 'No.' : 'N°'} ${e(d.number)} · ${day(d.issued)}</p></td>
</tr></table>
</td></tr>

<tr><td class="zp" style="padding:22px 36px 0">
<p style="margin:0;font-size:15px;line-height:1.6;color:#44403c">${en ? 'Hi' : 'Bonjour'} ${first}, ${en ? 'here is the invoice for your Zuri subscription. It is already paid: nothing is left to pay.' : 'voici la facture de votre abonnement Zuri. Elle est déjà réglée : vous n’avez rien à payer.'}</p>
</td></tr>

<tr><td class="zp" style="padding:24px 36px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td class="zcol" valign="top" width="50%" style="padding-right:12px;font-size:14px;line-height:1.55"><p style="margin:0 0 6px;font-size:12px;font-weight:800;color:#a8a29e">${en ? 'FROM' : 'ÉMETTEUR'}</p><strong>Zuri</strong><br>zurisell.store<br>${e(d.contact)}</td>
<td class="zcol" valign="top" width="50%" style="font-size:14px;line-height:1.55"><p style="margin:0 0 6px;font-size:12px;font-weight:800;color:#a8a29e">${en ? 'BILLED TO' : 'FACTURÉ À'}</p>${who}</td>
</tr></table>
</td></tr>

<tr><td class="zp" style="padding:26px 36px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="padding:0 0 8px;border-bottom:2px solid ${INK};font-size:12px;font-weight:800;color:#78716c">${en ? 'DESCRIPTION' : 'DÉSIGNATION'}</td><td align="right" style="padding:0 0 8px;border-bottom:2px solid ${INK};font-size:12px;font-weight:800;color:#78716c">${en ? 'AMOUNT' : 'MONTANT'}</td></tr>
<tr><td style="${td}"><strong>${e(label)}</strong><br><span style="font-size:13px;color:#78716c">${en ? 'From' : 'Du'} ${day(d.start)} ${en ? 'to' : 'au'} ${day(d.end)}</span></td><td align="right" style="${td};white-space:nowrap">${money(list)}</td></tr>
${discount > 0 ? `<tr><td style="${td}">${en ? `Discount (-${pct}%)` : `Remise (-${pct} %)`}</td><td align="right" style="${td};white-space:nowrap;color:#047857">-${money(discount)}</td></tr>` : ''}
<tr><td style="padding:16px 0 0;font-size:17px;font-weight:900">${en ? 'Total paid' : 'Total payé'}</td><td align="right" style="padding:16px 0 0;font-size:20px;font-weight:900;white-space:nowrap">${money(d.amount)}</td></tr>
</table>
</td></tr>

<tr><td class="zp" style="padding:24px 36px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ecfdf5;border-radius:14px"><tr><td style="padding:16px 18px;font-size:14px;line-height:1.6;color:#065f46">
<strong>${en ? 'Paid' : 'Payée'}</strong> ${en ? 'on' : 'le'} ${day(d.paidAt)} · ${e(d.method)}<br>${en ? 'Remaining balance: 0' : 'Reste à payer : 0'}
</td></tr></table>
</td></tr>

<tr><td class="zp" style="padding:24px 36px 0">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:999px;background:${AMBER}"><a href="${d.link}" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:800;color:${INK};text-decoration:none;border-radius:999px">${en ? 'See my plan' : 'Voir mon abonnement'} &rarr;</a></td></tr></table>
</td></tr>

<tr><td class="zp" style="padding:26px 36px 30px;font-size:12px;line-height:1.6;color:#a8a29e">
${en ? 'Keep this email as your invoice. A question? Reply to this email or write to' : 'Conservez cet email comme facture. Une question ? Répondez à cet email ou écrivez à'} ${e(d.contact)}.
</td></tr>

</table></td></tr></table></body></html>`
  return { subject, html }
}

/** Envoie (ou renvoie) la facture d'un paiement payé. */
export async function sendInvoice(id: number, range?: { start: Date; end: Date }) {
  const [bp] = await db.select().from(billingPayments).where(eq(billingPayments.id, id)).limit(1)
  if (!bp || bp.status !== 'paid') throw new HttpError(404, 'Paiement introuvable ou non payé', 'not_found')
  const [u] = await db.select().from(users).where(eq(users.id, bp.userId)).limit(1)
  if (!u) throw new HttpError(404, 'Compte introuvable', 'not_found')
  const [store] = await db.execute<{ name: string; locale: string | null; country: string | null }>(
    dsql`select s.name, s.locale, s.country from stores s join store_members m on m.store_id = s.id and m.role = 'owner' where m.user_id = ${u.id} order by s.created_at limit 1`,
  )
  const lang = langOf(u.signupSource as never, store?.locale, u.uiLocale)
  const contact = (await getSetting<string | null>('contact.email', null)) ?? 'contact@zurisell.store'
  const paidAt = bp.paidAt ?? bp.createdAt
  // Période : celle calculée à l'activation, sinon reconstituée depuis la fin d'abonnement actuelle.
  let start = range?.start
  let end = range?.end
  if (!start || !end) {
    const { subscriptions } = await import('../db/schema')
    const [s] = await db.select().from(subscriptions).where(eq(subscriptions.userId, u.id)).limit(1)
    end = s?.currentPeriodEnd ?? new Date(paidAt)
    start = new Date(end)
    start.setMonth(start.getMonth() - bp.months)
  }
  const country = u.country ?? store?.country ?? null
  const countryName = country ? new Intl.DisplayNames([lang], { type: 'region' }).of(country) ?? country : null
  const mail = invoiceEmail({
    lang,
    number: billingRef(bp.id),
    issued: new Date(),
    paidAt: new Date(paidAt),
    customer: { name: u.name, email: u.email, store: store?.name ?? null, country: countryName },
    plan: PLANS[bp.plan as PlanId]?.name ?? bp.plan,
    months: bp.months,
    amount: bp.amount,
    listAmount: bp.listAmount ?? listPriceFor(bp.plan as PlanId, bp.months),
    currency: bp.currency,
    method: bp.method ?? 'Mobile Money',
    start,
    end,
    contact,
    link: `${env.APP_URL.replace(/\/$/, '')}/billing`,
  })
  await sendEmail(u.email, mail.subject, mail.html, { ...ZURI_FROM, replyTo: contact })
  return { email: u.email }
}
