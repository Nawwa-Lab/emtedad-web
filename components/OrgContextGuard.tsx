'use client'

import { useUser } from '@/contexts/UserContext'
import { useRouter } from '@/i18n/navigation'
import { useEffect } from 'react'
import { UnauthorizedDialog } from './UnauthorizedDialog'

/**
 * Guards pages that should only be visible when acting as an organization
 * (org_admin or team_worker with activeContext !== 'community').
 */
export function OrgContextGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useUser()
  const router = useRouter()
  const isCommunity = user?.role === 'community_member' || user?.activeContext === 'community'

  useEffect(() => {
    if (!isLoading && !user) router.replace('/login')
  }, [isLoading, router, user])

  if (isLoading || !user) return null
  if (isCommunity) return <UnauthorizedDialog />
  return children
}
