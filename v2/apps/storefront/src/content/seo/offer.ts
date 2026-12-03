/**
 * Offre de lancement : la date de passage au payant est réglée dans le super admin (calendrier de lancement)
 * et lue avec les coordonnées de contact (5 minutes en mémoire). Tout se masque automatiquement après la date.
 */
import { LAUNCH } from '@zuri/shared'
import { contactInfo } from '../../lib/contact'
import type { Lang } from './types'

const dayLabel = (iso: string, lang: Lang) => new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long', timeZone: 'UTC' })

export interface LaunchOffer {
  /** Date de passage au payant (ISO). */
  deadline: string
  active: boolean
  /** « 30 novembre » / « November 30 ». */
  day: string
  short: string
  deadlineLabel: string
  left: string
  units: string[]
  cta: string
  title: string
  text: string
  points: string[]
}

export function offerTexts(lang: Lang, deadline: string, now = Date.now()): LaunchOffer {
  const day = dayLabel(deadline, lang)
  const active = now < Date.parse(deadline)
  return lang === 'fr'
    ? {
        deadline,
        active,
        day,
        short: `Offre de lancement : inscris-toi avant le ${day}, ton premier mois est offert.`,
        deadlineLabel: `${day}, 23 h 59 (GMT)`,
        left: 'Il reste',
        units: ['j', 'h', 'min', 's'],
        cta: 'J’en profite',
        title: `Avant le ${day}, tout est offert.`,
        text: `Après le ${day}, Zuri devient payant. Inscris-toi maintenant : ton premier mois est offert, avec toutes les fonctions et 0 % de commission.`,
        points: ['1 mois offert, sans carte bancaire', 'Toutes les fonctions incluses', 'Le guide 2026 offert : produit gagnant et pub Facebook'],
      }
    : {
        deadline,
        active,
        day,
        short: `Launch offer: sign up before ${day} and your first month is free.`,
        deadlineLabel: `${day}, 11:59 pm (GMT)`,
        left: 'Ends in',
        units: ['d', 'h', 'min', 's'],
        cta: 'Claim it',
        title: `Before ${day}, everything is free.`,
        text: `After ${day}, Zuri becomes a paid service. Sign up now: your first month is free, with every feature and 0% commission.`,
        points: ['1 month free, no credit card', 'Every feature included', 'Free 2026 guide: winning products and Facebook ads'],
      }
}

/** Calendrier de lancement en vigueur (réglage du super admin, sinon valeurs par défaut). */
export async function launchCalendar() {
  return { ...LAUNCH, ...((await contactInfo()).launch ?? {}) }
}

/** Offre de lancement avec la date réglée dans le super admin. */
export async function launchOffer(lang: Lang): Promise<LaunchOffer> {
  return offerTexts(lang, (await launchCalendar()).unlimitedUntil)
}
