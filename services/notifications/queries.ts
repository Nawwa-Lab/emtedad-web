'use client'

import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { notificationApi } from './api'
import type { AnnouncementInput, NotificationPage } from './types'

const PAGE_SIZE = 10

export const notificationKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationKeys.all, 'list'] as const,
  list: (scope: string) => [...notificationKeys.lists(), scope] as const,
  counts: () => [...notificationKeys.all, 'count'] as const,
  count: (scope: string) => [...notificationKeys.counts(), scope] as const,
  announcements: () => [...notificationKeys.all, 'announcements'] as const,
  announcement: (id: string) => [...notificationKeys.all, 'announcement', id] as const,
}

/** @param scope - Identifies the viewer and active context, since both decide what is visible. */
export function useNotificationsQuery(scope: string) {
  return useInfiniteQuery({
    queryKey: notificationKeys.list(scope),
    queryFn: ({ pageParam }) => notificationApi.list({ limit: PAGE_SIZE, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: ({ data }) => (data.page?.hasMore ? data.page.nextCursor : null),
  })
}

export function useUnreadCountQuery(scope: string, enabled = true) {
  return useQuery({
    queryKey: notificationKeys.count(scope),
    queryFn: notificationApi.unreadCount,
    enabled,
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: notificationApi.markRead,
    onSuccess: (_result, id) => {
      const readAt = new Date().toISOString()
      queryClient.setQueriesData<InfiniteData<NotificationPage>>(
        { queryKey: notificationKeys.lists() },
        (current) =>
          current && {
            ...current,
            pages: current.pages.map((page) => ({
              ...page,
              data: {
                ...page.data,
                items: page.data.items.map((item) =>
                  item.notificationId === id ? { ...item, readAt } : item,
                ),
              },
            })),
          },
      )
      return queryClient.invalidateQueries({ queryKey: notificationKeys.counts() })
    },
  })
}

export function useAnnouncementsQuery() {
  return useQuery({
    queryKey: notificationKeys.announcements(),
    queryFn: notificationApi.announcements,
  })
}

export function useAnnouncementQuery(id: string) {
  return useQuery({
    queryKey: notificationKeys.announcement(id),
    queryFn: () => notificationApi.announcement(id),
  })
}

export function useSaveAnnouncement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: AnnouncementInput }) =>
      id
        ? notificationApi.updateAnnouncement(id, input)
        : notificationApi.createAnnouncement(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}
