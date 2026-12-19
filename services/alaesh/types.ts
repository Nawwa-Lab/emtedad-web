import type { Badge } from '@/services/members/types'

export type AlaeshListingMarket = 'namlya' | 'khalli_khales'
export type AlaeshListingStatus = 'active' | 'converted' | 'withdrawn'
export type AlaeshListingAudience = 'network' | 'community'
export type AlaeshRequestType = 'human_service' | 'material_resource'

export type AlaeshListingAuthor = {
  id: string
  type: 'organization' | 'user'
  name: string
  imageUrl: string | null
  city?: string | null
}

export type AlaeshListingRating = {
  status: 'rated' | 'unrated' | string
  badge: Badge | null
  context?: string
} | null

export type AlaeshListingTransaction = {
  exchangeId: string
  status: string
  conversationId: string | null
} | null

export type AlaeshListing = {
  listingId: string
  title: string
  description: string | null
  category: string
  requestType?: AlaeshRequestType | null
  expectedHours?: number | null
  hourlyRate?: number | null
  market: AlaeshListingMarket
  status: AlaeshListingStatus
  createdAt: string
  requestedFrom: string | null
  requestedUntil: string | null
  offeredValue: number | string | null
  location: string | null
  audience: AlaeshListingAudience
  transaction: AlaeshListingTransaction
  conversionPending: boolean
  author: AlaeshListingAuthor | null
  rating: AlaeshListingRating
  responseCount: number
  hasResponded: boolean
  own: boolean
  canReply: boolean
}

export type AlaeshListingDetail = AlaeshListing & {
  updatedAt?: string
  authorId?: string
  authorType?: 'organization' | 'user'
}

export type AlaeshResponder = {
  responseId: string
  message: string
  respondedAt: string
  offerId: string | null
  authorId?: string
  author: AlaeshListingAuthor | null
  selected: boolean
}

export type AlaeshRespondersQuery = {
  limit?: number
  cursor?: string
}

export type AlaeshRespondersResponse = {
  data: {
    items: AlaeshResponder[]
    page: {
      hasMore: boolean
      nextCursor: string | null
    }
  }
}

export type AlaeshListingsQuery = {
  limit?: number
  cursor?: string
  market?: AlaeshListingMarket
  category?: string
  status?: 'active'
}

export type AlaeshMyPostsQuery = {
  limit?: number
  cursor?: string
  market?: AlaeshListingMarket
  category?: string
  status?: AlaeshListingStatus
}

export type AlaeshListingsResponse = {
  data: {
    items: AlaeshListing[]
    page: {
      hasMore: boolean
      nextCursor: string | null
    }
  }
}

export type AlaeshListingDetailResponse = {
  data: AlaeshListingDetail
}

export type AlaeshCreateListingInput = {
  title: string
  description?: string
  category: string
  requestType: AlaeshRequestType
  expectedHours?: number
  hourlyRate?: number
  marketplaceType: AlaeshListingMarket
  audience?: AlaeshListingAudience
  requestedFrom?: string
  requestedUntil?: string
  offeredValue?: number
  location?: string
}

export type AlaeshUpdateListingInput = Partial<
  Omit<AlaeshCreateListingInput, 'requestedFrom' | 'requestedUntil'>
> & {
  requestedFrom?: string | null
  requestedUntil?: string | null
}

export type AlaeshListingWriteResponse = {
  listingId: string
  status: AlaeshListingStatus
}

export type AlaeshRespondInput = {
  message: string
  offerId?: string
}

export type AlaeshRespondResponse = {
  responseId: string
  listingId: string
  respondedAt: string
}

export type AlaeshConvertResponse = {
  listingId: string
  status: AlaeshListingStatus
  exchangeId: string
  conversationId: string | null
}

export type AlaeshMyResponseStatus =
  | 'awaiting_selection'
  | 'selected'
  | 'not_selected'
  | 'withdrawn'
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'released'
  | 'disputed'
  | 'cancelled'

export type AlaeshMyResponseListing = Omit<
  AlaeshListing,
  'conversionPending' | 'transaction' | 'responseCount' | 'hasResponded' | 'own' | 'canReply'
>

export type AlaeshMyResponse = {
  responseId: string
  respondedAt: string
  offerId: string | null
  message: string
  selected: boolean
  status: AlaeshMyResponseStatus
  listing: AlaeshMyResponseListing
  transaction: AlaeshListingTransaction
}

export type AlaeshMyResponsesQuery = {
  limit?: number
  cursor?: string
  market?: AlaeshListingMarket
  status?: 'open' | 'history'
}

export type AlaeshMyResponsesResponse = {
  data: {
    items: AlaeshMyResponse[]
    page: {
      hasMore: boolean
      nextCursor: string | null
    }
  }
}

export type AlaeshMyResponseDetailResponse = {
  data: AlaeshMyResponse
}
