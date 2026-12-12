/** Event tickets of a store: events with counters, participants, door check-in. */
import { Hono } from 'hono'
import { z } from 'zod'
import { requirePermission } from '../lib/auth'
import type { AppEnv } from '../lib/context'
import { HttpError, notFound } from '../lib/errors'
import { v } from '../lib/validate'
import { checkIn, eventTypes, listEvents, listTickets, undoCheckIn } from '../services/tickets'

const productParam = z.object({ productId: z.string().min(1).max(40) })

/** A member limited to some products only sees (and checks in) the tickets of those products. */
function inScope(productIds: readonly string[] | null | undefined, productId: string) {
  if (productIds && !productIds.includes(productId)) throw notFound('Événement')
}

export const ticketRoutes = new Hono<AppEnv>()
  .use('*', async (c, next) => {
    if (!c.get('store').ticketing) throw new HttpError(404, 'Cette boutique n’est pas une boutique Événements', 'not_ticketing')
    await next()
  })
  .get('/events', requirePermission('orders.view'), async (c) => {
    const scope = c.get('access').productIds
    const rows = await listEvents(c.get('store').id)
    return c.json(scope ? rows.filter((r) => scope.includes(r.id)) : rows)
  })
  .get('/events/:productId', requirePermission('orders.view'), v('param', productParam), v('query', z.object({ q: z.string().max(100).optional() })), async (c) => {
    const { productId } = c.req.valid('param')
    inScope(c.get('access').productIds, productId)
    const event = (await listEvents(c.get('store').id)).find((e) => e.id === productId)
    if (!event) throw notFound('Événement')
    return c.json({ event, types: await eventTypes(productId), tickets: await listTickets(c.get('store').id, productId, c.req.valid('query').q) })
  })
  .post('/check-in', requirePermission('orders.update'), v('json', z.object({ code: z.string().trim().min(1).max(40), productId: z.string().max(40).nullable().optional() })), async (c) => {
    const { code, productId } = c.req.valid('json')
    const access = c.get('access')
    if (productId) inScope(access.productIds, productId)
    else if (access.productIds) throw notFound('Événement')
    return c.json(await checkIn(c.get('store').id, code, access.userId, productId))
  })
  .post('/:id/undo', requirePermission('orders.update'), v('param', z.object({ id: z.coerce.number().int().positive() })), async (c) => {
    return c.json(await undoCheckIn(c.get('store').id, c.req.valid('param').id, c.get('access').productIds))
  })
