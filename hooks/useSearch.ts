'use client'

import { searchApi } from '@/services/search/api'
import type { SearchCounts, SearchResultItem } from '@/services/search/types'
import { useCallback, useEffect, useRef, useState } from 'react'

const PAGE_SIZE = 20

export function useSearch(term: string, filter: string) {
  const [results, setResults] = useState<SearchResultItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [counts, setCounts] = useState<SearchCounts>({ namlya: 0, khalli: 0, requestBoard: 0 })
  const cursorRef = useRef<string | null>(null)
  const busyRef = useRef(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const keyRef = useRef('')

  const load = useCallback(
    async (cursor?: string | null) => {
      if (busyRef.current) return
      busyRef.current = true
      if (cursor) setLoadingMore(true)
      try {
        const apiFilter =
          filter === 'request-board' ? 'request_board' : filter === 'all' ? undefined : filter
        const res = await searchApi.search({
          q: term,
          filter: apiFilter,
          limit: PAGE_SIZE,
          cursor,
        })
        const page = res.data?.page
        const items = res.data?.items ?? []
        setResults((current) => (cursor ? [...current, ...items] : items))
        setCounts(res.data?.counts ?? { namlya: 0, khalli: 0, requestBoard: 0 })
        cursorRef.current = page?.nextCursor ?? null
        setHasMore(Boolean(page?.hasMore && page?.nextCursor))
      } catch {
        // keep rendered results; sentinel stays for retry
      } finally {
        busyRef.current = false
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [term, filter],
  )

  useEffect(() => {
    const key = `${term}::${filter}`
    if (keyRef.current === key) return
    keyRef.current = key
    cursorRef.current = null
    setLoading(true)
    setResults([])
    void load()
  }, [term, filter, load])

  const loadMore = useCallback(() => {
    if (busyRef.current || !cursorRef.current) return
    void load(cursorRef.current)
  }, [load])

  useEffect(() => {
    const target = sentinelRef.current
    if (!hasMore || !target) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore()
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [hasMore, loadMore])

  return { results, loading, loadingMore, hasMore, sentinelRef, counts }
}
