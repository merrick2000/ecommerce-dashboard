/**
 * Zuri load test for Grafana Cloud k6 (paste into Testing & synthetics > Performance > New test > Script editor).
 * DEV ONLY: creates real test orders named "Test Charge" in the given shop. Never point it at production.
 *
 * A launch day: visitors arrive from an ad, look at the product, some open the form, some order.
 * Stages ramp up to find where it starts to slow down. Load generators in several countries.
 */
import http from 'k6/http'
import { check, sleep } from 'k6'

const BASE = 'https://myshop.zurisell.dev'
const STORE_ID = 'shp_8ohx27I5rjv1bXLW'
const STORE_SLUG = 'myshop'
const PRODUCT_ID = 'prd_SgI5ZSNYmZtLLh0U'
const PAGE = `/p/${PRODUCT_ID}`
/**
 * Share of visitors who order (a strong ad campaign converts 2 to 5 %). Kept at 3 %: each load generator is
 * one IP, and the anti-flood net allows 300 orders per IP per 10 minutes.
 */
const ORDER_RATE = 0.03

export const options = {
  cloud: {
    name: 'Zuri dev, jour de lancement',
    distribution: {
      paris: { loadZone: 'amazon:fr:paris', percent: 50 },
      frankfurt: { loadZone: 'amazon:de:frankfurt', percent: 25 },
      capetown: { loadZone: 'amazon:sa:cape town', percent: 25 },
    },
  },
  stages: [
    { duration: '2m', target: 200 },
    { duration: '3m', target: 200 },
    { duration: '2m', target: 500 },
    { duration: '3m', target: 500 },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    'http_req_failed{kind:order}': ['rate<0.01'],
    'http_req_duration{kind:order}': ['p(95)<2000'],
    'http_req_duration{kind:page}': ['p(95)<1500'],
  },
}

const UA = 'Mozilla/5.0 (Linux; Android 13; Zuri-loadtest) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36'
const json = { headers: { 'content-type': 'application/json', 'user-agent': UA } }
const rid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
const track = (session, visitor, eventType) =>
  http.post(`${BASE}/api/v1/track`, JSON.stringify({ storeId: STORE_ID, productId: PRODUCT_ID, eventType, sessionId: session, visitorId: visitor, utmSource: 'loadtest', utmMedium: 'paid' }), { ...json, tags: { kind: 'track' } })

export default function () {
  const session = rid()
  const visitor = rid()
  // Arrival from the ad: product page, visit beacon, recent sales.
  const page = http.get(`${BASE}${PAGE}`, { headers: { 'user-agent': UA }, tags: { kind: 'page' } })
  check(page, { 'page 200': (r) => r.status === 200 })
  track(session, visitor, 'page_view')
  http.get(`${BASE}/api/v1/stores/${STORE_SLUG}/recent-sales`, { headers: { 'user-agent': UA }, tags: { kind: 'api' } })
  // A human reads the page.
  sleep(5 + Math.random() * 15)
  track(session, visitor, 'scroll_50')
  if (Math.random() < ORDER_RATE * 3) {
    track(session, visitor, 'checkout_initiate')
    sleep(10 + Math.random() * 20)
    if (Math.random() < 1 / 3) {
      const phone = `+2290197${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`
      const r = http.post(
        `${BASE}/api/v1/orders`,
        JSON.stringify({ storeSlug: STORE_SLUG, productId: PRODUCT_ID, quantity: 1, customerName: 'Test Charge', customerPhone: phone, city: 'Cotonou', address: 'Test de charge', note: 'loadtest' }),
        { ...json, tags: { kind: 'order' } },
      )
      check(r, { 'order 201': (x) => x.status === 201 })
    }
  }
  sleep(2 + Math.random() * 5)
}
