/**
 * Connexion / inscription avec Google (OAuth 2.0, code d'autorisation + PKCE).
 *
 *   /api/auth/google/start?next=/stores/1  → redirection vers Google
 *   /api/auth/google/callback              → retour de Google, session créée
 *
 * URI de redirection à déclarer chez Google : {APP_URL}/api/auth/google/callback
 */
import { createHash, createHmac } from 'node:crypto'
import type { Context } from 'hono'
import { readSignupSource } from '../services/platform'
import { linkReferral } from '../services/referrals'
import { eq, sql as dsql } from 'drizzle-orm'
import { Hono } from 'hono'
import { requestLang } from '../lib/lang'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { db } from '../db/client'
import { users } from '../db/schema'
import { createSession, hashPassword } from '../lib/auth'
import { enqueue } from '../jobs/queue'
import { recordLogin } from '../services/account'
import { acceptInvitation, validInvitationFor } from '../services/team'
import { HttpError } from '../lib/errors'
import { devGate } from '../lib/dev-env'
import { awaitApproval, pendingApproval } from '../services/dev-approval'
import type { AppEnv } from '../lib/context'
import { randomToken, safeEqual } from '../lib/crypto'
import { env, isProd } from '../lib/env'
import { rateLimit } from '../lib/rate-limit'
import { SHEETS_SCOPE } from '../services/sheets/google'

const FLOW_COOKIE = 'zuri_oauth'
const redirectUri = () => `${env.APP_URL.replace(/\/$/, '')}/api/auth/google/callback`
export const googleEnabled = () => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)

/** N'accepte qu'un chemin interne (pas d'open redirect vers un autre site). */
const safeNext = (next: string | undefined) => (next && /^\/(?!\/)[\w\-/?=&%.]*$/.test(next) ? next : '/')

/** Retour vers le dashboard ; une erreur s'affiche sur la page donnée (ou la connexion par défaut). */
const back = (path: string, error?: string) => {
  const target = error ? `${path || '/login'}${(path || '/login').includes('?') ? '&' : '?'}error=${encodeURIComponent(error)}` : path
  return `${env.APP_URL.replace(/\/$/, '')}${target}`
}

interface GoogleClaims {
  iss: string
  aud: string
  sub: string
  email?: string
  email_verified?: boolean
  name?: string
  picture?: string
  exp: number
}

function decodeIdToken(idToken: string): GoogleClaims | null {
  const part = idToken.split('.')[1]
  if (!part) return null
  try {
    return JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as GoogleClaims
  } catch {
    return null
  }
}

const flowSig = (state: string, storeId: string, userId: number) => createHmac('sha256', Buffer.from(env.APP_KEY, 'base64')).update(`sheets:${state}:${storeId}:${userId}`).digest('base64url')

/**
 * Google Sheets connection of a store: same Google return address as the login (nothing else to declare at
 * Google), a signed flow so the store and the user cannot be swapped, offline access for the background sync.
 */
export function sheetsConnectUrl(c: Context, storeId: string, userId: number): string {
  const state = randomToken(24)
  const verifier = randomToken(48)
  const challenge = createHash('sha256').update(verifier).digest('base64url')
  setCookie(c, FLOW_COOKIE, JSON.stringify({ state, verifier, next: '/', kind: 'sheets', storeId, userId, sig: flowSig(state, storeId, userId) }), {
    httpOnly: true,
    secure: isProd,
    sameSite: 'Lax',
    path: '/api/auth/google',
    maxAge: 600,
  })
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(),
    response_type: 'code',
    scope: `openid email ${SHEETS_SCOPE}`,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    access_type: 'offline',
    prompt: 'consent',
  }).toString()
  return url.toString()
}

