'use client'

import { favouritesApi } from '@/services/favourites'
import type { Favourite } from '@/services/favourites'
import { useCallback, useEffect, useRef, useState } from 'react'

const PAGE_SIZE = 10

function targetId(fav: Favourite): string | null {
  if (fav.type === 'board_request') return fav.boardListing?.listingId ?? null
  return fav.listing?.offerId ?? null
}

/**
 * Loads paginated favourites and exposes an intersection sentinel ref that
 * fetches the next page when it scrolls into view. Also supports optimistic
 * removal by offer or listing id.
 */
export function useFavourites(enabled = true) {
  const [favourites, setFavourites] = useState<Favourite[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [removing, setRemoving] = useState<Set<string>>(() => new Set())
  const cursorRef = useRef<string | null>(null)
  const busyRef = useRef(false)
  const loadedRef = useRef(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const load = useCallback(async (cursor?: string | null) => {
    if (busyRef.current) return
    busyRef.current = true
    if (cursor) setLoadingMore(true)
    try {
      const res = await favouritesApi.list({ limit: PAGE_SIZE, cursor })
      const page = res.data?.page
      const items = res.data?.items ?? []
      setFavourites((current) => (cursor ? [...current, ...items] : items))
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
  }, [enabled, favourites.length, hasMore, loadMore])

  const remove = useCallback(async (id: string) => {
    setRemoving((current) => new Set(current).add(id))
    try {
      await favouritesApi.remove(id)
      setFavourites((current) => current.filter((fav) => targetId(fav) !== id))
    } catch {
      // keep the card when deletion fails
    } finally {
      setRemoving((current) => {
        const next = new Set(current)
        next.delete(id)
        return next
      })
    }
  }, [])

  return {
    favourites,
    loading,
    loadingMore,
    hasMore,
    sentinelRef,
    removing,
    remove,
  }
}
