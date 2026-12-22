import 'server-only'

import { serverRequest } from '@/services/http/server'
import type {
  NamlyaAsk,
  NamlyaAskQuery,
  NamlyaBrowsePage,
  NamlyaDraft,
  NamlyaDraftDetailResponse,
  NamlyaDraftQuery,
  NamlyaListQuery,
  NamlyaOffer,
  NamlyaOfferDetail,
  NamlyaPage,
  ProfilePreviewsResponse,
} from './types'

const ENDPOINT_PREFIX = '/api/v1/namlya'

export const namlyaServerApi = {
  browse: (query?: NamlyaListQuery) =>
    serverRequest<NamlyaBrowsePage>(`${ENDPOINT_PREFIX}/offers`, { query }),
  myOffers: (query?: NamlyaListQuery) =>
    serverRequest<NamlyaPage<NamlyaOffer>>(`${ENDPOINT_PREFIX}/my-offers`, { query }),
  drafts: (query?: NamlyaDraftQuery) =>
    serverRequest<NamlyaPage<NamlyaDraft>>(`${ENDPOINT_PREFIX}/drafts`, { query }),
  detail: (id: string) =>
    serverRequest<NamlyaOfferDetail>(`${ENDPOINT_PREFIX}/offers/${encodeURIComponent(id)}`),
  draftDetail: (id: string) =>
    serverRequest<NamlyaDraftDetailResponse>(`${ENDPOINT_PREFIX}/drafts/${encodeURIComponent(id)}`),
  myAsks: (query?: NamlyaAskQuery) =>
    serverRequest<NamlyaPage<NamlyaAsk>>(`${ENDPOINT_PREFIX}/my-asks`, { query }),
  profilePreviews: (providerId: string, workerId?: string) =>
    serverRequest<ProfilePreviewsResponse>(
      `${ENDPOINT_PREFIX}/profile-previews/${encodeURIComponent(providerId)}${workerId ? `?workerId=${encodeURIComponent(workerId)}` : ''}`,
    ),
}
