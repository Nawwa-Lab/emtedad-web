'use client'

import { type Role, useUser } from '@/contexts/UserContext'
import { useRouter } from '@/i18n/navigation'
import { useEffect } from 'react'
import { UnauthorizedDialog } from './UnauthorizedDialog'

export function RoleRouteGuard({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const { user, isLoading } = useUser()
  const router = useRouter()
  const allowed = Boolean(user && roles.includes(user.role))

  useEffect(() => {
    if (!isLoading && !user) router.replace('/login')
  }, [isLoading, router, user])

  if (isLoading || !user) return null
  if (!allowed) return <UnauthorizedDialog />
  return children
}
