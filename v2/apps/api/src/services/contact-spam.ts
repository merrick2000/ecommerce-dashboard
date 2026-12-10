/**
 * Contact form spam check. Bots fill every public form with the same offers: "register your site in Google",
 * SEO, backlinks, traffic, crypto... Those messages go to the "Junk" box instead of "To handle", and no email
 * is sent for them. Nothing is deleted: the admin can move a message back.
 */
import { env } from '../lib/env'

const OUR_DOMAINS = ['zurisell.store', 'zurisell.dev', env.BASE_DOMAIN].filter(Boolean)

/** Each group counts once, whatever the number of matches inside it. */
const GROUPS: { re: RegExp; score: number }[] = [
  // "Register / submit / index your site in Google", search engine listing scams.
  { re: /\b(index(ing|ed)?|indexation|submit|submission|regist(er|ration)|listing|inscri(re|ption)|référenc\w*)\b[^.\n]{0,60}\b(google|bing|search engines?|moteurs? de recherche)\b|\b(google|search engines?)\b[^.\n]{0,40}\b(index|indexing|listing)\b/i, score: 2 },
  // SEO and traffic offers.
  { re: /\b(seo (services?|agency|expert|package)|backlinks?|guest posts?|domain authority|\bDA\b ?\d|first page of google|page 1 of google|rank(ing)? (higher|#?1)|website traffic|targeted traffic|organic traffic|more traffic|web design services|redesign your website)\b/i, score: 2 },
  // Usual bot offers.
  { re: /\b(crypto(currency)?|bitcoin|forex|binary options|casino|viagra|cialis|loan offer|business funding|merchant cash advance|lead list|email list|b2b leads|unsubscribe|opt[- ]out)\b/i, score: 2 },
  // Paid-for "domain/listing expiry" notices.
  { re: /\b(domain|listing|registration)\b[^.\n]{0,40}\b(expir\w*|renew\w*|suspend\w*|terminat\w*)\b/i, score: 2 },
]

/** Links to other sites (a seller pasting their own Zuri store address does not count). */
function linkCount(text: string): number {
  const hosts = text.match(/(?:https?:\/\/|www\.)[^\s/<>"')]+/gi) ?? []
  return hosts.filter((h) => {
    const host = h.replace(/^https?:\/\//i, '').replace(/^www\./i, '').toLowerCase()
    return !OUR_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))
  }).length
}

/** A sender address that borrows our name without being ours (e.g. domains@search-zurisell.store). */
function impersonates(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase() ?? ''
  if (!domain) return false
  if (OUR_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) return false
  return /zuri-?sell/.test(domain)
}

export function contactSpamScore(input: { name: string; email: string; message: string }): number {
  const text = `${input.name}\n${input.message}`
  let score = 0
  for (const g of GROUPS) if (g.re.test(text)) score += g.score
  if (impersonates(input.email)) score += 3
  const links = linkCount(input.message)
  if (links >= 1) score += 1
  if (links >= 3) score += 1
  return score
}

export const isContactSpam = (input: { name: string; email: string; message: string }) => contactSpamScore(input) >= 3
