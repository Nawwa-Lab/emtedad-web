'use client'

import { favouritesApi } from '@/services/favourites'
import { useCallback, useState, useTransition } from 'react'

type UseFavouriteToggleOptions = {
  offerId: string
  /** Whether the offer is already saved for the active entity. */
  initialSaved?: boolean
}

/**
 * Keeps the local saved/unsaved state of an offer in sync with the backend.
 * Toggles are optimistic: the UI flips immediately, then reverts if the
 * POST/DELETE fails. `pending` is exposed so the caller can disable the button
 * or render a loading indicator while the request is in flight.
 */
export function useFavouriteToggle({ offerId, initialSaved = false }: UseFavouriteToggleOptions) {
  const [saved, setSaved] = useState(initialSaved)
  const [pending, startTransition] = useTransition()

  const toggle = useCallback(() => {
    const previous = saved
    setSaved(!previous)
    startTransition(async () => {
      try {
        if (previous) await favouritesApi.remove(offerId)
        else await favouritesApi.create({ offerId })
      } catch {
        setSaved(previous)
      }
    })
  }, [saved, offerId])

  return { saved, pending, toggle }
}
