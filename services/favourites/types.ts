export type FavouriteSavedBy = {
  id: string
  type: 'organization' | 'user'
  name: string
  imageUrl: string | null
  headline?: string | null
  city?: string | null
} | null

export type FavouriteListingImage = {
  imageId: string
  url: string
  position: number
}

export type FavouriteListingTag = {
  tagId: string
  name: string
}

export type FavouriteListingProvider = {
  id: string
  type: 'organization' | 'user'
  name: string
  imageUrl: string | null
  headline?: string | null
  city?: string | null
} | null

export type FavouriteListing = {
  offerId: string
  title: string
  description: string | null
  kind: 'human_service' | 'material_resource' | 'activity'
  market: 'namlya' | 'khalli_khales'
  status: 'active' | 'unpublished'
  pricingMode: 'paid' | 'free'
  shahamhamValue: number | null
  totalShahamhamValue: number
  hasExternalVat14Percent: boolean
  startsAt: string | null
  endsAt: string | null
  duration: number | null
  durationMode: 'open' | 'fixed' | null
  durationUnit: 'hours' | 'days' | 'sessions' | null
  images: FavouriteListingImage[]
  tags: FavouriteListingTag[]
  provider: FavouriteListingProvider
} | null

export type FavouriteBoardListingRequester = {
  id: string
  type: 'organization' | 'user'
  name: string
  imageUrl: string | null
  headline?: string | null
  city?: string | null
} | null

export type FavouriteBoardListing = {
  listingId: string
  title: string
  description: string | null
  category: string
  requestType: string | null
  market: string
  status: 'active' | 'converted' | 'withdrawn'
  offeredValue: number | null
  requestedFrom: string | null
  requestedUntil: string | null
  location: string | null
  requester: FavouriteBoardListingRequester
} | null

export type Favourite = {
  favouriteId: string
  type: 'offer' | 'board_request'
  savedAt: string
  savedBy: FavouriteSavedBy
  listing: FavouriteListing
  boardListing: FavouriteBoardListing
}

export type FavouritesPage = {
  data: {
    page: { hasMore?: boolean; nextCursor: string | null }
    items: Favourite[]
  }
  unavailable?: Record<string, string>
}

export type CreateFavouriteResponse = {
  favouriteId: string
  offerId: string | null
  listingId: string | null
  providerId: string
  savedByUserId: string
  createdAt: string
}
