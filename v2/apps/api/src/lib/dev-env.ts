import { env } from './env'
import { HttpError } from './errors'

/**
 * Environnement de test (zurisell.dev) : reconnu à l'adresse de l'application, sans réglage en plus.
 * Tout ce qui en dépend est donc inactif en prod (zurisell.store), même avec le même code.
 */
export const IS_DEV_ENV = (() => {
  try {
    return /(^|\.)zurisell\.dev$/.test(new URL(env.APP_URL).hostname)
  } catch {
    return false
  }
})()

/**
 * Dev uniquement : chaque nouveau compte (sauf le tout premier, le super admin) attend qu'un administrateur le valide.
 * Le compte est créé suspendu ; le valider = le réactiver depuis l'admin. Modifiable par les tests.
 */
export const devGate = { manualApproval: IS_DEV_ENV }

export const PENDING_MESSAGE = 'Ton compte attend la validation d’un administrateur (environnement de test). Tu recevras l’accès dès qu’il sera validé.'

/** Compte suspendu : en dev, c'est en général un compte qui attend sa validation. */
export const disabledAccountError = () =>
  devGate.manualApproval ? new HttpError(403, PENDING_MESSAGE, 'account_pending') : new HttpError(403, 'Ce compte est suspendu. Contacte le support Zuri.', 'account_disabled')
