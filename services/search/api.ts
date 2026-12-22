import { request } from '@/services/http'
import type { SearchResponse } from './types'

export const searchApi = {
  search: (params: {
    q: string
    filter?: string
    limit?: number
    cursor?: string | null
    signal?: AbortSignal
  }) => {
    const qs = new URLSearchParams()
    qs.set('q', params.q)
    if (params.filter) qs.set('filter', params.filter)
    if (params.limit) qs.set('limit', String(params.limit))
    if (params.cursor) qs.set('cursor', params.cursor)
    return request<SearchResponse>(`/api/v1/marketplace/search?${qs}`, {
      signal: params.signal,
    })
  },
}
