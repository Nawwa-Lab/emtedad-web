import type { User } from '@/contexts/UserContext'
import { officeHref } from '@/lib/utils/context'

import type { NotificationItem } from './types'

export function notificationTarget(
  item: NotificationItem,
  user: Pick<User, 'role' | 'activeContext'> | null,
): string | null {
  if (item.actionUrl && !item.actionUrl.startsWith('/conversations/')) {
    return officeHref(item.actionUrl, user)
  }

  const { announcementId, exchangeId } = item.references
  if (item.type === 'announcement') {
    if (user?.role === 'emtedad_admin') return '/maktab/announcements'
    return announcementId ? `/maktab/announcements/${announcementId}` : null
  }

  if (user?.role === 'team_worker' && user.activeContext === 'org') return '/namliya/my-offers'

  if (exchangeId) {
    return item.type.startsWith('agreement.amendment.')
      ? `/exchange/${exchangeId}/agreement`
      : `/exchange/${exchangeId}/conversation`
  }

  return user?.role === 'community_member' || user?.activeContext === 'community'
    ? '/khalli-khales/my-offers'
    : '/namliya/my-offers'
}
