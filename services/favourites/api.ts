import { request } from '@/services/http'
import type { QueryParams } from '@/services/http/request'
import type { CreateFavouriteResponse, FavouritesPage } from './types'

const ENDPOINT_PREFIX = '/api/v1/favourites'

export const favouritesApi = {
  list: (query?: QueryParams) => request<FavouritesPage>(ENDPOINT_PREFIX, { query }),
  create: (body: { offerId: string } | { listingId: string }) =>
    request<CreateFavouriteResponse>(ENDPOINT_PREFIX, {
      method: 'POST',
      body,
    }),
  remove: (targetId: string) =>
    request<{ deleted: boolean }>(`${ENDPOINT_PREFIX}/${encodeURIComponent(targetId)}`, {
      method: 'DELETE',
    }),
}
