'use client'

import { Loader } from '@/components/ui/loader'
import { useRouter } from '@/i18n/navigation'
import { type CurrentUserProfile, useCurrentUserQuery } from '@/services/auth'
import { useSessionStream } from '@/services/auth/session-stream'
import { useUnreadCountQuery } from '@/services/notifications'
import { type ReactNode, createContext, useCallback, useContext, useMemo } from 'react'

export type Role = CurrentUserProfile['account']['role']
export type ActiveContext = CurrentUserProfile['account']['activeContext']
export type User = CurrentUserProfile['account']

export const canSwitchContext = (role: Role) => role === 'org_admin' || role === 'team_worker'

interface UserContextValue {
  user: User | null
  isLoading: boolean
  unreadNotificationsCount: number
  sessionWsUrl: string
}

const UserContext = createContext<UserContextValue | null>(null)

export function useUser(): UserContextValue {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export function UserProvider({
  children,
  loaderDescription,
  sessionWsUrl,
}: {
  children: ReactNode
  loaderDescription: string
  locale: string
  sessionWsUrl: string
}) {
  const { data } = useCurrentUserQuery()
  const router = useRouter()
  const handleSessionEnded = useCallback(() => {
    router.refresh()
    router.replace('/login')
  }, [router])
  const { isLoading } = useSessionStream(sessionWsUrl, handleSessionEnded)
  const user = useMemo(() => toUser(data), [data])
  const notificationScope = user
    ? [user.uuid, user.role, user.activeContext, user.org?.organizationId ?? 'none'].join(':')
    : 'anonymous'
  const { data: unreadNotifications } = useUnreadCountQuery(
    notificationScope,
    Boolean(user) && !isLoading,
  )
  const value = useMemo(
    () => ({
      user,
      isLoading,
      unreadNotificationsCount: user ? (unreadNotifications?.data.count ?? 0) : 0,
      sessionWsUrl,
    }),
    [isLoading, unreadNotifications?.data.count, user, sessionWsUrl],
  )

  if (isLoading) {
    return (
      <UserContext.Provider value={value}>
        <Loader description={loaderDescription} />
      </UserContext.Provider>
    )
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

function toUser(profile: CurrentUserProfile | undefined): User | null {
  if (!profile) return null

  return profile.account
}
