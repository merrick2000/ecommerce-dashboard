/**
 * Messages préremplis envoyés aux CLIENTS (WhatsApp de confirmation, de relance, lien de paiement) :
 * dans la langue du pays du client (indicatif de son numéro, sinon pays de sa visite), pas dans celle
 * de l'interface du vendeur. Pays inconnu : langue de l'interface.
 */
import { buyerLang } from '@zuri/shared/lang'
import { getLang } from './i18n'

export type CustomerLang = 'fr' | 'en'

export const customerLang = (phone: string | null | undefined, country?: string | null): CustomerLang => buyerLang({ phone, country, storeLocale: getLang() })

/** Texte selon la langue du client : ct(lang, 'Bonjour', 'Hello'). */
export const ct = (lang: CustomerLang, fr: string, en: string) => (lang === 'en' ? en : fr)
