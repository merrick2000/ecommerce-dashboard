import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { eq } from 'drizzle-orm'
import { db } from '../src/db/client'
import { stores, users } from '../src/db/schema'
import { env } from '../src/lib/env'
import { isApex, normalizeDomain, refreshPendingDomains, syncDomainRoutes } from '../src/services/custom-domains'
import { Client } from './helpers'

/** Domaines personnalisés : Cloudflare for SaaS simulé (nom d'hôte, route, certificat). */
const calls: { method: string; path: string; body?: unknown }[] = []
let hostStatus = 'pending'
let sslStatus = 'pending_validation'
const realFetch = globalThis.fetch
const prevToken = env.CLOUDFLARE_API_TOKEN
const prevZone = env.CLOUDFLARE_ZONE_ID

beforeAll(() => {
  ;(env as { CLOUDFLARE_API_TOKEN?: string }).CLOUDFLARE_API_TOKEN = 'cf-test'
  ;(env as { CLOUDFLARE_ZONE_ID?: string }).CLOUDFLARE_ZONE_ID = 'zone1'
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    if (!url.startsWith('https://api.cloudflare.com/')) return realFetch(input, init)
    const path = url.replace('https://api.cloudflare.com/client/v4', '')
    const method = init?.method ?? 'GET'
    calls.push({ method, path, body: init?.body ? JSON.parse(String(init.body)) : undefined })
    const host = (id: string, hostname: string) => ({ id, hostname, status: hostStatus, ssl: { status: sslStatus }, ownership_verification: { type: 'txt', name: `_cf-custom-hostname.${hostname}`, value: 'abc' } })
    if (method === 'POST' && path.endsWith('/custom_hostnames')) return Response.json({ success: true, result: host(`h-${calls.length}`, (calls.at(-1)!.body as { hostname: string }).hostname) })
    if (method === 'GET' && /\/custom_hostnames\/h-/.test(path)) return Response.json({ success: true, result: host(path.split('/').pop()!, 'www.maboutique-test.com') })
    if (method === 'GET' && path.endsWith('/workers/routes')) return Response.json({ success: true, result: [] })
    if (method === 'POST' && path.endsWith('/workers/routes')) return Response.json({ success: true, result: { id: `r-${calls.length}` } })
    if (method === 'DELETE') return Response.json({ success: true, result: {} })
    return Response.json({ success: false, errors: [{ code: 1, message: `inattendu ${method} ${path}` }] })
  }) as typeof fetch
})
afterAll(() => {
  globalThis.fetch = realFetch
  ;(env as { CLOUDFLARE_API_TOKEN?: string }).CLOUDFLARE_API_TOKEN = prevToken
  ;(env as { CLOUDFLARE_ZONE_ID?: string }).CLOUDFLARE_ZONE_ID = prevZone
})

describe('domaines personnalisés', () => {
  test('adresse nettoyée et contrôlée', () => {
    expect(normalizeDomain(' https://WWW.MaBoutique.com/produits?x=1 ')).toBe('www.maboutique.com')
    expect(() => normalizeDomain('boutique.zurisell.store')).toThrow()
    expect(() => normalizeDomain('pas un domaine')).toThrow()
    expect(isApex('maboutique.com')).toBe(true)
    expect(isApex('www.maboutique.com')).toBe(false)
    expect(isApex('maboutique.co.uk')).toBe(true)
  })

  test('ajout : déclaré à Cloudflare avec sa propre route, actif dès que le certificat l’est, retrait propre', async () => {
    const owner = new Client()
    await db.insert(users).values({ email: 'domain@test.dev', name: 'Dom', passwordHash: await Bun.password.hash('motdepasse-solide', { algorithm: 'argon2id' }) }).onConflictDoNothing()
    await owner.post('/api/auth/login', { email: 'domain@test.dev', password: 'motdepasse-solide' })
    const id = (await owner.post('/api/stores', { name: 'Dom Shop', slug: 'dom-shop', currency: 'XOF' })).body.id

    const r = await owner.patch(`/api/stores/${id}`, { customDomain: 'https://www.MaBoutique-Test.com/' })
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({ customDomain: 'www.maboutique-test.com', customDomainVerifiedAt: null, customDomainsEnabled: true, customDomainSetup: { recordType: 'CNAME', recordName: 'www', target: 'domaines.zurisell.store', apex: false } })
    expect(r.body.customDomainState).toMatchObject({ status: 'pending', ssl: 'pending_validation' })
    expect(r.body.customDomainCfId).toBeUndefined()
    const route = calls.find((c) => c.method === 'POST' && c.path.endsWith('/workers/routes'))
    expect(route?.body).toEqual({ pattern: 'www.maboutique-test.com/*', script: 'zuri-storefront' })

    // Pas encore actif : la boutique ne s'ouvre pas à ce domaine.
    expect((await owner.post(`/api/stores/${id}/domain/check`, {})).body.customDomainVerifiedAt).toBeNull()
    // CNAME en place, certificat émis : la tâche du worker l'active.
    hostStatus = 'active'
    sslStatus = 'active'
    expect(await refreshPendingDomains()).toBe(1)
    const [s] = await db.select().from(stores).where(eq(stores.id, id))
    expect(s!.customDomainVerifiedAt).not.toBeNull()

    // Route effacée par un déploiement du worker des boutiques (erreur 522) : recréée par la tâche.
    calls.length = 0
    expect(await syncDomainRoutes()).toBe(1)
    expect(calls.find((c) => c.method === 'POST' && c.path.endsWith('/workers/routes'))?.body).toEqual({ pattern: 'www.maboutique-test.com/*', script: 'zuri-storefront' })

    // Retrait : nom d'hôte et route supprimés chez Cloudflare.
    calls.length = 0
    const del = await owner.patch(`/api/stores/${id}`, { customDomain: null })
    expect(del.body).toMatchObject({ customDomain: null, customDomainVerifiedAt: null, customDomainState: null })
    expect(calls.filter((c) => c.method === 'DELETE').map((c) => c.path.split('/').slice(-2, -1)[0])).toEqual(['routes', 'custom_hostnames'])

    expect((await owner.patch(`/api/stores/${id}`, { customDomain: 'shop.zurisell.store' })).status).toBe(422)
  })
})
