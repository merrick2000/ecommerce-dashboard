/**
 * Domaines personnalisés des boutiques, via Cloudflare for SaaS.
 *
 * Le vendeur saisit www.maboutique.com : Zuri déclare ce nom d'hôte à Cloudflare (certificat HTTPS émis
 * automatiquement) et crée une route vers le worker des boutiques, propre à ce seul domaine (jamais de
 * route générale qui capterait les autres adresses de la zone). Le vendeur ajoute chez son registraire un
 * CNAME vers CUSTOM_DOMAIN_TARGET ; dès que Cloudflare voit le domaine actif avec son certificat, la boutique
 * s'ouvre à cette adresse (customDomainVerifiedAt). L'état est relu par le bouton « Vérifier » et toutes
 * les 5 minutes par le worker.
 */
import { and, eq, isNotNull, isNull, lt, or, sql as dsql } from 'drizzle-orm'
import { db } from '../db/client'
import { stores, type Store } from '../db/schema'
import { env } from '../lib/env'
import { HttpError } from '../lib/errors'

type CfResult<T> = { success: boolean; errors?: { code: number; message: string }[]; result: T }
type Hostname = {
  id: string
  hostname: string
  status: string
  ssl?: { status?: string; validation_errors?: { message: string }[] }
  verification_errors?: string[]
  ownership_verification?: { type: string; name: string; value: string }
}
export type DomainState = NonNullable<Store['customDomainState']>

export const customDomainsEnabled = () => Boolean(env.CLOUDFLARE_API_TOKEN)

let zoneId: string | null = null
async function zone(): Promise<string> {
  if (env.CLOUDFLARE_ZONE_ID) return env.CLOUDFLARE_ZONE_ID
  if (zoneId) return zoneId
  const r = await cf<{ id: string }[]>(`/zones?name=${encodeURIComponent(env.BASE_DOMAIN ?? 'zurisell.store')}`)
  if (!r[0]) throw new HttpError(503, 'Zone Cloudflare introuvable', 'cf_zone')
  zoneId = r[0].id
  return zoneId
}

async function cf<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    method: init.method ?? 'GET',
    headers: { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(15_000),
  })
  const json = (await res.json().catch(() => null)) as CfResult<T> | null
  if (!json?.success) {
    const e = json?.errors?.[0]
    throw new CfError(e?.message ?? `Cloudflare HTTP ${res.status}`, e?.code ?? res.status)
  }
  return json.result
}
export class CfError extends Error {
  constructor(
    message: string,
    public code: number,
  ) {
    super(message)
  }
}

/**
 * Adresse saisie par le vendeur, nettoyée : « https://WWW.MaBoutique.com/ » devient « www.maboutique.com ».
 * Refuse les adresses de Zuri, les adresses IP et les noms invalides.
 */
export function normalizeDomain(input: string): string {
  const d = input
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/[/?#].*$/, '')
    .replace(/:\d+$/, '')
    .replace(/\.$/, '')
  const base = (env.BASE_DOMAIN ?? 'zurisell.store').toLowerCase()
  if (!/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d)) throw new HttpError(422, 'Adresse invalide : écrivez par exemple www.maboutique.com', 'domain_invalid')
  if (d === base || d.endsWith(`.${base}`)) throw new HttpError(422, `Votre adresse ${base} existe déjà : saisissez ici un domaine que vous avez acheté.`, 'domain_platform')
  return d
}

/** Domaine « nu » (maboutique.com) : la plupart des registraires n'acceptent pas de CNAME à la racine. */
const registrableLength = (domain: string) => (/^(co|com|org|net|gov|ac|edu)\.[a-z]{2}$/.test(domain.split('.').slice(-2).join('.')) ? 3 : 2)
export function isApex(domain: string) {
  return domain.split('.').length === registrableLength(domain)
}

const stateOf = (h: Hostname): DomainState => ({
  status: h.status,
  ssl: h.ssl?.status ?? 'unknown',
  errors: [...(h.verification_errors ?? []), ...(h.ssl?.validation_errors ?? []).map((e) => e.message)].filter(Boolean).slice(0, 5),
  txt: h.ownership_verification?.type === 'txt' ? { name: h.ownership_verification.name, value: h.ownership_verification.value } : null,
  dns: null,
  checkedAt: new Date().toISOString(),
})
const withDns = async (s: DomainState, domain: string): Promise<DomainState> => ({ ...s, dns: await currentDnsTarget(domain).catch(() => null) })
const isLive = (s: DomainState) => s.status === 'active' && s.ssl === 'active'

