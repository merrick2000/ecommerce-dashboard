/**
 * Ticket image served from the store's own address, for the "Download tickets" button: the browser draws the
 * tickets into a PDF, and it may only read images from the same site. Only the images of this order's events.
 */
import type { APIRoute } from 'astro'
import { ApiError, apiGet } from '../../../../lib/api'
import type { PublicOrder } from '../../../../lib/types'

export const prerender = false

export const GET: APIRoute = async ({ params, url }) => {
  const { slug = '', token = '' } = params
  const wanted = url.searchParams.get('u') ?? ''
  if (!/^[\w-]{20,64}$/.test(token) || !/^https:\/\//.test(wanted)) return new Response(null, { status: 404 })
  let o: PublicOrder | null = null
  try {
    o = await apiGet<PublicOrder>(`/orders/${encodeURIComponent(token)}`)
  } catch (e) {
    if (e instanceof ApiError) return new Response(null, { status: 404 })
    throw e
  }
  if (!o?.store || o.store.slug !== slug) return new Response(null, { status: 404 })
  const allowed = new Set((o.events ?? []).flatMap((e) => [e.image, e.design?.imageUrl].filter((x): x is string => Boolean(x))))
  if (!allowed.has(wanted)) return new Response(null, { status: 404 })
  const res = await fetch(wanted)
  if (!res.ok || !res.body) return new Response(null, { status: 502 })
  return new Response(res.body, {
    headers: { 'Content-Type': res.headers.get('content-type') ?? 'image/jpeg', 'Cache-Control': 'private, max-age=3600' },
  })
}
