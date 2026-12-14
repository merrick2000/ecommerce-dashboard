import type { User } from '../db/schema'
import { devGate, disabledAccountError } from '../lib/dev-env'
import { env } from '../lib/env'
import { notifyPlatformAdmins } from './admin-notify'
import { layout } from './emails'
import { sendEmail } from './notify'

/** Dev uniquement : un nouveau compte (hors tout premier) naît suspendu, en attente de validation. */
export const pendingApproval = (existingAccounts: number) => (devGate.manualApproval && existingAccounts > 0 ? new Date() : null)

/** Compte en attente : pas de session ; les administrateurs sont prévenus pour le valider. */
export async function awaitApproval(user: User): Promise<never> {
  await notifyPlatformAdmins({ title: 'Inscription à valider (dev)', body: `${user.name} <${user.email}> attend sa validation sur le dev. Réactive le compte pour le valider.`, path: `/admin/users/${user.id}`, tag: 'dev-approval' }).catch((err) => console.error('[dev-approval]', err))
  throw disabledAccountError()
}

/** Dev uniquement : prévient le vendeur que son compte vient d'être validé (réactivé par un administrateur). */
export async function sendApprovedEmail(user: Pick<User, 'email' | 'name' | 'uiLocale'>) {
  if (!devGate.manualApproval) return
  const en = user.uiLocale === 'en'
  const login = `${env.APP_URL.replace(/\/$/, '')}/login`
  const html = en
    ? `<p>Hello ${escapeHtml(user.name)},</p><p>Your Zuri account has been approved. You can now sign in.</p><p><a href="${login}">Sign in</a></p>`
    : `<p>Bonjour ${escapeHtml(user.name)},</p><p>Ton compte Zuri est validé. Tu peux maintenant te connecter.</p><p><a href="${login}">Me connecter</a></p>`
  await sendEmail(user.email, en ? 'Your Zuri account is approved' : 'Ton compte Zuri est validé', layout('Zuri', html, undefined, en ? 'en' : 'fr')).catch((err) => console.error('[dev-approval]', err))
}

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!)