/** Retire le domaine de Cloudflare (nom d'hôte et route). Sans erreur si déjà absent. */
async function release(cfId: string | null, routeId: string | null) {
  if (!customDomainsEnabled()) return
  const z = await zone()
  if (routeId) await cf(`/zones/${z}/workers/routes/${routeId}`, { method: 'DELETE' }).catch(() => undefined)
  if (cfId) await cf(`/zones/${z}/custom_hostnames/${cfId}`, { method: 'DELETE' }).catch(() => undefined)
}

/** Route vers le worker des boutiques pour ce seul domaine ; réutilise celle qui existe déjà. */
async function ensureRoute(domain: string): Promise<string> {
  const z = await zone()
  const pattern = `${domain}/*`
  const routes = await cf<{ id: string; pattern: string; script?: string }[]>(`/zones/${z}/workers/routes`)
  const found = routes.find((r) => r.pattern === pattern)
  if (found) {
    if (found.script !== env.STOREFRONT_WORKER) await cf(`/zones/${z}/workers/routes/${found.id}`, { method: 'PUT', body: { pattern, script: env.STOREFRONT_WORKER } })
    return found.id
  }
  return (await cf<{ id: string }>(`/zones/${z}/workers/routes`, { method: 'POST', body: { pattern, script: env.STOREFRONT_WORKER } })).id
}

/**
 * Nouveau domaine (ou changement) : l'ancien est retiré, le nouveau déclaré à Cloudflare avec sa route.
 * null : domaine retiré.
 */
export async function setCustomDomain(store: Store, domain: string | null): Promise<Store> {
  await release(store.customDomainCfId, store.customDomainRouteId)
  const cleared = { customDomain: domain, customDomainVerifiedAt: null, customDomainCfId: null, customDomainRouteId: null, customDomainState: null }
  if (!domain || !customDomainsEnabled()) {
    const [row] = await db.update(stores).set(cleared).where(eq(stores.id, store.id)).returning()
    return row!
  }
  const z = await zone()
  let host: Hostname
  try {
    host = await cf<Hostname>(`/zones/${z}/custom_hostnames`, { method: 'POST', body: { hostname: domain, ssl: { method: 'http', type: 'dv', settings: { min_tls_version: '1.2' } } } })
  } catch (e) {
    // Déjà déclaré (ancienne tentative) : on le reprend s'il n'appartient à aucune autre boutique.
    if (e instanceof CfError && /already exists|duplicate/i.test(e.message)) {
      const list = await cf<Hostname[]>(`/zones/${z}/custom_hostnames?hostname=${encodeURIComponent(domain)}`)
      if (!list[0]) throw e
      host = list[0]
    } else if (e instanceof CfError) {
      throw new HttpError(422, `Ce domaine n’a pas pu être ajouté : ${e.message}`, 'domain_cf')
    } else throw e
  }
  const routeId = await ensureRoute(domain)
  const state = await withDns(stateOf(host), domain)
  const [row] = await db
    .update(stores)
    .set({ ...cleared, customDomainCfId: host.id, customDomainRouteId: routeId, customDomainState: state, customDomainVerifiedAt: isLive(state) ? new Date() : null })
    .where(eq(stores.id, store.id))
    .returning()
  return row!
}

/** Relit l'état chez Cloudflare : la boutique s'ouvre au domaine dès qu'il est actif avec son certificat. */
export async function refreshCustomDomain(store: Store): Promise<Store> {
  if (!store.customDomain || !customDomainsEnabled()) return store
  if (!store.customDomainCfId) return setCustomDomain(store, store.customDomain)
  const z = await zone()
  let host: Hostname
  try {
    host = await cf<Hostname>(`/zones/${z}/custom_hostnames/${store.customDomainCfId}`)
  } catch (e) {
    // Supprimé chez Cloudflare : on le redéclare.
    if (e instanceof CfError && (e.code === 1436 || /not found/i.test(e.message))) return setCustomDomain(store, store.customDomain)
    throw e
  }
  const state = await withDns(stateOf(host), store.customDomain)
  // Toujours revérifiée : la route peut avoir disparu (un déploiement du worker des boutiques remplace ses routes).
  const routeId = await ensureRoute(store.customDomain)
  const live = isLive(state)
  const [row] = await db
    .update(stores)
    .set({ customDomainState: state, customDomainRouteId: routeId, customDomainVerifiedAt: live ? (store.customDomainVerifiedAt ?? new Date()) : null })
    .where(eq(stores.id, store.id))
    .returning()
  return row!
}