export const googleRoutes = new Hono<AppEnv>()
  .get('/start', rateLimit({ key: 'google-start', limit: 30, windowSec: 600 }), (c) => {
    if (!googleEnabled()) return c.redirect(back('', 'google_disabled'))
    const state = randomToken(24)
    const verifier = randomToken(48)
    const challenge = createHash('sha256').update(verifier).digest('base64url')
    const invite = /^[A-Za-z0-9_-]{20,200}$/.test(c.req.query('invite') ?? '') ? c.req.query('invite') : undefined
    setCookie(c, FLOW_COOKIE, JSON.stringify({ state, verifier, next: safeNext(c.req.query('next')), invite }), {
      httpOnly: true,
      secure: isProd,
      sameSite: 'Lax', // nécessaire : le retour de Google est une navigation depuis un autre site
      path: '/api/auth/google',
      maxAge: 600,
    })
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
    url.search = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID!,
      redirect_uri: redirectUri(),
      response_type: 'code',
      scope: 'openid email profile',
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      prompt: 'select_account',
    }).toString()
    return c.redirect(url.toString())
  })
  .get('/callback', rateLimit({ key: 'google-cb', limit: 30, windowSec: 600 }), async (c) => {
    const raw = getCookie(c, FLOW_COOKIE)
    deleteCookie(c, FLOW_COOKIE, { path: '/api/auth/google', secure: isProd })
    if (c.req.query('error')) {
      const sheetsStore = (() => {
        try {
          const f = JSON.parse(raw ?? '') as { kind?: string; storeId?: string }
          return f.kind === 'sheets' && typeof f.storeId === 'string' && /^[\w-]{1,40}$/.test(f.storeId) ? f.storeId : null
        } catch {
          return null
        }
      })()
      if (sheetsStore) return c.redirect(back(`/stores/${sheetsStore}/api?tab=integrations&sheets=cancelled`))
      return c.redirect(back('', 'google_cancelled'))
    }
    let flow: { state: string; verifier: string; next: string; invite?: string; kind?: 'sheets'; storeId?: string; userId?: number; sig?: string }
    try {
      flow = JSON.parse(raw ?? '')
    } catch {
      return c.redirect(back('', 'google_expired'))
    }
    const state = c.req.query('state') ?? ''
    const code = c.req.query('code')
    if (!code || !safeEqual(state, flow.state)) return c.redirect(back('', 'google_state'))

    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID!,
        client_secret: env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri(),
        grant_type: 'authorization_code',
        code_verifier: flow.verifier,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (flow.kind === 'sheets') {
      const storeId = flow.storeId ?? ''
      const page = `/stores/${storeId}/api?tab=integrations`
      if (!flow.userId || !flow.sig || !safeEqual(flow.sig, flowSig(flow.state, storeId, flow.userId))) return c.redirect(back('', 'google_state'))
      if (!res.ok) return c.redirect(back(page, 'sheets_token'))
      const t = (await res.json()) as { refresh_token?: string; scope?: string }
      if (!t.refresh_token) return c.redirect(back(page, 'sheets_token'))
      if (!(t.scope ?? '').split(' ').includes(SHEETS_SCOPE)) return c.redirect(back(page, 'sheets_scope'))
      const { finishSheetsConnect } = await import('../services/sheets/connect')
      const ok = await finishSheetsConnect(storeId, flow.userId, t.refresh_token)
      return c.redirect(back(ok ? `${page}&sheets=connected` : page, ok ? undefined : 'sheets_forbidden'))
    }
    if (!res.ok) return c.redirect(back('', 'google_token'))
    const tokens = (await res.json()) as { id_token?: string }
    // Le jeton vient directement de Google (TLS + secret client) : on valide ses champs essentiels.
    const claims = tokens.id_token ? decodeIdToken(tokens.id_token) : null
    if (
      !claims ||
      claims.aud !== env.GOOGLE_CLIENT_ID ||
      !['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss) ||
      claims.exp * 1000 < Date.now() ||
      !claims.email ||
      claims.email_verified !== true
    ) {
      return c.redirect(back('', 'google_unverified'))
    }
    const email = claims.email.toLowerCase()

    // 1) compte déjà relié à Google ; 2) compte existant avec le même email (vérifié par Google) → on relie.
    let [user] = await db.select().from(users).where(eq(users.googleSub, claims.sub)).limit(1)
    if (!user) {
      ;[user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
      if (user) {
        ;[user] = await db.update(users).set({ googleSub: claims.sub, avatarUrl: user.avatarUrl ?? claims.picture ?? null }).where(eq(users.id, user.id)).returning()
      }
    }
    // 3) nouveau compte : mêmes règles que l'inscription classique.
    let isNewAccount = false
    if (!user) {
      isNewAccount = true
      const [{ count } = { count: 0 }] = await db.select({ count: dsql<number>`count(*)::int` }).from(users)
      // Inscriptions fermées : seule une invitation valable pour cet email permet de créer le compte.
      const invited = flow.invite ? await validInvitationFor(flow.invite, email) : null
      if (count > 0 && env.REGISTRATION_OPEN === 'false' && !invited) return c.redirect(back('', 'registration_closed'))
      ;[user] = await db
        .insert(users)
        .values({
          email,
          name: claims.name ?? email.split('@')[0]!,
          googleSub: claims.sub,
          avatarUrl: claims.picture ?? null,
          // Mot de passe inutilisable : le compte se connecte avec Google (il pourra en définir un plus tard).
          passwordHash: await hashPassword(randomToken(32)),
          isPlatformAdmin: count === 0,
          signupSource: readSignupSource(c, invited ? 'invite' : 'google'),
          uiLocale: requestLang(c),
          disabledAt: pendingApproval(count),
        })
        .returning()
      if (user?.disabledAt) {
        if (flow.invite) await acceptInvitation(user, flow.invite).catch(() => undefined)
        await awaitApproval(user).catch(() => undefined)
      }
    }
    if (!user) return c.redirect(back('', 'google_failed'))
    // Compte suspendu (ou, en dev, en attente de validation) : pas de session.
    if (user.disabledAt) return c.redirect(back('', devGate.manualApproval ? 'account_pending' : 'account_disabled'))
    if (isNewAccount) await linkReferral(user)
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id))
    await createSession(c, user.id)
    await recordLogin(c, user, 'google', { isNewAccount })
    if (flow.invite) {
      try {
        await acceptInvitation(user, flow.invite)
      } catch (err) {
        const code = err instanceof HttpError && err.code === 'invite_email_mismatch' ? 'invite_email_mismatch' : 'invite_invalid'
        return c.redirect(back(`/invite?token=${encodeURIComponent(flow.invite)}`, code))
      }
    } else if (isNewAccount) {
      await enqueue('account.notify', { userId: user.id, kind: 'welcome' })
    }
    return c.redirect(back(flow.next))
  })
