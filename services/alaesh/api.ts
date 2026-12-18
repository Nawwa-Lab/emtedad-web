import { request } from '@/services/http'
import type {
  AlaeshConvertResponse,
  AlaeshCreateListingInput,
  AlaeshListingWriteResponse,
  AlaeshRespondInput,
  AlaeshRespondResponse,
  AlaeshRespondersQuery,
  AlaeshRespondersResponse,
} from './types'

const ENDPOINT_PREFIX = '/api/v1/request-board'

export const alaeshApi = {
  create: (data: AlaeshCreateListingInput) =>
    request<AlaeshListingWriteResponse>(ENDPOINT_PREFIX, { method: 'POST', body: data }),
  withdraw: (id: string) =>
    request<AlaeshListingWriteResponse>(`${ENDPOINT_PREFIX}/${id}`, { method: 'DELETE' }),
  responses: (id: string, query?: AlaeshRespondersQuery) =>
    request<AlaeshRespondersResponse>(`${ENDPOINT_PREFIX}/listings/${id}/responses`, { query }),
  respond: (id: string, data: AlaeshRespondInput) =>
    request<AlaeshRespondResponse>(`${ENDPOINT_PREFIX}/${id}/respond`, {
      method: 'POST',
      body: data,
    }),
  convert: (id: string, responseId: string) =>
    request<AlaeshConvertResponse>(`${ENDPOINT_PREFIX}/${id}/convert`, {
      method: 'POST',
      body: { responseId },
    }),
}
