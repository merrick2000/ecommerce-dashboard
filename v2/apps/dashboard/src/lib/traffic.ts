/** Repères partagés par les pages Trafic et En direct : canaux d'acquisition et noms de pays. */
import { getLang, t } from './i18n'

export type Channel = 'facebook' | 'instagram' | 'tiktok' | 'whatsapp' | 'google' | 'youtube' | 'snapchat' | 'telegram' | 'x' | 'search' | 'email' | 'sms' | 'campaign' | 'referral' | 'direct'

/** Canal dont le libellé se lit dans la langue courante (getter). */
const ch = (fr: string, en: string, color: string) => ({
  get label() {
    return t(fr, en)
  },
  color,
})

export const CHANNEL: Record<Channel, { label: string; color: string }> = {
  facebook: { label: 'Facebook', color: '#1877F2' },
  instagram: { label: 'Instagram', color: '#E1306C' },
  tiktok: { label: 'TikTok', color: 'var(--fg)' },
  whatsapp: { label: 'WhatsApp', color: '#25D366' },
  google: { label: 'Google', color: '#EA4335' },
  youtube: { label: 'YouTube', color: '#FF0000' },
  snapchat: { label: 'Snapchat', color: '#EAB308' },
  telegram: { label: 'Telegram', color: '#229ED9' },
  x: { label: 'X (Twitter)', color: 'var(--muted)' },
  search: ch('Autres moteurs', 'Other search engines', '#8B5CF6'),
  email: { label: 'Email', color: '#0EA5E9' },
  sms: { label: 'SMS', color: '#14B8A6' },
  campaign: ch('Autres campagnes', 'Other campaigns', '#F59E0B'),
  referral: ch('Sites référents', 'Referring sites', '#64748B'),
  direct: ch('Accès direct', 'Direct', '#94A3B8'),
}

const displayNames: Partial<Record<string, Intl.DisplayNames | null>> = {}
export const regionName = (code: string): string => {
  if (code === 'XX') return t('Inconnu', 'Unknown')
  const lang = getLang()
  if (displayNames[lang] === undefined)
    try {
      displayNames[lang] = new Intl.DisplayNames([lang], { type: 'region' })
    } catch {
      displayNames[lang] = null
    }
  return displayNames[lang]?.of(code) ?? code
}

/** Il y a combien de temps, en bref : « 12 s », « 4 min », « 2 h ». */
export function ago(at: string) {
  const s = Math.max(0, Math.round((Date.now() - Date.parse(at)) / 1000))
  if (s < 60) return `${s} s`
  const m = Math.round(s / 60)
  return m < 60 ? `${m} min` : `${Math.round(m / 60)} h`
}
