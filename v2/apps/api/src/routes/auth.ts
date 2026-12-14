import { emailChangeSchema, forgotPasswordSchema, inviteRegisterSchema, loginSchema, passwordChangeSchema, profileUpdateSchema, registerSchema, resetPasswordSchema, type Me } from '@zuri/shared'
import sharp from 'sharp'
import { putObject, publicUrl } from '../services/storage'
import { and, eq, gt, isNull, ne, sql as dsql } from 'drizzle-orm'
import { Hono } from 'hono'
import { requestLang } from '../lib/lang'
import { z } from 'zod'
import { db } from '../db/client'
import { orders, passwordResets, sessions, storeMembers, stores, users, type User } from '../db/schema'
import { orderScope } from '../lib/scope'
import { createSession, destroySession, hashPassword, loadAccess, requireAuth, verifyPassword } from '../lib/auth'
import type { AppEnv } from '../lib/context'
import { disabledAccountError } from '../lib/dev-env'
import { awaitApproval, pendingApproval } from '../services/dev-approval'
import { HttpError } from '../lib/errors'
import { rateLimit } from '../lib/rate-limit'
import { v } from '../lib/validate'
import { env } from '../lib/env'
import { googleEnabled, googleRoutes } from './google'
import { sha256 } from '../lib/crypto'
import { enqueue } from '../jobs/queue'
import { confirmEmailChange, loginContext, recordLogin, requestEmailChange, sendPasswordReset, startEmailChange, verifyEmailChange } from '../services/account'
import { acceptInvitation, previewInvitation } from '../services/team'
import { planForUser, readSignupSource, resolveFeatures } from '../services/platform'
import { linkReferral } from '../services/referrals'

/** Inscription ouverte à tous ? (lu à chaque appel). « false » : seul le premier compte, outil perso. */
const registrationOpen = () => env.REGISTRATION_OPEN !== 'false'

// Hash factice : on vérifie quand même un mot de passe si l'email est inconnu (pas de fuite par le temps de réponse).
const DUMMY_HASH = await Bun.password.hash('dummy-password-for-timing', { algorithm: 'argon2id' })

export async function loadMe(user: User): Promise<Me> {
  const rows = await db
    .select({ id: stores.id, name: stores.name, slug: stores.slug, currency: stores.currency, status: stores.status, kind: stores.kind, ticketing: stores.ticketing, member: storeMembers })
    .from(storeMembers)
    .innerJoin(stores, eq(stores.id, storeMembers.storeId))
    .where(and(eq(storeMembers.userId, user.id), isNull(stores.closedAt)))
    .orderBy(stores.name)
  const list = await Promise.all(
    rows.map(async ({ member, ...r }) => {
      const access = (await loadAccess(r.id, user.id, member))!
      return { ...r, currency: r.currency as Me['stores'][number]['currency'], role: access.role, permissions: [...access.permissions], productIds: access.productIds }
    }),
  )
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isPlatformAdmin: user.isPlatformAdmin,
    avatarUrl: user.avatarUrl ?? null,
    phone: user.phone ?? null,
    country: user.country ?? null,
    googleLinked: Boolean(user.googleSub),
    createdAt: new Date(user.createdAt).toISOString(),
    uiLocale: user.uiLocale ?? null,
    features: await resolveFeatures(user),
    plan: await planForUser(user),
    stores: list,
  }
}

