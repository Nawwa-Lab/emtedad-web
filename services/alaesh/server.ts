import 'server-only'

import { serverRequest } from '@/services/http/server'
import type {
  AlaeshListingDetailResponse,
  AlaeshListingsQuery,
  AlaeshListingsResponse,
  AlaeshMyPostsQuery,
  AlaeshMyResponseDetailResponse,
  AlaeshMyResponsesQuery,
  AlaeshMyResponsesResponse,
  AlaeshRespondersQuery,
  AlaeshRespondersResponse,
} from './types'

const ENDPOINT_PREFIX = '/api/v1/request-board'

export const alaeshServerApi = {
  listings: (query?: AlaeshListingsQuery) =>
    serverRequest<AlaeshListingsResponse>(`${ENDPOINT_PREFIX}/listings`, { query }),
  myPosts: (query?: AlaeshMyPostsQuery) =>
    serverRequest<AlaeshListingsResponse>(`${ENDPOINT_PREFIX}/my-posts`, { query }),
  detail: (id: string) =>
    serverRequest<AlaeshListingDetailResponse>(`${ENDPOINT_PREFIX}/listings/${id}`),
  responses: (id: string, query?: AlaeshRespondersQuery) =>
    serverRequest<AlaeshRespondersResponse>(`${ENDPOINT_PREFIX}/listings/${id}/responses`, {
      query,
    }),
  myResponses: (query?: AlaeshMyResponsesQuery) =>
    serverRequest<AlaeshMyResponsesResponse>(`${ENDPOINT_PREFIX}/my-responses`, { query }),
  myResponse: (responseId: string) =>
    serverRequest<AlaeshMyResponseDetailResponse>(
      `${ENDPOINT_PREFIX}/my-responses/${encodeURIComponent(responseId)}`,
    ),
}
