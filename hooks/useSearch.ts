'use client'

import { searchApi } from '@/services/search/api'
import type { SearchCounts } from '@/services/search/types'
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

const PAGE_SIZE = 20
const EMPTY_COUNTS: SearchCounts = { namlya: 0, khalli: 0, requestBoard: 0 }

const toApiFilter = (filter: string) => {
  if (filter === 'all') return undefined
  return filter === 'request-board' ? 'request_board' : filter
}

export function useSearch(term: string, filter: string) {
  const {
    data,
    isPending,
    isPlaceholderData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey: ['search', term, filter],
    queryFn: ({ pageParam, signal }) =>
      searchApi.search({
        q: term,
        filter: toApiFilter(filter),
        limit: PAGE_SIZE,
        cursor: pageParam,
        signal,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => (last.data?.page?.hasMore ? last.data.page.nextCursor : null),
    // Keeps the filter counts on screen while the next filter loads.
    placeholderData: keepPreviousData,
  })

  const results = data?.pages.flatMap((page) => page.data?.items ?? []) ?? []
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const loading = isPending || isPlaceholderData
  const canLoadMore = !loading && hasNextPage && !isFetchingNextPage && !isFetchNextPageError

  // Re-observing after each page also covers screens tall enough to keep the sentinel visible.
  useEffect(() => {
    const target = sentinelRef.current
    if (!canLoadMore || !target) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void fetchNextPage()
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [canLoadMore, fetchNextPage, results.length])

  return {
    results,
    loading,
    loadingMore: isFetchingNextPage,
    hasMore: hasNextPage,
    sentinelRef,
    counts: data?.pages.at(-1)?.data?.counts ?? EMPTY_COUNTS,
  }
}
