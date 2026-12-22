'use client'

import { useQuery } from '@tanstack/react-query'
import { ratingsApi } from './api'

export const ratingKeys = {
  all: ['ratings'] as const,
  entity: (id: string) => [...ratingKeys.all, 'entity', id] as const,
  reviews: (id: string) => [...ratingKeys.all, 'reviews', id] as const,
}

export function useEntityRatingQuery(id: string) {
  return useQuery({
    queryKey: ratingKeys.entity(id),
    queryFn: () => ratingsApi.entity(id),
    enabled: Boolean(id),
  })
}

export function useEntityReviewsQuery(id: string) {
  return useQuery({
    queryKey: ratingKeys.reviews(id),
    queryFn: () => ratingsApi.reviews(id),
    enabled: Boolean(id),
  })
}
