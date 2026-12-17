/**
 * Pro trial notices: the day before it ends, then when it has ended (the account is now on the free plan,
 * nothing is deleted, Pro features come back as soon as the seller pays). One email of each per account.
 */
import { effectivePlan, LAUNCH, trialEnd, type PlanId } from '@zuri/shared'
import { sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { onboardingEmails } from '../db/schema'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'
import { button, layout } from './emails'
import { langOf } from './onboarding'
import { sendEmail, ZURI_FROM } from './notify'
import { getSetting, launchCalendar, planNow } from './platform'

const KIND = 'trial'
const DAY = 86_400_000

type Row = {
  id: number
  email: string
  name: string
  created_at: string
  signup_source: { from?: string; landing?: string; lang?: string } | null
  ui_locale: string | null
  store_locale: string | null
  sub_plan: PlanId | null
  sub_end: string | null
  sub_source: string | null
  sub_created: string | null
  sent: number[] | null
}

export function trialEmail(step: 1 | 2, c: { name: string; lang: 'fr' | 'en'; until: Date; appUrl: string }) {
  const en = c.lang === 'en'
  const first = escapeHtml(c.name.trim().split(/\s+/)[0] ?? '')
  const when = c.until.toLocaleString(en ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
  const kept = en
    ? '<ul style="padding-left:20px;margin:12px 0"><li style="margin-bottom:8px">Your main store stays online, with your products and orders.</li><li style="margin-bottom:8px">Pro features are paused: Google Sheets, card payments, extra stores, removing the Zuri badge.</li><li style="margin-bottom:8px"><strong>Nothing is deleted.</strong> As soon as you pick a plan, everything comes back as it was.</li></ul>'
    : '<ul style="padding-left:20px;margin:12px 0"><li style="margin-bottom:8px">Votre boutique principale reste en ligne, avec vos produits et vos commandes.</li><li style="margin-bottom:8px">Les fonctions Pro sont mises en pause : Google Sheets, paiement par carte, boutiques en plus, retrait de la mention Zuri.</li><li style="margin-bottom:8px"><strong>Rien n’est supprimé.</strong> Dès que vous choisissez une formule, tout revient comme avant.</li></ul>'
  const subject =
    step === 1 ? (en ? 'Your Pro trial ends tomorrow' : 'Votre essai Pro se termine demain') : en ? 'Your Pro trial has ended: nothing is lost' : 'Votre essai Pro est terminé : rien n’est perdu'
  const body =
    step === 1
      ? en
        ? `<p>Your Zuri Pro trial ends on <strong>${when} (UTC)</strong>. After that:</p>${kept}<p>Pick your plan now so nothing stops.</p>`
        : `<p>Votre essai Zuri Pro se termine le <strong>${when} (heure UTC)</strong>. Ensuite :</p>${kept}<p>Choisissez votre formule dès maintenant pour que rien ne s’arrête.</p>`
      : en
        ? `<p>Your Zuri Pro trial has ended and your account is now on the free plan.</p>${kept}`
        : `<p>Votre essai Zuri Pro est terminé : votre compte est passé sur l’offre gratuite.</p>${kept}`
  const hello = en ? `<p>Hi ${first},</p>` : `<p>Bonjour ${first},</p>`
  return { subject, html: layout('Zuri', `${hello}${body}${button(`${c.appUrl}/billing`, en ? 'Choose my plan' : 'Choisir ma formule')}`, '#f59e0b', c.lang) }
}

/** Which notice is due for an account, if any. */
export function dueTrialStep(r: Pick<Row, 'created_at' | 'sub_plan' | 'sub_end' | 'sub_source' | 'sub_created' | 'sent'>, now: Date, launch = LAUNCH): { step: 1 | 2; until: Date } | null {
  const sub = r.sub_plan && r.sub_end ? { plan: r.sub_plan, currentPeriodEnd: r.sub_end, source: r.sub_source ?? undefined, createdAt: r.sub_created ?? undefined } : null
  const nowPlan = effectivePlan({ createdAt: r.created_at, subscription: sub, now, launch })
  const sent = r.sent ?? []
  const end = trialEnd(r.created_at)
  if (nowPlan.reason === 'trial' && !sent.includes(1) && !sent.includes(2) && end - now.getTime() <= DAY) return { step: 1, until: new Date(end) }
  // Free plan reached in the last 7 days (end of the trial, or of the offered month for early accounts).
  if (nowPlan.reason === 'free' && !sent.includes(2)) {
    const early = Date.parse(launch.earlyBirdUntil)
    const ended = new Date(r.created_at).getTime() <= Date.parse(launch.unlimitedUntil) ? Math.max(end, early) : end
    if (now.getTime() - ended < 7 * DAY) return { step: 2, until: new Date(ended) }
  }
  return null
}

export async function runTrialNotices(now = planNow()): Promise<number> {
  const launch = await launchCalendar()
  const rows = (await db.execute<Row>(dsql`
    select u.id, u.email, u.name, u.created_at, u.signup_source, u.ui_locale,
      (select s.locale from stores s join store_members m on m.store_id = s.id and m.role = 'owner' where m.user_id = u.id order by s.created_at limit 1) as store_locale,
      sub.plan as sub_plan, sub.current_period_end as sub_end, sub.source as sub_source, sub.created_at as sub_created,
      (select array_agg(e.step) from onboarding_emails e where e.user_id = u.id and e.kind = ${KIND}) as sent
    from users u
    left join subscriptions sub on sub.user_id = u.id
    where u.is_platform_admin = false and u.disabled_at is null
      and coalesce(u.signup_source->>'method', '') <> 'invite'
      and (sub.user_id is null or sub.current_period_end <= ${now.toISOString()}::timestamptz + interval '1 day')
      and greatest(u.created_at, ${launch.unlimitedUntil}::timestamptz) >= ${now.toISOString()}::timestamptz - interval '60 days'`)) as unknown as Row[]
  const appUrl = env.APP_URL.replace(/\/$/, '')
  const replyTo = await getSetting<string | null>('contact.email', null)
  let sent = 0
  for (const r of rows) {
    const due = dueTrialStep(r, now, launch)
    if (!due) continue
    const claimed = await db.insert(onboardingEmails).values({ userId: r.id, kind: KIND, step: due.step }).onConflictDoNothing().returning({ id: onboardingEmails.id })
    if (!claimed.length) continue
    const mail = trialEmail(due.step, { name: r.name, lang: langOf(r.signup_source, r.store_locale, r.ui_locale), until: due.until, appUrl })
    await sendEmail(r.email, mail.subject, mail.html, { ...ZURI_FROM, ...(replyTo ? { replyTo } : {}) })
    sent++
  }
  return sent
}
