import 'server-only'

import { serverRequest } from '@/services/http/server'
import type {
  Evaluation,
  OrgDetailedRating,
  OrgSatisfactionBadge,
  RatingBreakdown,
  RatingEntity,
  Review,
} from './types'

const PREFIX = '/api/v1/ratings'

export const ratingsServerApi = {
  entity: (id: string) => serverRequest<RatingEntity>(`${PREFIX}/entity/${encodeURIComponent(id)}`),

  breakdown: (id: string) =>
    serverRequest<RatingBreakdown>(`${PREFIX}/entity/${encodeURIComponent(id)}/breakdown`),

  reviews: (id: string) =>
    serverRequest<Review[]>(`${PREFIX}/entity/${encodeURIComponent(id)}/reviews`),

  exchangeRating: (id: string) =>
    serverRequest<Evaluation[]>(`${PREFIX}/exchange/${encodeURIComponent(id)}`),

  pending: () => serverRequest<Evaluation[]>(`${PREFIX}/pending`),

  orgSatisfaction: (orgId: string) =>
    serverRequest<OrgSatisfactionBadge>(
      `${PREFIX}/organization/${encodeURIComponent(orgId)}/satisfaction-badge`,
    ),

  orgDetailed: (orgId: string) =>
    serverRequest<OrgDetailedRating>(
      `${PREFIX}/organization/${encodeURIComponent(orgId)}/detailed`,
    ),
}
