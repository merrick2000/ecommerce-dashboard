/** Event tickets of a store: events with counters, participants, door check-in. */
import { Hono } from 'hono'
import { z } from 'zod'
import { requirePermission } from '../lib/auth'
import type { AppEnv } from '../lib/context'
import { HttpError, notFound } from '../lib/errors'
import { v } from '../lib/validate'
import { addManualTickets, checkIn, eventTypes, listEvents, listTickets, undoCheckIn } from '../services/tickets'
import { createMiddleware } from 'hono/factory'
import { forbidden } from '../lib/errors'

const productParam = z.object({ productId: z.string().min(1).max(40) })

/** A member limited to some products only sees (and checks in) the tickets of those products. */
function inScope(productIds: readonly string[] | null | undefined, productId: string) {
  if (productIds && !productIds.includes(productId)) throw notFound('Événement')
}

/** Event list (names, dates, counters, no money): sales staff, and door staff for the check-in screen. */
const canSeeEvents = createMiddleware<AppEnv>(async (c, next) => {
  const p = c.get('access').permissions
  if (!p.has('orders.view') && !p.has('tickets.checkin')) throw forbidden('Vous n’avez pas accès à cette action')
  await next()
})

const manualSchema = z.object({
  variantId: z.coerce.number().int().positive().nullable().default(null),
  quantity: z.coerce.number().int().min(1).max(100),
  kind: z.enum(['cash', 'invite']),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(30),
  email: z.string().trim().toLowerCase().email().nullable().default(null),
  names: z.array(z.string().trim().max(120)).max(100).optional(),
})

export const ticketRoutes = new Hono<AppEnv>()
  .use('*', async (c, next) => {
    if (!c.get('store').ticketing) throw new HttpError(404, 'Cette boutique n’est pas une boutique Événements', 'not_ticketing')
    await next()
  })
  .get('/events', canSeeEvents, async (c) => {
    const scope = c.get('access').productIds
    const rows = await listEvents(c.get('store').id)
    return c.json(scope ? rows.filter((r) => scope.includes(r.id)) : rows)
  })
  .get('/events/:productId', requirePermission('tickets.view'), v('param', productParam), v('query', z.object({ q: z.string().max(100).optional() })), async (c) => {
    const { productId } = c.req.valid('param')
    inScope(c.get('access').productIds, productId)
    const event = (await listEvents(c.get('store').id)).find((e) => e.id === productId)
    if (!event) throw notFound('Événement')
    const list = await listTickets(c.get('store').id, productId, c.req.valid('query').q)
    // Door staff allowed to see the participants: names, ticket types and check-in state, no buyer contact.
    const buyers = c.get('access').permissions.has('orders.view')
    return c.json({ event, types: await eventTypes(productId), tickets: buyers ? list : list.map((x) => ({ ...x, customerPhone: null, customerEmail: null, orderNumber: null })) })
  })
  .post('/check-in', requirePermission('tickets.checkin'), v('json', z.object({ code: z.string().trim().min(1).max(40), productId: z.string().max(40).nullable().optional() })), async (c) => {
    const { code, productId } = c.req.valid('json')
    const access = c.get('access')
    if (productId) inScope(access.productIds, productId)
    else if (access.productIds) throw notFound('Événement')
    return c.json(await checkIn(c.get('store').id, code, access.userId, productId))
  })
  .post('/:id/undo', requirePermission('tickets.checkin'), v('param', z.object({ id: z.coerce.number().int().positive() })), async (c) => {
    return c.json(await undoCheckIn(c.get('store').id, c.req.valid('param').id, c.get('access').productIds))
  })
  /** Tickets added by hand: sold in cash, or free invitations. Issued and emailed like an online sale. */
  .post('/events/:productId/manual', requirePermission('tickets.add'), v('param', productParam), v('json', manualSchema), async (c) => {
    const { productId } = c.req.valid('param')
    inScope(c.get('access').productIds, productId)
    const orderId = await addManualTickets(c.get('store'), c.get('access').userId, { productId, ...c.req.valid('json') })
    return c.json({ orderId }, 201)
  })
