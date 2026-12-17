'use client'

import { useUser } from '@/contexts/UserContext'
import { useRouter } from '@/i18n/navigation'
import { useEffect } from 'react'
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
    if (user.role === 'org_admin') {
      router.replace('/maktab/balances')
    } else if (user.role === 'emtedad_admin') {
      router.replace('/maktab/teams')
    } else if (
      user.role === 'community_member' ||
      (user.role === 'team_worker' && user.activeContext === 'community')
    ) {
      router.replace('/maktab/public')
    }
  }, [user, isLoading, router])

  if (isLoading || !user) return null
  if (user.role === 'team_worker' && user.activeContext !== 'community') {
    return <WorkerOffice />
  }
  return null
}
