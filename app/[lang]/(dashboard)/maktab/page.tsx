'use client'

import { useUser } from '@/contexts/UserContext'
import { useRouter } from '@/i18n/navigation'
import { useEffect } from 'react'
import { CommunityOffice } from './community-office'
import { WorkerOffice } from './worker-office'

export default function MaktabGateway() {
  const { user, isLoading } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return
    if (!user) {
      router.replace('/login')
      return
    }
    if (user.role === 'org_admin' && user.activeContext === 'org') {
      router.replace('/maktab/balances')
    } else if (user.role === 'emtedad_admin') {
      router.replace('/maktab/network')
    }
  }, [user, isLoading, router])

  if (isLoading || !user) return null
  if (user.role === 'team_worker' && user.activeContext !== 'community') {
    return <WorkerOffice />
  }
  const isCommunity = user.role === 'community_member' || user.activeContext === 'community'
  if (isCommunity) return <CommunityOffice />
  return null
}
