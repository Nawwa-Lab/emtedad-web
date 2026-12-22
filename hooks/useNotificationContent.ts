'use client'

import { useUser } from '@/contexts/UserContext'
import BalanceIcon from '@/icons/balance.svg'
import CirclesIcon from '@/icons/circles.svg'
import LanternIcon from '@/icons/lantern.svg'
import TargetIcon from '@/icons/target.svg'
import type { NotificationItem } from '@/services/notifications'
import { useTranslations } from 'next-intl'

/** Title, body and icon of a notification; domain events arrive without their own text. */
export function useNotificationContent() {
  const t = useTranslations('notifications.types')
  const { user } = useUser()
  const isCommunity = user?.role === 'community_member' || user?.activeContext === 'community'

  const fallback = (type: NotificationItem['type']) => {
    switch (type) {
      case 'announcement':
        return { title: t('defaultTitle'), body: '', icon: LanternIcon }
      case 'exchange.request.created':
        return {
          title: t('requestTitle'),
          body: isCommunity ? t('requestBodyPersonal') : t('requestBody'),
          icon: CirclesIcon,
        }
      case 'exchange.completed':
        return {
          title: t('completedTitle'),
          body: isCommunity ? t('completedBodyPersonal') : t('completedBody'),
          icon: BalanceIcon,
        }
      case 'agreement.amendment.proposed':
        return {
          title: t('amendmentProposedTitle'),
          body: t('amendmentProposedBody'),
          icon: TargetIcon,
        }
      case 'agreement.amendment.decided':
        return {
          title: t('amendmentDecidedTitle'),
          body: t('amendmentDecidedBody'),
          icon: TargetIcon,
        }
      default:
        return { title: t('defaultTitle'), body: '', icon: LanternIcon }
    }
  }

  return (item: NotificationItem) => {
    const { title, body, icon } = fallback(item.type)
    return { title: item.title || title, body: item.body || (item.title ? '' : body), icon }
  }
}
