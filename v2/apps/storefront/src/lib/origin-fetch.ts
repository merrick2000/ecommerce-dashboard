/**
 * Calls the API origin and rides out a restart (deploy): while the API container is replaced, the gateway in front
 * of it (Traefik, Cloudflare) answers for a few seconds instead of the API. Those answers are retried with short
 * pauses, so the buyer only sees a slower load instead of an error.
 *
 * How we know an answer is from the gateway: the API always answers errors in JSON; a gateway page never is.
 * Writes (orders...) are retried only on gateway answers that mean "never reached the API" (no route, refused,
 * unreachable), so a retry can never create a second order. The API finishes in-flight requests before stopping.
 */

/** Gateway answers retried for reads (GET/HEAD). */
const READ_RETRY = new Set([404, 502, 503, 504, 520, 521, 522, 523, 524])
/**
 * Gateway answers retried for writes: no route yet (404), no healthy server (503), connection refused (502 from
 * Traefik when the old API has stopped listening, 521), origin unreachable (522, 523). Never timeouts (504, 524).
 */
const WRITE_RETRY = new Set([404, 502, 503, 521, 522, 523])

const fromGateway = (res: Response) => !(res.headers.get('content-type') ?? '').includes('application/json')
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function fetchOrigin(url: URL, init: RequestInit & { timeoutMs: number }, opts: { budgetMs: number }): Promise<Response> {
  const read = !init.method || init.method === 'GET' || init.method === 'HEAD'
  const retryOn = read ? READ_RETRY : WRITE_RETRY
  const start = Date.now()
  for (let attempt = 0; ; attempt++) {
    const wait = Math.min(400 * (attempt + 1), 2000)
    const canRetry = () => Date.now() - start + wait < opts.budgetMs
    let res: Response
    try {
      res = await fetch(url, { ...init, signal: AbortSignal.timeout(init.timeoutMs) })
    } catch (err) {
      // Network error or timeout: the request may have reached the API, so only reads are tried again.
      if (read && canRetry()) {
        await sleep(wait)
        continue
      }
      throw err
    }
    if (retryOn.has(res.status) && fromGateway(res) && canRetry()) {
      await res.body?.cancel()
      await sleep(wait)
      continue
    }
    return res
  }
}
