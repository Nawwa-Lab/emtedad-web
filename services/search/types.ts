export type SearchResultItem = {
  id: string
  type: 'namlya' | 'khalli' | 'request_board'
  title: string
  description: string | null
  category: string
  kind: string | null
  provider: { id: string; name: string; type: string; imageUrl: string | null } | null
  price: number | null
  rating: string | null
  href: string
  publishedAt: string
}

export type SearchCounts = {
  namlya: number
  khalli: number
  requestBoard: number
}

export type SearchPage = {
  hasMore: boolean
  nextCursor: string | null
}

export type SearchResponse = {
  data: {
    items: SearchResultItem[]
    page: SearchPage
    counts: SearchCounts
  }
  meta: {
    requestId: string
    partial: boolean
    sections: Record<string, { status: string }>
  }
}
