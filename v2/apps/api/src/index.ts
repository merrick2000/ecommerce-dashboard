import { app } from './app'
import { env } from './lib/env'

// idleTimeout : Bun coupe à 10 s par défaut ; les imports IA et les outils MCP peuvent durer plus (max 255 s).
const server = Bun.serve({ port: env.PORT, fetch: app.fetch, maxRequestBodySize: 520 * 1024 * 1024, idleTimeout: 240 })
console.log(`🚀 API Zuri sur http://localhost:${server.port}`)

// Bot Telegram (si configuré) : déclare le webhook, sans bloquer le démarrage.
if (env.NODE_ENV !== 'test') void import('./services/notifications').then((m) => m.ensureTelegramWebhook())
// Portefeuilles : anciennes écritures dans une autre devise que la boutique, converties une fois.
if (env.NODE_ENV !== 'test') void import('./services/wallet').then((m) => m.normalizeWalletCurrencies()).then((n) => n && console.log(`[portefeuille] ${n} écriture(s) convertie(s) dans la devise de la boutique`)).catch((e) => console.warn('[portefeuille]', (e as Error).message))
// Domaines personnalisés : routes effacées par un déploiement du worker des boutiques, recréées au démarrage.
if (env.NODE_ENV !== 'test') void import('./services/custom-domains').then((m) => m.syncDomainRoutes()).then((n) => n && console.log(`[domaines] ${n} route(s) recréée(s)`)).catch((e) => console.warn('[domaines]', (e as Error).message))

// Normal stop (deploy): visits waiting in memory are written before leaving.
// Stop (deploy): stop taking new requests, let the ones in flight finish (an order being created completes and its
// answer is sent), write the buffered visits, then exit. The storefront retries requests refused meanwhile.
let stopping = false
for (const sig of ['SIGTERM', 'SIGINT'] as const) {
  process.on(sig, () => {
    if (stopping) return
    stopping = true
    void Promise.race([server.stop(), new Promise((r) => setTimeout(r, 20_000))])
      .then(() => import('./services/track-buffer'))
      .then((m) => m.flushTrack())
      .finally(() => process.exit(0))
  })
}
