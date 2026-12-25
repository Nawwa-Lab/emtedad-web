'use client'
import { Link } from '@/i18n/navigation'
import { officeHref } from '@/lib/utils/context'
import { formatNumber } from '@/lib/utils/index'
import { cn } from 'cn'
import { BellIcon } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Badge } from './ui/badge'
import { buttonVariants } from './ui/button'
import { useUnreadCounts, useUser } from '@/contexts/UserContext'

export function NotificationBell({ notificationsCount }: { notificationsCount?: number }) {
  const tSidebar = useTranslations('sidebar')
  const locale = useLocale()
  const { user } = useUser()
  const { notifications } = useUnreadCounts()
  const count = notificationsCount ?? notifications

  return (
    <Link
      href={officeHref('/maktab/notifications', user)}
      aria-label={tSidebar('notifications')}
      className={cn(
        buttonVariants({ size: 'icon', variant: 'outline', effect: 'flat' }),
        'bg-paper size-11.5',
        count > 0 && 'origin-top animate-ring',
      )}
    >
      <BellIcon className="w-auto stroke-ink size-5 stroke-2" />
      {count > 0 && (
        <Badge size="mini" color="red" className="pointer-events-none absolute -top-2 -inset-s-2">
          {formatNumber(count, { locale })}
        </Badge>
      )}
    </Link>
  )
}
