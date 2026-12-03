/** Pays du visiteur, demandé une fois par session (null si inconnu ou injoignable). */
let pending: Promise<string | null> | null = null

export function visitorCountry(): Promise<string | null> {
  try {
    const cached = sessionStorage.getItem('sf_geo')
    if (cached !== null) return Promise.resolve(cached || null)
  } catch {
    /* stockage indisponible */
  }
  pending ??= fetch('/api/geo', { headers: { accept: 'application/json' } })
    .then((r) => (r.ok ? (r.json() as Promise<{ country: string | null }>) : { country: null }))
    .then(({ country }) => {
      try {
        sessionStorage.setItem('sf_geo', country ?? '')
      } catch {
        /* stockage indisponible */
      }
      return country
    })
    .catch(() => null)
  return pending
}
