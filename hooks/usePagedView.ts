'use client'

import { useInfiniteQuery, type QueryKey } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

type PagedResult<T> = {
  data?: { items: T[]; page?: { hasMore?: boolean; nextCursor: string | null } }
}

const PAGE_SIZE = 10

/**
 * Loads a cursor-paginated workspace list with an intersection sentinel that fetches the next
 * page when it scrolls into view. The query refetches whenever `queryKey` changes (e.g. the
 * active status filter), so pass the filter as part of the key.
 */
export function usePagedView<T>(
  queryKey: QueryKey,
  load: (query: { limit: number; cursor?: string | null }) => Promise<PagedResult<T>>,
) {
  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => load({ limit: PAGE_SIZE, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => (last.data?.page?.hasMore ? last.data.page.nextCursor : null),
  })

  const items = data?.pages.flatMap((page) => page.data?.items ?? []) ?? []
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const canLoadMore = hasNextPage && !isFetchingNextPage && !isFetchNextPageError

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
  }, [canLoadMore, fetchNextPage, items.length])

  const initialError = isError && !data

  return {
    items,
    initialLoading: isPending,
    error: initialError,
    loadingMore: isFetchingNextPage,
    moreError: isFetchNextPageError,
    hasMore: Boolean(hasNextPage),
    sentinelRef,
    retry: () => void (initialError ? refetch() : fetchNextPage()),
  }
}
