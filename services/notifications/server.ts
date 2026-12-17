import 'server-only'

import { serverRequest } from '@/services/http/server'
import type { NotificationPage } from './types'

export const notificationServerApi = {
  list: () => serverRequest<NotificationPage>('/api/v1/notifications'),
}
