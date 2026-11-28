/**
 * IndexNow : prévient Bing (et Yandex, Seznam, Naver…) de toutes les pages du site.
 * Bing alimente aussi la recherche de ChatGPT, Copilot et d'autres assistants.
 * Lit le plan du site en ligne (index /sitemap.xml puis /sitemaps/*.xml) et envoie les adresses par lots.
 *
 *   bun run indexnow            toutes les pages
 *   bun run indexnow -- <url>   seulement les adresses données
 */
const HOST = 'zurisell.store'
const KEY = '378223dc672a57234c9629bdb2b0b4c4'
const base = `https://${HOST}`

const locs = async (url: string) => {
  const xml = await (await fetch(url, { headers: { 'user-agent': 'zuri-indexnow' } })).text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.trim())
}

let urls = process.argv.slice(2).filter((a) => a.startsWith('http'))
if (!urls.length) {
  const maps = await locs(`${base}/sitemap.xml`)
  for (const m of maps) urls.push(...(m.endsWith('.xml') ? await locs(m) : [m]))
}
urls = [...new Set(urls)].filter((u) => new URL(u).hostname === HOST)
console.log(`${urls.length} adresses à signaler`)
for (let i = 0; i < urls.length; i += 10_000) {
  const batch = urls.slice(i, i + 10_000)
  // Bing directement (le plus important : il alimente aussi ChatGPT et Copilot), puis le relais commun (Yandex, Seznam, Naver…).
  for (const endpoint of ['https://www.bing.com/indexnow', 'https://api.indexnow.org/indexnow']) {
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${base}/${KEY}.txt`, urlList: batch }),
    })
    // 200 ou 202 : reçu. 403 : clé pas encore validée par ce service (réessayer plus tard). 422 : adresses hors domaine.
    console.log(`${new URL(endpoint).hostname} lot ${i / 10_000 + 1} : ${batch.length} adresses, réponse ${r.status}`)
  }
}