/**
 * Tâche du worker (toutes les 5 minutes) : domaines en attente, et contrôle quotidien des domaines actifs
 * (certificat renouvelé, CNAME toujours en place).
 */
export async function refreshPendingDomains(): Promise<number> {
  if (!customDomainsEnabled()) return 0
  const dayAgo = new Date(Date.now() - 86400_000).toISOString()
  const list = await db
    .select()
    .from(stores)
    .where(
      and(
        isNotNull(stores.customDomain),
        isNull(stores.closedAt),
        or(isNull(stores.customDomainVerifiedAt), isNull(stores.customDomainState), lt(dsql`(${stores.customDomainState}->>'checkedAt')`, dayAgo)),
      ),
    )
    .limit(50)
  let n = 0
  for (const s of list) {
    try {
      const before = s.customDomainVerifiedAt
      const after = await refreshCustomDomain(s)
      if (!before && after.customDomainVerifiedAt) n++
    } catch (e) {
      console.warn('[domaines]', s.customDomain, (e as Error).message)
    }
  }
  return n
}

/**
 * Routes des domaines personnalisés, contrôlées toutes les 5 minutes : un déploiement du worker des boutiques
 * (wrangler deploy) remplace toutes ses routes par celles de sa configuration et efface celles des domaines
 * des vendeurs. Sans route, Cloudflare envoie la visite vers l'origine de repli : erreur 522 ou 523.
 * Une seule lecture de la liste des routes, puis création de celles qui manquent.
 */
export async function syncDomainRoutes(): Promise<number> {
  if (!customDomainsEnabled()) return 0
  const list = await db
    .select({ id: stores.id, domain: stores.customDomain })
    .from(stores)
    .where(and(isNotNull(stores.customDomain), isNotNull(stores.customDomainCfId), isNull(stores.closedAt)))
  if (!list.length) return 0
  const z = await zone()
  const routes = await cf<{ id: string; pattern: string; script?: string }[]>(`/zones/${z}/workers/routes`)
  const byPattern = new Map(routes.map((r) => [r.pattern, r]))
  let fixed = 0
  for (const s of list) {
    const pattern = `${s.domain}/*`
    const found = byPattern.get(pattern)
    if (found?.script === env.STOREFRONT_WORKER) continue
    try {
      const routeId = found
        ? (await cf(`/zones/${z}/workers/routes/${found.id}`, { method: 'PUT', body: { pattern, script: env.STOREFRONT_WORKER } }), found.id)
        : (await cf<{ id: string }>(`/zones/${z}/workers/routes`, { method: 'POST', body: { pattern, script: env.STOREFRONT_WORKER } })).id
      await db.update(stores).set({ customDomainRouteId: routeId }).where(eq(stores.id, s.id))
      fixed++
    } catch (e) {
      console.warn('[domaines] route', s.domain, (e as Error).message)
    }
  }
  return fixed
}

/** Ce que le vendeur doit faire chez son registraire. */
export function domainInstructions(domain: string) {
  const apex = isApex(domain)
  // Domaine nu : l'enregistrement se met à la racine (« @ »), possible seulement chez les registraires qui
  // acceptent un CNAME, ALIAS ou ANAME à cet endroit ; d'où la proposition de passer à www.
  const sub = apex ? '@' : domain.split('.').slice(0, -registrableLength(domain)).join('.')
  return { target: env.CUSTOM_DOMAIN_TARGET, apex, recordName: sub, recordType: 'CNAME' as const, wwwAlternative: apex ? `www.${domain}` : null }
}

/** Où pointe le domaine en ce moment (CNAME, sinon adresse IP) : pour prévenir le vendeur (ex. encore chez Shopify). */
export async function currentDnsTarget(domain: string): Promise<string | null> {
  const { resolveCname, resolve4 } = await import('node:dns/promises')
  const cname = await resolveCname(domain).catch(() => [] as string[])
  if (cname[0]) return cname[0].replace(/\.$/, '').toLowerCase()
  const a = await resolve4(domain).catch(() => [] as string[])
  return a[0] ?? null
}