export const authRoutes = new Hono<AppEnv>()
  .post('/login', rateLimit({ key: 'login', limit: 10, windowSec: 300 }), v('json', loginSchema), async (c) => {
    const { email, password } = c.req.valid('json')
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH)
    if (!user || !ok) throw new HttpError(401, 'Email ou mot de passe incorrect', 'invalid_credentials')
    if (user.disabledAt) throw disabledAccountError()
    // Rehash progressif des anciens mots de passe bcrypt vers argon2id.
    const patch: Partial<User> = { lastLoginAt: new Date() }
    if (!user.passwordHash.startsWith('$argon2')) patch.passwordHash = await hashPassword(password)
    await db.update(users).set(patch).where(eq(users.id, user.id))
    await createSession(c, user.id)
    await recordLogin(c, user, 'password')
    return c.json(await loadMe(user))
  })
  .post('/register', rateLimit({ key: 'register', limit: 5, windowSec: 3600 }), v('json', registerSchema), async (c) => {
    const input = c.req.valid('json')
    const [{ count } = { count: 0 }] = await db.select({ count: dsql<number>`count(*)::int` }).from(users)
    if (count > 0 && !registrationOpen()) throw new HttpError(403, 'Les inscriptions sont fermées', 'registration_closed')
    const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1)
    if (exists) throw new HttpError(409, 'Un compte existe déjà avec cet email', 'email_taken')
    const [user] = await db
      .insert(users)
      .values({
        email: input.email,
        name: input.name,
        phone: input.phone,
        country: input.country,
        passwordHash: await hashPassword(input.password),
        isPlatformAdmin: count === 0, // le tout premier compte administre la plateforme
        signupSource: readSignupSource(c, 'password', input.source?.from),
        uiLocale: input.uiLocale ?? requestLang(c),
        lastLoginAt: new Date(),
        disabledAt: pendingApproval(count),
      })
      .returning()
    if (!user) throw new Error('Création du compte échouée')
    if (user.disabledAt) return awaitApproval(user)
    await createSession(c, user.id)
    await recordLogin(c, user, 'password', { isNewAccount: true })
    await linkReferral(user)
    await enqueue('account.notify', { userId: user.id, kind: 'welcome' })
    return c.json(await loadMe(user), 201)
  })
  /** Inscription via une invitation d'équipe : l'email est celui de l'invitation, inscriptions fermées ou non. */
  .post('/register-invite', rateLimit({ key: 'register', limit: 5, windowSec: 3600 }), v('json', inviteRegisterSchema), async (c) => {
    const input = c.req.valid('json')
    const preview = await previewInvitation(input.token)
    if (!preview || preview.expired || preview.accepted) throw new HttpError(400, 'Cette invitation n’est plus valable. Demandez-en une nouvelle.', 'invite_invalid')
    if (preview.hasAccount) throw new HttpError(409, 'Un compte existe déjà avec cet email : connectez-vous pour rejoindre l’équipe.', 'email_taken')
    const [user] = await db.insert(users).values({ email: preview.email, name: input.name, passwordHash: await hashPassword(input.password), signupSource: readSignupSource(c, 'invite'), uiLocale: requestLang(c), lastLoginAt: new Date(), disabledAt: pendingApproval(1) }).returning()
    if (!user) throw new Error('Création du compte échouée')
    await acceptInvitation(user, input.token)
    if (user.disabledAt) return awaitApproval(user)
    await createSession(c, user.id)
    await recordLogin(c, user, 'password', { isNewAccount: true })
    return c.json(await loadMe(user), 201)
  })
  /**
   * Mot de passe oublié : réponse identique que le compte existe ou non (pas d'énumération des emails).
   * L'envoi n'est pas attendu, pour que le temps de réponse ne trahisse rien non plus.
   */
  .post('/password/forgot', rateLimit({ key: 'forgot', limit: 5, windowSec: 900 }), v('json', forgotPasswordSchema), async (c) => {
    const { email } = c.req.valid('json')
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    // Sent by the worker (retried if the mail provider fails); the answer time reveals nothing either.
    if (user) await enqueue('auth.password-reset', { userId: user.id }, { singletonKey: `auth.password-reset:${user.id}` })
    return c.json({ ok: true })
  })
  .post('/password/reset', rateLimit({ key: 'reset', limit: 10, windowSec: 900 }), v('json', resetPasswordSchema), async (c) => {
    const { token, password } = c.req.valid('json')
    const passwordHash = await hashPassword(password)
    // Consommation atomique : un lien ne sert qu'une fois, même avec deux clics simultanés.
    const [reset] = await db
      .update(passwordResets)
      .set({ usedAt: new Date() })
      .where(and(eq(passwordResets.id, sha256(token)), isNull(passwordResets.usedAt), gt(passwordResets.expiresAt, new Date())))
      .returning({ userId: passwordResets.userId })
    if (!reset) throw new HttpError(400, 'Ce lien n’est plus valable. Demandez-en un nouveau.', 'reset_invalid')
    const [user] = await db.update(users).set({ passwordHash, lastLoginAt: new Date() }).where(eq(users.id, reset.userId)).returning()
    if (!user) throw new HttpError(400, 'Ce lien n’est plus valable. Demandez-en un nouveau.', 'reset_invalid')
    // Toutes les sessions existantes tombent (un intrus éventuel est déconnecté), les autres liens aussi.
    await db.delete(sessions).where(eq(sessions.userId, user.id))
    await db.delete(passwordResets).where(and(eq(passwordResets.userId, user.id), isNull(passwordResets.usedAt)))
    await createSession(c, user.id)
    await recordLogin(c, user, 'reset')
    await enqueue('account.notify', { userId: user.id, kind: 'password-changed', userAgent: loginContext(c).userAgent, at: new Date().toISOString() })
    return c.json(await loadMe(user))
  })
  .post('/logout', async (c) => {
    await destroySession(c)
    return c.json({ ok: true })
  })
  .get('/me', requireAuth, async (c) => {
    const me = await loadMe(c.get('user'))
    // Clé API limitée à une boutique : elle ne voit que celle-là.
    const only = c.get('apiKey')?.storeId
    return c.json(only ? { ...me, stores: me.stores.filter((s) => s.id === only) } : me)
  })
  /**
   * Nouvelles commandes à traiter dans chacune de mes boutiques (pastilles du sélecteur de boutique).
   * Même périmètre que la liste des commandes : rôle avec accès aux commandes, produits confiés, hors archives.
   */
  .get('/me/badges', requireAuth, async (c) => {
    const user = c.get('user')
    const only = c.get('apiKey')?.storeId
    const rows = await db
      .select({ storeId: stores.id, member: storeMembers })
      .from(storeMembers)
      .innerJoin(stores, eq(stores.id, storeMembers.storeId))
      .where(and(eq(storeMembers.userId, user.id), isNull(stores.closedAt)))
    const counts: Record<string, number> = {}
    await Promise.all(
      rows
        .filter((r) => !only || r.storeId === only)
        .map(async ({ storeId, member }) => {
          const access = await loadAccess(storeId, user.id, member)
          if (!access?.permissions.has('orders.view')) return
          const scope = orderScope(access)
          const [row] = await db
            .select({ n: dsql<number>`count(*)::int` })
            .from(orders)
            .where(and(eq(orders.storeId, storeId), eq(orders.fulfillmentStatus, 'new'), isNull(orders.archivedAt), ...(scope ? [scope] : [])))
          counts[storeId] = row?.n ?? 0
        }),
    )
    return c.json({ newOrders: counts })
  })
  /** Profil (page Mon compte) et langue de l'interface (sélecteur FR / EN du tableau de bord). */
  .patch('/me', requireAuth, v('json', profileUpdateSchema), async (c) => {
    const user = c.get('user')
    const body = c.req.valid('json')
    const set = {
      ...(body.uiLocale !== undefined ? { uiLocale: body.uiLocale } : {}),
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.phone !== undefined ? { phone: body.phone || null } : {}),
      ...(body.country !== undefined ? { country: body.country || null } : {}),
    }
    if (!Object.keys(set).length) return c.json(await loadMe(user))
    const [updated] = await db.update(users).set({ ...set, updatedAt: new Date() }).where(eq(users.id, user.id)).returning()
    return c.json(await loadMe(updated ?? user))
  })
  /** Photo de profil : carré 256 px en WebP, stocké en public. */
  .post('/me/avatar', requireAuth, rateLimit({ key: 'avatar', limit: 20, windowSec: 3600 }), async (c) => {
    const user = c.get('user')
    const file = (await c.req.formData()).get('file')
    if (!(file instanceof File)) throw new HttpError(400, 'Fichier manquant', 'bad_request')
    if (file.size > 8 * 1024 * 1024) throw new HttpError(400, 'Image trop lourde (8 Mo maximum).', 'bad_request')
    let out: Buffer
    try {
      out = await sharp(Buffer.from(await file.arrayBuffer()), { animated: false }).rotate().resize(256, 256, { fit: 'cover' }).webp({ quality: 82 }).toBuffer()
    } catch {
      throw new HttpError(400, 'Format d’image non pris en charge (JPG, PNG ou WebP).', 'bad_request')
    }
    const key = `users/${user.id}/avatar-${crypto.randomUUID()}.webp`
    await putObject(key, out, 'image/webp', 'public-read')
    const url = publicUrl(key)
    if (!url) throw new HttpError(500, 'Stockage des images indisponible.', 'storage')
    const [updated] = await db.update(users).set({ avatarUrl: url, updatedAt: new Date() }).where(eq(users.id, user.id)).returning()
    return c.json(await loadMe(updated ?? user))
  })
  .delete('/me/avatar', requireAuth, async (c) => {
    const user = c.get('user')
    const [updated] = await db.update(users).set({ avatarUrl: null, updatedAt: new Date() }).where(eq(users.id, user.id)).returning()
    return c.json(await loadMe(updated ?? user))
  })
  /**
   * Nouvelle adresse email : un lien de confirmation part vers la nouvelle adresse ; rien ne change avant le clic.
   * Mot de passe actuel exigé, sauf pour un compte créé avec Google (il n'en a pas choisi).
   */
  .post('/me/email', requireAuth, rateLimit({ key: 'email-change', limit: 5, windowSec: 3600 }), v('json', emailChangeSchema), async (c) => {
    const user = c.get('user')
    const { email, password } = c.req.valid('json')
    if (!user.googleSub || password) {
      if (!password || !(await verifyPassword(password, user.passwordHash))) throw new HttpError(400, 'Mot de passe actuel incorrect.', 'bad_password')
    }
    await requestEmailChange(user, email)
    return c.json({ ok: true, email })
  })
  /** Étape 1 : code à 6 chiffres envoyé à la nouvelle adresse ; la page garde le ticket chiffré. */
  .post('/me/email/code', requireAuth, rateLimit({ key: 'email-change', limit: 6, windowSec: 3600 }), v('json', emailChangeSchema), async (c) => {
    const user = c.get('user')
    const { email, password } = c.req.valid('json')
    if (!user.googleSub || password) {
      if (!password || !(await verifyPassword(password, user.passwordHash))) throw new HttpError(400, 'Mot de passe actuel incorrect.', 'bad_password')
    }
    return c.json({ ok: true, email, ticket: await startEmailChange(user, email) })
  })
  /** Étape 2 : le code saisi confirme l'adresse, qui est remplacée tout de suite. */
  .post('/me/email/verify', requireAuth, rateLimit({ key: 'email-otp', limit: 20, windowSec: 900 }), v('json', z.object({ ticket: z.string().min(20).max(2000), code: z.string().trim().regex(/^\d{6}$/) })), async (c) => {
    const { ticket, code } = c.req.valid('json')
    const user = await verifyEmailChange(c.get('user'), ticket, code)
    return c.json({ ok: true, email: user.email })
  })
  /** Clic sur le lien reçu à la nouvelle adresse (pas besoin d'être connecté : le jeton suffit). */
  .post('/email/confirm', rateLimit({ key: 'email-confirm', limit: 20, windowSec: 900 }), v('json', z.object({ token: z.string().min(20).max(2000) })), async (c) => {
    const user = await confirmEmailChange(c.req.valid('json').token)
    return c.json({ ok: true, email: user.email })
  })
  /** Changement de mot de passe : les autres sessions sont déconnectées, un email de sécurité part. */
  .post('/me/password', requireAuth, rateLimit({ key: 'password-change', limit: 10, windowSec: 3600 }), v('json', passwordChangeSchema), async (c) => {
    const user = c.get('user')
    const { current, password } = c.req.valid('json')
    if (!current || !(await verifyPassword(current, user.passwordHash))) throw new HttpError(400, 'Mot de passe actuel incorrect.', 'bad_password')
    if (current === password) throw new HttpError(400, 'Le nouveau mot de passe doit être différent de l’actuel.', 'same_password')
    await db.update(users).set({ passwordHash: await hashPassword(password), updatedAt: new Date() }).where(eq(users.id, user.id))
    await db.delete(sessions).where(and(eq(sessions.userId, user.id), ne(sessions.id, c.get('sessionId') ?? '')))
    await enqueue('account.notify', { userId: user.id, kind: 'password-changed', userAgent: loginContext(c).userAgent, at: new Date().toISOString() })
    return c.json({ ok: true })
  })
  /** Compte Google sans mot de passe connu : lien pour en définir un, envoyé à sa propre adresse. */
  .post('/me/password/link', requireAuth, rateLimit({ key: 'forgot', limit: 5, windowSec: 900 }), async (c) => {
    await sendPasswordReset(c.get('user'))
    return c.json({ ok: true })
  })
  /** Méthodes de connexion proposées par l'écran de login. */
  .get('/providers', (c) => c.json({ google: googleEnabled(), registrationOpen: registrationOpen() }))
  .route('/google', googleRoutes)
