import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

/** Where the store site beta sign-up window stands, for the signed-in seller. */
export interface SiteBetaStatus {
  state: 'none' | 'scheduled' | 'open' | 'closed'
  opensAt: string | null
  closesAt: string | null
  joined: boolean
}

export const siteBetaKey = ['site-beta']
export const useSiteBeta = (enabled = true) => useQuery({ queryKey: siteBetaKey, queryFn: () => api.get<SiteBetaStatus>('/site-beta'), enabled, staleTime: 60_000, refetchInterval: 5 * 60_000 })
