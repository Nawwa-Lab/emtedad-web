'use client'

import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { useUser } from '@/contexts/UserContext'
import { useNotificationContent } from '@/hooks/useNotificationContent'
import { useRouter } from '@/i18n/navigation'
import LanternIcon from '@/icons/lantern.svg'
import { formatRelativeTime } from '@/lib/utils'
import {
  notificationTarget,
  useMarkNotificationRead,
  useNotificationsQuery,
  type NotificationItem,
} from '@/services/notifications'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useEffect, useRef } from 'react'

export function NotificationsPane() {
  const t = useTranslations('notifications')
  const locale = useLocale()
  const router = useRouter()
  const { user } = useUser()
  const contentOf = useNotificationContent()
  const markRead = useMarkNotificationRead()
  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useNotificationsQuery(`${user?.uuid}:${user?.activeContext}`)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const canLoadMore = hasNextPage && !isFetchingNextPage && !isFetchNextPageError

  // Re-observing after every page also covers screens tall enough to keep the sentinel visible.
  useEffect(() => {
    const target = sentinelRef.current
    if (!canLoadMore || !target) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void fetchNextPage()
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [canLoadMore, fetchNextPage])

  const open = (item: NotificationItem) => {
    if (!item.readAt) markRead.mutate(item.notificationId)
    const target = notificationTarget(item, user)
    if (target) router.push(target)
  }

  if (isPending) {
    return (
      <p role="status" className="py-6 text-center font-body text-[14px] font-semibold text-soft">
        {t('loading')}
      </p>
    )
  }

  if (isError && !data) {
    return (
      <EmptyState
        icon={LanternIcon}
        title={t('errorTitle')}
        description={t('error')}
        action={
          <Button type="button" onClick={() => void refetch()}>
            {t('retry')}
          </Button>
        }
      />
    )
  }

  const items = data.pages.flatMap((page) => page.data.items)
  if (items.length === 0) {
    return (
      <EmptyState icon={LanternIcon} title={t('emptyTitle')} description={t('emptyDescription')} />
    )
  }

  return (
    <div className="flex flex-col">
      {items.map((item) => {
        const content = contentOf(item)
        return (
          <button
            key={item.notificationId}
            type="button"
            onClick={() => open(item)}
            className={cn(
              'mb-[13px] flex w-full cursor-pointer items-start gap-[14px] rounded-card border-[2.5px] border-ink p-[16px_19px] text-start transition-[transform,box-shadow] duration-[140ms] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0] hover:shadow-ink',
              item.readAt ? 'bg-surface' : 'bg-gold',
            )}
          >
            <Image
              src={content.icon}
              alt=""
              className="h-[32px] w-[30px] shrink-0 object-contain"
            />
            <span className="min-w-0 flex-1">
              <b className="font-body block text-[15.5px]/[1.45] font-extrabold">{content.title}</b>
              {content.body && (
                <span
                  className={cn(
                    'font-body mt-[5px] block text-[14.5px]/[1.8] font-medium',
                    item.readAt ? 'text-soft' : 'text-ink/70',
                  )}
                >
                  {content.body}
                </span>
              )}
              <time
                dateTime={item.createdAt}
                className={cn(
                  'font-body mt-2 block text-[12.5px] font-semibold',
                  item.readAt ? 'text-soft' : 'text-ink/70',
                )}
              >
                {formatRelativeTime(item.createdAt, { locale })}
              </time>
            </span>
            {!item.readAt && (
              <span className="mt-1.5 size-3.5 shrink-0 rounded-full border-[2.5px] border-ink bg-red">
                <span className="sr-only">{t('unread')}</span>
              </span>
            )}
          </button>
        )
      })}

      {hasNextPage && (
        <div ref={sentinelRef} className="flex justify-center py-4">
          {isFetchingNextPage && (
            <span role="status" className="font-body text-[13px] font-semibold text-soft">
              {t('loadingMore')}
            </span>
          )}
          {isFetchNextPageError && !isFetchingNextPage && (
            <Button type="button" size="sm" onClick={() => void fetchNextPage()}>
              {t('retry')}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
