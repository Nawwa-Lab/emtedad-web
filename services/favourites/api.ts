import { request } from '@/services/http'
import type { CreateFavouriteResponse } from './types'

const ENDPOINT_PREFIX = '/api/v1/favourites'

export const favouritesApi = {
  create: (offerId: string) =>
    request<CreateFavouriteResponse>(ENDPOINT_PREFIX, {
      method: 'POST',
      body: { offerId },
    }),
  remove: (offerId: string) =>
    request<{ deleted: boolean }>(`${ENDPOINT_PREFIX}/${encodeURIComponent(offerId)}`, {
      method: 'DELETE',
    }),
}
