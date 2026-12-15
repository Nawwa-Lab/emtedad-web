import 'server-only'

import { serverRequest } from '@/services/http/server'
import type {
  KhalliAsk,
  KhalliAskQuery,
  KhalliHistory,
  KhalliHistoryQuery,
  KhalliListQuery,
  KhalliMyOfferQuery,
  KhalliMyOffer,
  KhalliOffer,
  KhalliOfferDetail,
  KhalliOverview,
  KhalliPage,
  KhalliRegistration,
  KhalliRegistrationQuery,
  KhalliActivityPreview,
  KhalliParticipantRow,
  KhalliParticipantQuery,
} from './types'

const ENDPOINT_PREFIX = '/api/v1/khalli'

export const khalliServerApi = {
  overview: () => serverRequest<KhalliOverview>(`${ENDPOINT_PREFIX}/overview`),
  offers: (query?: KhalliListQuery) =>
    serverRequest<KhalliPage<KhalliOffer>>(`${ENDPOINT_PREFIX}/offers`, { query }),
  myOffers: (query?: KhalliMyOfferQuery) =>
    serverRequest<KhalliPage<KhalliMyOffer>>(`${ENDPOINT_PREFIX}/my-offers`, { query }),
  myAsks: (query?: KhalliAskQuery) =>
    serverRequest<KhalliPage<KhalliAsk>>(`${ENDPOINT_PREFIX}/my-asks`, { query }),
  registrations: (query?: KhalliRegistrationQuery) =>
    serverRequest<KhalliPage<KhalliRegistration>>(`${ENDPOINT_PREFIX}/registrations`, { query }),
  history: (query?: KhalliHistoryQuery) =>
    serverRequest<KhalliHistory>(`${ENDPOINT_PREFIX}/history`, { query }),
  offerDetail: (id: string) =>
    serverRequest<{ data: KhalliOfferDetail }>(`${ENDPOINT_PREFIX}/offers/${id}`),
  activityPreview: (id: string) =>
    serverRequest<KhalliActivityPreview>(`${ENDPOINT_PREFIX}/activities/${id}/preview`),
  participants: (id: string, query?: KhalliParticipantQuery) =>
    serverRequest<KhalliPage<KhalliParticipantRow>>(
      `${ENDPOINT_PREFIX}/activities/${id}/participants`,
      { query },
    ),
}
