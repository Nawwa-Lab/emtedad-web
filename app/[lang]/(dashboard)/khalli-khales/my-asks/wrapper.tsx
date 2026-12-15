'use client'

import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { useUser } from '@/contexts/UserContext'
import type { MyAskCard } from '@/services/khalli'
import { CommunityAsksView } from './community-view'
import { OrgAsksView } from './org-view'

export function MyAsksWrapper({
  orgAsks,
  communityAsks,
}: {
  orgAsks: MyAskCard[]
  communityAsks: MyAskCard[]
}) {
  const { user } = useUser()
  const isCommunity = user?.role === 'community_member' || user?.activeContext === 'community'

  return (
    <RoleRouteGuard roles={['org_admin', 'team_worker', 'community_member']}>
      {isCommunity ? <CommunityAsksView asks={communityAsks} /> : <OrgAsksView asks={orgAsks} />}
    </RoleRouteGuard>
  )
}
