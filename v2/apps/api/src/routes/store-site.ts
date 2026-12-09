import { Hono } from 'hono'
import { storeSiteSchema } from '@zuri/shared'
import { requirePermission } from '../lib/auth'
import type { AppEnv } from '../lib/context'
import { HttpError } from '../lib/errors'
import { v } from '../lib/validate'
import { storeSiteAllowed } from '../services/platform'
import { discardDraft, getSite, publishSite, saveDraft, sitePreviewToken, unpublishSite } from '../services/store-site'

/** Store site editor (beta): draft, publish, back to the classic home page, preview link. */
export const storeSiteRoutes = new Hono<AppEnv>()
  .use(requirePermission('store.settings'))
  .use(async (c, next) => {
    if (!(await storeSiteAllowed(c.get('store').id))) throw new HttpError(403, 'Le site de la boutique est en bêta : il n’est pas encore ouvert pour ce compte.', 'site_beta_closed')
    await next()
  })
  .get('/', async (c) => c.json({ ...(await getSite(c.get('store').id)), preview: sitePreviewToken(c.get('store').id) }))
  .put('/', v('json', storeSiteSchema), async (c) => c.json(await saveDraft(c.get('store').id, c.req.valid('json'))))
  .post('/publish', async (c) => c.json(await publishSite(c.get('store').id)))
  .post('/unpublish', async (c) => c.json(await unpublishSite(c.get('store').id)))
  .post('/discard', async (c) => c.json(await discardDraft(c.get('store').id)))
