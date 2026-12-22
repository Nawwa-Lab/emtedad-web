import { request } from '@/services/http'
import type {
  Evaluation,
  ProfileBadge,
  RatingEligibility,
  RatingEntity,
  Review,
  SubmitEvaluationInput,
} from './types'

const PREFIX = '/api/v1/ratings'

export const ratingsApi = {
  pending: () => request<Evaluation[]>(`${PREFIX}/pending`),

  exchange: (id: string) => request<Evaluation[]>(`${PREFIX}/exchange/${encodeURIComponent(id)}`),

  validate: (exchangeId: string) =>
    request<RatingEligibility>(`${PREFIX}/validate/${encodeURIComponent(exchangeId)}`),

  submit: (data: SubmitEvaluationInput) =>
    request<Evaluation>(PREFIX, { method: 'POST', body: data }),

  entity: (id: string) => request<RatingEntity>(`${PREFIX}/entity/${encodeURIComponent(id)}`),

  reviews: (id: string) => request<Review[]>(`${PREFIX}/entity/${encodeURIComponent(id)}/reviews`),

  profileBadges: (entityIds: string[]) =>
    request<{ data: ProfileBadge[] }>(`${PREFIX}/profile-badges`, {
      method: 'POST',
      body: { entityIds },
    }),

  bulkBadges: (entityIds: string[]) =>
    request<{ data: ProfileBadge[] }>(`${PREFIX}/bulk`, {
      method: 'POST',
      body: { entityIds },
    }),
}
