/**
 * Load test through the real path (Cloudflare storefront worker, then API), run from a laptop:
 *
 *   bun scripts/loadtest/run.ts --base https://<shop>.zurisell.dev --store <storeId> --store-slug <slug> \
 *     --product <productId> [--page /<product-path>] --scenario browse|track|orders --users 200 --duration 60
 *
 * - browse: product page + recent sales + track (what a visitor from an ad does).
 * - track:  visit events only (stresses the batch writer).
 * - orders: browse then create a cash-on-delivery order (DEV ONLY: creates real test orders).
 *
 * Every virtual user loops until the end. Prints throughput, latency percentiles and error codes.
 * Never point --scenario orders at production.
 */
const arg = (k: string, d?: string) => {
  const i = process.argv.indexOf(`--${k}`)
  return i > 0 ? process.argv[i + 1]! : d
}
const base = arg('base')?.replace(/\/$/, '')
const storeId = arg('store')
const productId = arg('product')
const storeSlug = arg('store-slug')
const page = arg('page')
const scenario = arg('scenario', 'browse') as 'browse' | 'track' | 'orders'
const users = Number(arg('users', '50'))
const duration = Number(arg('duration', '30')) * 1000
/** Dev load-test key (LOADTEST_KEY of the dev API): skips the anti-flood limits. Read from the environment. */
const loadtestKey = process.env.LOADTEST_KEY
if (!base || !storeId || !productId || !storeSlug) throw new Error('--base, --store, --store-slug et --product sont obligatoires')
if (scenario === 'orders' && !/zurisell\.dev|localhost/.test(base)) throw new Error('Le scénario orders est réservé à zurisell.dev')

type Sample = { name: string; ms: number; status: number }
const samples: Sample[] = []
const UA = 'Mozilla/5.0 (Linux; Android 13; Zuri-loadtest) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36'
const rid = () => crypto.randomUUID().replace(/-/g, '')

async function call(name: string, path: string, init: RequestInit = {}) {
  const t0 = performance.now()
  let status = 0
  try {
    const r = await fetch(`${base}${path}`, { ...init, headers: { 'user-agent': UA, 'content-type': 'application/json', ...(loadtestKey ? { 'x-loadtest-key': loadtestKey } : {}), ...(init.headers ?? {}) } })
    status = r.status
    await r.arrayBuffer()
  } catch {
    status = -1
  }
  samples.push({ name, ms: performance.now() - t0, status })
  return status
}

const track = (session: string, visitor: string, eventType: string) =>
  call('track', '/api/v1/track', { method: 'POST', body: JSON.stringify({ storeId, productId, eventType, sessionId: session, visitorId: visitor, utmSource: 'loadtest' }) })

async function virtualUser(end: number, n: number) {
  while (Date.now() < end) {
    const session = rid()
    const visitor = rid()
    if (scenario === 'track') {
      await track(session, visitor, 'page_view')
      continue
    }
    if (page) await call('page produit', page)
    await track(session, visitor, 'page_view')
    await call('ventes récentes', `/api/v1/stores/${storeSlug}/recent-sales`)
    if (scenario === 'orders') {
      await track(session, visitor, 'checkout_initiate')
      const phone = `+2290197${String(n).padStart(3, '0')}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`
      await call('commande', '/api/v1/orders', {
        method: 'POST',
        body: JSON.stringify({ storeSlug, productId, quantity: 1, customerName: 'Test Charge', customerPhone: phone, city: 'Cotonou', address: 'Test de charge', note: 'loadtest' }),
      })
    }
    await Bun.sleep(200 + Math.random() * 800)
  }
}

const pct = (xs: number[], p: number) => xs[Math.min(xs.length - 1, Math.floor((p / 100) * xs.length))] ?? 0
const end = Date.now() + duration
console.log(`Scénario ${scenario}, ${users} visiteurs simultanés pendant ${duration / 1000} s sur ${base}`)
const t0 = Date.now()
await Promise.all(Array.from({ length: users }, (_, i) => Bun.sleep(Math.random() * 2000).then(() => virtualUser(end, i))))
const secs = (Date.now() - t0) / 1000

for (const name of [...new Set(samples.map((s) => s.name))]) {
  const rows = samples.filter((s) => s.name === name)
  const ms = rows.map((s) => s.ms).sort((a, b) => a - b)
  const codes: Record<string, number> = {}
  for (const r of rows) codes[r.status] = (codes[r.status] ?? 0) + 1
  const ok = rows.filter((r) => r.status >= 200 && r.status < 400).length
  console.log(
    `${name.padEnd(16)} ${String(rows.length).padStart(6)} appels  ${(rows.length / secs).toFixed(1).padStart(6)}/s  réussis ${((ok / rows.length) * 100).toFixed(1)} %  médiane ${pct(ms, 50).toFixed(0)} ms  p95 ${pct(ms, 95).toFixed(0)} ms  p99 ${pct(ms, 99).toFixed(0)} ms  codes ${JSON.stringify(codes)}`,
  )
}
console.log(`Total : ${samples.length} appels en ${secs.toFixed(0)} s, soit ${(samples.length / secs).toFixed(1)} par seconde`)
