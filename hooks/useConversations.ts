'use client'

import { INBOX_CONVERSATION_UPDATED } from '@/contexts/UserContext'
import { workspaceApi } from '@/services/workspace/api'
import type { ConversationCardView, PageCursor } from '@/services/workspace/types'
import { useCallback, useEffect, useRef, useState } from 'react'

const PAGE_SIZE = 10

export function useConversations(
  enabled = true,
  initial?: { items: ConversationCardView[]; page: PageCursor | null; limit?: number },
) {
  const [conversations, setConversations] = useState<ConversationCardView[]>(initial?.items ?? [])
  const [loading, setLoading] = useState(initial ? false : enabled)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(
    initial ? Boolean(initial.page?.hasMore && initial.page?.nextCursor) : false,
  )
  const cursorRef = useRef<string | null>(initial?.page?.nextCursor ?? null)
  const busyRef = useRef(false)
  const loadedRef = useRef(Boolean(initial))
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const pageSize = initial?.limit ?? PAGE_SIZE

  const load = useCallback(
    async (cursor?: string | null) => {
      if (busyRef.current) return
      busyRef.current = true
      if (cursor) setLoadingMore(true)
      try {
        const res = await workspaceApi.getConversations({ limit: pageSize, cursor })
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
    },
    [pageSize],
  )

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

  const refresh = useCallback(() => {
    cursorRef.current = null
    void load()
  }, [load])

  useEffect(() => {
    if (!enabled || !loadedRef.current) return
    const handler = () => refresh()
    window.addEventListener(INBOX_CONVERSATION_UPDATED, handler)
    return () => window.removeEventListener(INBOX_CONVERSATION_UPDATED, handler)
  }, [enabled, refresh])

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
