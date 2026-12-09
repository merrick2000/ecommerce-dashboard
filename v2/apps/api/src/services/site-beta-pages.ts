/**
 * Pages opened from the beta campaign email: confirm the sign-up in one click (no login), or learn that
 * sign-ups are closed. On success the seller lands on the beta page of their dashboard.
 */
import { eq } from 'drizzle-orm'
import { db } from '../db/client'
import { users } from '../db/schema'
import { env } from '../lib/env'
import { escapeHtml } from '../lib/sanitize'
import { betaWindow, checkJoinToken, closingLabel, joinSiteBeta, trackBetaEvent } from './site-beta-campaign'

const INK = '#1c1917'
const PAPER = '#fffcf7'
const AMBER = '#f59e0b'
const appUrl = () => env.APP_URL.replace(/\/$/, '')

function shell(lang: 'fr' | 'en', title: string, body: string) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)}</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#efe9df;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:${INK};display:flex;align-items:center;justify-content:center;padding:16px}
main{width:100%;max-width:520px;background:${PAPER};border-radius:24px;overflow:hidden;box-shadow:0 20px 60px rgb(28 25 23 / .12)}
.top{background:${INK};color:${PAPER};padding:22px 28px 26px}
.brand{display:flex;align-items:center;gap:9px;font-weight:900;font-size:18px}.brand img{width:26px;height:26px;border-radius:8px}
.badge{margin-left:auto;background:${AMBER};color:${INK};font-size:12px;font-weight:800;padding:5px 11px;border-radius:99px}
h1{margin:22px 0 0;font-size:26px;line-height:1.15;letter-spacing:-.6px}
.lead{margin:10px 0 0;color:#d6d3d1;line-height:1.55}
.body{padding:24px 28px 28px}
.art{display:block;width:100%;height:auto;border-radius:16px}
.box{margin-top:18px;background:#fdf3e1;border-radius:14px;padding:14px 16px}
.box b{display:block;font-size:13px;color:#92400e}.box span{display:block;margin-top:3px;font-weight:800;font-size:16px}
p{line-height:1.6}
.btn{display:block;width:100%;margin-top:18px;border:0;cursor:pointer;background:${INK};color:${PAPER};font:inherit;font-size:16px;font-weight:800;text-align:center;text-decoration:none;padding:15px 20px;border-radius:999px}
.btn:hover{background:#000}
.muted{color:#78716c;font-size:14px}
@media (max-width:420px){.top{padding:20px}.body{padding:20px}h1{font-size:23px}}
</style></head><body><main>${body}</main></body></html>`
}

const top = (lang: 'fr' | 'en', title: string, lead: string) => `<div class="top"><div class="brand"><img src="https://zurisell.store/brand/zuri-icone-192.png" alt=""><span>Zuri</span><span class="badge">${lang === 'en' ? 'Private beta' : 'Bêta privée'}</span></div><h1>${title}</h1><p class="lead">${lead}</p></div>`

async function seller(userId: number) {
  const [u] = await db.select({ id: users.id, name: users.name, uiLocale: users.uiLocale, signupSource: users.signupSource, features: users.features, admin: users.isPlatformAdmin, disabledAt: users.disabledAt }).from(users).where(eq(users.id, userId)).limit(1)
  if (!u || u.disabledAt) return null
  const { langOf } = await import('./onboarding')
  return { ...u, lang: langOf(u.signupSource as never, null, u.uiLocale), access: Boolean(u.admin || u.features?.siteBuilder) }
}

function invalid(lang: 'fr' | 'en' = 'fr') {
  const en = lang === 'en'
  return shell(lang, en ? 'Invalid link' : 'Lien invalide', `${top(lang, en ? 'This link is not valid.' : 'Ce lien n’est pas valide.', en ? 'Open your Zuri dashboard to see the beta.' : 'Ouvrez votre tableau de bord Zuri pour voir la bêta.')}<div class="body"><a class="btn" href="${appUrl()}/beta">${en ? 'Open my dashboard' : 'Ouvrir mon tableau de bord'}</a></div>`)
}

function closed(lang: 'fr' | 'en') {
  const en = lang === 'en'
  return shell(
    lang,
    en ? 'Sign-ups closed' : 'Inscriptions fermées',
    `${top(lang, en ? 'Sign-ups to the beta are closed.' : 'Les inscriptions à la bêta sont fermées.', en ? 'The 24 hours are over and we are no longer taking anyone. Thank you for your interest: the store website will open to everyone after the beta.' : 'Les 24 heures sont passées et nous ne prenons plus personne. Merci de votre intérêt : le site de boutique ouvrira à tous après la bêta.')}<div class="body"><a class="btn" href="${appUrl()}/">${en ? 'Back to my dashboard' : 'Retour au tableau de bord'}</a></div>`,
  )
}

/** GET: the confirmation page. */
export async function betaJoinPage(userId: number, token: string) {
  if (!checkJoinToken(userId, token)) return invalid()
  const u = await seller(userId)
  if (!u) return invalid()
  await trackBetaEvent(userId, 'sb_click')
  const en = u.lang === 'en'
  if (u.access) return shell(u.lang, en ? 'Beta open' : 'Bêta ouverte', `${top(u.lang, en ? 'You already have access to the beta.' : 'Vous avez déjà accès à la bêta.', en ? 'Open Site (beta) in your dashboard to build your store website.' : 'Ouvrez Site (bêta) dans votre tableau de bord pour créer le site de votre boutique.')}<div class="body"><a class="btn" href="${appUrl()}/beta">${en ? 'Open my dashboard' : 'Ouvrir mon tableau de bord'}</a></div>`)
  const w = await betaWindow()
  if (w.state !== 'open') return w.state === 'closed' ? closed(u.lang) : invalid(u.lang)
  const first = escapeHtml(u.name.trim().split(/\s+/)[0] ?? '')
  return shell(
    u.lang,
    en ? 'Join the beta' : 'Rejoindre la bêta',
    `${top(u.lang, en ? `${first}, join the store website beta` : `${first}, rejoignez la bêta du site de boutique`, en ? 'One click and access opens right away. You will get a step-by-step guide by email.' : 'Un clic et l’accès s’ouvre tout de suite. Vous recevrez un guide pas à pas par email.')}
<div class="body">
<img class="art" src="${appUrl()}/illustrations/site-beta/hero.svg" alt="">
<div class="box"><b>${en ? 'Sign-ups close on' : 'Les inscriptions ferment le'}</b><span>${escapeHtml(closingLabel(w.closesAt!, u.lang))}</span></div>
<form method="post" action="${appUrl()}/api/v1/site-beta/join?u=${userId}&t=${encodeURIComponent(token)}"><button class="btn" type="submit">${en ? 'Confirm my sign-up' : 'Confirmer mon inscription'}</button></form>
<p class="muted">${en ? 'Nothing changes for your customers until you publish your site. Access is free for the whole beta.' : 'Rien ne change pour vos clients tant que vous ne publiez pas votre site. L’accès est offert pendant toute la bêta.'}</p>
</div>`,
  )
}

/** POST: joins, then sends the seller to the beta page of the dashboard. */
export async function betaJoinSubmit(userId: number, token: string): Promise<{ redirect?: string; html?: string; status?: number }> {
  if (!checkJoinToken(userId, token)) return { html: invalid(), status: 400 }
  const u = await seller(userId)
  if (!u) return { html: invalid(), status: 400 }
  try {
    await joinSiteBeta(userId, 'email')
  } catch {
    return { html: closed(u.lang), status: 410 }
  }
  return { redirect: `${appUrl()}/beta?joined=1` }
}
