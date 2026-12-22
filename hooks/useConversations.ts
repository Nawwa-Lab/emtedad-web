'use client'

import { workspaceApi } from '@/services/workspace/api'
import type { ConversationCardView } from '@/services/workspace/types'
import { useCallback, useEffect, useRef, useState } from 'react'

const PAGE_SIZE = 10

/**
 * Loads paginated conversation cards and exposes an intersection sentinel ref
 * that fetches the next page when it scrolls into view.
 *
 * @param enabled - Defer the initial fetch until true (for lazy tab panes).
 */
export function useConversations(enabled = true) {
  const [conversations, setConversations] = useState<ConversationCardView[]>([])
  const [loading, setLoading] = useState(enabled)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const cursorRef = useRef<string | null>(null)
  const busyRef = useRef(false)
  const loadedRef = useRef(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const load = useCallback(async (cursor?: string | null) => {
    if (busyRef.current) return
    busyRef.current = true
    if (cursor) setLoadingMore(true)
    try {
      const res = await workspaceApi.getConversations({ limit: PAGE_SIZE, cursor })
      const page = res.data?.page
      const items = res.data?.items ?? []
      setConversations((current) => (cursor ? [...current, ...items] : items))
      cursorRef.current = page?.nextCursor ?? null
      setHasMore(Boolean(page?.hasMore && page?.nextCursor))
    } catch {
      // keep the currently rendered cards; the sentinel stays available for retry
    } finally {
      busyRef.current = false
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    if (!enabled || loadedRef.current) return
    loadedRef.current = true
    setLoading(true)
    void load()
  }, [enabled, load])

  const loadMore = useCallback(() => {
    if (busyRef.current || !cursorRef.current) return
    void load(cursorRef.current)
  }, [load])

  useEffect(() => {
    const target = sentinelRef.current
    if (!enabled || !hasMore || !target) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore()
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [enabled, hasMore, loadMore])

  return { conversations, loading, loadingMore, hasMore, sentinelRef }
}
