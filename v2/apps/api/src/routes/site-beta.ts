/** Store site beta sign-up, seen from the seller's dashboard: where the window stands, and joining. */
import { Hono } from 'hono'
import { requireAuth } from '../lib/auth'
import type { AppEnv } from '../lib/context'
import { betaStatusFor, joinSiteBeta } from '../services/site-beta-campaign'

export const siteBetaRoutes = new Hono<AppEnv>()
  .use(requireAuth)
  .get('/', async (c) => c.json(await betaStatusFor(c.get('user').id)))
  .post('/join', async (c) => c.json(await joinSiteBeta(c.get('user').id, 'dashboard')))
