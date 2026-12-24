'use client'

import { EmptyState } from '@/components/ui/empty-state'
import { INBOX_NOTIFICATION_CREATED, useUser } from '@/contexts/UserContext'
import { useNotificationContent } from '@/hooks/useNotificationContent'
import { useRouter } from '@/i18n/navigation'
import LanternIcon from '@/icons/lantern.svg'
import {
  notificationApi,
  notificationTarget,
  type NotificationItem,
} from '@/services/notifications'
import { formatRelativeTime } from '@/lib/utils'
import { cn } from 'cn'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'

type Group = 'today' | 'yesterday' | 'week' | 'older'

function groupFor(value: string): Group {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  const days = Math.floor((today.getTime() - date.getTime()) / 86_400_000)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 7) return 'week'
  return 'older'
}

export function NotificationsList({ initialItems }: { initialItems: NotificationItem[] }) {
  const t = useTranslations('notifications')
  const locale = useLocale()
  const router = useRouter()
  const { user } = useUser()
  const [items, setItems] = useState(initialItems)
  const copy = useNotificationContent()

  useEffect(() => {
    const handler = (event: Event) => {
      const incoming = (event as CustomEvent).detail as NotificationItem | undefined
      if (!incoming?.notificationId) return
      setItems((current) =>
        current.some((n) => n.notificationId === incoming.notificationId)
          ? current
          : [incoming, ...current],
      )
    }
    window.addEventListener(INBOX_NOTIFICATION_CREATED, handler)
    return () => window.removeEventListener(INBOX_NOTIFICATION_CREATED, handler)
  }, [])

  const groups = useMemo(
    () =>
      (['today', 'yesterday', 'week', 'older'] as const)
        .map((key) => ({
          key,
          items: items.filter((item) => groupFor(item.createdAt) === key),
        }))
        .filter((group) => group.items.length),
    [items],
  )

  const open = async (item: NotificationItem) => {
    const target = notificationTarget(item, user)
    try {
      if (!item.readAt) {
        await notificationApi.markRead(item.notificationId)
        setItems((current) =>
          current.map((n) =>
            n.notificationId === item.notificationId
              ? { ...n, readAt: new Date().toISOString() }
              : n,
          ),
        )
      }
    } finally {
      if (target) router.push(target)
    }
  }

  if (!items.length) {
    return (
      <EmptyState icon={LanternIcon} title={t('emptyTitle')} description={t('emptyDescription')} />
    )
  }

  return (
    <>
      {groups.map((group) => (
        <section key={group.key}>
          <h2 className="mt-[26px] mb-3.5 flex items-center gap-3.5 font-display text-2xl text-red after:h-[3px] after:flex-1 after:rounded-sm after:bg-red/25">
            {t(`groups.${group.key}`)}
          </h2>
          <div>
            {group.items.map((item) => {
              const content = copy(item)
              return (
                <button
                  key={item.notificationId}
                  type="button"
                  onClick={() => void open(item)}
                  className={cn(
                    'mb-3.5 flex w-full cursor-pointer items-start gap-4 rounded-panel border-3 border-ink bg-surface px-5.5 py-5 text-start text-ink shadow-[5px_5px_0] shadow-ink transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.75 hover:shadow-[8px_9px_0]',
                    !item.readAt && 'bg-gold',
                  )}
                >
                  <span className="grid size-12 aspect-square rounded-[13px] border-[2.5px] border-ink bg-paper p-2 shadow-[2px_2px_0] shadow-ink">
                    <Image
                      src={content.icon}
                      alt={item.type}
                      className="max-h-full max-w-full aspect-square object-contain"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block font-display text-[21px]/[1.35] font-normal">
                      {content.title}
                    </strong>
                    <span
                      className={cn(
                        'mt-1 block font-body text-[15.5px]/[1.85] font-medium text-soft',
                        !item.readAt && 'text-ink/70',
                      )}
                    >
                      {content.body}
                    </span>
                    <time className="mt-2.5 block font-body text-[13.5px] font-semibold text-soft">
                      {formatRelativeTime(item.createdAt, { locale })}
                    </time>
                  </span>
                  {!item.readAt && (
                    <span className="mt-1.5 size-3.5 shrink-0 rounded-full border-[2.5px] border-ink bg-red" />
                  )}
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </>
  )
}
