'use client'

import { useUser } from '@/contexts/UserContext'
import { usePathname } from '@/i18n/navigation'
import { isPathAllowedInContext } from '@/lib/utils/context'
import { UnauthorizedDialog } from './UnauthorizedDialog'

export function ContextRouteGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useUser()
  const pathname = usePathname()
  const isAllowed =
    !user || user.role === 'emtedad_admin' || isPathAllowedInContext(pathname, user.activeContext)

  if (isLoading) return null
  if (!isAllowed) return <UnauthorizedDialog />

  return children
}
