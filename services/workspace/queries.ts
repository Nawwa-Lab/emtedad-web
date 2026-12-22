'use client'

import { useQuery } from '@tanstack/react-query'
import { workspaceApi } from './api'

/** Personal office of the signed-in user; `userId` keeps accounts apart in the cache. */
export function usePersonalOfficeQuery(kind: 'worker' | 'community', userId: string | undefined) {
  return useQuery({
    queryKey: ['workspace', 'office', kind, userId],
    queryFn: () => workspaceApi.getOffice(kind),
    enabled: Boolean(userId),
  })
}
