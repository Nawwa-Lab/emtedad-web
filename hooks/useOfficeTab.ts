'use client'

import { useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

const TABS = ['balances', 'messages', 'notifications', 'reviews', 'saved'] as const

export type OfficeTab = (typeof TABS)[number]

/** Keeps the open office tab in the URL, so other pages can link straight to it. */
export function useOfficeTab() {
  const param = useSearchParams().get('tab')
  const tab = TABS.find((key) => key === param) ?? 'balances'
  const setTab = useCallback((next: OfficeTab) => {
    window.history.replaceState(null, '', `?tab=${next}`)
  }, [])
  return [tab, setTab] as const
}
