/** Store site beta sign-up, seen from the seller's dashboard: where the window stands, and joining. */
import { Hono } from 'hono'
import { requireAuth } from '../lib/auth'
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
