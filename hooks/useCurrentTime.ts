'use client'

import { useNow } from 'next-intl'
import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * Returns the time to use for relative labels.
 *
 * The first render uses the time the server rendered with, so hydration matches. Later renders
 * use the real time, because the layout that provides the server time does not re-render on
 * navigation.
 */
export function useCurrentTime(): Date {
  const serverTime = useNow()
  const isHydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  return isHydrated ? new Date() : serverTime
}
