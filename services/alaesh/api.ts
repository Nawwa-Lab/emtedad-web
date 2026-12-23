import { request } from '@/services/http'
import type {
  AlaeshConvertResponse,
  AlaeshCreateListingInput,
  AlaeshListingWriteResponse,
  AlaeshMyResponseDetailResponse,
  AlaeshMyResponsesQuery,
  AlaeshMyResponsesResponse,
  AlaeshRespondInput,
  AlaeshRespondResponse,
  AlaeshRespondersQuery,
  AlaeshRespondersResponse,
  AlaeshUpdateListingInput,
} from './types'

const ENDPOINT_PREFIX = '/api/v1/request-board'

export const alaeshApi = {
  create: (data: AlaeshCreateListingInput) =>
    request<AlaeshListingWriteResponse>(ENDPOINT_PREFIX, { method: 'POST', body: data }),
  update: (id: string, data: AlaeshUpdateListingInput) =>
    request<AlaeshListingWriteResponse>(`${ENDPOINT_PREFIX}/${id}`, {
      method: 'PUT',
      body: data,
    }),
  withdraw: (id: string) =>
    request<AlaeshListingWriteResponse>(`${ENDPOINT_PREFIX}/${id}`, { method: 'DELETE' }),
  republish: (id: string) =>
    request<AlaeshListingWriteResponse>(`${ENDPOINT_PREFIX}/${id}/republish`, { method: 'POST' }),
  myResponses: (query?: AlaeshMyResponsesQuery) =>
    request<AlaeshMyResponsesResponse>(`${ENDPOINT_PREFIX}/my-responses`, { query }),
  myResponse: (responseId: string) =>
    request<AlaeshMyResponseDetailResponse>(
      `${ENDPOINT_PREFIX}/my-responses/${encodeURIComponent(responseId)}`,
    ),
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
