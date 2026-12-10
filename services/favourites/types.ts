export type FavouriteSavedBy = {
  id: string
  type: 'organization' | 'user'
  name: string
  imageUrl: string | null
} | null

export type FavouriteListing = {
  offerId: string
  title: string
  kind: 'human_service' | 'material_resource'
  [key: string]: unknown
} | null

export type Favourite = {
  favouriteId: string
  savedAt: string
  savedBy: FavouriteSavedBy
  listing: FavouriteListing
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
  offerId: string
  providerId: string
  savedByUserId: string
  createdAt: string
}
