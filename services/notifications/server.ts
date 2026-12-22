import 'server-only'

import { serverRequest } from '@/services/http/server'
import type { QueryParams } from '@/services/http/request'
import type { Announcement, NotificationPage } from './types'

const VIEWS_PREFIX = '/api/v1/views'

export const notificationServerApi = {
  list: () => serverRequest<NotificationPage>('/api/v1/notifications'),

  notificationViews: (query?: QueryParams) =>
    serverRequest<NotificationPage>(`${VIEWS_PREFIX}/notifications`, { query }),

  announcementViews: (query?: QueryParams) =>
    serverRequest<{ data: Announcement[]; total: number }>(
      `${VIEWS_PREFIX}/management/announcements`,
      { query },
    ),

  announcement: (id: string) =>
    serverRequest<Announcement>(`/api/v1/announcements/${encodeURIComponent(id)}`),
}
