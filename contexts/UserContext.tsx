'use client'

import { useRouter } from '@/i18n/navigation'
import { type CurrentUserProfile, useCurrentUserQuery } from '@/services/auth'
import { type InboxMessage, useSessionStream } from '@/services/auth/session-stream'
import { notificationKeys, useUnreadCountQuery } from '@/services/notifications'
import { workspaceApi } from '@/services/workspace/api'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { type ReactNode, createContext, useCallback, useContext, useMemo } from 'react'

export type Role = CurrentUserProfile['account']['role']
export type ActiveContext = CurrentUserProfile['account']['activeContext']
export type User = CurrentUserProfile['account']

export const INBOX_NOTIFICATION_CREATED = 'inbox:notification-created'
export const INBOX_CONVERSATION_UPDATED = 'inbox:conversation-updated'

const conversationUnreadKey = ['conversations', 'unread-total'] as const

interface UserContextValue {
  user: User | null
  isLoading: boolean
  sessionWsUrl: string
}

export const UserContext = createContext<UserContextValue | null>(null)

/** Kept apart from the user so a new message re-renders only the components showing a count. */
const UnreadCountsContext = createContext({ notifications: 0, messages: 0 })

export const useUnreadCounts = () => useContext(UnreadCountsContext)

export function useUser(): UserContextValue {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export function UserProvider({
  children,
  sessionWsUrl,
}: {
  children: ReactNode
  sessionWsUrl: string
}) {
  const { data } = useCurrentUserQuery()
  const router = useRouter()
  const queryClient = useQueryClient()
  const handleSessionEnded = useCallback(() => {
    router.refresh()
    router.replace('/login')
  }, [router])

  const user = useMemo(() => toUser(data), [data])
  const notificationScope = user
    ? [user.uuid, user.role, user.activeContext, user.org?.organizationId ?? 'none'].join(':')
    : 'anonymous'

  const handleInboxMessage = useCallback(
    (msg: InboxMessage) => {
      if (msg.type === 'notification.created') {
        void queryClient.invalidateQueries({ queryKey: notificationKeys.lists() })
        if (msg.unreadCount != null) {
          queryClient.setQueryData(notificationKeys.count(notificationScope), {
            data: { count: msg.unreadCount },
          })
        } else {
          void queryClient.invalidateQueries({ queryKey: notificationKeys.counts() })
        }
        window.dispatchEvent(new CustomEvent(INBOX_NOTIFICATION_CREATED, { detail: msg.data }))
      } else if (msg.type === 'conversation.updated') {
        void queryClient.invalidateQueries({ queryKey: conversationUnreadKey })
        window.dispatchEvent(new CustomEvent(INBOX_CONVERSATION_UPDATED, { detail: msg.data }))
      }
    },
    [queryClient, notificationScope],
  )

  const { isLoading } = useSessionStream(sessionWsUrl, handleSessionEnded, handleInboxMessage)
  const { data: unreadNotifications } = useUnreadCountQuery(
    notificationScope,
    Boolean(user) && !isLoading,
  )

  const { data: unreadMessages } = useQuery({
    queryKey: conversationUnreadKey,
    queryFn: async () => {
      const res = await workspaceApi.getConversations({ limit: 50 })
      const items = res?.data?.items ?? []
      return items.filter((c) => (c.unreadCount ?? 0) > 0).length
    },
    enabled: Boolean(user) && !isLoading,
  })

  const value = useMemo(() => ({ user, isLoading, sessionWsUrl }), [isLoading, user, sessionWsUrl])

  const notifications = user ? (unreadNotifications?.data.count ?? 0) : 0
  const messages = user ? (unreadMessages ?? 0) : 0
  const unreadCounts = useMemo(() => ({ notifications, messages }), [notifications, messages])

  return (
    <UserContext.Provider value={value}>
      <UnreadCountsContext.Provider value={unreadCounts}>{children}</UnreadCountsContext.Provider>
    </UserContext.Provider>
  )
}

function toUser(profile: CurrentUserProfile | undefined): User | null {
  if (!profile) return null

  return profile.account
}
