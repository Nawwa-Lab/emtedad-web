'use client'

import { RoleRouteGuard } from '@/components/RoleRouteGuard'
import { useUser } from '@/contexts/UserContext'
import type { MyOfferCard } from '@/services/khalli'
import { CommunityOffersView } from './community-view'
import { OrgOffersView } from './org-view'

export function MyOffersWrapper({
  orgOffers,
  communityOffers,
}: {
  orgOffers: MyOfferCard[]
  communityOffers: MyOfferCard[]
}) {
  const { user } = useUser()
  const isCommunity = user?.role === 'community_member' || user?.activeContext === 'community'

  return (
    <RoleRouteGuard roles={['org_admin', 'team_worker', 'community_member']}>
      {isCommunity ? (
        <CommunityOffersView offers={communityOffers} />
      ) : (
        <OrgOffersView offers={orgOffers} />
      )}
    </RoleRouteGuard>
  )
}
