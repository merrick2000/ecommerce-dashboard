/** Store site beta sign-up, seen from the seller's dashboard: where the window stands, and joining. */
import { and, eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db/client'
import { contactMessages, storeMembers, stores } from '../db/schema'
import { requireAuth } from '../lib/auth'
import { env } from '../lib/env'
import { rateLimit } from '../lib/rate-limit'
import { escapeHtml } from '../lib/sanitize'
import { v } from '../lib/validate'
import { contactInfo } from './site'
import { sendEmail } from '../services/notify'
import type { AppEnv } from '../lib/context'
import { betaStatusFor, joinSiteBeta, trackBetaEvent } from '../services/site-beta-campaign'

export const siteBetaRoutes = new Hono<AppEnv>()
  .use(requireAuth)
  .get('/', async (c) => c.json(await betaStatusFor(c.get('user').id)))
  /** The presentation page was opened (counted once per account). */
  .post('/view', async (c) => {
    await trackBetaEvent(c.get('user').id, 'sb_view')
    return c.json({ ok: true })
  })
  .post('/join', async (c) => c.json(await joinSiteBeta(c.get('user').id, 'dashboard')))
  /** Feedback written from the site editor: lands in Super admin > Messages, the admin is told by email. */
  .post(
    '/feedback',
    rateLimit({ key: 'beta-feedback', limit: 10, windowSec: 3600 }),
    v('json', z.object({ message: z.string().trim().min(3).max(4000), storeId: z.string().max(40).optional(), page: z.string().max(120).optional() })),
    async (c) => {
      const user = c.get('user')
      const b = c.req.valid('json')
      // The store only when the seller belongs to it (its name gives context in the admin).
      const [store] = b.storeId
        ? await db.select({ name: stores.name, slug: stores.slug }).from(stores).innerJoin(storeMembers, eq(storeMembers.storeId, stores.id)).where(and(eq(stores.id, b.storeId), eq(storeMembers.userId, user.id))).limit(1)
        : []
      const where = `Site (bêta)${store ? ` · ${store.name}` : ''}${b.page ? ` · ${b.page}` : ''}`.slice(0, 200)
      await db.insert(contactMessages).values({ name: (user.name || user.email).slice(0, 120), email: user.email, message: b.message, page: where, lang: user.uiLocale === 'en' ? 'en' : 'fr', source: 'beta' })
      const { email } = await contactInfo()
      const admin = `${env.APP_URL.replace(/\/$/, '')}/admin/messages`
      await sendEmail(
        email,
        `Avis sur la bêta du site : ${user.name || user.email}`,
        `<div style="font:15px/1.6 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1c1917;max-width:560px">
<p><strong>${escapeHtml(user.name || '')}</strong> (${escapeHtml(user.email)}) a donné son avis depuis ${escapeHtml(where)} :</p>
<p style="white-space:pre-wrap;background:#f4f4f5;border-radius:8px;padding:12px 16px">${escapeHtml(b.message)}</p>
<p>Répondez directement à cet email, ou retrouvez l’avis dans le <a href="${escapeHtml(admin)}">super admin</a>.</p></div>`,
        { fromName: 'Zuri bêta', replyTo: user.email },
      ).catch((e) => console.warn('[beta] avis', (e as Error).message))
      return c.json({ ok: true })
    },
  )
